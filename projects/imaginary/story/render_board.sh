#!/usr/bin/env bash
# Storyboard stills in parallel. usage: bash story/render_board.sh [shot numbers from 1, e.g. "5 12 40"]   (default: all)
# BROWSER=<path to chrome-headless-shell> when Remotion cannot download its own. JOBS=3 parallel renders.
cd "$(dirname "$0")/.."; mkdir -p out/board out/logs
python3 story/make_story.py && npx tsx scripts/build-video.ts story >/dev/null && npx tsx scripts/storyboard.ts story || exit 1
[ -n "$REBUNDLE" ] || [ ! -d out/bundle ] && npx remotion bundle src/index.ts --out-dir=out/bundle >/dev/null
N=$(python3 -c "import json;print(len(json.load(open('story/board_labels.json'))))")
one() { f=$(($1 - 1)); npx remotion still out/bundle Final out/board/$(printf %03d $1).jpeg --props=story/storyboard.json --frame=$f --image-format=jpeg --gl=${GL:-swangle} --timeout=180000 --log=error ${BROWSER:+--browser-executable=$BROWSER} >out/logs/$1.log 2>&1 || { echo "shot $1 failed"; tail -3 out/logs/$1.log; }; }
export -f one; export BROWSER GL
printf '%s\n' ${1:-$(seq 1 $N)} | xargs -P ${JOBS:-3} -I{} bash -c 'one {}'
