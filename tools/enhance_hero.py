"""Enhance the small hero photo (387x516) for a full-width background.

Steps: light JPEG-noise cleanup -> two 2x Lanczos enlargements, each followed by
an unsharp mask -> local contrast ("clarity") -> auto levels -> gentle colour lift.
Usage: python enhance_hero.py <source.jpg> <out_dir>
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance, ImageOps

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
im = Image.open(src).convert("RGB")

# 1. noise / JPEG block cleanup: blend a median-filtered copy (keeps edges better than blur)
med = im.filter(ImageFilter.MedianFilter(3))
im = Image.blend(im, med, 0.45)

# 2. enlarge 2x twice, sharpening after each step
for radius, pct in ((1.2, 95), (1.6, 60)):
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=radius, percent=pct, threshold=2))

# 3. clarity: large-radius, low-amount unsharp = local contrast
im = im.filter(ImageFilter.UnsharpMask(radius=24, percent=35, threshold=0))

# 4. levels + colour
im = ImageOps.autocontrast(im, cutoff=(0.6, 0.4))
im = ImageEnhance.Contrast(im).enhance(1.06)
im = ImageEnhance.Color(im).enhance(1.12)

# 5. final fine sharpen at output size
im = im.filter(ImageFilter.UnsharpMask(radius=0.8, percent=40, threshold=3))

im.save(out / "hero-floor-enhanced.webp", "WEBP", quality=88, method=6)
im.save(out / "hero-floor-enhanced.jpg", "JPEG", quality=90)

# before (plain 4x stretch, as a browser would show it) for comparison
before = Image.open(src).convert("RGB")
before.resize((before.width * 4, before.height * 4), Image.BILINEAR).save(out / "hero-floor-before.jpg", "JPEG", quality=90)

# side-by-side crop detail for checking (centre area)
def crop(p):
    i = Image.open(p).convert("RGB"); w, h = i.size
    return i.crop((int(w * .3), int(h * .35), int(w * .7), int(h * .65)))
a, b = crop(out / "hero-floor-before.jpg"), crop(out / "hero-floor-enhanced.jpg")
pair = Image.new("RGB", (a.width * 2 + 20, a.height), (255, 255, 255))
pair.paste(a, (0, 0)); pair.paste(b, (a.width + 20, 0))
pair.thumbnail((1400, 1400)); pair.save(out / "compare-detail.jpg", quality=85)

for f in sorted(out.iterdir()):
    print(f.name, Image.open(f).size, f.stat().st_size // 1024, "KB")
