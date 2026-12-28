// storyboard stills: node tools/board.mjs <out folder> <scale> <shot numbers, 0-based...>   (needs a fresh `build/` bundle)
// with FRAMES=1 the numbers are film frames (files are named by frame); CAPS=1 shows the captions
// One renderFrames call keeps its pages loaded between frames, so a still costs a draw, not a page load.
import { renderFrames, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "fs";
const [o, sc, ...rest] = process.argv.slice(2), list = rest.join(" ").split(/\s+/).filter(Boolean).map(Number);
mkdirSync(o, { recursive: true });
const browserExecutable = process.env.BLOCKY_BROWSER ?? "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = { gl: "swangle" }, raw = !!process.env.FRAMES, inputProps = { list, frames: raw, captions: !!process.env.CAPS }, logLevel = "error";
const composition = await selectComposition({ serveUrl: "build", id: "GusMids", inputProps, browserExecutable, chromiumOptions, logLevel });
await renderFrames({ serveUrl: "build", composition, inputProps, frameRange: [0, list.length - 1], concurrency: 4, scale: +sc, imageFormat: "jpeg", jpegQuality: 90, outputDir: null, browserExecutable, chromiumOptions, logLevel, timeoutInMilliseconds: 240000, onStart: () => {}, onFrameUpdate: () => {},
  onFrameBuffer: (b, f) => { import("fs").then((x) => x.writeFileSync(`${o}/${raw ? String(list[f]).padStart(5, "0") : String(list[f] + 1).padStart(3, "0")}.jpeg`, b)); } });
console.log("done", list.length);
process.exit(0);
