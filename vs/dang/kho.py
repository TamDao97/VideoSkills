"""Kho video + sổ theo dõi đăng bài.

Nguồn video là thư mục xuat-ban/<Tên kênh>/<ngày> - <tên>/ (chỉ đọc, không sửa).
Trạng thái đăng, giờ đăng, số liệu nằm ở du-lieu/dang.db."""
import datetime as dt
import html
import json
import re
import sqlite3
import statistics
import subprocess
import threading
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from ..paths import ROOT

LIB = ROOT / "xuat-ban"
DB_FILE = ROOT / "du-lieu" / "dang.db"
PLATFORMS = ("tiktok", "facebook", "youtube")
DATED = re.compile(r"^(\d{4}-\d{2}-\d{2}) - (.+)$")
SLOT_FILE = re.compile(r"^DANG-LUC-(\d{1,2})h(\d{2})", re.I)
STATES = ("posted", "scheduled", "uploading", "error", "skip")
METRICS = ("views", "likes", "comments", "shares", "follows", "retention")
MATURE_H = 48        # số liệu để so kênh: lấy sau 48 giờ
RECENT_N = 7         # trung vị của 7 video gần nhất

CHANNEL_DEFAULT = {
    "platforms": ["tiktok", "facebook"], "gio_toi": "19:30", "gio_trua": "12:00",
    "fb_page_id": "", "fb_page_name": "", "yt_channel_id": "", "yt_channel_name": "",
    "tre_em": None,      # None = chưa chọn; YouTube bắt buộc khai báo "dành cho trẻ em" hay không
    "nhan_ai": False,    # khai báo nội dung AI trông như thật
}

SCHEMA = """
CREATE TABLE IF NOT EXISTS channel(name TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS plan(post TEXT PRIMARY KEY, date TEXT, time TEXT);
CREATE TABLE IF NOT EXISTS state(post TEXT, platform TEXT, status TEXT NOT NULL, at TEXT, url TEXT DEFAULT '',
  remote_id TEXT DEFAULT '', error TEXT DEFAULT '', PRIMARY KEY(post, platform));
CREATE TABLE IF NOT EXISTS stat(post TEXT, platform TEXT, taken TEXT, age_h REAL, source TEXT,
  views INTEGER, likes INTEGER, comments INTEGER, shares INTEGER, follows INTEGER, retention REAL,
  PRIMARY KEY(post, platform, taken));
CREATE TABLE IF NOT EXISTS probe(path TEXT PRIMARY KEY, mtime REAL, duration REAL);
CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY, v TEXT);
"""


def now() -> dt.datetime:
    return dt.datetime.now().replace(microsecond=0)


def _read(p: Path) -> str:
    try:
        return p.read_text("utf-8-sig").strip()
    except OSError:
        return ""


def parse_youtube(text: str) -> tuple[str, str]:
    """mo-ta-youtube.txt → (tiêu đề, mô tả)."""
    m = re.search(r"TIÊU ĐỀ[^\n]*\n(.*?)\n\s*MÔ TẢ[^\n]*\n(.*)", text, re.S)
    if m:
        return m[1].strip(), m[2].strip()
    first, _, rest = text.partition("\n")
    return first.strip(), rest.strip()


def remote_id(platform: str, url: str) -> str:
    """Lấy mã video từ link người dùng dán."""
    pat = {"youtube": r"(?:shorts/|v=|youtu\.be/)([\w-]{11})",
           "facebook": r"(?:/reel/|/videos/(?:[^/]+/)?|[?&]v=)(\d+)",
           "tiktok": r"/video/(\d+)"}[platform]
    m = re.search(pat, url or "")
    return m[1] if m else ""


class Kho:
    def __init__(self, lib: Path = LIB, db: Path = DB_FILE):
        self.lib = Path(lib)
        db = Path(db)
        db.parent.mkdir(parents=True, exist_ok=True)
        self.lock = threading.RLock()
        self.db = sqlite3.connect(db, check_same_thread=False)
        self.db.row_factory = sqlite3.Row
        self.db.executescript(SCHEMA)
        # tắt máy giữa lúc tải lên → không biết đã lên hay chưa, tuyệt đối không tự đăng lại
        self.run("UPDATE state SET status='error', error=? WHERE status='uploading'",
                 "Bị ngắt giữa chừng. Mở kênh kiểm tra video đã lên chưa rồi hãy đăng lại.")

    # ---- sqlite ----
    def run(self, sql, *args):
        with self.lock, self.db:
            return self.db.execute(sql, args)

    def rows(self, sql, *args) -> list[dict]:
        with self.lock:
            return [dict(r) for r in self.db.execute(sql, args)]

    def meta(self, k, v=None):
        if v is not None:
            self.run("INSERT OR REPLACE INTO meta VALUES(?,?)", k, str(v))
            return v
        r = self.rows("SELECT v FROM meta WHERE k=?", k)
        return r[0]["v"] if r else None

    # ---- kênh ----
    def channels(self) -> dict[str, dict]:
        saved = {r["name"]: json.loads(r["data"]) for r in self.rows("SELECT * FROM channel")}
        names = {d.name for d in self.lib.iterdir() if d.is_dir()} if self.lib.exists() else set()
        return {n: {**CHANNEL_DEFAULT, **saved.get(n, {}), "name": n} for n in sorted(names)}

    def set_channel(self, name: str, **change):
        cur = self.channels()
        if name not in cur:
            raise ValueError(f"Không có kênh '{name}'")
        for k in ("gio_toi", "gio_trua"):
            if k in change:
                change[k] = clean_time(change[k])
        if "platforms" in change:
            change["platforms"] = [p for p in PLATFORMS if p in change["platforms"]]
        data = {**cur[name], **{k: v for k, v in change.items() if k in CHANNEL_DEFAULT}}
        data.pop("name")
        self.run("INSERT OR REPLACE INTO channel VALUES(?,?)", name, json.dumps(data, ensure_ascii=False))

    # ---- video ----
    def posts(self) -> list[dict]:
        """Mọi video trong xuat-ban, kèm giờ đăng và trạng thái từng nền tảng."""
        plan = {r["post"]: r for r in self.rows("SELECT * FROM plan")}
        states: dict[str, dict] = {}
        for r in self.rows("SELECT * FROM state"):
            # hẹn tay trên app (không có mã để kiểm tra): qua giờ thì coi như đã đăng
            if r["status"] == "scheduled" and not r["remote_id"] and r["at"] < now().isoformat():
                r["status"] = "posted"
            states.setdefault(r["post"], {})[r["platform"]] = r
        out = []
        for name, ch in self.channels().items():
            for d in sorted((self.lib / name).iterdir()):
                m = DATED.match(d.name)
                if not (d.is_dir() and m):
                    continue
                files = [f.name for f in d.iterdir()]
                vids = sorted(f for f in files if f.lower().endswith(".mp4"))
                pid = f"{name}|{m[2]}"
                slot = next((s for f in files if (s := SLOT_FILE.match(f))), None)
                p = plan.get(pid, {})
                date = p.get("date") or m[1]
                time = p.get("time") or (f"{int(slot[1]):02d}:{slot[2]}" if slot else ch["gio_toi"])
                yt_title, yt_desc = parse_youtube(_read(d / "mo-ta-youtube.txt"))
                out.append({
                    "id": pid, "channel": name, "title": m[2], "date": date, "time": time,
                    "folder": str(d), "video": str(d / vids[0]) if vids else "",
                    "cover": str(d / "anh-bia-video.jpg") if "anh-bia-video.jpg" in files else "",
                    "text": {"tiktok": _read(d / "mo-ta-tiktok.txt"), "facebook": _read(d / "mo-ta-facebook.txt"),
                             "youtube_title": yt_title, "youtube": yt_desc, "pin": _read(d / "binh-luan-ghim.txt")},
                    "platforms": ch["platforms"], "state": states.get(pid, {}),
                })
        self._durations(out)
        return sorted(out, key=lambda p: (p["date"], p["time"], p["channel"]))

    def post(self, pid: str) -> dict:
        for p in self.posts():
            if p["id"] == pid:
                return p
        raise ValueError("Không thấy video này trong xuat-ban (có thể đã đổi tên hoặc bị xóa)")

    def _durations(self, posts):
        known = {r["path"]: r for r in self.rows("SELECT * FROM probe")}
        todo = []
        for p in posts:
            p["duration"] = None
            if not p["video"]:
                continue
            mt = Path(p["video"]).stat().st_mtime
            r = known.get(p["video"])
            if r and r["mtime"] == mt:
                p["duration"] = r["duration"]
            else:
                todo.append((p, mt))
        if todo:
            with ThreadPoolExecutor(4) as ex:
                for (p, mt), sec in zip(todo, ex.map(lambda t: probe(t[0]["video"]), todo)):
                    p["duration"] = sec
                    if sec:
                        self.run("INSERT OR REPLACE INTO probe VALUES(?,?,?)", p["video"], mt, sec)

    def set_plan(self, pid: str, date: str, time: str):
        p = self.post(pid)
        busy = [k for k, s in p["state"].items() if s["status"] in ("scheduled", "uploading")]
        if busy:
            raise ValueError(f"Video đã hẹn giờ trên {', '.join(busy)}. Hãy đổi giờ hoặc hủy hẹn trên nền tảng đó trước.")
        dt.date.fromisoformat(date)
        self.run("INSERT OR REPLACE INTO plan VALUES(?,?,?)", pid, date, clean_time(time))

    def set_state(self, pid: str, platform: str, status: str, url="", rid="", error="", at=None):
        if platform not in PLATFORMS or status not in STATES:
            raise ValueError("Trạng thái không hợp lệ")
        if url and not url.startswith("https://"):
            raise ValueError("Link phải bắt đầu bằng https://")
        self.run("INSERT OR REPLACE INTO state(post,platform,status,at,url,remote_id,error) VALUES(?,?,?,?,?,?,?)",
                 pid, platform, status, at or now().isoformat(), url, rid or remote_id(platform, url), error)

    def clear_state(self, pid: str, platform: str):
        self.run("DELETE FROM state WHERE post=? AND platform=?", pid, platform)

    # ---- số liệu ----
    def add_stat(self, post: dict, platform: str, source: str, **m):
        """Ghi một lần đo. Mỗi ngày giữ một bản cho mỗi video và nền tảng."""
        vals = {k: m.get(k) for k in METRICS}
        if all(v is None for v in vals.values()):
            return
        for k, v in vals.items():
            if v is not None and (v < 0 or (k == "retention" and v > 1000)):
                raise ValueError("Số liệu không hợp lệ")
        taken = now()
        age = (taken - posted_at(post, platform)).total_seconds() / 3600
        self.run("INSERT OR REPLACE INTO stat VALUES(?,?,?,?,?,?,?,?,?,?,?)", post["id"], platform,
                 taken.date().isoformat(), age, source, *vals.values())

    def scores(self, platform: str, posts=None) -> dict:
        """Số liệu để đánh giá: mỗi video dùng lần đo đầu tiên từ 48 giờ trở đi, cho công bằng giữa video cũ và mới."""
        posts = posts or self.posts()
        first, latest = {}, {}
        for r in self.rows("SELECT * FROM stat WHERE platform=? ORDER BY taken", platform):
            latest[r["post"]] = r
            if r["age_h"] >= MATURE_H:
                first.setdefault(r["post"], r)
        videos, chans = [], []
        for p in posts:
            if p["id"] in latest:
                videos.append({"id": p["id"], "channel": p["channel"], "title": p["title"], "date": p["date"],
                               "latest": latest[p["id"]], "h48": first.get(p["id"]),
                               "url": p["state"].get(platform, {}).get("url", "")})
        for name in self.channels():
            vs = [v for v in videos if v["channel"] == name and v["h48"]
                  and v["h48"]["views"] is not None][-RECENT_N:]
            views = [v["h48"]["views"] for v in vs]
            ret = [v["h48"]["retention"] for v in vs if v["h48"]["retention"] is not None]
            fol = [(v["h48"]["follows"], v["h48"]["views"]) for v in vs if v["h48"]["follows"] is not None]
            fv = sum(b for _, b in fol)
            chans.append({"channel": name, "n": len(vs),
                          "views": statistics.median(views) if views else None,
                          "retention": round(statistics.mean(ret), 1) if ret else None,
                          "follow_rate": round(sum(a for a, _ in fol) * 1000 / fv, 2) if fv else None})
        return {"channels": chans, "videos": videos[::-1], "need": RECENT_N}

    # ---- nhập bảng Excel cũ ----
    def import_xlsx(self, path: Path | None = None) -> dict:
        """Đọc 'Lộ trình đăng…xlsx': giờ đăng từng kênh/video, dấu ✓ đã đăng, link và số liệu đã ghi.
        Chỉ bổ sung chỗ còn trống, không đè lên những gì đã có trong tool."""
        path = path or next(iter(sorted(self.lib.glob("Lộ trình*.xlsx"))), None)
        n = {"da_dang": 0, "gio": 0, "so_lieu": 0, "khong_khop": 0}
        if not path:
            return n
        book = read_xlsx(path)
        channels, saved = self.channels(), {r["name"] for r in self.rows("SELECT name FROM channel")}
        for r in book.get("Kênh", [])[1:]:
            name = r.get("A", ("",))[0]
            if name not in channels or name in saved:
                continue
            plats = r.get("E", ("",))[0].lower()
            ch = {"platforms": [p for p in PLATFORMS if p in plats] or ["tiktok", "facebook"]}
            for col, key in (("D", "gio_toi"), ("G", "gio_trua")):
                if t := frac_time(r.get(col, ("",))[0]):
                    ch[key] = t
            self.set_channel(name, **ch)
        channels, posts = self.channels(), self.posts()
        by_name = {p["id"]: p for p in posts}
        by_ep = {(p["channel"], m[1]): p for p in posts if (m := re.match(r"(Tập \d+)\b", p["title"]))}
        plans = {r["post"] for r in self.rows("SELECT post FROM plan")}
        for r in book.get("Lộ trình", [])[1:]:
            get = lambda c: r.get(c, ("", ""))[0].strip()  # noqa: E731
            ch, title = get("D"), get("E")
            if ch not in channels:
                continue
            ep = re.match(r"(Tập \d+)\b", title)
            p = by_name.get(f"{ch}|{title}") or (ep and by_ep.get((ch, ep[1])))
            if not p:
                n["khong_khop"] += "chưa có kịch bản" not in (title + get("G")).lower()
                continue
            val, formula = r.get("C", ("", ""))
            t = frac_time(val) if not formula else channels[ch]["gio_trua" if "$G$" in formula else "gio_toi"]
            if t and t != p["time"] and p["id"] not in plans:
                self.run("INSERT INTO plan VALUES(?,NULL,?)", p["id"], t)
                n["gio"] += 1
                p["time"] = t
            for col, link, views, plat in (("H", "L", "N", "tiktok"), ("I", "M", "O", "facebook")):
                if plat in p["state"] or not (get(col) or get(link)):
                    continue
                url = get(link) if get(link).startswith("https://") else ""
                self.set_state(p["id"], plat, "posted", url, at=f"{p['date']}T{p['time']}:00")
                n["da_dang"] += 1
                if get(views):
                    ret = num(get("P"))
                    self.run("INSERT OR IGNORE INTO stat(post,platform,taken,age_h,source,views,follows,retention) "
                             "VALUES(?,?,?,?,?,?,?,?)", p["id"], plat, p["date"], MATURE_H, "excel", num(get(views)),
                             num(get("Q")) if plat == "tiktok" else None,
                             (ret * 100 if ret and ret <= 1 else ret) if plat == "tiktok" else None)
                    n["so_lieu"] += 1
        return n


def posted_at(post: dict, platform: str) -> dt.datetime:
    s = post["state"].get(platform)
    return dt.datetime.fromisoformat(s["at"] if s and s.get("at") else f"{post['date']}T{post['time']}:00")


def due(post: dict) -> dt.datetime:
    return dt.datetime.fromisoformat(f"{post['date']}T{post['time']}:00")


def clean_time(t: str) -> str:
    m = re.fullmatch(r"(\d{1,2})[:h](\d{2})", (t or "").strip())
    if not m or int(m[1]) > 23 or int(m[2]) > 59:
        raise ValueError(f"Giờ không hợp lệ: '{t}' (ví dụ đúng: 19:30)")
    return f"{int(m[1]):02d}:{m[2]}"


def frac_time(v: str) -> str:
    """Giờ kiểu Excel (0.8125) → 19:30."""
    f = num(v)
    if f is None or not 0 <= f < 1:
        return ""
    mins = round(f * 1440)
    return f"{mins // 60:02d}:{mins % 60:02d}"


def num(v):
    try:
        f = float(str(v).replace("%", "").strip())
        return int(f) if f == int(f) else f
    except ValueError:
        return None


def probe(path: str) -> float | None:
    try:
        r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                           capture_output=True, text=True, timeout=30, creationflags=0x08000000)
        return round(float(r.stdout), 1)
    except (OSError, ValueError, subprocess.TimeoutExpired):
        return None


def read_xlsx(path: Path) -> dict[str, list[dict]]:
    """Đọc xlsx bằng thư viện chuẩn: {tên trang: [{cột: (giá trị, công thức)}]}."""
    def texts(s):
        return html.unescape("".join(re.findall(r"<t(?: [^>]*)?>([^<]*)</t>", s)))

    with zipfile.ZipFile(path) as z:
        ss = []
        if "xl/sharedStrings.xml" in z.namelist():
            ss = [texts(s) for s in re.findall(r"<si>(.*?)</si>", z.read("xl/sharedStrings.xml").decode("utf-8"), re.S)]
        rels = {}
        for tag in re.findall(r"<Relationship [^>]*>", z.read("xl/_rels/workbook.xml.rels").decode("utf-8")):
            rels[re.search(r'Id="([^"]+)"', tag)[1]] = re.search(r'Target="([^"]+)"', tag)[1]
        book = {}
        for tag in re.findall(r"<sheet [^>]*>", z.read("xl/workbook.xml").decode("utf-8")):
            target = rels[re.search(r'r:id="([^"]+)"', tag)[1]].lstrip("/")
            x = z.read(target if target.startswith("xl/") else f"xl/{target}").decode("utf-8")
            rows = []
            for row in re.findall(r"<row\b.*?</row>", x, re.S):
                cells = {}
                for attr, body in re.findall(r"<c ([^>]*?)(?:/>|>(.*?)</c>)", row, re.S):
                    v = re.search(r"<v>(.*?)</v>", body, re.S)
                    f = re.search(r"<f[^>]*>(.*?)</f>", body, re.S)
                    val = ss[int(v[1])] if v and 't="s"' in attr else html.unescape(v[1]) if v else texts(body)
                    cells[re.search(r'r="([A-Z]+)', attr)[1]] = (val, f[1] if f else "")
                rows.append(cells)
            book[html.unescape(re.search(r'name="([^"]+)"', tag)[1])] = rows
    return book
