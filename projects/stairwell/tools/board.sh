#!/usr/bin/env bash
# Render storyboard panels. usage: bash tools/board.sh <tag> [frames, e.g. 0-65 or 3,7,12] [scale]
set -euo pipefail
cd "$(dirname "$0")/.."
TAG="$1"; FR="${2:-}"; SC="${3:-1}"
npx --no-install remotion bundle src/index.ts --out-dir=build >/dev/null
npx --no-install remotion render build StairBoard "out/$TAG" --sequence --image-format=jpeg --jpeg-quality=92 ${FR:+--frames="$FR"} --scale="$SC" --gl="${GL:-swangle}" --timeout=240000 --concurrency="${CONC:-2}" --log="${LOG:-error}"
ls "out/$TAG" | wc -l
