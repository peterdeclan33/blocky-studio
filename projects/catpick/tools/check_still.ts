// Stillness check (plus): nobody may be completely still for more than 1 s, and every actor should move in at least 3
// channels (body, head, arms, antennae...) at any moment. Reads src/actors.ts (the exact functions the renderer uses).
//   FAIL  an actor on screen whose pose, face and eyes do not change at all for > 1 s (every channel moves < 2 mm / 0.1 deg)
//   WARN  an actor on screen moving in fewer than 3 channels (> 1 cm / 0.6 deg) for > 2 s: reads as a statue
// Also prints blinks per actor (aim: one every 2-5 s) and how many channels move on average.
// run: bash tools/checks.sh (bundles it with esbuild), exit code 1 on FAIL.
import { ACTORS, DURATION } from "../src/actors";

const FPS = 30;
const CH = ["x", "y", "z", "yaw", "pitch", "legL", "legR", "armL", "armR", "outL", "outR", "headPitch", "headYaw", "sway", "twist", "bob", "ant", "antWob"] as const;
const STILL = 0.002, LIVE = 0.01;
let fails = 0;
const fmt = (f: number) => (f / FPS).toFixed(2);
for (const a of ACTORS) {
  const n = Math.round(DURATION * FPS);
  const S = Array.from({ length: n }, (_, f) => a.at(f / FPS));
  const on = (f: number) => (a.on ? a.on(f / FPS) : true);
  const v = (f: number, k: (typeof CH)[number]) => ((S[f].pose as any)[k] ?? 0) as number;
  // per frame: the moving channel count over the 1 s window ending here, and whether the window is fully still
  const W = FPS;
  let stillRun = 0, worstStill = 0, worstAt = 0, lowRun = 0, worstLow = 0, lowAt = 0, sumLive = 0, cnt = 0;
  for (let f = W; f < n; f++) {
    let live = 0, moving = false;
    for (const k of CH) {
      let lo = Infinity, hi = -Infinity;
      for (let g = f - W; g <= f; g++) { const x = v(g, k); lo = Math.min(lo, x); hi = Math.max(hi, x); }
      if (hi - lo > STILL) moving = true;
      if (hi - lo > LIVE) live++;
    }
    for (let g = f - W + 1; g <= f && !moving; g++) if (S[g].emotion !== S[g - 1].emotion || S[g].blink !== S[g - 1].blink) moving = true;
    if (!on(f)) { stillRun = lowRun = 0; continue; }
    sumLive += live; cnt++;
    stillRun = moving ? 0 : stillRun + 1;
    if (stillRun > worstStill) { worstStill = stillRun; worstAt = f; }
    lowRun = live < 3 ? lowRun + 1 : 0;
    if (lowRun > worstLow) { worstLow = lowRun; lowAt = f; }
  }
  let blinks = 0;
  for (let f = 1; f < n; f++) if (S[f].blink && !S[f - 1].blink) blinks++;
  const stillS = worstStill ? (worstStill + W) / FPS : 0; // a still run counted from the end of its first still window
  const lowS = worstLow ? (worstLow + W) / FPS : 0;
  const st = stillS > 1 ? "FAIL" : "ok";
  if (st === "FAIL") fails++;
  console.log(`${a.name.padEnd(8)} completely still: ${stillS ? `${stillS.toFixed(2)} s (to ${fmt(worstAt)} s)` : "never"}  ${st}`);
  console.log(`${"".padEnd(8)} fewest moving channels: < 3 for ${lowS ? `${lowS.toFixed(2)} s (to ${fmt(lowAt)} s)` : "0 s"}  ${lowS > 2 ? "WARN" : "ok"};  average ${(sumLive / Math.max(1, cnt)).toFixed(1)} channels moving`);
  console.log(`${"".padEnd(8)} blinks: ${blinks} in ${DURATION} s (one per ${(DURATION / Math.max(1, blinks)).toFixed(1)} s; aim 2-5 s)  ${blinks && DURATION / blinks <= 5.5 ? "ok" : "WARN"}`);
}
console.log(fails ? `STILL: ${fails} FAIL` : "STILL: all ok");
process.exit(fails ? 1 : 0);
