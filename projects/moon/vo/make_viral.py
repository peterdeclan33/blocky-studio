# Viral-short narrator styles from the local Kokoro voices: fast, bright, close and compressed (no third-party voice).
#   python vo/make_viral.py <kokoro dir> <style> <out.wav>
#   styles: tiktok (bright female TTS feel), story (deep, fast story-narrator feel), hype (young energetic male)
import sys, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K, STYLE, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
k = Kokoro(K + '/kokoro.onnx', K + '/voices.bin')
S = {
    #        narrator voice, speed, pitch (semitones), mayor, machine
    'tiktok': ('af_bella', 1.32, 1.0, 'am_onyx', 'af_nicole'),
    'story':  ('am_michael', 1.44, -1.0, 'am_onyx', 'af_nicole'),
    'hype':   ('am_puck', 1.3, 0.5, 'am_onyx', 'af_nicole'),
}[STYLE]
nar, sp, semi, mayor, machine = S
voice = {17: (mayor, 0.95), 19: (machine, 0.9)}
out = []; sr = 24000
for i, l in enumerate(open('plan/script.txt').read().strip().split('\n'), 1):
    v, f = voice.get(i, (nar, 1.0))
    a, sr = k.create(l, voice=v, speed=sp * f, lang='en-us')
    out += [a, np.zeros(int(0.08 * sr), np.float32)]
raw = OUT + '.raw.wav'
sf.write(raw, np.concatenate(out), sr)
r = 2 ** (semi / 12)
# pitch shift without changing speed, then the "phone-close" polish: rumble cut, presence lift, air, hard-ish compression
af = (f"asetrate={sr}*{r:.5f},aresample={sr},atempo={1 / r:.5f},"
      "highpass=f=90,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1.2:g=4,highshelf=f=9000:g=3,"
      "acompressor=threshold=-20dB:ratio=4:attack=5:release=80:makeup=6,alimiter=limit=0.95,aresample=48000")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', af, OUT], check=True)
print(STYLE, 'ok')
