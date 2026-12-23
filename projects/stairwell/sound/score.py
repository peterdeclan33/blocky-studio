"""The score of "Don't Take The Back Stairs": original, made in code. Theo's song is one tune that comes back changed:
  A  school     plucks and bass, bouncy C major (Theo sings the tune on shot 13)
  B  the knock  slow pad, sparse bells
  C  the loop   a four-note figure that climbs and never arrives (every bar starts a semitone up, then drops back)
  D  marks / nobody comes   drone and far bells; the hallway sings the tune (shots 46-47) and it stops dead
  E  Benji      warm strings, rising; silence for the foot; the whistle
  F  now        the tune on a music box, slow; ends on G so the loop falls back into C
usage: python sound/score.py out.wav"""
import json, re, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent))
import music as M
R = M.R; hz = M.hz
root = Path(__file__).resolve().parent.parent
T = [(json.loads(x)) for x in re.findall(r"^  (\{.*?\}), //", (root / "src/stairs/timing.ts").read_text(), re.M)]
S = lambda n: T[n - 1]["f"] / 30            # a shot's start
WD = lambda n, k: S(n) + T[n - 1]["w"][k]   # a word's time
END = S(66) + T[65]["n"] / 30
TUNE = [("E", 5, 1), ("E", 5, .5), ("G", 5, .5), ("A", 5, 1), ("G", 5, 1), ("E", 5, .5), ("D", 5, .5), ("C", 5, 1), ("D", 5, 2),
        ("E", 5, 1), ("E", 5, .5), ("G", 5, .5), ("A", 5, 1), ("C", 6, 1), ("B", 5, .5), ("A", 5, .5), ("G", 5, 1), ("C", 5, 2)]
buf = np.zeros((int(END * R) + R * 4, 2))
def tune(t0, t1, beat, gain, inst, up=0, chords=False):
    t, k = t0, 0
    while t < t1 - 0.05:
        n, o, b = TUNE[k % len(TUNE)]
        M.put(buf, inst(hz(n, o + up), max(0.4, b * beat * 1.6)), t, gain, 0.2 * np.sin(k))
        t += b * beat; k += 1
CH = [["C", "E", "G"], ["A", "C", "E"], ["F", "A", "C"], ["G", "B", "D"]]
def bounce(t0, t1, beat, g=1.0):
    t, k = t0, 0
    while t < t1 - 0.05:
        c = CH[(k // 4) % 4]
        M.put(buf, M.pluck(hz(c[0], 2), 0.5) if k % 2 == 0 else M.pluck(hz(c[1], 4), 0.3), t, (0.24 if k % 2 == 0 else 0.10) * g)
        if k % 2: M.put(buf, M.pluck(hz(c[2], 4), 0.3), t, 0.10 * g, 0.3)
        M.put(buf, M.pluck(hz(c[(k * 2) % 3], 5), 0.25), t + beat / 2, 0.05 * g, -0.3)
        t += beat; k += 1
def pad(notes, t0, t1, g, br=0.4): M.put(buf, M.pad([hz(n, o) for n, o in notes], t1 - t0 + 0.3, br), t0, g)
# A
pad([("A", 1), ("E", 2)], 0, S(2) + .1, .28, .5)
bounce(S(2), S(5), .4); pad([("A", 1), ("D#", 2), ("A", 2)], S(5), S(9), .26, .5)
for t in np.arange(S(5), S(9), 1.3): M.put(buf, M.bell(hz("E", 5), 1.8), t, .05)
bounce(S(9), S(17), .4); tune(S(13), S(14), .28, .17, M.pluck)
# B
pad([("A", 2), ("C", 3), ("E", 3)], S(17), WD(18, 4), .16)
pad([("A", 1), ("A#", 2)], WD(18, 4) + .15, S(23), .22, .5)
for t in np.arange(S(20), S(23), 1.1): M.put(buf, M.bell(hz("C", 5), 1.6), t, .06, .3)
pad([("F", 2), ("C", 3), ("A", 3)], S(23), S(27), .22, .6)
# C: silence on the click, then the figure that never arrives
t, k = S(28) + .1, 0
FIG = ["A", "C", "E", "G#"]
while t < S(39):
    q = 2 ** ((k // 8 % 4) / 12); beat = .22 if t < S(32) else .165
    M.put(buf, M.pluck(hz(FIG[k % 4], 4) * q, .35), t, .13, .4 * np.sin(k * 1.3))
    if k % 4 == 0: M.put(buf, M.kick(.25), t, .28); M.put(buf, M.pluck(hz("A", 2) * q, .6), t, .16)
    t += beat; k += 1
# D
pad([("A", 1), ("E", 2), ("B", 2)], S(39), S(42), .28, .5); pad([("C", 3), ("G", 3)], S(42), S(43), .16)
for i, t in enumerate(np.arange(S(39), S(43), 1.25)): M.put(buf, M.bell(hz("AECB"[i % 4], 5), 2.2), t, .06, .4 * (-1) ** i)
bounce(S(43), WD(44, 1), .3, .7)
tune(WD(46, 1), S(47), .3, .14, M.music_box); tune(S(47), S(48) - .05, .28, .2, M.pluck); tune(S(47), S(48) - .05, .28, .12, M.music_box, 1); bounce(S(47), S(48), .28, .9)
pad([("A", 1), ("C", 3), ("E", 3)], S(48) + .25, S(51), .26, .45)
for i, t in enumerate(np.arange(S(48) + .5, S(51), 1.5)): M.put(buf, M.piano(hz("ECAG"[i % 4], 4), 1.8), t, .13)
# E
pad([("F", 2), ("A", 3), ("C", 4)], S(52), S(54), .2, .6)
M.put(buf, M.strings([hz("F", 3), hz("A", 3), hz("C", 4)], WD(55, 7) - S(54)), S(54), .2)
for i, t in enumerate(np.arange(WD(55, 9), S(57), .8)): M.put(buf, M.kick(.3), t, .3); M.put(buf, M.kick(.25), t + .17, .18)  # only a heartbeat under the foot
pad([("D", 3), ("F", 3), ("A", 3)], S(59) + .3, S(60) - .05, .2, .5)
for i, t in enumerate(np.arange(WD(59, 8), S(60) - .3, .55)): M.put(buf, M.piano(hz("AFDF"[i % 4], 4), 1.5), t, .14)
# F
tune(S(61), S(65), .46, .17, M.music_box)
for i, t in enumerate(np.arange(S(61), S(65), 1.84)): pad([(CH[i % 4][0], 2), (CH[i % 4][1], 3), (CH[i % 4][2], 3)], t, min(t + 1.84, S(65)), .15)
pad([("G", 1), ("D", 2), ("G", 2)], S(65), END, .3, .55); M.put(buf, M.music_box(hz("B", 5), 2.5), S(66), .1)
y = buf[: int(END * R)]; f = int(.004 * R); y[:f] *= np.linspace(0, 1, f)[:, None]; y[-f:] *= np.linspace(1, 0, f)[:, None]
out = sys.argv[1] if len(sys.argv) > 1 else str(root / "music/score.wav"); Path(out).parent.mkdir(exist_ok=True)
M.write(out, y / np.abs(y).max() * .7); print(f"score {END:.2f} s -> {out}")
