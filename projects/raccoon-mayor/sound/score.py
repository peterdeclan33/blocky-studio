"""The score of "Don't Notice Him": original, all code, following the story. Every section starts on its shot.
sneak (the town pretends) - parade - dumpster dinner waltz - chase - Mom - suspicion - showdown - sad - joy - hush - sneak again"""
import json, re, sys, wave
import numpy as np
sys.path.insert(0, "sound")
from instruments_src import R, hz, music_box, piano, pluck, pad, strings, kick, bell, put
src = open("src/coat/words.gen.ts").read()
W = json.loads(re.search(r"WORDS[^=]*= (.*);", src)[1]); G = json.loads(re.search(r"RANGE[^=]*= (.*);", src)[1]); DUR = float(re.search(r"DUR = ([\d.]+)", src)[1])
st = lambda n: 0.0 if n == 1 else (W[G[n - 1][0]][1] if n <= 48 else DUR)
C = {"Cm": ["C", "D#", "G"], "Fm": ["F", "G#", "C"], "G": ["G", "B", "D"], "G#": ["G#", "C", "D#"], "C": ["C", "E", "G"], "F": ["F", "A", "C"], "Am": ["A", "C", "E"], "Dm": ["D", "F", "A"], "E": ["E", "G#", "B"], "D#": ["D#", "G", "A#"], "A#": ["A#", "D", "F"]}
rng = np.random.default_rng(11)
def tone(ch, i, o): return hz(C[ch][i % 3], o + i // 3)
def bass(f, d=0.28):
    t = np.arange(int(d * R)) / R; return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.25 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 10) * np.minimum(1, t / 0.003)
def hat(d=0.05):
    t = np.arange(int(d * R)) / R; return np.diff(np.concatenate([[0], rng.standard_normal(len(t))])) * np.exp(-t * 90)
def snare(d=0.16):
    t = np.arange(int(d * R)) / R; return (0.6 * rng.standard_normal(len(t)) + np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 26)
def reed(f, d):  # clarinet / tuba / accordion body: odd harmonics
    t = np.arange(int(d * R)) / R; v = 1 + 0.004 * np.sin(2 * np.pi * 5 * t); return sum(np.sin(2 * np.pi * f * k * np.cumsum(v) / R) / k ** 1.3 for k in (1, 3, 5, 7)) * np.minimum(1, np.minimum(t / 0.02, np.maximum(0, d - t) / 0.05))
def brass(f, d):
    t = np.arange(int(d * R)) / R; return sum(np.sin(2 * np.pi * f * k * t) / k * np.minimum(1, t * 30 / k) for k in range(1, 8)) * np.minimum(1, np.maximum(0, d - t) / 0.05) * 0.6
SEC = [ # start, end, style, bpm, chords
    (st(1), st(2), "parade", 126, ["C", "G", "C", "F"]), (st(3), st(5), "sneak", 112, ["Cm", "Cm", "Fm", "G"]), (st(5), st(7), "dread", 80, ["Cm", "G#"]), (st(7), st(12), "sneak", 112, ["Cm", "Fm", "Cm", "G"]),
    (st(12), st(14), "hush", 84, ["Cm", "G#"]), (st(14), st(15), "sneak", 112, ["Cm", "G"]), (st(15), W[G[14][0] + 11][1], "parade", 126, ["C", "F", "G", "C"]), (st(19), st(20), "rise", 120, ["Cm"]),
    (st(22), st(24), "waltz", 168, ["C", "G", "F", "C"]), (st(25), st(33), "chase", 148, ["Cm", "Cm", "G#", "G"]), (st(33) + 1.4, st(34), "mom", 92, ["F", "C"]), (st(34), st(36), "dread", 80, ["Cm", "G#", "Fm", "G"]),
    (st(36), st(38), "chase", 112, ["Cm", "Fm"]), (st(38), W[G[37][0] + 8][1], "rise", 120, ["Cm"]), (st(40), st(41), "sad", 84, ["Am", "F"]), (st(41), st(44), "joy", 138, ["C", "F", "G", "C"]),
    (st(44), W[G[43][0] + 10][1], "mom", 100, ["F", "C"]), (st(45), st(47), "hush", 84, ["Cm", "G#", "Fm", "G"]), (st(47), DUR - 0.9, "sneak", 112, ["Cm", "G"])]
def render():
    out = np.zeros((int((DUR + 3) * R), 2))
    for a, b, sty, bpm, ch in SEC:
        buf = np.zeros((int((b - a + 3) * R), 2)); q = 60 / bpm; bar = (3 if sty == "waltz" else 4) * q; n = int(np.ceil((b - a) / bar))
        for i in range(n):
            t, c = i * bar, ch[i % len(ch)]; root = C[c][0]
            if sty == "sneak":
                for k in range(4): put(buf, bass(hz(root if k % 2 == 0 else C[c][2], 2)), t + k * q, 0.5)
                for k, m in enumerate([0, None, 1, 2, None, 1, 3, None]):
                    if m is not None: put(buf, pluck(tone(c, m + 3, 3), 0.4), t + k * q / 2, 0.3, 0.25); put(buf, reed(tone(c, m, 4), 0.11), t + k * q / 2, 0.09, -0.25)
                for k in range(4): put(buf, hat(), t + (k + 0.5) * q, 0.07, 0.4)
            elif sty == "parade":
                for k in range(4):
                    put(buf, reed(hz(root if k % 2 == 0 else C[c][2], 2), 0.2), t + k * q, 0.34); put(buf, snare(), t + (k + 0.5) * q, 0.1, 0.2); put(buf, brass(tone(c, 1, 3), 0.12), t + (k + 0.5) * q, 0.09)
                for k, m in enumerate([2, 2, 3, 4, 3, 2, 1, 2]): put(buf, brass(tone(c, m, 4) * (1.011 if k % 3 == 1 else 1), q * 0.42), t + k * q / 2, 0.13, -0.2)
            elif sty == "waltz":
                put(buf, bass(hz(root, 2), 0.35), t, 0.5)
                for k in (1, 2): [put(buf, reed(tone(c, m, 4), 0.16), t + k * q, 0.07, 0.2) for m in range(3)]
                for k, m in enumerate([4, 5, 4] if i % 2 else [3, 4, 2]): put(buf, reed(tone(c, m, 4), q * 0.9), t + k * q, 0.1, -0.2); put(buf, pluck(tone(c, m, 5), 0.3), t + k * q, 0.14, 0.3)
            elif sty == "chase":
                for k in range(8): put(buf, bass(hz(root, 2 if k % 4 else 1), 0.2), t + k * q / 2, 0.5); put(buf, hat(), t + (k + 0.5) * q / 2, 0.06, 0.4)
                for k in range(4): put(buf, kick(), t + k * q, 0.4)
                for k in (1, 3): put(buf, snare(), t + k * q, 0.16)
                put(buf, strings([hz(x, 3) for x in C[c]], bar + 0.05, False), t, 0.17)
                for k, m in enumerate([0, 0, 1, 0, 2, 1, 0, 1]): put(buf, pluck(tone(c, m + 3, 4), 0.2), t + k * q / 2, 0.2, 0.3)
            elif sty in ("dread", "hush"):
                put(buf, pad([hz(x, 3) for x in C[c]] + [hz(root, 2)], bar + 0.6, 0.3), t, 0.24)
                for k in (0, 2): put(buf, bass(hz(root, 1 if sty == "dread" else 2), 0.6), t + k * q, 0.55 if sty == "dread" else 0.2)
                for k, m in enumerate([4, 3, 5, 4]): put(buf, music_box(tone(c, m, 4), 1.2), t + k * q + (q / 2 if k % 2 else 0), 0.13 if sty == "hush" else 0.07, 0.3)
            elif sty == "rise":
                if i == 0: put(buf, strings([hz("C", 3), hz("F#", 3), hz("C", 4)], b - a, True), 0, 0.5)
                for k in range(8): put(buf, bass(hz("C", 2), 0.15), t + k * q / 2, 0.2 + 0.04 * k)
            elif sty in ("mom", "sad"):
                put(buf, pad([hz(x, 3 if sty == "sad" else 4) for x in C[c]], bar + 0.5, 0.35), t, 0.18); put(buf, piano(hz(root, 2), 2.5, 0.6), t, 0.26)
                for k, m in enumerate([2, 4, 3, 4, 5, 4, 3, 2]): put(buf, (piano if sty == "sad" else music_box)(tone(c, m, 3 if sty == "sad" else 4), 1.1), t + k * q / 2, 0.17, 0.2)
            elif sty == "joy":
                for k in range(4): put(buf, bass(hz(root if k % 2 == 0 else C[c][2], 2)), t + k * q, 0.5); put(buf, snare(0.12), t + (k + 0.5) * q, 0.12); put(buf, kick(), t + k * q, 0.3); [put(buf, reed(tone(c, m, 4), 0.1), t + (k + 0.5) * q, 0.06) for m in range(3)]
                for k, m in enumerate([3, 4, 5, 4, 5, 6, 5, 4]): put(buf, brass(tone(c, m, 4), q * 0.4), t + k * q / 2, 0.12, -0.2); put(buf, bell(tone(c, m, 5), 0.6), t + k * q / 2, 0.04, 0.4)
        m = int((b - a) * R); f = int(0.06 * R); buf = buf[: m + f]; buf[m:] *= np.linspace(1, 0, len(buf) - m)[:, None]; s = int(a * R); out[s:s + len(buf)] += buf
    e = DUR - 0.75  # the last button: three plucked notes and a bell
    for k, (nn, o) in enumerate([("G", 3), ("B", 3), ("C", 4)]): put(out, pluck(hz(nn, o), 0.5), e + k * 0.13, 0.5)
    y = np.tanh(out[: int(DUR * R)] * 1.1); return y / np.abs(y).max() * 0.7
if __name__ == "__main__":
    import os; os.makedirs("out/audio", exist_ok=True); y = render()
    with wave.open("out/audio/score.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
    print("score", round(len(y) / R, 1), "s")
