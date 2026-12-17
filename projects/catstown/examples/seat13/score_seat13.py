"""An original score for "Never Sit in Seat 13", synthesized in numpy (no samples, no licensed music).

A music box (bell partials, fast decay) over a soft pad, in A minor, 72 bpm. Sections follow the story (from
src/plan.gen.ts): the street (curious), past the last streetlight (sparse, low), Hollow Lane (a drone and single
notes), long ago (the motif slow and sad), the light (the pad swells into C major on the word "light"), home
(the motif in major, a last chord). A long reverb glues it.

    python sound/score.py [--out music/score.wav]
"""
import argparse, json, re
from pathlib import Path
import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parent.parent


def plan():
    src = (ROOT / "src" / "plan.gen.ts").read_text()
    shots = json.loads(re.search(r"export const SHOTS = (\[.*?\]) as const;", src, re.S).group(1))
    words = json.loads(re.search(r"export const WORDS: \[string, number, number\]\[\] = (\[.*?\]);", src, re.S).group(1))
    dur = int(re.search(r"export const DURATION = (\d+);", src).group(1)) / 30
    return {s["id"]: s["t"] for s in shots}, words, dur


def hz(n):  # note name -> Hz
    names = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
    m = re.match(r"([A-G]#?)(\d)", n)
    return 440.0 * 2 ** ((names[m.group(1)] + 12 * (int(m.group(2)) + 1) - 69) / 12)


def bell(f, dur=2.2, vel=1.0):
    t = np.arange(int(dur * SR)) / SR
    y = np.zeros_like(t)
    for k, a, d in ((1, 1.0, 1.6), (2.0, 0.28, 0.9), (3.0, 0.12, 0.5), (4.2, 0.07, 0.35), (5.4, 0.04, 0.25)):
        y += a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * d * 2.2)
    att = np.minimum(1, t / 0.004)
    return y * att * vel


def pad(freqs, dur, att=1.5, rel=1.5):
    t = np.arange(int(dur * SR)) / SR
    y = np.zeros_like(t)
    for f in freqs:
        for det in (-0.004, 0.0, 0.004):
            ff = f * (1 + det)
            y += np.sin(2 * np.pi * ff * t) + 0.25 * np.sin(2 * np.pi * 2 * ff * t) + 0.08 * np.sin(2 * np.pi * 3 * ff * t)
    env = np.minimum(1, t / att) * np.minimum(1, np.maximum(0, (dur - t) / rel))
    return y * env / (3 * len(freqs))


def reverb(x, sec=2.6, mix=0.32, seed=3):
    r = np.random.default_rng(seed)
    n = int(sec * SR)
    ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR * (6.9 / sec))
    ir[: int(0.012 * SR)] = 0
    # darker tail
    k = 64
    ir = np.convolve(ir, np.ones(k) / k, mode="same")
    ir /= np.sqrt(np.sum(ir ** 2))
    L = len(x) + n
    N = 1 << int(np.ceil(np.log2(L)))
    wet = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[: len(x)]
    return (1 - mix) * x + mix * wet * 0.6


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--out", default=str(ROOT / "music" / "score.wav"))
    o = a.parse_args()
    T, W, dur = plan()
    n = int((dur + 3) * SR)
    box = np.zeros(n)
    low = np.zeros(n)

    def put(buf, t, y, g=1.0):
        s = int(t * SR)
        if s >= n:
            return
        e = min(n, s + len(y))
        buf[s:e] += y[: e - s] * g

    beat = 60 / 76
    word_t = lambda w, after: next(x[1] for x in W if x[1] >= after - 0.02 and re.sub(r"[^a-z'-]", "", x[0].lower()) == w)
    # the motif (A minor): bars of 8 eighths; MAJOR = the same shape in C major for the ending
    MOTIF = ["E5", "C5", "A4", "C5", "B4", "G#4", "E4", "G#4", "A4", "C5", "E5", "A5", "G5", "E5", "D5", "B4"]
    MAJOR = ["E5", "C5", "G4", "C5", "D5", "B4", "G4", "B4", "C5", "E5", "G5", "C6", "B5", "G5", "E5", "D5"]
    ARP = {"Am": ["A3", "E4", "A4", "C5"], "F": ["F3", "C4", "F4", "A4"], "C": ["C4", "G4", "C5", "E5"], "E": ["E3", "B3", "E4", "G#4"],
           "Dm": ["D4", "A4", "D5", "F5"], "G": ["G3", "D4", "G4", "B4"]}
    PADS = {"Am": ["A2", "E3", "C4"], "F": ["F2", "C3", "A3"], "C": ["C3", "G3", "E4"], "E": ["E2", "B2", "G#3"], "Dm": ["D3", "A3", "F4"], "G": ["G2", "D3", "B3"]}

    def thump(dur=0.35):
        t = np.arange(int(dur * SR)) / SR
        f = 48 + 40 * np.exp(-t * 30)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11)

    def section(t0, t1, prog, motif=None, density=1.0, gain=1.0, slow=1.0, padg=1.0, pulse=0.0):
        bar = 8 * beat / 2 * slow  # 4 beats
        t = t0
        i = 0
        while t < t1 - 0.3:
            ch = prog[i % len(prog)]
            put(low, t, pad([hz(f) for f in PADS[ch]], min(bar, t1 - t) + 1.6, att=0.6 * slow, rel=1.4), 0.5 * padg * gain)
            for k in range(8):
                tt = t + k * beat / 2 * slow
                if tt >= t1:
                    break
                if pulse and k % 2 == 0:
                    put(low, tt, thump(), pulse * gain)
                if motif and (i % 4) in (1, 2):
                    note = motif[((i % 2) * 8 + k) % 16]
                    put(box, tt, bell(hz(note), vel=0.9), 0.32 * gain)
                elif np.random.default_rng(int(tt * 100)).random() < density:
                    put(box, tt, bell(hz(ARP[ch][k % 4] if k < 4 else ARP[ch][3 - k % 4]), vel=0.7), 0.2 * gain)
            t += bar
            i += 1

    # 1 the rule: mysterious music box, the motif, a soft pulse like an engine
    section(0.0, T["S009"], ["Am", "F", "C", "E"], motif=MOTIF, density=0.9, pulse=0.18)
    # 2 the first day: nervous, lighter
    section(T["S009"], T["S014"], ["C", "G", "Am", "E"], density=0.7, gain=0.85, pulse=0.12)
    # 3 the hush: a low drone and a slow heartbeat only
    put(low, T["S014"], pad([hz("A1"), hz("E2")], T["S023"] - T["S014"] + 1.0, att=0.4, rel=1.0), 0.35)
    for tt in np.arange(T["S014"] + 0.3, T["S022"], 0.95):
        put(low, tt, thump(), 0.3)
        put(low, tt + 0.22, thump(), 0.18)
    # 4 lunch, the truth: sparse and curious
    section(T["S023"], T["S026"], ["Am", "Dm", "Am", "E"], density=0.35, gain=0.75, slow=1.2)
    # 5 the memory: warm for Leo in the seat, then cold and slow when he leaves; dawn: the motif alone
    section(T["S026"], T["S027"], ["C", "F"], density=0.9, gain=0.85, slow=1.1, padg=1.2)
    section(T["S027"], T["S033"], ["Am", "F", "Dm", "E"], motif=MOTIF, density=0.3, gain=0.8, slow=1.6, padg=1.1)
    # 6 the next day: hesitant, then Mr. Hal's kindness: warm swell
    section(T["S033"], T["S040"], ["Am", "F", "C", "G"], density=0.55, gain=0.85, pulse=0.1)
    section(T["S040"], T["S046"], ["C", "G", "Am", "F"], density=0.85, gain=0.95, padg=1.3)
    # 7 the montage: bright and quick
    section(T["S046"], T["S052"], ["C", "F", "G", "C"], motif=MAJOR, density=1.0, gain=1.0, slow=0.75, pulse=0.2)
    # 8 the last day: golden, steady
    section(T["S052"], T["S060"], ["F", "C", "G", "Am"], density=0.85, gain=0.95, pulse=0.14)
    # 9 Leo is back: a held suspense chord, then the motif in major, full
    put(low, T["S060"], pad([hz("E2"), hz("B2"), hz("G#3")], T["S061"] - T["S060"] + 0.5, att=0.3, rel=0.5), 0.6)
    section(T["S061"], T["S067"], ["C", "G", "Am", "F"], motif=MAJOR, density=0.9, gain=1.1, padg=1.4)
    # 10 the end: a last C major chord on "two"
    two = word_t("two", T["S067"])
    put(low, T["S067"], pad([hz(f) for f in ("F2", "C3", "A3")], two - T["S067"] + 0.3, att=0.4, rel=0.3), 0.6)
    put(low, two, pad([hz(f) for f in ("C3", "G3", "E4", "C5")], dur - two + 2.5, att=0.1, rel=2.0), 0.85)
    for k, f in enumerate(["C5", "E5", "G5", "C6"]):
        put(box, two + k * 0.1, bell(hz(f), dur=3.5, vel=0.8), 0.3)

    y = box + low * 0.55
    y = reverb(y)
    y = y[: int((dur + 2.0) * SR)]
    fade = np.minimum(1, np.arange(len(y)) / (0.6 * SR))
    y *= fade
    y /= np.max(np.abs(y)) + 1e-9
    y *= 0.8
    st = np.stack([y, np.roll(y, int(0.011 * SR)) * 0.96], 1)
    Path(o.out).parent.mkdir(parents=True, exist_ok=True)
    import wave
    with wave.open(o.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype("<i2").tobytes())
    print("wrote", o.out, f"{len(y) / SR:.1f} s")


if __name__ == "__main__":
    main()
