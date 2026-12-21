"""Lấy hình/video minh họa cho từng cảnh: ai (tạo trên máy) | stock (Pixabay + Pexels) | pixabay | pexels | file | none."""
import hashlib
import json
import shutil
import subprocess
import time
from pathlib import Path

import requests

from . import imggen
from .paths import ROOT, config

PEXELS = "https://api.pexels.com"
PIXABAY = "https://pixabay.com/api"
UA = {"User-Agent": "VideoSkills/1.0"}
CACHE = ROOT / ".cache" / "stock"     # kết quả tìm kiếm lưu 24 giờ (điều khoản API Pixabay yêu cầu)
PROVIDERS = ("pixabay", "pexels")


def probe_duration(path: Path) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", str(path)],
                       capture_output=True, text=True)
    try:
        return float(json.loads(r.stdout)["format"]["duration"])
    except (KeyError, ValueError):
        return 0.0


KEY_HELP = {
    "pexels": "https://www.pexels.com/api/",
    "pixabay": "https://pixabay.com/api/docs/ (đăng nhập → mục Parameters → key)",
}


def has_key(provider: str) -> bool:
    return bool((config().get(f"{provider}_api_key") or "").strip())


def _key(provider: str = "pexels") -> str:
    k = (config().get(f"{provider}_api_key") or "").strip()
    if not k:
        raise SystemExit(f"Chưa có {provider.capitalize()} API key. Đăng ký miễn phí tại {KEY_HELP[provider]} rồi thêm dòng\n"
                         f"  {provider}_api_key: <key>\nvào file config.local.yaml — hoặc đổi cảnh sang source: ai")
    return k


def _get_json(url: str, params: dict, headers: dict | None = None) -> dict:
    """GET JSON có lưu đệm 24 giờ (khóa API không nằm trong tên file đệm)."""
    safe = {k: v for k, v in params.items() if k != "key"}
    h = hashlib.sha1(f"{url}|{json.dumps(safe, sort_keys=True)}".encode()).hexdigest()[:16]
    f = CACHE / f"{h}.json"
    if f.exists() and time.time() - f.stat().st_mtime < 86400:
        return json.loads(f.read_text("utf-8"))
    for attempt in range(7):  # 429 = nghẽn tạm thời (Pixabay hay báo dù còn lượt) → đợi tăng dần rồi thử lại
        r = requests.get(url, params=params, headers={**UA, **(headers or {})}, timeout=30)
        if r.status_code != 429:
            break
        time.sleep(float(r.headers.get("Retry-After") or 0) or 4 * (attempt + 1))
    if not r.ok:  # thông báo lỗi không kèm URL (URL chứa khóa API)
        raise requests.HTTPError(f"{r.status_code} {r.reason} ({url.split('?')[0]})")
    data = r.json()
    CACHE.mkdir(parents=True, exist_ok=True)
    f.write_text(json.dumps(data), "utf-8")
    return data


def _download(url: str, out: Path):
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_suffix(out.suffix + ".part")
    for attempt in range(6):  # kho ảnh hay báo 429 khi tải dồn dập → đợi tăng dần rồi thử lại
        with requests.get(url, headers=UA, stream=True, timeout=120) as r:
            if r.status_code == 429 and attempt < 5:
                time.sleep(float(r.headers.get("Retry-After") or 0) or 6 * (attempt + 1))
                continue
            r.raise_for_status()
            with open(tmp, "wb") as f:
                for chunk in r.iter_content(1 << 16):
                    f.write(chunk)
        break
    tmp.replace(out)


def _best_rendition(files: list[dict]) -> dict | None:
    """Bản video vừa đủ nét cho khung 1080x1920 (cạnh ngắn ≥ 1080) nhưng không quá nặng (tránh 4K)."""
    files = [f for f in files if f.get("url") and f.get("width") and f.get("height")]
    if not files:
        return None
    ok = [f for f in files if min(f["width"], f["height"]) >= 1080 and max(f["width"], f["height"]) <= 2600]
    if ok:
        return min(ok, key=lambda f: f["width"] * f["height"])
    small = [f for f in files if max(f["width"], f["height"]) <= 2600]
    return max(small or files, key=lambda f: f["width"] * f["height"])


# ---- Pixabay ----
def _pb_video(hit: dict) -> dict | None:
    vids = hit.get("videos") or {}
    rend = _best_rendition([dict(v) for v in vids.values() if isinstance(v, dict)])
    if not rend:
        return None
    thumb = next((vids[k]["thumbnail"] for k in ("small", "tiny", "medium")
                  if isinstance(vids.get(k), dict) and vids[k].get("thumbnail")), None)
    if not thumb and hit.get("picture_id"):
        thumb = f"https://i.vimeocdn.com/video/{hit['picture_id']}_640x360.jpg"
    return {"provider": "pixabay", "id": hit["id"], "kind": "video", "url": rend["url"], "thumb": thumb,
            "w": rend["width"], "h": rend["height"], "duration": hit.get("duration", 0), "tags": hit.get("tags", ""),
            "page": hit.get("pageURL", "")}


def _pb_photo(hit: dict) -> dict:
    return {"provider": "pixabay", "id": hit["id"], "kind": "photo",
            "url": hit.get("fullHDURL") or hit.get("largeImageURL") or hit["webformatURL"],
            "thumb": hit.get("webformatURL") or hit.get("previewURL"), "w": hit.get("imageWidth", 0),
            "h": hit.get("imageHeight", 0), "duration": 0, "tags": hit.get("tags", ""), "page": hit.get("pageURL", "")}


def pixabay_search(query: str, kind: str, n: int = 20) -> list[dict]:
    params = {"key": _key("pixabay"), "q": query[:100], "per_page": max(3, min(n, 200)), "safesearch": "true"}
    if kind == "video":
        data = _get_json(f"{PIXABAY}/videos/", {**params, "video_type": "film"})
        return [c for c in map(_pb_video, data.get("hits", [])) if c]
    data = _get_json(f"{PIXABAY}/", {**params, "image_type": "photo", "orientation": "vertical"})
    return [_pb_photo(h) for h in data.get("hits", [])]


def _cached_hit(item_id: int, kind: str) -> dict | None:
    """Tìm mã ảnh/video trong các kết quả tìm kiếm Pixabay đã lưu đệm (≤ 24 giờ) — khỏi gọi API lần nữa."""
    if not CACHE.exists():
        return None
    for f in sorted(CACHE.glob("*.json"), key=lambda x: -x.stat().st_mtime):
        if time.time() - f.stat().st_mtime >= 86400:
            continue
        try:
            hits = json.loads(f.read_text("utf-8")).get("hits") or []
        except (OSError, ValueError, AttributeError):
            continue
        for h in hits:
            if h.get("id") == item_id and (("videos" in h) == (kind == "video")):
                return _pb_video(h) if kind == "video" else _pb_photo(h)
    return None


def pixabay_get(item_id: int, kind: str) -> dict | None:
    hit = _cached_hit(item_id, kind)
    if hit:
        return hit
    data = _get_json(f"{PIXABAY}/videos/" if kind == "video" else f"{PIXABAY}/", {"key": _key("pixabay"), "id": item_id})
    hits = data.get("hits") or []
    if not hits:
        return None
    return _pb_video(hits[0]) if kind == "video" else _pb_photo(hits[0])


# ---- Pexels ----
def _px_video(v: dict) -> dict | None:
    files = [{"url": f.get("link"), "width": f.get("width"), "height": f.get("height")}
             for f in v.get("video_files", []) if f.get("file_type") == "video/mp4"]
    rend = _best_rendition(files)
    if not rend:
        return None
    return {"provider": "pexels", "id": v["id"], "kind": "video", "url": rend["url"], "thumb": v.get("image"),
            "w": rend["width"], "h": rend["height"], "duration": v.get("duration", 0), "tags": "",
            "page": v.get("url", "")}


def _px_photo(p: dict) -> dict:
    return {"provider": "pexels", "id": p["id"], "kind": "photo",
            "url": p["src"]["original"] + "?auto=compress&cs=tinysrgb&fit=crop&w=1080&h=1920",
            "thumb": p["src"].get("medium"), "w": p.get("width", 0), "h": p.get("height", 0), "duration": 0,
            "tags": p.get("alt", ""), "page": p.get("url", "")}


def pexels_search(query: str, kind: str, n: int = 15) -> list[dict]:
    hdr = {"Authorization": _key("pexels")}
    if kind == "video":
        data = _get_json(f"{PEXELS}/videos/search",
                         {"query": query, "orientation": "portrait", "per_page": n, "size": "medium"}, hdr)
        return [c for c in map(_px_video, data.get("videos", [])) if c]
    data = _get_json(f"{PEXELS}/v1/search", {"query": query, "orientation": "portrait", "per_page": n}, hdr)
    return [_px_photo(p) for p in data.get("photos", [])]


def pexels_get(item_id: int, kind: str) -> dict | None:
    hdr = {"Authorization": _key("pexels")}
    if kind == "video":
        return _px_video(_get_json(f"{PEXELS}/videos/videos/{item_id}", {}, hdr))
    return _px_photo(_get_json(f"{PEXELS}/v1/photos/{item_id}", {}, hdr))


# ---- chung cho các kho ----
def search(query: str, kind: str, providers=PROVIDERS, n: int = 20) -> list[dict]:
    """Ứng viên từ các kho có key; khung dọc và video đủ dài (≥ 5 giây) xếp trước."""
    out = []
    for prov in providers:
        if not has_key(prov):
            continue
        try:
            out += pixabay_search(query, kind, n) if prov == "pixabay" else pexels_search(query, kind, min(n, 80))
        except requests.RequestException as e:
            print(f"  ⚠ {prov}: lỗi khi tìm '{query}': {e}")

    def rank(c):
        return (0 if c["h"] > c["w"] else 1, 0 if (c["kind"] == "photo" or c["duration"] >= 5) else 1)

    return sorted(out, key=rank)  # sắp xếp ổn định: giữ thứ tự liên quan của từng kho


def _stock_name(provider: str, kind: str, item_id) -> str:
    return f"{provider}_{kind[0]}{item_id}{'.mp4' if kind == 'video' else '.jpg'}"


def _reuse(name: str, folder: Path) -> Path | None:
    """File kho đã tải sẵn trong thư mục này hoặc ở dự án khác → chép sang, không tải lại."""
    out = folder / name
    if out.exists():
        return out
    for other in (ROOT / "projects").glob(f"*/media/{name}"):
        if other.stat().st_size > 0:
            folder.mkdir(parents=True, exist_ok=True)
            shutil.copy2(other, out)
            return out
    return None


def fetch(cand: dict, folder: Path) -> dict:
    name = _stock_name(cand["provider"], cand["kind"], cand["id"])
    out = _reuse(name, folder)
    if not out:
        out = folder / name
        _download(cand["url"], out)
    return {"type": "video" if cand["kind"] == "video" else "image", "path": out}


def get(pick: str, kind: str) -> dict | None:
    """pick dạng 'pixabay:12345' hoặc 'pexels:678'."""
    prov, _, item = str(pick).partition(":")
    if prov not in PROVIDERS or not item.strip().isdigit():
        raise SystemExit(f"visual.pick không hợp lệ: {pick!r} (dạng pixabay:12345 hoặc pexels:678)")
    return pixabay_get(int(item), kind) if prov == "pixabay" else pexels_get(int(item), kind)


def contact_sheet(query: str, kind: str, out: Path, n: int = 12, providers=PROVIDERS) -> list[dict]:
    """Ảnh ghép các ứng viên kèm mã (ghi vào visual.pick) — để Claude xem và chọn cảnh hợp."""
    from io import BytesIO

    from PIL import Image, ImageDraw, ImageFont

    cands = [c for c in search(query, kind, providers) if c.get("thumb")][:n]
    cols, tw, th = 4, 300, 400
    rows = max(1, (len(cands) + cols - 1) // cols)
    sheet = Image.new("RGB", (cols * tw, rows * (th + 50)), (20, 20, 20))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("arial.ttf", 20)
    except OSError:
        font = ImageFont.load_default()
    for i, c in enumerate(cands):
        x, y = (i % cols) * tw, (i // cols) * (th + 50)
        try:
            for attempt in range(3):  # máy chủ ảnh hay nghẽn khi tải liên tục → thử lại
                r = requests.get(c["thumb"], headers=UA, timeout=30)
                if r.ok:
                    break
                time.sleep(1.5 * (attempt + 1))
            im = Image.open(BytesIO(r.content)).convert("RGB")
            sc = max(tw / im.width, th / im.height)
            im = im.resize((int(im.width * sc) + 1, int(im.height * sc) + 1))
            left, top = (im.width - tw) // 2, (im.height - th) // 2
            sheet.paste(im.crop((left, top, left + tw, top + th)), (x, y))
        except Exception:  # noqa: BLE001 — ảnh xem trước lỗi thì để ô trống
            pass
        orient = "doc" if c["h"] > c["w"] else "ngang"
        dur = f" {c['duration']:.0f}s" if c["kind"] == "video" else ""
        draw.text((x + 6, y + th + 4), f"{c['provider']}:{c['id']}", fill=(255, 220, 90), font=font)
        draw.text((x + 6, y + th + 26), f"{orient} {c['w']}x{c['h']}{dur}", fill=(200, 200, 200), font=font)
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out, quality=88)
    return cands


BLOCK_FILE = ROOT / "assets" / "stock-chan.txt"


def blocked() -> set:
    """Mã ảnh/clip kho không bao giờ tự chọn (lạc đề, lặp lại…): assets/stock-chan.txt, mỗi dòng 'pixabay:12345 # lý do'."""
    if not BLOCK_FILE.exists():
        return set()
    out = set()
    for line in BLOCK_FILE.read_text(encoding="utf-8").splitlines():
        key = line.split("#", 1)[0].strip()
        if key:
            out.add(key)
    return out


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
    if src in ("pexels", "pixabay", "stock"):
        kind = "video" if (scene.get("layout") == "video" or v.get("kind") == "video") else "photo"
        provs = PROVIDERS if src == "stock" else (src,)
        if src != "stock":
            _key(src)  # báo rõ nếu thiếu key
        if v.get("pick"):
            prov, _, item = str(v["pick"]).partition(":")
            if prov in PROVIDERS and item.strip().isdigit():
                have = _reuse(_stock_name(prov, kind, int(item)), media_dir)
                if have:
                    used.add(f"{prov}:{int(item)}")
                    log(f"  Cảnh {idx + 1}: {prov}:{int(item)} ({kind}, có sẵn)")
                    return {"type": "video" if kind == "video" else "image", "path": have}
            try:
                cand = get(v["pick"], kind)
                if cand:
                    m = fetch(cand, media_dir)
                    used.add(f"{cand['provider']}:{cand['id']}")
                    log(f"  Cảnh {idx + 1}: {cand['provider']}:{cand['id']} ({kind})")
                    return m
            except requests.RequestException as e:
                log(f"  ⚠ Cảnh {idx + 1}: lỗi khi lấy {v['pick']}: {e}")
            log(f"  Cảnh {idx + 1}: không lấy được {v['pick']} → tìm theo từ khóa")
        for k in ((kind, "photo") if kind == "video" else ("photo",)):
            for cand in search(prompt, k, provs):
                key = f"{cand['provider']}:{cand['id']}"
                if key in used:
                    continue
                used.add(key)
                try:
                    m = fetch(cand, media_dir)
                except requests.RequestException as e:
                    log(f"  ⚠ Cảnh {idx + 1}: tải {key} lỗi ({e}) → thử cảnh khác")
                    continue
                log(f"  Cảnh {idx + 1}: {key} ({k}) cho '{prompt}'")
                return m
        log(f"  Cảnh {idx + 1}: kho ảnh không có kết quả cho '{prompt}' → tạo ảnh AI thay thế")
        src = "ai"
    if src == "ai":
        full = f"{prompt}, {style}" if style else prompt
        seed = int(v.get("seed", idx * 7 + 11))
        out = imggen.out_path(media_dir, full, seed, imggen.WIDTH, imggen.HEIGHT)
        imggen.generate(full, out, seed=seed, log=log)
        return {"type": "image", "path": out}
    raise SystemExit(f"Cảnh {idx + 1}: visual.source không hợp lệ: {src} (dùng ai | stock | pixabay | pexels | file | none)")
