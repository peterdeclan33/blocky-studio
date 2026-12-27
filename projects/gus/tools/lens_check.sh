#!/bin/bash
# bundle tools/lens_check.ts with esbuild and run it in node
cd "$(dirname "$0")/.." && node_modules/.bin/esbuild tools/lens_check.ts --bundle --platform=node --format=cjs --jsx=automatic --loader:.ttf=empty --loader:.woff2=empty --loader:.png=empty --log-level=error --outfile=/tmp/lens_check.cjs && node /tmp/lens_check.cjs "$@"
