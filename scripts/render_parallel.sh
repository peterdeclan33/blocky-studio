#!/bin/bash
# usage: scripts/render_parallel.sh <name> [pieces] [at once]
# Renders out/<name>.mp4 as <pieces> frame ranges (default 12), <at once> of them at a time (default: CPU cores).
# Without a GPU the 3D drawing runs in one single-threaded GPU process per render, so separate renders are what use
# the other cores; a queue of small pieces keeps every core busy even where some shots (motion blur) are slower.
# Never run more renders than cores: with the CPU overloaded, frames outlast Chrome's GPU watchdog and come out black
# (scripts/chrome-render.sh turns the watchdog off; the engine stops if the WebGL context is lost anyway).
# The pieces are rendered without sound, joined without re-encoding, and public/audio/<name>.wav is added last.
set -e
n=$1; P=${2:-12}; J=${3:-$(nproc)}
export B=${REMOTION_BROWSER:-$PWD/scripts/chrome-render.sh} n
N=$(python3 -c "import json;print(sum(s['frames'] for s in json.load(open('projects/$n/final.json'))['shots']['shots']))")
export D=out/${n}_parts; rm -rf $D; mkdir -p $D
echo "$N frames in $P pieces, $J at a time"
piece() {  # piece <k> <first> <last>
  sleep $(( (10#$1 % 4) * 15 ))   # staggered starts
  npx remotion render src/index.ts Final $D/part$1.mp4 --props=projects/$n/final.json --gl=angle --crf=16 --concurrency=1 --timeout=180000 --frames=$2-$3 --muted --browser-executable=$B > $D/part$1.log 2>&1 || true
  grep -q "Encoded" $D/part$1.log && echo "piece $1 ($2-$3) done" || echo "piece $1 ($2-$3) FAILED"
}
export -f piece
for ((k=0; k<P; k++)); do echo "$(printf %02d $k) $((N*k/P)) $((N*(k+1)/P-1))"; done | xargs -P $J -L 1 bash -c 'piece $0 $1 $2'
: > $D/list.txt
for ((k=0; k<P; k++)); do f=part$(printf %02d $k)
  grep -q "Encoded" $D/$f.log && [ -s $D/$f.mp4 ] || { echo "$f did not finish: re-run its frames"; tail -3 $D/$f.log; exit 1; }
  echo "file '$f.mp4'" >> $D/list.txt
done
ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt -i public/audio/$n.wav -map 0:v -map 1:a -c:v copy -af apad -c:a aac -b:a 256k -shortest out/$n.mp4   # apad: the mix stops at the last word; the picture holds on (endHoldFrames)
scripts/check_frames.sh out/$n.mp4
echo "wrote out/$n.mp4"
