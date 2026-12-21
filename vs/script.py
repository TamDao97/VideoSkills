"""Kịch bản video (script.json): kiểm tra lỗi, ước lượng thời lượng, in bản tóm tắt để người dùng duyệt."""
import json
import re
from pathlib import Path

from . import profile as profile_mod
from . import tts
from .tts import syllables_per_sec

FORMATS = ("ke-chuyen", "motion", "hoat-hinh", "khoa-hoc")
LAYOUTS = ("image", "video", "text", "title", "list", "stat", "quote", "points", "cartoon", "explain")
# Hoạt hình: phông nền, loại nhân vật, cảm xúc, động tác (khớp với studio/src/cartoon)
SETS = ("lang-que", "dong-co", "rung", "nha-giau", "cuoi", "cung-dinh", "thuyen", "bung-ca", "dao", "bien", "ban-an", "van-phong", "phong-ngu", "phong-khach")
KINDS = ("chibi", "coconut", "emoji", "food")
MOODS = {"neutral": "bình thường", "happy": "vui", "sad": "buồn", "cry": "khóc", "angry": "giận", "surprised": "ngạc nhiên",
         "smug": "vênh váo", "love": "mê tít", "worried": "lo lắng", "sleepy": "buồn ngủ"}
ACTIONS = {"idle": "đứng", "walk": "đi", "hop": "nhảy", "bounce": "nhún", "shake": "giậm dọa", "tremble": "run",
           "wave": "vẫy tay", "roll": "lắc lư", "spin": "xoay", "dance": "nhảy múa", "nod": "gật gù", "float": "lơ lửng",
           "faint": "ngã ngửa", "fall": "rơi", "run": "chạy", "cheer": "reo hò"}
CAMERAS = ("zoom-in", "zoom-out", "close", "punch", "pan-left", "pan-right", "shake")
FX = ("hearts", "notes", "money", "sparkle", "stars-up", "confetti", "rain", "bubbles", "splash", "poof", "shine", "dizzy",
      "lightning", "steam")
MEDIA_LAYOUTS = ("image", "video")
# Cảnh mà chữ trên màn hình đã là lời đọc → mặc định tắt phụ đề chạy
NO_CAPTION_LAYOUTS = ("text", "title", "quote")


def load(project: Path) -> dict:
    p = project / "script.json"
    if not p.exists():
        raise SystemExit(f"Không thấy {p}")
    try:
        script = json.loads(p.read_text("utf-8"))
    except json.JSONDecodeError as e:
        raise SystemExit(f"script.json lỗi cú pháp JSON: {e}")
    return with_channel_characters(script)


def with_channel_characters(script: dict) -> dict:
    """Dàn nhân vật cố định của kênh (mục `characters` trong kenh/<slug>.yaml) + nhân vật riêng của tập.
    Cùng id → thông số trong script.json ghi đè từng trường (vd. đổi áo cho một tập)."""
    try:
        base = profile_mod.load(script.get("channel", "")).get("characters") or {}
    except SystemExit:
        base = {}
    if not base:
        return script
    own = script.get("characters") or {}
    merged = {cid: {**(base.get(cid) or {}), **(own.get(cid) or {})} for cid in {**base, **own}}
    for cid, c in merged.items():
        if (base.get(cid) or {}).get("voice") and (own.get(cid) or {}).get("voice"):
            c["voice"] = {**base[cid]["voice"], **own[cid]["voice"]}
    return {**script, "characters": merged}


def scene_layout(sc: dict, fmt: str) -> str:
    return sc.get("layout") or {"ke-chuyen": "image", "hoat-hinh": "cartoon", "khoa-hoc": "explain"}.get(fmt, "text")


def speaker_voice(script: dict, sc: dict, narrator: dict) -> dict:
    """Giọng của cảnh: nhân vật đang thoại (characters.<id>.voice) hoặc giọng người kể."""
    who = sc.get("speaker")
    ch = (script.get("characters") or {}).get(who) if who else None
    v = {**narrator, **((ch or {}).get("voice") or {})}
    return {"name": v["name"], "rate": int(v.get("rate", 0)), "pitch": int(v.get("pitch", 0))}


def scene_captions(sc: dict, fmt: str) -> bool:
    if "captions" in sc:
        return bool(sc["captions"])
    return scene_layout(sc, fmt) not in NO_CAPTION_LAYOUTS


def syllables(text: str) -> int:
    return len(re.findall(r"\w+", text or ""))


def estimate_seconds(script: dict, prof: dict) -> float:
    narrator = {**prof["voice"], **(script.get("voice") or {})}
    total = 0.0
    for sc in script.get("scenes", []):
        v = speaker_voice(script, sc, narrator)
        sps = syllables_per_sec(v["name"]) * (1 + v["rate"] / 100)
        say = (sc.get("say") or "").strip()
        total += syllables(say) / sps + 0.45 if say else float(sc.get("seconds", 2))
    return total


def validate(script: dict) -> tuple[list[str], list[str]]:
    """Trả về (lỗi bắt buộc sửa, cảnh báo nên xem)."""
    errs, warns = [], []
    fmt = script.get("format")
    if fmt not in FORMATS:
        errs.append(f"format phải là một trong {FORMATS} (đang là {fmt!r})")
    if not script.get("channel"):
        errs.append("thiếu channel (slug hồ sơ kênh trong kenh/)")
    if not (script.get("title") or "").strip():
        errs.append("thiếu title (tiêu đề đăng bài)")
    hook = (script.get("hook") or "").strip()
    if len(hook) > 70:
        warns.append(f"hook dài {len(hook)} ký tự — nên ≤ 70 để chữ trên màn hình to, dễ đọc")
    scenes = script.get("scenes") or []
    if not scenes:
        errs.append("không có cảnh nào (scenes)")
    chars = script.get("characters") or {}
    for cid, ch in chars.items():
        if (ch or {}).get("kind", "chibi") not in KINDS:
            errs.append(f"nhân vật {cid}: kind phải là {', '.join(KINDS)}")
        v = (ch or {}).get("voice") or {}
        if v.get("name") and v["name"] not in tts.VOICES and not tts.clone_file(v["name"]):
            warns.append(f"nhân vật {cid}: giọng {v["name"]} không có trong danh sách (vs voices)")
        if abs(int(v.get("pitch", 0))) > 60:
            warns.append(f"nhân vật {cid}: pitch {v.get('pitch')}Hz quá xa — giọng dễ méo (nên trong ±50)")
    for i, sc in enumerate(scenes, 1):
        lay = scene_layout(sc, fmt or "")
        say = (sc.get("say") or "").strip()
        if lay not in LAYOUTS:
            errs.append(f"cảnh {i}: layout '{lay}' không hợp lệ (dùng {', '.join(LAYOUTS)})")
        if not say and not sc.get("seconds"):
            errs.append(f"cảnh {i}: thiếu lời đọc 'say' (hoặc 'seconds' cho cảnh im lặng)")
        if re.search(r"[\U0001F000-\U0001FFFF]", say):
            warns.append(f"cảnh {i}: lời đọc có emoji — giọng đọc sẽ bỏ qua")
        if re.search(r"\d", say):
            warns.append(f"cảnh {i}: lời đọc có chữ số — kiểm tra giọng đọc đúng cách đọc (vd. '1975' → 'năm 1975')")
        vis = sc.get("visual") or {}
        src = vis.get("source", "none")
        if lay in MEDIA_LAYOUTS and src == "none":
            errs.append(f"cảnh {i}: layout {lay} cần visual (source ai | stock | pixabay | pexels | file)")
        if src in ("ai", "pexels", "pixabay", "stock") and not ((vis.get("prompt") or "").strip() or vis.get("pick")):
            errs.append(f"cảnh {i}: visual.source={src} cần visual.prompt (tiếng Anh)")
        if src == "ai" and re.search(r"[À-ỹ]", vis.get("prompt", "")):
            warns.append(f"cảnh {i}: prompt ảnh AI nên viết bằng tiếng Anh")
        if src == "file" and not vis.get("file"):
            errs.append(f"cảnh {i}: visual.source=file cần visual.file")
        if lay == "cartoon":
            if sc.get("set") and sc["set"] not in SETS:
                warns.append(f"cảnh {i}: phông '{sc['set']}' chưa có — dùng {', '.join(SETS)} (tạm dùng lang-que)")
            cast = sc.get("cast") or []
            whos = [c.get("who") for c in cast]
            for c in cast:
                if c.get("who") not in chars:
                    errs.append(f"cảnh {i}: nhân vật '{c.get('who')}' chưa khai báo trong characters")
                if not isinstance(c.get("x"), (int, float)):
                    errs.append(f"cảnh {i}: nhân vật '{c.get('who')}' thiếu vị trí x (0–100)")
                for key, allowed in (("mood", MOODS), ("action", ACTIONS)):
                    vals = [c.get(key)] + [b.get(key) for b in c.get("then") or []]
                    for v in vals:
                        if v and v not in allowed:
                            errs.append(f"cảnh {i}: {c.get('who')}: {key} '{v}' không hợp lệ ({', '.join(allowed)})")
                mt = (c.get("morph") or {}).get("to")
                if mt and mt not in chars:
                    errs.append(f"cảnh {i}: morph.to '{mt}' chưa khai báo trong characters")
            if len(cast) > 4:
                warns.append(f"cảnh {i}: {len(cast)} nhân vật — khung dọc chỉ nên ≤ 4 (dùng scale 0.8 nếu cần)")
            spk = sc.get("speaker")
            if spk and spk not in chars:
                errs.append(f"cảnh {i}: speaker '{spk}' chưa khai báo trong characters")
            elif spk and spk not in whos:
                warns.append(f"cảnh {i}: speaker '{spk}' không có trong cast — bong bóng thoại sẽ không hiện")
            if sc.get("camera") and sc["camera"] not in CAMERAS:
                warns.append(f"cảnh {i}: camera '{sc['camera']}' không có ({', '.join(CAMERAS)})")
            for f in sc.get("fx") or []:
                name = f.get("name") if isinstance(f, dict) else f
                if name not in FX:
                    warns.append(f"cảnh {i}: hiệu ứng '{name}' không có ({', '.join(FX)})")
        if lay == "explain":
            for key in ("art", "shot"):
                if not (sc.get(key) or script.get(key)):
                    errs.append(f"cảnh {i}: layout explain cần {key} (hình minh họa trong studio/src/explain)")
            for key in ("cam", "cam_to"):
                if sc.get(key) and len(sc[key]) != 3:
                    errs.append(f"cảnh {i}: {key} phải là [x, y, zoom]")
        if lay == "list" and not sc.get("heading"):
            errs.append(f"cảnh {i}: layout list cần heading (tên mục)")
        if lay == "stat" and not str(sc.get("value", "")).strip():
            errs.append(f"cảnh {i}: layout stat cần value (con số)")
        if lay == "points":
            pts = sc.get("points") or []
            if not 2 <= len(pts) <= 5:
                errs.append(f"cảnh {i}: layout points cần 2–5 ý trong 'points'")
            for p in pts:
                if len(p) > 42:
                    warns.append(f"cảnh {i}: ý '{p[:30]}…' dài {len(p)} ký tự — nên ≤ 42")
        for key, limit in (("heading", 48), ("subheading", 70)):
            if len(sc.get(key) or "") > limit:
                warns.append(f"cảnh {i}: {key} dài {len(sc[key])} ký tự — nên ≤ {limit}")
    return errs, warns


def summary(project: Path) -> str:
    script = load(project)
    errs, warns = validate(script)
    prof = profile_mod.load(script["channel"]) if script.get("channel") else {**profile_mod.DEFAULTS, "name": "?"}
    est = estimate_seconds(script, prof)
    lo, hi = prof.get("duration") or [0, 0]
    fmt = script.get("format", "?")
    lines = [
        f"📁 {project.name}   |   kênh: {prof['name']}   |   loại: {fmt}   |   ~{est:.0f}s",
        f"Tiêu đề : {script.get('title', '')}",
        f"Hook    : {script.get('hook', '') or '(không)'}",
        "",
    ]
    if script.get("characters"):
        narrator = {**prof["voice"], **(script.get("voice") or {})}
        from .tts import VOICES
        lines.insert(-1, "Nhân vật: " + " · ".join(
            f"{(c or {}).get('name') or cid} ({VOICES.get(v['name'], v['name']).split(' (')[0]}"
            f"{', ' + format(v['pitch'], '+d') + 'Hz' if v['pitch'] else ''}{', ' + format(v['rate'], '+d') + '%' if v['rate'] != narrator.get('rate') else ''})"
            for cid, c in script["characters"].items()
            for v in [speaker_voice(script, {"speaker": cid}, narrator)]))
    chars = script.get("characters") or {}

    def cname(cid):
        return (chars.get(cid) or {}).get("name") or cid

    for i, sc in enumerate(script.get("scenes", []), 1):
        lay = scene_layout(sc, fmt)
        vis = sc.get("visual") or {}
        if lay == "cartoon":
            spk = sc.get("speaker")
            who = f"{cname(spk).upper()} nói: " if spk else ""
            lines.append(f"[{i}] 🎬 {sc.get('set', 'lang-que')}{' (' + sc['time'] + ')' if sc.get('time') else ''} · {who}{sc.get('say', '') or '(im lặng %ss)' % sc.get('seconds')}")
            cast = []
            for c in sc.get("cast") or []:
                bits = [MOODS.get(c.get("mood"), "")] + [ACTIONS.get(c.get("action"), "") if c.get("action") not in (None, "idle") else ""]
                for b in c.get("then") or []:
                    bits.append("→ " + " ".join(x for x in (MOODS.get(b.get("mood"), ""), ACTIONS.get(b.get("action"), "")) if x))
                if c.get("morph"):
                    to = c["morph"]["to"]
                    bits.append("biến hình" if cname(to) == cname(c.get("who")) else f"biến thành {cname(to)}")
                cast.append(f"{cname(c.get('who'))} ({', '.join(x for x in bits if x and x != '→ ')})" if any(bits) else cname(c.get("who")))
            if cast:
                lines.append("     nhân vật: " + " · ".join(cast))
            extra = [t.get("emoji") or (t.get("text") or "").replace("\n", " ") for t in sc.get("things") or []]
            fx = [f.get("name") if isinstance(f, dict) else f for f in sc.get("fx") or []]
            if extra or fx or sc.get("camera"):
                lines.append("     " + "  ".join(x for x in (
                    ("đồ vật: " + " ".join(extra)) if extra else "",
                    ("hiệu ứng: " + ", ".join(fx)) if fx else "",
                    ("máy quay: " + sc["camera"]) if sc.get("camera") else "") if x))
            continue
        extra = []
        for key in ("heading", "subheading", "value", "unit", "label", "quote", "author", "board"):
            if sc.get(key):
                extra.append(f"{key}={sc[key]}")
        if sc.get("points"):
            extra.append("points=" + " | ".join(sc["points"]))
        lines.append(f"[{i}] ({lay}) {sc.get('say', '') or '(im lặng %ss)' % sc.get('seconds')}")
        if extra:
            lines.append("     chữ: " + "; ".join(extra))
        if vis.get("source", "none") != "none":
            lines.append(f"     hình: {vis.get('source')} — {vis.get('prompt') or vis.get('file')}")
    lines += ["", f"Caption : {script.get('caption', '')}",
              f"Hashtag : {' '.join(script.get('hashtags', []) + prof['hashtags'])}"]
    if lo and hi and not lo * 0.85 <= est <= hi * 1.15:
        warns.append(f"thời lượng ước tính {est:.0f}s nằm ngoài khoảng {lo}–{hi}s của kênh")
    if errs:
        lines += ["", "❌ LỖI CẦN SỬA:"] + [f"  - {e}" for e in errs]
    if warns:
        lines += ["", "⚠ Lưu ý:"] + [f"  - {w}" for w in warns]
    if not errs:
        lines += ["", "✅ Kịch bản hợp lệ."]
    return "\n".join(lines)
