#!/usr/bin/env bash
# Parallel render: split the frames into P ranges, one remotion process each (each has its own GPU process, the
# single-threaded bottleneck), then join them losslessly. usage: P=3 CONC=2 SCALE=0.5 bash tools/par_render.sh <Comp> <frames> <out.mp4>
set -euo pipefail
COMP=$1; N=$2; OUT=$3; P=${P:-3}; CONC=${CONC:-2}; SCALE=${SCALE:-1}
D=$(mktemp -d /tmp/par.XXXX); pids=()
for i in $(seq 0 $((P-1))); do
  a=$(( N * i / P )); b=$(( N * (i+1) / P - 1 ))
  npx --no-install remotion render build "$COMP" "$D/p$i.mp4" --frames=$a-$b --scale=$SCALE --gl=angle --timeout=240000 \
    --concurrency=$CONC --codec=h264 --crf=14 --pixel-format=yuv420p --muted --log=error > "$D/p$i.log" 2>&1 &
  pids+=($!)
done
for p in "${pids[@]}"; do wait $p || { echo "a part failed: see $D" >&2; exit 1; }; done
for i in $(seq 0 $((P-1))); do echo "file '$D/p$i.mp4'"; done > "$D/list.txt"
ffmpeg -y -loglevel error -f concat -safe 0 -i "$D/list.txt" -c:v libx264 -crf 16 -pix_fmt yuv420p "$OUT"
echo "joined $OUT"
