"""Nhận dạng lời thoại video gốc bằng faster-whisper (CPU, mô hình ở models/whisper) + đo cao độ giọng từng câu."""
import os
import re
import subprocess

import numpy as np

from .paths import MODELS

MODEL = "large-v3-turbo"
MODEL_DIR = MODELS / "whisper"
SR = 16000

# Câu "ảo giác" quen thuộc của Whisper khi gặp nhạc / không có lời
_HALLUCINATION = re.compile(
    r"(字幕|订阅|訂閱|点赞|點贊|点点栏目|打赏|明镜|Amara\.org|索兰娅|中文字幕|"
    r"subtitles by|thanks for watching|thank you for watching|please subscribe|ghiền mì gõ)",
    re.IGNORECASE,
)
PROMPTS = {
    "zh": "以下是普通话的句子，使用简体中文和标点符号。",
    "vi": "Sau đây là lời thoại tiếng Việt có dấu câu.",
}
_PUNCT = re.compile(r"[，。！？、；：,.!?;:…~]$")
MAX_SEG = 6.0   # câu dài hơn (giây) thì chia nhỏ theo dấu câu / chỗ ngắt hơi
MIN_PIECE = 1.6


def decode(path, sr: int = SR) -> np.ndarray:
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"],
                       capture_output=True)
    if r.returncode != 0:
        raise SystemExit(f"Không đọc được âm thanh: {r.stderr.decode('utf-8', 'replace')[-300:]}")
    return np.frombuffer(r.stdout, dtype=np.int16).astype(np.float32) / 32768.0


def _split(words: list, seg_start: float, seg_end: float) -> list[tuple[float, float, str]]:
    """Chia một câu dài thành các câu ngắn tại dấu câu hoặc chỗ ngừng > 0,35s (mốc thời gian theo từng từ)."""
    if not words or seg_end - seg_start <= MAX_SEG:
        return [(seg_start, seg_end, "".join(w.word for w in words).strip())] if words else []
    pieces, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        dur = w.end - cur[0].start
        gap = (nxt.start - w.end) if nxt else 0
        cand = _PUNCT.search(w.word.strip()) or gap > 0.35
        if nxt and ((cand and dur >= MIN_PIECE) or dur >= MAX_SEG + 1.5):
            pieces.append(cur)
            cur = []
    if cur:
        if pieces and cur[-1].end - cur[0].start < MIN_PIECE * 0.6:
            pieces[-1] += cur
        else:
            pieces.append(cur)
    return [(p[0].start, p[-1].end, "".join(w.word for w in p).strip()) for p in pieces]


_MODEL = None


def model(log=print):
    """Whisper dùng chung (nạp một lần mỗi lần chạy)."""
    global _MODEL
    if _MODEL is None:
        from faster_whisper import WhisperModel

        MODEL_DIR.mkdir(parents=True, exist_ok=True)
        cached = any(MODEL_DIR.glob("models--*large-v3-turbo*/snapshots/*/model.bin"))
        log("Đang nạp mô hình nhận dạng giọng nói…" if cached else
            "Đang tải mô hình nhận dạng giọng nói (~1,6 GB, chỉ tải lần đầu)…")
        threads = max(4, (os.cpu_count() or 8) // 2)
        _MODEL = WhisperModel(MODEL, device="cpu", compute_type="int8", cpu_threads=threads,
                              download_root=str(MODEL_DIR), local_files_only=cached)
    return _MODEL


def _norm(w: str) -> str:
    return re.sub(r"[^\w]", "", w.lower())


def align_words(audio: np.ndarray, text: str, log=print) -> list:
    """Mốc thời gian từng chữ của `text` trong `audio` (mono 16 kHz) — cho giọng đọc không tự trả mốc chữ.
    Whisper nghe lại (gợi ý bằng chính câu đó) rồi khớp chữ; chữ không khớp được thì nội suy."""
    toks = text.split()
    if not toks:
        return []
    nz = np.flatnonzero(np.abs(audio) > 0.01)
    v0, v1 = (nz[0] / SR, nz[-1] / SR) if len(nz) else (0.0, len(audio) / SR)
    times = [None] * len(toks)
    try:
        segs, _ = model(log).transcribe(audio, language="vi", beam_size=1, word_timestamps=True,
                                        condition_on_previous_text=False, initial_prompt=text)
        heard = [w for s in segs for w in (s.words or []) if _norm(w.word)]
        import difflib

        sm = difflib.SequenceMatcher(a=[_norm(t) for t in toks], b=[_norm(w.word) for w in heard], autojunk=False)
        for blk in sm.get_matching_blocks():
            for k in range(blk.size):
                w = heard[blk.b + k]
                times[blk.a + k] = (float(w.start), float(w.end))
    except Exception as e:  # không nhận dạng được → chia đều theo độ dài chữ
        log(f"  (căn chữ bằng Whisper lỗi: {e} — chia đều)")
    # nội suy chữ chưa có mốc giữa hai chữ đã có (theo số ký tự)
    i = 0
    while i < len(toks):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(toks) and times[j] is None:
            j += 1
        a = times[i - 1][1] if i > 0 else v0
        b = times[j][0] if j < len(toks) else v1
        b = max(b, a + 0.08 * (j - i))
        lens = [max(1, len(toks[k])) for k in range(i, j)]
        tot, t = sum(lens), a
        for k, n in zip(range(i, j), lens):
            d = (b - a) * n / tot
            times[k] = (t, t + d)
            t += d
        i = j
    return [[round(a, 3), round(max(b, a + 0.05), 3), w] for (a, b), w in zip(times, toks)]


def transcribe(src, lang: str | None = None, log=print) -> dict:
    model_ = model(log)
    audio = decode(src)
    total = len(audio) / SR or 1.0
    segments, info = model_.transcribe(audio, language=lang, beam_size=5, vad_filter=True, word_timestamps=True,
                                      vad_parameters={"min_silence_duration_ms": 400},
                                      condition_on_previous_text=False, initial_prompt=PROMPTS.get(lang or ""))
    log(f"Ngôn ngữ: {info.language} (độ tin cậy {info.language_probability:.0%}), {total:.0f}s âm thanh")
    out, last = [], -1
    for seg in segments:
        pct = int(100 * seg.end / total) // 20 * 20
        if pct > last:
            log(f"  nhận dạng {pct}%")
            last = pct
        text = (seg.text or "").strip()
        if not text:
            continue
        if _HALLUCINATION.search(text) or (seg.no_speech_prob > 0.7 and seg.avg_logprob < -0.8):
            log(f"  bỏ câu nghi là nhiễu: {text[:60]}")
            continue
        for a, b, t in _split(list(seg.words or []), seg.start, seg.end) or [(seg.start, seg.end, text)]:
            if t:
                out.append({"id": len(out), "start": round(a, 2), "end": round(b, 2), "src": t})
    return {"language": info.language, "segments": out}


# ---------------------------------------------------------------- cao độ giọng (đoán nam / nữ / trẻ em)
def guess(f0: float | None) -> str:
    if not f0:
        return "?"
    if f0 < 165:
        return "nam"
    if f0 < 190:
        return "nam?/nữ?"
    if f0 < 300:
        return "nữ"
    return "trẻ em/nữ cao"


def pitch_segments(src, instrumental, segs: list[dict]) -> None:
    """Ghi vào mỗi câu: f0 (Hz, trung vị, đo bằng pYIN trên giọng gốc đã tách khỏi nhạc nền) và giong (đoán)."""
    import librosa

    mix = decode(src)
    if instrumental is not None:
        inst = decode(instrumental)
        m = min(len(mix), len(inst))
        voc = mix[:m] - inst[:m]
    else:
        voc = mix
    for s in segs:
        x = voc[int(s["start"] * SR): int(s["end"] * SR)]
        f0 = None
        if len(x) > SR * 0.3:
            f, voiced, _ = librosa.pyin(x, fmin=70, fmax=480, sr=SR, frame_length=1024, hop_length=320)
            f = f[voiced & ~np.isnan(f)]
            if len(f) >= 5:
                f0 = round(float(np.median(f)))
        s["f0"], s["giong"] = f0, guess(f0)
