---
name: video-reup
description: Reup video nước ngoài (Douyin, Bilibili, TikTok, YouTube, file trên máy) thành video tiếng Việt — lồng tiếng (một hoặc nhiều giọng nhân vật) hoặc vietsub giữ giọng gốc; Claude xem khung hình, dịch, viết hook/tiêu đề/caption theo kênh; giữ nhạc nền gốc, làm mờ phụ đề gốc, phụ đề Việt theo màu kênh, chia phần video dài, xuất 9:16. Dùng khi người dùng đưa link/file video nước ngoài, nói "reup", "dịch video này", "lồng tiếng / vietsub video…".
---

# Reup dịch + lồng tiếng / vietsub

Người dùng đang **xây kênh reup** — mỗi video phải chỉn chu như làm tay: dịch tự nhiên, đúng giọng nhân vật, khớp hình, không sót chữ gốc, không đọc vội.

Chạy hoàn toàn trong VideoSkills: yt-dlp → Whisper (CPU, chia câu theo mốc từng từ) → tách giọng gốc / nhạc nền (UVR) → đo cao độ giọng từng câu (pYIN) → **Claude xem khung hình + dịch + viết nội dung** → Edge TTS (cắt khoảng lặng, xếp đúng thời điểm câu gốc) → OCR tìm + làm mờ phụ đề gốc → Remotion vẽ phụ đề / hook / thẻ "xem tiếp" → FFmpeg ghép → `xuat-ban/`.

## Quy trình
### 1. Nhận video (chạy nền, ~1,5× thời lượng video)
`vs reup start <kênh> <link hoặc đường dẫn file> [...] [--lang zh]` → mỗi video một thư mục `projects/<ngày>_<kênh>_reup_<mã>/` có:
- `segments.json`: tiêu đề/mô tả gốc, tác giả, nền tảng, ngôn ngữ; mỗi câu `id, start, end, src, f0 (Hz), giong` (đoán nam / nữ / trẻ em từ cao độ giọng gốc).
- `khung.jpg`: 12–20 khung hình có nhãn thời gian.
- Báo **"VIDEO NÀY ĐÃ TỪNG LÀM"** nếu trùng nội dung với dự án cũ → hỏi người dùng có làm tiếp không.
- **Douyin**: link không tải được (Douyin chặn) → người dùng lưu video trong app/web rồi đưa **đường dẫn file**. Lỗi cần đăng nhập (Bilibili/YouTube) → `cookies_file:` trong `config.local.yaml`, hoặc tải về máy.

### 2. Hiểu video trước khi dịch
- **Mở `khung.jpg`** (Read): bối cảnh, thể loại, có mấy nhân vật, phụ đề gốc nằm đâu, **watermark/tên tác giả** (Douyin: `@id` / 抖音号 trên hình) → ghi vào `meta.credit`.
- Video nhiều nhân vật: xem cột `giong`/`f0` của từng câu + nội dung thoại (hỏi–đáp, xưng hô) để gán người nói. Chưa chắc → `vs reup khung <dự án> <id> <id> ...` xem khung hình đúng lúc các câu đó.
- Video dài (> 3 phút): đọc lời, đề xuất cách chia (mỗi phần 60–150s, trọn ý, kết phần ở chỗ gây tò mò) hoặc chọn 1–2 đoạn hay → hỏi người dùng → `vs reup cut <dự án> 0-95 1:35-3:10 ...` → các dự án `<dự án>_p1`, `_p2`… (dùng lại lời, cao độ, nhạc nền, bản dịch đã có; tự ghi "(Phần k)" trên hook + tiêu đề, thẻ "Xem tiếp Phần k+1 ▶" ở cuối).

### 3. Chọn kiểu: lồng tiếng hay vietsub (`meta.json` → `"mode"`)
- `"dub"` (mặc định) — **lồng tiếng**: thoại/kể chuyện mà nội dung là chính (kiến thức, vlog, kể chuyện, drama ngắn, hài thoại nhanh khi lời dịch vẫn vừa nhịp). Bỏ giọng gốc, giữ nhạc nền + tiếng động.
- `"sub"` — **vietsub giữ giọng gốc**: cảm xúc/diễn xuất của giọng thật là giá trị chính (cảnh phim cao trào, khóc/cãi nhau, hát, phỏng vấn người nổi tiếng, clip hài dựa vào giọng/biểu cảm gốc), hoặc thoại quá nhanh, chồng nhau.
- `"narrate"` — **lời kể Việt tự viết**: clip cảnh đẹp/tâm trạng/hoài niệm **không có lời thoại**, chỉ có nhạc (Whisper ra vài mảnh lời bài hát rời rạc, không phụ đề gốc) → lồng hay sub đều vô nghĩa. Claude xem `khung.jpg`, viết lời kể theo từng cảnh, giữ nhạc gốc. Mặc định tách bỏ giọng ca, giữ nhạc (`nen.wav`); muốn giữ nguyên bài hát → `"remove_vocals": false` trong meta.json (nhạc tự nhỏ lại khi có lời kể); chỉnh độ to nhạc bằng `"bg_volume"`.
- Ghi lý do chọn trong bản gửi duyệt để người dùng đổi nếu muốn.

### 4. Dịch → `vi.json`
- Một giọng: `{"0": "câu", "1": "câu", ...}`. Nhiều giọng: `{"0": {"text": "câu", "voice": "A"}, ...}` (`voice` bỏ trống = giọng kể của kênh), khai báo trong `meta.json`: `"voices": {"A": "nu-tre", "B": "ong-gia"}`.
  Giọng có sẵn (giọng VieNeu thật, mỗi preset một người đọc khác nhau): `nam`, `nam-tre`, `nam-trung-nien`, `ong-gia`, `be-trai`, `nu`, `nu-tre`, `nu-trung-nien`, `ba-gia`, `be-gai`, `nam-mien-nam`, `nu-mien-nam`, `nam-mien-trung`, `nu-mien-trung`, `ke` (giọng kênh); hoặc ghi thẳng tên giọng (`vs voices`, vd. `"Đức Trí"`), hoặc `{"preset": "nu-tre", "rate": 8}`. Nhiều nhân vật cùng giới → chọn giọng khác người (khác cao độ trong `vs voices`) để người xem phân biệt. Không dùng `pitch` cho người thật (nghe giả). Cùng một nhân vật giữ một giọng suốt video (cả các phần).
- Tự nhiên như người Việt nói, đúng `tone` kênh; xưng hô đúng quan hệ nhân vật (anh/em, mẹ/con, sếp/tôi…) và nhất quán.
- **Lồng tiếng — vừa thời lượng**: giọng đọc ~3,3–5 tiếng/giây tùy giọng (`vs voices`; đã cắt khoảng lặng). Mỗi câu ≤ ~4 tiếng/giây của đoạn đó (`end - start`). Rút gọn, bỏ từ đệm; câu gốc ngắn liền nhau có thể dồn ý vào câu trước và để câu sau `""`.
- **Vietsub — vừa đọc**: ≤ 17 ký tự/giây; câu ngắn gọn, không cần sát từng chữ.
- Giữ tên riêng (phiên âm Hán-Việt cho tên Trung Quốc quen thuộc), chuyển thành ngữ/chơi chữ sang cách nói Việt tương đương. Số viết bằng chữ khi dễ đọc sai (lồng tiếng). Không để sót chữ Trung/Nhật/Hàn.
- Câu nhận dạng sai/vô nghĩa (tiếng ồn, nhạc, lời bài hát nền không cần dịch) → `""`.
- **Lời kể (`narrate`)**: `vi.json` là danh sách theo thời điểm, không theo id câu gốc: `[{"at": 0.5, "voice": "A", "text": "..."}, {"at": 4.5, "text": "..."}]`. Mỗi câu đặt `at` đúng lúc cảnh tương ứng xuất hiện; ~3,5 tiếng/giây, chừa 1–2 giây nghỉ giữa các câu cho nhạc thở; câu cuối là câu hỏi gợi ký ức/cảm xúc. Viết theo `tone` kênh, giàu hình ảnh, không tả lại y nguyên điều người xem đã thấy.

### 5. Nội dung đăng → `meta.json`
`{"mode": "dub", "hook": "chữ to 3 giây đầu ≤ 50 ký tự", "title": "…", "caption": "1–2 câu, kết bằng câu hỏi", "pin_comment": "câu hỏi + 1 câu trả lời mẫu của kênh (bình luận ghim)", "hashtags": ["#…"], "credit": "@tacgia – Douyin", "voices": {...}}`
Tùy chọn: `cover_text` (chữ ảnh bìa, `|` ngắt dòng; mặc định = hook), `cover_at` (giây lấy hình bìa — chọn khung đẹp/biểu cảm trong `khung.jpg`), `cover_band` ([y%, cao%] chỉnh tay dải phụ đề gốc cần làm mờ, `false` = không làm mờ), `caption_y` (% vị trí phụ đề Việt nếu muốn đặt chỗ khác). Hook phải khiến người xem ở lại — xem skill `viet-kich-ban` mục hook; hook không nhắc lại câu thoại đầu.

### 6. Duyệt
`vs reup review <dự án> [...]` — lồng tiếng thì **tạo giọng thật và đo tốc độ**: `⚠ đọc vội 1.25×` / `⚠ QUÁ DÀI` → **tự rút gọn các câu đó rồi chạy lại review cho tới khi sạch**, sau đó mới gửi người dùng: kiểu (lồng tiếng/vietsub + lý do), giọng nhân vật, hook, tiêu đề, caption, nguồn, và lời gốc → lời Việt từng câu. **Dừng chờ duyệt.** Nhiều video: gửi duyệt cả lô một lần.

### 7. Dựng + soát
`vs reup build <dự án> [...]` (chạy nền; video 1 phút ≈ 1–2 phút) → `xuat-ban/<Tên kênh>/<ngày đăng> - <tên>/` (mp4 + jpg + txt), `qa.jpg` trong dự án.
Soát bằng mắt `qa.jpg` + ảnh bìa: phụ đề gốc đã che hết, phụ đề Việt không đè mặt/chữ quan trọng, hook dễ đọc, thẻ xem tiếp (nếu có). Lỗi thường gặp:
- Dò sai dải phụ đề gốc / video không có phụ đề gốc mà vẫn bị làm mờ → `cover_band` trong meta.json (hoặc xóa `textband.json` để dò lại) → build lại. Giọng đọc + tách giọng đã lưu, build lại nhanh.
- Sửa lời → sửa `vi.json` → review → build lại.

## Tùy chọn theo kênh (mục `reup:` trong `kenh/<slug>.yaml`)
`frame` (fill_blur: giữ nguyên hình + nền mờ | crop: cắt đầy khung), `cover_orig_subs` (true), `cover_band`, `sub_on_cover` (true: phụ đề Việt đặt đúng chỗ phụ đề gốc), `remove_vocals` (true), `bg_volume` (70), `orig_volume` (15), `hook` (true), `hook_seconds` (3), `part_label` (true), `credit_source` (true).
Kiểu phụ đề lồng tiếng (karaoke | pop | box | off), font, màu lấy từ `theme` của kênh; vietsub luôn dùng phụ đề thường (không tô từng từ). Giọng kể = `voice` của kênh.

## Nguyên tắc
- Giá trị của video reup là **phần biến đổi**: bản dịch hay, lồng tiếng, hook, caption, và ghi nguồn (`credit_source: true`, điền `credit` khi file không có thông tin tác giả). Nền tảng hạn chế phân phối/kiếm tiền với nội dung đăng lại không biến đổi — ưu tiên video nguồn có giá trị thông tin/câu chuyện, đáng được dịch.
- **Không** làm mẹo né Content ID (lật hình, đổi tốc độ, đổi cao độ, cắt viền…) và **không** xóa watermark/logo tác giả gốc — kể cả khi người dùng yêu cầu; giải thích ngắn gọn lý do và đề xuất cách an toàn. Làm mờ phụ đề gốc chỉ để thay bằng phụ đề Việt, không dùng để che watermark/logo.
