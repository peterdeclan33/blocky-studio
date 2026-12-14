#!/bin/bash
# usage: scripts/board.sh <name> [batch]   renders the storyboard frames in batches of 17 with the preinstalled headless shell
B=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
n=$1; N=$(python3 -c "import json;print(len(json.load(open('projects/$n/storyboard.json'))['shots']['shots']))")
rm -rf out/${n}_board; mkdir -p out/${n}_board
for ((a=0; a<N; a+=17)); do b=$((a+16)); ((b>=N)) && b=$((N-1))
  npx remotion render src/index.ts Final out/${n}_board --props=projects/$n/storyboard.json --sequence --image-format=jpeg --gl=angle --concurrency=1 --timeout=180000 --frames=$a-$b --browser-executable=$B 2>&1 | grep -E "rror|Rendered $((b-a+1))" | tail -2
done
cd out/${n}_board && for f in element-*.jpeg; do k=${f#element-}; k=${k%.jpeg}; mv -n "$f" "frame-$(printf %03d $((10#$k))).jpeg"; done; ls | head -3
