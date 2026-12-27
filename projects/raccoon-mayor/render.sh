#!/usr/bin/env bash
# Render the film in parts that run side by side (finished parts are kept, so a stopped render carries on), then join.
# usage: render.sh <name> <scale> [every nth frame] [parts at once] [frames per part]   -> out/<name>.mp4 (silent)
set -euo pipefail
cd "$(dirname "$0")"
export BLOCKY_BROWSER="${BLOCKY_BROWSER:-$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | head -1)}"
NAME=$1; export SCALE=$2 NTH=${3:-1} STEP=${5:-150} D="out/parts_$1"; P=${4:-4}; mkdir -p "$D"
export N=$(python3 -c "import re;print(round(float(re.search(r'DUR = ([\d.]+)',open('src/coat/words.gen.ts').read())[1])*30))")
[ -d "$D/build" ] || npx --no-install remotion bundle src/index.ts --out-dir="$D/build" >/dev/null
one() { a=$1; b=$(( a+STEP-1 < N-1 ? a+STEP-1 : N-1 )); f=$(printf '%s/p%05d.mp4' "$D" "$a"); [ -s "$f" ] && return 0
  for try in 1 2 3; do npx --no-install remotion render "$D/build" Film "$f.tmp.mp4" --frames="$a-$b" --every-nth-frame="$NTH" --scale="$SCALE" --gl=swangle --concurrency=1 --timeout=240000 --codec=h264 --crf=${CRF:-15} --x264-preset=${PRE:-medium} --jpeg-quality=95 --pixel-format=yuv420p --muted --log=error && mv "$f.tmp.mp4" "$f" && return 0; done; return 1; }
export -f one
seq 0 "$STEP" $((N-1)) | xargs -P "$P" -I{} bash -c 'one {}'
ls "$D"/p*.mp4 | grep -v tmp | sed "s#.*/#file '#; s#\$#'#" > "$D/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$D/list.txt" -c copy -movflags +faststart "out/$NAME.mp4"
ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets,duration,width,height -of csv=p=0 "out/$NAME.mp4"
