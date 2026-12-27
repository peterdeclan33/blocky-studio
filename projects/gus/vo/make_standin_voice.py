import sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K='/tmp/claude-0/s/253272760208/scratchpad/kokoro/'
k=Kokoro(K+'kokoro.onnx',K+'voices.bin')
lines=open('plan/script.txt').read().strip().split('\n')
OLLIE={"You don't mean that."}
out=[]; sr=24000
for l in lines:
    v='am_puck' if l in OLLIE else 'af_heart'
    a,sr=k.create(l, voice=v, speed=1.33 if v=='af_heart' else 1.15, lang='en-us')
    out+= [a, np.zeros(int(0.12*sr),np.float32)]
sf.write('vo/voice.wav', np.concatenate(out), sr)
