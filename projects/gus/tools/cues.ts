// Writes out/cues.json (for sound/mix.py and tools/draft.sh) from src/sound.ts: a whoosh on every cut + the actions +
// the ambience bed per stretch. run: bash tools/checks.sh, or bundle like it and `node out/cues.mjs`.
import { writeFileSync, mkdirSync } from "node:fs";
import { ACTIONS, CUTS, DURATION, PLACES } from "../src/sound";

const cues = [
  ...CUTS.map((t, i) => ({ t: +Math.max(0, t - 0.04).toFixed(3), kind: "cut", var: i, gain: -9 })),
  ...ACTIONS.map((c, i) => ({ t: +c.t.toFixed(3), kind: c.kind, var: c.var ?? 100 + i, gain: c.gain ?? 0 })),
].sort((a, b) => a.t - b.t);
const beds = PLACES.map((p, i) => ({ t: p.t, end: i + 1 < PLACES.length ? PLACES[i + 1].t : DURATION, place: p.place }));
mkdirSync("out", { recursive: true });
writeFileSync("out/cues.json", JSON.stringify({ duration: DURATION, cues, beds }, null, 1));
const cutsWithSound = CUTS.filter((t) => cues.some((c) => c.kind === "cut" && Math.abs(c.t - t) < 0.1)).length;
console.log(`cues: ${cues.length} (${CUTS.length} cuts, ${cutsWithSound} with a whoosh; ${ACTIONS.length} actions), beds: ${beds.map((b) => b.place).join(", ")}`);
console.log(cutsWithSound === CUTS.length ? "SOUND: every cut has a sound  ok" : "SOUND: FAIL a cut without a sound");
