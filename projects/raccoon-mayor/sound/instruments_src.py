"""The score of "Presents Make You Older": an original piece made entirely in code (no samples, no existing tunes),
following the story in six sections, each one starting on its word:

  A  0.0   playful   C major, music box + pizzicato bass + sleigh bells      (the rule, Wren, Grandpa)
  B  46.4  eve       A minor, celesta notes over a dark pad                   ("Then came Christmas Eve")
  C  59.1  sad       A minor, slow piano arpeggios + pad                      ("Then he fell over")
  D  75.1  realise   F-G-Am-C, piano 8ths, the pad swelling                   ("That's when I understood")
  E  92.3  act       pulsing bass + heartbeat kick + rising strings           ("Grandpa opened the scarf")
  F  102.6 joy       C major, bells, music box melody, sleigh bells           ("His beard went brown")

The last bar resolves onto the same C chord and music-box figure section A starts with, so when the Short loops the
music runs straight on. Deterministic (fixed seeds). usage: python sound/music.py [out.wav] [--dur 114.2]
"""
import sys, wave
import numpy as np

R = 48000
BPM = 96
BEAT = 60 / BPM
rng = np.random.default_rng(7)

NOTE = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
def hz(name, octave):
    return 440.0 * 2 ** ((NOTE[name] + 12 * (octave + 1) - 69) / 12)
CHORD = {  # root, third, fifth (+ seventh/ninth colour where it helps)
    "C": ["C", "E", "G"], "Am": ["A", "C", "E"], "F": ["F", "A", "C"], "G": ["G", "B", "D"],
    "Dm": ["D", "F", "A"], "E": ["E", "G#", "B"], "Em": ["E", "G", "B"],
}

def env(n, a, d, sustain=0.0, curve=5.0):
    t = np.arange(n) / R
    e = np.where(t < a, t / max(a, 1e-4), sustain + (1 - sustain) * np.exp(-(t - a) * curve / max(d, 1e-4)))
    return e

def music_box(f, dur):
    n = int(dur * R); t = np.arange(n) / R
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 9) + 0.18 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 14)
    return x * env(n, 0.002, dur, 0, 4.2)

def celesta(f, dur):
    n = int(dur * R); t = np.arange(n) / R
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 4) + 0.2 * np.sin(2 * np.pi * f * 4.02 * t) * np.exp(-t * 8)
    return x * env(n, 0.004, dur, 0, 3.0)

def piano(f, dur, bright=1.0):
    n = int(dur * R); t = np.arange(n) / R
    x = np.zeros(n)
    for k, a in [(1, 1.0), (2, 0.45 * bright), (3, 0.22 * bright), (4, 0.1 * bright), (5, 0.05 * bright)]:
        x += a * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (1.6 + 0.9 * k))
    return x * env(n, 0.003, dur, 0, 2.2)

def bell(f, dur):
    n = int(dur * R); t = np.arange(n) / R
    x = np.zeros(n)
    for k, a, dk in [(1, 1.0, 1.2), (2.76, 0.5, 2.0), (5.4, 0.3, 3.2), (8.93, 0.15, 5.0)]:
        x += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * dk)
    return x * env(n, 0.002, dur, 0, 1.0)

def pluck(f, dur):
    n = int(dur * R); t = np.arange(n) / R
    x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)
    return x * np.exp(-t * 7)

def pad(freqs, dur, bright=0.5):
    n = int(dur * R); t = np.arange(n) / R
    x = np.zeros(n)
    for f in freqs:
        for det in (-0.004, 0.0, 0.005):
            ph = rng.uniform(0, 2 * np.pi)
            for k in range(1, 6):
                x += (bright ** (k - 1)) / k * np.sin(2 * np.pi * f * (1 + det) * k * t + ph * k)
    a = min(0.6, dur / 3)
    e = np.minimum(1, t / a) * np.minimum(1, (dur - t) / a)
    return x * e / (len(freqs) * 3)

def strings(freqs, dur, rise=True):
    n = int(dur * R); t = np.arange(n) / R
    vib = 1 + 0.003 * np.sin(2 * np.pi * 5.2 * t)
    x = np.zeros(n)
    for f in freqs:
        for k in range(1, 8):
            x += (0.62 ** (k - 1)) * np.sin(2 * np.pi * f * k * vib * t + rng.uniform(0, 6))
    e = (t / dur) ** 1.4 if rise else np.minimum(1, t / 0.4)
    return x * e * np.minimum(1, (dur - t) / 0.08) / len(freqs) / 2.5

def kick(dur=0.35):
    n = int(dur * R); t = np.arange(n) / R
    f = 48 + 70 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / R) * np.exp(-t * 11)

def sleigh(dur=0.12):
    n = int(dur * R); t = np.arange(n) / R
    x = rng.standard_normal(n)
    x = np.diff(np.concatenate([[0], x]))  # crude high-pass: bright jingle
    jing = sum(np.sin(2 * np.pi * f * t) for f in (5200, 6900, 8300)) * 0.3
    return (x * 0.5 + jing) * np.exp(-t * 38)

def put(buf, x, at, gain, pan=0.0):
    i = int(at * R)
    if i >= len(buf) or i + len(x) <= 0:
        return
    j = min(len(buf), i + len(x))
    seg = x[: j - i] * gain
    buf[i:j, 0] += seg * np.sqrt(0.5 * (1 - pan))
    buf[i:j, 1] += seg * np.sqrt(0.5 * (1 + pan))

# original melodies: scale-degree patterns over each chord (index into the chord tones, octave up with +3)
MOTIF_A = [0, 2, 4, 2, 3, 2, 1, 2]       # music box 8ths, playful
MOTIF_F = [4, 3, 2, 0, 1, 2, 4, 5]       # the same shape turned upward for the ending
def tone(ch, i, octave):
    names = CHORD[ch]
    return hz(names[i % 3], octave + i // 3)

SECTIONS = [  # start, end, name, progression (one chord per bar of 4 beats)
    (0.0, 46.4, "A", ["C", "Am", "F", "G"]),
    (46.4, 59.1, "B", ["Am", "F", "Dm", "E"]),
    (59.1, 75.1, "C", ["Am", "F", "C", "G"]),
    (75.1, 92.3, "D", ["F", "G", "Am", "C"]),
    (92.3, 102.6, "E", ["Am", "F", "C", "G"]),
    (102.6, None, "F", ["C", "G", "Am", "F"]),
]

def render(dur):
    buf = np.zeros((int((dur + 3) * R), 2))
    for s0, s1, name, prog in SECTIONS:
        s1 = dur if s1 is None else s1
        bar = 4 * BEAT
        nbar = int(np.ceil((s1 - s0) / bar))
        for b in range(nbar):
            t0 = s0 + b * bar
            if t0 >= s1:
                break
            ch = prog[b % len(prog)]
            root = CHORD[ch][0]
            last = t0 + bar >= s1
            span = min(bar, s1 - t0)
            if name == "A":
                put(buf, pad([hz(n, 4) for n in CHORD[ch]], span + 0.4, 0.35), t0, 0.16)
                for k in range(8):
                    put(buf, music_box(tone(ch, MOTIF_A[(k + b) % 8] + 3, 4), 0.9), t0 + k * BEAT / 2, 0.22, 0.2)
                for k in range(4):
                    put(buf, pluck(hz(root, 2) if k % 2 == 0 else hz(CHORD[ch][2], 2), 0.5), t0 + k * BEAT, 0.34, -0.1)
                    put(buf, sleigh(), t0 + k * BEAT + BEAT / 2, 0.07, 0.4)
            elif name == "B":
                put(buf, pad([hz(n, 3) for n in CHORD[ch]], span + 0.6, 0.25), t0, 0.22)
                for k in (0, 2):
                    put(buf, celesta(tone(ch, [2, 1][k // 2] + 3, 4), 2.4), t0 + k * BEAT, 0.2, 0.3)
            elif name == "C":
                put(buf, pad([hz(n, 3) for n in CHORD[ch]], span + 0.6, 0.3), t0, 0.2)
                put(buf, piano(hz(root, 2), 3.0, 0.6), t0, 0.28)
                for k, i in enumerate([0, 1, 2, 4]):
                    put(buf, piano(tone(ch, i, 3), 2.0, 0.7), t0 + k * BEAT, 0.2, 0.15 * (k - 1.5))
            elif name == "D":
                u = (t0 - s0) / (s1 - s0)
                put(buf, pad([hz(n, 3) for n in CHORD[ch]] + [hz(root, 4)], span + 0.5, 0.4 + 0.3 * u), t0, 0.18 + 0.12 * u)
                put(buf, piano(hz(root, 2), 2.5), t0, 0.26)
                for k in range(8):
                    put(buf, piano(tone(ch, [0, 1, 2, 3, 4, 3, 2, 1][k], 3), 1.2, 0.8), t0 + k * BEAT / 2, 0.15 + 0.05 * u, 0.2 * np.sin(k))
            elif name == "E":
                u = (t0 - s0) / (s1 - s0)
                put(buf, strings([hz(n, 3) for n in CHORD[ch]], span + 0.05, True), t0, 0.32 + 0.2 * u)
                for k in range(8):
                    put(buf, pluck(hz(root, 2), 0.3), t0 + k * BEAT / 2, 0.38)
                for k in (0, 0.35, 2, 2.35):  # heartbeat
                    put(buf, kick(), t0 + k * BEAT, 0.5 if k in (0, 2) else 0.32)
            elif name == "F":
                put(buf, pad([hz(n, 4) for n in CHORD[ch]] + [hz(root, 3)], span + 0.6, 0.45), t0, 0.2)
                put(buf, bell(hz(root, 5), 3.0), t0, 0.12, -0.2)
                put(buf, piano(hz(root, 2), 3.0), t0, 0.26)
                for k in range(8):
                    put(buf, music_box(tone(ch, MOTIF_F[(k + b) % 8] + 3, 4), 0.9), t0 + k * BEAT / 2, 0.22, 0.2)
                for k in range(8):
                    put(buf, sleigh(), t0 + k * BEAT / 2, 0.05 + 0.03 * (k % 2), 0.4)
    # the loop: the last 1.2 s lands on section A's first chord and first music-box note, so the restart continues it
    end = dur - 1.2
    put(buf, pad([hz(n, 4) for n in CHORD["C"]], 1.8, 0.35), end, 0.14)
    put(buf, music_box(tone("C", MOTIF_A[0] + 3, 4), 1.2), end + 0.6, 0.2, 0.2)
    y = buf[: int(dur * R)]
    # a short fade-in on section A so the loop seam has no click, and a soft limiter
    y[: int(0.03 * R)] *= np.linspace(0, 1, int(0.03 * R))[:, None]
    y = np.tanh(y * 1.2) / np.tanh(1.2)
    return y / (np.abs(y).max() + 1e-9) * 10 ** (-3 / 20)

def write(path, y):
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(R)
        w.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else "music/score.wav"
    dur = float(sys.argv[sys.argv.index("--dur") + 1]) if "--dur" in sys.argv else 114.2
    import os
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    write(out, render(dur))
    print(f"wrote {out} ({dur:.1f} s)")
