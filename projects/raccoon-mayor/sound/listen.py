"""Transcribe the finished mix (no hints) and list the script words it did not hear."""
import difflib, re, sys
from faster_whisper import WhisperModel
sys.path.insert(0, "plan")
from shots import S
n = lambda s: re.findall(r"[a-z0-9']+", s.lower().replace("seven", "7").replace("nine ", "9 ").replace("six ", "6 ").replace("’", "'"))
want = [(w, i + 1) for i, s in enumerate(S) for w in n(s[1])]
seg, _ = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=3).transcribe(sys.argv[1], language="en", beam_size=2)
got = n(" ".join(s.text for s in seg)); m = difflib.SequenceMatcher(None, [w for w, _ in want], got, autojunk=False)
bad = [(t, [f"{w}@{i}" for w, i in want[a:b]], got[c:d]) for t, a, b, c, d in m.get_opcodes() if t != "equal"]
print(f"{sum(b.size for b in m.get_matching_blocks())}/{len(want)} words heard"); [print(*b) for b in bad]
