#!/usr/bin/env bash
# quick look: tiles shots into rows. usage: story/sheets.sh out.jpg 1 2 3 ...
cd "$(dirname "$0")/.."; o=$1; shift; in=(); for n in "$@"; do in+=(-i out/board/$(printf %03d $n).jpeg); done
c=6; f=""; k=0; for n in "$@"; do f+="[$k]scale=360:-1,drawtext=text='$n':x=8:y=8:fontsize=34:fontcolor=yellow:box=1:boxcolor=black[v$k];"; k=$((k+1)); done
for ((i=0;i<k;i++)); do f+="[v$i]"; done; l=""; for ((i=0;i<k;i++)); do l+="$(( (i%c)*360 ))_$(( (i/c)*480 ))|"; done
ffmpeg -y -v error "${in[@]}" -filter_complex "${f}xstack=inputs=$k:layout=${l%|}:fill=black" -q:v 3 $o
