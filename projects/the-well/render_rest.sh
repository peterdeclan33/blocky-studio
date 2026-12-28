#!/usr/bin/env bash
# The rest of the film at full size: motion blur on the flights, single frames elsewhere. usage: render_rest.sh p3|p4a|p4b
set -euo pipefail
cd "$(dirname "$0")"
case "$1" in
p3) COMP=Part3 ONLY='one 0 65; blur 66 90; one 91 119; blur 120 141; one 142 188; blur 189 210; one 211 480; one 481 880; blur 881 900; one 901 966; blur 967 984; one 985 1142; blur 1143 1158; one 1159 1469; blur 1470 1494; one 1495 1496' ./render_hook.sh p3;;
p4a) COMP=Part4 ONLY='one 0 1; blur 2 18; one 19 331; blur 332 342; one 343 700; one 701 965; blur 966 981; one 982 1046' ./render_hook.sh p4;;
p4b) COMP=Part4 ONLY='blur 1047 1101; one 1102 1400; one 1401 1691; blur 1692 1724; one 1725 2030; one 2031 2260; blur 2261 2274; one 2275 2291' ./render_hook.sh p4;;
esac
