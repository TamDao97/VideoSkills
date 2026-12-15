"""Hồ sơ kênh: kenh/<slug>.yaml. Mọi trường đều có mặc định để hồ sơ ngắn gọn vẫn chạy được."""
import copy
import re

import yaml

from .paths import KENH, MAU

DEFAULTS = {
    "name": "",
    "slug": "",
    "platforms": ["tiktok", "facebook"],
    "formats": ["ke-chuyen", "motion", "reup"],
    "niche": "",
    "audience": "",
    "tone": "Gần gũi, câu ngắn, xưng 'bạn', mở đầu bằng một câu gây tò mò.",
    "duration": [40, 75],          # giây (min, max) cho video kể chuyện / motion
    "voice": {"name": "Thiện Minh", "rate": 0},   # giọng VieNeu (vs voices) hoặc vi-VN-...Neural (Edge)
    "visual": {"source": "ai", "style": "cinematic lighting, highly detailed, dramatic, film still"},
    "theme": {
        "font": "Be Vietnam Pro",
        "primary": "#FFD400",       # màu nhấn (chữ đang đọc, số, khung)
        "secondary": "#7C3AED",     # màu phụ (nền chuyển động)
        "background": "#0B0B14",    # nền cho cảnh chữ
        "text": "#FFFFFF",
        "captions": "karaoke",      # karaoke | pop | box | off
        "caption_y": 72,            # % từ trên xuống
        "progress_bar": True,
        "look": "default",          # default | cinema (điện ảnh) | paper (trang sách, tô bút dạ) | lofi (tranh vẽ lofi)
    },
    "handle": "",                   # @tenkenh hiện mờ ở góc video
    "logo": "",                     # đường dẫn ảnh logo (png)
    "music": "",                    # file trong assets/music/ (để trống = không nhạc)
    "music_volume": 0.12,
    "hashtags": [],                 # hashtag cố định của kênh
    "cta": "",                      # câu kêu gọi cuối caption
    "reup": {},                     # tùy chọn video reup (xem vs/reup.py DEFAULT_OPTS)
    "notes": "",
}


def _merge(base: dict, over: dict) -> dict:
    out = copy.deepcopy(base)
    for k, v in (over or {}).items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = _merge(out[k], v)
        elif v is not None:
            out[k] = v
    return out


def list_slugs() -> list[str]:
    return sorted(p.stem for p in KENH.glob("*.yaml") if not p.stem.startswith("_"))


VIDEO_EXT = {".mp4", ".mov", ".mkv", ".webm", ".avi", ".m4v"}


def mau_videos(slug: str) -> list:
    """Video mẫu tham khảo của kênh (tự tạo thư mục assets/mau/<kênh>/ nếu chưa có)."""
    d = MAU / slug
    d.mkdir(parents=True, exist_ok=True)
    return sorted(f for f in d.iterdir() if f.suffix.lower() in VIDEO_EXT)


def load(slug: str) -> dict:
    p = KENH / f"{slug}.yaml"
    if not p.exists():
        have = ", ".join(list_slugs()) or "(chưa có kênh nào)"
        raise SystemExit(f"Không thấy hồ sơ kênh '{slug}' (kenh/{slug}.yaml). Các kênh hiện có: {have}")
    data = yaml.safe_load(p.read_text("utf-8")) or {}
    prof = _merge(DEFAULTS, data)
    prof["slug"] = prof.get("slug") or slug
    prof["name"] = prof.get("name") or slug
    prof["hashtags"] = [t if t.startswith("#") else "#" + t for t in (prof.get("hashtags") or []) if str(t).strip()]
    prof["theme"] = clean_theme(prof["theme"])
    return prof


LOOKS = ("default", "cinema", "paper", "lofi")


def clean_theme(theme: dict) -> dict:
    theme = dict(theme)
    for key in ("primary", "secondary", "background", "text"):
        val = str(theme.get(key) or "")
        if not re.fullmatch(r"#[0-9a-fA-F]{6}", val):
            theme[key] = DEFAULTS["theme"][key]
    if theme.get("look") not in LOOKS:
        theme["look"] = "default"
    return theme
