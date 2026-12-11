"""Lệnh phụ: lịch sử video của kênh, nghe thử giọng đọc, xem trước diện mạo kênh."""
import json
import subprocess
from pathlib import Path

from . import profile as profile_mod
from . import tts
from .paths import PROJECTS, STUDIO


def history(slug: str) -> list[dict]:
    rows = []
    for d in sorted(PROJECTS.glob(f"*_{slug}_*")):
        if not d.is_dir():
            continue
        row = {"project": d.name, "date": d.name[:10]}
        if (d / "script.json").exists():
            try:
                s = json.loads((d / "script.json").read_text("utf-8"))
                row.update(format=s.get("format", "?"), title=s.get("title", ""))
            except json.JSONDecodeError:
                row.update(format="?", title="(script.json lỗi)")
            row["done"] = (d / "render.mp4").exists()
        elif (d / "job.json").exists():
            meta = d / "meta.json"
            title = json.loads(meta.read_text("utf-8")).get("title", "") if meta.exists() else ""
            src = json.loads((d / "job.json").read_text("utf-8")).get("source", "")
            row.update(format="reup", title=title or f"(chưa dịch) {src}", done=(d / "qa.jpg").exists())
        rows.append(row)
    return rows


def say(text: str, voice: str, rate: int, pitch: int = 0) -> Path:
    folder = PROJECTS / "_nghe-thu"
    folder.mkdir(parents=True, exist_ok=True)
    out = tts.cache_path(folder, tts.clean(text), voice, rate, pitch)
    tts.synth_many([(tts.clean(text), out, voice, rate, pitch)], voice, rate)
    return out


def _chunks(text: str, a: float, b: float, per: int = 4) -> list[dict]:
    ws = text.split()
    step = (b - a) / max(1, len(ws))
    out = []
    for i in range(0, len(ws), per):
        words = [{"text": w, "start": round(a + (i + k) * step, 3), "end": round(a + (i + k + 1) * step, 3)}
                 for k, w in enumerate(ws[i:i + per])]
        out.append({"start": words[0]["start"], "end": words[-1]["end"], "words": words})
    return out


def theme_preview(slug: str) -> Path:
    """Render 4 khung hình mẫu + ảnh bìa bằng màu/font/phụ đề của kênh, ghép thành 1 ảnh."""
    prof = profile_mod.load(slug)
    folder = PROJECTS / f"_theme_{slug}"
    folder.mkdir(parents=True, exist_ok=True)

    def sc(i, layout, a, b, say, captions, **kw):
        return {"index": i, "layout": layout, "start": a, "end": b, "voice": [a + 0.1, b - 0.3], "captions": captions,
                "chunks": _chunks(say, a + 0.1, b - 0.3), **kw}

    scenes = [
        sc(0, "title", 0, 3.5, prof["name"], False, heading=prof["name"], subheading=(prof["niche"] or "")[:60]),
        sc(1, "text", 3.5, 7, "Đây là chữ động theo giọng đọc của kênh", False),
        sc(2, "list", 7, 11, "Phụ đề chạy theo giọng đọc nằm ở đây", True, number=1, heading="Mục số một",
           subheading="Dòng mô tả ngắn cho mục này"),
        sc(3, "stat", 11, 15, "Tám mươi bảy phần trăm người xem thích điều này", True, value="87", unit="%",
           label="con số ấn tượng"),
    ]
    props = {"fps": 30, "width": 1080, "height": 1920, "durationInFrames": 450, "format": "motion",
             "theme": prof["theme"], "hook": None, "voice": "", "music": None, "handle": prof.get("handle") or "",
             "logo": None, "scenes": scenes, "cover": {"title": f"Tiêu đề mẫu|{prof['name']}", "image": None}}
    pf = folder / "props.json"
    pf.write_text(json.dumps(props, ensure_ascii=False), "utf-8")
    cli = STUDIO / "node_modules" / "@remotion" / "cli" / "remotion-cli.js"
    shots = []
    for name, frame in (("title", 50), ("text", 140), ("list", 290), ("stat", 430)):
        out = folder / f"{name}.png"
        subprocess.run(["node", str(cli), "still", "src/index.ts", "Short", str(out), f"--props={pf}",
                        f"--frame={frame}", "--log=error"], cwd=STUDIO, check=True)
        shots.append(out)
    cover = folder / "cover.png"
    subprocess.run(["node", str(cli), "still", "src/index.ts", "Cover", str(cover), f"--props={pf}", "--log=error"],
                   cwd=STUDIO, check=True)
    shots.append(cover)
    sheet = folder / "xem-truoc.jpg"
    inputs = sum((["-i", str(p)] for p in shots), [])
    scaled = "".join(f"[{i}]scale=360:640[s{i}];" for i in range(len(shots)))
    stack = "".join(f"[s{i}]" for i in range(len(shots))) + f"hstack={len(shots)}"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", scaled + stack, "-q:v", "3", str(sheet)],
                   check=True)
    return sheet
