"""Hiệu ứng âm thanh hoạt hình tự tổng hợp bằng numpy (không cần file, không lo bản quyền):
pop, boing, whoosh, poof, ding, sparkle, splash, slide-down, slide-up, tada, thud, bonk, cash, sting."""
import wave
from pathlib import Path

import numpy as np

SR = 24000
NAMES = ("pop", "boing", "whoosh", "poof", "ding", "sparkle", "splash", "slide-down", "slide-up", "tada", "thud", "bonk",
         "cash", "sting")


def _t(sec: float) -> np.ndarray:
    return np.arange(int(sec * SR)) / SR


def _sweep(f0: float, f1: float, sec: float, curve: float = 1.0) -> np.ndarray:
    t = _t(sec)
    f = f0 + (f1 - f0) * (t / sec) ** curve
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def _env(n: int, attack: float, decay: float) -> np.ndarray:
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-t / max(decay, 1e-4))


def _lowpass(x: np.ndarray, cutoff) -> np.ndarray:
    """Lọc thông thấp 1 cực; cutoff có thể là mảng (quét tần số)."""
    c = np.broadcast_to(np.asarray(cutoff, dtype=np.float64), x.shape)
    a = 1 - np.exp(-2 * np.pi * c / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def _noise(sec: float, seed: int = 1) -> np.ndarray:
    return np.random.default_rng(seed).uniform(-1, 1, int(sec * SR))


def _tone(freqs, sec: float, decay: float, attack: float = 0.004) -> np.ndarray:
    t = _t(sec)
    x = sum(np.sin(2 * np.pi * f * t) * (0.6 ** i) for i, f in enumerate(freqs))
    return x * _env(len(t), attack, decay)


def make(name: str) -> np.ndarray:
    if name == "pop":
        x = _sweep(380, 980, 0.09, 0.6) * _env(int(0.09 * SR), 0.003, 0.035)
    elif name == "boing":
        t = _t(0.5)
        f = 150 + 300 * (t / 0.5) ** 0.5
        f = f * (1 + 0.16 * np.sin(2 * np.pi * 28 * t))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(len(t), 0.005, 0.18)
    elif name == "whoosh":
        n = _noise(0.42, 3)
        t = _t(0.42)
        x = _lowpass(n, 300 + 2600 * np.sin(np.pi * t / 0.42)) * np.sin(np.pi * t / 0.42) ** 2
    elif name == "poof":
        n = _noise(0.55, 5)
        x = _lowpass(n, 900) * _env(len(n), 0.01, 0.16)
        x = x / (np.abs(x).max() + 1e-9) + 0.25 * _tone([2093, 3136], 0.55, 0.15)
    elif name == "ding":
        x = _tone([1320, 1980, 2640], 0.9, 0.28)
    elif name == "sparkle":
        x = np.zeros(int(0.6 * SR))
        for i, f in enumerate((1568, 2093, 2637, 3136)):
            s = _tone([f, f * 2], 0.35, 0.08)
            a = int(i * 0.07 * SR)
            x[a:a + len(s)] += s[: len(x) - a]
    elif name == "splash":
        n = _noise(0.8, 7)
        x = _lowpass(n, np.linspace(4000, 500, len(n))) * _env(len(n), 0.004, 0.22)
        for i in range(5):
            b = _sweep(300 + 120 * i, 700 + 150 * i, 0.06) * _env(int(0.06 * SR), 0.002, 0.02)
            a = int((0.15 + 0.09 * i) * SR)
            x[a:a + len(b)] += 0.3 * b
    elif name == "slide-down":
        x = _sweep(1400, 320, 0.7, 0.8) * _env(int(0.7 * SR), 0.02, 0.5)
    elif name == "slide-up":
        x = _sweep(320, 1300, 0.5, 1.3) * _env(int(0.5 * SR), 0.02, 0.4)
    elif name == "tada":
        x = np.zeros(int(1.1 * SR))
        for i, f in enumerate((523.25, 659.25, 783.99, 1046.5)):
            s = _tone([f, f * 2, f * 3], 1.1 - i * 0.09, 0.35 if i == 3 else 0.12)
            a = int(i * 0.09 * SR)
            x[a:a + len(s)] += s[: len(x) - a]
    elif name == "thud":
        x = _sweep(110, 45, 0.3, 0.5) * _env(int(0.3 * SR), 0.002, 0.09)
        x[: int(0.01 * SR)] += 0.4 * _noise(0.01, 9)
    elif name == "bonk":
        x = _tone([820, 1230], 0.2, 0.045, 0.001)
    elif name == "cash":
        x = np.zeros(int(0.5 * SR))
        for i, f in enumerate((2093, 2637)):
            s = _tone([f, f * 1.5], 0.4, 0.09)
            a = int(i * 0.08 * SR)
            x[a:a + len(s)] += s[: len(x) - a]
    elif name == "sting":
        x = np.zeros(int(0.45 * SR))
        for i, f in enumerate((880, 1318.5)):
            s = _tone([f, f * 2], 0.35, 0.1)
            a = int(i * 0.09 * SR)
            x[a:a + len(s)] += s[: len(x) - a]
    else:
        return np.zeros(1, dtype=np.float32)
    x = np.asarray(x, dtype=np.float64)
    rms = np.sqrt(np.mean(x ** 2)) + 1e-9
    return (x / rms).astype(np.float32)  # chuẩn hóa độ to (RMS = 1) để chỉnh mức theo giọng đọc


def mix(wav_path: Path, events: list[tuple[float, str, float]], level: float = 0.5) -> int:
    """Trộn hiệu ứng vào file giọng đọc. events = [(giây, tên, hệ số)]. Độ to theo giọng đọc (level × RMS giọng)."""
    if not events:
        return 0
    with wave.open(str(wav_path), "rb") as w:
        sr, n = w.getframerate(), w.getnframes()
        buf = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32767
    if sr != SR:
        raise ValueError(f"voice.wav phải {SR} Hz")
    voiced = buf[np.abs(buf) > 0.02]
    ref = float(np.sqrt(np.mean(voiced ** 2))) if len(voiced) else 0.1
    cache: dict[str, np.ndarray] = {}
    used, last = 0, {}
    for at, name, gain in sorted(events):
        if name not in NAMES or at < 0:
            continue
        if at - last.get(name, -9) < 0.15:  # không chồng cùng một tiếng quá dày
            continue
        last[name] = at
        x = cache.setdefault(name, make(name))
        a = int(at * SR)
        if a >= len(buf):
            continue
        seg = x[: len(buf) - a] * (ref * level * gain)
        buf[a:a + len(seg)] += seg
        used += 1
    peak = float(np.abs(buf).max())
    if peak > 0.98:
        buf *= 0.98 / peak
    pcm = (np.clip(buf, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(wav_path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    return used
