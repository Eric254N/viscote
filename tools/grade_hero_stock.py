"""Grade the Unsplash hall photo toward VisCote's brand blue (#1d2bd8 / navy #0c1e3a).
Shifts the cyan floor toward a deeper royal blue, adds depth and contrast, keeps the yellow line.
Usage: python grade_stock.py <src.jpg> <out_dir>
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

src, out = Path(sys.argv[1]), Path(sys.argv[2])
im = Image.open(src).convert("RGB")
hsv = np.asarray(im.convert("HSV")).astype(np.float32)
h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
# PIL hue 0-255. Cyan/light blue ~ 128-160 -> push toward royal blue ~ 165 (≈233°)
mask = ((h > 115) & (h < 175)).astype(np.float32)
mask = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
target = 165.0
h2 = h + (target - h) * 0.75 * mask
s2 = np.clip(s + (60 * mask) * (s / 255 + .4), 0, 255)
v2 = np.clip(v * (1 - 0.18 * mask), 0, 255)  # deepen the blue
g = Image.fromarray(np.stack([h2, s2, v2], -1).astype(np.uint8), "HSV").convert("RGB")
g = ImageEnhance.Contrast(g).enhance(1.12)
g = ImageEnhance.Brightness(g).enhance(0.96)
g = g.filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2))

W, H = g.size
# wide hero: 16:9, keep the yellow line near the bottom
ch = round(W * 9 / 16); top = H - ch
wide = g.crop((0, top, W, H)).resize((2400, 1350), Image.LANCZOS)
wide.save(out / "stock-wide.webp", "WEBP", quality=86, method=6)
wide.save(out / "stock-wide.jpg", quality=90)
# phone: 3:4 portrait from the centre
cw = round(H * 3 / 4); left = (W - cw) // 2
tall = g.crop((left, 0, left + cw, H)).resize((1200, 1600), Image.LANCZOS)
tall.save(out / "stock-tall.webp", "WEBP", quality=86, method=6)
# before/after preview
orig = im.crop((0, top, W, H)).resize((1200, 675), Image.LANCZOS)
pair = Image.new("RGB", (2420, 675), "white"); pair.paste(orig, (0, 0)); pair.paste(wide.resize((1200, 675), Image.LANCZOS), (1220, 0))
pair.thumbnail((1400, 1400)); pair.save(out / "stock-compare.jpg", quality=85)
for f in ("stock-wide.webp", "stock-tall.webp"):
    print(f, Image.open(out / f).size, (out / f).stat().st_size // 1024, "KB")
