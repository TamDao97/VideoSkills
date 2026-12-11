# VideoSkills

Bộ skill Claude Code + công cụ dựng video ngắn tự động (9:16) cho kênh TikTok/Facebook tiếng Việt.

- **Kể chuyện**: kịch bản → giọng đọc Edge TTS → ảnh AI tạo trên máy (LCM Dreamshaper v7, MIT) / Pexels → Remotion → bìa + caption.
- **Motion**: chữ động, top list, con số, trích dẫn, gạch đầu dòng — Remotion.
- **Reup**: Whisper nhận dạng lời gốc, Claude dịch + viết hook, Edge TTS lồng tiếng, tách nhạc nền (UVR), làm mờ phụ đề gốc (OCR), Remotion vẽ phụ đề theo kênh.

Hướng dẫn sử dụng: [HuongDan.md](HuongDan.md) · Quy trình cho Claude: [CLAUDE.md](CLAUDE.md) · Skill: `.claude/skills/`

Cài đặt: `CaiDat.bat`. Dòng lệnh: `vs.bat --help` (hoặc `.venv\Scripts\python -m vs --help`).
