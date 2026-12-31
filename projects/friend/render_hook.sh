#!/usr/bin/env bash
# Full-size frames: motion blur (4 sub-frames averaged) on the fast stretches, single frames elsewhere. usage: render_hook.sh <tag>  (COMP=Part2 ONLY="one 0 9; blur 10 20" for other parts)
set -euo pipefail
cd "$(dirname "$0")"; export BLOCKY_BROWSER="${BLOCKY_BROWSER:-$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | head -1)}"
T=out/frames/$1; mkdir -p "$T"; TMPF=out/frames/tmp_$1
R(){ rm -rf "$TMPF"; npx --no-install remotion render build "$1" "$TMPF" --sequence --image-format=jpeg --jpeg-quality=95 --frames="$2-$3" --image-sequence-pattern='s[frame].[ext]' --gl=swangle --concurrency=4 --timeout=240000 --log=error
  python3 - "$T" "$4" "$5" "$6" "$TMPF" <<'P'
import sys,glob,re
import numpy as np
from PIL import Image
T,a,b,k=sys.argv[1],*map(int,sys.argv[2:5]); fs=sorted(glob.glob(sys.argv[5]+'/*.jpeg'),key=lambda f:int(re.sub(r'\D','',f.split('/')[-1]))); assert len(fs)==(b-a+1)*k,(len(fs),a,b,k)
for i in range(b-a+1):
    m=np.mean([np.asarray(Image.open(f),np.float32) for f in fs[i*k:i*k+k]],0); Image.fromarray((m+.5).astype('uint8')).save(f'{T}/s{a+i:03d}.jpeg',quality=95,subsampling=0)
P
  echo "$4-$5 done"; }
one(){ R ${COMP:-Hook} $1 $2 $1 $2 1; }; blur(){ R ${COMP:-Hook}Sub $(($1*4)) $(($2*4+3)) $1 $2 4; }
if [ -n "${ONLY:-}" ]; then eval "$ONLY"; exit; fi
one 0 14; blur 15 20; one 21 109; blur 110 201; one 202 247; blur 248 262; one 263 277
