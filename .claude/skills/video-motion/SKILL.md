---
name: video-motion
description: Làm video motion graphic / chữ động / infographic tiếng Việt (top list, mẹo hay, sự thật bằng con số, trích dẫn truyền cảm hứng, so sánh) dựng bằng Remotion, có giọng đọc AI, không cần video nguồn. Dùng khi người dùng muốn video "motion", "chữ chạy", "infographic", "top 5…", "mẹo…", video trích dẫn, hoặc video kiến thức dạng chữ.
---

# Video motion (chữ động / infographic)

Đọc thêm skill `viet-kich-ban` (cách viết + định dạng script.json + bảng layout).

## Quy trình
Giống `video-ke-chuyen` (kênh → đề tài → kiểm chứng → `vs new` → script.json → `vs review` → **chờ duyệt** → `vs build` → soát `qa.jpg` → giao), khác ở kịch bản:
- `"format": "motion"`; layout mặc định là `text`.
- Mỗi cảnh 2–5 giây — motion cần nhịp nhanh hơn kể chuyện. 10–18 cảnh cho 45–60 giây.
- Phần lớn là `title` / `text` / `list` / `stat` / `points` / `quote`; ảnh chỉ là phụ (`visual` cho thẻ ảnh của `list` hoặc nền mờ của `text`). Không có ảnh thì không phải chờ tạo ảnh → dựng rất nhanh (~1–2 phút/video).
- Màu, font, kiểu phụ đề lấy từ `theme` của kênh — muốn đổi diện mạo thì sửa hồ sơ kênh, rồi `vs theme <kênh>` để xem trước.

## Khung kịch bản theo kiểu video
**Top N** (vd. "5 thói quen…"):
`title` (tên video) → `text` (vì sao nên xem / vòng mở: "số một sẽ khiến bạn bất ngờ") → `list` #N … #1 (mỗi mục 1 cảnh, mục quan trọng thêm 1 cảnh `text`/`stat` giải thích) → `text` kêu gọi.

**Sự thật bằng con số**:
`text` (câu hỏi gây tò mò) → `stat` → `text` (giải thích) → `stat` … → `points` (tóm tắt) → `text` kêu gọi.

**Mẹo / hướng dẫn nhanh**:
`title` → `text` (vấn đề người xem gặp) → `points` (các bước) hoặc chuỗi `list` → `text` (kết quả) → `text` ("Lưu lại để dùng khi cần").

**Trích dẫn / truyền cảm hứng**:
`text` (bối cảnh 1 câu) → `quote` (+ `author`) → `text` (ý nghĩa với người xem) → `text` kêu gọi. Chỉ dùng trích dẫn có thật, đúng tác giả (kiểm chứng bằng WebSearch; không chắc → ghi "tương truyền" hoặc bỏ).

**So sánh A vs B**:
`title` ("A hay B?") → `stat` A → `stat` B → `points` (ưu/nhược) → `text` ("Bạn chọn bên nào?").

## Mẹo cho chữ động đẹp
- Cảnh `text`: lời đọc chính là chữ hiện lên → câu ngắn, đắt; từ khóa nên nằm cuối câu (được tô màu lúc đọc tới).
- `heading` của `list` ≤ 30 ký tự; `subheading` ≤ 45 ký tự.
- `stat`: `value` chỉ gồm số ("87", "2,3", "1.200"); phần chữ để ở `unit` / `label`. `unit: "%"` → có vòng tròn phần trăm.
- `points`: 3 ý là đẹp nhất; mỗi ý bắt đầu bằng 2 từ có trong lời đọc để hiện đúng lúc nói.
- Không lạm dụng `title` (tối đa 1–2 cảnh/video).
