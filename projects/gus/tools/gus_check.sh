#!/bin/bash
# bundle tools/gus_check.ts with esbuild and run it in node (every frame of every shot)
cd "$(dirname "$0")/.." && node_modules/.bin/esbuild tools/gus_check.ts --bundle --platform=node --format=cjs --jsx=automatic --loader:.ttf=empty --loader:.woff2=empty --loader:.png=empty --log-level=error --outfile=/tmp/gus_check.cjs && node /tmp/gus_check.cjs "$@"
