"""contact sheet of rendered shots: python tools/look.py <folder> <out.jpg> [shot numbers, 0-based]"""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
d, o, n = sys.argv[1], sys.argv[2], [int(x) for x in " ".join(sys.argv[3:]).split()]
fs = [f"{d}/{i + 1:03d}.jpeg" for i in n] if n else sorted(glob.glob(d + "/*.jpeg"))
W, H, C = 324, 576, 6; im = Image.new("RGB", (W * C, H * -(-len(fs) // C))); dr = ImageDraw.Draw(im); f = ImageFont.truetype("public/fonts/" + [x for x in os.listdir("public/fonts") if x.endswith("ttf")][0], 26)
for k, p in enumerate(fs):
    x, y = k % C * W, k // C * H
    if os.path.exists(p): im.paste(Image.open(p).resize((W, H)), (x, y))
    dr.text((x + 6, y + 2), str(int(os.path.basename(p)[:3]) - 1), font=f, fill="#ffef3a", stroke_width=3, stroke_fill="black")
im.save(o, quality=85)
