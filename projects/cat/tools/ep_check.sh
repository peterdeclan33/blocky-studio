#!/bin/bash
# bundle tools/ep_check.ts with esbuild and run it in node (every frame of every shot of an episode)
cd "$(dirname "$0")/.." && node_modules/.bin/esbuild tools/ep_check.ts --bundle --platform=node --format=cjs --jsx=automatic --loader:.ttf=empty --loader:.woff2=empty --loader:.png=empty --log-level=error --outfile=/tmp/ep_check.cjs && node /tmp/ep_check.cjs "$@"
