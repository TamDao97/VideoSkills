# VideoSkills — Hướng dẫn sử dụng

Bộ skill giúp Claude **tự làm video ngắn** cho kênh TikTok / Facebook của bạn, theo 3 kiểu:

| Kiểu video | Claude làm gì | Bạn làm gì |
|---|---|---|
| **Kể chuyện** (bí ẩn, lịch sử, sự thật…) | Tìm hiểu đề tài, viết kịch bản, tạo ảnh AI, giọng đọc, phụ đề, dựng video, ảnh bìa, caption | Duyệt kịch bản |
| **Motion / chữ động** (top list, mẹo, con số, trích dẫn) | Viết kịch bản, dựng chữ động + giọng đọc + phụ đề | Duyệt kịch bản |
| **Hoạt hình** (cổ tích, ngụ ngôn, truyện cười) | Viết kịch bản, nhân vật hoạt hình biết chớp mắt, nhép miệng, nhảy, lăn…, lồng tiếng riêng từng nhân vật, bong bóng thoại, tiếng hiệu ứng | Duyệt kịch bản |
| **Reup dịch + lồng tiếng / vietsub** (Douyin, Bilibili…) | Xem video, dịch, viết hook/tiêu đề, lồng tiếng (mỗi nhân vật một giọng) hoặc vietsub giữ giọng gốc, làm mờ phụ đề gốc, giữ nhạc nền, chia phần video dài | Đưa link/file, duyệt bản dịch |

## Bắt đầu
1. Mở **Claude** (app desktop) → **Code** → chọn thư mục `E:\TamDC\VideoSkills`.
   (Hoặc mở PowerShell: `cd E:\TamDC\VideoSkills` rồi gõ `claude`.)
2. Nói chuyện bình thường bằng tiếng Việt. Ví dụ:
   - *"Tạo hồ sơ kênh mới cho mình"* — Claude hỏi tên kênh, chủ đề, giọng đọc, màu sắc… và cho xem trước diện mạo.
   - *"Gợi ý 10 ý tưởng video cho kênh vi-du tuần này"*
   - *"Làm 3 video kể chuyện cho kênh vi-du về những bí ẩn đại dương"*
   - *"Làm video motion: top 5 thói quen buổi sáng, kênh vi-du"*
   - *"Làm video hoạt hình truyện Tấm Cám cho kênh co-tich-vui"*
   - *"Reup video này cho kênh vi-du: E:\Downloads\video.mp4"* (hoặc dán link Bilibili/YouTube)
3. Claude gửi **bản kịch bản để bạn duyệt**. Trả lời "ok/duyệt", hoặc nói chỗ cần sửa.
4. Sau khi duyệt, Claude tự dựng, **tự xem lại video** và báo khi xong.
5. Thành phẩm nằm ở `E:\TamDC\VideoSkills\xuat-ban\<ngày>\`: mỗi video có 3 file cùng tên:
   - `.mp4` — video 1080x1920 để đăng
   - `.jpg` — ảnh bìa
   - `.txt` — tiêu đề + mô tả + hashtag, chỉ việc copy

   Nói *"mở thư mục thành phẩm"* để Claude mở giúp.

## Thời gian dựng (máy không có card NVIDIA)
- Ảnh AI: ~30 giây/ảnh (video kể chuyện 10 cảnh ≈ 5 phút tạo ảnh).
- Render: ~1 phút cho video motion 30 giây, 1–3 phút cho video kể chuyện, ~3–5 phút cho video hoạt hình 2 phút (không cần tạo ảnh AI).
- Reup: phân tích (nhận dạng lời + tách nhạc nền) ~1,5 lần thời lượng video; dựng ~1–2 lần (video 1 phút ≈ 1–2 phút).

## Tùy chỉnh
- **Hồ sơ kênh**: `kenh\<tên>.yaml` (màu, font, giọng đọc, hashtag, câu kêu gọi…). Mẫu có chú thích: `kenh\_mau.yaml`. Kênh `vi-du` chỉ để chạy thử, sửa hoặc xóa tùy ý.
- **Nhạc nền**: bỏ file nhạc *không bản quyền* vào `assets\music\` rồi ghi tên file vào mục `music:` của hồ sơ kênh. (Hoặc thêm nhạc thịnh hành ngay trong app TikTok lúc đăng.)
- **Ảnh/video thật từ Pexels** (miễn phí): đăng ký key tại https://www.pexels.com/api/ rồi thêm vào `config.local.yaml`:
  `pexels_api_key: "key-của-bạn"`
- **Thêm kiểu video mới**: nói với Claude *"tạo thêm skill cho kiểu video …"*.

## Lưu ý khi đăng
- Video dùng ảnh AI trông như thật → bật nhãn **"Nội dung do AI tạo"** trên TikTok/Facebook.
- Video reup: giữ dòng ghi nguồn trong caption. Không dùng mẹo né bản quyền (lật hình, đổi tốc độ…). Nền tảng sẽ hạn chế video đăng lại không có giá trị thêm.

## Cài lại trên máy khác
Chép thư mục, chạy `CaiDat.bat` (tự cài FFmpeg, Node.js, Python packages, Remotion).
Mô hình nhận dạng giọng (~1,6 GB) tự tải lần đầu làm reup.
Nền tảng cần đăng nhập mới tải được (một số video Bilibili/YouTube): xuất `cookies.txt` từ trình duyệt rồi ghi đường dẫn vào `cookies_file:` trong `config.local.yaml`. Douyin chặn tải tự động → lưu video về máy rồi đưa đường dẫn file.
