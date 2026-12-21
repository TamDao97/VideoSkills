"""Dựng một video kể chuyện / motion từ projects/<tên>/script.json:
giọng đọc → mốc thời gian → hình minh họa → props.json → Remotion render → ảnh bìa → caption → kiểm tra."""
import copy
import json
import re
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


MUSIC_EXT = {".mp3", ".wav", ".m4a", ".ogg"}


def _pick_music(name, project_name: str, total: float) -> Path | None:
    """Nhạc nền: một file, một danh sách file, hoặc một thư mục trong assets/music/ (vd. "tram-doc/").
    Nhiều bài → xoay vòng theo tên dự án (dựng lại vẫn ra đúng bài cũ), ưu tiên bài dài hơn video để khỏi lặp."""
    import zlib

    names = name if isinstance(name, list) else [name]
    cands = []
    for n in names:
        p = _find_asset(str(n), MUSIC)
        if p:
            cands.append(p)
            continue
        d = MUSIC / str(n)
        if d.is_dir():
            cands += sorted(f for f in d.iterdir() if f.suffix.lower() in MUSIC_EXT)
    if len(cands) <= 1:
        return cands[0] if cands else None
    lens = {c: visuals.probe_duration(c) for c in cands}
    long_enough = [c for c in cands if lens[c] >= total + 2]
    pool = long_enough or [max(cands, key=lens.get)]
    return pool[zlib.crc32(project_name.encode("utf-8")) % len(pool)]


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
    if script.get("theme"):  # kịch bản có thể ghi đè giao diện kênh (vd. dựng thử phong cách mới)
        prof = {**prof, "theme": profile_mod.clean_theme(profile_mod._merge(prof["theme"], script["theme"]))}
    timeline, total = _voice_and_timeline(project, script, prof, log)

    # Hình minh họa
    style = script.get("style") or prof["visual"].get("style", "")
    media_dir, used = project / "media", visuals.blocked()
    scenes_out = []
    for sc, item in zip(script["scenes"], timeline):
        m = visuals.resolve(sc, item["index"], media_dir, style, used, log)
        if m:
            item["media"] = {"type": m["type"], "src": _rel(project, m["path"])}
            if m["type"] == "video":
                item["media"]["duration"] = round(visuals.probe_duration(m["path"]), 3)
        for key in ("heading", "subheading", "number", "value", "unit", "label", "quote", "author", "points", "highlight"):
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
        if item["layout"] == "explain":
            for key in ("art", "shot", "beats", "cam", "cam_to", "cam_dur", "cut", "tone", "board"):
                v = sc.get(key, script.get(key) if key == "art" else None)
                if v not in (None, "", []):
                    item[key] = copy.deepcopy(v)
            item["sfx"] = [dict(x) for x in sc.get("sfx") or []]
            cartoon.resolve_times(item, log)
        scenes_out.append(item)
    cartoon.link_cameras(scenes_out)
    chars = cartoon.prepare(script, scenes_out)
    n_sfx = cartoon.add_sfx(project / "audio" / "voice.wav", script, scenes_out)
    if n_sfx:
        log(f"Thêm {n_sfx} hiệu ứng âm thanh")

    # Nhạc nền + logo (chép vào thư mục dự án để Remotion đọc được)
    music = None
    mname = script.get("music", prof.get("music") or "")
    mp = _pick_music(mname, project.name, total) if mname and mname != "none" else None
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
        "book": script.get("book") or "",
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


def _tags(extra: list, prof: dict) -> list[str]:
    tags = []
    for t in list(extra or []) + list(prof.get("hashtags") or []):
        t = t if t.startswith("#") else "#" + t
        if t.lower() not in (x.lower() for x in tags):
            tags.append(t)
    return tags


def platform_texts(title: str, caption: str, prof: dict, tags: list[str], credit: str = "") -> dict:
    """Các bản mô tả để dán khi đăng: Facebook (đầy đủ, chia đoạn), TikTok (ngắn, 5 hashtag),
    YouTube Shorts (tiêu đề ≤ 100 ký tự + mô tả; 3 hashtag đầu hiện trên tiêu đề, luôn có #Shorts).
    Kênh chưa gắn link bán hàng (affiliate: false) → bỏ câu "Link sách ở giỏ hàng / bình luận"."""
    title, caption = (title or "").strip(), (caption or "").strip()
    sents = [x.strip() for x in re.split(r"(?<=[.!?…])(?<!\b[A-ZĐ]\.)\s+", caption) if x.strip()]
    if not prof.get("affiliate", True):
        sents = [x for x in sents if not re.search(r"link|giỏ hàng", x, re.I)]
    book = next((x for x in sents if x.startswith("📚")), "")
    question = sents[-1] if sents and sents[-1].endswith("?") and sents[-1] != book else ""
    body = " ".join(x for x in sents if x not in (book, question))
    cta = (prof.get("cta") or "").strip()
    fb = [title, body, book, question, cta, " ".join(tags), credit]
    short = title.split("|")[0].strip()
    book_short = re.sub(r"^📚\s*(Sách:\s*)?", "📚 ", book).rstrip(".") + "." if book else ""
    tt_line = "\n".join(x for x in (short, book_short, question) if x) or caption
    tt = [tt_line, " ".join(tags[:5]), credit]
    yt_title = short if len(short) <= 91 else short[:90].rsplit(" ", 1)[0] + "…"
    yt_tags = [t for t in tags if t.lower() != "#shorts"][:4] + ["#Shorts"]
    yt_cta = re.sub(r"^(Theo dõi|Follow)\b", "Đăng ký", cta)  # YouTube gọi là "Đăng ký"
    yt_desc = [body, book, question, yt_cta, credit, " ".join(yt_tags)]
    yt = ("TIÊU ĐỀ (dán vào ô Tiêu đề):\n" + yt_title + " #Shorts\n\n"
          "MÔ TẢ (dán vào ô Mô tả):\n" + "\n\n".join(x for x in yt_desc if x) + "\n")
    return {"facebook": "\n\n".join(x for x in fb if x) + "\n", "tiktok": "\n\n".join(x for x in tt if x) + "\n",
            "youtube": yt, "pin": question}


def caption_texts(script: dict, prof: dict) -> dict:
    t = platform_texts(script.get("title", ""), script.get("caption") or "", prof, _tags(script.get("hashtags"), prof))
    t["pin"] = (script.get("pin_comment") or "").strip() or t["pin"]
    return t


POST_FILES = {"video": "video.mp4", "cover": "anh-bia-video.jpg", "facebook": "mo-ta-facebook.txt",
              "tiktok": "mo-ta-tiktok.txt", "youtube": "mo-ta-youtube.txt", "pin": "binh-luan-ghim.txt"}


def video_name(script: dict, prof: dict) -> str:
    """Tên video theo mẫu `video_name` của kênh (vd. "{book} - {topic}" → "Nhà giả kim - Bản dài").
    {book} = trường `book` của script.json, {topic} = trường `topic` (thiếu → tiêu đề trước dấu "|"), {channel} = tên kênh.
    Kênh không có mẫu hoặc script thiếu `book` → rỗng (dùng tên dự án như cũ)."""
    tpl = (prof.get("video_name") or "").strip()
    book = (script.get("book") or "").strip()
    if not tpl or ("{book}" in tpl and not book):
        return ""
    topic = (script.get("topic") or script.get("title", "").split("|")[0]).strip()
    name = tpl.format(book=book, topic=topic, title=script.get("title", "").split("|")[0].strip(), channel=prof.get("name", ""))
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "", name)  # ký tự Windows không cho đặt tên
    return re.sub(r"\s+", " ", name).strip(" .")


ASSET_DIR = "00 - Ảnh kênh"  # trong thư mục kênh: ảnh đại diện, ảnh bìa Page, ảnh dàn nhân vật
_DATED = re.compile(r"^(\d{4}-\d{2}-\d{2}) - (.+)$")


def safe_name(s: str) -> str:
    s = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "", s or "")
    return re.sub(r"\s+", " ", s).strip(" .")


def channel_dir(prof: dict) -> Path:
    """xuat-ban/<Tên kênh>/ — mỗi kênh một thư mục."""
    return OUT_ROOT / (safe_name(prof.get("name") or prof.get("slug") or "Kênh khác") or "Kênh khác")


def post_date(project: Path, ch: Path, name: str, script: dict | None = None) -> str:
    """Ngày đăng của video (YYYY-MM-DD) — quyết định vị trí trong lộ trình của kênh.
    Ưu tiên: `post_date` trong script.json → ngày đã gán lần trước (projects/<dự án>/post.json)
    → ngày trống kế tiếp của kênh (sau video xếp lịch muộn nhất, không sớm hơn hôm nay). Ghi lại vào post.json."""
    import datetime as dt

    rec = project / "post.json"
    saved = json.loads(rec.read_text("utf-8")) if rec.exists() else {}
    date = (script or {}).get("post_date") or saved.get("post_date")
    if not date:
        taken = sorted(m.group(1) for d in (ch.iterdir() if ch.exists() else []) if d.is_dir()
                       and (m := _DATED.match(d.name)) and m.group(2) != name)
        today = dt.date.today()
        nxt = dt.date.fromisoformat(taken[-1]) + dt.timedelta(days=1) if taken else today
        date = max(nxt, today).isoformat()
    rec.write_text(json.dumps({**saved, "post_date": date}, ensure_ascii=False, indent=1), "utf-8")
    return date


def post_folder(project: Path, name: str = "", prof: dict | None = None, script: dict | None = None) -> Path:
    """xuat-ban/<Tên kênh>/<ngày đăng> - <tên video>/ — mỗi kênh một thư mục, video xếp theo lộ trình đăng.
    Dựng lại cùng video → dùng lại ngày cũ; đổi ngày (post_date) → chuyển thư mục cũ sang ngày mới."""
    name = safe_name(name or re.sub(r"^\d{4}-\d{2}-\d{2}_", "", project.name))
    ch = channel_dir(prof or {})
    date = post_date(project, ch, name, script)
    folder = ch / f"{date} - {name}"
    if ch.exists() and not folder.exists():
        for d in ch.iterdir():
            m = _DATED.match(d.name)
            if d.is_dir() and m and m.group(2) == name:
                d.rename(folder)
                break
    return folder


def write_post(folder: Path, render: Path, cover: Path, texts: dict, name: str = "") -> dict:
    """Ghi bộ đăng bài: <tên video>.mp4 (không có tên → video.mp4), anh-bia-video.jpg, mo-ta-facebook.txt,
    mo-ta-tiktok.txt, mo-ta-youtube.txt, binh-luan-ghim.txt."""
    folder.mkdir(parents=True, exist_ok=True)
    out = {"folder": str(folder)}
    for old in [*folder.glob("*.mp4"), folder / "anh-bia.jpg"]:  # dựng lại → bỏ bản cũ (kể cả tên cũ)
        old.unlink(missing_ok=True)
    vid = folder / (f"{name}.mp4" if name else POST_FILES["video"])
    shutil.copy2(render, vid)
    out["video"] = str(vid)
    if cover.exists():
        shutil.copy2(cover, folder / POST_FILES["cover"])
        out["cover"] = str(folder / POST_FILES["cover"])
    for k in ("facebook", "tiktok", "youtube", "pin"):
        txt = (texts.get(k) or "").strip()
        if txt:
            (folder / POST_FILES[k]).write_text(txt + "\n", "utf-8")
            out[k] = str(folder / POST_FILES[k])
    return out


def publish(project: Path, log=print) -> dict:
    """Bộ đăng bài vào xuat-ban/<Tên kênh>/<ngày đăng> - <tên video>/ (video, ảnh bìa, mô tả Facebook/TikTok, bình luận ghim)."""
    script = script_mod.load(project)
    prof = profile_mod.load(script["channel"])
    name = video_name(script, prof)
    return write_post(post_folder(project, name, prof, script), project / "render.mp4", project / "cover.jpg",
                      caption_texts(script, prof), name)


def release_models():
    """Giải phóng mô hình giọng / ảnh / nhận dạng khỏi RAM trước khi render (máy ít RAM)."""
    import gc

    from . import asr, imggen
    tts._VIENEU = None
    imggen._pipe = None
    asr._MODEL = None
    gc.collect()


def finish(project: Path, log=print) -> dict:
    """Render + kiểm tra + xuất bản (sau khi đã có props.json)."""
    render(project, log)
    report = qa.check(project / "render.mp4", project / "qa.jpg")
    out = publish(project, log)
    return {"outputs": out, "qa": report}


def build_many(projects: list[Path], log=print) -> dict:
    """Dựng nhiều video một lượt: pha 1 làm giọng + hình cho TẤT CẢ (mô hình giọng chỉ nạp một lần),
    giải phóng mô hình khỏi RAM, rồi pha 2 mới render từng video."""
    results, ready = {}, []
    t0 = time.time()
    for proj in projects:
        log(f"===== [giọng + hình] {proj.name} =====")
        try:
            make_props(proj, log)
            ready.append(proj)
        except SystemExit as e:
            log(f"❌ {proj.name}: {e}")
            results[proj.name] = {"error": str(e)}
    release_models()
    if len(projects) > 1:
        log(f"Xong giọng + hình cho {len(ready)} video ({time.time() - t0:.0f}s) → bắt đầu render")
    for proj in ready:
        log(f"===== [render] {proj.name} =====")
        t1 = time.time()
        try:
            results[proj.name] = finish(proj, log)
            log(f"Hoàn tất {proj.name} (render + kiểm tra {time.time() - t1:.0f}s)")
        except SystemExit as e:
            log(f"❌ {proj.name}: {e}")
            results[proj.name] = {"error": str(e)}
    log(f"Tổng thời gian: {time.time() - t0:.0f}s")
    return results


def build(project: Path, log=print) -> dict:
    t0 = time.time()
    make_props(project, log)
    render(project, log)
    report = qa.check(project / "render.mp4", project / "qa.jpg")
    out = publish(project, log)
    log(f"Hoàn tất {project.name} sau {time.time() - t0:.0f}s")
    return {"outputs": out, "qa": report}
