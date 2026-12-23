#!/usr/bin/env bash
# strict overlap check, 4 parts at once. usage: bash tools/overlap.sh [every n frames] [shots]
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p out/ov
npx --no-install esbuild tools/overlap.ts --bundle --platform=node --format=cjs --keep-names --outfile=out/ov/overlap.cjs --log-level=error
python3 -c "
from PIL import ImageFont; import json
f=ImageFont.truetype('public/fonts/Poppins-ExtraBold.ttf',1000); json.dump({chr(c):f.getlength(chr(c))/1000 for c in range(32,127)},open('out/ov/w.json','w'))"
for i in 0 1 2 3; do node out/ov/overlap.cjs "${1:-2}" ${2:-$(seq -s, 1 66)} "$i/4" > "out/ov/$i.txt" 2>&1 & done; wait
cat out/ov/[0-3].txt | sort -V
