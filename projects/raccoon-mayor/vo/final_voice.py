"""take1 (tightened) -> a touch faster, with the comic beats put back. Writes vo/voice.wav and src/coat/words.gen.ts."""
import json, subprocess, sys
import numpy as np, wave
sys.path.insert(0, "plan")
from shots import S
SR, TEMPO = 48000, 1.1
raw = subprocess.run(["ffmpeg","-v","error","-i","vo/voice_tight.wav","-af",f"rubberband=tempo={TEMPO}:transients=crisp:formant=preserved,silenceremove=stop_periods=0","-ac","1","-ar",str(SR),"-f","f32le","-"],check=True,capture_output=True).stdout
x = np.frombuffer(raw, np.float32).copy()
words = [dict(w=w["w"], a=w["t"]/TEMPO, b=w["end"]/TEMPO) for t in json.load(open("vo/timings.json"))["turns"] for w in t["words"]]
flat = " ".join(s[1] for s in S).split()
assert [w["w"] for w in words] == flat, "words differ from the shot list"
# extra silence AFTER the nth word (1-based count of that exact text ending), in seconds
beats = {"notice. I noticed.": .15, "in two places.": .12, "It's July.": .25, "a chicken leg.": .25, "I'm growing.": .2, "middle fell out.": .3, "I looked at it.": .55, "at the sky.": .2, "turned purple.": .35, '"RACCOON!"': .3, "Clang.": .2, "Dumpster.": .3, "good lasagna.": .3, "the siren.": .3, "That was me.": .2, "into nothing": 0, "grabbed my mom.": .3, "popped open.": .3, "bottom one.": .3, "In July.": .3, "the only one.": .45, "was wagging.": .5, 'are you?"': .35, "Nobody moved.": .7, "said his knee.": .55, "chases himself.": .3, "popped off.": .3, '"Shh."': .4, "chicken leg. ": 0, "coat back up.": .3}
txt = [w["w"] for w in words]; out, last, shift, used = [], 0, 0.0, set()
for i, w in enumerate(words):
    w["a"] += shift; w["b"] += shift
    for k, s in beats.items():
        q = k.split()
        if s and txt[max(0, i+1-len(q)):i+1] == q:
            used.add(k); e = w["b"]-shift; n = (words[i+1]["a"] if i+1 < len(words) else len(x)/SR) # not shifted yet
            a, b = int(max(e-.05, 0)*SR), int((n+.02)*SR); hop = 240; seg = x[a:b]; m = max(1, len(seg)//hop)
            r = [np.square(seg[j*hop:(j+1)*hop]).mean() for j in range(m)]; r = np.convolve(r, np.ones(5)/5, "same"); c = a + int(np.argmin(r))*hop
            out += [x[last:c], np.zeros(int(s*SR), np.float32)]; last = c; shift += s
print("unused beats:", [k for k, s in beats.items() if s and k not in used])
out.append(x[last:]); out.append(np.zeros(int(1.3*SR), np.float32)); y = np.concatenate(out)
f = 96
with wave.open("vo/voice.wav","wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes())
shots, n = [], 0
for s in S:
    k = len(s[1].split()); shots.append([n, n+k]); n += k
dur = len(y)/SR
open("src/coat/words.gen.ts","w").write("// written by vo/final_voice.py\nexport const DUR = %.3f;\nexport const WORDS: [string, number, number][] = %s;\nexport const RANGE: [number, number][] = %s;\n" % (dur, json.dumps([[w["w"], round(w["a"],3), round(w["b"],3)] for w in words]), json.dumps(shots)))
st = [words[a]["a"] for a, b in shots]
print(f"{dur:.1f}s, {len(words)/dur*60:.0f} wpm"); print(" ".join(f"{i+1}:{(st+[dur])[i+1]-st[i]:.1f}" for i in range(48)))
