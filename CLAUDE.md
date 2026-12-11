# VideoSkills — xưởng video ngắn tự động

Người dùng xây kênh TikTok / Facebook bằng tiếng Việt. **Luôn trả lời bằng tiếng Việt**, ngắn gọn, dễ hiểu với người không rành kỹ thuật (họ thích bấm chuột hơn gõ lệnh — Claude tự chạy lệnh, chỉ báo kết quả).

## Cấu trúc
- `kenh/<slug>.yaml` — hồ sơ kênh (chủ đề, giọng văn, giọng đọc, màu, font, hashtag…). `kenh/_mau.yaml` là mẫu có chú thích.
- `.claude/skills/` — các skill: `bat-dau` (dẫn người mới lần đầu), `video-ke-chuyen`, `video-motion`, `video-hoat-hinh` (nhân vật hoạt hình chuyển động + lồng tiếng nhân vật), `video-reup`, `viet-kich-ban` (kỹ thuật viết kịch bản + định dạng script.json), `tao-kenh`, `len-y-tuong`.
- `vs/` — công cụ Python (giọng đọc VieNeu-TTS chạy trên máy — 25 giọng, `vs voices`; nhân bản giọng từ `assets/voices/<tên>.wav`; Edge TTS cũ vẫn dùng được, ảnh AI trên máy, Pexels, dựng props, gọi Remotion, kiểm tra, reup: tải video yt-dlp + nhận dạng Whisper + tách giọng UVR + OCR phụ đề gốc).
- `studio/` — dự án Remotion (React) dựng video kể chuyện + motion + hoạt hình: `Short` (video 1080x1920) và `Cover` (ảnh bìa). Hoạt hình: `studio/src/cartoon/` (nhân vật SVG, phông, hiệu ứng).
- `projects/<ngày>_<kênh>_<tên>/` — mỗi video một thư mục làm việc (script.json, audio/, media/, props.json, render.mp4, qa.jpg).
- `xuat-ban/<ngày>/` — **thành phẩm để đăng**: `<tên>.mp4` + `<tên>.jpg` (bìa) + `<tên>.txt` (tiêu đề, mô tả, hashtag).
- Reup chạy hoàn toàn trong VideoSkills (`vs reup start/review/build`), mô hình ở `models/whisper` + `models/uvr`. Không dùng ShortStudio nữa.

## Chạy lệnh
Luôn chạy từ thư mục gốc (thư mục chứa file này — có thể nằm ở ổ/đường dẫn khác tùy máy), bằng Python trong `.venv`:
```bash
PYTHONIOENCODING=utf-8 .venv/Scripts/python -m vs <lệnh>
```
`python -m vs --help` liệt kê lệnh. Hay dùng: `check`, `kenh`, `history <kênh>`, `new <kênh> <tên>`, `review <dự án>`, `build <dự án...>`, `theme <kênh>`, `say`, `reup ...`, `open`.
- `build` lâu (ảnh AI ~30 giây/ảnh trên CPU, render ~1–3 phút/video) → chạy nền (`run_in_background`) khi làm nhiều video, và **làm lần lượt** từng lô (máy chỉ có CPU).
- Máy gốc: Windows 11, Ryzen 7 5700G, 32 GB RAM, **không có GPU NVIDIA**.

## Quy trình chuẩn (người dùng đã chọn: DUYỆT KỊCH BẢN TRƯỚC)
0. Người mới / lần đầu (gõ "bắt đầu", "hướng dẫn", chưa cài xong, hoặc `kenh/` chỉ có kênh mẫu `vi-du`, `co-tich-vui`) → skill `bat-dau`.
1. Xác định kênh (`vs kenh`; đọc `kenh/<slug>.yaml`). Chưa có kênh → skill `tao-kenh`.
2. Chọn đề tài (skill `len-y-tuong` nếu người dùng chưa đưa đề tài; `vs history <kênh>` để tránh trùng).
3. Viết kịch bản theo skill của định dạng (`video-ke-chuyen` / `video-motion` / `video-hoat-hinh`, đều dùng `viet-kich-ban`) → ghi `projects/.../script.json` → chạy `vs review` → **gửi bản tóm tắt cho người dùng và DỪNG LẠI chờ duyệt**. Reup: duyệt bản dịch + hook (skill `video-reup`).
4. Người dùng duyệt (hoặc sửa → cập nhật script.json → review lại).
5. `vs build` → **mở `qa.jpg` (Read) để tự soát bằng mắt**: chữ tràn/đè, ảnh AI lỗi (người dị dạng, chữ rác trong ảnh), phụ đề che nội dung, các `issues` trong báo cáo. Có lỗi → sửa script/ảnh → build lại trước khi giao.
6. Báo người dùng: đường dẫn trong `xuat-ban/<ngày>/`, thời lượng, điểm cần lưu ý khi đăng. `vs open` mở thư mục.

Người dùng có thể đổi mức tự động (vd. "cứ làm luôn không cần duyệt") — làm theo yêu cầu mới nhất của họ.

## Nguyên tắc nội dung
- **Đúng sự thật**: nội dung kiến thức/lịch sử/khoa học/sức khỏe phải kiểm chứng (WebSearch) trước khi viết; ghi nguồn vào trường `sources` của script.json. Không bịa số liệu, không bịa trích dẫn. Sức khỏe/tài chính: chỉ lời khuyên phổ thông, không hứa hẹn chữa bệnh/làm giàu.
- **Ảnh AI**: không vẽ người thật có danh tính (người nổi tiếng, chính trị gia), không logo thương hiệu. Khi ảnh AI trông như thật → nhắc người dùng bật nhãn "Nội dung do AI tạo" khi đăng TikTok/Facebook.
- **Nhạc nền**: chỉ dùng nhạc không bản quyền người dùng tự đặt vào `assets/music/` (hoặc thêm nhạc thịnh hành ngay trong app TikTok khi đăng).
- **Reup**: giá trị nằm ở phần biến đổi (dịch hay, lồng tiếng, hook, caption) và ghi nguồn. **Không** làm các mẹo né Content ID (lật hình, đổi tốc độ/cao độ…) và **không** xóa watermark của tác giả gốc.
- Không mạo danh người/tổ chức thật, không nội dung gây hiểu lầm hay câu view bằng thông tin sai.
