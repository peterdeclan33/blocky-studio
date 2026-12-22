"""The score of "The Reflection": original, made entirely in code (no samples, no existing tunes), in four sections
that start on story beats:

  A  0.0    uneasy    A minor music box, a little out of tune, over a soft pad   (the rule, school, home)
  B  22.4   Friday    the music box stops; a low drone and a clock-like pulse      ("On Friday")
  C  26.64  switch    heartbeat kicks, a rising string cluster, A against B-flat    (the grab, the glass)
  D  33.39  dinner    the music box again, slower and lower, ending on E           (dinner, the smile, the tap)

The last bar sits on E, the dominant, so the loop lands on the A minor the film opens with.
Deterministic. usage: python sound/score_reflection.py [out.wav] [--dur 39.8]
"""
import os, sys
import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
import music as M  # the shared instruments (music_box, pad, strings, kick, bell, put, write)

R = M.R
BPM = 84
BEAT = 60 / BPM
CH = {"Am": ["A", "C", "E"], "F": ["F", "A", "C"], "Dm": ["D", "F", "A"], "E": ["E", "G#", "B"]}
MOTIF = [0, 2, 4, 3, 2, 1, 2, 0]  # original 8th-note figure, as chord-tone indices


def tone(ch, i, octave):
    n = CH[ch]
    return M.hz(n[i % 3], octave + i // 3)


def render(dur, A=0.0, B=22.4, C=26.64, D=33.39):
    n = int(dur * R)
    buf = np.zeros((n + R * 3, 2))
    prog = ["Am", "F", "Dm", "E"]
    bar = 4 * BEAT

    # A: the music box (detuned by a few cents per note, so it sounds slightly wrong) and a soft pad
    t, k = A, 0
    while t < B - 0.05:
        ch = prog[k % 4]
        M.put(buf, M.pad([tone(ch, i, 3) for i in range(3)], bar + 0.4, 0.35), t, 0.16)
        M.put(buf, M.music_box(tone(ch, 0, 2), bar), t, 0.10)
        for s, deg in enumerate(MOTIF):
            at = t + s * BEAT / 2
            if at >= B - 0.05:
                break
            cents = (1 + 0.012 * np.sin(7.3 * (k * 8 + s))) ** 1
            M.put(buf, M.music_box(tone(ch, deg, 5) * cents, 1.4), at, 0.16, 0.25 * np.sin(s))
        t += bar
        k += 1

    # B: drone on A with a low pulse like a slow clock
    M.put(buf, M.pad([M.hz("A", 1), M.hz("E", 2), M.hz("A", 2)], C - B + 0.6, 0.55), B, 0.30)
    p = B
    while p < C:
        M.put(buf, M.kick(0.25), p, 0.20)
        M.put(buf, M.music_box(M.hz("E", 6), 0.3), p + BEAT / 2, 0.035, 0.5)
        p += BEAT

    # C: heartbeat (lub-dub) speeding up, rising strings A + B-flat, a drone under it
    M.put(buf, M.strings([M.hz("A", 3), M.hz("A#", 3), M.hz("E", 4)], D - C), C, 0.30)
    M.put(buf, M.pad([M.hz("A", 1), M.hz("A#", 1)], D - C + 0.4, 0.6), C, 0.28)
    p, gap = C, 0.82
    while p < D - 0.2:
        M.put(buf, M.kick(0.3), p, 0.42)
        M.put(buf, M.kick(0.25), p + 0.17, 0.26)
        p += gap
        gap = max(0.48, gap * 0.94)

    # D: the music box returns, slower and an octave lower, the pad darker; the last bar sits on E
    prog2 = ["Am", "F", "Dm", "E"]
    bar2 = bar * 1.25
    t, k = D, 0
    while t < dur - 0.05:
        ch = prog2[min(k, 3)] if t + bar2 < dur - 0.05 else "E"
        M.put(buf, M.pad([tone(ch, i, 2) for i in range(3)], bar2 + 0.5, 0.45), t, 0.20)
        for s, deg in enumerate(MOTIF):
            at = t + s * bar2 / 8
            if at >= dur - 0.08:
                break
            M.put(buf, M.music_box(tone(ch, deg, 4) * (1 + 0.016 * np.sin(5.1 * s + k)), 1.8), at, 0.15, -0.25 * np.sin(s))
        t += bar2
        k += 1

    y = buf[:n]
    # short fades only at the very ends (2 ms), so the loop seam has no click
    f = int(0.002 * R)
    y[:f] *= np.linspace(0, 1, f)[:, None]
    y[-f:] *= np.linspace(1, 0, f)[:, None]
    return y / (np.abs(y).max() + 1e-9) * 0.7


if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "music/score.wav"
    dur = float(sys.argv[sys.argv.index("--dur") + 1]) if "--dur" in sys.argv else 39.8
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    M.write(out, render(dur))
    print(f"wrote {out} ({dur:.1f} s)")
