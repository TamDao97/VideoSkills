---
name: bat-dau
description: Hướng dẫn người mới dùng VideoSkills lần đầu — kiểm tra/cài máy, giới thiệu các kiểu video, tạo kênh đầu tiên, làm thử một video, chỉ chỗ lấy thành phẩm. Dùng khi người dùng gõ "bắt đầu", "bat dau", "hướng dẫn", "mình mới dùng", "dùng thế nào", "làm gì tiếp", chào hỏi lần đầu, hoặc khi `kenh/` chỉ có kênh mẫu (vi-du, co-tich-vui) và người dùng chưa nói rõ muốn làm gì.
---

# Bắt đầu — dẫn người mới từng bước

Người dùng có thể chưa từng dùng Claude Code, không rành máy tính. Nói tiếng Việt, câu ngắn, **mỗi lượt chỉ một việc**, không dán lệnh/đường dẫn kỹ thuật trừ khi họ cần bấm vào. Claude tự chạy mọi lệnh.

## 1. Kiểm tra máy (tự làm, không hỏi)
`PYTHONIOENCODING=utf-8 .venv/Scripts/python -m vs check`
- Không có `.venv` / lệnh lỗi → chưa cài: bảo họ **bấm đúp `CaiDat.bat`** trong thư mục, làm theo cửa sổ (có thể phải chạy lại 2–3 lần khi nó cài Python/FFmpeg/Node.js), xong quay lại gõ "bắt đầu". Không tự chạy CaiDat thay họ (cần cửa sổ quyền admin của winget).
- Có dòng ❌ → nói ngắn gọn thiếu gì, sửa giúp nếu sửa được bằng lệnh (vd. `npm install` trong `studio/`), không thì bảo chạy lại `CaiDat.bat`.
- Tất cả ✅ (Pexels ➖ là bình thường) → sang bước 2. Mô hình chưa tải không phải lỗi: sẽ tự tải lần đầu (báo trước dung lượng khi tới lúc).

## 2. Giới thiệu (một tin, ngắn)
- Bộ này giúp làm video dọc 9:16 cho TikTok/Facebook bằng cách **nói chuyện**: bạn nói muốn video gì → Claude viết kịch bản → **bạn duyệt** → Claude tự dựng, tự soát → lấy video trong `xuat-ban\<Tên kênh>\<ngày đăng> - <tên video>\` (mp4 + ảnh bìa + file chữ caption).
- 5 kiểu: **kể chuyện** (ảnh AI + giọng đọc), **motion/chữ động** (top list, mẹo, con số), **hoạt hình** (nhân vật hoạt hình lồng tiếng), **reup** (dịch + lồng tiếng / vietsub / lời kể cho video nước ngoài), và **lên ý tưởng** cho kênh.
- Hỏi: **bạn muốn làm kênh về chủ đề gì?** (gợi ý vài ngách kèm ví dụ để họ chỉ cần chọn — dùng AskUserQuestion).

## 3. Tạo kênh đầu tiên
Theo skill `tao-kenh` (gộp câu hỏi, có gợi ý sẵn; trả lời mơ hồ → tự chọn và nói rõ). Cho xem ảnh xem trước diện mạo (`vs theme`) + nghe thử giọng (`vs say`). Kênh mẫu `vi-du`, `co-tich-vui` chỉ để tham khảo — hỏi có muốn xóa sau khi họ có kênh riêng không.

## 4. Làm thử video đầu tiên
Đề xuất cái **nhanh nhất để thấy kết quả**: video **motion 30–40 giây** đúng chủ đề kênh (không cần tải mô hình ảnh 4,3 GB, dựng ~1 phút). Kênh reup → xin họ một file/link video để làm thử. Đi đúng quy trình thường: kịch bản → gửi duyệt → **chỉ rõ cách duyệt** ("trả lời *ok* hoặc nói chỗ muốn sửa") → dựng → soát → báo.

## 5. Sau video đầu tiên
- Mở thư mục thành phẩm (`vs open`), giải thích 3 file: `.mp4` đăng, `.jpg` chọn làm ảnh bìa khi đăng, mỗi video một thư mục (kênh sách: đặt theo "Tên sách - Chủ đề"): file `.mp4` đăng, `anh-bia-video.jpg` chọn làm bìa, `mo-ta-facebook.txt` / `mo-ta-tiktok.txt` / `mo-ta-youtube.txt` copy mô tả + hashtag, `binh-luan-ghim.txt` đăng xong tự bình luận rồi ghim.
- Lưu ý đăng: video có ảnh AI giống thật → bật nhãn "Nội dung do AI tạo"; reup giữ dòng ghi nguồn.
- Đưa 4–5 câu mẫu để lần sau tự nói (ý tưởng tuần này, làm 3 video về…, reup file…, đổi màu/giọng kênh, mở thư mục thành phẩm).
- Nhắc: khi Claude xin phép chạy lệnh có thể chọn "luôn cho phép" để đỡ phải bấm.
