---
name: len-y-tuong
description: Lên ý tưởng / đề tài / lịch đăng video cho một kênh — dựa trên hồ sơ kênh, các video đã làm (tránh trùng) và xu hướng tìm kiếm. Dùng khi người dùng hỏi "làm video gì", "gợi ý chủ đề", "lên kế hoạch tuần này", "lịch đăng", hoặc yêu cầu làm video mà chưa có đề tài.
---

# Lên ý tưởng video

1. Đọc `kenh/<slug>.yaml` (`niche`, `audience`, `formats`, `tone`, `notes`) và chạy `vs history <slug>` để biết các video đã làm.
2. Muốn bắt trend → WebSearch: sự kiện/ngày lễ sắp tới, chủ đề đang được bàn tán trong ngách, câu hỏi phổ biến ("vì sao…", "có thật…"). Không bám trend nhạy cảm (tai nạn, chính trị, chuyện riêng của người thật).
3. Đưa ra bảng ý tưởng (mặc định 8–10), mỗi dòng:
   | # | Đề tài | Định dạng | Hook (câu mở đầu) | Vì sao sẽ được xem |
   - Trộn định dạng kênh có (kể chuyện / motion / reup) và kiểu hook (xem `viet-kich-ban`).
   - Ưu tiên đề tài **có thể làm thành series** (phần 1, 2, 3 — giữ chân người theo dõi) và đề tài **kiểm chứng được**.
   - Đánh dấu ý tưởng cần kiểm chứng kỹ (số liệu, sức khỏe).
4. Người dùng chọn → chuyển sang skill định dạng tương ứng (viết kịch bản → duyệt → dựng).
5. Người dùng muốn lưu → ghi/chèn vào `kenh/<slug>-y-tuong.md` (danh sách ý tưởng chưa làm; xóa dòng khi đã làm xong).

**Lịch đăng**: TikTok/Facebook thường hiệu quả với 1–3 video/ngày đều đặn; khung giờ người Việt hay lướt: 11:00–13:00 và 19:00–22:00. Gợi ý lịch theo tuần nếu được hỏi, nhưng nói rõ đây là kinh nghiệm chung — người dùng nên xem số liệu trong mục Phân tích của chính kênh mình để điều chỉnh.
