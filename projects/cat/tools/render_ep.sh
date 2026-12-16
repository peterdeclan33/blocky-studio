#!/usr/bin/env bash
# Full-size sharp render of a cat episode, then the sound mix.  usage: bash tools/render_ep.sh <dinner|cucumber> <Comp> <Out_Name> [N]
set -euo pipefail
cd "$(dirname "$0")/.."
EP="$1"; COMP="$2"; NAME="$3"; N="${4:-1}"
export BLOCKY_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p out/renders final
t0=$(date +%s)
npx --no-install remotion bundle src/index.ts --out-dir=build >/dev/null
npx --no-install remotion render build "$COMP" "out/renders/${EP}_v$N.mp4" --gl=angle --timeout=240000 \
  --concurrency=4 --codec=h264 --crf=16 --pixel-format=yuv420p --muted --log=error
python3 sound/mix.py --cues "plan/$EP/cues.json" --voice "vo/$EP/final/voice_tight.wav" --video "out/renders/${EP}_v$N.mp4" --out "final/$NAME.mp4"
echo "ALL DONE $EP in $(( $(date +%s) - t0 )) s"
