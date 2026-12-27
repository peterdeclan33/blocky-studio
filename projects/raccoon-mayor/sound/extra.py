"""Story sounds of "Don't Notice Him", all synthesised (no samples). kind -> (n, 2) array, hit at sample 0."""
import numpy as np
import sfx as S
SR = S.SR
def T(d): return np.arange(int(d * SR)) / SR
def fm(f, d): return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, (int(d * SR),))) / SR)
def saw(f, d, h=14):
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, (int(d * SR),))) / SR
    return sum(np.sin(k * ph) / k for k in range(1, h))
def rng(k, v): return np.random.default_rng(S._seed((k, v)))
def make(kind, var=0):
    r = rng(kind, var); j = 1 + 0.12 * (r.random() - 0.5); pan = 0.3 * (r.random() - 0.5)
    N = lambda d: r.standard_normal(int(d * SR))
    if kind == "sneeze":  # a small "a-CHOO": a squeaky breath in would come before the hit, so just the choo
        d = 0.42; t = T(d); nz = S.hp_fast(N(d), 2200) * np.exp(-t * 11); v = fm(900 * np.exp(-t * 6) + 380, d) * np.exp(-t * 13)
        x = nz / np.abs(nz).max() + 0.8 * v; db = -5
    elif kind == "splash":
        d = 0.5; t = T(d); x = S.bp_sweep(N(d), 2600 * j, 500, q=1.1) * np.exp(-t * 8); x /= np.abs(x).max()
        for i in range(6):
            a = int((0.05 + r.random() * 0.3) * SR); b = fm(500 + 900 * T(0.06) / 0.06 + r.random() * 500, 0.06) * np.sin(np.pi * T(0.06) / 0.06); x[a:a + len(b)] += 0.35 * b
        db = -9
    elif kind == "clang":  # a dumpster lid
        d = 1.5; t = T(d); x = sum(a * np.sin(2 * np.pi * f * j * t + i) * np.exp(-t * k) for i, (f, a, k) in enumerate([(173, 1, 3.2), (311, .8, 3.8), (467, .7, 4.5), (742, .6, 6), (1130, .5, 8), (1874, .35, 11), (2950, .25, 16)]))
        x += 1.6 * S.lp_fast(N(d), 5000) * np.exp(-t * 45); db = -3
    elif kind == "siren":
        d = 2.3; t = T(d); f = 640 + 260 * np.sin(2 * np.pi * 0.95 * t - 1.2); x = S.lp_fast(saw(f, d, 8), 2600) * np.minimum(1, t / 0.3) * np.minimum(1, (d - t) / 0.5); db = -11
    elif kind == "bark":
        d = 0.2; t = T(d); f = (330 if var % 3 else 210) * j * (1 + 0.7 * np.exp(-t * 26)); x = np.tanh(2.5 * S.lp_fast(saw(f, d), 2400)) * np.sin(np.pi * np.minimum(1, t / d) ** 0.5) + 0.2 * S.lp_fast(N(d), 3000) * np.exp(-t * 30); db = -8
    elif kind == "chitter":  # a raccoon: a fast rattling purr of small squeaks
        d = 0.42; t = T(d); f = (760 + 260 * np.sin(2 * np.pi * 2.6 * t)) * j; x = S.lp_fast(saw(f, d, 7), 4200) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 27 * t))) * np.sin(np.pi * t / d); x = S.lp_fast(x, 5000); db = -13
    elif kind == "yelp":
        d = 0.24; t = T(d); x = S.lp_fast(saw((620 + 700 * np.sin(np.pi * t / d)) * j, d, 6), 4000) * np.sin(np.pi * t / d); db = -11
    elif kind == "net":  # rope whipping down and a soft slap
        d = 0.5; t = T(d); x = S.bp_sweep(N(d), 2600, 300, q=1.4) * np.exp(-t * 9); x = x / np.abs(x).max() + 0.9 * fm(95 * np.exp(-t * 9) + 50, d) * np.exp(-t * 12); db = -5
    elif kind == "whistle":  # someone whistling innocently at the sky
        d = 1.25; t = T(d); seq = [784, 988, 880, 784, 659, 784]; f = np.array([seq[min(5, int(q / d * 6))] for q in t], float); f = S.lp_fast(np.pad(f, 4000, mode="edge"), 28)[4000:-4000] * (1 + 0.008 * np.sin(2 * np.pi * 6 * t))
        x = fm(f, d) * np.minimum(1, np.minimum(t / 0.06, (d - t) / 0.1)) * (0.75 + 0.25 * np.cos(2 * np.pi * 6 / d * t)) ; db = -14
    elif kind == "gasp":  # a small crowd breathing in
        d = 0.55; t = T(d); x = sum(S.bp_sweep(N(d), 700 * q, 1900 * q, q=3) for q in (0.8, 1.0, 1.25)) * np.sin(np.pi * (t / d) ** 0.8) ** 1.5; db = -10
    elif kind == "aww":  # a brass band waking up, a little out of tune
        d = 0.75; t = T(d); x = sum(S.lp_fast(saw(f * (1 + 0.004 * np.sin(2 * np.pi * 5 * t)), d), 1800) for f in (261.6, 331.5, 389, 523)) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.12); db = -11
    elif kind == "stop":  # the band's record stops
        d = 0.4; t = T(d); x = S.bp_sweep(N(d), 3000, 250, q=5) * np.exp(-t * 7) * (1 + 0.8 * np.sin(2 * np.pi * 34 * t)); db = -8
    elif kind == "crunch":
        d = 0.3; x = np.zeros(int(d * SR))
        for i in range(9):
            a = int(r.random() * 0.2 * SR); b = S.hp_fast(N(0.03), 900) * np.linspace(1, 0, int(0.03 * SR)) ** 2; x[a:a + len(b)] += b * (0.4 + r.random())
        db = -10
    elif kind == "flap":  # cloth
        d = 0.32; t = T(d); x = S.lp_fast(N(d), 1500) * np.exp(-t * 9) * (0.55 + 0.45 * np.sin(2 * np.pi * 19 * t)); db = -8
    elif kind == "wag":  # a tail thumping on cloth, four times
        d = 0.8; t = T(d); x = np.zeros(len(t))
        for i in range(5):
            a = int(i * 0.155 * SR); q = T(0.1); b = S.lp_fast(N(0.1), 700) * np.exp(-q * 34); b = b / np.abs(b).max() + 0.7 * fm(120, 0.1) * np.exp(-q * 32); x[a:a + len(b)] += b[: len(x) - a]
        db = -9
    elif kind == "shh":
        d = 0.62; t = T(d); x = S.hp_fast(S.lp_fast(N(d), 7500), 2400) * np.minimum(1, t / 0.07) * np.minimum(1, (d - t) / 0.3); db = -13
    elif kind == "horn":  # a bus horn
        d = 0.4; t = T(d); x = S.lp_fast(saw(349, d) + saw(440, d), 2600) * np.minimum(1, np.minimum(t / 0.01, (d - t) / 0.05)); db = -13
    elif kind == "giggle":
        d = 0.9; t = T(d); x = np.zeros(len(t))
        for i in range(6):
            q = T(0.1); f = (430 - 18 * i) * j; b = S.lp_fast(saw(f * (1 + 0.25 * np.sin(np.pi * q / 0.1)), 0.1, 8), 2600) * np.sin(np.pi * q / 0.1); a = int(i * 0.14 * SR); x[a:a + len(b)] += b[: len(x) - a]
        db = -14
    elif kind == "cheer":
        d = 1.5; t = T(d); x = sum(S.bp_sweep(N(d), a, b, q=2.5) for a, b in ((500, 900), (900, 1500), (1500, 2100))) * np.sin(np.pi * (t / d) ** 0.5) * (1 + 0.3 * np.sin(2 * np.pi * 5 * t)); db = -13
    else: raise ValueError(kind)
    n = int(0.004 * SR); x = np.array(x, float); x[-n * 4:] *= np.linspace(1, 0, n * 4)
    return S.norm(S.room(S.stereo(x, pan), 0.3, 0.14, var), db)
_old = S.sfx
KINDS = {"sneeze", "splash", "clang", "siren", "bark", "chitter", "yelp", "net", "whistle", "gasp", "aww", "stop", "crunch", "flap", "wag", "shh", "horn", "giggle", "cheer"}
S.sfx = lambda kind, var=0: make(kind, var) if kind in KINDS else _old(kind, var)
