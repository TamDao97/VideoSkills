"""Khớp lời đọc với mốc thời gian từng từ của Edge TTS, rồi chia thành các cụm phụ đề ngắn."""
import re


def _norm(word: str) -> str:
    return "".join(c for c in word.lower() if c.isalnum())


def word_times(words: list[str], a: float, b: float, bounds: list | None) -> list[float]:
    """Thời điểm bắt đầu từng từ của câu (giây, tuyệt đối). bounds = [[t0, t1, chữ], ...] đã cộng offset;
    từ không khớp thì chia đều theo độ dài chữ giữa các mốc đã biết."""
    n = len(words)
    known: list = [None] * n
    if bounds:
        j = 0
        for i, w in enumerate(words):
            nw = _norm(w)
            if not nw:
                continue
            for k in range(j, min(j + 5, len(bounds))):
                if _norm(str(bounds[k][2])) == nw:
                    known[i] = max(a, min(b, float(bounds[k][0])))
                    j = k + 1
                    break
    known[0] = a if known[0] is None else known[0]
    weights = [len(_norm(w)) + 2 for w in words]
    anchors = [(i, known[i]) for i in range(n) if known[i] is not None] + [(n, b)]
    out = [a] * n
    for (i0, t0), (i1, t1) in zip(anchors, anchors[1:]):
        t1 = max(t1, t0)
        tot = sum(weights[i0:i1]) or 1
        acc = 0
        for i in range(i0, i1):
            out[i] = t0 + (t1 - t0) * acc / tot
            acc += weights[i]
    for i in range(1, n):
        out[i] = max(out[i], out[i - 1])
    return out


def chunk(words: list[str], max_chars: int, max_words: int, breaks: set | None = None) -> list[list[int]]:
    """Chia thành các cụm (chỉ số từ). breaks = vị trí người viết đánh dấu " / " → luôn ngắt ở đó (và nới giới hạn);
    không có thì ưu tiên ngắt sau dấu câu; không để cụm cuối quá lẻ loi."""
    if breaks:
        max_chars, max_words = int(max_chars * 1.4), max_words + 2
    out, cur, cur_len = [], [], 0
    for i, w in enumerate(words):
        if breaks and i in breaks and cur:
            out.append(cur)
            cur, cur_len = [], 0
        add = len(w) + (1 if cur else 0)
        if cur and (cur_len + add > max_chars or len(cur) >= max_words):
            out.append(cur)
            cur, cur_len, add = [], 0, len(w)
        cur.append(i)
        cur_len += add
        if not breaks and re.search(r"[,.!?;:…]$", w) and cur_len >= max_chars * 0.45:
            out.append(cur)
            cur, cur_len = [], 0
    if cur:
        out.append(cur)
    if len(out) > 1 and len(out[-1]) == 1 and len(out[-2]) < max_words + 1:
        last = out.pop()
        out[-1] += last
    return out


def build(text: str, a: float, b: float, bounds: list | None, style: str) -> list[dict]:
    """Trả về các cụm phụ đề [{start, end, words: [{text, start, end}]}] cho một câu đọc từ a → b."""
    ws, breaks = [], set()
    for tok in text.split():
        if tok == "/":
            if ws:
                breaks.add(len(ws))
            continue
        ws.append(tok)
    if not ws:
        return []
    starts = word_times(ws, a, b, bounds)
    max_chars, max_words = {"pop": (16, 3), "kinetic": (22, 4), "bubble": (30, 7), "sub": (40, 10)}.get(style, (26, 6))
    groups = chunk(ws, max_chars, max_words, breaks)
    out = []
    for gi, g in enumerate(groups):
        g_end = starts[groups[gi + 1][0]] if gi + 1 < len(groups) else b
        items = []
        for k, idx in enumerate(g):
            w_end = starts[g[k + 1]] if k + 1 < len(g) else g_end
            items.append({"text": ws[idx], "start": round(starts[idx], 3), "end": round(w_end, 3)})
        out.append({"start": round(starts[g[0]], 3), "end": round(g_end, 3), "words": items})
    return out


def point_times(points: list[str], chunks: list[dict], voice: list | None) -> list[float]:
    """Thời điểm hiện từng ý (layout points): lúc lời đọc nhắc tới 2 từ đầu của ý đó; không khớp thì chia đều."""
    words = [w for c in chunks for w in c["words"]]
    norm = [_norm(w["text"]) for w in words]
    v0, v1 = (voice or [0.0, 0.0])[:2]
    n = len(points)
    out, j = [], 0
    for i, pt in enumerate(points):
        key = [_norm(x) for x in pt.split() if _norm(x)][:2]
        hit = None
        for k in range(j, len(norm)):
            if key and norm[k] == key[0] and (len(key) < 2 or (k + 1 < len(norm) and norm[k + 1] == key[1])):
                hit = k
                break
        if hit is not None:
            out.append(words[hit]["start"])
            j = hit + 1
        else:
            out.append(v0 + (v1 - v0) * 0.85 * i / max(1, n))
    for i in range(1, n):  # luôn tăng dần
        out[i] = max(out[i], out[i - 1] + 0.3)
    return [round(t, 3) for t in out]
