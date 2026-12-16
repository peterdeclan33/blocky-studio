#!/usr/bin/env bash
# Fast final: full-size sharp render (no sub-frame motion blur, ~4x quicker), then sound mix.
set -euo pipefail
cd "$(dirname "$0")/.."
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
N="${1:-1}"
mkdir -p out/renders final
[ -e "out/renders/short_v$N.mp4" ] && { echo "short_v$N exists: pick a new version" >&2; exit 1; }
t0=$(date +%s)
npx --no-install tsc --noEmit
npx --no-install remotion bundle src/index.ts --out-dir=build >/dev/null
npx --no-install remotion render build Cat "out/renders/short_v$N.mp4" --gl=swangle --browser-executable="$B" --timeout=240000 \
  --concurrency="${CONC:-4}" --codec=h264 --crf=16 --pixel-format=yuv420p --muted --log=error
python3 sound/mix.py --cues plan/cues.json --voice vo/voice_tight.wav --video "out/renders/short_v$N.mp4" --out "out/renders/The_Christmas_Tree_v$N.mp4"
echo "ALL DONE in $(( $(date +%s) - t0 )) s"
