#!/usr/bin/env bash
# Full motion-blur render in 4 parts (render.sh per part), then join and mix -> out/renders/final.mp4
set -uo pipefail
cd "$(dirname "$0")/.."
export BLOCKY_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
export CONC=4
P=(0-361 362-723 724-1085 1086-1445)
for i in 0 1 2 3; do
  n=$((i + 1))
  [ -e out/renders/part$n.mp4 ] && continue
  echo "part $n ${P[$i]} start $(date +%T)"
  NAME=part bash render.sh $n CatSub "${P[$i]}" > out/renders/part${n}_render.txt 2>&1 || { echo "part $n FAILED"; exit 1; }
  echo "part $n done $(date +%T)"
done
printf "file 'part%d.mp4'\n" 1 2 3 4 > out/renders/parts.txt
ffmpeg -v error -y -f concat -safe 0 -i out/renders/parts.txt -c copy out/renders/short_v1.mp4
python3 sound/mix.py --cues plan/cues.json --voice vo/voice_tight.wav --video out/renders/short_v1.mp4 --out out/renders/Not_Today_Mother.mp4
echo "ALL DONE $(date +%T)"
