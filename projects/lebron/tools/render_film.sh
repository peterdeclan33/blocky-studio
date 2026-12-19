#!/usr/bin/env bash
# Final: full-size sharp render of the Film (no sub-frame motion blur), then the sound mix.
set -euo pipefail
cd "$(dirname "$0")/.."
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p out/renders final
t0=$(date +%s)
npx --no-install remotion bundle src/index.ts --out-dir=build >/dev/null
npx --no-install remotion render build Film out/renders/film_v2.mp4 --gl=angle --timeout=240000 \
  --concurrency=${CONC:-4} --codec=h264 --crf=16 --pixel-format=yuv420p --muted --log=error --browser-executable=$B
python3 sound/mix.py --cues plan/cues.json --voice vo/voice_tight.wav --video out/renders/film_v2.mp4 --out final/Baby_Bron_v2.mp4
echo "ALL DONE in $(( $(date +%s) - t0 )) s"
