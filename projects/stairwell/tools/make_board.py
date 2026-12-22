"""Build the storyboard page (board/) and the sheet (storyboard_v1.jpg) from rendered panels + src/stairs/shots.tsx.
usage: python3 tools/make_board.py out/b3      Times are ESTIMATES from the word count until the voice is recorded."""
import json, re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
root = Path(__file__).resolve().parent.parent
src = Path(sys.argv[1]); out = root / "board"; (out / "img").mkdir(parents=True, exist_ok=True)
WPM = 260
lit = r'"((?:[^"\\]|\\.)*)"'
shots, part = [], ""
for line in (root / "src/stairs/shots.tsx").read_text().split("\n"):
    m = re.match(r"\s*// -{10,} (.+)", line)
    if m: part = m[1][0].upper() + m[1][1:]; continue
    if not line.startswith("  { say:"): continue
    g = lambda k: json.loads('"' + re.search(rf"\b{k}: {lit}", line)[1] + '"')
    shots.append({"part": part, **{k: g(k) for k in ("say", "cap", "note", "move", "mood")}})
script = re.findall(r"[\w']+", (root / "plan/script.txt").read_text().lower())
said = re.findall(r"[\w']+", " ".join(s["say"] for s in shots).lower())
if script != said:
    i = next((i for i, (a, b) in enumerate(zip(script, said)) if a != b), min(len(script), len(said)))
    sys.exit(f"the shots do not match the script at word {i}: {script[i-4:i+4]} vs {said[i-4:i+4]}")
t = 0.0
for i, s in enumerate(shots):
    s["t"] = round(t, 2); s["d"] = round(max(0.7, len(s["say"].split()) * 60 / WPM), 2); t += s["d"]
    Image.open(next(src.glob(f"element-{i:02d}.jpeg"))).convert("RGB").save(out / "img" / f"{i+1:02d}.jpg", quality=84, optimize=True)
(out / "shots.json").write_text(json.dumps(shots, ensure_ascii=False, indent=0))
f = lambda px, b=True: ImageFont.truetype(str(root / f"public/fonts/Poppins-{'ExtraBold' if b else 'Bold'}.ttf"), px)
cols, w = 11, 270; h = 480; cap = 118
S = Image.new("RGB", (cols * (w + 10) + 10, -(-len(shots) // cols) * (h + cap) + 10), "#0c2322"); d = ImageDraw.Draw(S)
for i, s in enumerate(shots):
    x, y = 10 + i % cols * (w + 10), 10 + i // cols * (h + cap)
    S.paste(Image.open(out / "img" / f"{i+1:02d}.jpg").resize((w, h)), (x, y))
    d.text((x, y + h + 4), f"{i+1}   {s['t']:.0f}s", fill="#ffd23a", font=f(20))
    ln, yy = "", y + h + 32
    for word in s["say"].split() + [None]:
        if word is None or d.textlength(ln + " " + word, font=f(14, False)) > w:
            if yy < y + h + cap - 16: d.text((x, yy), ln.strip(), fill="#e8f4ee", font=f(14, False))
            yy += 19; ln = ""
        ln += " " + (word or "")
S.save(root / "storyboard_v1.jpg", quality=86)
print(len(shots), "shots,", len(said), "words, about", round(t), "s; parts:", list(dict.fromkeys(s["part"] for s in shots)))
