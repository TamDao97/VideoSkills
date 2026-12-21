"""Ảnh nhận diện kênh hoạt hình: ảnh đại diện (1080x1080), ảnh bìa Page Facebook (1640x624), ảnh bìa YouTube (2560x1440), ảnh dàn nhân vật (1920x1080).

Lấy từ hồ sơ kênh: mục `characters` (dàn nhân vật, `role` = mô tả ngắn) + mục `brand`:
  brand:
    tagline: "Khẩu hiệu trên ảnh bìa"
    bg: ["#màu sáng", "#màu đậm"]
    accent: "#màu viền / nền khẩu hiệu"
    deco: ["🌶️", "🥢"]                       # emoji trang trí hai bên ảnh bìa
    avatar: {who: pho, mood: happy, cy: -205, zoom: 2.25}   # cy = điểm (toạ độ nhân vật) đặt vào tâm ảnh
    cast: [{who: pho, mood: smug, scale: 0.62}, {def: {kind: coconut}, name: "Sọ Dừa", mood: happy}]
Ghi vào xuat-ban/<Tên kênh>/00 - Ảnh kênh/.
"""
import json
import tempfile
from pathlib import Path

from . import profile as profile_mod
from .build import ASSET_DIR, _remotion, channel_dir

FILES = {"Avatar": "anh-dai-dien.png", "Banner": "anh-bia-page.png", "Cast": "nhan-vat.png", "YTBanner": "anh-bia-youtube.png",
         "ExplainAvatar": "anh-dai-dien.png", "ExplainBanner": "anh-bia-page.png",
         "ExplainYTBanner": "anh-bia-youtube.png",
         "BookAvatar": "anh-dai-dien.png", "BookBanner": "anh-bia-page.png", "BookYTBanner": "anh-bia-youtube.png"}


def _char(prof: dict, item: dict, i: int) -> dict:
    chars = prof.get("characters") or {}
    who = item.get("who")
    base = dict(chars.get(who) or {}) if who else {}
    d = {**{k: v for k, v in base.items() if k not in ("voice", "name", "role")}, **(item.get("def") or {})}
    out = {"id": f"{who or 'x'}{i}", "def": d}
    for k in ("mood", "hold", "scale", "armL", "armR", "flip", "cy", "zoom", "cx"):
        if k in item:
            out[k] = item[k]
    return out


def props(prof: dict) -> dict:
    b = prof.get("brand") or {}
    chars = prof.get("characters") or {}
    if "khoa-hoc" in (prof.get("formats") or []):  # kênh giải thích: vẽ bằng thế giới cắt ngang (studio/src/explain)
        brand = {"name": prof.get("name", ""), "tagline": b.get("tagline", ""), "font": (prof.get("theme") or {}).get("font"),
                 "bg": b.get("bg") or ["#6CC4F5", "#1D5FA8"], "accent": b.get("accent") or (prof.get("theme") or {}).get("primary", "#FFD23F")}
        return {"ExplainAvatar": brand, "ExplainBanner": brand, "ExplainYTBanner": brand}
    if b.get("style") == "sach":  # kênh sách (Trạm Đọc): bàn đọc sách lúc khuya, không cần nhân vật (studio/src/BrandBook.tsx)
        th = prof.get("theme") or {}
        brand = {"name": prof.get("name", ""), "tagline": b.get("tagline", ""), "font": th.get("font"),
                 "bg": b.get("bg") or ["#3A2716", th.get("background", "#120C07")],
                 "accent": b.get("accent") or th.get("primary", "#D4A24C"), "text": th.get("text", "#F5EBDD")}
        return {"BookAvatar": brand, "BookBanner": brand, "BookYTBanner": brand}
    if not chars:
        raise SystemExit(f"Kênh {prof.get('name')} chưa có dàn nhân vật (mục characters) — lệnh này dành cho kênh hoạt hình.")
    first = next(iter(chars))
    av = b.get("avatar") or {"who": first, "mood": "happy", "cy": -420, "zoom": 1.7}
    cast = b.get("cast") or [{"who": k, "mood": "happy", "scale": 0.58} for k in list(chars)[:5]]
    avatar = _char(prof, av, 0)
    avatar.setdefault("cy", -420)
    avatar.setdefault("zoom", 1.7)
    avatar["extra"] = [{**_char(prof, e, 90 + j), "x": e.get("x", 850), "y": e.get("y", 330)} for j, e in enumerate(av.get("extra") or [])]
    brand = {
        "name": prof.get("name", ""), "tagline": b.get("tagline", ""), "font": (prof.get("theme") or {}).get("font"),
        "bg": b.get("bg") or ["#FFE7B8", (prof.get("theme") or {}).get("primary", "#FFB703")],
        "accent": b.get("accent") or (prof.get("theme") or {}).get("secondary", "#E63946"),
        "deco": b.get("deco") or [], "avatar": avatar, "cast": [_char(prof, c, i + 1) for i, c in enumerate(cast)],
    }
    sheet = {
        "title": f"Dàn nhân vật · {prof.get('name', '')}", "subtitle": b.get("tagline", ""), "font": brand["font"],
        "bg": [brand["bg"][0], "#FFFFFF"],
        "items": [{"id": cid, "def": {k: v for k, v in c.items() if k not in ("voice", "name", "role")},
                   "name": c.get("name", cid), "role": c.get("role", ""), "mood": c.get("mood_sheet", "happy")}
                  for cid, c in chars.items()][:6],
    }
    return {"Avatar": brand, "Banner": brand, "YTBanner": brand, "Cast": sheet}


def make(slug: str, log=print) -> Path:
    prof = profile_mod.load(slug)
    out = channel_dir(prof) / ASSET_DIR
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for comp, data in props(prof).items():
            pf = Path(tmp) / f"{comp}.json"
            pf.write_text(json.dumps(data, ensure_ascii=False), "utf-8")
            _remotion(["still", "src/index.ts", comp, str(out / FILES[comp]), f"--props={pf}", "--log=error"], log)
            log(f"  {FILES[comp]}")
    return out
