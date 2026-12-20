"""CURRENT HERO PHOTO: made with AI upscaling, not this script (20 Dec 2026).
The live hero-floor.webp / hero-floor-tall.webp were upscaled 4x with Real-ESRGAN
(realesrgan-ncnn-vulkan, official xinntao/Real-ESRGAN release v0.2.5.0, model realesrgan-x4plus):
    realesrgan-ncnn-vulkan.exe -i 6.jpg -o hero-ai-x4.png -n realesrgan-x4plus -s 4
then colour x1.10, contrast x1.05, gentle unsharp (r1.0, 30%), and a 16:9 crop from 30% down for the wide version.
This script is the classic (non-AI) fallback.
"""
"""Stronger edit of the small hero photo (387x516).

1. edge-preserving smoothing (numpy bilateral-style) to remove JPEG blocks without blurring edges
2. enlarge 2x three times (8x) with Lanczos, edge sharpening after each pass, then down to 4x:
   supersampling makes edges crisper than a straight 4x enlarge
3. multi-scale detail boost (fine, mid, large "clarity")
4. levels, contrast, colour; mild dehaze
5. very fine grain so the eye reads texture rather than blur
Usage: python enhance_hero2.py <source.jpg> <out_dir>
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance, ImageOps

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
im = Image.open(src).convert("RGB")


def bilateral(img, radius=2, sigma_s=1.6, sigma_r=18.0):
    a = np.asarray(img).astype(np.float32)
    lum = a.mean(axis=2)
    acc = np.zeros_like(a); wsum = np.zeros(lum.shape, np.float32)
    pad = np.pad(a, ((radius, radius), (radius, radius), (0, 0)), mode="edge")
    padl = np.pad(lum, radius, mode="edge")
    h, w = lum.shape
    for dy in range(-radius, radius + 1):
        for dx in range(-radius, radius + 1):
            sh = pad[radius + dy:radius + dy + h, radius + dx:radius + dx + w]
            shl = padl[radius + dy:radius + dy + h, radius + dx:radius + dx + w]
            wgt = np.exp(-(dx * dx + dy * dy) / (2 * sigma_s ** 2)) * np.exp(-((shl - lum) ** 2) / (2 * sigma_r ** 2))
            acc += sh * wgt[..., None]; wsum += wgt
    return Image.fromarray(np.clip(acc / wsum[..., None], 0, 255).astype(np.uint8))


im = bilateral(im)

for radius, pct in ((1.0, 120), (1.4, 90), (2.0, 70)):
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=radius, percent=pct, threshold=1))
im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)  # 8x -> 4x supersampled

im = im.filter(ImageFilter.UnsharpMask(radius=1.0, percent=70, threshold=2))   # fine
im = im.filter(ImageFilter.UnsharpMask(radius=4, percent=45, threshold=1))     # mid
im = im.filter(ImageFilter.UnsharpMask(radius=30, percent=40, threshold=0))    # clarity

im = ImageOps.autocontrast(im, cutoff=(1.0, 0.5))
im = ImageEnhance.Contrast(im).enhance(1.10)
im = ImageEnhance.Color(im).enhance(1.18)
im = ImageEnhance.Brightness(im).enhance(1.02)

a = np.asarray(im).astype(np.float32)
rng = np.random.default_rng(7)
grain = rng.normal(0, 3.2, a.shape[:2])[..., None]
im = Image.fromarray(np.clip(a + grain, 0, 255).astype(np.uint8))

w, h = im.size
im.save(out / "v2-tall.webp", "WEBP", quality=90, method=6)
top = round(h * 0.30); wide = im.crop((0, top, w, top + round(w * 9 / 16)))
wide.save(out / "v2-wide.webp", "WEBP", quality=90, method=6)
wide.save(out / "v2-wide.jpg", "JPEG", quality=92)

# compare centre detail: previous edit (left) vs v2 (right)
prev = Image.open(out / "hero-floor-enhanced-wide.jpg").convert("RGB")
def crop(i):
    W, H = i.size; return i.crop((int(W * .25), int(H * .1), int(W * .65), int(H * .6)))
p, n = crop(prev), crop(wide)
pair = Image.new("RGB", (p.width * 2 + 20, p.height), "white"); pair.paste(p, (0, 0)); pair.paste(n, (p.width + 20, 0))
pair.thumbnail((1400, 1400)); pair.save(out / "compare-v2.jpg", quality=88)
for f in ("v2-tall.webp", "v2-wide.webp"):
    print(f, Image.open(out / f).size, (out / f).stat().st_size // 1024, "KB")
