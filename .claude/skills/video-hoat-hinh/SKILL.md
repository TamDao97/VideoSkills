---
name: video-hoat-hinh
description: Làm video hoạt hình 2D có nhân vật hài hước chuyển động (chớp mắt, nhép miệng theo lời thoại, đi, nhảy, lăn, ngã, biến hình…), giọng kể + giọng lồng tiếng riêng cho từng nhân vật, phông cảnh động, bong bóng thoại, hiệu ứng âm thanh — cho truyện cổ tích, ngụ ngôn, truyện cười, chuyện đời thường vui. Dùng khi người dùng muốn "video hoạt hình", "có nhân vật", "có chuyển động", "kể chuyện cổ tích", "truyện cho bé", hoặc kênh có format hoat-hinh.
---

# Video hoạt hình (format `hoat-hinh`)

Nhân vật vẽ bằng code (không dùng ảnh AI) nên **giống hệt nhau ở mọi cảnh**, có biểu cảm, động tác thật. Đọc thêm `viet-kich-ban` (cách viết cho giọng đọc, dấu ` / `).

## Quy trình
1. **Kênh**: kênh có `hoat-hinh` trong `formats` (mẫu: `kenh/co-tich-vui.yaml`). Chưa có → `tao-kenh`.
2. **Truyện**: cổ tích / ngụ ngôn dân gian thì bám **đúng cốt truyện gốc** (chi tiết quen thuộc người xem chờ đợi: câu nói nổi tiếng, sính lễ, câu gà gáy…). Chỉ thêm thoại hài, không đổi kết cục. Truyện có tác giả/phim có bản quyền → không làm lại.
3. **Kịch bản**: `vs new <kênh> <tên>` → `script.json` (định dạng dưới). 20–32 cảnh ngắn (2–6 giây/cảnh), 75–150 giây. Xen kẽ lời kể và lời thoại nhân vật (mỗi 2–3 cảnh có một câu thoại).
4. **Duyệt**: `vs review` → gửi người dùng (lời từng cảnh, ai nói, nhân vật + giọng) rồi **dừng chờ duyệt**.
5. **Dựng**: `vs build` (chạy nền; ~2–4 phút cho video 2 phút, không tạo ảnh AI).
6. **Soát**: mở `qa.jpg`; nghi ngờ cảnh nào thì render khung hình cảnh đó (xem "Kiểm tra nhanh"). Lỗi hay gặp: bong bóng thoại che mặt, nhân vật chồng nhau, đồ vật bị nhân vật che.

## script.json
```json
{
  "format": "hoat-hinh", "channel": "co-tich-vui",
  "title": "…", "hook": "chữ to 3 giây đầu", "cover_text": "DÒNG 1|dòng 2",
  "cover_scene": 18, "cover_at": 3.5,          // cảnh làm nền ảnh bìa (đếm từ 1) + giây trong cảnh
  "caption": "…", "hashtags": ["#…"], "sources": ["…"],
  "characters": {
    "so-dua": {"kind": "coconut", "name": "Sọ Dừa", "voice": {"name": "Thanh Bình", "rate": 10, "pitch": 40}},
    "me": {"kind": "chibi", "name": "Bà mẹ", "gender": "f", "age": "old", "hair_style": "bun", "outfit": "#8A6A4A",
           "hat": "khan-mo-qua", "cane": true, "voice": {"name": "Kim Thanh", "rate": 0}},
    "ga-trong": {"kind": "emoji", "name": "Gà trống", "emoji": "🐓", "faces": "left", "size": 220, "voice": {…}}
  },
  "scenes": [
    {"say": "Lời kể hoặc lời thoại.", "speaker": "me",          // có speaker = nhân vật đó nói (giọng riêng, nhép miệng, bong bóng thoại)
     "set": "lang-que", "time": "day", "camera": "zoom-in",
     "cast": [
       {"who": "me", "x": 30, "mood": "worried", "action": "tremble", "emote": "sweat",
        "then": [{"at": "@vứt", "mood": "angry", "action": "shake"}]},
       {"who": "so-dua", "x": 66, "scale": 0.75, "enter": "drop", "at": "@tròn"}
     ],
     "things": [{"emoji": "💰", "x": 20, "y": 17, "size": 130, "at": "@vàng"}],
     "fx": [{"name": "hearts", "at": "@xinh", "x": 60, "y": 42}],
     "sfx": [{"name": "ding", "at": 1.2}]}
  ]
}
```

### Nhân vật (`characters`)
- `kind`: `chibi` (người, đầu to), `coconut` (quả tròn có mặt — Sọ Dừa, quả bí, viên đá…: đổi màu bằng `skin`), `emoji` (con vật/đồ vật biết nói: `emoji`, `size`, `faces`: hướng emoji vốn quay).
- chibi: `gender` m/f · `age` kid/young/old · `build` thin/normal/fat · `skin`, `hair` (màu) · `hair_style` short/long/bun/bald/topknot · `outfit` (áo), `outfit2` (quần/yếm), `trim` (viền, thắt lưng) · `hat`: `khan-xep`, `khan-mo-qua`, `non-la`, `mu-canh-chuon` (quan), `vo-dua`, `khan-vanh` + `hat_color` · `beard` mustache/goatee/full · `flower` (màu hoa cài tóc) · `cane` (gậy) · `scale`.
- Một nhân vật có nhiều "hình dạng" (Sọ Dừa → chàng trai → quan trạng): khai báo mỗi dạng một id, dùng `morph` để biến hình có khói "bụp".
- **Giọng** (`voice`): 25 giọng VieNeu thật (`vs voices`: giới, vùng Bắc/Trung/Nam, phong cách, cao độ, tốc độ) → **mỗi nhân vật một giọng khác nhau**, ưu tiên khác giọng thay vì kéo cao độ. Gợi ý: ông già/quan — Thiền Tâm Đức, Đức Trí, Phạm Tuyên; bà già — Kim Thanh, Mỹ Duyên; chàng trai — Quốc Tuấn, Hải Đăng; cô gái — Trúc Ly, Ngọc Huyền, Đoan Trang; nhân vật hài — Adam bựa. Chưa có giọng trẻ em thật: dùng Thanh Bình / Trúc Ly / Quỳnh Anh + `pitch` (Hz, +30…+50) và `rate` nhanh; con vật nhỏ +40…+60Hz. `pitch` kéo cả giọng (kiểu hoạt hình), chỉ dùng cho trẻ con/con vật. Nghe thử: `vs say "câu" --voice "Thanh Bình" --rate 10 --pitch 40`.

### Cảnh
- `set` (phông): `lang-que` (nhà tranh, lũy tre), `dong-co` (đồng cỏ, ruộng, cây đa), `rung`, `nha-giau` (nhà gỗ mái ngói, đèn lồng), `cuoi` (đám cưới đỏ, chữ hỷ), `cung-dinh` (cung vua, cờ), `thuyen` (trên thuyền giữa biển, tự lắc lư), `bung-ca` (trong bụng cá), `dao` (đảo hoang, cây dừa), `bien` (bãi biển). `time`: `day` | `sunset` | `night`.
- Cảnh liền nhau **cùng phông + cùng time** thì nối mạch: nhân vật đã có mặt đứng yên/đi tiếp từ vị trí cũ, không bật ra lại. Đổi phông → hiệu ứng mở/đóng vòng tròn.
- `cast[]`: `who`, `x` (0–100, vị trí ngang), `y` (% chiều cao mặt đất, mặc định 67), `scale`, `face` left/right (mặc định quay vào giữa), `mood`, `action`, `enter` (`pop` mặc định, `left`, `right`, `drop` rơi từ trên xuống, `rise`, `none`), `at` (lúc xuất hiện), `exit` left/right/pop + `exit_at`, `emote`, `hold` (emoji cầm tay: "🍚", "🔪"), `bubble` (chữ trong bong bóng, không đọc), `tag` (nhãn tên; tự hiện lần đầu nhân vật xuất hiện), `morph` {to, at}, `front` (vẽ đè lên người khác), `then` = các thay đổi giữa cảnh `[{at, mood, action, x, face, emote, hold, bubble}]` (đổi `x` = đi/lăn tới chỗ mới).
- `mood`: neutral, happy, sad, cry, angry (mặt đỏ, nghiến răng), surprised, smug (vênh váo), love (mắt tim), worried, sleepy.
- `action`: idle, walk, run, hop (nhảy tưng), bounce (nhún), shake (giậm dọa, giơ nắm đấm), tremble (run), wave, roll (lắc lư), spin, dance, cheer (reo hò), nod, float (lơ lửng), faint (ngã ngửa), fall (bị đẩy văng xuống).
- `emote` (trên đầu): heart, anger, sweat, surprise, shock, question, idea, sparkle, zzz, music, steam, dizzy — hoặc một emoji bất kỳ.
- `things[]`: `emoji` hoặc `text` (bảng vàng, "\n" xuống dòng), `x`, `y` (% khung), `size`, `at`, `until` (biến mất), `motion` (bob, spin, bounce, wiggle, sail, swim, fly, pulse, none), `enter` (pop/drop/none), `to_x`/`to_y` + `dur` (bay/trôi tới), `count` + `spread` (nhiều cái), `flip`, `front`. Đồ vật **không** nối mạch giữa cảnh: cảnh sau muốn giữ thì khai báo lại với `"enter": "none"`.
- `fx[]`: hearts, notes, money, sparkle, stars-up, confetti, rain, bubbles, splash, poof, shine (hào quang), dizzy, lightning, steam — `{name, at, x, y, dur}`.
- `camera`: zoom-in, zoom-out, punch (giật vào, dùng cho câu chốt hài), pan-left, pan-right, shake.
- **Mốc thời gian theo lời**: mọi `at`/`exit_at`/`until` viết `"@chữ"` = đúng lúc giọng đọc nói chữ đó (`"@lợn béo"`, `"@đẩy+0.8"` = trễ 0,8 giây). Dùng cách này thay cho số giây đoán mò. Chữ xuất hiện nhiều lần → dùng cụm 2 chữ cho đúng chỗ.
- Âm thanh hiệu ứng **tự thêm** theo động tác (bật ra "pop", nhảy "boing", rơi "huýt", bụp khói, tõm nước, tiền "keng", pháo giấy "ta-da"…). Thêm tay: `sfx: [{name, at, gain}]` (pop, boing, whoosh, poof, ding, sparkle, splash, slide-down, slide-up, tada, thud, bonk, cash, sting). Tắt hết: `"sfx": false` ở gốc script.

### Bố cục khung dọc
- 2 nhân vật: x 30 / 70 · 3 nhân vật: 20 / 50 / 80 · 4 nhân vật: 14 / 35 / 58 / 84 với `scale` 0.85–0.9. Quả dừa rộng hơn người.
- Đồ vật "liệt kê" (sính lễ, quà) đặt hàng trên trời `y` 17–22 để không bị bong bóng thoại/nhân vật che; đồ trên mặt đất `y` 60–72.
- Phụ đề lời kể nằm ~76% chiều cao (dưới chân nhân vật). Lời thoại hiện trong bong bóng có tên người nói, bong bóng tự né đầu nhân vật khác.
- Cảnh 1: nhân vật chính + `hook` (chữ to tự hiện ở cảnh hoạt hình đầu tiên).

## Kiểm tra nhanh một khung hình
```bash
cd studio && node node_modules/@remotion/cli/remotion-cli.js still src/index.ts Short out.png \
  --props=../projects/<dự án>/props.json --public-dir=../projects/<dự án> --frame=<giây×30> --log=error
```
(`vs props <dự án>` tạo lại props.json mà không render.)

## Viết cho vui
- Mỗi cảnh một "nhịp hài": phản ứng quá lố (ngã ngửa, mắt tim, mặt đỏ bốc khói), câu thoại ngắn kiểu đời thường, đối lập (kẻ xấu vênh váo → bị bẽ mặt).
- Hai cô chị/kẻ xấu: `smug` → `surprised` → `cry`; nhân vật hiền: `happy`/`love`. Đổi biểu cảm đúng chữ bằng `then` + `"@chữ"`.
- Kết: bài học 1 câu + hỏi "muốn nghe truyện nào tiếp?" để kéo bình luận.
- Video hoạt hình vẽ máy không cần nhãn "AI tạo ảnh như thật"; giọng đọc AI vẫn nên ghi "giọng đọc AI" nếu nền tảng yêu cầu.
