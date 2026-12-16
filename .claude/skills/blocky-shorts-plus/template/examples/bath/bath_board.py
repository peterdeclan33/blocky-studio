"""Tile the storyboard frames (one per shot) into a sheet with the shot id and its note.
usage: python tools/bath_board.py out/board1 out/bath_storyboard.jpg"""
import re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
src, dst = Path(sys.argv[1]), sys.argv[2]
shots = re.findall(r'\| (S\d+) \| ([\d.]+) \| ([\d.]+) \| \w+ \| \w+ \| (.*?) \|', Path('plan/SHOTS.md').read_text())
frames = sorted(src.glob('element-*.jpeg'))
cols, w, h, cap = 8, 216, 384, 46
rows = (len(frames) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * (h + cap)), '#111')
d = ImageDraw.Draw(sheet)
fb = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 13)
fs = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 10)
for i, f in enumerate(frames):
    x, y = (i % cols) * w, (i // cols) * (h + cap)
    sheet.paste(Image.open(f).resize((w, h)), (x, y + cap))
    sid, t, ln, note = shots[i]
    d.text((x + 4, y + 3), f'{sid}  {float(t):.1f}s', fill='#ffd23a', font=fb)
    words, line, lines = note.split(), '', []
    for wd in words:
        if len(line + wd) > 38: lines.append(line); line = ''
        line += wd + ' '
    lines.append(line)
    for k, l in enumerate(lines[:2]): d.text((x + 4, y + 20 + k * 12), l, fill='white', font=fs)
sheet.save(dst, quality=85)
print(dst, sheet.size)
