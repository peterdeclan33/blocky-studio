#!/usr/bin/env bash
# Every camera cut, early and late: cuts.sh <tag> [cuts, e.g. 1.0 or shot numbers "4 15"] -> out/cuts/<tag>/sheet_*.jpg
set -euo pipefail
cd "$(dirname "$0")"
export BLOCKY_BROWSER="${BLOCKY_BROWSER:-$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | head -1)}"
T=$1; shift; mkdir -p "out/cuts/$T"
npx --no-install remotion bundle src/index.ts --out-dir=build >/dev/null
python3 - "$T" "$@" > "out/cuts/$T/list" <<'P'
import re, sys
s = open("src/coat/Film.tsx").read(); f = s[s.index("export const FILM"):s.index("function Shout")]
want = set(sys.argv[2:]); n = 0; fr = []
for i, b in enumerate(re.split(r"\n  // \d+ ", f)[1:], 1):
    m = b[b.index("cams: ["):b.index("node:")]; k = len(re.findall(r"\bc\(", m))
    for j in range(k):
        if not want or str(i) in want: fr += [2 * n, 2 * n + 1]
        n += 1
P4 = 4
for q in range(P4):
    part = fr[len(fr) * q // P4: len(fr) * (q + 1) // P4]
    if part: print(",".join(map(str, part)))
P
i=0; pids=(); while read -r l; do mkdir -p "out/cuts/$T/$i"; npx --no-install remotion render build Cuts "out/cuts/$T/$i" --sequence --image-format=jpeg --jpeg-quality=88 --scale=0.3 --frames="$l" --image-sequence-pattern='s[frame].[ext]' --gl=swangle --concurrency=1 --timeout=180000 --log=error & pids+=($!); i=$((i+1)); done < "out/cuts/$T/list"
for p in "${pids[@]}"; do wait "$p"; done
python3 - "$T" <<'P'
import glob, sys, re, os
from PIL import Image
d = f"out/cuts/{sys.argv[1]}"; fs = sorted(glob.glob(d + "/*/s*.jpeg"), key=lambda p: int(re.search(r"s(\d+)\.", p)[1]))
for k in range(0, len(fs), 24):
    im = [Image.open(p) for p in fs[k:k + 24]]; w, h = im[0].size
    S = Image.new("RGB", (w * 8, h * ((len(im) + 7) // 8)))
    for i, q in enumerate(im): S.paste(q, (i % 8 * w, i // 8 * h))
    S.save(f"{d}/sheet_{k // 24 + 1}.jpg", quality=86)
print(len(fs), "stills")
P
