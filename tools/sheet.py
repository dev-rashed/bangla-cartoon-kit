#!/usr/bin/env python3
"""sheet.py <frames_dir> <out.jpg> [cols]: contact sheet of every jpg in a folder, labelled with frame numbers."""
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
fs = sorted(glob.glob(os.path.join(d, "*.jpg")))
if not fs: sys.exit("no frames")
tw = 270; th = int(tw * 16 / 9); rows = (len(fs) + cols - 1) // cols
S = Image.new("RGB", (cols * tw, rows * (th + 24)), "#111")
for i, f in enumerate(fs):
    im = Image.open(f).convert("RGB").resize((tw, th)); x, y = (i % cols) * tw, (i // cols) * (th + 24)
    S.paste(im, (x, y)); ImageDraw.Draw(S).text((x + 6, y + th + 4), os.path.basename(f), fill="#eee")
S.save(out, quality=88); print("wrote", out)
