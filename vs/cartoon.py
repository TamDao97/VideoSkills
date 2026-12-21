"""Hoạt hình (layout cartoon): nối mạch giữa các cảnh cùng phông, nhãn tên lần đầu xuất hiện,
hiệu ứng âm thanh tự động theo động tác / hiệu ứng hình, chọn cảnh làm ảnh bìa."""
import re
from pathlib import Path

from . import sfx
from .captions import _norm


def _at(v, words: list[dict], start: float, where: str, log) -> float:
    """Mốc thời gian (giây tính từ đầu cảnh). Viết "@chữ" = lúc giọng đọc nói tới chữ đó ("@lợn béo", "@đẩy+0.8")."""
    if isinstance(v, (int, float)):
        return float(v)
    m = re.fullmatch(r"@(.+?)([+-]\d+(?:\.\d+)?)?", str(v).strip())
    if not m:
        try:
            return float(v)
        except ValueError:
            log(f"⚠ {where}: mốc thời gian '{v}' không hiểu → dùng 0")
            return 0.0
    key = [_norm(x) for x in m.group(1).split() if _norm(x)]
    off = float(m.group(2) or 0)
    norm = [_norm(w["text"]) for w in words]
    for k in range(len(norm)):
        if key and norm[k:k + len(key)] == key:
            return round(max(0.0, words[k]["start"] - start + off), 3)
    log(f"⚠ {where}: không thấy chữ '{m.group(1)}' trong lời đọc → dùng 0")
    return max(0.0, off)


def resolve_times(item: dict, log=print):
    """Đổi mọi mốc "@chữ" trong cảnh thành số giây."""
    words = [w for c in item.get("chunks") or [] for w in c["words"]]
    st = item["start"]
    where = f"cảnh {item['index'] + 1}"
    for c in item.get("cast") or []:
        for key in ("at", "exit_at"):
            if key in c:
                c[key] = _at(c[key], words, st, where, log)
        for b in c.get("then") or []:
            b["at"] = _at(b.get("at", 0), words, st, where, log)
        if c.get("morph"):
            c["morph"]["at"] = _at(c["morph"].get("at", 0), words, st, where, log)
    for th in item.get("things") or []:
        for key in ("at", "until"):
            if key in th:
                th[key] = _at(th[key], words, st, where, log)
    for f in item.get("fx") or []:
        if "at" in f:
            f["at"] = _at(f["at"], words, st, where, log)
    for name, v in (item.get("beats") or {}).items():
        item["beats"][name] = _at(v, words, st, where, log)
    for x in item.get("sfx") or []:
        x["at"] = _at(x.get("at", 0), words, st, where, log)


def _final_x(c: dict) -> float:
    x = c.get("x", 50)
    for b in sorted(c.get("then") or [], key=lambda b: float(b.get("at", 0))):
        if b.get("x") is not None:
            x = b["x"]
    return x


def _leaves(c: dict) -> bool:
    acts = [c.get("action")] + [b.get("action") for b in c.get("then") or []]
    return bool(c.get("exit")) or "fall" in acts


def prepare(script: dict, scenes: list[dict]) -> dict:
    """Bổ sung cho các cảnh hoạt hình: iris_in/iris_out (đổi phông), continues/from_x (nhân vật ở lại từ cảnh trước
    thì đi tiếp từ chỗ cũ, không bật ra lại), tag (tên nhân vật lần đầu xuất hiện)."""
    chars = script.get("characters") or {}
    tags_on = script.get("tags", True)
    seen: set[str] = set()
    prev = None
    for i, s in enumerate(scenes):
        if s["layout"] != "cartoon":
            prev = None
            continue
        s.setdefault("set", "lang-que")
        s.setdefault("time", "day")
        same = prev is not None and prev["set"] == s["set"] and prev["time"] == s["time"]
        s["iris_in"] = i > 0 and not same
        if prev is not None and not same:
            prev["iris_out"] = True
        prev_pos = {}
        if same:
            for c in prev.get("cast") or []:
                if _leaves(c):
                    continue
                prev_pos[(c.get("morph") or {}).get("to") or c["who"]] = _final_x(c)
        cast = []
        for c in s.get("cast") or []:
            c = dict(c)
            if c["who"] in prev_pos and not c.get("enter") and not c.get("at"):
                c["continues"] = True
                c["from_x"] = prev_pos[c["who"]]
            name = (chars.get(c["who"]) or {}).get("name")
            if "tag" not in c and tags_on and name and c["who"] not in seen and s.get("speaker") != c["who"] and not c.get("continues"):
                c["tag"] = name
            if not c.get("tag"):
                c.pop("tag", None)
            seen.add(c["who"])
            if c.get("morph"):
                seen.add(c["morph"]["to"])
            cast.append(c)
        s["cast"] = cast
        prev = s
    return chars


def link_cameras(scenes: list[dict]):
    """Cảnh explain liền nhau: máy quay lướt từ vị trí cuối cảnh trước sang cảnh này (cut: true = cắt thẳng; "in"/"out" = cắt kèm lao vào / lùi ra)."""
    prev = None
    for s in scenes:
        if s["layout"] != "explain":
            prev = None
            continue
        cam = s.setdefault("cam", [540, 960, 1])
        cut = s.pop("cut", False)
        if cut in ("in", "out"):  # cắt sang cảnh khác kèm cú lao vào / lùi ra
            s["cam_from"] = [cam[0], cam[1], round(cam[2] * (0.74 if cut == "in" else 1.35), 4)]
        elif prev and not cut:
            s["cam_from"] = prev
        prev = s.get("cam_to") or [cam[0], cam[1], round(cam[2] * 1.035, 4)]


EMOTE_SFX = {"surprise": "sting", "shock": "sting", "idea": "ding", "heart": "sparkle", "sparkle": "sparkle"}
FX_SFX = {"splash": "splash", "confetti": "tada", "sparkle": "sparkle", "money": "cash", "poof": "poof", "shine": "ding",
          "lightning": "thud", "hearts": "sparkle", "dizzy": "bonk", "stars-up": "sparkle"}
ACTION_SFX = {"hop": ("boing", 0.02, 0.5), "faint": ("bonk", 0.38, 0.8), "fall": ("slide-down", 0.0, 0.6),
              "cheer": ("sparkle", 0.0, 0.4), "spin": ("whoosh", 0.0, 0.4)}


def sfx_events(scenes: list[dict]) -> list[tuple[float, str, float]]:
    ev: list[tuple[float, str, float]] = []
    for s in scenes:
        if s["layout"] == "explain":
            ev += [(s["start"] + float(x.get("at", 0)), x.get("name", ""), float(x.get("gain", 0.6))) for x in s.get("sfx") or []]
            continue
        if s["layout"] != "cartoon":
            continue
        t0, dur = s["start"], s["end"] - s["start"]
        if s.get("iris_in"):
            ev.append((t0, "whoosh", 0.35))
        for c in s.get("cast") or []:
            at = t0 + float(c.get("at", 0))
            if not c.get("continues"):
                enter = c.get("enter", "pop")
                if enter in ("left", "right"):
                    ev.append((at, "whoosh", 0.5))
                elif enter == "pop":
                    ev.append((at, "pop", 0.55))
                elif enter == "drop":
                    ev += [(at, "slide-down", 0.4), (at + 0.5, "thud", 0.9)]
            acts = [(float(c.get("at", 0)), c.get("action"))] if not c.get("continues") else []
            acts += [(float(b.get("at", 0)), b.get("action")) for b in c.get("then") or [] if b.get("action")]
            for a_at, act in acts:
                if act in ACTION_SFX:
                    name, delay, gain = ACTION_SFX[act]
                    ev.append((t0 + a_at + delay, name, gain))
            if c.get("morph"):
                ev.append((t0 + float(c["morph"]["at"]) - 0.1, "poof", 0.7))
            emotes = [(float(c.get("at", 0)), c.get("emote"))] + [(float(b.get("at", 0)), b.get("emote")) for b in c.get("then") or []]
            for e_at, em in emotes:
                if em in EMOTE_SFX:
                    ev.append((t0 + e_at + 0.05, EMOTE_SFX[em], 0.45))
            if c.get("exit") in ("left", "right"):
                ev.append((t0 + float(c.get("exit_at", max(0.0, dur - 0.9))), "whoosh", 0.5))
        for th in (s.get("things") or [])[:6]:
            if th.get("enter", "pop") == "pop":
                ev.append((t0 + float(th.get("at", 0)), "pop", 0.4))
            elif th.get("enter") == "drop":
                ev.append((t0 + float(th.get("at", 0)) + 0.5, "thud", 0.6))
        for f in s.get("fx") or []:
            name = FX_SFX.get(f.get("name"))
            if name:
                ev.append((t0 + float(f.get("at", 0)), name, 0.6 if name in ("splash", "tada") else 0.45))
        if s.get("camera") == "punch":
            ev.append((t0, "thud", 0.7))
        for x in s.get("sfx") or []:  # hiệu ứng kịch bản tự thêm: {"name": "ding", "at": 1.2}
            ev.append((t0 + float(x.get("at", 0)), x.get("name", ""), float(x.get("gain", 0.6))))
    return ev


def add_sfx(wav: Path, script: dict, scenes: list[dict]) -> int:
    if script.get("sfx") is False or not any(s["layout"] in ("cartoon", "explain") for s in scenes):
        return 0
    ev = sfx_events(scenes)
    return sfx.mix(wav, ev, level=float(script.get("sfx_level", 0.5)))


def cover_scene(script: dict, scenes: list[dict]):
    """Cảnh hoạt hình làm nền ảnh bìa: cover_scene (số thứ tự cảnh, đếm từ 1) hoặc cảnh đầu có ≥ 2 nhân vật."""
    idx = [i for i, s in enumerate(scenes) if s["layout"] in ("cartoon", "explain")]
    if not idx:
        return None
    want = script.get("cover_scene")
    if isinstance(want, int) and 1 <= want <= len(scenes) and want - 1 in idx:
        return want - 1
    return next((i for i in idx if len(scenes[i].get("cast") or []) >= 2), idx[0])
