"""Lock the shots to the voice: vo/timings.json (timed on voice_tight.wav) / SPEED + the words in shots.tsx -> src/stairs/timing.ts"""
import json, re, sys
from pathlib import Path
SPEED = 1.2
root = Path(__file__).resolve().parent.parent
words = [(w["w"], w["t"] / SPEED, w["end"] / SPEED) for t in json.loads((root / "vo/timings.json").read_text())["turns"] for w in t["words"]]
says = [json.loads('"' + m + '"') for m in re.findall(r'^  \{ say: "((?:[^"\\]|\\.)*)"', (root / "src/stairs/shots.tsx").read_text(), re.M)]
i, shots = 0, []
for n, s in enumerate(says):
    k = len(s.split())
    got = " ".join(w[0] for w in words[i:i + k])
    if re.sub(r"\W", "", got) != re.sub(r"\W", "", s): sys.exit(f"shot {n+1}: {s!r} but the voice says {got!r}")
    shots.append(words[i:i + k]); i += k
assert i == len(words)
FPS = 30
starts = [0] + [round((s[0][1] - 0.05) * FPS) for s in shots[1:]]
end = round((words[-1][2] + 0.3) * FPS)
out = [{"f": a, "n": b - a, "w": [round(w[1] - a / FPS, 3) for w in s]} for a, b, s in zip(starts, starts[1:] + [end], shots)]
(root / "src/stairs/timing.ts").write_text("// made by tools/plan.py from the voice: do not edit. f = first frame, n = frames, w = each word's time in the shot (s)\n"
    f"export const FRAMES = {end};\nexport const TIMES: {{ f: number; n: number; w: number[] }}[] = [\n" + "".join(f"  {json.dumps(o)}, // {k+1}\n" for k, o in enumerate(out)) + "];\n"
    f"export const WORDS: [string, number, number][] = {json.dumps([[w, round(a, 3), round(b, 3)] for w, a, b in words], ensure_ascii=False)};\n")
d = [o["n"] / FPS for o in out]
print(f"{len(out)} shots, {end} frames = {end/FPS:.2f} s; shortest {min(d):.2f} (shot {d.index(min(d))+1}), longest {max(d):.2f} (shot {d.index(max(d))+1})")
print([f"{k+1}:{x:.1f}" for k, x in enumerate(d)])
