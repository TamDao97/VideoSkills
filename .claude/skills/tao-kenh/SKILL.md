---
name: tao-kenh
description: Tạo hoặc chỉnh hồ sơ kênh (kenh/<slug>.yaml) — chủ đề, đối tượng, giọng văn, giọng đọc, màu sắc, font, kiểu phụ đề, hashtag, tùy chọn reup — và xem trước diện mạo video. Dùng khi người dùng muốn "tạo kênh mới", "thêm kênh", "đổi màu/font/giọng đọc của kênh", hoặc khi chưa có hồ sơ kênh nào.
---

# Tạo / chỉnh hồ sơ kênh

Hồ sơ kênh quyết định mọi video của kênh đó trông và nghe thế nào. Mẫu có chú thích: `kenh/_mau.yaml`. Các trường và mặc định: `vs/profile.py` (DEFAULTS).

## Hỏi người dùng (gộp thành 1–2 lượt hỏi, có gợi ý sẵn để họ chỉ cần chọn)
1. **Tên kênh** + **@handle** (để hiện góc video).
2. **Chủ đề (niche)** và **người xem mục tiêu**. Gợi ý ngách hợp với 3 định dạng đang có: bí ẩn/lịch sử, khoa học/sự thật thú vị, tâm lý/kỹ năng sống, tài chính cá nhân phổ thông, sức khỏe phổ thông, động vật/thiên nhiên, truyện có bài học, phim/clip nước ngoài lồng tiếng (reup).
3. **Định dạng** dùng: `ke-chuyen`, `motion`, `reup` (một hoặc nhiều).
4. **Giọng văn**: nghiêm túc, hài hước, kể chuyện bí ẩn, thân thiện như bạn bè…
5. **Giọng đọc**: `vi-VN-NamMinhNeural` (nam) hoặc `vi-VN-HoaiMyNeural` (nữ), tốc độ (+0…+15%). Cho nghe thử: `vs say "<một câu mẫu đúng giọng văn kênh>" --voice <giọng> --rate <tốc độ>` → gửi người dùng đường dẫn file mp3.
6. **Diện mạo**: đề xuất 2–3 bộ màu hợp chủ đề (vd. bí ẩn: vàng #FFD400 + tím #7C3AED trên nền gần đen; sức khỏe: xanh lá #22C55E + xanh ngọc #06B6D4 trên nền #071A14; tài chính: xanh lá #16A34A + vàng #F59E0B trên #0A0F0A; trẻ trung: hồng #FF3D7F + cam #FF9F1C trên #140A1F), font (Be Vietnam Pro hiện đại · Montserrat mạnh · Baloo 2 tròn vui · Oswald/Anton chữ cao gây chú ý · Playfair Display/Lora sang trọng), kiểu phụ đề (`karaoke` tô từ đang đọc · `pop` cụm 2–3 từ to bật lên · `box` chữ trên nền hộp).
7. **Hình ảnh**: `ai` (tạo trên máy, ~30 giây/ảnh) hoặc `pexels` (ảnh/video thật, cần key miễn phí tại https://www.pexels.com/api/ → thêm `pexels_api_key` vào `config.local.yaml`); phong cách ảnh AI (tiếng Anh).
8. **Hashtag cố định**, **câu kêu gọi (cta)**, thời lượng mong muốn, logo (nếu có file png), nhạc nền (file không bản quyền đặt vào `assets/music/`).
9. Kênh có reup: khung hình (`fill_blur` giữ nguyên hình / `crop` cắt đầy khung), có giữ nhạc nền gốc không, có ghi nguồn không (khuyên bật). Phụ đề reup dùng chung kiểu `captions` + màu/font của theme.

Người dùng trả lời ngắn/không rõ → tự chọn giá trị hợp lý, ghi rõ đã chọn gì.

## Ghi hồ sơ
- Slug: chữ thường không dấu, nối bằng `-` (vd. `bi-an-60s`). File `kenh/<slug>.yaml`, viết theo bố cục `kenh/_mau.yaml`, có chú thích tiếng Việt ngắn.
- Kiểm tra: `vs kenh` (đọc được, không lỗi).
- **Xem trước**: `vs theme <slug>` → mở ảnh ghép được in ra (Read) và gửi người dùng đường dẫn — gồm cảnh tiêu đề, top list, con số, phụ đề và ảnh bìa với màu/font của kênh. Người dùng muốn đổi → sửa yaml → `vs theme` lại.
- Trường `notes`: ghi các yêu cầu riêng người dùng nói thêm (chủ đề tránh, series đang chạy, cách xưng hô…).
