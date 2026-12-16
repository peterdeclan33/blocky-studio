"""Stand-in word timings (no audio) so the storyboard can be planned before the real voice-over arrives.
Each word gets a length from its syllables; pauses after punctuation and lines. Scaled to ~235 wpm like the cat film.
    python vo/fake_timings.py plan/script.txt vo/timings.json
Replace with real timings (vo/prep_voice.py) when the recording comes in; plan/plan_src.py then moves every shot."""
import json, re, sys
src, dst = sys.argv[1], sys.argv[2]
lines = [l.strip() for l in open(src, encoding="utf8") if l.strip()]
def syl(w):
    w = re.sub(r"[^a-z]", "", w.lower())
    n = len(re.findall(r"[aeiouy]+", w)) - (1 if w.endswith("e") and len(w) > 3 and not w.endswith("le") else 0)
    return max(1, n)
turns, t = [], 0.0
for i, l in enumerate(lines, 1):
    ws = []
    for w in l.split():
        d = 0.09 + 0.085 * syl(w)
        ws.append({"w": w, "t": round(t, 3), "end": round(t + d, 3)})
        t += d
        if w[-1] in ".?!": t += 0.26
        elif w[-1] in ",;:": t += 0.12
    t += 0.06
    turns.append({"turn": i, "words": ws})
n = sum(len(x["words"]) for x in turns)
print(f"{n} words, {t:.2f} s, {n / t * 60:.0f} wpm")
json.dump({"turns": turns}, open(dst, "w"), indent=0)
