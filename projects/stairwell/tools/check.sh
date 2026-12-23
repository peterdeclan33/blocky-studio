#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."; mkdir -p out
npx --no-install esbuild tools/check.ts --bundle --platform=node --format=cjs --outfile=out/check.cjs --log-level=error
node out/check.cjs
