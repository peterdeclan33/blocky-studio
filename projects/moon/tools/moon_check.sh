#!/bin/bash
# bundle tools/moon_check.ts with esbuild and run it in node (every frame of every shot)
cd "$(dirname "$0")/.." && node_modules/.bin/esbuild tools/moon_check.ts --bundle --platform=node --format=cjs --jsx=automatic --loader:.ttf=empty --loader:.woff2=empty --loader:.png=empty --loader:.woff=empty --log-level=error --outfile=/tmp/moon_check.cjs && node /tmp/moon_check.cjs "$@"
