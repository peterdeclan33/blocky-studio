#!/usr/bin/env bash
# Render the film in parts (finished parts are kept, so a stopped render carries on), join them and add the sound.
# usage: bash tools/render.sh <name> [Film|FilmDraft] [parts at once]      needs: out/mix.wav (sound/mix.py)
set -euo pipefail
cd "$(dirname "$0")/.."
NAME=$1; COMP=${2:-FilmDraft}; P=${3:-3}; D=out/parts_$NAME; STEP=${STEP:-150}; mkdir -p "$D"
N=$(sed -n 's/^export const FRAMES = \([0-9]*\);/\1/p' src/stairs/timing.ts)
npx --no-install tsc --noEmit
[ -d "$D/build" ] || npx --no-install remotion bundle src/index.ts --out-dir="$D/build" >/dev/null
one() { a=$1; b=$(( a+STEP-1 < N-1 ? a+STEP-1 : N-1 )); f=$(printf '%s/p%05d.mp4' "$D" "$a"); [ -s "$f" ] && return 0
  npx --no-install remotion render "$D/build" "$COMP" "$f.tmp.mp4" --frames="$a-$b" --gl="${GL:-swangle}" --timeout=240000 --concurrency=1 --codec=h264 --crf=16 --pixel-format=yuv420p --muted --log=error && mv "$f.tmp.mp4" "$f"; }
export -f one; export N STEP D COMP
seq 0 "$STEP" $((N-1)) | xargs -P "$P" -I{} bash -c 'one {}'
ls "$D"/p*.mp4 | grep -v tmp | sed "s#.*/#file '#; s#\$#'#" > "$D/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$D/list.txt" -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart "out/$NAME.mp4"
ffprobe -v error -count_packets -show_entries stream=codec_type,nb_read_packets,duration -of csv=p=0 "out/$NAME.mp4"
