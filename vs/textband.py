"""Tự tìm vị trí phụ đề in sẵn trên hình video gốc bằng OCR chạy trên máy (RapidOCR).

Lấy ~12 khung hình lúc có lời thoại, nhận dạng chữ, tìm dải ngang có chữ xuất hiện ở nhiều khung VÀ nội dung
thay đổi giữa các khung (phụ đề). Chữ đứng yên (tiêu đề, logo, tên kênh) giống nhau ở mọi khung nên bị loại.
"""
import logging
import subprocess

import numpy as np

GRAB_W = 720
BINS = 400


def _grab(src, t: float):
    out = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{max(0.0, t):.2f}", "-i", str(src), "-frames:v", "1",
                          "-vf", f"scale={GRAB_W}:-2", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"],
                         capture_output=True).stdout
    if not out or len(out) % (GRAB_W * 3):
        return None
    return np.frombuffer(out, np.uint8).reshape(len(out) // (GRAB_W * 3), GRAB_W, 3)


def _sample_times(duration: float, segments: list[dict], n: int = 12) -> list[float]:
    mids = [(float(s["start"]) + float(s["end"])) / 2 for s in segments if float(s["end"]) > float(s["start"])]
    if len(mids) >= 4:
        idx = np.linspace(0, len(mids) - 1, min(n, len(mids))).round().astype(int)
        times = [mids[i] for i in sorted(set(idx.tolist()))]
    else:
        times = mids + list(np.linspace(duration * 0.08, duration * 0.92, n - len(mids)))
    return sorted(t for t in times if 0 <= t < duration)


def find(src, duration: float, segments: list[dict], log=print) -> dict | None:
    """{"y", "h", "x", "w"} (tỉ lệ trên video gốc) của dải phụ đề gốc, hoặc None nếu không có."""
    from rapidocr import RapidOCR

    logging.getLogger("RapidOCR").setLevel(logging.ERROR)
    eng = RapidOCR(params={"Global.log_level": "error"})
    frames = []
    for t in _sample_times(duration, segments):
        img = _grab(src, t)
        if img is None:
            continue
        H = img.shape[0]
        r = eng(img)
        boxes = [] if r.boxes is None else np.asarray(r.boxes)
        items = []
        for b, txt, sc in zip(boxes, r.txts or [], r.scores or []):
            y0, y1 = float(b[:, 1].min()) / H, float(b[:, 1].max()) / H
            x0, x1 = float(b[:, 0].min()) / GRAB_W, float(b[:, 0].max()) / GRAB_W
            if sc < 0.6 or not txt.strip() or not (0.012 <= y1 - y0 <= 0.15) or (x1 - x0) < 0.04:
                continue
            items.append((y0, y1, txt.strip(), (x0 + x1) / 2, x0, x1))
        frames.append(items)
    n = len(frames)
    if n < 3:
        return None

    counts = np.zeros(BINS)
    for items in frames:
        mask = np.zeros(BINS, bool)
        for y0, y1, *_ in items:
            mask[int(y0 * BINS): int(np.ceil(y1 * BINS))] = True
        counts += mask
    hits = counts >= max(2, 0.3 * n)
    if not hits.any():
        return None

    heights = [y1 - y0 for items in frames for y0, y1, *_ in items]
    gap = int(1.5 * float(np.median(heights)) * BINS) if heights else 4
    runs, start, last = [], None, None
    for i in np.flatnonzero(hits):
        if start is None:
            start = last = i
        elif i - last <= gap:
            last = i
        else:
            runs.append((start, last))
            start = last = i
    runs.append((start, last))

    spoken = set("".join(str(s.get("src") or "") for s in segments).lower())
    spoken = {c for c in spoken if c.isalnum() and not c.isdigit()}
    best, best_score = None, 0.0
    for a, b in runs:
        lo, hi = a / BINS, (b + 1) / BINS
        inside = [[it for it in items if lo <= (it[0] + it[1]) / 2 <= hi] for items in frames]
        present = [it for it in inside if it]
        if len(present) < 2:
            continue
        flat = [it for fr in present for it in fr]
        if sum(0.25 <= it[3] <= 0.75 for it in flat) / len(flat) < 0.6:  # phụ đề nằm giữa theo chiều ngang
            continue
        texts = {" ".join(x[2] for x in sorted(it)) for it in present}
        variety = len(texts) / len(present)  # phụ đề đổi nội dung liên tục; tiêu đề / logo thì không
        if variety < 0.5:
            continue
        match = 1.0
        if spoken:
            chars = [{c for c in t.lower() if c.isalnum() and not c.isdigit()} for t in texts]
            match = float(np.mean([len(c & spoken) / len(c) if c else 0.0 for c in chars]))
        score = len(present) * variety * (0.3 + match)
        if score > best_score:
            best_score = score
            best = (float(np.percentile([it[0] for it in flat], 5)), float(np.percentile([it[1] for it in flat], 95)),
                    min(it[4] for it in flat), max(it[5] for it in flat), len(present), sorted(texts)[:3])
    if not best:
        return None
    y0, y1, x0, x1, found, sample = best
    pad = 0.4 * float(np.median(heights)) + 0.004
    y0, y1 = max(0.0, y0 - pad), min(1.0, y1 + pad)
    half = max(0.5 - x0, x1 - 0.5) + 0.05  # phụ đề căn giữa → dải mờ đối xứng, rộng hơn để che câu dài
    x0, x1 = max(0.0, 0.5 - half), min(1.0, 0.5 + half)
    log(f"Thấy phụ đề gốc ở {y0 * 100:.0f}–{y1 * 100:.0f}% chiều cao ({found}/{n} khung), vd: {' | '.join(sample)[:80]}")
    return {"y": round(y0, 4), "h": round(y1 - y0, 4), "x": round(x0, 4), "w": round(x1 - x0, 4)}
