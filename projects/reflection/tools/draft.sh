#!/usr/bin/env bash
# Draft render for the critics (plus): HALF size (540x960), no motion blur (the sharp composition), with the full
# code-made soundtrack, so the critic loop costs about 1/16 of a final render. Never overwrites a draft.
#
# usage: bash tools/draft.sh <N> [COMP] [FRAMES a-b]       -> out/drafts/draft_v<N>.mp4 (+ _sheet.jpg)
#   COMP     the SHARP composition (default BlockyTest; never the Sub one)
#   env CUES=plan/cues.json (default; tools/cues.ts writes out/cues.json for a composition without a voice)
#       VOICE=vo/voice_tight.wav  MUSIC=music/bed.mp3  CONC=3
# Then: python tools/critic_pack.py out/drafts/draft_v<N>.mp4   (the pack both critics read, references/critics.md)
set -euo pipefail
N="${1:?usage: draft.sh <N> [COMP] [FRAMES]}"
COMP="${2:-BlockyTest}"
FRAMES="${3:-}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
. "$ROOT/tools/pick_python.sh"
pick_python || exit 2
SCR="${BLOCKY_SCRIPTS:-}"
for c in "$ROOT/scripts" "$ROOT/../scripts"; do [ -z "$SCR" ] && [ -f "$c/gpu_lock.py" ] && SCR="$(cd "$c" && pwd)"; done
[ -n "$SCR" ] || { echo "gpu_lock.py not found" >&2; exit 2; }
[[ $N =~ ^[0-9]+$ ]] || { echo "N must be a number" >&2; exit 2; }
[[ -z $FRAMES || $FRAMES =~ ^[0-9]+-[0-9]+$ ]] || { echo "FRAMES must look like 0-89" >&2; exit 2; }
[[ $COMP == *Sub ]] && { echo "draft.sh renders the sharp composition, not $COMP" >&2; exit 2; }
cd "$ROOT"
OUTD=out/drafts; mkdir -p "$OUTD"
OUT="$OUTD/draft_v$N.mp4"
[ -e "$OUT" ] && { echo "draft_v$N exists: pick a new number" >&2; exit 1; }
npx --no-install tsc --noEmit
npx --no-install remotion bundle src/index.ts --out-dir=build >/dev/null
RANGE=(); OFF=0
if [ -n "$FRAMES" ]; then RANGE=(--frames="$FRAMES"); OFF=$("${PY[@]}" -c "print(${FRAMES%-*}/30)"); fi
t0=$(date +%s)
"${PY[@]}" -I "$SCR/gpu_lock.py" -- npx --no-install remotion render build "$COMP" "$OUTD/_silent.mp4" "${RANGE[@]}" --scale=0.5 --gl="${GL:-angle}" \
  --timeout=240000 --concurrency="${CONC:-3}" --codec=h264 --crf=20 --pixel-format=yuv420p --muted --log=error
CUES="${CUES:-plan/cues.json}"
if [ -f "$CUES" ]; then
  ARGS=(--cues "$CUES" --video "$OUTD/_silent.mp4" --offset "$OFF" --out "$OUT")
  [ -n "${VOICE:-}" ] && ARGS+=(--voice "$VOICE")
  [ -n "${MUSIC:-}" ] && ARGS+=(--music "$MUSIC")
  "${PY[@]}" sound/mix.py "${ARGS[@]}"
  rm -f "$OUTD/_silent.mp4"
else
  echo "no $CUES: the draft has no sound (run plan/plan_src.py, or tools/cues.ts for a silent composition)"
  mv "$OUTD/_silent.mp4" "$OUT"
fi
echo "draft_v$N: $(( $(date +%s) - t0 )) s -> $OUT"
