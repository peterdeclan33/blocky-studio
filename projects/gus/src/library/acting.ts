// Acting (plus): the layer that makes a blocky actor feel alive and readable. Pure functions of t (no React), so the
// numeric check tools/check_still.ts can run them in plain Node.
//
//   autoBlink(t, seed, reacts)   natural blinks every 2.2-4.8 s (some doubles), plus one blink 3 frames before every
//                                reaction (a blink "into" the new emotion is the cheapest acting there is)
//   emotionAt(t, base, reacts)   the face changes ON the reaction's word frame
//   react(p, t, reacts)          the body takes: the head snaps 2 frames before the word, the body follows with a
//                                wind-up and an overshoot, then holds (shock: back + antennae up; joy: up + arms; sad:
//                                slump + antennae down; curious: head tilt; sly: lean in; love: rise + head tilt)
//   bigMove(t, t0, dur, a, b)    any big move a -> b with anticipation (a small move the other way) and overshoot
//   hop(t, t0, dur, h)           a jump with a crouch before and a squash after: [y offset, squash factor]
//   alive(a, t) in characters.ts the idle layer (breathing, sway, head drift, arms, antennae): use it on EVERY actor
//
// Rule of thumb (references/pitfalls.md): every actor in frame moves in at least 3 channels at all times; nobody is
// completely still for more than 1 s (tools/check_still.ts fails the build).
// No runtime imports (types only), so blocky/motion.ts can build its final poses from this file without a cycle.
import type { Emotion, Pose } from "../blocky/motion";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type React_ = { t: number; emotion: Emotion; amt?: number };
const F = 1 / 30;

/** wind-up then overshoot then settle, 0 -> 1 over dur (pop from characters.ts, re-stated so this file needs no three.js) */
export const popCurve = (u: number) => {
  if (u <= 0) return 0;
  if (u < 0.18) return -0.14 * Math.sin((Math.PI * u) / 0.18);
  const x = Math.min(1, (u - 0.18) / 0.82) - 1;
  return 1 + 2.6 * x * x * x + 1.6 * x * x;
};
/** a big move a -> b starting at t0 (the wind-up starts at t0, the move lands around t0 + 0.6 dur, settles at t0 + dur) */
export const bigMove = (t: number, t0: number, dur: number, a: number, b: number) => a + (b - a) * popCurve((t - t0) / dur);

/** a hop: [y offset of the whole body (m, >= 0), bob of the upper body (m, <= 0)]. The crouch (0.12 s before t0) and
 * the landing squash (0.14 s after) are upper-body bobs: rigid legs cannot bend, so lowering the hips would push the
 * soles into the ground (check_motion catches it) */
export const hop = (t: number, t0: number, dur: number, h: number): [number, number] => {
  const c = 0.12;
  if (t < t0 - c || t > t0 + dur + 0.14) return [0, 0];
  if (t < t0) return [0, -0.035 * Math.sin((Math.PI * (t - (t0 - c))) / c / 2)];
  if (t < t0 + dur) {
    const u = (t - t0) / dur;
    return [h * 4 * u * (1 - u), -0.035 * Math.max(0, 1 - u / 0.15)];
  }
  return [0, -0.03 * Math.sin((Math.PI * (t - t0 - dur)) / 0.14)];
};

// ------------------------------------------------------------------ the idle layer
/** breathing, a slow sway, a drifting head, arms that never freeze, wobbling antennae. w (0..1) fades it out for
 * stretches where the pose is driven exactly (a prop handed over, a contact that must line up) */
export const alivePose = (p: Pose, t: number, seed: number, w = 1): Pose => {
  if (w <= 0) return p;
  const s = seed * 1.7;
  const br = Math.sin(t * 2.1 + s);
  return {
    ...p,
    bob: (p.bob ?? 0) - w * 0.006 * (1 + br),
    sway: (p.sway ?? 0) + w * 0.014 * Math.sin(t * 0.9 + s),
    headPitch: p.headPitch + w * 0.018 * Math.sin(t * 1.3 + s * 2),
    headYaw: p.headYaw + w * 0.045 * Math.sin(t * 0.7 + s),
    armL: p.armL + w * 0.035 * Math.sin(t * 1.1 + s),
    armR: p.armR + w * 0.035 * Math.sin(t * 1.2 + s + 1),
    antWob: (p.antWob ?? 0) + w * (0.12 * Math.sin(t * 5.2 + s) + 0.05 * Math.sin(t * 8.3 + s * 3)),
  };
};

// ------------------------------------------------------------------ blinks
const BLINKS = new Map<number, number[]>();
const blinkTimes = (seed: number) => {
  let b = BLINKS.get(seed);
  if (b) return b;
  b = [];
  let t = 0.6 + 1.4 * hash(seed * 7.1);
  for (let k = 0; t < 600; k++) {
    b.push(t);
    if (hash(seed * 13.7 + k * 3.3) > 0.86) b.push(t + 0.27); // a double blink now and then
    t += 2.2 + 2.6 * hash(seed * 31.3 + k * 1.7);
  }
  BLINKS.set(seed, b);
  return b;
};
/** true while the eyes are shut: 3 frames per blink */
export const autoBlink = (t: number, seed: number, reacts: React_[] = []) => {
  const inBlink = (b: number) => t >= b && t < b + 3 * F;
  for (const r of reacts) if (inBlink(r.t - 3 * F)) return true;
  // no random blink inside the 0.4 s after a reaction: the new face must read
  if (reacts.some((r) => t >= r.t && t < r.t + 0.4)) return false;
  const bs = blinkTimes(seed);
  // binary search the last blink start <= t
  let lo = 0, hi = bs.length - 1;
  while (lo < hi) {
    const m = (lo + hi + 1) >> 1;
    if (bs[m] <= t) lo = m;
    else hi = m - 1;
  }
  return bs[lo] <= t && inBlink(bs[lo]);
};

// ------------------------------------------------------------------ reactions
export const emotionAt = (t: number, base: Emotion, reacts: React_[]): Emotion => {
  let e = base;
  for (const r of reacts) if (t >= r.t) e = r.emotion;
  return e;
};
// No hip lift in a take: the legs are rigid, so the feet would leave the ground. A torso tilt (pitch) keeps the legs
// vertical (react() turns them back by the same angle), so the soles stay planted.
type Take = Partial<Record<"pitch" | "headPitch" | "headYaw" | "armL" | "armR" | "outL" | "outR" | "sway" | "bob" | "ant", number>>;
const TAKES: Record<Emotion, Take> = {
  shock: { pitch: -0.09, headPitch: -0.16, outL: 0.28, outR: 0.28, armL: 0.25, armR: 0.25, ant: 1, bob: 0.0 },
  joy: { pitch: -0.05, headPitch: -0.12, armL: 0.6, armR: 0.6, outL: 0.2, outR: 0.2, ant: 0.7, bob: -0.012 },
  happy: { headPitch: -0.06, ant: 0.4, armL: 0.12, armR: 0.12 },
  sad: { pitch: 0.08, headPitch: 0.26, armL: -0.05, armR: -0.05, outL: -0.03, outR: -0.03, ant: -1, bob: -0.02 },
  curious: { headPitch: -0.05, sway: 0.09, headYaw: 0.12, ant: 0.5 },
  sly: { pitch: 0.06, headPitch: 0.06, headYaw: -0.1, ant: -0.3 },
  flat: { headPitch: 0.03 },
  angry: { pitch: 0.08, headPitch: 0.06, armL: -0.1, armR: -0.1 },
  cry: { pitch: 0.1, headPitch: 0.22, bob: -0.02 },
  scared: { pitch: -0.07, headPitch: -0.08, outL: 0.15, outR: 0.15 },
  love: { headPitch: -0.08, sway: -0.08, ant: 0.6, armL: 0.3, armR: 0.3 },
};
/** add the reaction takes to a pose: the head leads (starts 2 frames before the word, 0.22 s), the body follows (wind-up
 * at the word, overshoot, settle over 0.45 s). Each take replaces the one before (they cross-fade), and holds. */
export const react = (p: Pose, t: number, reacts: React_[]): Pose => {
  const acc: Take = {};
  let prev: Take = {};
  let prevAmt = 0;
  for (const r of reacts) {
    if (t < r.t - 2 * F) break;
    const take = TAKES[r.emotion];
    const amt = r.amt ?? 1;
    const head = clamp((t - (r.t - 2 * F)) / 0.22);
    const headE = 1 - Math.pow(1 - head, 3); // fast out: the snap
    const body = popCurve((t - r.t) / 0.45); // wind-up, overshoot, settle
    for (const k of Object.keys({ ...prev, ...take }) as (keyof Take)[]) {
      const w = k === "headPitch" || k === "headYaw" || k === "ant" ? headE : body;
      acc[k] = (prev[k] ?? 0) * prevAmt * (1 - w) + (take[k] ?? 0) * amt * w;
    }
    prev = take;
    prevAmt = amt;
  }
  const d = (k: keyof Take) => acc[k] ?? 0;
  return {
    ...p,
    pitch: p.pitch + d("pitch"),
    legL: p.legL + d("pitch"), // legs stay where they were while the torso tilts
    legR: p.legR + d("pitch"),
    headPitch: p.headPitch + d("headPitch"),
    headYaw: p.headYaw + d("headYaw"),
    armL: p.armL + d("armL"),
    armR: p.armR + d("armR"),
    outL: p.outL + d("outL"),
    outR: p.outR + d("outR"),
    sway: (p.sway ?? 0) + d("sway"),
    bob: (p.bob ?? 0) + d("bob"),
    ant: clamp((p.ant ?? 0) + d("ant"), -1, 1),
  };
};

// ------------------------------------------------------------------ the stillness check's view of an actor
export type ActorTrack = {
  name: string;
  /** the pose, face and blink the renderer will draw at time t (after alive / react) */
  at: (t: number) => { pose: Pose; emotion: Emotion; blink: boolean };
  /** is the actor on screen at t (default: always) */
  on?: (t: number) => boolean;
};
