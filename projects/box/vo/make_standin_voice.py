# Stand-in voice (Kokoro TTS). Replace vo/voice.wav with a real recording any time.
import sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K='/tmp/claude-0/s/253272760208/scratchpad/kokoro/'
k=Kokoro(K+'kokoro.onnx',K+'voices.bin')
CAT_SPEED=float(sys.argv[1]) if len(sys.argv)>1 else 1.5
CAT_VOICE=sys.argv[2] if len(sys.argv)>2 else 'bm_george'
lines=open('plan/script.txt').read().strip().split('\n')
MOTHER={"Who's a pretty kitty?":1.05,"Who's a good boy?":1.05,"Not today.":0.85}
out=[]; sr=24000
for l in lines:
    if l in MOTHER: a,sr=k.create(l, voice='af_bella', speed=MOTHER[l], lang='en-us')
    else: a,sr=k.create(l, voice=CAT_VOICE, speed=CAT_SPEED, lang='en-us')
    out+=[a, np.zeros(int(0.12*sr),np.float32)]
sf.write('vo/voice.wav', np.concatenate(out), sr)
