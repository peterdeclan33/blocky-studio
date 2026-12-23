"""Every sound of the film, on the shot or the word it belongs to -> plan/cues.json (read by sound/mix.py)"""
import json, re
from pathlib import Path
root = Path(__file__).resolve().parent.parent
T = [json.loads(x) for x in re.findall(r"^  (\{.*?\}), //", (root / "src/stairs/timing.ts").read_text(), re.M)]
moods = re.findall(r'^  \{ say:.*?\bmood: "(\w+)"', (root / "src/stairs/shots.tsx").read_text(), re.M)
S = lambda n: T[n - 1]["f"] / 30
W = lambda n, k: S(n) + T[n - 1]["w"][k]
C = []
def c(t, kind, gain=-8, var=None): C.append({"t": round(t, 3), "kind": kind, "gain": gain, "var": len(C) if var is None else var})
def steps(t0, t1, every=.24, gain=-8):
    while t0 < t1: c(t0, "step", gain); t0 += every
QUIET = {19, 22, 27, 42, 49, 56, 60}  # these cuts make no sound
for n in range(2, 67):
    if n not in QUIET: c(S(n), "cut", -13 if n not in (3, 12, 24, 44, 57) else -8, n)
c(.12, "whoosh", -8); c(.2, "hit", -6)
steps(S(2) + .1, S(3), .39, -10); c(S(3) + .1, "laugh", -9); c(S(3) + .5, "laugh", -10); c(W(4, 4), "pop", -7); c(W(6, 3), "thud", -10)
c(W(8, 1), "door", -10); steps(S(8) + .3, S(9), .35, -9); c(W(9, 7), "sparkle", -9); c(S(10) + .1, "pop", -10); c(W(11, 4), "ding", -11); c(W(12, 2), "whoosh", -9); c(W(12, 2) + .15, "thud", -10)
for k in range(6): c(S(13) + .3 + .48 * k, "thud", -17)
c(S(14) + .15, "laugh", -9); c(W(14, 5), "swish", -8); c(S(15) + .1, "swish", -7); c(S(15) + .55, "boing", -13); steps(S(16), S(17), .17, -7); c(W(16, 7), "tweet", -13, 1)
c(S(17) + .3, "swish", -14); c(S(17) + 1.4, "swish", -14)
for q in (0, .16): c(W(18, 4) + q, "rap", -3)
c(S(19) + .3, "bloop", -10); c(W(20, 4), "riser", -20); c(W(23, 1) + .1, "creak", -6); c(W(23, 6), "step", -3); c(W(23, 6) + .4, "step", -4)
c(S(24) + .1, "wheels", -4); c(W(24, 2), "whoosh", -7); c(S(25), "wheels", -11); c(W(25, 6), "pop", -9); c(S(26) + .2, "creak", -11)
c(W(27, 0), "latch", 0, 1)
for q in (.0, .32, .64): c(W(28, 1) + q, "thud", -8); c(W(28, 1) + q, "clink", -14)
steps(S(29), S(30), .19, -5); steps(S(30), W(30, 3), .3, -6); c(W(31, 1), "creak", -7); steps(W(31, 4), S(32), .3, -6)
steps(S(32), W(32, 4), .16, -6); c(W(32, 4), "cut", -11); c(W(32, 6), "door", -8); steps(S(33), W(33, 3), .14, -6); c(W(33, 3), "cut", -11); c(W(33, 5), "door", -7)
c(S(34) + .3, "whoosh", -9); c(W(34, 5), "cut", -11); c(S(35) + .5, "whoosh", -8); c(W(36, 3) , "clink", -8); c(W(36, 3) + .45, "whoosh", -11)
c(W(37, 1), "whoosh", -7); c(W(37, 7), "whoosh", -7); c(W(38, 4) - .2, "swish", -8); c(W(38, 4), "grab", -4); c(W(38, 4) + .08, "ding", -13)
c(W(39, 5), "hit", -9); c(W(40, 0), "tick", -10); c(W(41, 8), "thud", -10); c(S(43) + .05, "bell", -6); steps(S(43) + .5, S(44), .15, -6)
for q in (0, .18): c(W(44, 1) + q, "rap", -2)
steps(W(44, 3), S(45), .11, -5)
for q in (.05, .38, .71, 1.05, 1.38): c(S(45) + q, "rap", -8)
for k in range(5): c(S(47) + .1 + .48 * k, "thud", -14)
for k in range(9): c(S(50) + .1 + .22 * k, "tick", -9)
c(W(50, 2), "cut", -11); c(W(50, 4), "cut", -11); c(W(51, 3), "creak", -3); c(W(52, 1) + .3, "creak", -4); c(W(52, 11), "bloop", -10); c(W(55, 9), "swish", -13)
c(W(57, 2), "tweet", -2, 101); c(W(57, 2), "hit", -8); c(W(57, 8), "tweet", -9, 2)
for k in (0, 2, 4): c(W(58, k), "thud", -7)
c(W(59, 1), "hit", -11); c(W(59, 6), "step", 0); c(W(60, 0), "latch", 0, 1); c(W(61, 3), "swish", -14); c(W(62, 1), "swish", -10); c(W(62, 4), "sparkle", -14)
c(W(64, 7), "pop", -13); steps(W(65, 4), W(65, 6), .16, -11); c(S(66) + 1.3, "riser", -12)
PL = {"well": "hollow", "wellWarm": "hollow", "hall": "hallway", "hallLate": "quiet"}
beds = [{"t": S(n), "end": S(n) + T[n - 1]["n"] / 30, "place": PL[moods[n - 1]]} for n in range(1, 67)]
end = S(66) + T[65]["n"] / 30
(root / "plan/cues.json").write_text(json.dumps({"duration": end, "cues": sorted([x for x in C if x["t"] < end], key=lambda x: x["t"]), "beds": beds}, indent=1))
print(len(C), "sounds,", f"{end:.2f} s")
