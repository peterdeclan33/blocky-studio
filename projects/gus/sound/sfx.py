"""Sound made in code (plus): every SFX and every ambience bed is synthesised here with numpy. No downloads, no
samples, no paid services, so there is nothing to license. Deterministic: the same (kind, var) is always the same sound,
and var changes it a little (pitch, length, pan) so repeated cuts never sound looped.

    python sound/sfx.py --demo out/sfx_demo.wav     # every SFX in a row, then 3 s of every bed (listen to it once)

Used by sound/mix.py. 48 kHz stereo float32 arrays, shape (n, 2).
SFX  : cut (the whoosh on every hard cut), pop, thud, step, whoosh, swish, boing, ding, sparkle, click, creak, door,
       riser (ends ON its cue time), hit, bloop, zap, tick, squeak, swing (a chain creak for a swing)
BEDS : park, street_night, hallway, store, room_night, space, suburb, quiet (place ambience, looped seamlessly)
"""
import argparse, wave
from pathlib import Path

import numpy as np

SR = 48000


# ------------------------------------------------------------------ building blocks
def _seed(seed):
    h = 2166136261
    for ch in repr(seed).encode():
        h = ((h ^ ch) * 16777619) % (2**32)
    return h


def tt(dur):
    return np.arange(int(dur * SR)) / SR


def env(n, a=0.005, r=None, curve=4.0):
    """attack (s) then exponential-ish decay to 0 over the rest"""
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    rest = n - na
    if rest > 0:
        e[na:] = np.exp(-curve * np.linspace(0, 1, rest)) * (1 - np.linspace(0, 1, rest) ** 6)
    return e


def lp(x, fc):
    """one-pole low-pass (fc may be an array: a sweep)"""
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s
        y[i] = s
    return y


def lp_fast(x, fc, order=2):
    """static low-pass via FFT (brick-wall with a soft knee), fast for long beds"""
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    X *= 1 / np.sqrt(1 + (f / fc) ** (2 * order))
    return np.fft.irfft(X, n)


def hp_fast(x, fc, order=2):
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    X *= 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X, n)


def bp_sweep(x, f0, f1, q=2.0):
    """band-pass that sweeps f0 -> f1 (state-variable filter, sample by sample)"""
    n = len(x)
    fc = np.geomspace(max(f0, 20), max(f1, 20), n)
    y = np.empty(n)
    low = band = 0.0
    damp = 1.0 / q
    for i in range(n):
        f = 2 * np.sin(np.pi * min(fc[i], SR / 6) / SR)
        high = x[i] - low - damp * band
        band += f * high
        low += f * band
        y[i] = band
    return y


def sine_sweep(f0, f1, dur, curve="exp"):
    t = tt(dur)
    f = np.geomspace(f0, f1, len(t)) if curve == "exp" else np.linspace(f0, f1, len(t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def pink(n, r):
    w = r.standard_normal(n)
    X = np.fft.rfft(w)
    f = np.fft.rfftfreq(n, 1 / SR)
    X /= np.sqrt(np.maximum(f, 20))
    y = np.fft.irfft(X, n)
    return y / (np.abs(y).max() + 1e-9)


def stereo(x, pan=0.0, width=0.0, r=None):
    """equal-power pan (-1 left .. 1 right); width > 0 adds a tiny decorrelated delay on one side"""
    a = (pan + 1) * np.pi / 4
    L, R = np.cos(a) * x, np.sin(a) * x
    if width > 0:
        d = int(width * 0.012 * SR)
        R = np.concatenate([np.zeros(d), R[: len(R) - d]]) if d else R
    return np.stack([L, R], 1)


def room(x, size=0.35, mix=0.18, seed=0):
    """small convolution reverb (decaying noise IR), so sounds sit in a space instead of on the screen"""
    r = np.random.default_rng(seed + 7)
    n = int(size * SR)
    ir = r.standard_normal((n, 2)) * np.exp(-6 * np.linspace(0, 1, n))[:, None]
    ir = np.stack([lp_fast(ir[:, 0], 5000), lp_fast(ir[:, 1], 5000)], 1)
    ir /= np.sqrt((ir**2).sum(0)) + 1e-9
    if x.ndim == 1:
        x = stereo(x)
    m = len(x) + n
    out = np.zeros((m, 2))
    for c in range(2):
        L = 1 << int(np.ceil(np.log2(m)))
        out[:, c] = np.fft.irfft(np.fft.rfft(x[:, c], L) * np.fft.rfft(ir[:, c], L), L)[:m]
    dry = np.zeros((m, 2))
    dry[: len(x)] = x
    return dry * (1 - mix) + out * mix


def norm(x, peak_db=-6.0):
    return x / (np.abs(x).max() + 1e-9) * 10 ** (peak_db / 20)


# ------------------------------------------------------------------ the SFX
def sfx(kind, var=0):
    """(n, 2) float array; the sound's 'hit' is at sample 0 except riser (its hit is at the END) and cut (centred at
    0.06 s so the whoosh peaks right on the cut)"""
    r = np.random.default_rng(_seed((kind, var)))
    j = 1 + 0.08 * (r.random() - 0.5) * 2  # +-8 % pitch / length jitter per var
    pan = 0.35 * (r.random() - 0.5) * 2
    if kind == "cut":
        d = 0.24 * j
        n = int(d * SR)
        x = bp_sweep(r.standard_normal(n), 300 * j, 3200 * j if var % 2 else 2200 * j, q=1.6)
        e = np.sin(np.pi * np.clip(np.linspace(0, 1, n) ** 0.7, 0, 1)) ** 2
        y = stereo(x * e, pan * 0.6, 0.5)
        return norm(y, -9)
    if kind == "pop":
        d = 0.11
        x = sine_sweep(1100 * j, 320 * j, d) * env(int(d * SR), 0.001, curve=5)
        click = r.standard_normal(int(0.004 * SR)) * np.linspace(1, 0, int(0.004 * SR))
        x[: len(click)] += 0.15 * lp_fast(click, 4000)
        return norm(room(stereo(x, pan), 0.25, 0.12, var), -6)
    if kind == "thud":
        d = 0.42
        n = int(d * SR)
        body = sine_sweep(110 * j, 42, d) * env(n, 0.002, curve=7)
        nz = lp_fast(r.standard_normal(n), 600) * env(n, 0.001, curve=18)
        return norm(room(stereo(body + 0.6 * nz / (np.abs(nz).max() + 1e-9), pan * 0.5), 0.3, 0.1, var), -4)
    if kind == "step":
        d = 0.07
        n = int(d * SR)
        x = lp_fast(r.standard_normal(n), 1400 * j) * env(n, 0.001, curve=12) + 0.4 * sine_sweep(160, 70, d) * env(n, 0.001, curve=10)
        return norm(stereo(x, pan), -12)
    if kind == "whoosh":
        d = 0.55 * j
        n = int(d * SR)
        x = bp_sweep(r.standard_normal(n), 250, 1800 * j, q=1.2)
        e = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
        y = np.stack([x * e * np.linspace(1, 0.3, n), x * e * np.linspace(0.3, 1, n)], 1)
        return norm(y, -8)
    if kind == "swish":
        d = 0.18 * j
        n = int(d * SR)
        x = bp_sweep(r.standard_normal(n), 2500, 6000, q=2.2) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
        return norm(stereo(x, pan), -10)
    if kind == "boing":
        d = 0.6
        t = tt(d)
        f = 240 * j * (1 + 0.5 * np.exp(-6 * t)) * (1 + 0.06 * np.sin(2 * np.pi * 16 * t) * np.exp(-3 * t))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, curve=4)
        x += 0.3 * np.sin(2 * 2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, curve=7)
        return norm(room(stereo(x, pan), 0.3, 0.12, var), -7)
    if kind in ("ding", "tick"):
        d = 1.2 if kind == "ding" else 0.08
        t = tt(d)
        f0 = (1320 if kind == "ding" else 2600) * j
        x = sum(a * np.sin(2 * np.pi * f0 * m * t) * np.exp(-t * dk) for m, a, dk in ((1, 1, 3), (2.76, 0.45, 6), (5.4, 0.25, 11), (8.9, 0.1, 18)))
        x *= env(len(t), 0.001, curve=0.5)
        return norm(room(stereo(x, pan), 0.5, 0.2, var), -9 if kind == "ding" else -14)
    if kind == "sparkle":
        d = 0.9
        n = int(d * SR)
        y = np.zeros((n, 2))
        for k in range(14):
            t0 = int(r.random() ** 1.6 * 0.6 * SR)
            g = sfx("tick", var * 31 + k)[: int(0.08 * SR)] * (0.4 + 0.6 * r.random())
            f = 1 + 0.6 * r.random()
            idx = (np.arange(int(len(g) / f)) * f).astype(int)
            g = g[idx]
            y[t0 : t0 + len(g)] += stereo(g[:, 0], r.random() * 1.6 - 0.8)[: n - t0]
        return norm(room(y, 0.6, 0.3, var), -10)
    if kind == "click":
        n = int(0.025 * SR)
        x = hp_fast(r.standard_normal(n), 1500) * env(n, 0.0005, curve=30)
        return norm(stereo(x, pan), -12)
    if kind in ("creak", "swing"):
        d = 0.7 if kind == "creak" else 0.55
        t = tt(d)
        f = (95 if kind == "creak" else 140) * j * (1 + 0.25 * np.sin(2 * np.pi * 1.3 * t)) * (1 + 0.04 * r.standard_normal(len(t)).cumsum() / np.sqrt(len(t)))
        ph = np.cumsum(f) / SR
        saw = 2 * (ph % 1) - 1
        x = bp_sweep(saw, 600, 1500 if kind == "creak" else 2400, q=4) * np.sin(np.pi * np.linspace(0, 1, len(t))) ** 0.8
        if kind == "swing":
            x += 0.06 * lp_fast(hp_fast(r.standard_normal(len(t)), 2500), 7000) * (np.sin(2 * np.pi * 9 * t) > 0.7)  # chain links
        return norm(room(stereo(x, pan), 0.4, 0.15, var), -11)
    if kind == "door":
        th = sfx("thud", var)
        cr = sfx("creak", var)
        y = np.zeros((len(cr) + len(th), 2))
        y[: len(cr)] += cr * 0.7
        y[len(cr) - int(0.05 * SR) : len(cr) - int(0.05 * SR) + len(th)] += th
        return norm(y, -5)
    if kind == "riser":
        d = 1.2
        n = int(d * SR)
        nz = bp_sweep(r.standard_normal(n), 200, 5000, q=1.4)
        tone = sine_sweep(180 * j, 720 * j, d) * 0.35
        e = np.linspace(0, 1, n) ** 2.2
        e[-int(0.01 * SR) :] *= np.linspace(1, 0, int(0.01 * SR))
        return norm(room(stereo((0.55 * lp_fast(nz, 6000) / (np.abs(nz).max() + 1e-9) + tone) * e, 0, 0.6), 0.5, 0.2, var), -8)
    if kind == "hit":
        th = sfx("thud", var)
        n = int(0.15 * SR)
        crack = hp_fast(r.standard_normal(n), 2000) * env(n, 0.0005, curve=14)
        th[:n] += stereo(lp_fast(crack, 6000) * 0.22, pan)
        return norm(th, -3)
    if kind == "bloop":
        d = 0.16
        x = sine_sweep(320 * j, 900 * j, d) * env(int(d * SR), 0.002, curve=3)
        return norm(room(stereo(x, pan), 0.25, 0.1, var), -8)
    if kind == "zap":
        d = 0.3
        t = tt(d)
        f = 1800 * j * np.exp(-5 * t) + 200
        x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(len(t), 0.001, curve=5)
        return norm(stereo(lp_fast(x, 5000), pan), -12)
    if kind == "squeak":
        d = 0.14
        t = tt(d)
        f = 1500 * j * (1 + 0.3 * np.sin(np.pi * t / d))
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
        return norm(stereo(x, pan), -12)
    # ---- (gus) the bus, mouths, tears
    if kind == "honk":
        d = 0.42
        t = tt(d)
        x = sum(np.tanh(2.2 * np.sin(2 * np.pi * f * j ** 0.3 * t)) for f in (311, 392)) + 0.3 * np.sign(np.sin(2 * np.pi * 311 * t))
        e = np.minimum(1, t / 0.012) * np.minimum(1, (d - t) / 0.06)
        return norm(room(stereo(lp_fast(x * e, 3200), pan * 0.4), 0.45, 0.16, var), -4)
    if kind == "engine":
        d = 1.5
        t = tt(d)
        f = 48 * (1 + 0.5 * np.sin(np.pi * t / d))
        ph = np.cumsum(f) / SR
        x = lp_fast(2 * (ph % 1) - 1 + 0.5 * (2 * ((2 * ph) % 1) - 1), 420) + 0.12 * lp_fast(r.standard_normal(len(t)), 900)
        return norm(stereo(x * np.sin(np.pi * t / d) ** 0.7, pan, 0.3), -8)
    if kind == "chomp":
        d = 0.2
        n = int(d * SR)
        x = np.zeros(n)
        for t0, g in ((0, 1), (0.055, 0.55), (0.1, 0.35)):
            a = int(t0 * SR); m = int(0.05 * SR)
            x[a : a + m] += g * (lp_fast(r.standard_normal(m), 3400) * env(m, 0.0005, curve=9) + 0.8 * sine_sweep(300, 90, 0.05)[:m] * env(m, 0.0005, curve=6))
        return norm(room(stereo(x, pan * 0.4), 0.25, 0.1, var), -3)
    if kind == "gulp":
        d = 0.24
        t = tt(d)
        f = 210 * j * (1 + 0.9 * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 1.2
        return norm(room(stereo(lp_fast(x, 1200), 0), 0.25, 0.12, var), -6)
    if kind == "bubble":
        d = 0.5
        y = np.zeros((int(d * SR), 2))
        for k in range(6):
            a = int(r.random() * 0.38 * SR); m = 0.06 + 0.04 * r.random(); f0 = 300 + 500 * r.random()
            g = sine_sweep(f0, f0 * 2.1, m) * env(int(m * SR), 0.003, curve=4)
            y[a : a + len(g)] += stereo(g, r.random() * 1.2 - 0.6)[: len(y) - a]
        return norm(room(y, 0.25, 0.12, var), -9)
    if kind == "slurp":
        d = 0.42
        n = int(d * SR)
        x = bp_sweep(r.standard_normal(n), 700, 2600, q=5) * np.sin(np.pi * np.linspace(0, 1, n) ** 1.6) * (1 + 0.6 * np.sin(2 * np.pi * 31 * tt(d)[:n]))
        return norm(stereo(x, pan), -10)
    if kind == "gasp":
        d = 0.32
        n = int(d * SR)
        x = bp_sweep(r.standard_normal(n), 500, 1900, q=2.5) * np.linspace(0, 1, n) ** 1.4 * np.minimum(1, np.linspace(1, 0, n) * 14)
        return norm(room(stereo(x, pan), 0.3, 0.12, var), -9)
    if kind == "sob":
        d = 0.6
        t = tt(d)
        f = 330 * j * (1 - 0.3 * t / d) * (1 + 0.05 * np.sin(2 * np.pi * 7 * t))
        x = lp_fast(np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum(f) / SR)), 1100) * np.maximum(0, np.sin(2 * np.pi * 3.3 * t)) ** 0.8 * np.sin(np.pi * t / d)
        return norm(room(stereo(x, pan), 0.35, 0.18, var), -12)
    raise ValueError(f"unknown sfx {kind!r}")


SFX = ["cut", "pop", "thud", "step", "whoosh", "swish", "boing", "ding", "sparkle", "click", "creak", "door", "riser", "hit", "bloop", "zap", "tick", "squeak", "swing", "honk", "engine", "chomp", "gulp", "bubble", "slurp", "gasp", "sob"]
# where the hit of each sound is (s from its start): the mixer lines that point up with the cue time
HIT = {"cut": 0.07, "riser": 1.2, "door": 0.65, "gasp": 0.28}


# ------------------------------------------------------------------ the ambience beds
def _chirps(n, r, rate, f_lo, f_hi, gain):
    """birds: short FM sweeps at random times and pans"""
    y = np.zeros((n, 2))
    k = int(n / SR * rate)
    for _ in range(k):
        t0 = int(r.random() * (n - SR))
        notes = r.integers(2, 6)
        p = r.random() * 1.6 - 0.8
        g = gain * (0.3 + 0.7 * r.random())
        for m in range(notes):
            d = 0.05 + 0.08 * r.random()
            f0 = f_lo + (f_hi - f_lo) * r.random()
            x = sine_sweep(f0, f0 * (0.7 + 0.8 * r.random()), d) * np.sin(np.pi * np.linspace(0, 1, int(d * SR))) ** 2
            s = t0 + int(m * 0.11 * SR)
            if s + len(x) < n:
                y[s : s + len(x)] += stereo(x * g, p)
    return y


def _crickets(n, r, gain, f=4400):
    t = np.arange(n) / SR
    y = np.zeros((n, 2))
    for k in range(3):
        rate = 2.5 + r.random() * 1.5
        ph = r.random()
        chirp = (np.sin(2 * np.pi * (rate * t + ph)) > 0.55).astype(float)
        chirp = lp_fast(chirp, 60)
        trill = 0.5 + 0.5 * np.sin(2 * np.pi * 42 * t)
        x = np.sin(2 * np.pi * (f + 260 * k) * t) * chirp * trill
        y += stereo(x * gain * (0.5 + 0.5 * r.random()), [-0.7, 0.6, 0.0][k])
    return y


def _hum(n, f, gain):
    t = np.arange(n) / SR
    x = sum(a * np.sin(2 * np.pi * f * m * t) for m, a in ((1, 1), (2, 0.5), (3, 0.25), (4, 0.12)))
    return stereo(x * gain)


def bed(place, dur, seed=0):
    """(n, 2) ambience for a place. Loops seamlessly (the tail is crossfaded into the head)."""
    r = np.random.default_rng(_seed(("bed", place, seed)))
    xf = int(0.5 * SR)
    n = int(dur * SR) + xf
    wind = lambda fc, g: np.stack([lp_fast(pink(n, r), fc), lp_fast(pink(n, r), fc)], 1) * g
    if place in ("park", "suburb"):
        y = wind(500, 0.5) * (1 + 0.4 * np.sin(2 * np.pi * 0.11 * np.arange(n) / SR))[:, None]
        y += _chirps(n, r, 0.9 if place == "park" else 0.6, 2500, 5200, 0.22)
        y += wind(2500, 0.05)  # leaves
    elif place == "street_night":
        y = wind(250, 0.35) + _crickets(n, r, 0.05) + _hum(n, 60, 0.01)
        y += _chirps(n, r, 0.05, 900, 1400, 0.08)  # a far night bird, now and then
    elif place == "hallway":
        y = wind(900, 0.25) + _hum(n, 120, 0.025)
        y += np.stack([hp_fast(pink(n, r), 3000)] * 2, 1) * 0.02  # fluorescent buzz air
    elif place == "store":
        y = wind(1200, 0.3) + _hum(n, 100, 0.02)
        for k in range(int(dur / 2.5)):  # far beeps of a till
            t0 = int(r.random() * (n - SR))
            b = sfx("tick", seed * 100 + k)[:, 0] * 0.12
            y[t0 : t0 + len(b)] += stereo(b, r.random() * 1.2 - 0.6)[: n - t0]
    elif place == "room_night":
        y = wind(300, 0.15) + _crickets(n, r, 0.018, 3900) + _hum(n, 50, 0.006)
        for k in range(int(dur)):  # a quiet clock
            t0 = int(k * SR)
            b = sfx("click", 7 + (k % 2))[:, 0] * 0.08
            if t0 + len(b) < n:
                y[t0 : t0 + len(b)] += stereo(b, 0.4)
    elif place == "space":
        t = np.arange(n) / SR
        y = stereo(sum(np.sin(2 * np.pi * f * t + r.random() * 6) * a for f, a in ((55, 1), (82.4, 0.6), (110, 0.4), (164.8, 0.2))) * (1 + 0.3 * np.sin(2 * np.pi * 0.07 * t)), 0, 0.5) * 0.25
        y += wind(180, 0.2)
    elif place == "busride":
        t = np.arange(n) / SR
        y = stereo(lp_fast(2 * ((46 * t) % 1) - 1 + 0.5 * (2 * ((92.3 * t) % 1) - 1), 260), 0, 0.4) * 0.3 * (1 + 0.15 * np.sin(2 * np.pi * 1.7 * t))[:, None]
        y += wind(420, 0.35)
    elif place == "quiet":
        y = wind(400, 0.08)
    elif place == "hollow":  # a low uneasy drone, cold wind, a far creak now and then
        t = np.arange(n) / SR
        y = stereo(sum(np.sin(2 * np.pi * f * t + r.random() * 6) * a for f, a in ((49, 1), (73.4, 0.5), (51.5, 0.6))) * (1 + 0.35 * np.sin(2 * np.pi * 0.05 * t)), 0, 0.5) * 0.18
        y += wind(320, 0.3) * (1 + 0.5 * np.sin(2 * np.pi * 0.07 * t + 1))[:, None]
        for k in range(int(dur / 4.5)):
            t0 = int(r.random() * (n - 2 * SR))
            b = sfx("creak", seed * 50 + k)[:, 0] * 0.1
            y[t0 : t0 + len(b)] += stereo(b, r.random() * 1.4 - 0.7)[: n - t0]
    else:
        raise ValueError(f"unknown place {place!r}")
    # seamless loop: crossfade the last xf samples into the first
    fade = np.linspace(0, 1, xf)[:, None]
    y[:xf] = y[:xf] * fade + y[-xf:] * (1 - fade)
    y = y[: n - xf]
    return norm(y, -18)


BEDS = ["park", "street_night", "hallway", "store", "room_night", "space", "suburb", "quiet", "hollow", "busride"]


def write(path, y):
    y = np.clip(y, -1, 1)
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y * 32767).astype(np.int16).tobytes())


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--demo", default="out/sfx_demo.wav")
    a = ap.parse_args()
    parts = []
    for k in SFX:
        s = sfx(k, 1)
        parts += [s, np.zeros((int(0.35 * SR), 2))]
    for b in BEDS:
        parts += [bed(b, 3.0) * 2.5, np.zeros((int(0.3 * SR), 2))]
    write(a.demo, np.concatenate(parts))
    print("wrote", a.demo, f"({sum(len(p) for p in parts) / SR:.1f} s): {', '.join(SFX)} | beds: {', '.join(BEDS)}")
