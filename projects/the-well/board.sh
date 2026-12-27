#!/usr/bin/env bash
# Storyboard frames: board.sh <tag> <scale> [frames a-b]   -> out/frames/<tag>/
set -euo pipefail
cd "$(dirname "$0")"
export BLOCKY_BROWSER="${BLOCKY_BROWSER:-$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell 2>/dev/null | head -1)}"
npx --no-install remotion render build "${COMP:-Board}" "out/frames/$1" --sequence --image-format=jpeg --jpeg-quality=92 --scale="$2" ${3:+--frames=$3} --image-sequence-pattern='s[frame].[ext]' --gl="${GL:-swangle}" --concurrency=${CC:-4} --timeout=180000 --log=error
