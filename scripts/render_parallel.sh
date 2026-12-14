#!/bin/bash
# usage: scripts/render_parallel.sh <name> [parts]
# Renders out/<name>.mp4 in <parts> frame ranges at once (default 4). Without a GPU the 3D drawing runs in one
# single-threaded browser process per render, so separate processes are what use the other cores. The parts are
# rendered without sound, joined without re-encoding, and the mixed track public/audio/<name>.wav is added last.
set -e
n=$1; P=${2:-4}
B=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
N=$(python3 -c "import json;print(sum(s['frames'] for s in json.load(open('projects/$n/final.json'))['shots']['shots']))")
D=out/${n}_parts; rm -rf $D; mkdir -p $D; : > $D/list.txt
echo "$N frames in $P parts"
for ((k=0; k<P; k++)); do
  a=$((N*k/P)); b=$((N*(k+1)/P-1))
  npx remotion render src/index.ts Final $D/part$k.mp4 --props=projects/$n/final.json --gl=angle --crf=16 --concurrency=1 --timeout=180000 --frames=$a-$b --muted --browser-executable=$B > $D/part$k.log 2>&1 &
  sleep 20   # started together, one of four renders once hung after bundling; staggered starts avoid it
done
wait
for ((k=0; k<P; k++)); do
  grep -q "Encoded" $D/part$k.log && [ -s $D/part$k.mp4 ] || { echo "part $k did not finish (re-run its frames alone):"; tail -3 $D/part$k.log; exit 1; }
  echo "file 'part$k.mp4'" >> $D/list.txt
done
ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt -i public/audio/$n.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/$n.mp4
echo "wrote out/$n.mp4"
