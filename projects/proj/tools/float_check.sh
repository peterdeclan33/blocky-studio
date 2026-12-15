#!/bin/bash
# bundle tools/float_check.ts with esbuild and run it in node (every frame of every shot)
cd "$(dirname "$0")/.." && node_modules/.bin/esbuild tools/float_check.ts --bundle --platform=node --format=cjs --jsx=automatic --loader:.ttf=empty --loader:.woff2=empty --loader:.png=empty --log-level=error --outfile=/tmp/float_check.cjs && node /tmp/float_check.cjs "$@"
