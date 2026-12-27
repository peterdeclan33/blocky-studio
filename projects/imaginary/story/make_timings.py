"""Estimated word times for the storyboard (no voice-over yet): about 188 words per minute, 0.36 s between sentences.
Replaced by the real recording's times once there is one (scripts/align.py)."""
import re, json, os
H = os.path.dirname(os.path.abspath(__file__))
text = open(os.path.join(H, "../plan/script.txt"), encoding="utf-8").read().split()
def syl(w): return max(1, len(re.findall(r"[aeiouy]+", re.sub(r"e$", "", w.lower())))) if not w.strip('."').isdigit() else 1
raw = [(0.10 + 0.135 * syl(re.sub(r'[^\w]', '', w) or w), 0.36 if re.search(r'[.!?]"?$', w) else 0.13 if w.endswith((",", ',"')) else 0) for w in text]
target = len(text) / 188 * 60; k = (target - sum(p for _, p in raw)) / sum(d for d, _ in raw)
t, words = 0.0, []
for w, (d, p) in zip(text, raw):
    words.append({"w": w.strip('"'), "t": round(t, 3), "end": round(t + d * k, 3)}); t += d * k + p
json.dump({"speech_end": words[-1]["end"], "words": words, "estimated": True}, open(os.path.join(H, "words.json"), "w"), indent=0)
print(len(words), "words,", words[-1]["end"], "s")
