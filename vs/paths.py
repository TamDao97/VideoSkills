"""Đường dẫn và cấu hình chung của VideoSkills."""
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
STUDIO = ROOT / "studio"
KENH = ROOT / "kenh"
ASSETS = ROOT / "assets"
MUSIC = ASSETS / "music"
FONTS = ASSETS / "fonts"
MAU = ASSETS / "mau"  # video mẫu tham khảo: assets/mau/<kênh>/
PROJECTS = ROOT / "projects"
MODELS = ROOT / "models"
CONFIG_FILE = ROOT / "config.local.yaml"  # khóa API, đường dẫn riêng của máy — không đưa lên git

DEFAULT_CONFIG = {
    "pexels_api_key": "",
    "pixabay_api_key": "",
    "cookies_file": "",          # cookies.txt cho nền tảng cần đăng nhập khi tải video reup
    "image_model": "SimianLuo/LCM_Dreamshaper_v7",
    "render_concurrency": 0,     # 0 = tự chọn (đo 14/12/2026 trên máy 8 GB: 6 luồng nhanh nhất, vẫn ổn; máy < 6 GB → 3)
}


def ram_gb() -> float:
    """Tổng RAM của máy (GB)."""
    try:
        import ctypes

        class MEM(ctypes.Structure):
            _fields_ = [("dwLength", ctypes.c_ulong), ("dwMemoryLoad", ctypes.c_ulong),
                        ("ullTotalPhys", ctypes.c_ulonglong), ("ullAvailPhys", ctypes.c_ulonglong),
                        ("ullTotalPageFile", ctypes.c_ulonglong), ("ullAvailPageFile", ctypes.c_ulonglong),
                        ("ullTotalVirtual", ctypes.c_ulonglong), ("ullAvailVirtual", ctypes.c_ulonglong),
                        ("ullAvailExtendedVirtual", ctypes.c_ulonglong)]
        m = MEM()
        m.dwLength = ctypes.sizeof(MEM)
        if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)):
            return m.ullTotalPhys / 1024 ** 3
    except (AttributeError, OSError):
        pass
    try:
        import os
        return os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES") / 1024 ** 3
    except (AttributeError, ValueError, OSError):
        return 16.0


def config() -> dict:
    cfg = dict(DEFAULT_CONFIG)
    if CONFIG_FILE.exists():
        cfg.update({k: v for k, v in (yaml.safe_load(CONFIG_FILE.read_text("utf-8")) or {}).items() if v is not None})
    if not cfg.get("render_concurrency"):  # đo thực tế (máy 8 GB): 3→9,7s · 4→9,1s · 5→8,7s · 6→8,3s cho 1s video, RAM vẫn đủ
        cfg["render_concurrency"] = 3 if ram_gb() < 6 else 6
    return cfg
