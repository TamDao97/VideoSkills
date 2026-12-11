"""Lấy hình/video minh họa cho từng cảnh: ai (tạo trên máy) | pexels (kho miễn phí, cần key) | file | none."""
import hashlib
import json
import shutil
import subprocess
from pathlib import Path

import requests

from . import imggen
from .paths import ROOT, config

PEXELS = "https://api.pexels.com"
UA = {"User-Agent": "VideoSkills/1.0"}


def probe_duration(path: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(path)],
                       capture_output=True, text=True)
    try:
        return float(json.loads(r.stdout)["format"]["duration"])
    except (KeyError, ValueError):
        return 0.0


def _key() -> str:
    k = (config().get("pexels_api_key") or "").strip()
    if not k:
        raise SystemExit("Chưa có Pexels API key. Đăng ký miễn phí tại https://www.pexels.com/api/ rồi thêm dòng\n"
                         "  pexels_api_key: <key>\nvào file config.local.yaml — hoặc đổi cảnh sang source: ai")
    return k


def _download(url: str, out: Path):
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_suffix(out.suffix + ".part")
    with requests.get(url, headers=UA, stream=True, timeout=60) as r:
        r.raise_for_status()
        with open(tmp, "wb") as f:
            for chunk in r.iter_content(1 << 16):
                f.write(chunk)
    tmp.replace(out)


def pexels_video(query: str, folder: Path, used: set) -> Path | None:
    r = requests.get(f"{PEXELS}/videos/search", headers={"Authorization": _key(), **UA}, timeout=30,
                     params={"query": query, "orientation": "portrait", "per_page": 15, "size": "medium"})
    r.raise_for_status()
    for v in r.json().get("videos", []):
        if v["id"] in used or v.get("duration", 0) < 4:
            continue
        files = [f for f in v.get("video_files", []) if f.get("height") and f.get("width") and f["height"] > f["width"]
                 and f.get("file_type") == "video/mp4"]
        if not files:
            continue
        # gần 1920 nhất nhưng không quá nặng (tránh 4K)
        best = min(files, key=lambda f: abs(f["height"] - 1920) + (5000 if f["height"] > 2600 else 0))
        used.add(v["id"])
        out = folder / f"pexels_v{v['id']}.mp4"
        if not out.exists():
            _download(best["link"], out)
        return out
    return None


def pexels_photo(query: str, folder: Path, used: set) -> Path | None:
    r = requests.get(f"{PEXELS}/v1/search", headers={"Authorization": _key(), **UA}, timeout=30,
                     params={"query": query, "orientation": "portrait", "per_page": 15})
    r.raise_for_status()
    for p in r.json().get("photos", []):
        if p["id"] in used:
            continue
        used.add(p["id"])
        out = folder / f"pexels_p{p['id']}.jpg"
        if not out.exists():
            _download(p["src"]["original"] + "?auto=compress&cs=tinysrgb&fit=crop&w=1080&h=1920", out)
        return out
    return None


def resolve(scene: dict, idx: int, media_dir: Path, style: str, used: set, log=print) -> dict | None:
    """Trả về {"type": "image"|"video", "path": Path} hoặc None (cảnh không có hình)."""
    v = scene.get("visual") or {}
    src = (v.get("source") or "none").lower()
    if src == "none":
        return None
    if src == "file":
        p = Path(v.get("file") or "")
        if not p.is_absolute():
            p = (ROOT / p).resolve()
        if not p.exists():
            raise SystemExit(f"Cảnh {idx + 1}: không thấy file {p}")
        ext = p.suffix.lower()
        kind = "video" if ext in (".mp4", ".mov", ".webm", ".mkv") else "image"
        h = hashlib.sha1(str(p).encode()).hexdigest()[:8]
        dst = media_dir / f"file_{h}{ext}"
        if not dst.exists():
            media_dir.mkdir(parents=True, exist_ok=True)
            shutil.copy2(p, dst)
        return {"type": kind, "path": dst}
    prompt = (v.get("prompt") or "").strip()
    if not prompt:
        raise SystemExit(f"Cảnh {idx + 1}: visual.source = {src} nhưng thiếu visual.prompt")
    if src == "pexels":
        want_video = scene.get("layout") == "video" or v.get("kind") == "video"
        p = pexels_video(prompt, media_dir, used) if want_video else None
        if p:
            return {"type": "video", "path": p}
        p = pexels_photo(prompt, media_dir, used)
        if p:
            return {"type": "image", "path": p}
        log(f"  Cảnh {idx + 1}: Pexels không có kết quả cho '{prompt}' → tạo ảnh AI thay thế")
        src = "ai"
    if src == "ai":
        full = f"{prompt}, {style}" if style else prompt
        seed = int(v.get("seed", idx * 7 + 11))
        out = imggen.out_path(media_dir, full, seed, imggen.WIDTH, imggen.HEIGHT)
        imggen.generate(full, out, seed=seed, log=log)
        return {"type": "image", "path": out}
    raise SystemExit(f"Cảnh {idx + 1}: visual.source không hợp lệ: {src} (dùng ai | pexels | file | none)")
