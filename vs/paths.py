"""Đường dẫn và cấu hình chung của VideoSkills."""
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
STUDIO = ROOT / "studio"
KENH = ROOT / "kenh"
ASSETS = ROOT / "assets"
MUSIC = ASSETS / "music"
FONTS = ASSETS / "fonts"
PROJECTS = ROOT / "projects"
MODELS = ROOT / "models"
CONFIG_FILE = ROOT / "config.local.yaml"  # khóa API, đường dẫn riêng của máy — không đưa lên git

DEFAULT_CONFIG = {
    "pexels_api_key": "",
    "cookies_file": "",          # cookies.txt cho nền tảng cần đăng nhập khi tải video reup
    "image_model": "SimianLuo/LCM_Dreamshaper_v7",
    "render_concurrency": 6,
}


def config() -> dict:
    cfg = dict(DEFAULT_CONFIG)
    if CONFIG_FILE.exists():
        cfg.update({k: v for k, v in (yaml.safe_load(CONFIG_FILE.read_text("utf-8")) or {}).items() if v is not None})
    return cfg
