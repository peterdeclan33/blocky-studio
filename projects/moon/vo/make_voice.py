# Stand-in voice (Kokoro TTS, local): the narrator in one voice, the mayor and the machine in their own.
# Replace vo/voice.wav with a real recording any time, then re-run vo/prep_voice.py and plan/plan_src.py.
#   python vo/make_voice.py <kokoro dir with kokoro.onnx + voices.bin> [speed]
import sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = sys.argv[1]
SP = float(sys.argv[2]) if len(sys.argv) > 2 else 1.3
k = Kokoro(K + '/kokoro.onnx', K + '/voices.bin')
VOICE = {17: ('am_onyx', 0.95), 19: ('am_echo', 0.85)}  # 1-based lines: the mayor, the machine
out = []; sr = 24000
for i, l in enumerate(open('plan/script.txt').read().strip().split('\n'), 1):
    v, sp = VOICE.get(i, ('am_puck', 1.0))
    a, sr = k.create(l, voice=v, speed=SP * sp, lang='en-us')
    out += [a, np.zeros(int(0.12 * sr), np.float32)]
sf.write('vo/voice.wav', np.concatenate(out), sr)
print('wrote vo/voice.wav', round(sum(len(a) for a in out) / sr, 2), 's')
