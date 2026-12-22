"""Builds assets/img/share-card-v3.jpg (1200x630): the preview card shown when the site is shared
on WhatsApp, LinkedIn, Facebook or X. Those apps keep old pictures, so give a changed card a new
file name here and in tools/pages.py. Run from the site folder:  python tools/make_og.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
W, H = 1200, 630
NAVY, RED, BLUE = (12, 30, 58), (155, 28, 31), (29, 43, 216)


def font(names, size):
    for n in names:
        try:
            return ImageFont.truetype(n, size)
        except OSError:
            continue
    return ImageFont.load_default()


bold = ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf", "DejaVuSans-Bold.ttf"]
regular = ["C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf", "DejaVuSans.ttf"]

card = Image.new("RGB", (W, H), NAVY)

# Right side: the home page's first slide, cover-cropped, fading into navy on the left
photo = Image.open(ROOT / "assets/img/hero-hall.webp").convert("RGB")
pw, ph = 700, H
scale = max(pw / photo.width, ph / photo.height)
photo = photo.resize((round(photo.width * scale), round(photo.height * scale)), Image.LANCZOS)
left, top = (photo.width - pw) // 2, (photo.height - ph) // 2
photo = photo.crop((left, top, left + pw, top + ph))
fade = Image.new("L", (pw, ph))
fd = ImageDraw.Draw(fade)
for x in range(pw):
    fd.line([(x, 0), (x, ph)], fill=min(255, int(255 * (x / 260))))
card.paste(photo, (W - pw, 0), fade)

d = ImageDraw.Draw(card)
# Brand diagonal from the company profile banner (blue sliver + red band), bottom-right
d.polygon([(W - 150, H), (W - 120, H - 120), (W - 105, H - 120), (W - 135, H)], fill=BLUE)
d.polygon([(W - 120, H), (W - 90, H - 120), (W, H - 120), (W, H)], fill=RED)

# White plate with the real logo mark + wordmark
plate = Image.new("RGB", (470, 120), "white")
mark = Image.open(ROOT / "assets/img/logo-mark.webp").convert("RGBA")
mark.thumbnail((70, 92), Image.LANCZOS)
word = Image.open(ROOT / "assets/img/wordmark.png").convert("RGBA")
word.thumbnail((350, 88), Image.LANCZOS)
plate.paste(mark, (22, (120 - mark.height) // 2), mark)
plate.paste(word, (22 + mark.width + 16, (120 - word.height) // 2), word)
pm = Image.new("L", plate.size, 0)
ImageDraw.Draw(pm).rounded_rectangle([0, 0, plate.width - 1, plate.height - 1], 14, fill=255)
card.paste(plate, (60, 56), pm)

# Slogan, the four services and the web address
f1 = font(bold, 62)
d.text((60, 214), "Engineering", font=f1, fill="white")
d.text((60, 284), "reimagined...", font=f1, fill="white")
f2, y = font(bold, 25), 384
for line in ["Resin Flooring", "Industrial Concrete Flooring & Screeds", "Waterproofing Systems", "Premium Paint Works"]:
    d.text((62, y), line, font=f2, fill=(222, 228, 245))
    y += 37
d.text((62, 552), "viscoteengineering.co.ke", font=font(bold, 25), fill=(159, 176, 255))

out = ROOT / "assets/img/share-card-v3.jpg"
card.save(out, "JPEG", quality=86, optimize=True, progressive=True)
print(f"wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")
