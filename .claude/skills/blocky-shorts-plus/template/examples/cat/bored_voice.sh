#!/usr/bin/env bash
# Make an uploaded voice faster and "doesn't care" (deadpan, bored) without chipmunking it.
# usage: bash bored_voice.sh vo/voice_tight.wav vo/voice.wav [tempo=1.3]
# Then run vo/prep_voice.py on the RESULT (it rewrites voice_tight.wav + timings.json every run).
set -euo pipefail
IN="$1"; OUT="$2"; T="${3:-1.3}"
# tempo 1.3 with pitch 0.917 (~1.5 semitones lower) and formants kept: quicker but lower and flatter.
# EQ: +2 dB chest at 180 Hz, -3.5 dB presence at 3.2 kHz (less "performing"), lowpass 9 kHz, heavy compression
# (flattens the dynamics = sounds unbothered), loudnorm -16.
ffmpeg -v error -y -i "$IN" -af "rubberband=tempo=$T:pitch=0.917:formant=preserved,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.5:g=-3.5,lowpass=f=9000,acompressor=threshold=-24dB:ratio=4:makeup=4,loudnorm=I=-16" -ac 1 -ar 44100 "$OUT"
