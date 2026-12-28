#!/usr/bin/env bash
# Quick draft of all shots in two parallel halves: draft.sh <tag> [scale]  -> out/frames/<tag>/
set -euo pipefail
cd "$(dirname "$0")"; t=$1; k=${2:-0.25}
rm -rf build; npx --no-install remotion bundle src/index.ts --out-dir=build >/dev/null 2>&1
CC=2 bash board.sh "$t-a" "$k" 0-27 & a=$!; CC=2 bash board.sh "$t-b" "$k" 28-55 & b=$!; wait $a; wait $b
mkdir -p "out/frames/$t"; cp out/frames/$t-a/* out/frames/$t-b/* "out/frames/$t/"
