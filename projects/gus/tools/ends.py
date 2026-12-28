"""three frames of every shot (just after the cut, middle, last) side by side: python tools/ends.py list | sheet <folder> <out prefix>"""
import json, re, sys, os
from PIL import Image, ImageDraw, ImageFont
S = json.loads(re.search(r"SHOTS = (\[.*?\]) as", open("src/plan.gen.ts").read()).group(1))
F = []
for s in S:
    a, b = round(s["t"] * 30), round(s["end"] * 30)
    F.append((s["id"], [a + 1, (a + b) // 2, b - 1]))
if sys.argv[1] == "list":
    want = set(sys.argv[2:]); print(" ".join(str(f) for id, fs in F if not want or id in want for f in fs))
else:
    d, o = sys.argv[2:4]; want = set(sys.argv[4:]); G = [x for x in F if not want or x[0] in want]
    W, H, C, R = 216, 384, 3, 4; ft = ImageFont.truetype("public/fonts/" + [x for x in os.listdir("public/fonts") if x.endswith("ttf")][0], 20)
    for p in range(0, len(G), C * R):
        im = Image.new("RGB", ((W * 3 + 12) * C, (H + 6) * R)); dr = ImageDraw.Draw(im)
        for k, (id, fs) in enumerate(G[p : p + C * R]):
            for j, f in enumerate(fs):
                x, y = k % C * (W * 3 + 12) + j * W, k // C * (H + 6); q = f"{d}/{f:05d}.jpeg"
                if os.path.exists(q): im.paste(Image.open(q).resize((W, H)), (x, y))
                if j == 0: dr.text((x + 5, y + 2), id, font=ft, fill="#ffef3a", stroke_width=3, stroke_fill="black")
        im.save(f"{o}{p // (C * R) + 1}.jpg", quality=85)
