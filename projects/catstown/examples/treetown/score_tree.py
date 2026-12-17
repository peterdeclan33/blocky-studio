"""An original score for "In This Town, Everyone Grew on a Tree", synthesized in numpy (no samples, no licensed music).

A bouncy marimba + plucked bass in C major (112 bpm) for the town, a sun shimmer at lunch, a soft minor turn at
"no photo of me", a music box at night, a rising arpeggio for the climb that swells on the name tag, a low drone in
the storm, a lullaby for the memory, the full warm theme on the top branch, then silence for the punchline.

    python sound/score_tree.py [--out music/score.wav]
"""
import argparse, json, re, wave
from pathlib import Path
import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parent.parent
BPM = 112
BEAT = 60 / BPM


def plan():
    src = (ROOT / "src" / "plan.gen.ts").read_text()
    shots = json.loads(re.search(r"export const SHOTS = (\[.*?\]);", src, re.S).group(1))
    dur = int(re.search(r"export const DURATION = (\d+);", src).group(1)) / 30
    return {s["id"]: s["t"] for s in shots}, dur


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def marimba(f, vel=1.0, dur=0.9):
    t = np.arange(int(dur * SR)) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 24) + 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 40)
    return y * np.minimum(1, t / 0.002) * vel


def pluck(f, vel=1.0, dur=0.6):
    t = np.arange(int(dur * SR)) / SR
    y = np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * f * t) * np.exp(-t * 18)) * np.exp(-t * 6)
    return y * np.minimum(1, t / 0.004) * vel


def bell(f, vel=1.0, dur=2.0):
    t = np.arange(int(dur * SR)) / SR
    y = np.zeros_like(t)
    for k, a, d in ((1, 1.0, 1.4), (2.0, 0.3, 0.9), (3.0, 0.12, 0.5), (4.2, 0.07, 0.35)):
        y += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d * 2.2)
    return y * np.minimum(1, t / 0.003) * vel


def pad(fs, dur, vel=0.3, att=0.4, rel=0.6):
    t = np.arange(int(dur * SR)) / SR
    y = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.25 * t + i)) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t) for i, f in enumerate(fs))
    e = np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel)
    return y * np.clip(e, 0, 1) * vel / max(1, len(fs))


def put(buf, x, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf):
        return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * gain


# chords (MIDI roots / triads) for the town theme: C  Am  F  G
CHORDS = [[48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62]]
MINOR = [[45, 57, 60, 64], [41, 57, 60, 65], [40, 55, 59, 64], [45, 57, 60, 64]]
# the melody: one bar (8 eighths) per chord, rests are None
MEL = [[72, None, 76, 79, None, 76, 72, None], [72, None, 69, 72, 76, None, 72, None], [77, None, 76, 74, None, 72, 69, None], [71, 74, None, 79, None, 77, 74, None]]


def town(buf, a, b, vel=1.0, melody=True, minor=False, shimmer=False):
    bar = 4 * BEAT
    n = int(np.ceil((b - a) / bar))
    ch = MINOR if minor else CHORDS
    for k in range(n):
        t0 = a + k * bar
        c = ch[k % 4]
        for q in range(4):  # bass on 1 and 3, chord stabs on 2 and 4
            tq = t0 + q * BEAT
            if tq >= b:
                break
            if q % 2 == 0:
                put(buf, pluck(hz(c[0]), 0.9), tq, 0.5 * vel)
            else:
                for m in c[1:]:
                    put(buf, marimba(hz(m), 0.5, 0.35), tq, 0.16 * vel)
        if melody:
            for e, m in enumerate(MEL[k % 4]):
                te = t0 + e * BEAT / 2
                if m is not None and te < b:
                    put(buf, marimba(hz(m - (3 if minor and m % 12 == 4 else 0))), te, 0.32 * vel)
        if shimmer:
            put(buf, pad([hz(m + 12) for m in c[1:]], min(bar, b - t0) + 0.3, 0.5, 0.15, 0.3), t0, 0.22 * vel)


def music_box(buf, a, b, notes, step, vel=0.35):
    t, i = a, 0
    while t < b:
        put(buf, bell(hz(notes[i % len(notes)]), 1.0, 1.8), t, vel)
        t += step
        i += 1


def drone(buf, a, b, fs, vel=0.4):
    put(buf, pad(fs, b - a + 0.5, 1.0, 0.3, 0.6), a, vel)


def reverb(x, mix=0.22):
    rng = np.random.default_rng(3)
    n = int(1.6 * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 3.2)
    ir[:int(0.01 * SR)] = 0
    wet = np.fft.irfft(np.fft.rfft(x, len(x) + n) * np.fft.rfft(ir, len(x) + n))[:len(x)]
    wet /= np.max(np.abs(wet)) + 1e-9
    return x + mix * wet * np.max(np.abs(x))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(ROOT / "music" / "score.wav"))
    o = ap.parse_args()
    T, dur = plan()
    buf = np.zeros(int((dur + 2) * SR))
    town(buf, 0.0, T["S015"])                                   # the town, school
    town(buf, T["S015"], T["S022"], shimmer=True)               # lunch in the sun
    town(buf, T["S022"], T["S025"], vel=0.8, melody=False)      # Kevin: just the groove
    town(buf, T["S025"], T["S030"], vel=0.7, minor=True)        # no photo of me
    town(buf, T["S030"], T["S033"], vel=0.75)                   # planting himself
    music_box(buf, T["S033"], T["S034"], [72, 67, 64, 67], BEAT, 0.3)   # all night
    music_box(buf, T["S034"], T["S037"], [76, 79, 84, 79], BEAT, 0.28)  # dawn, the bird
    # the climb: a rising arpeggio, faster and higher, into a swell on the name tag
    t, i = T["S037"], 0
    arp = [60, 64, 67, 72, 76, 79, 84, 88]
    while t < T["S041"]:
        put(buf, marimba(hz(arp[i % 8] + 12 * (i // 16))), t, 0.3)
        t += BEAT / 2 * max(0.5, 1 - 0.03 * i)
        i += 1
    drone(buf, T["S041"], T["S043"], [hz(60), hz(64), hz(67), hz(72)], 0.5)
    drone(buf, T["S043"], T["S044"], [hz(33), hz(40), hz(45)], 0.7)                  # the storm
    music_box(buf, T["S044"], T["S045"], [72, 76, 79, 76, 74, 72], BEAT * 0.75, 0.3)  # the memory
    town(buf, T["S045"], T["S048"], vel=0.9, shimmer=True)    # the top branch: the full theme
    # S048: silence for the punchline; one soft low pluck on the last shot
    put(buf, pluck(hz(36), 0.8, 1.2), T["S049"] + 0.15, 0.35)
    y = reverb(buf)
    y = y / (np.max(np.abs(y)) + 1e-9) * 0.7
    Path(o.out).parent.mkdir(parents=True, exist_ok=True)
    with wave.open(o.out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
    print("wrote", o.out, f"{len(y) / SR:.1f} s")


if __name__ == "__main__":
    main()
