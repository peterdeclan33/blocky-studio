"""Story-world sounds made in code (no download): writes mono 48 kHz WAVs into the sfx folder.
usage: python synth_world.py <sfx dir> [name,name]
Used when the sound library host cannot be reached. Every sound is built from noise, sines and envelopes, so it is
free of any licence. Names and what they are:
  giant_boom   one huge footfall-like impact: a falling sub tone, a thump and a long low tail (2.8 s)
  rumble       steady deep earth rumble, a background layer (12 s)
  snore        one person's snore: a rattling in-breath and a soft out-breath (2.6 s)
  giant_snore  the same, an octave lower and slower, with a long low body (4 s)
  giant_groan  a huge low voice-like groan with formants (2.4 s)
  bell_toll    one strike of a large bronze bell with its partials (5 s)
  crowd_murmur many voices talking low, a background layer (12 s)
  crowd_gasp   a crowd's short gasp (1.2 s)
  wind_night   soft gusting wind, a background layer (12 s)
  crickets     night crickets, a background layer (12 s)
  birds_morning morning birdsong, a background layer (12 s)
  clink        ceramic cups knocking together (0.6 s)
  creak        a slow wooden creak, for houses tilting (1.4 s)
  baa          one sheep's bleat (0.8 s)"""
import os, sys, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)

def t_(sec): return np.arange(int(sec * SR)) / SR
def noise(sec): return rng.standard_normal(int(sec * SR)).astype(np.float64)
def band(x, lo, hi, soft=1.0):
    """zero-phase band filter in the frequency domain with soft (raised-cosine) edges of `soft` octaves"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-9
    g = np.ones_like(f)
    if lo: g *= np.clip(0.5 + 0.5 * np.log2(f / lo) / (soft / 2), 0, 1)
    if hi: g *= np.clip(0.5 - 0.5 * np.log2(f / hi) / (soft / 2), 0, 1)
    return np.fft.irfft(X * g, len(x))
def env(sec, a, d, shape=1.0):
    t = t_(sec); e = np.minimum(t / max(a, 1e-4), 1) * np.exp(-np.maximum(t - a, 0) / d); return e ** shape
def smooth(n, rate):
    """slow random control signal (0..1) with changes at about `rate` Hz"""
    k = max(int(n / SR * rate) + 3, 4); pts = rng.random(k)
    return np.interp(np.linspace(0, k - 3, n), np.arange(k), pts)
def osc(freq, sec):
    """sine whose frequency can be an array (glides)"""
    f = np.broadcast_to(freq, (int(sec * SR),)); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def saw(freq, sec):
    f = np.broadcast_to(freq, (int(sec * SR),)); ph = np.cumsum(f) / SR; return 2 * (ph % 1) - 1
def formant(x, centres, width=0.5):
    return sum(band(x, c * 2 ** (-width / 2), c * 2 ** (width / 2), 0.6) * g for c, g in centres)
def loopable(x, fade=1.0):
    """crossfade the tail into the head so the file loops without a click"""
    n = int(fade * SR); w = np.linspace(0, 1, n)
    y = x[:-n].copy(); y[:n] = y[:n] * w + x[-n:] * (1 - w); return y
def norm(x, peak=0.89):
    x = x - x.mean(); return x / (np.abs(x).max() + 1e-9) * peak
def fade_ends(x, a=0.005, b=0.05):
    n1, n2 = int(a * SR), int(b * SR); x = x.copy(); x[:n1] *= np.linspace(0, 1, n1); x[-n2:] *= np.linspace(1, 0, n2); return x

def giant_boom():
    s = 2.8; t = t_(s)
    sub = osc(28 + 42 * np.exp(-t / 0.18), s) * env(s, 0.004, 0.9)
    thump = band(noise(s), 30, 180) * env(s, 0.002, 0.07) * 2.5
    body = band(noise(s), 25, 90) * env(s, 0.02, 0.8) * 1.4
    crack = band(noise(s), 900, 4000) * env(s, 0.001, 0.025) * 0.35
    debris = band(noise(s), 200, 1500) * env(s, 0.15, 0.5) * smooth(len(t), 25) * 0.25
    return fade_ends(norm(np.tanh(1.6 * (sub + thump + body + crack + debris))))
def rumble():
    s = 13; x = band(noise(s), 18, 110) * (0.55 + 0.45 * smooth(int(s * SR), 1.5))
    x += band(noise(s), 110, 300) * 0.15 * smooth(int(s * SR), 4)
    return norm(loopable(x), 0.8)
def snore_one(f0=32, s=2.6, low=1.0):
    t = t_(s); n = len(t)
    inhale = np.clip(np.sin(np.pi * np.clip(t / 1.25, 0, 1)), 0, 1) ** 1.5
    exhale = np.clip(np.sin(np.pi * np.clip((t - 1.45) / 1.0, 0, 1)), 0, 1) ** 2 * ((t > 1.45) & (t < 2.45))
    rattle = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * np.cumsum(np.full(n, f0) * (1 + 0.08 * smooth(n, 3))) / SR))
    buzz = formant(noise(s) * rattle, [(220 * low, 1.0), (520 * low, 0.7), (1100 * low, 0.25)], 0.7)
    breath = band(noise(s), 500 * low, 3000 * low) * 0.12
    return inhale * (buzz + breath) + exhale * band(noise(s), 300 * low, 1800 * low) * 0.35
def snore(): return fade_ends(norm(snore_one()))
def giant_snore():
    x = snore_one(f0=16, s=4.0, low=0.45); t = t_(4.0)
    x += osc(38 + 4 * np.sin(2 * np.pi * 0.4 * t), 4.0) * np.clip(np.sin(np.pi * np.clip(t / 1.9, 0, 1)), 0, 1) * 0.6
    x = norm(np.tanh(1.5 * norm(x)))[: int(3.1 * SR)]; x[int(2.5 * SR):] *= np.linspace(1, 0, len(x) - int(2.5 * SR)); return fade_ends(x)
def giant_groan():
    s = 2.4; t = t_(s); f = 44 + 10 * np.sin(np.pi * t / s) + 1.5 * np.sin(2 * np.pi * 5 * t)
    v = saw(f, s) + 0.5 * saw(f * 1.01, s)
    x = formant(v, [(300, 1.0), (620, 0.7), (1250, 0.25)], 0.5) + band(noise(s), 60, 400) * 0.15
    e = np.clip(np.sin(np.pi * t / s), 0, 1) ** 0.7
    return fade_ends(norm(np.tanh(2 * norm(x * e))))
def bell_toll():
    s = 5.0; t = t_(s); f0 = 196
    parts = [(0.5, 1.0, 4.5), (1.0, 0.8, 3.2), (1.183, 0.55, 2.4), (1.506, 0.45, 2.0), (2.0, 0.35, 1.5), (2.514, 0.25, 1.1), (2.662, 0.2, 0.9), (3.011, 0.15, 0.7), (4.166, 0.1, 0.5)]
    x = sum(g * np.sin(2 * np.pi * f0 * r * t + rng.random() * 6) * np.exp(-t / d) * (1 + 0.04 * np.sin(2 * np.pi * (1.3 + r) * t)) for r, g, d in parts)
    x += band(noise(s), 1500, 6000) * env(s, 0.001, 0.02) * 0.4
    return fade_ends(norm(x * np.minimum(t / 0.003, 1)), 0.003, 0.3)
def crowd_murmur():
    s = 13; n = int(s * SR); x = np.zeros(n)
    for k in range(24):
        f0 = rng.uniform(95, 240); syl = rng.uniform(3, 6)
        talk = np.clip(np.sin(2 * np.pi * np.cumsum(syl * (0.7 + 0.6 * smooth(n, 1))) / SR), 0, 1) * (smooth(n, 0.4) > 0.35)
        v = saw(f0 * (1 + 0.1 * smooth(n, 2)), s) * talk
        x += formant(v, [(rng.uniform(400, 800), 1.0), (rng.uniform(1000, 2200), 0.5)], 0.6) * rng.uniform(0.5, 1)
    x = band(x, 120, 3500) + band(noise(s), 200, 2000) * 0.03
    return norm(loopable(x), 0.7)
def crowd_gasp():
    s = 1.2; t = t_(s); x = np.zeros(len(t))
    for k in range(14):
        d = rng.uniform(0, 0.08); e = np.clip((t - d) / 0.12, 0, 1) * np.exp(-np.maximum(t - d - 0.12, 0) / 0.35)
        x += formant(noise(s), [(rng.uniform(700, 1000), 1.0), (rng.uniform(1300, 2300), 0.6)], 0.4) * e
    return fade_ends(norm(x))
def wind_night():
    s = 13; n = int(s * SR); g = smooth(n, 0.25) ** 1.5
    x = band(noise(s), 150, 900) * (0.25 + g) + band(noise(s), 900, 2500) * 0.25 * g ** 2
    return norm(loopable(x), 0.6)
def crickets():
    s = 13; t = t_(s); x = np.zeros(len(t))
    for f, rate, ph, g in [(4400, 2.1, 0.0, 1.0), (4900, 1.7, 0.3, 0.6), (4100, 2.6, 0.7, 0.4)]:
        gate = (((t * rate + ph) % 1) < 0.18).astype(float)
        pulses = 0.5 + 0.5 * np.sin(2 * np.pi * 45 * t)
        x += np.sin(2 * np.pi * f * t) * band(gate, 0, 200) * pulses * g
    x += band(noise(s), 2000, 6000) * 0.01
    return norm(loopable(x), 0.45)
def birds_morning():
    s = 13; n = int(s * SR); x = np.zeros(n)
    for k in range(38):
        at = rng.uniform(0, s - 0.6); d = rng.uniform(0.06, 0.22); f = rng.uniform(2600, 4800)
        tt = t_(d); sweep = f * (1 + rng.uniform(-0.35, 0.35) * tt / d) * (1 + 0.04 * np.sin(2 * np.pi * rng.uniform(20, 60) * tt))
        c = osc(sweep, d) * np.sin(np.pi * tt / d) ** 2 * rng.uniform(0.3, 1)
        i = int(at * SR); x[i:i + len(c)] += c
        if rng.random() < 0.5: j = i + int(d * 1.4 * SR); x[j:j + len(c)] += c[: max(0, min(len(c), n - j))] * 0.7
    return norm(loopable(x), 0.5)
def clink():
    s = 0.6; t = t_(s); x = np.zeros(len(t))
    for at in (0.0, 0.11, 0.19):
        tt = np.maximum(t - at, 0); on = t >= at
        x += on * sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / d) for f, d in [(2900, 0.09), (4300, 0.05), (6100, 0.03)]) * (1 - at * 2)
    return fade_ends(norm(x), 0.001, 0.05)
def creak():
    s = 1.4; t = t_(s); rate = 38 + 30 * np.sin(np.pi * t / s) + 8 * smooth(len(t), 6)
    clicks = (np.diff(np.floor(np.cumsum(rate) / SR), prepend=0) > 0).astype(float)
    x = formant(clicks * (0.6 + 0.4 * rng.random(len(t))), [(420, 1.0), (900, 0.7), (1800, 0.3)], 0.5)
    return fade_ends(norm(x * np.clip(np.sin(np.pi * t / s), 0, 1) ** 0.5))
def baa():
    s = 0.8; t = t_(s); f = 330 * (1 + 0.04 * np.sin(2 * np.pi * 7 * t)) * (1 - 0.08 * t)
    v = saw(f, s) * (0.65 + 0.35 * np.sin(2 * np.pi * 7 * t))
    x = formant(v, [(700, 1.0), (1150, 0.7), (2500, 0.3)], 0.45)
    return fade_ends(norm(x * np.minimum(t / 0.05, 1) * np.clip((s - t) / 0.25, 0, 1)))

NAMES = [l.split()[0] for l in __doc__.split("Names and what they are:")[1].strip().splitlines()]
SOUNDS = {k: globals()[k] for k in NAMES}
if __name__ == "__main__":
    out = sys.argv[1]; only = sys.argv[2].split(",") if len(sys.argv) > 2 else None
    for name, fn in SOUNDS.items():
        if only and name not in only: continue
        a = fn(); w = wave.open(os.path.join(out, name + ".wav"), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
        print(f"{name}: {len(a) / SR:.2f} s, peak {20 * np.log10(np.abs(a).max() + 1e-9):.1f} dBFS, rms {20 * np.log10(np.sqrt((a ** 2).mean()) + 1e-9):.1f} dBFS")
