# Stand-in narrator (Kokoro TTS, local). Replace vo/voice.wav with a real recording any time.
import sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = sys.argv[1]  # folder with kokoro.onnx + voices.bin
k = Kokoro(K + '/kokoro.onnx', K + '/voices.bin')
V = sys.argv[2] if len(sys.argv) > 2 else 'am_michael'
SP = float(sys.argv[3]) if len(sys.argv) > 3 else 1.2
out = []; sr = 24000
for l in open('plan/script.txt').read().strip().split('\n'):
    a, sr = k.create(l, voice=V, speed=SP, lang='en-us')
    out += [a, np.zeros(int(0.1 * sr), np.float32)]
sf.write('vo/voice.wav', np.concatenate(out), sr)
