#!/usr/bin/env bash
# render BathLook frames at 0.4 and tile them: bash tools/bathlook.sh <tag> <frames...>
set -euo pipefail
cd "$(dirname "$0")/.."
TAG=$1; shift
CH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
npx --no-install remotion bundle src/index.ts --out-dir=build >/dev/null 2>&1
ins=()
for f in "$@"; do
  o="out/stills/${TAG}_f$(printf %03d "$f").jpg"
  npx --no-install remotion still build BathLook "$o" --frame="$f" --scale=0.4 --gl=angle --timeout=240000 --log=error --browser-executable=$CH >/dev/null 2>&1
  ins+=(-i "$o")
done
ffmpeg -v error -y "${ins[@]}" -filter_complex "hstack=inputs=$#" "out/stills_${TAG}.jpg"
echo "out/stills_${TAG}.jpg"
