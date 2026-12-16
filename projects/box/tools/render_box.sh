#!/usr/bin/env bash
# The Box, final: full-size sharp render split into 4 parallel parts (one GPU process each), joined, then mixed.
set -euo pipefail
cd "$(dirname "$0")/.."
export BLOCKY_BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p out/renders
t0=$(date +%s)
npx --no-install remotion bundle src/index.ts --out-dir=build >/dev/null
N=$(node -e "const s=require('fs').readFileSync('src/plan.gen.ts','utf8');console.log(s.match(/DURATION = (\d+)/)[1])")
P=4 CONC=1 bash tools/par_render.sh Box "$N" out/renders/box_v1.mp4
python3 sound/mix.py --cues plan/cues.json --voice vo/voice_tight.wav --video out/renders/box_v1.mp4 --out out/renders/The_Box.mp4
echo "ALL DONE in $(( $(date +%s) - t0 )) s"
