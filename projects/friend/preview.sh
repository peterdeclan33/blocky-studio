#!/usr/bin/env bash
# small contact sheets, labelled with film time. usage: preview.sh <Comp> <tag> <every> <first film frame> [a-b]
set -euo pipefail
cd "$(dirname "$0")"; export BLOCKY_BROWSER="${BLOCKY_BROWSER:-$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | head -1)}"
rm -rf "out/frames/$2"
npx --no-install remotion render ${BUILD:-build} "$1" "out/frames/$2" --sequence --image-format=jpeg --scale=0.25 --every-nth-frame=$3 ${5:+--frames=$5} --image-sequence-pattern='s[frame].[ext]' --gl=swangle --concurrency=4 --timeout=180000 --log=error
python3 - "$2" "$3" "$4" "${5:-0-0}" <<'P'
import sys,glob
from PIL import Image,ImageDraw
tag,n,f0,a=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4].split('-')[0])
fs=sorted(glob.glob(f'out/frames/{tag}/*.jpeg'));w,h=230,409
for k in range(0,len(fs),24):
    im=Image.new('RGB',(8*w,3*h))
    for i,f in enumerate(fs[k:k+24]):
        t=(f0+a+(k+i)*n)/30;x=Image.open(f).resize((w,h));ImageDraw.Draw(x).text((4,4),f'{t:.2f}',fill='red',font_size=20);im.paste(x,(i%8*w,i//8*h))
    im.save(f'out/{tag}_{k//24}.jpg',quality=88);print(f'out/{tag}_{k//24}.jpg')
P
