#!/usr/bin/env bash
# the first 13.9 s at full size, motion blur on the fast stretches
set -euo pipefail
cd "$(dirname "$0")"
COMP=Hook ONLY='one 0 41; blur 42 48; one 49 88; blur 89 95; one 96 164; blur 165 180; one 181 187; blur 188 231; one 232 250; blur 251 256; one 257 268; blur 269 277; one 278 310; blur 311 317; one 318 341; blur 342 347; one 348 384; blur 385 402; one 403 416' ./render_hook.sh hook
