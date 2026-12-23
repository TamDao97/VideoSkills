"""Máy chủ nhỏ chạy trên máy (chỉ 127.0.0.1) cho trang quản lý đăng bài."""
import datetime as dt
import html
import queue
import re
import socket
import subprocess
import threading
import unicodedata
import webbrowser
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, RedirectResponse

from . import nen_tang as nt
from .kho import MATURE_H, PLATFORMS, Kho, due, now, posted_at

PORT = 8765
PAGE = Path(__file__).with_name("trang.html")
CHROME = [Path(p) for p in (r"C:\Program Files\Google\Chrome\Application\chrome.exe",
                            r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
                            r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")]
OPEN_URL = {
    "tiktok": "https://www.tiktok.com/tiktokstudio/upload", "tiktok_so_lieu": "https://www.tiktok.com/tiktokstudio/content",
    "facebook": "https://business.facebook.com/latest/reels_composer", "facebook_so_lieu": "https://business.facebook.com/latest/insights",
    "youtube": "https://studio.youtube.com", "youtube_so_lieu": "https://studio.youtube.com",
}
AUTO_STATS_H = 6


def norm(s: str) -> str:
    return re.sub(r"\W+", " ", unicodedata.normalize("NFC", s or "").lower()).strip()


class ViecNen:
    """Hàng đợi chạy lần lượt từng việc: đăng bài, lấy số liệu."""

    def __init__(self, kho: Kho, kn: nt.KetNoi):
        self.kho, self.kn, self.q = kho, kn, queue.Queue()
        self.log: list[dict] = []
        self.current = ""
        self.lock = threading.Lock()
        threading.Thread(target=self._loop, daemon=True).start()

    def note(self, ok: bool, msg: str):
        self.log = [{"at": now().strftime("%H:%M"), "ok": ok, "msg": msg}, *self.log][:30]

    def add(self, label, fn, *a):
        self.q.put((label, fn, a))

    def _loop(self):
        while True:
            label, fn, a = self.q.get()
            self.current = label
            try:
                fn(*a)
            except Exception as e:  # noqa: BLE001 — một việc lỗi không được làm chết hàng đợi
                self.note(False, f"{label}: {e}")
            finally:
                self.current = ""
                self.q.task_done()

    # ---- đăng ----
    def queue_publish(self, pid: str, platform: str, ngay: bool):
        """Kiểm tra + giữ chỗ ngay lập tức để bấm hai lần không đăng hai lần."""
        with self.lock:
            post = self.kho.post(pid)
            ch = self.kho.channels()[post["channel"]]
            if platform not in nt.API:
                raise ValueError("TikTok phải đăng tay")
            st = post["state"].get(platform)
            if st and st["status"] in ("posted", "scheduled", "uploading", "skip"):
                raise ValueError(f"{post['title']}: đã đăng, đã hẹn hoặc đã bỏ qua trên {platform}")
            if why := nt.check(platform, ch, post):
                raise ValueError(f"{post['title']}: {why}")
            if not ngay:
                self._check_time(due(post))
            self.kho.set_state(pid, platform, "uploading")
        self.add(f"{platform}: {post['channel']} – {post['title']}", self._publish, post, ch, platform, ngay)

    @staticmethod
    def _check_time(when):
        if when < now() + nt.FB_MIN_AHEAD:
            raise ValueError("Giờ đăng phải cách hiện tại ít nhất 15 phút. Hãy đổi giờ, hoặc bấm Đăng ngay")
        if when > now() + nt.FB_MAX_AHEAD:
            raise ValueError("Chỉ hẹn trước được tối đa 28 ngày")

    def _publish(self, post, ch, platform, ngay):
        when, rid = None if ngay else due(post), []

        def on_id(i):
            rid[:] = [i]
            self.kho.set_state(post["id"], platform, "uploading", rid=i)
        try:
            if when:
                self._check_time(when)  # đợi lâu trong hàng đợi có thể đã trễ giờ
            r = nt.API[platform]["publish"](self.kn, ch, post, when, on_id)
        except Exception as e:  # noqa: BLE001
            msg = str(e)
            if isinstance(e, nt.LoiNenTang) and not e.chac:
                msg += ". Không chắc bài đã lên hay chưa: mở kênh kiểm tra trước khi đăng lại"
            self.kho.set_state(post["id"], platform, "error", rid=rid[0] if rid else "", error=msg)
            self.note(False, f"{post['channel']} – {post['title']} ({platform}): {msg}")
            return
        self.kho.set_state(post["id"], platform, "scheduled" if when else "posted", r["url"], r["id"],
                           at=when.isoformat() if when else None)
        self.note(True, f"{'Đã hẹn giờ' if when else 'Đã đăng'} {platform}: {post['channel']} – {post['title']}")

    # ---- số liệu ----
    def refresh(self):
        """Dò bài đã đăng, xác nhận bài hẹn giờ đã lên, lấy số liệu mới."""
        got = 0
        for name, ch in self.kho.channels().items():
            for plat, cid in (("facebook", ch["fb_page_id"]), ("youtube", ch["yt_channel_id"])):
                if not cid:
                    continue
                try:
                    self._match(name, ch, plat)
                    self._confirm(name, ch, plat)
                    posts = [p for p in self.kho.posts() if p["channel"] == name]
                    items = {s["remote_id"]: p for p in posts
                             if (s := p["state"].get(plat)) and s["status"] == "posted" and s["remote_id"]}
                    for vid, m in nt.API[plat]["stats"](self.kn, ch, [(v, p["duration"]) for v, p in items.items()]).items():
                        self.kho.add_stat(items[vid], plat, "api", **m)
                        got += 1
                except (nt.LoiNenTang, ValueError, KeyError) as e:
                    self.note(False, f"Số liệu {plat} – {name}: {e}")
        self.kho.meta("lan_lay_cuoi", now().isoformat())
        if got:
            self.note(True, f"Đã cập nhật số liệu {got} video")

    def _confirm(self, name, ch, plat):
        for p in self.kho.posts():
            s = p["state"].get(plat)
            if p["channel"] == name and s and s["status"] == "scheduled" and posted_at(p, plat) < now():
                if nt.API[plat]["is_live"](self.kn, ch, s["remote_id"]):
                    self.kho.set_state(p["id"], plat, "posted", s["url"], s["remote_id"], at=s["at"])

    def _match(self, name, ch, plat):
        """Bài đăng tay: khớp dòng đầu mô tả (Facebook) hoặc tiêu đề (YouTube) để tự điền link."""
        field = "facebook" if plat == "facebook" else "youtube_title"
        want: dict[str, list] = {}
        for p in self.kho.posts():
            s = p["state"].get(plat)
            if p["channel"] == name and p["text"][field] and due(p) < now() and \
                    (not s or s["status"] == "error" or (s["status"] == "posted" and not s["remote_id"])):
                want.setdefault(norm(p["text"][field].split("\n")[0]), []).append((p, s))
        if not want:
            return
        for r in nt.API[plat]["list"](self.kn, ch):
            hit = want.get(norm(r["text"].split("\n")[0]))
            if hit and len(hit) == 1:   # trùng tên thì không đoán
                p, s = hit[0]
                s = s if s and s["status"] == "posted" else None
                self.kho.set_state(p["id"], plat, "posted", r["url"], r["id"], at=s["at"] if s else due(p).isoformat())
                want.pop(norm(r["text"].split("\n")[0]))


def create_app(kho: Kho, kn: nt.KetNoi, port: int = PORT) -> FastAPI:
    app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
    viec = ViecNen(kho, kn)
    app.state.viec = viec
    hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}

    @app.middleware("http")
    async def guard(req: Request, nxt):
        # chỉ trang này trên máy này được ra lệnh: chặn website khác gọi trộm vào cổng nội bộ
        if req.headers.get("host") not in hosts:
            return JSONResponse({"detail": "Không được phép"}, 403)
        if req.method != "GET" and req.headers.get("x-vs") != "1":
            return JSONResponse({"detail": "Không được phép"}, 403)
        return await nxt(req)

    @app.exception_handler(ValueError)
    async def bad(_, e):
        return JSONResponse({"detail": str(e)}, 400)

    @app.exception_handler(nt.LoiNenTang)
    async def bad_platform(_, e):
        return JSONResponse({"detail": str(e)}, 400)

    @app.get("/", response_class=HTMLResponse)
    def home():
        return HTMLResponse(PAGE.read_text("utf-8"), headers={"Cache-Control": "no-store"})

    @app.get("/api/du-lieu")
    def data():
        posts, chans = kho.posts(), kho.channels()
        for p in posts:
            p["auto"] = {k: nt.check(k, chans[p["channel"]], p) for k in nt.API}
            p["has_video"], p["has_cover"] = bool(p.pop("video")), bool(p.pop("cover"))
        have = {(r["post"], r["platform"]) for r in kho.rows("SELECT DISTINCT post, platform FROM stat WHERE age_h>=?", MATURE_H)}
        can_nhap = [{"id": p["id"], "platform": k, "at": posted_at(p, k).isoformat()} for p in posts
                    for k, s in p["state"].items() if s["status"] == "posted" and (p["id"], k) not in have
                    and (now() - posted_at(p, k)).total_seconds() >= MATURE_H * 3600]
        return {"now": now().isoformat(), "posts": posts, "channels": list(chans.values()), "ket_noi": kn.public(),
                "can_nhap": can_nhap, "viec": {"current": viec.current, "left": viec.q.qsize(), "log": viec.log},
                "lan_lay_cuoi": kho.meta("lan_lay_cuoi")}

    @app.get("/api/viec")
    def jobs():
        return {"current": viec.current, "left": viec.q.qsize(), "log": viec.log}

    @app.get("/api/danh-gia/{platform}")
    def scores(platform: str):
        if platform not in PLATFORMS:
            raise HTTPException(404)
        return kho.scores(platform)

    @app.get("/file/{kind}")
    def media(kind: str, id: str):
        p = kho.post(id)
        f = {"bia": p["cover"], "video": p["video"]}.get(kind)
        if not f:
            raise HTTPException(404)
        return FileResponse(f, headers={"Cache-Control": "max-age=600"})

    @app.post("/api/trang-thai")
    def set_state(b: dict):
        """Đánh dấu tay một hoặc nhiều video. status rỗng = bỏ dấu."""
        posts = {p["id"]: p for p in kho.posts()}
        for i in b["ids"]:
            if i not in posts:
                raise ValueError("Không thấy video này")
            cur = posts[i]["state"].get(b["platform"])
            if cur and cur["status"] == "uploading":
                raise ValueError("Video đang được tải lên, đợi xong đã")
        for i in b["ids"]:
            if not b.get("status"):
                kho.clear_state(i, b["platform"])
                continue
            cur = posts[i]["state"].get(b["platform"]) or {}
            d = due(posts[i])
            keep = cur.get("at") if cur.get("status") == "posted" else None
            kho.set_state(i, b["platform"], b["status"], b.get("url", cur.get("url", "")).strip(),
                          at=(d if b["status"] == "scheduled" else min(d, now())).isoformat() if not keep else keep)
        return {"ok": True}

    @app.post("/api/lich")
    def plan(b: dict):
        kho.set_plan(b["id"], b["date"], b["time"])
        return {"ok": True}

    @app.post("/api/dang")
    def publish(b: dict):
        """items: [{id, platform}] — giao diện luôn cho xem danh sách và hỏi lại trước khi gọi."""
        errs, n = [], 0
        for it in b["items"]:
            try:
                viec.queue_publish(it["id"], it["platform"], bool(b.get("ngay")))
                n += 1
            except ValueError as e:
                errs.append(str(e))
        return {"queued": n, "errors": errs}

    @app.post("/api/so-lieu")
    def stats(b: dict):
        posts = {p["id"]: p for p in kho.posts()}
        for r in b["rows"]:
            if r["id"] not in posts or r["platform"] not in PLATFORMS:
                raise ValueError("Không thấy video này")
            kho.add_stat(posts[r["id"]], r["platform"], "tay", **r["m"])
        return {"ok": True}

    @app.post("/api/cap-nhat")
    def refresh():
        viec.add("Đang lấy số liệu", viec.refresh)
        return {"ok": True}

    @app.post("/api/nhap-excel")
    def excel():
        return kho.import_xlsx()

    @app.post("/api/kenh")
    def channel(b: dict):
        name, change = b["name"], dict(b["change"])
        for key, src, label in (("fb_page_id", kn.data["facebook"]["pages"], "fb_page_name"),
                                ("yt_channel_id", kn.data["youtube"]["channels"], "yt_channel_name")):
            if change.get(key):
                if change[key] not in src:
                    raise ValueError("Trang/kênh này chưa được nối")
                for n, c in kho.channels().items():
                    if n != name and c[key] == change[key]:
                        raise ValueError(f"Đã nối với kênh '{n}' rồi. Hai kênh không thể chung một nơi đăng")
                change[label] = src[change[key]]["name"]
        kho.set_channel(name, **change)
        return {"ok": True}

    @app.post("/api/mo")
    def open_(b: dict):
        """Mở thư mục video, hoặc mở nền tảng bằng hồ sơ Chrome riêng của kênh (mỗi kênh đăng nhập một lần)."""
        if b["what"] == "file":
            p = kho.post(b["id"])
            subprocess.Popen(f'explorer /select,"{p["video"] or p["folder"]}"')
            return {"ok": True}
        url = OPEN_URL.get(b["what"])
        if not url or b["channel"] not in kho.channels():
            raise ValueError("Không mở được")
        exe = next((c for c in CHROME if c.exists()), None)
        if not exe:
            raise ValueError("Máy chưa cài Chrome")
        prof = nt.APPDATA / "trinh-duyet" / re.sub(r"[^\w]+", "-", b["channel"])
        prof.mkdir(parents=True, exist_ok=True)
        subprocess.Popen([str(exe), f"--user-data-dir={prof}", "--no-first-run", "--no-default-browser-check", url])
        return {"ok": True}

    # ---- kết nối ----
    @app.post("/api/facebook")
    def fb(b: dict):
        n = nt.fb_connect(kn, b["app_id"].strip(), b["secret"].strip(), b["token"].strip())
        used = {c["fb_page_id"] for c in kho.channels().values()}
        by = {}
        for i, p in kn.data["facebook"]["pages"].items():
            by.setdefault(norm(p["name"]), []).append(i)
        for name, c in kho.channels().items():   # Page trùng tên kênh → tự ghép
            ids = by.get(norm(name), [])
            if not c["fb_page_id"] and len(ids) == 1 and ids[0] not in used:
                kho.set_channel(name, fb_page_id=ids[0], fb_page_name=kn.data["facebook"]["pages"][ids[0]]["name"])
        return {"pages": n}

    @app.post("/api/youtube")
    def yt(b: dict):
        cid, sec = b["client_id"].strip(), b["secret"].strip()
        if not cid.endswith(".apps.googleusercontent.com") or not sec:
            raise ValueError("Client ID phải kết thúc bằng .apps.googleusercontent.com và cần cả Client secret")
        kn.data["youtube"].update(client_id=cid, client_secret=sec)
        kn.save()
        return {"ok": True}

    @app.get("/noi-youtube")
    def yt_go(kenh: str):
        if kenh not in kho.channels():
            raise HTTPException(404)
        return RedirectResponse(nt.yt_auth_url(kn, kenh, f"http://127.0.0.1:{port}/oauth/youtube"))

    @app.get("/oauth/youtube", response_class=HTMLResponse)
    def yt_back(state: str = "", code: str = "", error: str = ""):
        try:
            if error or not code:
                raise nt.LoiNenTang("Bạn chưa cấp quyền")
            name, cid, yname = nt.yt_finish(kn, state, code)
            for n, c in kho.channels().items():
                if n != name and c["yt_channel_id"] == cid:
                    raise nt.LoiNenTang(f"Kênh YouTube '{yname}' đang nối với '{n}'. Hãy nối lại và chọn đúng kênh")
            kho.set_channel(name, yt_channel_id=cid, yt_channel_name=yname)
            msg = f"Đã nối {name} với kênh YouTube “{yname}”."
        except nt.LoiNenTang as e:
            msg = f"Chưa nối được: {e}."
        return f'<meta charset="utf-8"><body style="font:18px Segoe UI;padding:48px"><p>{html.escape(msg)}</p><p><a href="/#kenh">Quay lại trang quản lý</a></p>'

    return app


def serve(open_browser=True):
    import uvicorn

    url = f"http://127.0.0.1:{PORT}"
    with socket.socket() as s:
        s.settimeout(0.5)
        busy = s.connect_ex(("127.0.0.1", PORT)) == 0
    if busy:
        print(f"Trang quản lý đang chạy sẵn: {url}")
        if open_browser:
            webbrowser.open(url)
        return
    kho, kn = Kho(), nt.KetNoi()
    if not kho.meta("da_nhap_excel"):
        print("Nhập bảng lộ trình Excel:", kho.import_xlsx())
        kho.meta("da_nhap_excel", now().isoformat())
    app = create_app(kho, kn)

    def auto():
        last = kho.meta("lan_lay_cuoi")
        linked = any(c["fb_page_id"] or c["yt_channel_id"] for c in kho.channels().values())
        if linked and (not last or now() - dt.datetime.fromisoformat(last) > dt.timedelta(hours=AUTO_STATS_H)):
            app.state.viec.add("Đang lấy số liệu", app.state.viec.refresh)
        t = threading.Timer(1800, auto)
        t.daemon = True
        t.start()
    auto()
    print(f"\n  Trang quản lý đăng bài: {url}\n  Giữ cửa sổ này mở khi đang dùng. Đóng cửa sổ = tắt.\n")
    if open_browser:
        threading.Timer(1.2, webbrowser.open, [url]).start()
    uvicorn.run(app, host="127.0.0.1", port=PORT, log_level="warning")
