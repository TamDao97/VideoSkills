"""Dựng một video kể chuyện / motion từ projects/<tên>/script.json:
giọng đọc → mốc thời gian → hình minh họa → props.json → Remotion render → ảnh bìa → caption → kiểm tra."""
import copy
import json
import math
import shutil
import subprocess
import time
from pathlib import Path

import numpy as np

from . import captions, cartoon, qa, tts, visuals
from . import profile as profile_mod
from . import script as script_mod
from .paths import MUSIC, ROOT, STUDIO, config

FPS, W, H = 30, 1080, 1920
LEAD, TAIL, LAST_TAIL = 0.12, 0.30, 0.9  # khoảng lặng trước / sau lời đọc mỗi cảnh (giây)
OUT_ROOT = ROOT / "xuat-ban"


def _rel(project: Path, p: Path) -> str:
    return p.relative_to(project).as_posix()


def _find_asset(name: str, base: Path) -> Path | None:
    if not name:
        return None
    p = Path(name)
    cands = [p] if p.is_absolute() else [base / name, ROOT / name]
    return next((c for c in cands if c.is_file()), None)


def _voice_and_timeline(project: Path, script: dict, prof: dict, log) -> tuple[list[dict], float]:
    fmt = script["format"]
    voice = {**prof["voice"], **(script.get("voice") or {})}
    vname, vrate = voice["name"], int(voice["rate"])
    style = prof["theme"]["captions"]
    cache = project / "audio" / "tts"
    cache.mkdir(parents=True, exist_ok=True)
    scenes = script["scenes"]
    texts = [tts.clean((sc.get("say") or "").replace("/", " / ")) for sc in scenes]  # giữ dấu / để ngắt cụm chữ
    speak = [" ".join(w for w in t.split() if w != "/") for t in texts]                # giọng đọc không đọc dấu /
    voices = [script_mod.speaker_voice(script, sc, voice) for sc in scenes]          # nhân vật thoại có giọng riêng
    files = [tts.cache_path(cache, t, v["name"], v["rate"], v["pitch"]) if t else None for t, v in zip(speak, voices)]
    t0 = time.time()
    tts.synth_many([(t, f, v["name"], v["rate"], v["pitch"]) for t, f, v in zip(speak, files, voices) if f], vname, vrate,
                   log=log)
    if time.time() - t0 > 1:
        log(f"Giọng đọc xong ({time.time() - t0:.0f}s)")

    timeline, pieces, t = [], [], 0.0
    for i, (sc, text, f) in enumerate(zip(scenes, texts, files)):
        last = i == len(scenes) - 1
        item = {"index": i, "layout": script_mod.scene_layout(sc, fmt), "captions": script_mod.scene_captions(sc, fmt),
                "chunks": []}
        if f:
            audio = tts.decode(f)
            dur = len(audio) / tts.SR
            lead = 0.05 if i == 0 else LEAD
            at = t + lead
            pieces.append((at, audio))
            bounds = [[at + a, at + b, w] for a, b, w in tts.load_words(f)]
            kinetic = item["layout"] in ("text", "title", "quote")
            bubble = item["layout"] == "cartoon" and sc.get("speaker")
            item["chunks"] = captions.build(text, at, at + dur, bounds, "bubble" if bubble else "kinetic" if kinetic else style)
            item["voice"] = [round(at, 3), round(at + dur, 3)]
            length = lead + dur + (LAST_TAIL if last else TAIL)
        else:
            length = float(sc.get("seconds", 2))
        item["start"], item["end"] = round(t, 3), round(t + length, 3)
        timeline.append(item)
        t += length

    buf = np.zeros(int(math.ceil(t * tts.SR)) + tts.SR, dtype=np.float32)
    for at, audio in pieces:
        a = int(at * tts.SR)
        buf[a:a + len(audio)] += audio[: len(buf) - a]
    tts.write_wav(project / "audio" / "voice.wav", buf[: int(t * tts.SR)])
    return timeline, t


def make_props(project: Path, log=print) -> dict:
    script = script_mod.load(project)
    errs, _ = script_mod.validate(script)
    if errs:
        raise SystemExit("Kịch bản còn lỗi, chưa dựng được:\n" + "\n".join(f"  - {e}" for e in errs))
    prof = profile_mod.load(script["channel"])
    timeline, total = _voice_and_timeline(project, script, prof, log)

    # Hình minh họa
    style = script.get("style") or prof["visual"].get("style", "")
    media_dir, used = project / "media", set()
    scenes_out = []
    for sc, item in zip(script["scenes"], timeline):
        m = visuals.resolve(sc, item["index"], media_dir, style, used, log)
        if m:
            item["media"] = {"type": m["type"], "src": _rel(project, m["path"])}
            if m["type"] == "video":
                item["media"]["duration"] = round(visuals.probe_duration(m["path"]), 3)
        for key in ("heading", "subheading", "number", "value", "unit", "label", "quote", "author", "points"):
            if sc.get(key) not in (None, "", []):
                item[key] = sc[key]
        if item.get("points"):
            item["point_times"] = captions.point_times(item["points"], item["chunks"], item.get("voice"))
        if item["layout"] == "cartoon":
            for key in ("set", "time", "cast", "things", "camera", "speaker"):
                if sc.get(key) not in (None, "", []):
                    item[key] = copy.deepcopy(sc[key])
            item["fx"] = [dict(f) if isinstance(f, dict) else {"name": f} for f in sc.get("fx") or []]
            item["sfx"] = [dict(x) for x in sc.get("sfx") or []]
            cartoon.resolve_times(item, log)
        scenes_out.append(item)
    chars = cartoon.prepare(script, scenes_out)
    n_sfx = cartoon.add_sfx(project / "audio" / "voice.wav", script, scenes_out)
    if n_sfx:
        log(f"Thêm {n_sfx} hiệu ứng âm thanh")

    # Nhạc nền + logo (chép vào thư mục dự án để Remotion đọc được)
    music = None
    mname = script.get("music", prof.get("music") or "")
    mp = _find_asset(mname, MUSIC) if mname and mname != "none" else None
    if mname and mname != "none" and not mp:
        log(f"⚠ Không thấy file nhạc '{mname}' trong assets/music → bỏ qua nhạc nền")
    if mp:
        dst = project / "audio" / f"music{mp.suffix.lower()}"
        shutil.copy2(mp, dst)
        music = {"src": _rel(project, dst), "volume": float(script.get("music_volume", prof["music_volume"]))}
    logo = None
    lp = _find_asset(prof.get("logo") or "", ROOT)
    if lp:
        dst = media_dir / f"logo{lp.suffix.lower()}"
        media_dir.mkdir(exist_ok=True)
        shutil.copy2(lp, dst)
        logo = _rel(project, dst)

    hook = (script.get("hook") or "").strip()
    first_end = timeline[0]["end"] if timeline else 3
    props = {
        "fps": FPS, "width": W, "height": H,
        "durationInFrames": int(math.ceil(total * FPS)),
        "format": script["format"],
        "theme": prof["theme"],
        "hook": {"text": hook, "end": round(min(max(2.5, first_end), 4.0), 3)} if hook else None,
        "voice": "audio/voice.wav",
        "music": music,
        "handle": prof.get("handle") or "",
        "logo": logo,
        "scenes": scenes_out,
        "cover": {"title": script.get("cover_text") or hook or script["title"],
                  "image": next((s["media"]["src"] for s in scenes_out if s.get("media", {}).get("type") == "image"), None),
                  "scene": cartoon.cover_scene(script, scenes_out), "at": script.get("cover_at")},
        "characters": chars,
    }
    (project / "props.json").write_text(json.dumps(props, ensure_ascii=False, indent=1), "utf-8")
    log(f"Đã tạo props.json: {len(scenes_out)} cảnh, {total:.1f}s")
    return props


def _remotion(args: list[str], log):
    cli = STUDIO / "node_modules" / "@remotion" / "cli" / "remotion-cli.js"
    if not cli.exists():
        raise SystemExit("Chưa cài Remotion. Chạy CaiDat.bat (hoặc: cd studio && npm install)")
    cmd = ["node", str(cli), *args]
    r = subprocess.run(cmd, cwd=STUDIO, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        tail = "\n".join((r.stdout + "\n" + r.stderr).strip().splitlines()[-25:])
        raise SystemExit(f"Remotion lỗi (mã {r.returncode}):\n{tail}")


def render(project: Path, log=print) -> Path:
    props_file = project / "props.json"
    raw = project / "render_raw.mp4"
    out = project / "render.mp4"
    conc = str(config().get("render_concurrency") or 6)
    t0 = time.time()
    log("Đang render video bằng Remotion…")
    _remotion(["render", "src/index.ts", "Short", str(raw), f"--props={props_file}", f"--public-dir={project}",
               f"--concurrency={conc}", "--crf=20", "--log=error"], log)
    log(f"Render xong ({time.time() - t0:.0f}s)")
    qa.normalize_loudness(raw, out)
    raw.unlink(missing_ok=True)
    _remotion(["still", "src/index.ts", "Cover", str(project / "cover.jpg"), f"--props={props_file}",
               f"--public-dir={project}", "--image-format=jpeg", "--jpeg-quality=92", "--log=error"], log)
    return out


def caption_text(script: dict, prof: dict) -> str:
    tags = []
    for t in list(script.get("hashtags") or []) + prof["hashtags"]:
        t = t if t.startswith("#") else "#" + t
        if t.lower() not in (x.lower() for x in tags):
            tags.append(t)
    parts = [script.get("title", "").strip(), (script.get("caption") or "").strip(), (prof.get("cta") or "").strip(),
             " ".join(tags)]
    return "\n\n".join(p for p in parts if p) + "\n"


def publish(project: Path, log=print) -> dict:
    """Chép video + bìa + caption sang xuat-ban/<ngày>/ với cùng một tên."""
    script = script_mod.load(project)
    prof = profile_mod.load(script["channel"])
    day = OUT_ROOT / time.strftime("%Y-%m-%d")
    day.mkdir(parents=True, exist_ok=True)
    stem = project.name
    video, cover, txt = day / f"{stem}.mp4", day / f"{stem}.jpg", day / f"{stem}.txt"
    shutil.copy2(project / "render.mp4", video)
    if (project / "cover.jpg").exists():
        shutil.copy2(project / "cover.jpg", cover)
    txt.write_text(caption_text(script, prof), "utf-8")
    return {"video": str(video), "cover": str(cover), "caption": str(txt)}


def build(project: Path, log=print) -> dict:
    t0 = time.time()
    make_props(project, log)
    render(project, log)
    report = qa.check(project / "render.mp4", project / "qa.jpg")
    out = publish(project, log)
    log(f"Hoàn tất {project.name} sau {time.time() - t0:.0f}s")
    return {"outputs": out, "qa": report}
