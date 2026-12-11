"""Giọng đọc tiếng Việt + mốc thời gian từng từ để làm phụ đề chạy theo giọng.

Hai nguồn giọng:
- **VieNeu-TTS v3 Turbo** (mặc định): 25 giọng thật Bắc/Trung/Nam, chạy trên máy (CPU, ONNX), Apache-2.0 — được dùng
  cho video kiếm tiền. Mô hình ~580 MB ở models/hf. Mốc từng chữ lấy bằng Whisper nghe lại (asr.align_words).
- **Edge TTS** (tên giọng dạng vi-VN-...Neural): chỉ 2 giọng, cần mạng, hay bị ngắt; giữ để tương thích.
"""
import asyncio
import hashlib
import json
import os
import random
import re
import subprocess
import time
import wave
from pathlib import Path

import numpy as np

from .paths import MODELS, ROOT

CLONES = ROOT / "assets" / "voices"  # giọng nhân bản: <tên>.wav (3–8 giây, giọng mình có quyền dùng)

os.environ.setdefault("HF_HUB_CACHE", str(MODELS / "hf"))
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

EDGE_VOICES = {
    "vi-VN-HoaiMyNeural": "Hoài My (nữ, Edge)",
    "vi-VN-NamMinhNeural": "Nam Minh (nam, Edge)",
}
# tên giọng VieNeu → mô tả (giới · vùng · phong cách · cao độ trung bình · tốc độ đọc tự nhiên)
VIENEU_VOICES = {
    "Thiền Tâm Đức": "nam · Bắc · kể chuyện, trầm ấm, chậm (107 Hz, 3,5 tiếng/s)",
    "Thiện Minh": "nam · Bắc · kể chuyện, trầm (113 Hz, 4,9 tiếng/s)",
    "Thanh Bình": "nam · Bắc · kể chuyện, cao, trẻ (194 Hz, 5,0 tiếng/s)",
    "Phạm Tuyên": "nam · Bắc · tự nhiên, trầm (111 Hz, 4,7 tiếng/s)",
    "Xuân Vĩnh": "nam · Bắc · tự nhiên, trầm, nhanh (113 Hz, 5,4 tiếng/s)",
    "Hải Đăng": "nam · Bắc · tự nhiên (149 Hz, 5,1 tiếng/s)",
    "Quốc Tuấn": "nam · Bắc · tự nhiên, trẻ (155 Hz, 5,0 tiếng/s)",
    "Adam bựa": "nam · Bắc · tự nhiên, vui (158 Hz, 4,6 tiếng/s)",
    "Minh Đức": "nam · Bắc · tin tức, chậm (157 Hz, 3,4 tiếng/s)",
    "Quang Sơn": "nam · Trung · tự nhiên (132 Hz, 4,3 tiếng/s)",
    "Adam": "nam · Nam · tự nhiên, rất trầm (89 Hz, 5,2 tiếng/s)",
    "Đức Trí": "nam · Nam · đọc truyện, trầm, chậm (109 Hz, 3,3 tiếng/s)",
    "Thái Sơn": "nam · Nam · kể chuyện (128 Hz, 4,3 tiếng/s)",
    "Minh Triết": "nam · Nam · tin tức (146 Hz, 4,9 tiếng/s)",
    "Ngọc Linh": "nữ · Bắc · kể chuyện, ấm (199 Hz, 4,6 tiếng/s)",
    "Quỳnh Anh": "nữ · Bắc · đọc truyện (236 Hz, 4,4 tiếng/s)",
    "Ngọc Huyền": "nữ · Bắc · tự nhiên (211 Hz, 5,1 tiếng/s)",
    "Đoan Trang": "nữ · Bắc · tự nhiên (229 Hz, 4,1 tiếng/s)",
    "Trúc Ly": "nữ · Bắc · tự nhiên, trẻ, nhanh (253 Hz, 5,5 tiếng/s)",
    "Mai Anh": "nữ · Bắc · tin tức (204 Hz, 4,3 tiếng/s)",
    "Ngọc Trân": "nữ · Trung · tự nhiên (201 Hz, 4,4 tiếng/s)",
    "Mỹ Duyên": "nữ · Nam · đọc truyện, chậm (241 Hz, 3,7 tiếng/s)",
    "Thục Đoan": "nữ · Nam · kể chuyện (241 Hz, 4,5 tiếng/s)",
    "Kim Thanh": "nữ · Nam · đọc truyện, rất chậm (228 Hz, 3,2 tiếng/s)",
    "Thùy Dung": "nữ · Nam · tin tức, nhanh (230 Hz, 5,4 tiếng/s)",
}
VOICES = {**{k: f"{k} ({v.split(' · ')[0]}, {v.split(' · ')[1]})" for k, v in VIENEU_VOICES.items()}, **EDGE_VOICES}
DEFAULT_VOICE = "Thiện Minh"
SR = 24000


def syllables_per_sec(voice: str) -> float:
    """Tốc độ đọc tự nhiên (tiếng/giây, gồm chỗ ngắt) của giọng ở rate 0 — để ước lượng thời lượng kịch bản."""
    m = re.search(r"([\d,]+) tiếng/s", VIENEU_VOICES.get(voice, ""))
    return float(m.group(1).replace(",", ".")) * 0.92 if m else 3.25


def base_hz(voice: str) -> float:
    m = re.search(r"\((\d+) Hz", VIENEU_VOICES.get(voice, ""))
    return float(m.group(1)) if m else 150.0


def is_edge(voice: str) -> bool:
    return voice.startswith("vi-VN-") or voice.endswith("Neural")


def clone_file(voice: str) -> Path | None:
    for ext in (".wav", ".mp3", ".m4a"):
        p = CLONES / f"{voice}{ext}"
        if p.is_file():
            return p
    return None


def check_voice(voice: str) -> str:
    if voice in VIENEU_VOICES or is_edge(voice) or clone_file(voice):
        return voice
    near = [k for k in VIENEU_VOICES if k.lower() == voice.lower()]
    if near:
        return near[0]
    raise SystemExit(f"Không có giọng '{voice}'. Giọng có sẵn (vs voices): {', '.join(VIENEU_VOICES)}"
                     f" — hoặc giọng nhân bản: đặt file assets/voices/{voice}.wav")


def clean(text: str) -> str:
    text = re.sub(r"[\U0001F000-\U0001FFFF☀-➿]", "", text or "")  # bỏ emoji
    text = re.sub(r"[\[\]{}<>#*_~|]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


async def _synth(text: str, voice: str, rate: int, out: Path, pitch: int = 0):
    import edge_tts

    tmp = out.with_suffix(".tmp.mp3")
    comm = edge_tts.Communicate(text, voice, rate=f"{int(rate):+d}%", pitch=f"{int(pitch):+d}Hz", boundary="WordBoundary")
    words, got = [], False
    with open(tmp, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
                got = True
            elif chunk["type"] == "WordBoundary":
                t0 = chunk["offset"] / 1e7
                words.append([round(t0, 3), round(t0 + chunk["duration"] / 1e7, 3), chunk["text"]])
    if not got:
        tmp.unlink(missing_ok=True)
        raise RuntimeError("Edge TTS không trả về âm thanh")
    out.with_suffix(".json").write_text(json.dumps(words, ensure_ascii=False), "utf-8")
    tmp.replace(out)


async def _synth_retry(text, voice, rate, out, pitch=0, attempts=5):
    err = None
    for i in range(attempts):
        try:
            await asyncio.wait_for(_synth(text, voice, rate, out, pitch), timeout=40)
            return
        except Exception as e:  # dịch vụ hay ngắt kết nối → chờ lâu dần rồi thử lại
            err = e
            await asyncio.sleep(2.0 * (i + 1) + random.random())
    raise RuntimeError(f"Không tạo được giọng đọc sau {attempts} lần thử: {err}")


_VIENEU = None


def _vieneu(log=print, offline_ok: bool = True):
    global _VIENEU
    if _VIENEU is None:
        cached = any((MODELS / "hf").glob("models--pnnbao-ump--VieNeu-TTS-v3-Turbo/snapshots/*/*"))
        if cached and offline_ok:  # nhân bản giọng cần thêm bộ mã hóa (tải lần đầu) → khi đó vẫn cho lên mạng
            os.environ["HF_HUB_OFFLINE"] = "1"  # đã có mô hình → không hỏi mạng (nhanh hơn, chạy được khi mất mạng)
        log("Đang nạp mô hình giọng đọc VieNeu…" if cached else "Đang tải mô hình giọng đọc VieNeu (~580 MB, chỉ tải lần đầu)…")
        import logging

        for name in ("vieneu", "httpx", "huggingface_hub"):
            logging.getLogger(name).setLevel(logging.ERROR)
        from vieneu import Vieneu

        _VIENEU = Vieneu()
    return _VIENEU


def _synth_vieneu(todo: list, log=print):
    """todo = [(câu, file .wav, giọng, tốc độ %, cao độ Hz)] — cao độ ≠ 0 chỉ nên dùng cho nhân vật hoạt hình."""
    from . import asr

    tts = _vieneu(log, offline_ok=not any(x[2] not in VIENEU_VOICES for x in todo))
    for text, out, voice, rate, _pitch in todo:
        voice = check_voice(voice)
        audio = None
        for attempt in range(3):
            try:
                ref = clone_file(voice) if voice not in VIENEU_VOICES else None
                audio = np.asarray(tts.infer(text, ref_audio=str(ref)) if ref else tts.infer(text, voice=voice),
                                   dtype=np.float32).ravel()
                if len(audio) > 4800:
                    break
            except Exception as e:  # thử lại (lấy mẫu ngẫu nhiên nên lần sau thường được)
                log(f"  VieNeu lỗi ({e}) — thử lại")
        if audio is None or len(audio) <= 4800:
            raise RuntimeError(f"VieNeu không tạo được giọng cho câu: {text[:60]}")
        tmp = out.with_suffix(".tmp.wav")
        _write(tmp, audio, 48000)
        tempo = 1 + rate / 100
        filt = []
        if _pitch:  # đổi cao độ kiểu hoạt hình (trẻ con, con vật): kéo cả giọng lên/xuống, giữ tốc độ
            k = max(0.6, min(1.7, (base_hz(voice) + _pitch) / base_hz(voice)))
            filt += [f"asetrate={round(48000 * k)}", "aresample=48000"]
            tempo /= k
        if abs(tempo - 1) > 0.005:
            filt.append(f"atempo={tempo:.4f}")
        af = ["-af", ",".join(filt)] if filt else []
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), *af, "-ar", "48000", "-ac", "1", str(out)],
                       check=True)
        tmp.unlink(missing_ok=True)
        words = asr.align_words(asr.decode(out), text, log=log)
        out.with_suffix(".json").write_text(json.dumps(words, ensure_ascii=False), "utf-8")


def synth_many(items: list[tuple], voice: str, rate: int, log=print):
    """items = [(câu, file)] hoặc [(câu, file, giọng, tốc độ, cao độ Hz)] khi mỗi câu một giọng (lồng tiếng nhân vật);
    file đã có (cùng nội dung + giọng) thì bỏ qua. File lấy từ cache_path (đuôi .wav = VieNeu, .mp3 = Edge)."""
    todo = []
    for it in items:
        t, p = it[0], it[1]
        v, r, pi = (it[2], it[3], it[4]) if len(it) >= 5 else (voice, rate, 0)
        if not p.exists():
            todo.append((t, p, v, int(r), int(pi)))
    if not todo:
        return
    voices = sorted({x[2] for x in todo})
    desc = ", ".join(VOICES.get(v, v) for v in voices)
    log(f"Tạo giọng đọc {len(todo)} đoạn ({desc}, tốc độ {rate:+d}%)…" if all(x[3] == rate for x in todo)
        else f"Tạo giọng đọc {len(todo)} đoạn ({desc})…")
    neu = [x for x in todo if not is_edge(x[2])]
    edge = [x for x in todo if is_edge(x[2])]
    if neu:
        t0 = time.time()
        _synth_vieneu(neu, log)
        log(f"  VieNeu: {len(neu)} đoạn, {time.time() - t0:.0f}s")
    if edge:
        async def run():
            sem = asyncio.Semaphore(3)

            async def one(t, p, v, r, pi):
                async with sem:
                    await _synth_retry(t, v, r, p, pi)

            await asyncio.gather(*(one(*x) for x in edge))

        asyncio.run(run())


def cache_path(folder: Path, text: str, voice: str, rate: int, pitch: int = 0) -> Path:
    key = f"{voice}|{rate}|{text}" if not pitch else f"{voice}|{rate}|{pitch}|{text}"
    h = hashlib.sha1(key.encode("utf-8")).hexdigest()[:12]
    return folder / f"{h}.{'mp3' if is_edge(voice) else 'wav'}"


def load_words(mp3: Path) -> list:
    p = mp3.with_suffix(".json")
    return json.loads(p.read_text("utf-8")) if p.exists() else []


def decode(mp3: Path, tempo: float | None = None) -> np.ndarray:
    """Giải mã (mp3 hoặc wav) thành mảng float32 mono 24 kHz; tempo > 1 = đọc nhanh hơn (giữ cao độ)."""
    af = ["-af", f"atempo={tempo:.4f}"] if tempo and abs(tempo - 1.0) > 0.01 else []
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), *af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def _write(path: Path, buf: np.ndarray, sr: int):
    pcm = (np.clip(buf, -1.0, 1.0) * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def write_wav(path: Path, buf: np.ndarray):
    _write(path, buf, SR)
