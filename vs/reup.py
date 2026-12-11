"""Reup dịch + lồng tiếng / vietsub — chạy hoàn toàn trong VideoSkills.

Luồng: start (tải video, nhận dạng lời gốc, tách nhạc nền, đo cao độ giọng, ảnh khung hình → segments.json + khung.jpg)
→ Claude xem khung hình, dịch vào vi.json + viết meta.json (chọn lồng tiếng hay vietsub, giọng từng nhân vật)
→ review (đo tốc độ đọc thật, người dùng duyệt) → build (giọng Việt + nhạc nền gốc, làm mờ phụ đề gốc, khung 9:16,
phụ đề / hook / thẻ "xem tiếp" theo phong cách kênh bằng Remotion → xuat-ban/).
"""
import hashlib
import json
import math
import re
import shutil
import subprocess
import time
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import numpy as np

from . import captions, qa, tts
from . import profile as profile_mod
from .paths import PROJECTS, ROOT, config

URL_RE = re.compile(r"https?://\S+")
OUT_ROOT = ROOT / "xuat-ban"
FPS, W, H = 30, 1080, 1920
MAX_TEMPO = 1.45   # tăng tốc tối đa để câu đọc vừa khung thời gian của câu gốc
WARN_TEMPO = 1.18  # nhanh hơn mức này nghe đã thấy vội → cảnh báo khi duyệt
SUB_CPS = 17       # vietsub: tối đa ~17 ký tự/giây mới kịp đọc
MODES = {"dub": "LỒNG TIẾNG Việt (bỏ giọng gốc, giữ nhạc nền)",
         "sub": "VIETSUB (giữ giọng gốc + phụ đề Việt)",
         "narrate": "LỜI KỂ Việt (giữ nhạc gốc, thêm giọng kể tự viết theo cảnh)"}
_CJK = re.compile(r"[぀-ヿ㐀-鿿가-힯]")

# Tùy chọn mặc định; ghi đè bằng mục `reup:` trong hồ sơ kênh
DEFAULT_OPTS = {
    "frame": "fill_blur",       # fill_blur = giữ nguyên hình, nền mờ lấp khung 9:16 | crop = cắt đầy khung
    "cover_orig_subs": True,    # tự tìm + làm mờ phụ đề in sẵn trên hình gốc
    "cover_band": None,         # chỉnh tay dải cần làm mờ: [y%, cao%] trên video gốc (bỏ qua tự tìm)
    "sub_on_cover": True,       # đặt phụ đề Việt vào đúng chỗ phụ đề gốc đã làm mờ
    "remove_vocals": True,      # lồng tiếng: tách bỏ giọng nói gốc, giữ nhạc nền + tiếng động
    "bg_volume": 70,            # % âm lượng nhạc nền gốc (sau khi tách giọng)
    "orig_volume": 15,          # % âm lượng tiếng gốc khi không tách giọng
    "hook": True,               # chữ hook to vài giây đầu
    "hook_seconds": 3.0,
    "part_label": True,         # video cắt nhiều phần: "(Phần k)" trên hook + "Xem tiếp Phần k+1" ở cuối
    "credit_source": True,      # ghi nguồn video gốc trong caption
}

# Giọng có sẵn cho nhân vật (meta.json "voices": {"A": "nu-tre", ...}); "ke" = giọng của kênh
VOICE_PRESETS = {
    # giọng VieNeu thật (vs voices) — chọn theo cao độ + phong cách đo được; trẻ em: chưa có giọng thật, dùng giọng nữ
    # trẻ/cao gần nhất
    "nam":            ("Hải Đăng", 0, 0),
    "nam-tre":        ("Quốc Tuấn", 0, 0),
    "nam-trung-nien": ("Phạm Tuyên", 0, 0),
    "ong-gia":        ("Thiền Tâm Đức", -4, 0),
    "be-trai":        ("Thanh Bình", 6, 0),
    "nu":             ("Ngọc Huyền", 0, 0),
    "nu-tre":         ("Trúc Ly", 0, 0),
    "nu-trung-nien":  ("Ngọc Linh", 0, 0),
    "ba-gia":         ("Kim Thanh", 0, 0),
    "be-gai":         ("Quỳnh Anh", 8, 0),
    "nam-mien-nam":   ("Minh Triết", 0, 0),
    "nu-mien-nam":    ("Thục Đoan", 0, 0),
    "nam-mien-trung": ("Quang Sơn", 0, 0),
    "nu-mien-trung":  ("Ngọc Trân", 0, 0),
}


def options(prof: dict) -> dict:
    o = {**DEFAULT_OPTS, **{k: v for k, v in (prof.get("reup") or {}).items() if k in DEFAULT_OPTS}}
    old = (prof.get("reup") or {}).get("title_mode")  # tên cũ
    if old is not None and "hook" not in (prof.get("reup") or {}):
        o["hook"] = old != "off"
    if o["frame"] not in ("fill_blur", "crop"):
        o["frame"] = "fill_blur"
    return o


# ---------------------------------------------------------------- tiện ích dự án
def _job(project: Path) -> dict:
    p = project / "job.json"
    if not p.exists():
        raise SystemExit(f"{project} không phải dự án reup (thiếu job.json)")
    return json.loads(p.read_text("utf-8"))


def _save_job(project: Path, job: dict):
    (project / "job.json").write_text(json.dumps(job, ensure_ascii=False, indent=1), "utf-8")


def _segments(project: Path) -> dict:
    return json.loads((project / "segments.json").read_text("utf-8"))


def _source(project: Path) -> Path:
    for p in sorted(project.glob("source.*")):
        if p.suffix.lower() not in (".part", ".ytdl", ".json", ".jpg", ".webp", ".png", ".txt"):
            return p
    raise SystemExit(f"Không thấy video gốc trong {project}")


def probe(path: Path) -> dict:
    r = subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", str(path)],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    d = json.loads(r.stdout or "{}")
    v = next((s for s in d.get("streams", []) if s.get("codec_type") == "video"), None)
    if not v:
        raise SystemExit("File không có hình video hoặc bị hỏng.")
    w, h = int(v.get("width") or 0), int(v.get("height") or 0)
    rot = 0
    for val in [(v.get("tags") or {}).get("rotate")] + [sd.get("rotation") for sd in v.get("side_data_list") or []]:
        try:
            rot = int(float(val)) if val is not None else rot
        except ValueError:
            pass
    if abs(rot) % 180 == 90:
        w, h = h, w
    dur = 0.0
    for x in ((d.get("format") or {}).get("duration"), v.get("duration")):
        try:
            dur = float(x)
            if dur > 0:
                break
        except (TypeError, ValueError):
            continue
    return {"width": w, "height": h, "duration": round(dur, 3),
            "has_audio": any(s.get("codec_type") == "audio" for s in d.get("streams", []))}


def _fingerprint(path: Path) -> str:
    """Dấu vân tay nội dung file (kích thước + 4 MB đầu) để phát hiện video đã reup rồi."""
    h = hashlib.sha1(str(path.stat().st_size).encode())
    with open(path, "rb") as f:
        h.update(f.read(4 << 20))
    return h.hexdigest()[:16]


def _done_before(fp: str, url: str, me: Path) -> list[str]:
    hits = []
    for jf in PROJECTS.glob("*/job.json"):
        if jf.parent == me or jf.parent.name.startswith(me.name + "_p"):
            continue
        try:
            j = json.loads(jf.read_text("utf-8"))
        except (OSError, ValueError):
            continue
        if (fp and j.get("fingerprint") == fp) or (url and (j.get("source_info") or {}).get("url") == url):
            hits.append(jf.parent.name)
    return hits


# ---------------------------------------------------------------- 1. tải video + phân tích
PLATFORMS = {"douyin": "Douyin", "bilibili": "Bilibili", "tiktok": "TikTok", "youtube": "YouTube", "kuaishou": "Kuaishou",
             "xiaohongshu": "Xiaohongshu", "weibo": "Weibo", "ixigua": "Xigua", "instagram": "Instagram",
             "facebook": "Facebook", "twitter": "X"}
DOUYIN_MSG = ("Douyin đang chặn tải video tự động. Cách làm: mở video trong app/web Douyin → Chia sẻ → Lưu về máy "
              "(保存本地) nếu tác giả cho phép, rồi đưa đường dẫn file cho Claude.")


def _normalize_url(url: str) -> str:
    """Link Douyin dạng trang tìm kiếm/cá nhân có ?modal_id=… → link video trực tiếp."""
    try:
        p = urlparse(url)
    except ValueError:
        return url
    if not (p.hostname or "").endswith("douyin.com"):
        return url
    q = parse_qs(p.query)
    vid = next((v for k in ("modal_id", "vid", "aweme_id") for v in q.get(k, []) if v.isdigit()), None)
    return f"https://www.douyin.com/video/{vid}" if vid else url


def _download(url: str, project: Path, log) -> dict:
    import yt_dlp

    url = _normalize_url(url)
    last = [-1]

    def hook(d):
        if d.get("status") == "downloading":
            total = d.get("total_bytes") or d.get("total_bytes_estimate")
            if total:
                pct = int(100 * (d.get("downloaded_bytes") or 0) / total) // 25 * 25
                if pct > last[0]:
                    log(f"  tải {pct}%")
                    last[0] = pct

    opts = {"outtmpl": str(project / "source.%(ext)s"), "format": "bv*+ba/b",
            "format_sort": ["res:1080", "vcodec:h264", "acodec:aac"], "merge_output_format": "mp4",
            "noplaylist": True, "playlist_items": "1", "quiet": True, "no_warnings": True, "noprogress": True,
            "retries": 5, "fragment_retries": 5, "concurrent_fragment_downloads": 4, "progress_hooks": [hook]}
    cookies = config().get("cookies_file") or ""
    if cookies and Path(cookies).exists():
        opts["cookiefile"] = cookies
        log("Dùng cookies đăng nhập (cookies_file trong config.local.yaml)")
    log(f"Đang tải: {url}")
    try:
        with yt_dlp.YoutubeDL(opts) as ydl:
            info = ydl.extract_info(url, download=True)
    except Exception as e:
        msg = re.sub(r"\x1b\[[0-9;]*m", "", str(e)).replace("ERROR: ", "").strip()
        if "douyin.com" in url:
            raise SystemExit(DOUYIN_MSG)
        hint = ""
        if any(k in msg.lower() for k in ("cookie", "login", "sign in", "403", "captcha", "412")):
            hint = (" → Nền tảng này cần đăng nhập: xuất cookies.txt từ trình duyệt (tiện ích \"Get cookies.txt LOCALLY\") "
                    "rồi ghi đường dẫn vào cookies_file trong config.local.yaml. Hoặc tải video về máy rồi đưa đường dẫn file.")
        raise SystemExit(f"Không tải được video: {msg[:300]}{hint}")
    if info and info.get("_type") == "playlist" and info.get("entries"):
        info = next((e for e in info["entries"] if e), info)
    title = (info.get("title") or "").strip()
    desc = (info.get("description") or "").strip()
    if not title or title.lower().startswith(("video by", "douyin video")):
        title = desc[:100] or title
    key = (info.get("extractor_key") or info.get("extractor") or "").lower()
    return {"title": title[:150], "description": desc[:600],
            "uploader": info.get("uploader") or info.get("channel") or info.get("uploader_id") or "",
            "platform": next((v for k, v in PLATFORMS.items() if k in key), info.get("extractor_key") or ""),
            "url": info.get("webpage_url") or url}


def _grab(src: Path, t: float, width: int):
    from PIL import Image

    out = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0.0, t):.2f}", "-i", str(src), "-frames:v", "1",
                          "-vf", f"scale={width}:-2", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
    if not out:
        return None
    import io
    return Image.open(io.BytesIO(out)).convert("RGB")


def contact_sheet(project: Path, times: list[float], labels: list[str], out: Path, cols: int = 4) -> Path:
    """Ảnh ghép các khung hình của video gốc kèm nhãn thời gian — để Claude xem bối cảnh, ai đang nói, watermark."""
    from PIL import Image, ImageDraw, ImageFont

    src = _source(project)
    media = _job(project).get("media") or probe(src)
    vertical = media["height"] >= media["width"]
    cw = 300 if vertical else 420
    frames = [_grab(src, t, cw) for t in times]
    frames = [(f, l) for f, l in zip(frames, labels) if f is not None]
    if not frames:
        raise SystemExit("Không lấy được khung hình nào")
    ch = max(f.height for f, _ in frames)
    rows = math.ceil(len(frames) / cols)
    sheet = Image.new("RGB", (cols * (cw + 6) + 6, rows * (ch + 6) + 6), (34, 34, 34))
    try:
        font = ImageFont.truetype("arialbd.ttf", 22)
    except OSError:
        font = ImageFont.load_default()
    d = ImageDraw.Draw(sheet)
    for i, (f, label) in enumerate(frames):
        x, y = 6 + (i % cols) * (cw + 6), 6 + (i // cols) * (ch + 6)
        sheet.paste(f, (x, y))
        tw = d.textlength(label, font=font)
        d.rectangle([x, y, x + tw + 12, y + 30], fill=(0, 0, 0))
        d.text((x + 6, y + 3), label, fill=(255, 220, 0), font=font)
    sheet.save(out, quality=88)
    return out


def frames_for(project: Path, ids: list[int] | None = None) -> Path:
    """khung.jpg: 12–20 khung rải đều; hoặc khung giữa các câu được chọn (khung_cau.jpg) để xem ai đang nói."""
    data = _segments(project)
    dur = float(data.get("duration") or 0)
    if ids:
        segs = {s["id"]: s for s in data["segments"]}
        pick = [segs[i] for i in ids if i in segs]
        times = [(s["start"] + s["end"]) / 2 for s in pick]
        labels = [f"[{s['id']}] {s['start']:.1f}s" for s in pick]
        return contact_sheet(project, times, labels, project / "khung_cau.jpg")
    n = 12 if dur <= 75 else 16 if dur <= 180 else 20
    times = [dur * (i + 0.5) / n for i in range(n)]
    return contact_sheet(project, times, [f"{t:.1f}s" for t in times], project / "khung.jpg")


def _analyze(project: Path, src: Path, media: dict, lang: str | None, log):
    """Nhận dạng lời → tách nhạc nền → đo cao độ giọng từng câu → segments.json; ảnh khung hình khung.jpg."""
    from . import asr

    job = _job(project)
    info = job.get("source_info") or {}
    if not media["has_audio"]:
        tr = {"language": None, "segments": []}
    else:
        t0 = time.time()
        tr = asr.transcribe(src, lang=lang, log=log)
        log(f"Nhận dạng xong {len(tr['segments'])} câu ({time.time() - t0:.0f}s)")
        inst = project / "audio" / "nen.wav"
        if not inst.exists():
            inst.parent.mkdir(exist_ok=True)
            from . import separate
            try:
                separate.run(src, inst, log=log)
            except Exception as e:
                log(f"⚠ Không tách được giọng gốc ({e})")
        asr.pitch_segments(src, inst if inst.exists() else None, tr["segments"])
    data = {"source_title": info.get("title", ""), "uploader": info.get("uploader", ""),
            "platform": info.get("platform", ""), "description": info.get("description", ""),
            "duration": media["duration"], "language": tr["language"], "segments": tr["segments"]}
    (project / "segments.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), "utf-8")
    frames_for(project)


def start(sources: list[str], channel: str, lang: str | None = None, log=print) -> list[Path]:
    """Mỗi nguồn → một dự án có segments.json (lời gốc + cao độ giọng) và khung.jpg để Claude dịch."""
    prof = profile_mod.load(channel)
    created = []
    for s in (x.strip().strip('"') for x in sources):
        if not s:
            continue
        is_url = bool(URL_RE.match(s))
        key = hashlib.sha1(s.encode("utf-8")).hexdigest()[:6]
        proj = next(iter(sorted(PROJECTS.glob(f"*_{prof['slug']}_reup_{key}"))), None) or \
            PROJECTS / f"{time.strftime('%Y-%m-%d')}_{prof['slug']}_reup_{key}"
        proj.mkdir(parents=True, exist_ok=True)
        log(f"===== {proj.name} =====")
        job = json.loads((proj / "job.json").read_text("utf-8")) if (proj / "job.json").exists() else {}
        job.update(channel=prof["slug"], source=s)
        try:
            src = _source(proj)
        except SystemExit:
            if is_url:
                job["source_info"] = _download(s, proj, log)
                src = _source(proj)
            else:
                p = Path(s).expanduser().resolve()
                if not p.exists():
                    raise SystemExit(f"Không thấy file: {p}")
                src = proj / ("source" + (p.suffix.lower() or ".mp4"))
                log(f"Chép file: {p.name}")
                shutil.copy2(p, src)
                job["source_info"] = {"title": p.stem, "uploader": "", "platform": "", "url": ""}
        job["fingerprint"] = _fingerprint(src)
        media = job["media"] = probe(src)
        _save_job(proj, job)
        dup = _done_before(job["fingerprint"], (job.get("source_info") or {}).get("url", ""), proj)
        if dup:
            log(f"⚠ VIDEO NÀY ĐÃ TỪNG LÀM: {', '.join(dup)}")
        log(f"Video gốc: {media['width']}x{media['height']}, {media['duration']:.0f}s, "
            f"{'có' if media['has_audio'] else 'KHÔNG có'} âm thanh")
        if media["duration"] > 180:
            log("⚠ Video dài hơn 3 phút — nên chọn đoạn hay rồi cắt thành các phần (vs reup cut)")
        if not (proj / "segments.json").exists():
            _analyze(proj, src, media, lang, log)
        created.append(proj)
    return created


def _parse_range(r: str) -> tuple[float, float]:
    def sec(x: str) -> float:
        parts = [float(p) for p in x.strip().split(":")]
        return sum(v * 60 ** i for i, v in enumerate(reversed(parts)))
    a, b = r.split("-")
    return sec(a), sec(b)


def cut(project: Path, ranges: list[str], log=print) -> list[Path]:
    """Cắt video dài thành các phần (mỗi phần một dự án <dự án>_p1, _p2…), dùng lại lời gốc, cao độ giọng,
    nhạc nền đã tách, vị trí phụ đề gốc và bản dịch nếu đã có. ranges: ["0-75", "1:15-2:30", ...]."""
    job = _job(project)
    src = _source(project)
    data = _segments(project)
    vi_all = json.loads((project / "vi.json").read_text("utf-8")) if (project / "vi.json").exists() else {}
    outs = []
    spans = [_parse_range(r) for r in ranges]
    for k, (a, b) in enumerate(spans, 1):
        out = project.parent / f"{project.name}_p{k}"
        out.mkdir(exist_ok=True)
        (out / "audio").mkdir(exist_ok=True)
        log(f"Phần {k}/{len(spans)}: {a:.1f}s – {b:.1f}s → {out.name}")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", str(src), "-t", f"{b - a:.3f}",
                        "-map", "0:v:0", "-map", "0:a:0?", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", str(out / "source.mp4")], check=True)
        if (project / "audio" / "nen.wav").exists():
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", str(project / "audio" / "nen.wav"),
                            "-t", f"{b - a:.3f}", str(out / "audio" / "nen.wav")], check=True)
        if (project / "textband.json").exists():
            shutil.copy2(project / "textband.json", out / "textband.json")
        segs, vi_new = [], {}
        for x in data["segments"]:
            s0, s1 = float(x["start"]), float(x["end"])
            overlap = min(s1, b) - max(s0, a)
            if overlap <= 0 or overlap < 0.5 * (s1 - s0):
                continue
            if str(x["id"]) in vi_all:
                vi_new[str(len(segs))] = vi_all[str(x["id"])]
            segs.append({**x, "id": len(segs), "start": round(max(0.0, s0 - a), 2), "end": round(min(b, s1) - a, 2)})
        part = {**data, "segments": segs, "duration": round(b - a, 3)}
        (out / "segments.json").write_text(json.dumps(part, ensure_ascii=False, indent=1), "utf-8")
        if vi_new:
            (out / "vi.json").write_text(json.dumps(vi_new, ensure_ascii=False, indent=1), "utf-8")
        _save_job(out, {**job, "media": probe(out / "source.mp4"), "part_of": project.name, "range": [a, b],
                        "part": k, "parts": len(spans)})
        frames_for(out)
        outs.append(out)
    return outs


# ---------------------------------------------------------------- 2. bản dịch + duyệt
def _load_translation(project: Path) -> tuple[dict, dict]:
    """vi.json: {"id": "câu"} hoặc {"id": {"text": "câu", "voice": "A"}} → {id: {"text", "voice"}}; meta.json."""
    vi_p, meta_p = project / "vi.json", project / "meta.json"
    if not vi_p.exists() or not meta_p.exists():
        raise SystemExit("Thiếu vi.json (bản dịch) hoặc meta.json (hook/tiêu đề/caption/hashtag) trong dự án")
    raw = json.loads(vi_p.read_text("utf-8"))
    if isinstance(raw, list):
        raw = {x.get("id", i): x for i, x in enumerate(raw)}
    vi = {}
    for k, v in raw.items():
        if isinstance(v, dict):
            vi[int(k)] = {"text": str(v.get("text", v.get("t", ""))).strip(), "voice": str(v.get("voice", v.get("v", "")) or ""),
                          "at": v.get("at")}
        else:
            vi[int(k)] = {"text": str(v).strip(), "voice": "", "at": None}
    meta = json.loads(meta_p.read_text("utf-8"))
    if meta.get("mode", "dub") not in MODES:
        raise SystemExit("meta.json: mode phải là \"dub\" (lồng tiếng), \"sub\" (vietsub giữ giọng gốc) "
                         "hoặc \"narrate\" (giữ nhạc gốc + lời kể Việt tự viết)")
    if meta.get("mode") == "narrate" and any(v["at"] is None for v in vi.values()):
        raise SystemExit("mode narrate: mỗi câu trong vi.json cần \"at\" (giây bắt đầu đọc)")
    return vi, meta


def _lines(data: dict, vi: dict, meta: dict) -> list[dict]:
    """Các "câu" để lồng tiếng/phụ đề: câu gốc (dub/sub), hoặc câu kể tự viết theo mốc "at" (narrate)."""
    if meta.get("mode") != "narrate":
        return data["segments"]
    total = float(data.get("duration") or 0)
    ks = sorted(vi, key=lambda k: float(vi[k]["at"]))
    return [{"id": k, "start": float(vi[k]["at"]),
             "end": float(vi[ks[i + 1]]["at"]) if i + 1 < len(ks) else total, "src": "(lời kể)"} for i, k in enumerate(ks)]


def _voices(meta: dict, prof: dict) -> dict:
    """Bảng giọng: "" / "ke" = giọng kênh; khóa khác theo meta.json "voices" (tên preset hoặc {name, rate, pitch})."""
    base = {"name": prof["voice"]["name"], "rate": int(prof["voice"]["rate"]), "pitch": 0}
    out = {"": base, "ke": base}
    for key, v in (meta.get("voices") or {}).items():
        if isinstance(v, str):
            if v == "ke":
                out[key] = base
            elif v in VOICE_PRESETS:
                out[key] = dict(zip(("name", "rate", "pitch"), VOICE_PRESETS[v]))
            else:  # tên giọng VieNeu / Edge
                try:
                    out[key] = {"name": tts.check_voice(v), "rate": 0, "pitch": 0}
                except SystemExit:
                    raise SystemExit(f"meta.json voices: giọng '{v}' không có. Có: ke, {', '.join(VOICE_PRESETS)}, "
                                     f"hoặc tên giọng (vs voices)")
        else:
            p = VOICE_PRESETS.get(v.get("preset", ""), (base["name"], base["rate"], 0))
            out[key] = {"name": v.get("name", p[0]), "rate": int(v.get("rate", p[1])), "pitch": int(v.get("pitch", p[2]))}
    for k, v in VOICE_PRESETS.items():  # cho phép ghi thẳng tên preset vào "voice" của từng câu
        out.setdefault(k, dict(zip(("name", "rate", "pitch"), v)))
    return out


def _speech(f: Path, tempo: float = 1.0) -> tuple[np.ndarray, float]:
    """Giọng đọc đã cắt khoảng lặng thừa đầu/cuối (Edge TTS để ~0,2s đầu + ~0,8s cuối; VieNeu ít hơn) → (âm thanh, giây đã cắt ở đầu
    tính trên bản gốc chưa tăng tốc)."""
    raw = tts.decode(f)
    nz = np.flatnonzero(np.abs(raw) > 0.01)
    a = max(0, int(nz[0]) - int(0.03 * tts.SR)) if len(nz) else 0
    b = min(len(raw), int(nz[-1]) + int(0.10 * tts.SR)) if len(nz) else len(raw)
    if tempo > 1.01:
        sped = tts.decode(f, tempo=tempo)
        return sped[int(a / tempo): int(b / tempo)], a / tts.SR
    return raw[a:b], a / tts.SR


def _plan(project: Path, segs: list[dict], vi: dict, voices: dict, total: float, log) -> list[dict]:
    """Tạo giọng đọc (có bộ nhớ đệm) và xếp lịch: mỗi câu bắt đầu ở đâu, cần tăng tốc bao nhiêu để vừa chỗ."""
    cache = project / "audio" / "tts"
    cache.mkdir(parents=True, exist_ok=True)
    items = []
    for s in segs:
        v = vi.get(s["id"], {"text": "", "voice": ""})
        text = tts.clean(v["text"])
        if text and _CJK.search(text):
            log(f"⚠ Bỏ lồng tiếng câu {s['id']} vì còn chữ chưa dịch")
            text = ""
        if not text:
            continue
        if v["voice"] not in voices:
            raise SystemExit(f"Câu {s['id']}: giọng '{v['voice']}' chưa khai báo trong meta.json \"voices\"")
        vc = voices[v["voice"]]
        f = tts.cache_path(cache, text, vc["name"], vc["rate"], vc["pitch"])
        items.append({"seg": s, "text": text, "voice": v["voice"], "file": f, "vc": vc})
    if not items:
        raise SystemExit("Không có câu tiếng Việt nào để lồng tiếng (vi.json trống?)")
    t0 = time.time()
    tts.synth_many([(it["text"], it["file"], it["vc"]["name"], it["vc"]["rate"], it["vc"]["pitch"]) for it in items],
                   voices[""]["name"], voices[""]["rate"], log=log)
    if time.time() - t0 > 1:
        log(f"Giọng đọc xong ({time.time() - t0:.0f}s)")
    items.sort(key=lambda it: it["seg"]["start"])
    cursor = 0.0
    for i, it in enumerate(items):
        raw = len(_speech(it["file"])[0]) / tts.SR
        start = max(float(it["seg"]["start"]), cursor)
        nxt = items[i + 1]["seg"]["start"] if i + 1 < len(items) else total
        avail = max(nxt - start, 0.4)
        need = raw / avail
        it.update(raw=raw, start=start, need=need, tempo=min(max(need, 1.0), MAX_TEMPO))
        cursor = start + raw / it["tempo"] + 0.08
    return items


def review(project: Path) -> str:
    job = _job(project)
    prof = profile_mod.load(job["channel"])
    data = _segments(project)
    vi, meta = _load_translation(project)
    mode = meta.get("mode", "dub")
    total = float(data.get("duration") or 0)
    part = f"  — Phần {job['part']}/{job['parts']}" if job.get("parts") else ""
    lines = [f"📁 {project.name}  ({total:.0f}s, tiếng gốc: {data.get('language')}){part}",
             f"Kiểu    : {MODES[mode]}",
             f"Hook    : {meta.get('hook', '')}", f"Tiêu đề : {meta.get('title', '')}",
             f"Caption : {meta.get('caption', '')}", f"Hashtag : {' '.join(meta.get('hashtags', []))}",
             f"Nguồn   : {credit_line(job, meta) or '(không ghi — thiếu tên tác giả)'}"]
    plan = {}
    segs = _lines(data, vi, meta)
    if mode != "sub":
        voices = _voices(meta, prof)
        used = sorted({v["voice"] for v in vi.values() if v["text"]})
        lines.append("Giọng   : " + ", ".join(
            f"{k or 'kể'} = {tts.VOICES.get(voices[k]['name'], voices[k]['name'])}"
            f"{format(voices[k]['rate'], '+d') + '%' if voices[k]['rate'] else ''}"
            f"{' ' + format(voices[k]['pitch'], '+d') + 'Hz' if voices[k]['pitch'] and tts.is_edge(voices[k]['name']) else ''}"
            for k in used if k in voices))
        plan = {it["seg"]["id"]: it for it in _plan(project, segs, vi, voices, total, print)}
    lines.append("")
    warns = []
    for s in segs:
        v = vi.get(s["id"], {"text": "", "voice": ""})
        t = v["text"]
        flag = ""
        if not t:
            flag = "  (im lặng)" if mode != "sub" else "  (không phụ đề)"
        elif _CJK.search(t):
            flag = "  ⚠ còn chữ Trung/Nhật/Hàn"
            warns.append(s["id"])
        elif mode != "sub" and s["id"] in plan:
            need = plan[s["id"]]["need"]
            if need > MAX_TEMPO:
                flag = f"  ⚠ QUÁ DÀI: cần đọc nhanh {need:.2f}× (tối đa {MAX_TEMPO}×) → sẽ lấn sang câu sau"
                warns.append(s["id"])
            elif need > WARN_TEMPO:
                flag = f"  ⚠ đọc vội {need:.2f}× — nên rút gọn"
                warns.append(s["id"])
        elif mode == "sub":
            cps = len(t) / max(0.5, s["end"] - s["start"])
            if cps > SUB_CPS:
                flag = f"  ⚠ chữ dày {cps:.0f} ký tự/giây — người xem không kịp đọc"
                warns.append(s["id"])
        who = f" <{v['voice']}>" if v["voice"] else ""
        g = f"  [{s.get('giong')}{', ' + str(s['f0']) + 'Hz' if s.get('f0') else ''}]" if s.get("giong") else ""
        if mode == "narrate":
            lines.append(f"[{s['id']:>3}] {s['start']:6.1f}s →{who} {t}{flag}")
        else:
            lines.append(f"[{s['id']:>3}] {s['start']:6.1f}s{g}  {s['src']}\n        →{who} {t}{flag}")
    if mode == "narrate" and data["segments"]:
        lines += ["", "Lời gốc (nhạc nền, giữ nguyên): " + " / ".join(x["src"] for x in data["segments"])[:300]]
    if warns:
        lines += ["", f"⚠ {len(warns)} câu cần sửa: {warns}"]
    return "\n".join(lines)


# ---------------------------------------------------------------- 3. dựng video
def _dub_track(project: Path, items: list[dict], total: float, style: str, log) -> list[dict]:
    """Ghép giọng Việt theo lịch → audio/voice.wav; trả về các cảnh phụ đề (chữ chạy theo giọng)."""
    buf = np.zeros(int((total + 1.0) * tts.SR), dtype=np.float32)
    scenes, sped = [], 0
    for it in items:
        audio, cut0 = _speech(it["file"], it["tempo"])
        sped += it["tempo"] > 1.01
        start = it["start"]
        dur = len(audio) / tts.SR
        a = int(start * tts.SR)
        if a + len(audio) > len(buf):
            buf = np.concatenate([buf, np.zeros(a + len(audio) - len(buf), dtype=np.float32)])
        buf[a:a + len(audio)] += audio
        k = dur / it["raw"] if it["raw"] else 1.0
        bounds = [[start + max(0.0, w0 - cut0) * k, start + max(0.0, w1 - cut0) * k, w]
                  for w0, w1, w in tts.load_words(it["file"])]
        scenes.append({"index": len(scenes), "layout": "reup", "start": round(start, 3), "end": round(start + dur, 3),
                       "voice": [round(start, 3), round(start + dur, 3)], "captions": True,
                       "chunks": captions.build(it["text"], start, start + dur, bounds, style)})
        if start + dur > total + 0.3:
            log(f"⚠ Câu {it['seg']['id']} đọc lố {start + dur - total:.1f}s sau khi video hết — nên rút gọn")
    if sped:
        log(f"Tăng tốc nhẹ {sped} câu để giọng đọc vừa thời lượng câu gốc")
    tts.write_wav(project / "audio" / "voice.wav", buf[: int(total * tts.SR)])
    return scenes


def _sub_scenes(segs: list[dict], vi: dict) -> list[dict]:
    """Vietsub: phụ đề theo đúng thời gian câu gốc, chia dòng vừa đọc."""
    scenes = []
    for s in segs:
        t = tts.clean(vi.get(s["id"], {"text": ""})["text"])
        if not t or _CJK.search(t):
            continue
        a, b = float(s["start"]), max(float(s["end"]), float(s["start"]) + 0.8)
        scenes.append({"index": len(scenes), "layout": "reup", "start": round(a, 3), "end": round(b, 3),
                       "captions": True, "chunks": captions.build(t, a, b, None, "sub")})
    return scenes


def _hold(scenes: list[dict], total: float):
    """Phụ đề giữ thêm tới câu sau (tối đa 0,6s) cho dễ đọc, không chồng lên nhau."""
    for a, b in zip(scenes, scenes[1:]):
        a["end"] = round(max(a["start"] + 0.1, min(b["start"], a["end"] + 0.6)), 3)
    if scenes:
        scenes[-1]["end"] = round(min(total, scenes[-1]["end"] + 0.6), 3)


def _mix(project: Path, src: Path, media: dict, o: dict, mode: str, log) -> Path:
    """dub: giọng Việt + nhạc nền gốc (tự hạ khi có lời) | sub: tiếng gốc nguyên vẹn → audio/mix.wav."""
    out = project / "audio" / "mix.wav"
    out.parent.mkdir(exist_ok=True)
    fmt = "aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo"
    if mode == "sub":
        if media["has_audio"]:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vn", "-af", fmt, str(out)], check=True)
        else:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-t", f"{media['duration']:.3f}", "-i",
                            "anullsrc=r=48000:cl=stereo", str(out)], check=True)
        return out
    voice = project / "audio" / "voice.wav"
    bg, vol = None, 0.0
    if media["has_audio"] and o["remove_vocals"] and o["bg_volume"] > 0:
        inst = project / "audio" / "nen.wav"
        if not inst.exists():
            from . import separate
            try:
                separate.run(src, inst, log=log)
            except Exception as e:  # tách lỗi → vẫn xuất video với tiếng gốc nhỏ
                log(f"⚠ Không tách được giọng gốc ({e}) → dùng tiếng gốc ở mức {o['orig_volume']}%")
        if inst.exists():
            bg, vol = inst, o["bg_volume"] / 100
    if bg is None and media["has_audio"]:
        vol = (o["bg_volume"] if mode == "narrate" and not o["remove_vocals"] else o["orig_volume"]) / 100
        bg = src if vol > 0 else None
    if bg is None:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(voice), "-af", fmt, str(out)], check=True)
        return out
    graph = (f"[1:a]{fmt},asplit=2[v1][v2];[0:a]{fmt},volume={vol:.3f}[bg];"
             f"[bg][v2]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=400[duck];"
             f"[duck][v1]amix=inputs=2:duration=longest:normalize=0[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(bg), "-i", str(voice), "-filter_complex", graph,
                    "-map", "[a]", "-t", f"{media['duration']:.3f}", str(out)], check=True)
    return out


def _band(project: Path, src: Path, media: dict, segs: list[dict], o: dict, meta: dict, log) -> dict | None:
    cb = meta.get("cover_band", o.get("cover_band"))
    if not o["cover_orig_subs"] or cb is False:
        return None
    if cb:
        y, h = (float(v) / 100 for v in cb)
        return {"y": y, "h": h, "x": 0.0, "w": 1.0}
    f = project / "textband.json"
    if f.exists():
        return json.loads(f.read_text("utf-8"))
    from . import textband
    log("Tìm phụ đề in sẵn trên hình gốc (OCR)…")
    try:
        band = textband.find(src, media["duration"], segs, log)
    except Exception as e:  # OCR lỗi → vẫn xuất video, chỉ không làm mờ
        log(f"⚠ Không dò được phụ đề gốc: {e}")
        band = None
    if not band:
        log("Không thấy phụ đề in sẵn → không làm mờ")
    f.write_text(json.dumps(band), "utf-8")
    return band


def _geometry(media: dict, frame: str) -> tuple[float, float]:
    """(tỉ lệ phóng, độ lệch dọc px) của hình gốc trên khung 1080x1920."""
    w, h = media["width"] or W, media["height"] or H
    s = max(W / w, H / h) if frame == "crop" else min(W / w, H / h)
    return s, (H - h * s) / 2


def _frame_graph(media: dict, band: dict | None, frame: str) -> list[str]:
    """Chuỗi lọc FFmpeg [0:v] → [vout] 1080x1920: làm mờ (vỡ hạt) dải phụ đề gốc + đặt vào khung 9:16."""
    chains, cur = [], "[0:v]"
    if band:
        sw, sh = int(media["width"]) // 2 * 2, int(media["height"]) // 2 * 2
        by = int(sh * band["y"]) // 2 * 2
        bh = min(max(8, int(sh * band["h"]) // 2 * 2), sh - by)
        bx = int(sw * band.get("x", 0.0)) // 2 * 2
        bw = min(max(16, int(sw * band.get("w", 1.0)) // 2 * 2), sw - bx)
        chains.append(f"{cur}scale={sw}:{sh},split=2[c0][c1];[c1]crop={bw}:{bh}:{bx}:{by},"
                      f"scale={max(2, bw // 12)}:{max(2, bh // 12)}:flags=area,scale={bw}:{bh}:flags=bicubic,"
                      f"gblur=sigma=6[cb];[c0][cb]overlay={bx}:{by}[vc]")
        cur = "[vc]"
    if frame == "crop":
        chains.append(f"{cur}scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},setsar=1[vf]")
    else:
        chains.append(f"{cur}split=2[b0][f0];[b0]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,"
                      f"gblur=sigma=10,scale={W}:{H},eq=brightness=-0.08:saturation=1.15[b1];"
                      f"[f0]scale={W}:{H}:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos[f1];"
                      f"[b1][f1]overlay=(W-w)/2:(H-h)/2,setsar=1[vf]")
    chains.append(f"[vf]fps={FPS},format=yuv420p[vout]")
    return chains


def _base_video(project: Path, src: Path, media: dict, band: dict | None, frame: str, log) -> Path:
    out = project / "media" / "base.mp4"
    out.parent.mkdir(exist_ok=True)
    if band:
        log(f"Làm mờ phụ đề gốc ở {band['y'] * 100:.0f}–{(band['y'] + band['h']) * 100:.0f}% chiều cao")
    log("Dựng khung hình 9:16…")
    t0 = time.time()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-filter_complex", ";".join(_frame_graph(media, band, frame)),
                    "-map", "[vout]", "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-g", str(FPS),
                    "-t", f"{media['duration']:.3f}", str(out)], check=True)
    log(f"Xong khung hình ({time.time() - t0:.0f}s)")
    return out


def make_props(project: Path, log=print) -> dict:
    from .build import _find_asset

    job = _job(project)
    prof = profile_mod.load(job["channel"])
    o = options(prof)
    src = _source(project)
    media = job.get("media") or probe(src)
    total = media["duration"]
    segs = _segments(project)["segments"]
    vi, meta = _load_translation(project)
    mode = meta.get("mode", "dub")
    o.update({k: meta[k] for k in ("remove_vocals", "bg_volume", "orig_volume", "frame") if k in meta})
    theme = dict(prof["theme"])

    if mode != "sub":
        items = _plan(project, _lines(_segments(project), vi, meta), vi, _voices(meta, prof), total, log)
        scenes = _dub_track(project, items, total, theme["captions"], log)
    else:
        scenes = _sub_scenes(segs, vi)
        theme["captions"] = "plain"  # vietsub: phụ đề thường, không tô từng từ
        log(f"Vietsub: giữ giọng gốc, {len(scenes)} câu phụ đề")
    _hold(scenes, total)
    _mix(project, src, media, o, mode, log)
    band = _band(project, src, media, segs, o, meta, log)
    _base_video(project, src, media, band, o["frame"], log)

    if band and o["sub_on_cover"]:  # phụ đề Việt nằm đúng chỗ phụ đề gốc đã làm mờ
        s, dy = _geometry(media, o["frame"])
        cy = (dy + (band["y"] + band["h"] / 2) * media["height"] * s) / H * 100
        theme["caption_y"] = round(min(88.0, max(18.0, cy)), 1)
    if meta.get("caption_y"):
        theme["caption_y"] = float(meta["caption_y"])

    # ảnh nền bìa lấy từ video nền (phụ đề gốc đã làm mờ); meta.json có thể chọn giây bằng cover_at
    at = float(meta.get("cover_at") or total * 0.3)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{min(at, total - 0.1):.2f}", "-i",
                    str(project / "media" / "base.mp4"), "-frames:v", "1", "-q:v", "2",
                    str(project / "media" / "cover_src.jpg")], check=True)
    logo = None
    lp = _find_asset(prof.get("logo") or "", ROOT)
    if lp:
        dst = project / "media" / f"logo{lp.suffix.lower()}"
        shutil.copy2(lp, dst)
        logo = dst.relative_to(project).as_posix()

    part, parts = job.get("part"), job.get("parts")
    labeled = bool(o["part_label"] and part and parts and parts > 1)
    hook = (meta.get("hook") or "").strip() if o["hook"] else ""
    if labeled and hook and "phần" not in hook.lower():
        hook = f"{hook} (Phần {part})"
    endcard = None
    if labeled and part < parts and total > 5:
        endcard = {"text": f"Xem tiếp Phần {part + 1} ▶", "start": round(total - 2.5, 2)}
    props = {
        "fps": FPS, "width": W, "height": H, "durationInFrames": int(math.ceil(total * FPS)),
        "format": "reup", "theme": theme,
        "hook": {"text": hook, "end": float(o["hook_seconds"])} if hook else None,
        "voice": "audio/mix.wav", "music": None, "handle": prof.get("handle") or "", "logo": logo,
        "scenes": scenes, "base": "media/base.mp4", "endcard": endcard,
        "cover": {"title": meta.get("cover_text") or meta.get("hook") or meta.get("title", ""),
                  "image": "media/cover_src.jpg"},
    }
    (project / "props.json").write_text(json.dumps(props, ensure_ascii=False, indent=1), "utf-8")
    log(f"Đã tạo props.json: {len(scenes)} câu {'lồng tiếng' if mode == 'dub' else 'phụ đề'}, {total:.1f}s")
    return props


def render(project: Path, log=print) -> Path:
    """Remotion chỉ vẽ lớp chữ (phụ đề, hook, tên kênh) trên nền trong suốt → FFmpeg ghép lên video nền + tiếng.
    Nhanh hơn ~4 lần so với để Remotion tự giải mã video nền."""
    from .build import _remotion

    props = json.loads((project / "props.json").read_text("utf-8"))
    ov_props = project / "props_overlay.json"
    ov_props.write_text(json.dumps({**props, "base": None, "transparent": True, "voice": ""}, ensure_ascii=False), "utf-8")
    ov, raw, out = project / "overlay.mov", project / "render_raw.mp4", project / "render.mp4"
    conc = str(config().get("render_concurrency") or 6)
    t0 = time.time()
    log("Đang render lớp chữ bằng Remotion…")
    _remotion(["render", "src/index.ts", "Short", str(ov), f"--props={ov_props}", f"--public-dir={project}",
               f"--concurrency={conc}", "--codec=prores", "--prores-profile=4444", "--pixel-format=yuva444p10le",
               "--image-format=png", "--log=error"], log)
    log("Ghép lớp chữ lên video…")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(project / props["base"]), "-i", str(ov),
                    "-i", str(project / props["voice"]),
                    "-filter_complex", "[0:v][1:v]overlay=0:0:format=auto,format=yuv420p[v]", "-map", "[v]", "-map", "2:a",
                    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-profile:v", "high", "-r", str(FPS),
                    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", str(raw)],
                   check=True)
    ov.unlink(missing_ok=True)
    log(f"Render xong ({time.time() - t0:.0f}s)")
    qa.normalize_loudness(raw, out)
    raw.unlink(missing_ok=True)
    _remotion(["still", "src/index.ts", "Cover", str(project / "cover.jpg"), f"--props={project / 'props.json'}",
               f"--public-dir={project}", "--image-format=jpeg", "--jpeg-quality=92", "--log=error"], log)
    return out


def credit_line(job: dict, meta: dict) -> str:
    if meta.get("credit"):
        c = str(meta["credit"]).strip()
        return c if c.startswith("🎬") else f"🎬 Nguồn: {c}"
    info = job.get("source_info") or {}
    who, where = info.get("uploader") or "", info.get("platform") or ""
    if not (who or where):
        return ""
    return f"🎬 Nguồn: {who}{' – ' if who and where else ''}{where}"


def caption_text(project: Path) -> str:
    job = _job(project)
    prof = profile_mod.load(job["channel"])
    _, meta = _load_translation(project)
    tags = []
    for t in list(meta.get("hashtags") or []) + prof["hashtags"]:
        t = t if t.startswith("#") else "#" + t
        if t.lower() not in (x.lower() for x in tags):
            tags.append(t)
    credit = credit_line(job, meta) if options(prof)["credit_source"] else ""
    title = meta.get("title", "")
    if job.get("parts", 1) > 1 and "phần" not in title.lower():
        title = f"{title} (Phần {job['part']}/{job['parts']})"
    cap = meta.get("caption") if meta.get("caption") != meta.get("title") else ""
    parts = [title, cap, prof.get("cta", ""), " ".join(tags), credit]
    return "\n\n".join(p.strip() for p in parts if p and p.strip()) + "\n"


def publish(project: Path) -> dict:
    day = OUT_ROOT / time.strftime("%Y-%m-%d")
    day.mkdir(parents=True, exist_ok=True)
    stem = project.name
    video, cover, txt = day / f"{stem}.mp4", day / f"{stem}.jpg", day / f"{stem}.txt"
    shutil.copy2(project / "render.mp4", video)
    if (project / "cover.jpg").exists():
        shutil.copy2(project / "cover.jpg", cover)
    txt.write_text(caption_text(project), "utf-8")
    return {"video": str(video), "cover": str(cover), "caption": str(txt)}


def build(project: Path, log=print) -> dict:
    t0 = time.time()
    make_props(project, log)
    render(project, log)
    report = qa.check(project / "render.mp4", project / "qa.jpg")
    out = publish(project)
    job = _job(project)
    job["built"] = time.strftime("%Y-%m-%d %H:%M")
    _save_job(project, job)
    log(f"Hoàn tất {project.name} sau {time.time() - t0:.0f}s")
    return {"outputs": out, "qa": report}
