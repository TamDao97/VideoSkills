"""Tách giọng nói gốc khỏi nhạc nền / tiếng động bằng mô hình MDX-Net (UVR) chạy trên máy qua ONNX Runtime.

Kết quả là track "nhạc nền + tiếng động" không còn giọng nói, dùng làm nền khi lồng tiếng Việt.
"""
import subprocess
import time
import wave
from pathlib import Path

import numpy as np
import requests

from .paths import MODELS

MODEL_NAME = "UVR-MDX-NET-Inst_HQ_3.onnx"
MODEL_URL = "https://github.com/TRvlvr/model_repo/releases/download/all_public_uvr_models/" + MODEL_NAME
MODEL_PATH = MODELS / "uvr" / MODEL_NAME
SR = 44100
N_FFT, HOP, DIM_F, DIM_T = 6144, 1024, 3072, 256
_WINDOW = (0.5 - 0.5 * np.cos(2 * np.pi * np.arange(N_FFT) / N_FFT)).astype(np.float32)


def _ensure_model(log):
    if MODEL_PATH.exists() and MODEL_PATH.stat().st_size > 50_000_000:
        return
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    log("Đang tải mô hình tách giọng (~65 MB, chỉ tải một lần)…")
    tmp = MODEL_PATH.with_suffix(".part")
    with requests.get(MODEL_URL, stream=True, timeout=30) as r:
        r.raise_for_status()
        with open(tmp, "wb") as f:
            for chunk in r.iter_content(1 << 20):
                f.write(chunk)
    tmp.replace(MODEL_PATH)


def _stft(x: np.ndarray) -> np.ndarray:
    """[kênh, mẫu] → [kênh, bin, khung] (giống torch.stft center=True, cửa sổ hann)."""
    pad = N_FFT // 2
    xp = np.pad(x, ((0, 0), (pad, pad)), mode="reflect")
    n_frames = 1 + (xp.shape[1] - N_FFT) // HOP
    idx = np.arange(N_FFT)[None, :] + HOP * np.arange(n_frames)[:, None]
    return np.fft.rfft(xp[:, idx] * _WINDOW, axis=-1).transpose(0, 2, 1)


def _istft(spec: np.ndarray, length: int) -> np.ndarray:
    frames = np.fft.irfft(spec.transpose(0, 2, 1), n=N_FFT, axis=-1) * _WINDOW
    n_frames = frames.shape[1]
    total = N_FFT + HOP * (n_frames - 1)
    out = np.zeros((spec.shape[0], total), dtype=np.float32)
    norm = np.zeros(total, dtype=np.float32)
    w2 = _WINDOW ** 2
    for i in range(n_frames):
        a = i * HOP
        out[:, a:a + N_FFT] += frames[:, i]
        norm[a:a + N_FFT] += w2
    pad = N_FFT // 2
    return out[:, pad:pad + length] / np.maximum(norm[pad:pad + length], 1e-8)


def _run_chunk(sess, wav: np.ndarray) -> np.ndarray:
    spec = _stft(wav)[:, :DIM_F]
    x = np.stack([spec[0].real, spec[0].imag, spec[1].real, spec[1].imag])[None].astype(np.float32)
    y = sess.run(None, {"input": x})[0][0]
    full = np.zeros((2, N_FFT // 2 + 1, DIM_T), dtype=np.complex64)
    full[0, :DIM_F] = y[0] + 1j * y[1]
    full[1, :DIM_F] = y[2] + 1j * y[3]
    return _istft(full, wav.shape[1])


def _decode_stereo(path) -> np.ndarray:
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                       capture_output=True)
    if r.returncode != 0:
        raise RuntimeError(f"Không đọc được âm thanh: {r.stderr.decode('utf-8', 'replace')[-300:]}")
    return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).T.copy()


def run(src: Path, out: Path, log=print) -> Path:
    """Ghi WAV stereo 44,1 kHz chỉ còn nhạc nền + tiếng động (bỏ giọng nói) của src."""
    import onnxruntime as ort

    _ensure_model(log)
    opts = ort.SessionOptions()
    opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    sess = ort.InferenceSession(str(MODEL_PATH), opts, providers=["CPUExecutionProvider"])
    mix = _decode_stereo(src)
    n = mix.shape[1]
    if n == 0:
        raise RuntimeError("video không có âm thanh")
    peak = float(np.abs(mix).max()) or 1.0
    mix = mix / peak
    chunk = HOP * (DIM_T - 1)
    trim = N_FFT // 2
    gen = chunk - 2 * trim
    pad = (gen - n % gen) % gen
    mixp = np.concatenate([np.zeros((2, trim), np.float32), mix, np.zeros((2, pad + trim), np.float32)], axis=1)
    result = np.zeros((2, n + pad), dtype=np.float32)
    steps = list(range(0, n + pad, gen))
    log(f"Đang tách giọng gốc khỏi nhạc nền ({n / SR:.0f}s âm thanh)…")
    t0, last = time.time(), -1
    for k, i in enumerate(steps):
        part = _run_chunk(sess, mixp[:, i:i + chunk])
        result[:, i:i + gen] = part[:, trim:trim + gen]
        pct = int(100 * (k + 1) / len(steps)) // 20 * 20
        if pct > last:
            log(f"  tách giọng {pct}%")
            last = pct
    inst = np.clip(result[:, :n] * peak, -1.0, 1.0)
    log(f"Tách giọng xong ({time.time() - t0:.0f}s)")
    pcm = (inst.T * 32767).astype(np.int16)
    tmp = out.with_suffix(".tmp.wav")
    with wave.open(str(tmp), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    tmp.replace(out)
    return out
