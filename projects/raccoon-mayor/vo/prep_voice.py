"""Voice prep (plus): tighten the pauses, check the pace, then time every word.

    python vo/prep_voice.py vo/voice.wav script.txt [--max-gap 0.2] [--wpm 260] [--model small] [--no-whisper]

Writes, next to the input:
  vo/voice_tight.wav   every pause longer than --max-gap cut down to --max-gap (cuts land in the quiet, with 8 ms
                       fades, so no clicks); also loudness-normalised to -16 LUFS for the mix (mix.py brings the whole
                       Short to -14 LUFS)
  vo/voice_prep.json   what was cut (where, how long), duration before/after, words, words per minute and a verdict
  vo/timings.json      word times for plan/plan_src.py (runs vo/transcribe.py on voice_tight.wav unless --no-whisper)

Pace target: about 260 words per minute (the fast, punchy read of the format). The check passes at 240-280 wpm,
warns at 220-300 and fails outside. A read that is too slow after tightening needs a faster take, not a speed-up
(time-stretching blurs the voice); a read that is too fast needs a calmer take.

Pause detection: 10 ms RMS frames, a frame is quiet when it is 35 dB under the take's loud level (95th percentile);
a pause is a run of quiet frames. Leading and trailing silence is cut to 0.05 s. Needs numpy and ffmpeg on PATH.
"""
import argparse, json, subprocess, sys, wave
from pathlib import Path

import numpy as np

SR = 48000


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def save(path, x):
    y = np.clip(x, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y * 32767).astype(np.int16).tobytes())


def pauses(x, floor_db=-35.0, hop=0.01):
    n = int(SR * hop)
    m = len(x) // n
    rms = np.sqrt(np.mean(x[: m * n].reshape(m, n) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    loud = np.percentile(db, 95)
    quiet = db < loud + floor_db
    runs, i = [], 0
    while i < m:
        if quiet[i]:
            j = i
            while j < m and quiet[j]:
                j += 1
            runs.append((i * n, j * n))
            i = j
        else:
            i += 1
    return runs


def tighten(x, max_gap, edge=0.05):
    keep_gap, keep_edge = int(max_gap * SR), int(edge * SR)
    fade = int(0.008 * SR)
    runs = pauses(x)
    out, cuts, pos = [], [], 0
    for a, b in runs:
        is_head, is_tail = a == 0, b >= len(x) - SR * 0.011
        keep = keep_edge if (is_head or is_tail) else keep_gap
        if b - a <= keep:
            continue
        # keep half the allowed pause on each side of the cut, cut the middle out
        ca = a + (0 if is_head else keep // 2)
        cb = b - (0 if is_tail else keep - keep // 2)
        if is_head:
            cb = b - keep
        if is_tail:
            ca = a + keep
        seg = x[pos:ca].copy()
        if len(seg) > fade:
            seg[-fade:] *= np.linspace(1, 0, fade)
        out.append(seg)
        cuts.append({"at": round(a / SR, 3), "was": round((b - a) / SR, 3), "cut": round((cb - ca) / SR, 3)})
        pos = cb
    tail = x[pos:].copy()
    if len(tail) > fade and pos > 0:
        tail[:fade] *= np.linspace(0, 1, fade)
    out.append(tail)
    # fade in the head of every kept segment after a cut
    y = np.concatenate(out) if out else x
    return y, cuts


def lufs_normalise(src, dst, target=-16.0):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", f"loudnorm=I={target}:TP=-1.5:LRA=11",
                    "-ar", str(SR), "-ac", "1", str(dst)], check=True)


def words_of(script):
    return [w for l in Path(script).read_text(encoding="utf8").splitlines() for w in l.split() if any(c.isalnum() for c in w)]


def verdict(wpm, target):
    lo, hi = target - 20, target + 20
    if lo <= wpm <= hi:
        return "OK"
    if lo - 20 <= wpm <= hi + 20:
        return "WARN"
    return "FAIL"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("wav"); ap.add_argument("script")
    ap.add_argument("--max-gap", type=float, default=0.2)
    ap.add_argument("--wpm", type=float, default=260)
    ap.add_argument("--model", default="small")
    ap.add_argument("--no-whisper", action="store_true")
    a = ap.parse_args()
    src = Path(a.wav)
    d = src.parent
    x = load(src)
    y, cuts = tighten(x, a.max_gap)
    tmp = d / "_tight_raw.wav"
    save(tmp, y)
    out = d / "voice_tight.wav"
    lufs_normalise(tmp, out)
    tmp.unlink()
    n = len(words_of(a.script))
    before, after = len(x) / SR, len(y) / SR
    wpm = n / (after / 60)
    left = [p for p in pauses(y) if (p[1] - p[0]) / SR > a.max_gap + 0.03 and p[0] > 0 and p[1] < len(y) - SR * 0.06]
    rep = {
        "input": str(src), "output": str(out), "words": n,
        "seconds_before": round(before, 2), "seconds_after": round(after, 2), "cut_seconds": round(before - after, 2),
        "pauses_cut": len(cuts), "pauses_over_max_left": len(left),
        "wpm_before": round(n / (before / 60), 1), "wpm": round(wpm, 1), "wpm_target": a.wpm, "pace": verdict(wpm, a.wpm),
        "cuts": cuts,
    }
    (d / "voice_prep.json").write_text(json.dumps(rep, indent=1))
    print(f"voice: {before:.2f}s -> {after:.2f}s ({len(cuts)} pauses cut, {before - after:.2f}s removed)")
    print(f"pace: {n} words, {rep['wpm_before']} -> {rep['wpm']} wpm (target {a.wpm:.0f}): {rep['pace']}")
    if rep["pace"] != "OK":
        print("  " + ("too slow: record a faster take (do not time-stretch)" if wpm < a.wpm else "too fast: record a calmer take"))
    if left:
        print(f"WARN {len(left)} pauses still over {a.max_gap}s (breaths or noise above the quiet floor): listen at {[round(p[0] / SR, 2) for p in left[:8]]}")
    if not a.no_whisper:
        tr = Path(__file__).with_name("transcribe.py")
        subprocess.run([sys.executable, str(tr), str(out), a.script, str(d / "timings.json"), a.model], check=True)
    return 0 if rep["pace"] != "FAIL" else 1


if __name__ == "__main__":
    sys.exit(main())
