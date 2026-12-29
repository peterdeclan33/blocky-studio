#!/usr/bin/env bash
# full-size render in short parts (a part that exists is kept, so a stopped render goes on where it was), then join + sound.
# usage: bash tools/render_parts.sh <version> [frames per part]
set -euo pipefail
cd "$(dirname "$0")/.."
V=$1; K=${2:-300}; D=out/parts_v$V; mkdir -p "$D" out/renders
export BLOCKY_BROWSER=${BLOCKY_BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
N=$(grep -oP 'DURATION = \K\d+' src/plan.gen.ts); : > "$D/list.txt"
[ -d "$D/build" ] || npx --no-install remotion bundle src/index.ts --out-dir="$D/build" >/dev/null
for ((a = 0; a < N; a += K)); do
  b=$((a + K - 1)); ((b >= N)) && b=$((N - 1)); p=$(printf %05d $a)
  if [ ! -f "$D/$p.mp4" ]; then
    for try in 1 2 3; do npx --no-install remotion render "$D/build" Gus "$D/tmp.mp4" --frames=$a-$b --gl=swangle --concurrency=4 --timeout=240000 --codec=h264 --crf=15 --pixel-format=yuv420p --muted --log=error && break; done
    mv "$D/tmp.mp4" "$D/$p.mp4"; echo "$p done $(date +%T)"
  fi
  echo "file '$p.mp4'" >> "$D/list.txt"
done
ffmpeg -nostdin -y -v error -f concat -safe 0 -i "$D/list.txt" -c copy out/renders/silent_v$V.mp4
python3 sound/music.py
python3 sound/mix.py --music out/sound/music.wav --cues plan/cues.json --voice vo/voice_fast.wav --video out/renders/silent_v$V.mp4 --out out/renders/gus_v$V.mp4
echo "ALL DONE $(date +%T)"
