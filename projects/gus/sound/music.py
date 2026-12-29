"""The music bed, made in code (no samples, nothing to license): plucks + soft bass that follow the story's moods.
day = bouncy major, night = slow minor with a pad, the girl's room = warm major. python sound/music.py -> out/sound/music.wav"""
import json, os, re, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sfx as S
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); SR = S.SR
SH = json.loads(re.search(r"SHOTS = (\[.*?\]) as", open(f"{R}/src/plan.gen.ts").read()).group(1))
dur = SH[-1]["end"]; at = {s["id"]: s["t"] for s in SH}
SEC = [(0, "day"), (at["midnight"], "night"), (at["packs"], "night"), (at["prove"], "chase"), (at["understood"], "still"), (at["madeup"], "warm"), (at["honked"], "night"), (at["girl"], "warm"), (at["thatswho"], "day")]
CH = {"day": [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], "night": [[-3, 0, 4], [5, 9, 12], [0, 4, 7], [-5, -1, 2]], "chase": [[-3, 0, 4], [-3, 0, 4], [-5, -1, 2], [-4, -1, 4]], "still": [[-3, 0, 4], [5, 9, 12]], "warm": [[5, 9, 12], [7, 11, 14], [4, 7, 11], [9, 12, 16]]}
PAT = {"day": [0, None, 1, 2, None, 1, 2, None], "night": [0, None, None, 2, None, None, 1, None], "chase": [0, 0, 1, 0, 2, 0, 1, 2], "still": [0, None, None, None, None, None, None, None], "warm": [0, None, 2, None, 1, None, 2, None]}
hz = lambda m: 261.63 * 2 ** (m / 12)
y = np.zeros((int(dur * SR) + SR * 3, 2)); st = 60 / 108 / 2
def add(t, x, g, pan):
    a = int(t * SR); b = min(len(y), a + len(x)); y[a:b] += S.stereo(x * g, pan)[: b - a]
def pluck(f, d=0.7):
    t = np.arange(int(d * SR)) / SR
    return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in ((1, 1, 6), (2, 0.45, 10), (3, 0.2, 15), (4.02, 0.12, 22))) * np.minimum(1, t / 0.003)
n = 0
while n * st < dur - 1.7:
    t = n * st; m = [k for a, k in SEC if a <= t + 1e-6][-1]; c = CH[m][n // 8 % len(CH[m])]; p = PAT[m][n % 8]
    if p is not None: add(t, pluck(hz(c[p] + 12)), 0.5, 0.35 * (-1) ** n); add(t, pluck(hz(c[p] + 24), 0.4), 0.13, -0.3)
    if n % 8 in ((0, 4) if m in ("day", "chase", "warm") else (0,)): add(t, pluck(hz(c[0] - 12), 1.0), 0.6, 0)
    if m in ("night", "still", "warm") and n % 8 == 0:
        d = 8 * st + 0.4; q = np.arange(int(d * SR)) / SR
        add(t, sum(np.sin(2 * np.pi * hz(k) * q + 0.6 * np.sin(2 * np.pi * 4.5 * q) * 0.3) for k in c) * np.sin(np.pi * q / d) ** 0.8, 0.12, 0)
    if m in ("day", "chase") and n % 2: g = np.random.default_rng(n).standard_normal(int(0.04 * SR)); add(t, S.hp_fast(g, 6000) * np.linspace(1, 0, len(g)) ** 3, 0.05, 0.2)
    n += 1
add(dur - 1.1, pluck(hz(12), 1.0), 0.6, 0); add(dur - 1.1, pluck(hz(16), 1.0), 0.4, 0.2)
y = S.room(y, 0.4, 0.14, 3)[: int(dur * SR)]
os.makedirs(f"{R}/out/sound", exist_ok=True); S.write(f"{R}/out/sound/music.wav", S.norm(y, -6)); print("music", round(dur, 1), "s")
