"""Kiểm tra thành phẩm: thông số kỹ thuật, độ to âm thanh, và ảnh ghép 8 khung hình để soát bằng mắt."""
import json
import re
import subprocess
from pathlib import Path


def probe(video: Path) -> dict:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(video)],
                       capture_output=True, text=True, encoding="utf-8")
    d = json.loads(r.stdout or "{}")
    v = next((s for s in d.get("streams", []) if s.get("codec_type") == "video"), {})
    a = next((s for s in d.get("streams", []) if s.get("codec_type") == "audio"), None)
    num, _, den = (v.get("avg_frame_rate") or "0/1").partition("/")
    return {
        "duration": round(float(d.get("format", {}).get("duration", 0)), 2),
        "width": v.get("width"), "height": v.get("height"),
        "fps": round(float(num) / float(den or 1), 2) if float(den or 1) else 0,
        "has_audio": a is not None,
        "size_mb": round(int(d.get("format", {}).get("size", 0)) / 1e6, 1),
    }


def loudness(video: Path) -> float | None:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(video), "-af", "ebur128=framelog=quiet",
                        "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace")
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    return float(m[-1]) if m else None


def contact_sheet(video: Path, out: Path, duration: float, n: int = 8):
    # n khung hình rải đều (bỏ 0.4s đầu), mỗi khung 270x480, xếp 4x2
    step = max(duration - 0.4, 0.5) / n
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "0.4", "-i", str(video), "-vf",
                    f"fps=1/{step:.3f},scale=270:480,tile=4x2:padding=6:color=0x222222", "-frames:v", "1",
                    "-update", "1", str(out)], check=True)


def check(video: Path, sheet: Path | None = None) -> dict:
    info = probe(video)
    issues = []
    if (info["width"], info["height"]) != (1080, 1920):
        issues.append(f"độ phân giải {info['width']}x{info['height']} (chuẩn short: 1080x1920)")
    if not info["has_audio"]:
        issues.append("video không có âm thanh")
    if info["duration"] < 5:
        issues.append(f"video quá ngắn ({info['duration']}s)")
    lufs = loudness(video) if info["has_audio"] else None
    info["lufs"] = lufs
    if lufs is not None and not -19.5 <= lufs <= -11:
        issues.append(f"độ to {lufs} LUFS (nên khoảng -16 ±3 cho TikTok/Facebook)")
    if sheet:
        contact_sheet(video, sheet, info["duration"])
        info["sheet"] = str(sheet)
    info["issues"] = issues
    return info


def normalize_loudness(src: Path, dst: Path, target: float = -15.0):
    """Chuẩn hóa độ to về `target` LUFS (2 lượt loudnorm, giữ nguyên hình — không mã hóa lại video)."""
    import shutil

    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-af",
                        f"loudnorm=I={target}:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S)
    if not m:
        if src != dst:
            shutil.copy2(src, dst)
        return
    d = json.loads(m.group(0))
    af = (f"loudnorm=I={target}:TP=-1.5:LRA=11:measured_I={d['input_i']}:measured_TP={d['input_tp']}:"
          f"measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}:linear=true")
    tmp = dst.with_name(dst.stem + ".norm.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy",
                    "-af", af, "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(tmp)],
                   check=True)
    tmp.replace(dst)
