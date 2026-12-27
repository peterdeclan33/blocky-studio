"""Mix (plus): the Short's whole soundtrack from code, mastered to -14 LUFS, optionally muxed onto the render.

    python sound/mix.py --cues plan/cues.json [--voice vo/voice_tight.wav] [--music music/bed.mp3]
                        [--video out/renders/short_v3.mp4] [--offset 0] [--out out/renders/short_v3_final.mp4]

cues.json (written by plan/plan_src.py, or by tools/cues.ts for a composition without a voice):
  {"duration": 34.2, "cues": [{"t": 1.38, "kind": "cut", "var": 1, "gain": -9}, ...],
   "beds": [{"t": 0, "end": 1.4, "place": "park"}, ...]}

Layers and levels (before the master):
  voice   as recorded (vo/prep_voice.py already brought it to -16 LUFS), centred
  sfx     every cue at its time (the sound's hit point lines up with the cue, sfx.HIT), at its gain
  bed     the place ambience under every shot: one continuous bed per place (a place that comes back continues where
          it was), 40 ms crossfades at place changes, about -17 LU under the voice (-23 between lines)
  music   optional (only a track you hold a licence for), -20 dB under the voice
Ducking: while the voice speaks, the bed drops 6 dB, the music 8 dB and the sfx 2 dB (30 ms attack, 300 ms release).
Master: two-pass ffmpeg loudnorm to -14 LUFS integrated, -1 dBTP true peak (linear mode, no pumping); the result is
measured again and printed. Exit 1 if it ends outside -14 +- 1 LUFS or above -1 dBTP.
"""
import argparse, json, re, subprocess, sys, tempfile, wave
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sfx as S  # noqa: E402
import extra  # noqa: E402,F401  (adds the story sounds)

SR = S.SR
BED_DB, MUSIC_DB = -13.0, -10.0
DUCK = {"bed": -6.0, "music": -8.0, "sfx": -7.0}


def load(path, ch=2):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, ch).astype(np.float64)


def write(path, y):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())


def place_into(track, x, at):
    a = int(round(at * SR))
    if a < 0:
        x, a = x[-a:], 0
    b = min(len(track), a + len(x))
    if b > a:
        track[a:b] += x[: b - a]


def voice_env(v, n):
    """0..1 'voice is speaking' envelope: RMS gate with 30 ms attack, 300 ms release"""
    hop = int(0.01 * SR)
    m = len(v) // hop
    rms = np.sqrt((v[: m * hop, 0].reshape(m, hop) ** 2).mean(1) + 1e-12)
    on = (20 * np.log10(rms) > 20 * np.log10(rms.max() + 1e-9) - 30).astype(float)
    e, s = np.zeros(m), 0.0
    for i in range(m):
        k = 0.3 if on[i] > s else 0.033  # per 10 ms: ~30 ms attack, ~300 ms release
        s += k * (on[i] - s)
        e[i] = s
    out = np.interp(np.arange(n) / hop, np.arange(m), e, right=0.0)
    return out


def loudness(path):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True)
    return json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p.stderr, re.S).group(0))


def master(src, dst):
    m = loudness(src)
    af = (f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
          f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true:print_format=summary")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", af, "-ar", str(SR), str(dst)], check=True)
    return loudness(dst)


def _one(k):
    import os
    f = f"out/audio/cache/{k[0]}_{k[1]}.npy"
    if not os.path.exists(f):
        os.makedirs("out/audio/cache", exist_ok=True); np.save(f, S.bed(k[1], k[2]) if k[0] == "bed" else S.sfx(*k))
    return np.load(f)


def _warm(keys):  # build each different sound once, side by side
    from multiprocessing import Pool
    with Pool(3) as p:
        return dict(zip(keys, p.map(_one, keys, chunksize=1)))


def build(cues, duration, offset=0.0, voice=None, music=None):
    n = int(duration * SR)
    sfx_t, bed_t, mus_t, voc_t = (np.zeros((n, 2)) for _ in range(4))
    # beds: one continuous bed per place, sliced on the place's shots
    places = sorted({b["place"] for b in cues.get("beds", [])})
    snd = _warm([("bed", p, duration + offset + 1.0) for p in places] + sorted({(c["kind"], c.get("var", 0)) for c in cues.get("cues", [])}))
    full = {p: snd[("bed", p, duration + offset + 1.0)] for p in places}
    xf = int(0.04 * SR)
    for b in cues.get("beds", []):
        a, e = int((b["t"] - offset) * SR), int((b["end"] - offset) * SR)
        a0, e0 = max(0, a - xf // 2), min(n, e + xf // 2)
        if e0 <= a0:
            continue
        seg = full[b["place"]][a0 + int(offset * SR) : e0 + int(offset * SR)].copy()
        k = min(xf, len(seg) // 2)
        if k > 0:
            seg[:k] *= np.linspace(0, 1, k)[:, None]
            seg[-k:] *= np.linspace(1, 0, k)[:, None]
        bed_t[a0 : a0 + len(seg)] += seg
    bed_t *= 10 ** ((BED_DB + 18) / 20)  # beds come out of sfx.bed at -18 dBFS peak
    for c in cues.get("cues", []):
        x = snd[(c["kind"], c.get("var", 0))] * 10 ** (c.get("gain", 0) / 20)
        place_into(sfx_t, x, c["t"] - offset - S.HIT.get(c["kind"], 0.0))
    if voice:
        v = load(voice)
        place_into(voc_t, v, -offset)
    if music:
        m = load(music)
        reps = int(np.ceil((n + int(offset * SR)) / len(m)))
        m = np.tile(m, (reps, 1))[int(offset * SR) : int(offset * SR) + n]
        m /= np.sqrt((m**2).mean()) + 1e-9
        mus_t[: len(m)] = m * 10 ** ((MUSIC_DB - 16) / 20)
    if voice:
        e = voice_env(voc_t, n)[:, None]
        g = lambda db: 10 ** (db * e / 20)
        bed_t *= g(DUCK["bed"]); mus_t *= g(DUCK["music"]); sfx_t *= g(DUCK["sfx"])
    mix = voc_t + sfx_t + bed_t + mus_t
    # 10 ms fade in/out of the whole mix
    k = int(0.01 * SR)
    mix[:k] *= np.linspace(0, 1, k)[:, None]
    mix[-k:] *= np.linspace(1, 0, k)[:, None]
    return mix, {"voice": voc_t, "sfx": sfx_t, "bed": bed_t, "music": mus_t}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cues", required=True)
    ap.add_argument("--voice"); ap.add_argument("--music"); ap.add_argument("--video")
    ap.add_argument("--offset", type=float, default=0.0, help="time of the video's first frame in the plan (partial renders)")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--out", default="out/mix.wav")
    ap.add_argument("--stems", action="store_true", help="also write each layer as <out>_<layer>.wav")
    a = ap.parse_args()
    cues = json.loads(Path(a.cues).read_text())
    dur = a.duration
    if dur is None and a.video:
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video], capture_output=True, text=True).stdout.strip().rstrip(","))
    dur = dur or cues["duration"] - a.offset
    mix, stems = build(cues, dur, a.offset, a.voice, a.music)
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        raw = Path(tmp) / "raw.wav"
        pk = np.abs(mix).max()
        write(raw, mix / max(1.0, pk))  # keep headroom before the master (loudnorm sets the level)
        wav = out if out.suffix == ".wav" else Path(tmp) / "master.wav"
        m = master(raw, wav)
        if a.stems:
            for k, y in stems.items():
                if np.abs(y).max() > 0:
                    write(out.with_name(f"{out.stem}_{k}.wav"), y)
        if out.suffix != ".wav":
            if not a.video:
                sys.exit("--out .mp4 needs --video")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-i", str(wav), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                            "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(out)], check=True)
    I, TP = float(m["input_i"]), float(m["input_tp"])
    n_c = len(cues.get("cues", []))
    print(f"mix {dur:.2f} s: {n_c} sfx cues, beds {sorted({b['place'] for b in cues.get('beds', [])})}, voice={'yes' if a.voice else 'no'}, music={'yes' if a.music else 'no'}")
    ok = abs(I + 14) <= 1.0 and TP <= -0.9
    print(f"{'OK' if ok else 'FAIL'} loudness {I:.1f} LUFS (target -14), true peak {TP:.1f} dBTP (max -1) -> {out}")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
