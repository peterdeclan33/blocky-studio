#!/bin/bash
# bundle tools/hoops_check.ts with esbuild and run it in node (every frame of every shot)
cd "$(dirname "$0")/.." && node_modules/.bin/esbuild tools/hoops_check.ts --bundle --platform=node --format=cjs --jsx=automatic --loader:.ttf=empty --loader:.woff2=empty --loader:.png=empty --loader:.woff=empty --log-level=error --outfile=/tmp/hoops_check.cjs && node /tmp/hoops_check.cjs "$@"
