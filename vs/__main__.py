"""Dòng lệnh VideoSkills:  .venv\\Scripts\\python -m vs <lệnh> ...   (hoặc vs.bat <lệnh>)

  check                         kiểm tra máy đã đủ công cụ chưa
  kenh                          liệt kê hồ sơ kênh
  history <kênh>                các video đã làm của kênh (tránh trùng đề tài)
  theme <kênh>                  xem trước màu/font/phụ đề của kênh (ảnh ghép)
  say "<câu>" [--voice V] [--rate N]   nghe thử giọng đọc (tạo file wav)
  new <kênh> <tên-ngắn>         tạo thư mục dự án mới (in ra đường dẫn)
  review <dự án>                kiểm tra kịch bản + in bản tóm tắt để duyệt
  build <dự án> [...]           dựng video hoàn chỉnh (giọng, hình, render, bìa, caption, kiểm tra)
  props <dự án>                 chỉ làm giọng đọc + hình + props.json (chưa render)
  render <dự án>                chỉ render lại từ props.json có sẵn
  qa <video>                    kiểm tra một video bất kỳ + ảnh ghép khung hình
  img "<prompt>" [--seed N]     tạo thử 1 ảnh AI
  voices                        các giọng đọc tiếng Việt
  stock "<từ khóa>" [--kind video|photo] [--src pixabay|pexels]   xem trước ảnh/video trong kho miễn phí (ảnh ghép + mã để chọn)
  reup start <kênh> <link|file> ... [--lang zh]   tải video, nhận dạng lời gốc, tách nhạc nền, đo giọng → segments.json + khung.jpg
  reup khung <dự án> [id câu ...]     ảnh ghép khung hình (cả video, hoặc lúc các câu được chọn) để xem ai đang nói
  reup cut <dự án> <a-b> [<a-b> ...]  cắt video dài thành các phần (giây hoặc phút:giây, vd 0-75 1:15-2:30)
  reup review <dự án>                 in bản dịch (vi.json + meta.json) để duyệt
  reup build <dự án> [...]            lồng tiếng + tách nhạc nền + làm mờ phụ đề gốc + render → xuat-ban/
  anh-kenh <kênh> [...]         vẽ ảnh đại diện + ảnh bìa Page + ảnh dàn nhân vật (kênh hoạt hình) → xuat-ban/<Tên kênh>/00 - Ảnh kênh/
  dang [--khong-mo]             mở trang quản lý đăng bài + số liệu tất cả kênh (hoặc bấm đúp DangBai.bat)
  open [đường dẫn]              mở thư mục trong Explorer (mặc định: xuat-ban)
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

from .paths import CONFIG_FILE, PROJECTS, ROOT, STUDIO, config


def _project(name: str) -> Path:
    p = Path(name)
    for cand in (p, PROJECTS / name):
        if (cand / "script.json").exists() or (cand / "job.json").exists() or cand.is_dir():
            return cand.resolve()
    raise SystemExit(f"Không thấy dự án '{name}' (tìm trong {PROJECTS})")


def _slug(text: str) -> str:
    import unicodedata

    t = unicodedata.normalize("NFD", text.lower()).replace("đ", "d")
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:40] or "video"


def cmd_check(_):
    ok = True

    def line(good, label, hint=""):
        nonlocal ok
        ok &= bool(good)
        print(f"  {'✅' if good else '❌'} {label}{'' if good else '  → ' + hint}")

    print("VideoSkills — kiểm tra máy:")
    line(shutil.which("ffmpeg"), "FFmpeg", "winget install Gyan.FFmpeg")
    line(shutil.which("node"), "Node.js", "winget install OpenJS.NodeJS.LTS")
    line((STUDIO / "node_modules" / "@remotion" / "cli").exists(), "Remotion (studio/node_modules)", "chạy CaiDat.bat")
    try:
        import vieneu  # noqa: F401
        from .paths import MODELS

        have = any((MODELS / "hf").glob("models--pnnbao-ump--VieNeu-TTS-v3-Turbo/snapshots/*/*"))
        print(f"  ✅ Giọng đọc VieNeu (25 giọng){'' if have else ' — mô hình (~580 MB) sẽ tự tải lần đầu'}")
    except ImportError:
        line(False, "Giọng đọc VieNeu", "chạy CaiDat.bat")
    from . import imggen
    line(imggen.is_ready(), f"Mô hình ảnh AI ({config()['image_model']})", "python -m vs img \"test\" sẽ tự tải (~4.3 GB)")
    cfg = config()
    for name, k in (("Pixabay", "pixabay_api_key"), ("Pexels", "pexels_api_key")):
        print(f"  {'✅' if cfg.get(k) else '➖'} {name} API key"
              f"{'' if cfg.get(k) else ' (không bắt buộc — thêm vào config.local.yaml để dùng ảnh/video thật)'}")
    try:
        import faster_whisper, onnxruntime, rapidocr, yt_dlp  # noqa: F401
        from . import asr
        have = any(asr.MODEL_DIR.glob("models--*large-v3-turbo*/snapshots/*/model.bin"))
        print(f"  ✅ Reup (yt-dlp, Whisper, tách giọng, OCR){'' if have else ' — mô hình nhận dạng giọng (~1,6 GB) sẽ tự tải lần đầu'}")
    except ImportError:
        line(False, "Reup (yt-dlp, Whisper, tách giọng, OCR)", "chạy CaiDat.bat")
    from . import profile
    slugs = profile.list_slugs()
    print(f"  {'✅' if slugs else '➖'} Hồ sơ kênh: {', '.join(slugs) or 'chưa có (dùng skill tao-kenh)'}")
    sys.exit(0 if ok else 1)


def cmd_kenh(_):
    from . import profile

    for s in profile.list_slugs():
        p = profile.load(s)
        n = len(profile.mau_videos(s))
        print(f"- {s}: {p['name']} | {', '.join(p['formats'])} | {p['niche']} | video mẫu: {n} (assets/mau/{s})")


def cmd_history(a):
    from . import extras

    rows = extras.history(a.channel)
    if not rows:
        print(f"Kênh {a.channel} chưa có video nào.")
    for r in rows:
        print(f"{r['date']}  [{r.get('format', '?'):9}] {'✅' if r.get('done') else '⏳'} {r.get('title', '')}  ({r['project']})")


def cmd_theme(a):
    from . import extras

    print(extras.theme_preview(a.channel))


def cmd_say(a):
    from . import extras

    print(extras.say(a.text, a.voice, a.rate, a.pitch))


def cmd_new(a):
    from . import profile

    profile.load(a.channel)
    mau = profile.mau_videos(a.channel)
    if mau:
        print(f"Video mẫu của kênh ({len(mau)}): " + ", ".join(f.name for f in mau), file=sys.stderr)
    proj = PROJECTS / f"{time.strftime('%Y-%m-%d')}_{a.channel}_{_slug(a.name)}"
    proj.mkdir(parents=True, exist_ok=True)
    print(proj)


def cmd_review(a):
    from . import script

    for p in a.projects:
        print(script.summary(_project(p)))
        print()


def cmd_build(a):
    from . import build

    results, normal = {}, []
    for p in a.projects:
        proj = _project(p)
        if (proj / "job.json").exists() and not (proj / "script.json").exists():
            from . import reup
            print(f"===== {proj.name} =====")
            try:
                results[proj.name] = reup.build(proj)
            except SystemExit as e:
                print(f"❌ {proj.name}: {e}")
                results[proj.name] = {"error": str(e)}
        else:
            normal.append(proj)
    if normal:  # dựng theo lô: giọng + hình cho tất cả trước, giải phóng RAM, rồi mới render
        results.update(build.build_many(normal))
    print("\nKẾT QUẢ:")
    print(json.dumps(results, ensure_ascii=False, indent=1))


def cmd_props(a):
    from . import build

    proj = _project(a.project)
    if (proj / "job.json").exists() and not (proj / "script.json").exists():
        from . import reup
        reup.make_props(proj)
    else:
        build.make_props(proj)


def cmd_render(a):
    from . import build, qa

    proj = _project(a.project)
    if (proj / "job.json").exists() and not (proj / "script.json").exists():
        from . import reup
        reup.render(proj)
    else:
        build.render(proj)
    print(json.dumps(qa.check(proj / "render.mp4", proj / "qa.jpg"), ensure_ascii=False, indent=1))
    if (proj / "job.json").exists() and not (proj / "script.json").exists():
        from . import reup
        print(json.dumps(reup.publish(proj), ensure_ascii=False, indent=1))
    else:
        print(json.dumps(build.publish(proj), ensure_ascii=False, indent=1))


def cmd_qa(a):
    from . import qa

    v = Path(a.video).resolve()
    print(json.dumps(qa.check(v, v.with_name(v.stem + "_qa.jpg")), ensure_ascii=False, indent=1))


def cmd_img(a):
    from . import imggen

    out = Path(a.out) if a.out else ROOT / "projects" / "_thu-anh" / f"{_slug(a.prompt)}_{a.seed}.png"
    print(imggen.generate(a.prompt, out, seed=a.seed))


def cmd_stock(a):
    from . import visuals

    provs = (a.src,) if a.src else visuals.PROVIDERS
    if not any(visuals.has_key(x) for x in provs):
        raise SystemExit("Chưa có key kho ảnh nào. Thêm pixabay_api_key / pexels_api_key vào config.local.yaml")
    out = ROOT / "projects" / "_kho" / f"{_slug(a.query)}_{a.kind}.jpg"
    cands = visuals.contact_sheet(a.query, a.kind, out, n=a.n, providers=provs)
    for c in cands:
        orient = "dọc" if c["h"] > c["w"] else "ngang"
        dur = f" {c['duration']:.0f}s" if c["kind"] == "video" else ""
        print(f"  {c['provider']}:{c['id']:<10} {orient:5} {c['w']}x{c['h']}{dur}  {c['tags'][:60]}")
    print(f"Ảnh ghép: {out}" if cands else "Không có kết quả.")


def cmd_voices(_):
    from .tts import EDGE_VOICES, VIENEU_VOICES

    print("Giọng VieNeu (chạy trên máy, khuyên dùng):")
    for k, v in VIENEU_VOICES.items():
        print(f"  {k:14s} {v}")
    from .tts import CLONES

    clones = sorted(p.stem for p in CLONES.glob("*.*")) if CLONES.exists() else []
    print("Giọng nhân bản (assets/voices/): " + (", ".join(clones) or "chưa có"))
    print("Giọng Edge (cần mạng, chỉ 2 giọng):")
    for k, v in EDGE_VOICES.items():
        print(f"  {k}  —  {v}")


def cmd_reup(a):
    from . import reup

    if a.action == "start":
        if len(a.args) < 2:
            raise SystemExit("Cách dùng: reup start <kênh> <link hoặc file> ...")
        for p in reup.start(a.args[1:], a.args[0], lang=a.lang):
            print(p)
        return
    if not a.args:
        raise SystemExit(f"Cách dùng: reup {a.action} <dự án>")
    if a.action == "cut":
        if len(a.args) < 2 or not all("-" in r for r in a.args[1:]):
            raise SystemExit("Cách dùng: reup cut <dự án> <từ-đến> [<từ-đến> ...]   vd: reup cut X 0-75 1:15-2:30")
        for p in reup.cut(_project(a.args[0]), a.args[1:]):
            print(p)
    elif a.action == "khung":
        print(reup.frames_for(_project(a.args[0]), [int(x) for x in a.args[1:]] or None))
    elif a.action == "review":
        for p in a.args:
            print(reup.review(_project(p)))
            print()
    elif a.action == "build":
        results = {}
        for p in a.args:
            proj = _project(p)
            print(f"===== {proj.name} =====")
            try:
                results[proj.name] = reup.build(proj)
            except SystemExit as e:
                print(f"❌ {proj.name}: {e}")
                results[proj.name] = {"error": str(e)}
        print("\nKẾT QUẢ:")
        print(json.dumps(results, ensure_ascii=False, indent=1))


def cmd_anh_kenh(a):
    from . import anh_kenh

    for slug in a.channels:
        print(f"Ảnh kênh {slug}:")
        print(anh_kenh.make(slug))


def cmd_open(a):
    target = Path(a.path) if a.path else ROOT / "xuat-ban"
    target.mkdir(parents=True, exist_ok=True) if not a.path else None
    subprocess.Popen(["explorer", str(target.resolve())])


def cmd_dang(a):
    from .dang import web

    web.serve(open_browser=not a.khong_mo)


def main():
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", line_buffering=True)  # in tiến độ ngay cả khi chạy nền
        except AttributeError:
            pass
    ap = argparse.ArgumentParser(prog="vs", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("check").set_defaults(fn=cmd_check)
    sub.add_parser("kenh").set_defaults(fn=cmd_kenh)
    for name, fn in (("history", cmd_history), ("theme", cmd_theme)):
        p = sub.add_parser(name)
        p.add_argument("channel")
        p.set_defaults(fn=fn)
    p = sub.add_parser("say")
    p.add_argument("text")
    p.add_argument("--voice", default="Thiện Minh", help="tên giọng (vs voices)")
    p.add_argument("--rate", type=int, default=0, help="%% nhanh/chậm hơn, vd. 10 hoặc -10")
    p.add_argument("--pitch", type=int, default=0, help="(chỉ giọng Edge) cao độ Hz")
    p.set_defaults(fn=cmd_say)
    p = sub.add_parser("new")
    p.add_argument("channel")
    p.add_argument("name")
    p.set_defaults(fn=cmd_new)
    p = sub.add_parser("review")
    p.add_argument("projects", nargs="+")
    p.set_defaults(fn=cmd_review)
    p = sub.add_parser("build")
    p.add_argument("projects", nargs="+")
    p.set_defaults(fn=cmd_build)
    for name, fn in (("props", cmd_props), ("render", cmd_render)):
        p = sub.add_parser(name)
        p.add_argument("project")
        p.set_defaults(fn=fn)
    p = sub.add_parser("qa")
    p.add_argument("video")
    p.set_defaults(fn=cmd_qa)
    p = sub.add_parser("img")
    p.add_argument("prompt")
    p.add_argument("--seed", type=int, default=0)
    p.add_argument("--out")
    p.set_defaults(fn=cmd_img)
    sub.add_parser("voices").set_defaults(fn=cmd_voices)
    p = sub.add_parser("stock")
    p.add_argument("query")
    p.add_argument("--kind", choices=["video", "photo"], default="video")
    p.add_argument("--src", choices=["pixabay", "pexels"])
    p.add_argument("--n", type=int, default=12)
    p.set_defaults(fn=cmd_stock)
    p = sub.add_parser("reup")
    p.add_argument("action", choices=["start", "khung", "cut", "review", "build"])
    p.add_argument("args", nargs="*")
    p.add_argument("--lang", help="(start) ngôn ngữ gốc nếu biết: zh, en, ko, ja… (mặc định tự nhận)")
    p.set_defaults(fn=cmd_reup)
    p = sub.add_parser("anh-kenh")
    p.add_argument("channels", nargs="+")
    p.set_defaults(fn=cmd_anh_kenh)
    p = sub.add_parser("dang")
    p.add_argument("--khong-mo", action="store_true", help="không tự mở trình duyệt")
    p.set_defaults(fn=cmd_dang)
    p = sub.add_parser("open")
    p.add_argument("path", nargs="?")
    p.set_defaults(fn=cmd_open)
    a = ap.parse_args()
    if not CONFIG_FILE.exists():
        CONFIG_FILE.write_text("# Cấu hình riêng của máy này (không đưa lên git)\n"
                               "pixabay_api_key: \"\"  # tùy chọn: https://pixabay.com/api/docs/ (miễn phí)\n"
                               "pexels_api_key: \"\"   # tùy chọn: https://www.pexels.com/api/ (miễn phí)\n"
                               "cookies_file: \"\"     # tùy chọn: cookies.txt khi tải video cần đăng nhập\n", "utf-8")
    a.fn(a)


if __name__ == "__main__":
    main()
