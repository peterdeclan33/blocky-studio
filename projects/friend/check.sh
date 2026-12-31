#!/usr/bin/env bash
set -e; cd "$(dirname "$0")"
npx --no-install remotion bundle src/index.ts --out-dir=build2 | tail -1
BUILD=build2 bash preview.sh Part4 q4 25 2182; BUILD=build2 bash preview.sh Part3 q3 22 1138; BUILD=build2 bash preview.sh Part2 q2 22 417
