# VideoSkills — xưởng video ngắn tự động

Người dùng xây kênh TikTok / Facebook bằng tiếng Việt. **Luôn trả lời bằng tiếng Việt**, ngắn gọn, dễ hiểu với người không rành kỹ thuật (họ thích bấm chuột hơn gõ lệnh — Claude tự chạy lệnh, chỉ báo kết quả).

## Cấu trúc
- `kenh/<slug>.yaml` — hồ sơ kênh (chủ đề, giọng văn, giọng đọc, màu, font, hashtag…). `kenh/_mau.yaml` là mẫu có chú thích. Kênh hoạt hình giữ **dàn nhân vật cố định** ở mục `characters` (script.json tự kế thừa).
- **5 kênh hoạt hình chạy thử song song (người dùng chốt 15/12/2026)**: `do-an-biet-noi`, `doi-cong-so`, `nha-co-bi`, `thanh-ngu-hoat-hinh`, `co-tich-cuoi` — sau 2–3 tuần so số liệu, dồn sức cho kênh hút view nhất. Kế hoạch + cách đo: `ke-hoach/5-kenh-hoat-hinh.md`.
- `.claude/skills/` — các skill: `bat-dau` (dẫn người mới lần đầu), `video-ke-chuyen`, `video-motion`, `video-hoat-hinh` (nhân vật hoạt hình chuyển động + lồng tiếng nhân vật), `video-reup`, `viet-kich-ban` (kỹ thuật viết kịch bản + định dạng script.json), `tao-kenh`, `len-y-tuong`.
- `vs/` — công cụ Python (giọng đọc VieNeu-TTS chạy trên máy — 25 giọng, `vs voices`; nhân bản giọng từ `assets/voices/<tên>.wav`; Edge TTS cũ vẫn dùng được, ảnh AI trên máy, kho ảnh/video miễn phí Pixabay + Pexels (`vs stock` xem trước), dựng props, gọi Remotion, kiểm tra, reup: tải video yt-dlp + nhận dạng Whisper + tách giọng UVR + OCR phụ đề gốc).
- `studio/` — dự án Remotion (React) dựng video kể chuyện + motion + hoạt hình: `Short` (video 1080x1920) và `Cover` (ảnh bìa). Hoạt hình: `studio/src/cartoon/` (nhân vật SVG, phông, hiệu ứng).
- `projects/<ngày>_<kênh>_<tên>/` — mỗi video một thư mục làm việc (script.json, audio/, media/, props.json, render.mp4, qa.jpg).
- `assets/mau/<slug>/` — video mẫu tham khảo của từng kênh (người dùng tự bỏ vào). Mọi kênh **bắt buộc** có thư mục này (`vs kenh` / `vs new` tự tạo và đếm số video mẫu). Xem quy tắc VIDEO MẪU bên dưới.
- `xuat-ban/<Tên kênh>/` — **thành phẩm để đăng, mỗi kênh một thư mục** (người dùng chốt 15/12/2026):
  - `00 - Ảnh kênh/` — `anh-dai-dien.png` (1080x1080), `anh-bia-page.png` (bìa Page Facebook 1640x624), `nhan-vat.png` (dàn nhân vật). Kênh hoạt hình: `vs anh-kenh <kênh>` vẽ từ `characters` + mục `brand` của hồ sơ.
  - `<ngày đăng> - <tên video>/` — mỗi video một thư mục, **xếp theo lộ trình đăng**. Ngày đăng: `post_date` trong script.json, nếu không có → tự lấy ngày trống kế tiếp của kênh (lưu ở `projects/<dự án>/post.json`; dựng lại giữ ngày cũ; muốn dời ngày → ghi `post_date` rồi build/`vs render` lại, thư mục tự chuyển).
  - Tên video theo mẫu `video_name` của kênh (Trạm Đọc `"{book} - {topic}"` → `2026-12-15 - Nhà giả kim - Bản dài/Nhà giả kim - Bản dài.mp4`, script.json cần `book` + `topic`; kênh hoạt hình `"{topic}"` → `Tập 1 - Cây khế`; không có mẫu → `video.mp4`). Trong thư mục video: file video + `anh-bia-video.jpg` + `mo-ta-facebook.txt` (mô tả đầy đủ cho Facebook Reels) + `mo-ta-tiktok.txt` (mô tả ngắn + 5 hashtag) + `mo-ta-youtube.txt` (tiêu đề + mô tả YouTube Shorts, có #Shorts) + `binh-luan-ghim.txt` (bình luận để kênh tự đăng rồi ghim; lấy từ trường `pin_comment` trong script.json — nên viết: câu hỏi cuối video + 1 câu trả lời mẫu ngắn của kênh; thiếu thì dùng câu hỏi cuối caption). Kênh có `affiliate: false` → tự bỏ câu "Link sách ở giỏ hàng".
- Reup chạy hoàn toàn trong VideoSkills (`vs reup start/review/build`), mô hình ở `models/whisper` + `models/uvr`. Không dùng ShortStudio nữa.

## Chạy lệnh
Luôn chạy từ thư mục gốc (thư mục chứa file này — có thể nằm ở ổ/đường dẫn khác tùy máy), bằng Python trong `.venv`:
```bash
PYTHONIOENCODING=utf-8 .venv/Scripts/python -m vs <lệnh>
```
`python -m vs --help` liệt kê lệnh. Hay dùng: `check`, `kenh`, `history <kênh>`, `new <kênh> <tên>`, `review <dự án>`, `build <dự án...>`, `theme <kênh>`, `say`, `reup ...`, `open`.
- `build` lâu (ảnh AI ~30 giây/ảnh trên CPU, render ~1–3 phút/video) → chạy nền (`run_in_background`) khi làm nhiều video, và **làm lần lượt** từng lô (máy chỉ có CPU).
- Máy gốc: Windows 11, Ryzen 7 5700G, 32 GB RAM, **không có GPU NVIDIA**.
- **GOM LÔ (người dùng đã chốt 13/12/2026)**: viết 3–5 kịch bản → gửi duyệt **một lần** → dựng tất cả trong **MỘT lệnh** `vs build <dự án 1> <dự án 2> …` (công cụ tự làm giọng + hình cho tất cả trước, giải phóng mô hình khỏi RAM, rồi mới render từng video; số luồng render tự chọn (đo 14/12: 6 luồng nhanh nhất trên máy 8 GB) — `render_concurrency` trong config.local.yaml để ghi đè). Trước khi dựng lô dài: nhắc người dùng đóng Chrome/ứng dụng nặng và đặt máy không tự ngủ (Settings → System → Power → Sleep: Never). Máy ít RAM: ưu tiên hình `stock` (Pixabay) thay ảnh AI; giữ giọng VieNeu (người dùng không muốn giảm chất lượng giọng).

## Quy trình chuẩn (người dùng đã chọn: DUYỆT KỊCH BẢN TRƯỚC)
0. Người mới / lần đầu (gõ "bắt đầu", "hướng dẫn", chưa cài xong, hoặc `kenh/` chỉ có kênh mẫu `vi-du`, `co-tich-vui`) → skill `bat-dau`.
1. Xác định kênh (`vs kenh`; đọc `kenh/<slug>.yaml`). Chưa có kênh → skill `tao-kenh`.
   - **Quy tắc VIDEO MẪU (bắt buộc)**: xem `assets/mau/<slug>/` có video mẫu nào **chưa phân tích** không (so với danh sách `mau_da_hoc` trong mục `notes` của hồ sơ kênh). Có → phân tích TRƯỚC khi viết kịch bản: `vs qa <video>` xem khung hình (Read ảnh), `vs reup start <kênh> <file>` lấy lời; rút ra hook, độ dài, số câu, nhịp đổi cảnh, kiểu hình, màu, chữ/phụ đề, cách kết → cập nhật `kenh/<slug>.yaml` (style, theme, tone, duration, notes) + ghi tóm tắt "Phong cách học từ mẫu" và tên file vào `mau_da_hoc` trong `notes` → báo người dùng những gì đã đổi. Mỗi video sau đó phải bám phong cách này. Chỉ học phong cách, **không chép lời/hình/nội dung** của mẫu; không nhân bản giọng người khác. Mẫu có hiệu ứng công cụ chưa làm được → báo người dùng và đề xuất bổ sung.
2. Chọn đề tài (skill `len-y-tuong` nếu người dùng chưa đưa đề tài; `vs history <kênh>` để tránh trùng).
3. Viết kịch bản theo skill của định dạng (`video-ke-chuyen` / `video-motion` / `video-hoat-hinh`, đều dùng `viet-kich-ban`) → ghi `projects/.../script.json` → chạy `vs review` → **gửi bản tóm tắt cho người dùng và DỪNG LẠI chờ duyệt**. Reup: duyệt bản dịch + hook (skill `video-reup`).
4. Người dùng duyệt (hoặc sửa → cập nhật script.json → review lại).
5. `vs build` → **mở `qa.jpg` (Read) để tự soát bằng mắt**: chữ tràn/đè, ảnh AI lỗi (người dị dạng, chữ rác trong ảnh), phụ đề che nội dung, các `issues` trong báo cáo. Có lỗi → sửa script/ảnh → build lại trước khi giao.
6. Báo người dùng: đường dẫn trong `xuat-ban/<Tên kênh>/<ngày đăng> - …/`, thời lượng, điểm cần lưu ý khi đăng. `vs open` mở thư mục.

Người dùng có thể đổi mức tự động (vd. "cứ làm luôn không cần duyệt") — làm theo yêu cầu mới nhất của họ.

## Nguyên tắc nội dung
- **Đúng sự thật**: nội dung kiến thức/lịch sử/khoa học/sức khỏe phải kiểm chứng (WebSearch) trước khi viết; ghi nguồn vào trường `sources` của script.json. Không bịa số liệu, không bịa trích dẫn. Sức khỏe/tài chính: chỉ lời khuyên phổ thông, không hứa hẹn chữa bệnh/làm giàu.
- **Ảnh AI**: không vẽ người thật có danh tính (người nổi tiếng, chính trị gia), không logo thương hiệu. Khi ảnh AI trông như thật → nhắc người dùng bật nhãn "Nội dung do AI tạo" khi đăng TikTok/Facebook.
- **Nhạc nền**: chỉ dùng nhạc không bản quyền người dùng tự đặt vào `assets/music/` (hoặc thêm nhạc thịnh hành ngay trong app TikTok khi đăng).
- **Reup**: giá trị nằm ở phần biến đổi (dịch hay, lồng tiếng, hook, caption) và ghi nguồn. **Không** làm các mẹo né Content ID (lật hình, đổi tốc độ/cao độ…) và **không** xóa watermark của tác giả gốc.
- Không mạo danh người/tổ chức thật, không nội dung gây hiểu lầm hay câu view bằng thông tin sai.
