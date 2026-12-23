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
    if kind == "tweet":  # a referee's pea whistle, var >= 100: long
        d = 1.1 if var >= 100 else 0.45
        n = int(d * SR); q = np.arange(n) / SR
        f = 2850 * (1 + 0.035 * np.sign(np.sin(2 * np.pi * 38 * q)) * (0.7 + 0.3 * r.random()))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sin(ph) + 0.35 * np.sin(2.01 * ph)) * (0.72 + 0.28 * np.sin(2 * np.pi * 38 * q)) + 0.12 * hp_fast(r.standard_normal(n), 3000)
        e = np.minimum(1, q / 0.015) * np.minimum(1, (d - q) / 0.06)
        return norm(room(stereo(x * e, 0), 0.7, 0.28, var), -5)
    if kind == "bell":  # the school bell: a fast clapper on metal
        d = 1.15; n = int(d * SR); q = np.arange(n) / SR; x = np.zeros(n)
        for k in range(int(d * 17)):
            a = int(k / 17 * SR); m = n - a; u = np.arange(m) / SR
            x[a:] += sum(g * np.sin(2 * np.pi * h * u) for h, g in ((1180, 1), (2310, 0.7), (3460, 0.5), (5120, 0.3))) * np.exp(-u * 16)
        return norm(room(stereo(x * np.minimum(1, (d - q) / 0.25), pan), 0.8, 0.25, var), -9)
    if kind == "rap":  # knuckles on a hollow metal door
        d = 0.3; n = int(d * SR); q = np.arange(n) / SR
        x = np.sin(2 * np.pi * 190 * j * q) * np.exp(-q * 22) + 0.5 * np.sin(2 * np.pi * 410 * j * q) * np.exp(-q * 34) + 0.4 * lp_fast(r.standard_normal(n), 2500) * np.exp(-q * 90)
        return norm(room(stereo(x, pan * 0.4), 0.7, 0.3, var), -5)
    if kind == "latch":  # the lock: two small metal clacks and the boom of the stairwell
        d = 1.6; n = int(d * SR); q = np.arange(n) / SR; x = np.zeros(n)
        for a, g in ((0, 0.6), (0.055, 1.0)):
            i = int(a * SR); u = np.arange(n - i) / SR
            x[i:] += g * (0.7 * hp_fast(r.standard_normal(n - i), 1800) * np.exp(-u * 130) + np.sin(2 * np.pi * 1650 * u) * np.exp(-u * 60) + 0.9 * np.sin(2 * np.pi * 88 * u) * np.exp(-u * 12))
        return norm(room(stereo(x, 0), 1.6, 0.4, var), -3)
    if kind == "wheels":  # roller skates rushing past
        d = 0.9; n = int(d * SR); q = np.linspace(0, 1, n)
        x = bp_sweep(r.standard_normal(n), 500, 1500, q=1.5) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 24 * q * d))) * np.sin(np.pi * q ** 0.6) ** 1.5
        return norm(np.stack([x * (0.25 + 0.75 * (1 - q)), x * (0.25 + 0.75 * q)], 1), -8)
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
    if kind == "knock":  # a knuckle tapping on glass: a hard click with a bright, short ring
        d = 0.35
        n = int(d * SR)
        t = tt(d)
        tick = hp_fast(r.standard_normal(n), 1500) * env(n, 0.0003, curve=60)
        ring = sum(np.sin(2 * np.pi * f * j * t) * a for f, a in ((2350, 1), (3710, 0.5), (5480, 0.25))) * env(n, 0.0005, curve=22)
        body = np.sin(2 * np.pi * 180 * j * t) * env(n, 0.001, curve=30)
        return norm(room(stereo(tick * 0.6 + ring * 0.35 + body * 0.5, pan), 0.3, 0.16, var), -7)
    if kind == "flash":  # camera: shutter clack then the flash whine
        d = 0.6
        n = int(d * SR)
        t = tt(d)
        c1 = hp_fast(r.standard_normal(n), 900) * env(n, 0.0003, curve=80)
        c2 = np.roll(c1, int(0.045 * SR)) * 0.7
        whine = np.sin(2 * np.pi * np.cumsum(2200 + 3800 * t / d) / SR) * np.exp(-4 * t) * 0.12
        return norm(room(stereo(c1 + c2 + whine, pan), 0.25, 0.12, var), -8)
    if kind == "laugh":  # a short warm "ha-ha-ha": voiced pulses with a formant
        d = 0.9
        n = int(d * SR)
        t = tt(d)
        f0 = 230 * j * (1 - 0.15 * t / d)
        src = np.sign(np.sin(2 * np.pi * np.cumsum(f0) / SR)) + 0.3 * r.standard_normal(n)
        x = bp_sweep(src, 800, 700, q=3) + 0.5 * bp_sweep(src, 1300, 1150, q=4)
        gate = np.clip(np.sin(2 * np.pi * 5.2 * t) * 1.5, 0, 1) ** 1.5 * env(n, 0.01, curve=1.8)
        return norm(room(stereo(x * gate, pan), 0.4, 0.2, var), -11)
    if kind == "growl":  # a low dog growl: rough low saw, rumbling
        d = 1.3
        n = int(d * SR)
        t = tt(d)
        f0 = 92 * j * (1 + 0.06 * np.sin(2 * np.pi * 3.1 * t))
        saw = 2 * ((np.cumsum(f0) / SR) % 1) - 1
        am = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 11 * t + r.random()))
        x = bp_sweep(saw * am + 0.25 * r.standard_normal(n), 420, 520, q=1.6)
        e = np.minimum(1, t / 0.18) * np.minimum(1, (d - t) / 0.25)
        return norm(room(stereo(lp_fast(x * e, 1800), pan), 0.35, 0.15, var), -6)
    if kind == "grab":  # a sudden grab: a cloth snap and a low hit
        d = 0.3
        n = int(d * SR)
        snap = bp_sweep(r.standard_normal(n), 2500, 700, q=1.2) * env(n, 0.0008, curve=16)
        th = sfx("thud", var)[:n, 0] * 0.6
        return norm(room(stereo(snap + th, pan), 0.25, 0.12, var), -5)
    if kind == "clink":  # fork on a plate
        d = 0.5
        n = int(d * SR)
        t = tt(d)
        x = sum(np.sin(2 * np.pi * f * j * t) * a for f, a in ((3120, 1), (4890, 0.6), (6710, 0.3))) * env(n, 0.0004, curve=14)
        x += hp_fast(r.standard_normal(n), 3000) * env(n, 0.0003, curve=70) * 0.4
        return norm(room(stereo(x, pan), 0.35, 0.2, var), -12)
    raise ValueError(f"unknown sfx {kind!r}")


SFX = ["cut", "pop", "thud", "step", "whoosh", "swish", "boing", "ding", "sparkle", "click", "creak", "door", "riser", "hit", "bloop", "zap", "tick", "squeak", "swing", "knock", "flash", "laugh", "growl", "grab", "clink"]
# where the hit of each sound is (s from its start): the mixer lines that point up with the cue time
HIT = {"cut": 0.07, "riser": 1.2, "door": 0.65}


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


BEDS = ["park", "street_night", "hallway", "store", "room_night", "space", "suburb", "quiet", "hollow"]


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
