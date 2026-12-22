"""Quick contact sheet of rendered panels for checking. usage: contact.py <dir> <out.jpg> <from> <to> [cols] [width]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw
d, out, a, b = Path(sys.argv[1]), sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
cols = int(sys.argv[5]) if len(sys.argv) > 5 else 6
w = int(sys.argv[6]) if len(sys.argv) > 6 else 330
f = {int(p.stem.split("-")[1]): p for p in d.glob("element-*.jpeg")}
ks = [k for k in sorted(f) if a <= k <= b]
h = w * 16 // 9
S = Image.new("RGB", (cols * w, -(-len(ks) // cols) * h))
for i, k in enumerate(ks):
    im = Image.open(f[k]).convert("RGB").resize((w, h))
    ImageDraw.Draw(im).text((6, 4), str(k + 1), fill="#ff0", font_size=26, stroke_width=3, stroke_fill="#000")
    S.paste(im, (i % cols * w, i // cols * h))
S.save(out, quality=88)
