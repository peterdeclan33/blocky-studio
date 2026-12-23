#!/usr/bin/env bash
# Stills from the film, 3 moments a shot (12 %, 50 %, 90 %). usage: bash tools/peek.sh <tag> [first shot] [last shot] [shots,list]
set -euo pipefail
cd "$(dirname "$0")/.."; TAG=$1
npx --no-install remotion bundle src/index.ts --out-dir=build >/dev/null
python3 - "$TAG" "${2:-1}" "${3:-66}" "${4:-}" <<'P'
import re,sys,subprocess,json,shutil
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
tag,a,b,ls=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
T=[(int(x),int(y)) for x,y in re.findall(r'"f": (\d+), "n": (\d+)',Path("src/stairs/timing.ts").read_text())]
sh=[int(x) for x in ls.split(",")] if ls else list(range(a,b+1))
fr=[(n,T[n-1][0]+min(T[n-1][1]-1,round(T[n-1][1]*q))) for n in sh for q in (.12,.5,.9)]
half=[fr[i::3] for i in range(3)]
ps=[subprocess.Popen(["npx","--no-install","remotion","render","build","FilmDraft",f"out/{tag}/p{i}","--sequence","--image-format=jpeg","--jpeg-quality=88","--frames="+",".join(str(f) for _,f in sorted(h,key=lambda q:q[1])),"--scale=0.5","--gl=swangle","--timeout=240000","--concurrency=1","--log=error"]) for i,h in enumerate(half) if h]
if any(p.wait() for p in ps): sys.exit("render failed")
img={}
for i,h in enumerate(half):
    for p in Path(f"out/{tag}/p{i}").glob("*.jpeg"): img[int(re.findall(r"\d+",p.stem)[-1])]=p
W,H=135*1,240; per=8; f=ImageFont.truetype("public/fonts/Poppins-ExtraBold.ttf",15)
W,H=180,320
for s in range(0,len(sh),16):
    grp=sh[s:s+16]; S=Image.new("RGB",(4*(3*W+10),-(-len(grp)//4)*(H+6)),"#fff"); d=ImageDraw.Draw(S)
    for k,n in enumerate(grp):
        x,y=k%4*(3*W+10),k//4*(H+6)
        for j,(m,q) in enumerate([z for z in fr if z[0]==n]): S.paste(Image.open(img[q]).resize((W,H)),(x+j*W,y))
        d.text((x+4,y+2),str(n),fill="#ff0",font=f,stroke_width=2,stroke_fill="#000")
    S.save(f"out/{tag}/s{s//16+1}.jpg",quality=88)
print("sheets:",-(-len(sh)//16))
P
