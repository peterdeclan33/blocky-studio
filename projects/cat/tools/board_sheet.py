"""Storyboard sheets: one labelled tile per shot (id, time, the words it starts on, what we see).
    python tools/board_sheet.py out/board/b1 out/board/b1_sheet   -> b1_sheet_1.jpg ... (7 per sheet)"""
import json, re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

src, dst = Path(sys.argv[1]), sys.argv[2]
per = int(sys.argv[3]) if len(sys.argv) > 3 else 7
import os
plan = Path(os.environ["PLAN"]) if os.environ.get("PLAN") else Path(__file__).resolve().parent.parent / "src" / "plan.gen.ts"
shots = json.loads(re.search(r"export const SHOTS = (\[.*?\]) as const;", plan.read_text(), re.S).group(1))
words = json.loads(re.search(r"export const WORDS = (\[.*?\]);", plan.read_text(), re.S).group(1))
imgs = sorted(src.glob("*.jpeg")) + sorted(src.glob("*.jpg"))
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
font = ImageFont.truetype(F, 22) if Path(F).exists() else ImageFont.load_default()
small = ImageFont.truetype(F.replace("-Bold", ""), 17) if Path(F).exists() else ImageFont.load_default()
W, H = 300, 533
for k in range(0, len(imgs), per):
    page = imgs[k:k + per]
    sheet = Image.new("RGB", (len(page) * (W + 8) + 8, H + 150), "white")
    d = ImageDraw.Draw(sheet)
    for j, p in enumerate(page):
        i = k + j
        s = shots[i]
        x = 8 + j * (W + 8)
        sheet.paste(Image.open(p).convert("RGB").resize((W, H)), (x, 8))
        said = " ".join(w[0] for w in words if s["t"] - 0.01 <= w[1] < s["end"] - 0.01)
        d.text((x, H + 14), f'{s["id"]}  {s["t"]:.1f}s  ({s["end"] - s["t"]:.1f}s)', fill="black", font=font)
        y = H + 42
        for line in re.findall(r".{1,34}(?:\s|$)", f'"{said}"')[:2] + re.findall(r".{1,34}(?:\s|$)", s["note"])[:3]:
            d.text((x, y), line.strip(), fill="#333", font=small)
            y += 20
    sheet.save(f"{dst}_{k // per + 1}.jpg", quality=88)
print("sheets:", (len(imgs) + per - 1) // per)
