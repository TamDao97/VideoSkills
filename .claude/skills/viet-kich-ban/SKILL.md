---
name: viet-kich-ban
description: Kỹ thuật viết kịch bản video ngắn tiếng Việt (hook, nhịp, cấu trúc, viết cho giọng đọc AI, prompt ảnh) và định dạng file script.json mà lệnh `vs build` dựng thành video. Dùng mỗi khi viết hoặc sửa kịch bản cho video kể chuyện hoặc motion, hoặc khi người dùng hỏi cách viết hook/kịch bản.
---

# Viết kịch bản video ngắn

## 1. Cấu trúc 45–75 giây
| Phần | Thời lượng | Việc cần làm |
|---|---|---|
| **Hook** | cảnh 1 (2–4s) | Một câu khiến người xem phải ở lại. Không chào hỏi, không "hôm nay mình sẽ…". |
| Bối cảnh | 1–2 cảnh | Đưa thông tin tối thiểu để hiểu chuyện. |
| Thân bài | 4–8 cảnh | Mỗi cảnh một ý, nhịp tăng dần; cài "vòng mở" ("điều thứ ba mới bất ngờ nhất…"). |
| Cao trào / cú twist | 1–2 cảnh | Chi tiết đáng nhớ nhất, con số gây sốc, sự thật ngược đời. |
| Kết + kêu gọi | 1 cảnh | Câu hỏi mở để mọi người bình luận, hoặc gợi phần tiếp theo. |

**Mẫu hook hiệu quả** (chọn theo đề tài, đừng lặp một kiểu cho mọi video):
- Sự thật gây sốc: "Có một công trình từng cao nhất thế giới suốt gần bốn nghìn năm."
- Câu hỏi tò mò: "Vì sao máy bay gần như không bao giờ sơn màu đen?"
- Phản trực giác: "Uống nhiều nước chưa chắc đã tốt — nếu bạn làm sai cách này."
- Con số cụ thể: "Chỉ ba mươi giây mỗi sáng thay đổi cả ngày của bạn."
- Bắt đầu giữa câu chuyện: "Đêm đó, người gác đèn biển biến mất, để lại bữa tối còn nóng trên bàn."

Trường `hook` (chữ to trên màn hình vài giây đầu) ≤ 50 ký tự, khác lời đọc cũng được — là một "tít báo" ngắn gọn.

## 2. Viết cho giọng đọc AI (VieNeu-TTS tiếng Việt)
- Câu ngắn (≤ 25 tiếng), dùng dấu phẩy/chấm để tạo chỗ ngắt. Mỗi cảnh 1–2 câu (3–7 giây).
- Tốc độ tùy giọng (`vs voices` ghi tiếng/giây của từng giọng): giọng kể chậm ~3,3 tiếng/s (60 giây ≈ 190 tiếng), giọng tự nhiên ~4,5–5 tiếng/s (60 giây ≈ 270 tiếng). `vs review` ước lượng thời lượng theo đúng giọng của kênh.
- **Số trong lời đọc viết bằng chữ** khi có thể đọc sai: "một trăm bốn mươi sáu mét", "năm một nghìn chín trăm bảy mươi lăm". Chữ hiển thị (heading, value, points) thì dùng chữ số: "146 m".
- Không viết tắt (TP.HCM → Thành phố Hồ Chí Minh, km → ki-lô-mét), không emoji, không ký hiệu (%, &, →) trong lời đọc.
- Tên nước ngoài: dùng cách gọi phổ biến tiếng Việt (Ai Cập, Luân Đôn) hoặc phiên âm dễ đọc.
- Xưng "bạn" – "mình" (hoặc theo `tone` của kênh).
- **Ngắt cụm chữ bằng ` / `** (có dấu cách hai bên): chữ động và phụ đề sẽ ngắt đúng chỗ đó, giọng đọc không đọc dấu này. Nên dùng cho mọi cảnh `text`/`title`/`quote` và câu dài, để không tách đôi từ ghép ("trằn / trọc"). Vd: `"Nếu bạn hay trằn trọc / mãi mới ngủ được, / hãy nghe kỹ nhé."` Mỗi cụm ≤ ~5 tiếng.

## 3. Prompt ảnh AI (visual.source = "ai")
- **Tiếng Anh**, mô tả: chủ thể + bối cảnh + ánh sáng + góc máy. Vd: `"old lighthouse on a rocky island at night, stormy sea, lone light in the window, wide shot"`. Phong cách chung của kênh (`visual.style`) được tự nối vào cuối — không cần lặp.
- Khung dọc: chủ thể ở giữa; tránh cảnh quá nhiều chi tiết nhỏ.
- Nhân vật xuất hiện nhiều cảnh → mô tả **giống hệt nhau** mỗi lần (tuổi, tóc, quần áo, màu sắc).
- **Không**: chữ trong ảnh (AI viết chữ lỗi), người nổi tiếng/người thật có danh tính, logo, bạo lực máu me, nội dung người lớn. Nhân vật lịch sử → "statue of…", "oil painting of an ancient king", hoặc dáng người từ xa/ngược sáng.
- Ảnh lỗi (tay/mặt dị dạng) → thêm `"seed": <số khác>` vào visual hoặc đổi prompt, rồi build lại (ảnh khác tạo lại, ảnh cũ giữ nguyên).
- `"source": "stock"` (kho miễn phí Pixabay + Pexels, dùng kho nào có key; hoặc `"pixabay"` / `"pexels"` riêng): prompt là **từ khóa tìm kiếm tiếng Anh** ngắn, 2–4 từ ("rain window night", "candle dark"); layout `video` lấy video thật (không có thì lấy ảnh), layout khác lấy ảnh. Không có kết quả → tự tạo ảnh AI từ prompt.
  - **Chọn cảnh bằng mắt** (nên làm): `vs stock "<từ khóa>" [--kind video|photo]` → mở ảnh ghép in ra (Read) → ghi mã cảnh hợp vào `"pick": "pixabay:12345"`. Tránh: mặt người nhìn rõ (nhất là cảnh giới thiệu sách/sản phẩm — dễ thành "người đó quảng cáo"), logo/thương hiệu, chữ lớn trong cảnh, watermark. Ưu tiên video **dọc**; video ngang bị cắt giữa khung.
  - Giấy phép Pixabay/Pexels: dùng thương mại, không cần ghi nguồn, nhưng không đăng lại nguyên file gốc chưa biến đổi.
- `"source": "file"`: `"file": "đường/dẫn/ảnh-hoặc-video"` — ảnh/video người dùng tự có.

## 4. Định dạng script.json
```json
{
  "format": "ke-chuyen",            // ke-chuyen | motion | hoat-hinh (xem skill video-hoat-hinh)
  "channel": "vi-du",               // slug hồ sơ kênh trong kenh/
  "title": "Tiêu đề đăng bài (dòng đầu caption)",
  "hook": "Chữ to vài giây đầu (≤ 50 ký tự)",
  "cover_text": "Chữ trên ảnh bìa|dùng | để xuống dòng",   // tùy chọn, mặc định = hook
  "caption": "Mô tả 1–2 câu, kết bằng câu hỏi",
  "book": "Nhà giả kim", "topic": "Bản dài",   // kênh có mẫu video_name (vd. "{book} - {topic}") → tên thư mục + file video khi xuất bản; topic ngắn 2–5 chữ
  "pin_comment": "Câu hỏi cuối video + 1 câu trả lời mẫu ngắn của kênh",   // bình luận kênh tự đăng rồi ghim → binh-luan-ghim.txt
  "hashtags": ["#chude1", "#chude2"],      // hashtag riêng của video (hashtag cố định của kênh tự thêm)
  "sources": ["https://… nguồn kiểm chứng"],
  "voice": {"name": "Ngọc Linh", "rate": 5},      // tùy chọn: đổi giọng riêng video này (vs voices)
  "music": "ten-file.mp3",                                  // tùy chọn: "none" để tắt nhạc của kênh
  "style": "…",                                             // tùy chọn: thay phong cách ảnh AI của kênh
  "scenes": [
    {"say": "Lời đọc cảnh 1.", "layout": "image",
     "visual": {"source": "ai", "prompt": "english prompt"}},
    {"say": "…", "layout": "stat", "value": "146", "unit": "m", "label": "chiều cao ban đầu"}
  ]
}
```
Lưu file với UTF-8, JSON chuẩn (không chú thích `//` như ví dụ trên).

### Các layout cảnh
| layout | Dùng khi | Trường riêng | Phụ đề mặc định |
|---|---|---|---|
| `image` | ảnh minh họa toàn màn hình, máy quay trôi chậm | `visual` (bắt buộc), `heading` (nhãn trên cùng, tùy chọn) | bật |
| `video` | video thật (Pexels/file) toàn màn hình | `visual` | bật |
| `text` | chữ động: từng từ bật lên theo giọng đọc — câu nhấn, câu hỏi, chuyển ý | `heading` (nhãn nhỏ), `visual` (ảnh nền mờ, tùy chọn) | tắt |
| `title` | tiêu đề lớn mở đầu / sang phần mới | `heading`, `subheading` | tắt |
| `list` | một mục của top N | `number`, `heading` (tên mục ≤ 30 ký tự), `subheading`, `visual` (thẻ ảnh, tùy chọn) | bật |
| `stat` | một con số ấn tượng, đếm tăng dần | `value` (chữ số, vd "87", "2,3", "1.200"), `unit` ("%" → có vòng tròn), `label`, `heading` | bật |
| `quote` | trích dẫn | `author`; `quote` nếu chữ hiện khác lời đọc | tắt |
| `points` | 2–5 ý ngắn hiện lần lượt | `points` (mỗi ý ≤ 42 ký tự; nên bắt đầu bằng đúng 2 từ có trong lời đọc để hiện đúng lúc), `heading` | bật |

- Mọi cảnh: `"captions": true/false` để ép bật/tắt phụ đề; `"seconds": 2` cho cảnh im lặng (không có `say`).
- Chữ hook to chỉ hiện khi cảnh 1 là `image`/`video`. Video motion mở đầu bằng `title`/`text` thì cảnh đó đã là hook.
- Tránh để `heading`/`points` lặp y nguyên lời đọc khi phụ đề đang bật (chữ trùng hai lần trên màn hình).

## 5. Tự kiểm trước khi gửi duyệt
- [ ] Hook có khiến *chính mình* muốn xem tiếp không? Có đổi kiểu hook so với video trước của kênh?
- [ ] Mọi sự kiện/con số đã kiểm chứng, có `sources`.
- [ ] `vs review` không còn ❌, thời lượng nằm trong khoảng của kênh.
- [ ] Mỗi cảnh ≤ 7 giây; hình thay đổi liên tục; có ít nhất một cảnh "chữ/số" để đổi nhịp (video kể chuyện).
- [ ] Kết bằng câu hỏi/kêu gọi phù hợp `tone` kênh.
