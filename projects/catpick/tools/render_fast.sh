#!/usr/bin/env bash
# Fast final: full-size sharp render (no sub-frame motion blur, ~4x quicker), then sound mix.
set -euo pipefail
cd "$(dirname "$0")/.."
export BLOCKY_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p out/renders
t0=$(date +%s)
npx --no-install remotion bundle src/index.ts --out-dir=build >/dev/null
npx --no-install remotion render build Cat out/renders/short_v1.mp4 --gl=angle --timeout=240000 \
  --concurrency=4 --codec=h264 --crf=16 --pixel-format=yuv420p --muted --log=error
python3 sound/mix.py --cues plan/cues.json --voice vo/voice_tight.wav --video out/renders/short_v1.mp4 --out out/renders/Not_Today_Mother.mp4
echo "ALL DONE in $(( $(date +%s) - t0 )) s"
