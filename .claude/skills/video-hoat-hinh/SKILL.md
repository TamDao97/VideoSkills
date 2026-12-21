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
- **Dàn nhân vật cố định của kênh** nằm ở mục `characters` trong `kenh/<slug>.yaml` (cùng định dạng) — tập nào cũng tự có, script.json chỉ cần dùng id trong `cast`/`speaker`. Khai báo cùng id trong script.json = ghi đè từng trường cho tập đó (vd. đổi áo); nhân vật chỉ xuất hiện một tập thì khai báo trong script.json.
- `kind`: `chibi` (người, đầu to), `coconut` (quả tròn có mặt — Sọ Dừa, quả bí, viên đá…: đổi màu bằng `skin`), `emoji` (con vật/đồ vật biết nói: `emoji`, `size`, `faces`: hướng emoji vốn quay), `food` (món ăn có mặt, tay chân que: `food` = `pho` | `bun-bo` | `banh-mi` | `tra-sua` | `ca-phe` (cà phê sữa đá đội phin); tô phở/bún rộng → 2 món: scale ~1, 4 món: 0.72–0.8).
- chibi: `gender` m/f · `age` kid/young/old · `build` thin/normal/fat · `skin`, `hair` (màu) · `hair_style` short/long/bun/bald/topknot · `outfit` (áo), `outfit2` (quần/yếm), `trim` (viền, thắt lưng) · `hat`: `khan-xep`, `khan-mo-qua`, `non-la`, `mu-canh-chuon` (quan), `vo-dua`, `khan-vanh` + `hat_color` · `beard` mustache/goatee/full · `flower` (màu hoa cài tóc) · `cane` (gậy) · `scale`.
- chibi **hiện đại** (`style: modern`): nam = sơ mi có cổ + nẹp cúc (`tie` = màu cà vạt), nữ = áo + `bottom: skirt` (váy, lộ chân) hoặc `pants` (quần) · `pattern: dots` (đồ bộ chấm bi) · `glasses: true | "#màu gọng"` · `scarf: "#E53935"` (khăn quàng đỏ học sinh). Không có `style` = quần áo xưa (cổ tích).
- Một nhân vật có nhiều "hình dạng" (Sọ Dừa → chàng trai → quan trạng): khai báo mỗi dạng một id, dùng `morph` để biến hình có khói "bụp".
- **Giọng** (`voice`): 25 giọng VieNeu thật (`vs voices`: giới, vùng Bắc/Trung/Nam, phong cách, cao độ, tốc độ) → **mỗi nhân vật một giọng khác nhau**, ưu tiên khác giọng thay vì kéo cao độ. Gợi ý: ông già/quan — Thiền Tâm Đức, Đức Trí, Phạm Tuyên; bà già — Kim Thanh, Mỹ Duyên; chàng trai — Quốc Tuấn, Hải Đăng; cô gái — Trúc Ly, Ngọc Huyền, Đoan Trang; nhân vật hài — Adam bựa. Chưa có giọng trẻ em thật: dùng Thanh Bình / Trúc Ly / Quỳnh Anh + `pitch` (Hz, +30…+50) và `rate` nhanh; con vật nhỏ +40…+60Hz. `pitch` kéo cả giọng (kiểu hoạt hình), chỉ dùng cho trẻ con/con vật. Nghe thử: `vs say "câu" --voice "Thanh Bình" --rate 10 --pitch 40`.

### Cảnh
- `set` (phông): `lang-que` (nhà tranh, lũy tre), `dong-co` (đồng cỏ, ruộng, cây đa), `rung`, `nha-giau` (nhà gỗ mái ngói, đèn lồng), `cuoi` (đám cưới đỏ, chữ hỷ), `cung-dinh` (cung vua, cờ), `thuyen` (trên thuyền giữa biển, tự lắc lư), `bung-ca` (trong bụng cá), `dao` (đảo hoang, cây dừa), `bien` (bãi biển), **trong nhà hiện đại**: `ban-an` (mặt bàn gỗ — đồ ăn đứng trên bàn), `van-phong` (cửa sổ nhìn phố, bảng DEADLINE, bàn máy tính), `phong-ngu` (giường, đèn ngủ — hợp `night`), `phong-khach` (sofa, TV, đồng hồ). `time`: `day` | `sunset` | `night` (cửa sổ trong nhà đổi trời theo time).
- Cảnh liền nhau **cùng phông + cùng time** thì nối mạch: nhân vật đã có mặt đứng yên/đi tiếp từ vị trí cũ, không bật ra lại. Đổi phông → hiệu ứng mở/đóng vòng tròn.
- `cast[]`: `who`, `x` (0–100, vị trí ngang), `y` (% chiều cao mặt đất, mặc định 67), `scale`, `face` left/right (mặc định quay vào giữa), `mood`, `action`, `enter` (`pop` mặc định, `left`, `right`, `drop` rơi từ trên xuống, `rise`, `none`), `at` (lúc xuất hiện), `exit` left/right/pop + `exit_at`, `emote`, `hold` (emoji cầm tay: "🍚", "🔪"), `bubble` (chữ trong bong bóng, không đọc), `tag` (nhãn tên; tự hiện lần đầu nhân vật xuất hiện), `morph` {to, at}, `front` (vẽ đè lên người khác), `then` = các thay đổi giữa cảnh `[{at, mood, action, x, face, emote, hold, bubble}]` (đổi `x` = đi/lăn tới chỗ mới).
- `mood`: neutral, happy, sad, cry, angry (mặt đỏ, nghiến răng), surprised, smug (vênh váo), love (mắt tim), worried, sleepy.
- `action`: idle, walk, run, hop (nhảy tưng), bounce (nhún), shake (giậm dọa, giơ nắm đấm), tremble (run), wave, roll (lắc lư), spin, dance, cheer (reo hò), nod, float (lơ lửng), faint (ngã ngửa), fall (bị đẩy văng xuống).
- `emote` (trên đầu): heart, anger, sweat, surprise, shock, question, idea, sparkle, zzz, music, steam, dizzy — hoặc một emoji bất kỳ.
- `things[]`: `emoji` hoặc `text` (bảng vàng, "\n" xuống dòng), `x`, `y` (% khung), `size`, `at`, `until` (biến mất), `motion` (bob, spin, bounce, wiggle, sail, swim, fly, pulse, none), `enter` (pop/drop/none), `to_x`/`to_y` + `dur` (bay/trôi tới), `count` + `spread` (nhiều cái), `flip`, `front`. Đồ vật **không** nối mạch giữa cảnh: cảnh sau muốn giữ thì khai báo lại với `"enter": "none"`.
- `fx[]`: hearts, notes, money, sparkle, stars-up, confetti, rain, bubbles, splash, poof, shine (hào quang), dizzy, lightning, steam — `{name, at, x, y, dur}`.
- `camera`: zoom-in, zoom-out, close (cận cảnh tĩnh ×1.3 vào người đang nói — dùng cho hầu hết cảnh thoại 1–2 nhân vật), punch (giật vào, dùng cho câu chốt hài), pan-left, pan-right, shake.
- **Mốc thời gian theo lời**: mọi `at`/`exit_at`/`until` viết `"@chữ"` = đúng lúc giọng đọc nói chữ đó (`"@lợn béo"`, `"@đẩy+0.8"` = trễ 0,8 giây). Dùng cách này thay cho số giây đoán mò. Chữ xuất hiện nhiều lần → dùng cụm 2 chữ cho đúng chỗ.
- Âm thanh hiệu ứng **tự thêm** theo động tác (bật ra "pop", nhảy "boing", rơi "huýt", bụp khói, tõm nước, tiền "keng", pháo giấy "ta-da"…). Thêm tay: `sfx: [{name, at, gain}]` (pop, boing, whoosh, poof, ding, sparkle, splash, slide-down, slide-up, tada, thud, bonk, cash, sting). Tắt hết: `"sfx": false` ở gốc script.

### Bố cục khung dọc
- 2 nhân vật: x 30 / 70 · 3 nhân vật: 20 / 50 / 80 · 4 nhân vật: 14 / 35 / 58 / 84 với `scale` 0.85–0.9. Quả dừa rộng hơn người.
- Đồ vật "liệt kê" (sính lễ, quà) đặt hàng trên trời `y` 17–22 để không bị bong bóng thoại/nhân vật che; đồ trên mặt đất `y` 60–72.
- Phụ đề lời kể nằm ~76% chiều cao (dưới chân nhân vật). Lời thoại hiện trong bong bóng có tên người nói, bong bóng tự né đầu nhân vật khác.
- Cảnh 1: nhân vật chính + `hook` (chữ to tự hiện ở cảnh hoạt hình đầu tiên).

## Ảnh giới thiệu dàn nhân vật (để người dùng duyệt nhân vật)
**Ảnh nhận diện kênh**: `vs anh-kenh <kênh>` → `xuat-ban/<Tên kênh>/00 - Ảnh kênh/` gồm `anh-dai-dien.png`, `anh-bia-page.png`, `nhan-vat.png`. Lấy dàn nhân vật từ `characters` (mỗi nhân vật nên có `role` = mô tả ngắn) + mục `brand` trong hồ sơ: `tagline`, `bg: [màu sáng, màu đậm]`, `accent`, `deco` (emoji trang trí), `avatar: {who, mood, cy, zoom}` (cy = toạ độ điểm trên nhân vật đặt vào tâm ảnh: chibi ≈ -420/zoom 1.7, đồ ăn ≈ -205/zoom 2.25), `cast: [{who, mood, scale, hold}]` hoặc `{def: {...}}` cho nhân vật không có trong `characters`. Thêm/đổi nhân vật → chạy lại lệnh này.

Still `Cast` (1920x1080): props `{"title", "subtitle", "bg": ["#màu trên", "#màu dưới"], "items": [{"id", "def": {…CharDef…}, "name", "role", "mood", "hold"}]}`:
```bash
cd studio && node node_modules/@remotion/cli/remotion-cli.js still src/index.ts Cast out.png --props=<đường dẫn tuyệt đối>.json --log=error
```

## Kiểm tra nhanh một khung hình
```bash
cd studio && node node_modules/@remotion/cli/remotion-cli.js still src/index.ts Short out.png \
  --props=../projects/<dự án>/props.json --public-dir=../projects/<dự án> --frame=<giây×30> --log=error
```
(`vs props <dự án>` tạo lại props.json mà không render.)

## Nhịp & giữ chân người xem (người dùng chốt 19/12/2026 sau bản thử Đời Công Sở tập 10)
- **Ngắn, gọn**: 25–40 giây cho chuyện đời thường (Đời Công Sở, Nhà Có Bi, Đồ Ăn), 35–55 giây cho Thành Ngữ, Cổ Tích ≤ 60 giây/phần (dài thì chia phần). 9–12 cảnh. Lời kể gọn — mỗi cảnh kể 1 ý, không kể lại điều hình đã cho thấy.
- **Tốc độ giọng**: đã nâng sẵn trong hồ sơ kênh (+7%) — KHÔNG tự tăng thêm trong script (người dùng thấy +20% là quá nhanh).
- **Kể theo thứ tự** — KHÔNG mở bằng cảnh cuối rồi tua lại (người dùng thấy khó hiểu). Câu đầu vào thẳng xung đột/lời hứa/tình huống; `hook` là chữ to nêu tình huống (≤ 30 ký tự).
- **Máy quay**: cảnh thoại 1–2 nhân vật dùng `camera: "close"`; cảnh đông người để thường; câu chốt dùng `punch`. 4 nhân vật: x 18/39/61/82, `scale` 0.85 (tránh bị cắt mép khi punch).
- **Chữ trên màn hình (`things` dạng `text`) phải to**: cỡ chữ thật = `size` × 0.42 → chữ chính `size` 190–210, chữ phụ 130–150. Đặt `y` 14–22 (trên) hoặc 83–85 (dưới, không thấp hơn) — tránh vùng phụ đề ~76%.
- **Câu chốt cuối**: `camera: "punch"` + `sfx` "sting" + chữ to (vd. "NĂM NÀO CŨNG THẾ 😭") xuất hiện đúng chữ chốt.
- **Kêu gọi bình luận/tag bằng chữ trên màn hình** ở cảnh cuối (vd. "Tag đồng nghiệp\ntừng đi chuyến này 👇", size ~135, y 84) — không đọc thành lời; câu hỏi để vào `caption` + `pin_comment`.
- Đồ vật nhiều cái: khai báo từng cái riêng (x khác nhau) thay vì `count`.

## Viết cho vui
- Mỗi cảnh một "nhịp hài": phản ứng quá lố (ngã ngửa, mắt tim, mặt đỏ bốc khói), câu thoại ngắn kiểu đời thường, đối lập (kẻ xấu vênh váo → bị bẽ mặt).
- Hai cô chị/kẻ xấu: `smug` → `surprised` → `cry`; nhân vật hiền: `happy`/`love`. Đổi biểu cảm đúng chữ bằng `then` + `"@chữ"`.
- Kết: bài học 1 câu + hỏi "muốn nghe truyện nào tiếp?" để kéo bình luận.
- Nhân vật nói thì chỉ nói lời của mình — câu kể ("Thế là anh…") tách thành cảnh riêng không có `speaker` (giọng dẫn truyện).
- Nhân vật bay/được chở (chim quắp người…): đặt con chở cao hơn đầu người được chở (`y` nhỏ hơn ~25) để không che mặt.
- Video hoạt hình vẽ máy không cần nhãn "AI tạo ảnh như thật"; giọng đọc AI vẫn nên ghi "giọng đọc AI" nếu nền tảng yêu cầu.
