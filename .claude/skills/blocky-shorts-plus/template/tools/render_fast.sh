#!/usr/bin/env bash
# Fast final for CPU-only machines: full-size SHARP render (no sub-frame motion blur, ~4x quicker than render.sh),
# then the sound mix.  usage: bash tools/render_fast.sh <COMP> <OUT name>   (e.g. Cat Not_Today_Mother)
# env VOICE=vo/voice_tight.wav CUES=plan/cues.json MUSIC=(optional) CONC=4 BLOCKY_BROWSER=(optional chrome path)
set -euo pipefail
COMP="${1:?COMP}"; NAME="${2:?OUT name}"
cd "$(dirname "$0")/.."
mkdir -p out/renders
[ -e "out/renders/$NAME.mp4" ] && { echo "out/renders/$NAME.mp4 exists: pick a new name" >&2; exit 1; }
t0=$(date +%s)
npx --no-install tsc --noEmit
npx --no-install remotion bundle src/index.ts --out-dir=build >/dev/null
npx --no-install remotion render build "$COMP" "out/renders/${NAME}_silent.mp4" --gl=angle --timeout=240000 \
  --concurrency="${CONC:-4}" --codec=h264 --crf=16 --pixel-format=yuv420p --muted --log=error
ARGS=(--cues "${CUES:-plan/cues.json}" --voice "${VOICE:-vo/voice_tight.wav}" --video "out/renders/${NAME}_silent.mp4" --out "out/renders/$NAME.mp4")
[ -n "${MUSIC:-}" ] && ARGS+=(--music "$MUSIC")
python3 sound/mix.py "${ARGS[@]}"
echo "done in $(( $(date +%s) - t0 )) s -> out/renders/$NAME.mp4"
