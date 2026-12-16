#!/bin/bash
# bundle tools/cat_check.ts with esbuild and run it in node (every frame of every shot)
cd "$(dirname "$0")/.." && node_modules/.bin/esbuild tools/cat_check.ts --bundle --platform=node --format=cjs --jsx=automatic --loader:.ttf=empty --loader:.woff2=empty --loader:.png=empty --log-level=error --outfile=/tmp/cat_check.cjs && node /tmp/cat_check.cjs "$@"
