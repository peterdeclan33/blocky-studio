"""Lays the stills out as readable storyboard pages, one per part. usage: .venv/bin/python story/board_pages.py"""
import json, os, textwrap
from PIL import Image, ImageDraw, ImageFont
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
L = json.load(open(f"{R}/story/board_labels.json")); font = lambda s: ImageFont.truetype(f"{R}/public/fonts/Poppins-Bold.ttf", s)
PARTS = [("1  THE RULE", 1, 18), ("2  ME AND GUS", 19, 31), ("3  THE BIRTHDAY", 32, 48), ("4  THE TRUTH", 49, 72), ("5  THE BUS AND THE GIRL", 73, 94)]
W, H, G, C, T = 400, 533, 20, 5, 104
os.makedirs(f"{R}/storyboard", exist_ok=True)
for name, a, b in PARTS:
    rows = -(-(b - a + 1) // C); im = Image.new("RGB", (G + C * (W + G), 100 + rows * (H + T + G)), "#14172a"); d = ImageDraw.Draw(im)
    d.text((G, 24), f"YOUR IMAGINARY FRIEND RETIRES   {name}", font=font(36), fill="#ffd060")
    for k, x in enumerate(L[a - 1:b]):
        X, Y = G + (k % C) * (W + G), 100 + (k // C) * (H + T + G)
        im.paste(Image.open(f"{R}/out/board/{x['n']:03d}.jpeg").resize((W, H), Image.LANCZOS), (X, Y))
        d.text((X, Y + H + 5), f"{x['n']}  ·  {int(x['t'] // 60)}:{x['t'] % 60:04.1f}", font=font(17), fill="#8fb4ff")
        for i, l in enumerate(textwrap.wrap(x["line"], 38)[:3]): d.text((X, Y + H + 29 + i * 24), l, font=font(17), fill="white")
    f = f"{R}/storyboard/part{name[0]}.jpg"; im.save(f, quality=86); print(f, im.size)
