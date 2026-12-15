"""Tạo ảnh minh họa bằng AI ngay trên máy (CPU), mô hình LCM Dreamshaper v7 (giấy phép MIT, dùng thương mại được).

Mỗi ảnh ~4 bước khử nhiễu; ảnh được lưu theo mã băm của prompt nên tạo lại cùng prompt sẽ dùng ảnh cũ.
"""
import hashlib
import os
import time
from pathlib import Path

from .paths import MODELS, config

WIDTH, HEIGHT = 576, 1024  # khung dọc 9:16, Remotion phóng lên 1080x1920
ALLOW = [
    "model_index.json", "scheduler/*", "tokenizer/*", "feature_extractor/*",
    "text_encoder/config.json", "text_encoder/model.safetensors",
    "unet/config.json", "unet/diffusion_pytorch_model.safetensors",
    "vae/config.json", "vae/diffusion_pytorch_model.safetensors",
]

_pipe = None


def model_dir() -> Path:
    return MODELS / config()["image_model"].replace("/", "__")


def is_ready() -> bool:
    d = model_dir()
    return (d / "unet" / "diffusion_pytorch_model.safetensors").exists() and (d / "model_index.json").exists()


def download(log=print):
    import os

    from huggingface_hub import constants as hf_constants
    from huggingface_hub import snapshot_download

    # giọng đọc VieNeu có thể đã bật chế độ không mạng (HF_HUB_OFFLINE) trong cùng tiến trình → tắt để tải mô hình ảnh
    os.environ["HF_HUB_OFFLINE"] = "0"
    hf_constants.HF_HUB_OFFLINE = False
    repo = config()["image_model"]
    log(f"Đang tải mô hình tạo ảnh {repo} (~4.3 GB, chỉ tải một lần)…")
    snapshot_download(repo, local_dir=str(model_dir()), allow_patterns=ALLOW)
    log("Tải mô hình xong.")


def _load(log=print):
    global _pipe
    if _pipe is not None:
        return _pipe
    if not is_ready():
        download(log)
    import torch
    import transformers
    from diffusers import DiffusionPipeline
    from diffusers.utils import logging as dlog

    dlog.set_verbosity_error()
    dlog.disable_progress_bar()
    transformers.logging.set_verbosity_error()
    transformers.logging.disable_progress_bar()

    torch.set_num_threads(os.cpu_count() or 8)  # đo trên Ryzen 7 5700G: 16 luồng nhanh hơn 8 luồng ~25%
    t0 = time.time()
    _pipe = DiffusionPipeline.from_pretrained(str(model_dir()), safety_checker=None, requires_safety_checker=False)
    _pipe.to("cpu")
    _pipe.set_progress_bar_config(disable=True)
    log(f"Đã nạp mô hình tạo ảnh ({time.time() - t0:.0f}s)")
    return _pipe


def out_path(folder: Path, prompt: str, seed: int, w: int, h: int) -> Path:
    key = hashlib.sha1(f"{config()['image_model']}|{prompt}|{seed}|{w}x{h}".encode("utf-8")).hexdigest()[:12]
    return folder / f"ai_{key}.png"


def generate(prompt: str, out: Path, *, seed: int = 0, steps: int = 4, w: int = WIDTH, h: int = HEIGHT, log=print) -> Path:
    if out.exists():
        return out
    import torch

    pipe = _load(log)
    t0 = time.time()
    gen = torch.Generator("cpu").manual_seed(seed)
    img = pipe(prompt=prompt, num_inference_steps=steps, guidance_scale=8.0, width=w, height=h,
               generator=gen, output_type="pil").images[0]
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out)
    log(f"  ảnh AI {out.name} ({time.time() - t0:.0f}s): {prompt[:70]}")
    return out
