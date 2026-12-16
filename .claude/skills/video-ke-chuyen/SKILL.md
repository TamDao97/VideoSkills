---
name: video-ke-chuyen
description: Làm video kể chuyện có giọng đọc AI tiếng Việt (bí ẩn, lịch sử, khoa học, sự thật thú vị, truyện ngắn, tâm lý…) với ảnh AI tạo trên máy hoặc ảnh/video Pexels, phụ đề chạy theo giọng, xuất 9:16 cho TikTok/Facebook. Dùng khi người dùng muốn làm video kể chuyện, video kiến thức có hình minh họa, hoặc "làm N video cho kênh X về chủ đề Y".
---

# Video kể chuyện

Đọc thêm skill `viet-kich-ban` (cách viết + định dạng script.json) trước khi viết kịch bản.

## Quy trình
1. **Kênh**: đọc `kenh/<slug>.yaml` (`niche`, `tone`, `duration`, `visual`, `notes`). Không rõ kênh nào → `vs kenh` rồi hỏi.
2. **Đề tài**: người dùng chưa đưa → đề xuất 3–5 đề tài (skill `len-y-tuong`), chạy `vs history <kênh>` để không trùng.
3. **Nghiên cứu**: đề tài sự thật/lịch sử/khoa học → WebSearch kiểm chứng các chi tiết sẽ dùng (năm, số liệu, tên). Chỉ giữ chi tiết có nguồn đáng tin; chuyện truyền thuyết thì nói rõ là "tương truyền", "nhiều người tin rằng".
4. **Kịch bản**: `vs new <kênh> <tên-ngắn>` → ghi `script.json` (format `ke-chuyen`) vào thư mục vừa tạo.
   - 8–14 cảnh cho 45–75 giây. Phần lớn là `image`; xen 1–3 cảnh `stat` / `points` / `text` để đổi nhịp và nhấn chi tiết quan trọng.
   - Cảnh 1: `image` + `hook` thật mạnh; cảnh cuối: câu hỏi kêu gọi bình luận.
   - `visual.source` theo `visual.source` của kênh (mặc định `ai`). Có key Pixabay/Pexels (`vs check`) + cảnh đời thực (mưa, nến, phố đêm, thiên nhiên, trang sách) → `stock` + layout `video` để có chuyển động thật; chọn từng cảnh bằng `vs stock` + `pick` (xem `viet-kich-ban`). Cảnh ẩn dụ khó tìm → `ai`. Máy yếu (ảnh AI chậm) → ưu tiên `stock`.
5. **Duyệt**: `vs review <dự án>` → gửi người dùng bản tóm tắt (lời đọc từng cảnh, chữ trên màn hình, mô tả hình, tiêu đề, caption, hashtag) **rồi dừng lại chờ duyệt**. Làm nhiều video: viết hết kịch bản rồi gửi duyệt một lần.
6. **Dựng**: sau khi duyệt → `vs build <dự án> [<dự án 2> ...]` chạy nền. Báo trước thời gian: ~30 giây mỗi ảnh AI + 1–3 phút render mỗi video.
7. **Soát**: mở `projects/<dự án>/qa.jpg` (Read). Kiểm tra: ảnh AI lỗi (mặt/tay dị dạng, chữ rác, sai bối cảnh), chữ tràn/đè nhau, phụ đề che chủ thể, các mục `issues` (độ to, độ phân giải). Lỗi ảnh → đổi `seed`/prompt cảnh đó → `vs build` lại (chỉ ảnh mới được tạo lại, giọng đọc đã có được dùng lại).
8. **Giao**: liệt kê file trong `xuat-ban/<Tên kênh>/<ngày đăng> - <tên video>/` (mp4 + jpg bìa + txt caption), thời lượng, và nhắc bật nhãn "Nội dung do AI tạo" nếu dùng ảnh AI trông như thật.

## Gợi ý theo thể loại
- **Bí ẩn / kỳ án**: mở bằng chi tiết lạ nhất, giữ bí mật lời giải tới cuối; ảnh tông tối (`style` thêm "dark moody, low key lighting"). Kết: "Bạn tin giả thuyết nào?"
- **Lịch sử**: mốc thời gian rõ ràng (`stat` cho năm/số liệu); nhân vật thật → ảnh tượng/tranh/dáng người từ xa, không vẽ mặt người thật.
- **Khoa học / sự thật thú vị**: một câu hỏi "vì sao" → giải thích 3 bước → sự thật bất ngờ; `points` cho các bước.
- **Truyện ngắn / truyện có bài học**: nhân vật mô tả nhất quán trong mọi prompt; 1 cảnh `quote` cho câu chốt bài học.
- **Tâm lý / kỹ năng sống**: tránh khẳng định y khoa; dùng "nghiên cứu cho thấy" chỉ khi có nguồn thật.

## Lỗi thường gặp
- Lời đọc có chữ số/viết tắt → giọng đọc sai. Viết số bằng chữ.
- Cảnh quá dài (> 8 giây, một ảnh) → người xem lướt. Tách thành 2 cảnh.
- Prompt ảnh chung chung ("a man") → ảnh nhạt. Thêm bối cảnh, ánh sáng, cảm xúc.
- Quên `heading` ở cảnh nhắc tên riêng quan trọng → người xem không nhớ tên. Dùng `heading` cho tên địa danh/nhân vật lần đầu xuất hiện.
