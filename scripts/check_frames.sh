#!/bin/bash
# usage: scripts/check_frames.sh <video.mp4> [frame offset]
# Fails (exit 1) if any frame is near-black or near-white (mean luma under 12 or over 235 of 255): the signature of a
# lost WebGL context or a failed draw. A dark story still sits far above 12; a real fade to black would need an
# exception here. Prints the bad frame numbers (plus the offset, for a piece that starts mid-video).
v=$1; off=${2:-0}
bad=$(ffmpeg -nostats -i "$v" -vf "signalstats,metadata=print:key=lavfi.signalstats.YAVG" -f null - 2>&1 \
  | grep -o "YAVG=[0-9.]*" | cut -d= -f2 | awk -v o=$off '{ if ($1 < 12 || $1 > 235) printf "%d ", NR - 1 + o }')
n=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$v" | tr -d ",")
if [ -n "$bad" ]; then echo "$v: $n frames, BAD (near-black/white): $bad"; exit 1; fi
echo "$v: $n frames, all clean"
