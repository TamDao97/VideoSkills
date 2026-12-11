"""Giọng đọc tiếng Việt bằng Edge TTS (miễn phí) + mốc thời gian từng từ để làm phụ đề chạy theo giọng."""
import asyncio
import hashlib
import json
import random
import re
import subprocess
import wave
from pathlib import Path

import numpy as np

VOICES = {
    "vi-VN-HoaiMyNeural": "Hoài My (nữ)",
    "vi-VN-NamMinhNeural": "Nam Minh (nam)",
}
SR = 24000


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


def synth_many(items: list[tuple], voice: str, rate: int, log=print):
    """items = [(câu, file mp3)] hoặc [(câu, file mp3, giọng, tốc độ, cao độ Hz)] khi mỗi câu một giọng
    (lồng tiếng nhân vật); file đã có (cùng nội dung + giọng) thì bỏ qua."""
    todo = []
    for it in items:
        t, p = it[0], it[1]
        v, r, pi = (it[2], it[3], it[4]) if len(it) >= 5 else (voice, rate, 0)
        if not p.exists():
            todo.append((t, p, v, int(r), int(pi)))
    if not todo:
        return

    async def run():
        sem = asyncio.Semaphore(3)

        async def one(t, p, v, r, pi):
            async with sem:
                await _synth_retry(t, v, r, p, pi)

        await asyncio.gather(*(one(*x) for x in todo))

    voices = sorted({x[2] for x in todo})
    desc = ", ".join(VOICES.get(v, v) for v in voices)
    log(f"Tạo giọng đọc {len(todo)} đoạn ({desc}, tốc độ {rate:+d}%)…" if len(todo) and all(x[3] == rate for x in todo)
        else f"Tạo giọng đọc {len(todo)} đoạn ({desc}, nhiều giọng nhân vật)…")
    asyncio.run(run())


def cache_path(folder: Path, text: str, voice: str, rate: int, pitch: int = 0) -> Path:
    key = f"{voice}|{rate}|{text}" if not pitch else f"{voice}|{rate}|{pitch}|{text}"
    h = hashlib.sha1(key.encode("utf-8")).hexdigest()[:12]
    return folder / f"{h}.mp3"


def load_words(mp3: Path) -> list:
    p = mp3.with_suffix(".json")
    return json.loads(p.read_text("utf-8")) if p.exists() else []


def decode(mp3: Path, tempo: float | None = None) -> np.ndarray:
    """Giải mã thành mảng float32 mono 24 kHz; tempo > 1 = đọc nhanh hơn (giữ cao độ)."""
    af = ["-af", f"atempo={tempo:.4f}"] if tempo and abs(tempo - 1.0) > 0.01 else []
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), *af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def write_wav(path: Path, buf: np.ndarray):
    pcm = (np.clip(buf, -1.0, 1.0) * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
