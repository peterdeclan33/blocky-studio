"""Estimated word timings from the script (no recording yet): ~290 wpm speaking (about 240 wpm with pauses, like the cat film), a word's length follows its vowel groups,
0.15 s after a sentence, 0.06 s after a comma, 0.15 s between lines. Replace with vo/prep_voice.py once a voice exists.
    python vo/estimate_timings.py plan/voice_script.txt vo/timings.json"""
import json, re, sys
WPM = 290
lines = [l.strip() for l in open(sys.argv[1], encoding="utf8") if l.strip()]
syl = lambda w: max(1, len(re.findall(r"[aeiouy]+", w.lower().strip(".,!?'")) ))
words = [w for l in lines for w in l.split()]
n = len(words); total_syl = sum(syl(w) for w in words)
pauses = sum(0.2 for w in words if w[-1] in ".!?") + sum(0.1 for w in words if w[-1] == ",") + 0.25 * (len(lines) - 1)
speech = n / WPM * 60
per = speech / total_syl
t, turns = 0.05, []
for i, l in enumerate(lines):
    ws = []
    for w in l.split():
        d = per * syl(w)
        ws.append({"w": w, "t": round(t, 3), "end": round(t + d, 3)})
        t += d + (0.15 if w[-1] in ".!?" else 0.06 if w[-1] == "," else 0)
    turns.append({"turn": i + 1, "words": ws})
    t += 0.15
json.dump({"turns": turns, "estimated": True}, open(sys.argv[2], "w"), indent=1)
print(f"{n} words, {t:.1f} s")
for tr in turns: print(tr["turn"], tr["words"][0]["t"], tr["words"][-1]["end"], len(tr["words"]))
