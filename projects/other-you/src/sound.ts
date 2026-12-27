// The sound plan of this composition for a Short WITHOUT a voice (tools/cues.ts -> out/cues.json -> sound/mix.py).
// A voiced Short gets its cues from plan/plan_src.py instead (anchored to words). Every cut gets a whoosh
// automatically; list here every ACTION that should make a sound, on the frame it happens, and the place under
// each stretch (the ambience bed). Pure: no React.
import { FLOWERS, T, WALK } from "./blocky/motion";
import { SHOTS } from "./blocky/plan";

export type Cue = { t: number; kind: string; gain?: number; var?: number };
export const DURATION = T.END;
export const CUTS = SHOTS.slice(1).map((s) => s.a);
const steps: Cue[] = [];
for (let t = WALK.T0; t < T.catch - 0.05; t += WALK.TS) steps.push({ t, kind: "step", gain: -8 });
// flower pops: one soft bloop per burst (pops closer than 0.12 s share one sound)
const pops: Cue[] = [];
for (const f of [...FLOWERS].sort((a, b) => a.t0 - b.t0)) {
  if (f.t0 < 0 || f.t0 > DURATION) continue;
  if (pops.length && f.t0 - pops[pops.length - 1].t < 0.12) continue;
  pops.push({ t: f.t0, kind: "bloop", gain: f.trail ? -15 : -12 });
}
export const ACTIONS: Cue[] = [
  ...steps,
  ...pops,
  { t: T.catch, kind: "thud", gain: -9 }, // toe meets the rock
  { t: T.release, kind: "swish", gain: -2 }, // the scoop leaves the cone
  { t: T.hit, kind: "hit", gain: 0 }, // belly-flop
  { t: T.land, kind: "pop", gain: 0 }, // the scoop lands in her cone
  { t: T.bloom, kind: "sparkle", gain: -3 },
  { t: 5.92, kind: "boing", gain: -10 }, // her hop
  { t: 6.36, kind: "step", gain: -6 }, // and the landing
  { t: T.greyA, kind: "riser", gain: -16 }, // his patch greys (a low swell that ends on it)
  { t: T.lookUp, kind: "ding", gain: -12 }, // he looks up at her
];
export const PLACES: { t: number; place: string }[] = [{ t: 0, place: "suburb" }];
