#!/bin/bash
# usage: scripts/stills.sh <props.json> <outprefix> frame1 frame2 ...   (renders stills with the preinstalled headless shell, then a contact row)
B=${REMOTION_BROWSER:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
props=$1; out=$2; shift 2; files=()
for f in "$@"; do npx remotion still src/index.ts Final ${out}_$f.png --frame=$f --props=$props --gl=angle --browser-executable=$B --timeout=180000 2>&1 | grep -E "rror" ; files+=(-i ${out}_$f.png); done
ffmpeg -loglevel error -y "${files[@]}" -filter_complex "hstack=$#,scale=$((360*$#)):-1" ${out}_row.png
