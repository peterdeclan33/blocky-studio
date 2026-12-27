"""storyboard pages: python tools/board_pages.py <stills folder> <out folder>   one still per shot, its words and time under it"""
import json, os, re, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
g = open("src/plan.gen.ts").read()
W = json.loads(re.search(r"WORDS = (.*);", g)[1]); S = json.loads(re.search(r"SHOTS = (.*) as const", g)[1])
PAGES = [("THE RULE", 0, 17), ("ME AND GUS", 18, 30), ("THE BIRTHDAY", 31, 46), ("NOBODY SEES ME", 47, 60), ("THE BUS", 61, 75), ("THE GIRL", 76, 91)]
C, TW, TH, G, CAP, TOP = 5, 360, 640, 24, 118, 120
F = lambda n, b="ExtraBold": ImageFont.truetype(f"public/fonts/Poppins-{b}.ttf", n)
for n, (name, a, b) in enumerate(PAGES, 1):
    k = b - a + 1; rows = -(-k // C)
    im = Image.new("RGB", (G + C * (TW + G), TOP + rows * (TH + CAP + G)), "#14161f"); d = ImageDraw.Draw(im)
    d.text((G, 22), f"{n}. {name}", font=F(50), fill="#ffd23a")
    r = f"Your Imaginary Friend Retires  ·  {n}/{len(PAGES)}"; d.text((im.width - G - d.textlength(r, font=F(26, 'Bold')), 42), r, font=F(26, "Bold"), fill="#9aa2b8")
    for i in range(k):
        s = S[a + i]; x = G + i % C * (TW + G); y = TOP + i // C * (TH + CAP + G)
        im.paste(Image.open(f"{src}/{a + i + 1:03d}.jpeg").resize((TW, TH), Image.LANCZOS), (x, y))
        d.rounded_rectangle((x + 8, y + 8, x + 66, y + 48), 10, fill="#14161f"); d.text((x + 37, y + 28), str(a + i + 1), font=F(26), fill="#ffd23a", anchor="mm")
        t = f"{int(s['t'] // 60)}:{s['t'] % 60:04.1f}"; d.rounded_rectangle((x + TW - 84, y + 8, x + TW - 8, y + 42), 10, fill="#14161f"); d.text((x + TW - 46, y + 25), t, font=F(20, "Bold"), fill="#dfe4f2", anchor="mm")
        words = " ".join(w[0] for w in W if s["t"] - .01 <= w[1] < s["end"] - .01)
        for j, l in enumerate(textwrap.wrap(words, 25)[:3]): d.text((x + 2, y + TH + 8 + j * 32), l, font=F(24, "Bold"), fill="#ffffff")
    im.save(f"{out}/{n}_{name.lower().replace(' ', '_')}.jpg", quality=88)
