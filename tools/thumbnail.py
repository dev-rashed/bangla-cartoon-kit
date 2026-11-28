#!/usr/bin/env python3
"""thumbnail.py <still.jpg> <out.jpg> "<big Bangla title>" ["<small line>"] [--size 1280x720] [--accent #FFD43B]

Builds a YouTube / Facebook thumbnail from a still of the video (a vertical 1080x1920 frame works):
blurred fill of the same frame behind, the sharp frame on the right, the title in large outlined Bangla on the left.
Bangla shaping uses Pillow's raqm layout (checked at start), with the kit's Baloo Da 2 / Hind Siliguri fonts.
Default 1280x720 (YouTube); use --size 1080x1920 for a Shorts/Reels cover, 1200x630 for a Facebook link image.
"""
import argparse, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont, features

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "..", "fonts")

def font(name, size):
    f = ImageFont.truetype(os.path.join(FONTS, name), size, layout_engine=ImageFont.Layout.RAQM)
    try: f.set_variation_by_axes([800])
    except Exception: pass
    return f

def wrap(draw, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if draw.textlength(t, font=f) <= maxw or not cur: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("still"); ap.add_argument("out"); ap.add_argument("title"); ap.add_argument("sub", nargs="?", default="")
    ap.add_argument("--size", default="1280x720"); ap.add_argument("--accent", default="#FFD43B")
    a = ap.parse_args()
    if not features.check("raqm"): sys.exit("Pillow has no raqm: Bangla would render broken. pip install --break-system-packages 'pillow>=10' (with libraqm)")
    W, H = map(int, a.size.lower().split("x"))
    src = Image.open(a.still).convert("RGB")
    # background: cover-fill, blurred and darkened
    s = max(W / src.width, H / src.height)
    bg = src.resize((int(src.width * s) + 1, int(src.height * s) + 1)).crop((0, 0, W, H)).filter(ImageFilter.GaussianBlur(18))
    bg = Image.blend(bg, Image.new("RGB", (W, H), "#1a1020"), 0.35)
    portrait = H > W
    if not portrait:  # sharp frame on the right, full height
        fh = H; fw = int(src.width * fh / src.height)
        fr = src.resize((fw, fh)); x0 = W - fw - int(W * 0.03)
        d = ImageDraw.Draw(bg); d.rectangle([x0 - 8, -10, x0 + fw + 8, H + 10], fill="#241726")
        bg.paste(fr, (x0, 0)); text_w = x0 - int(W * 0.08); tx = int(W * 0.045)
    else:
        bg = src.resize((W, H)); text_w = int(W * 0.86); tx = int(W * 0.07)
    d = ImageDraw.Draw(bg)
    size = int(H * (0.16 if not portrait else 0.075))
    for _ in range(12):  # shrink until the title fits in at most 3 lines
        f = font("BalooDa2.ttf", size); lines = wrap(d, a.title, f, text_w)
        if len(lines) <= 3: break
        size = int(size * 0.9)
    lh = int(size * 1.12); block = lh * len(lines) + (int(size * 0.55) if a.sub else 0)
    y = (H - block) // 2 if not portrait else int(H * 0.08)
    for i, ln in enumerate(lines):
        d.text((tx, y), ln, font=f, fill="#FFFFFF" if i else a.accent, stroke_width=max(4, size // 11), stroke_fill="#241726")
        y += lh
    if a.sub:
        fs = font("HindSiliguri-Bold.ttf", int(size * 0.42))
        d.text((tx, y + int(size * 0.08)), a.sub, font=fs, fill="#FFFFFF", stroke_width=max(3, size // 18), stroke_fill="#241726")
    bg.save(a.out, quality=92)
    print("wrote", a.out, f"{W}x{H}", os.path.getsize(a.out) // 1024, "KB")

if __name__ == "__main__":
    main()
