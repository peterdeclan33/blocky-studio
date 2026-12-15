// "Float Higher": in this town, every compliment you get makes you float a little higher. 35 shots, hard cuts on the
// words (plan.gen.ts, locked to the voice), a push-in inside every shot. Each shot stages its own actors and props as
// pure functions of the time inside the shot (tau) and frames them with a lens (placed, or Fit around what must be
// seen). stageAt / camFor are also what tools/float_check.ts tests on every frame (clashes, lens, faces, framing).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SUB, subFrame, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { makeChunks } from "../engine/core/captions";
import { PopCaptions } from "../library/PopCaptions";
import { Blocky } from "../blocky/Blocky";
import type { Look } from "../blocky/Blocky";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { L, ss } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { autoBlink } from "../library/acting";
import { alivePose } from "../library/acting";
import { facePoint, heldWorld, walk, SINK, GRASS_SINK } from "../library/characters";
import { Fit } from "../library/fit";
import type { FitOpts } from "../library/fit";
import { DURATION, SHOTS, WORDS } from "../plan.gen";
import { JUNE, KIDS, LADY, MAN, OLLIE, OWNER, PAPER, PLUM, RUBY, SCALE } from "./cast";
import { moodOf } from "./moods";
import { BIRDS, DOGHOUSE, FxNode, lockerHandleR, PARTY, PartyPark, Rod, School, Scroll, Street } from "./sets";
import type { Fx, Place } from "./sets";
import { Dog } from "./dog";

export const FILM_FRAMES = DURATION;
const FPS = 30;

// ------------------------------------------------------------------ actors
export type Item = {
  key: string; look: Look; pose: Pose; emo: Emotion; s: number; seed: number;
  /** ground height under the actor, and how far above it they float (0 = standing) */
  gy: number; lift: number;
};
type StandOpts = { o?: Partial<Pose>; emo?: Emotion; seed?: number; lift?: number; gy?: number; w?: number; s?: number; sink?: number };
/** an actor at (x, z) facing yaw; floating actors dangle their legs, hold their arms a little out and bob */
const stand = (key: string, look: Look, x: number, z: number, yaw: number, t: number, op: StandOpts = {}): Item => {
  const s = op.s ?? SCALE.kid, seed = op.seed ?? 1, lift = Math.max(0, op.lift ?? 0), gy = op.gy ?? 0;
  const sink = op.sink ?? (gy > 0 ? 0.008 : GRASS_SINK);
  const fl = Math.min(1, lift / 0.25); // how "floaty" the body is
  const dangle: Partial<Pose> = fl > 0 ? {
    legL: 0.1 * fl + 0.12 * fl * Math.sin(t * 2.3 + seed), legR: -0.08 * fl + 0.12 * fl * Math.sin(t * 2.3 + seed + 2.2),
    outL: 0.05 + 0.3 * fl, outR: 0.05 + 0.3 * fl,
  } : {};
  const bobY = lift > 0.2 ? 0.03 * Math.sin(t * 2.0 + seed) : 0;
  const p: Pose = { x, y: (L - sink) * s + gy + lift + bobY, z, yaw, pitch: 0, legL: 0, legR: 0, armL: 0.06, armR: 0.06, outL: 0.05, outR: 0.05, headPitch: 0, headYaw: 0, ...dangle, ...(op.o ?? {}) };
  return { key, look, pose: alivePose(p, t, seed, op.w ?? 1), emo: op.emo ?? "happy", s, seed, gy, lift: lift + bobY };
};
const K = SCALE;
const SW = 0.02; // sidewalk top
const yawTo = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** a heart popping at p, born at tau a, living 0.9 s */
const heart = (tau: number, a: number, p: V3, s = 1): Fx => ({ kind: "heart", p, u: (tau - a) / 0.9, s });

// ------------------------------------------------------------------ framing helpers
const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const body = (a: Item): V3[] => { const p = a.pose, s = a.s; const g = p.y - L * s; return box([p.x - 0.32 * s, g, p.z - 0.3 * s], [p.x + 0.32 * s, p.y + 1.18 * s, p.z + 0.3 * s]); };
const upper = (a: Item): V3[] => { const p = a.pose, s = a.s; return box([p.x - 0.32 * s, p.y - 0.05 * s, p.z - 0.25 * s], [p.x + 0.32 * s, p.y + 1.18 * s, p.z + 0.25 * s]); };
const head = (a: Item): V3[] => { const f = facePoint(a.pose, a.s), r = 0.17 * a.s; return box([f[0] - r, f[1] - r * 1.1, f[2] - r], [f[0] + r, f[1] + r * 1.2, f[2] + r]); };
const feet = (a: Item): V3[] => { const p = a.pose, s = a.s; const g = p.y - L * s; return box([p.x - 0.22 * s, g - 0.03, p.z - 0.2 * s], [p.x + 0.22 * s, g + 0.2 * s, p.z + 0.2 * s]); };
const around = (c: V3, r: number): V3[] => box([c[0] - r, c[1] - r, c[2] - r], [c[0] + r, c[1] + r, c[2] + r]);

// ------------------------------------------------------------------ shots
type Ctx = { t: number; tau: number; d: number; u: number };
export type Stage = {
  place: Place; actors: Item[]; props?: React.ReactNode; fx?: Fx[];
  /** faces that must read in this shot (FACING + in frame); an insert names none */
  subj: string[];
  /** extra solid things of this shot only (the dog), and set boxes this shot may touch on purpose (clouds) */
  solids?: { name: string; lo: V3; hi: V3 }[]; soft?: string[];
  /** a face close-up: the torso may run out of frame */
  closeUp?: boolean;
  /** an insert on these actors' shoes: the soles must be in frame */
  shoes?: string[];
};
type Lens = { pos: V3; look: V3; fov: number; face?: number; push?: number } | { fit: [number, number, number]; pts: V3[]; o?: FitOpts };
type Shot = { stage: (c: Ctx) => Stage; lens: (c: Ctx, s: Stage) => Lens; dof?: number };
const by = (s: Stage, k: string) => s.actors.find((a) => a.key === k)!;

// June and Ollie at the party (Ollie faces June, cheated toward the lens at +z; June faces Ollie)
const [OX, OZ] = PARTY.ollie, [JX, JZ] = PARTY.june;
const OLLIE_YAW = -0.6, JUNE_YAW = 1.45;
const june = (c: Ctx, x: number, z: number, yaw: number, op: StandOpts = {}) => stand("june", JUNE, x, z, yaw, c.t, { seed: 3, emo: "happy", ...op });
const ollie = (c: Ctx, x: number, z: number, yaw: number, op: StandOpts = {}) => stand("ollie", OLLIE, x, z, yaw, c.t, { seed: 5, emo: "happy", ...op });
/** June's scroll: held in the far (left) hand, forward */
const SCROLL_ARM: Partial<Pose> = { armL: 1.15, outL: 0.05 };
const scrollProp = (j: Item, drop: number, run: number) => <Scroll hand={heldWorld(j.pose, "L", j.s, [0, -0.02, 0])} yaw={j.pose.yaw} drop={drop} run={run} />;
/** where Ollie is in the sky (lift over the film's sky shots) */
const DOG_AT = (t: number, lift: number): V3 => [DOGHOUSE[0], DOGHOUSE[1] + 0.12 + lift + 0.06 * Math.sin(t * 2.4), DOGHOUSE[2] + 1.15];
const birdSolids = (t: number) => BIRDS(t).map((b, i) => ({ name: `bird${i}`, lo: [b.p[0] - 0.2, b.p[1] - 0.12, b.p[2] - 0.2] as V3, hi: [b.p[0] + 0.2, b.p[1] + 0.15, b.p[2] + 0.2] as V3 }));
const dogSolid = (p: V3) => ({ name: "dog", lo: [p[0] - 0.15, p[1] + 0.05, p[2] - 0.28] as V3, hi: [p[0] + 0.15, p[1] + 0.62, p[2] + 0.5] as V3 });

const SPECS: Record<string, Shot> = {
  // ---------------------------------------------------------------- the rule (street)
  S01: {
    stage: (c) => ({
      place: "street", subj: ["june"],
      actors: [
        june(c, 0.35, -3.3, 0.08, { gy: SW, emo: "happy", o: { headYaw: 0.08, headPitch: -0.05 } }),
        stand("lady", LADY, -1.1, -5.7, 0.3, c.t, { s: K.adult, lift: 1.25, emo: "joy", seed: 7, o: { armR: 2.7, outR: 0.4 + 0.15 * Math.sin(c.t * 7) } }),
        stand("man", MAN, 1.75, -6.3, -0.3, c.t, { s: K.adult, lift: 2.0, emo: "happy", seed: 8, o: { armL: 0.5, armR: 0.5 } }),
        stand("kid", KIDS[0], -1.9, -6.7, 0.5, c.t, { lift: 2.6, emo: "joy", seed: 9, o: { armL: 2.5, outL: 0.4 } }),
      ],
      fx: [heart(c.tau, 0.2, [-1.1, 3.55, -5.5]), heart(c.tau, 0.65, [1.75, 4.6, -6.1]), heart(c.tau, 1.05, [-1.9, 4.3, -6.5])],
    }),
    lens: (c, s) => ({ fit: [3, -3, 56], pts: [...upper(by(s, "june")), ...head(by(s, "lady")), ...head(by(s, "man")), ...head(by(s, "kid"))], o: { pad: 0.82, face: 0.5, follow: false, push: 0.09 } }),
  },
  S02: {
    stage: (c) => {
      const lift = 0.75 * ss(0.3, 1.15, c.tau);
      return {
        place: "street", subj: ["lady", "paper"],
        actors: [
          stand("paper", PAPER, -5.0, -3.2, 0.95, c.t, { s: K.adult, gy: SW, emo: "happy", seed: 11, o: { armL: lerp(0.06, 1.2, ss(0, 0.3, c.tau)), outL: 0.15 } }),
          stand("lady", LADY, -3.35, -3.3, -0.85, c.t, { s: K.adult, gy: SW, lift, emo: c.tau > 0.25 ? "joy" : "happy", seed: 7, o: { armR: 0.4 + 1.6 * ss(0.4, 1.0, c.tau), outR: 0.3, headPitch: -0.1 } }),
        ],
        fx: [heart(c.tau, 0.2, [-3.35, 1.95 + lift, -3.3])],
      };
    },
    lens: (c, s) => ({ fit: [0, 4, 44], pts: [...body(by(s, "paper")), ...body(by(s, "lady")), [-3.35, 2.85, -3.3]], o: { pad: 0.82, face: 0.42, follow: false, push: 0.07 } }),
  },
  S03: {
    stage: (c) => {
      const dog: V3 = [6.2, 0.15 + 0.55 * ss(0.25, 1.2, c.tau) + 0.04 * Math.sin(c.t * 2.4), -6.3];
      return {
        place: "street", subj: ["owner"],
        actors: [stand("owner", OWNER, 7.3, -7.0, yawTo([7.3, -7.0], [6.2, -6.3]) + 0.35, c.t, { s: K.adult, emo: "love", seed: 12, o: { armR: 0.9 + 0.25 * Math.sin(c.tau * 6), outR: 0.05, headPitch: 0.25 - 0.35 * ss(0.3, 1.2, c.tau) } })],
        props: <Dog p={[dog[0], dog[1] - 0.15, dog[2]]} yaw={0.9} t={c.t} float={1} />,
        solids: [dogSolid([dog[0], dog[1] - 0.15, dog[2] - 0.1])],
        fx: [heart(c.tau, 0.12, [6.2, dog[1] + 0.7, -6.2]), heart(c.tau, 0.55, [6.0, dog[1] + 0.8, -6.1], 0.8)],
      };
    },
    lens: (c, s) => ({ fit: [-22, 5, 44], pts: [...upper(by(s, "owner")), ...around([6.2, 0.75, -6.3], 0.45)], o: { pad: 0.8, face: 0.45, follow: false } }),
  },
  S04: {
    stage: (c) => {
      const d = DOG_AT(c.t, 0.35);
      return {
        place: "street", subj: [], actors: [],
        props: <><Dog p={d} yaw={0.15} t={c.t} float={1} /><Rod a={[DOGHOUSE[0] + 0.25, DOGHOUSE[1] + 0.2, DOGHOUSE[2] + 0.42]} b={[d[0] + 0.02, d[1] + 0.47, d[2] + 0.25]} r={0.01} c="#e8402a" /></>,
        solids: [dogSolid(d)],
        fx: [heart(c.tau, 0.2, [d[0], d[1] + 0.95, d[2] + 0.2], 0.9)],
      };
    },
    lens: (c) => ({ fit: [-14, 9, 42], pts: [[8.2, 0, -9.0], [10.6, 0, -9.0], [8.2, 3.6, -9.6], [10.6, 3.6, -9.6], ...around(DOG_AT(c.t, 0.35), 0.5)], o: { pad: 0.8, face: 0.5, follow: false, push: 0.08 } }),
  },
  // ---------------------------------------------------------------- school
  S05: {
    stage: (c) => ({
      place: "hall", subj: ["plum"],
      actors: [
        stand("plum", PLUM, 0.15, -5.4, 0.05, c.t, { lift: 1.05, emo: "joy", seed: 21, o: { armL: 2.6 + 0.2 * Math.sin(c.t * 6), outL: 0.5 } }),
        stand("k1", KIDS[0], -0.95, -4.1, 0.55, c.t, { emo: "love", seed: 22, sink: SINK, o: { headPitch: -0.45, armR: 0.3 } }),
        stand("k2", KIDS[2], 1.05, -4.3, -0.5, c.t, { emo: "joy", seed: 23, sink: SINK, o: { headPitch: -0.45, armL: 2.2 + 0.25 * Math.sin(c.t * 9), outL: 0.2 } }),
      ],
      fx: [heart(c.tau, 0.15, [0.15, 2.75, -5.2]), heart(c.tau, 0.6, [0.45, 2.9, -5.2], 0.8)],
    }),
    lens: (c, s) => ({ fit: [0, 6, 50], pts: [...body(by(s, "plum")), ...upper(by(s, "k1")), ...upper(by(s, "k2"))], o: { pad: 0.82, face: 0.45, follow: false } }),
  },
  S06: {
    stage: (c) => {
      const p = stand("plum", PLUM, 0.15, -6.0, -0.3, c.t, { lift: 1.1, emo: "sly", seed: 21, o: { armL: 0.5, outL: 0.75, armR: 0.3, outR: 0.3 } });
      const hand = heldWorld(p.pose, "L", p.s, [0, 0.02, 0]);
      return { place: "hall", subj: ["plum"], actors: [p], props: <Rod a={lockerHandleR(-6.9)} b={hand} r={0.018} c="#f4e8d0" /> };
    },
    lens: (c, s) => ({ fit: [-24, 2, 46], pts: [...body(by(s, "plum")), lockerHandleR(-6.9)], o: { pad: 0.8, face: 0.42, follow: false, push: 0.08 } }),
  },
  S07: {
    stage: (c) => ({
      place: "hall", subj: ["june"],
      actors: [
        june(c, -0.5, -3.2, 0.2, { emo: c.tau > 0.84 ? "sad" : "happy", sink: SINK, o: { headYaw: -0.08, headPitch: 0.04 } }),
        stand("plum", PLUM, 0.7, -8.0, -0.2, c.t, { lift: 1.0, emo: "joy", seed: 21 }),
      ],
    }),
    lens: (c, s) => ({ fit: [8, 2, 34], pts: head(by(s, "june")), o: { pad: 0.6, face: 0.44, push: 0.1 } }),
    dof: 2.4,
  },
  S08: {
    stage: (c) => {
      const sh = ss(0.55, 0.95, c.tau) * (1 - ss(1.3, 1.65, c.tau));
      return {
        place: "hall", subj: ["june"],
        actors: [
          june(c, -0.4, -3.4, 0.15, { emo: "happy", sink: SINK, o: { outL: 0.05 + 0.55 * sh, outR: 0.05 + 0.55 * sh, armL: 0.3 * sh, armR: 0.3 * sh, headPitch: -0.15 } }),
          stand("k3", KIDS[1], 0.9, -6.4, -0.3, c.t, { lift: 1.25, emo: "joy", seed: 31 }),
          stand("k4", KIDS[3], -1.0, -7.6, 0.3, c.t, { lift: 1.55, emo: "happy", seed: 32 }),
        ],
      };
    },
    lens: (c, s) => ({ fit: [4, -8, 54], pts: [...body(by(s, "june")), ...head(by(s, "k3")), ...head(by(s, "k4"))], o: { pad: 0.8, face: 0.45, follow: false } }),
  },
  // ---------------------------------------------------------------- June and Ollie (street)
  S09: {
    stage: (c) => {
      const jx = -2.0 + 0.85 * c.tau;
      const jp = walk(jx, -2.78, Math.PI / 2, c.t, 0, 0, K.kid, {}, -SW + 0.008);
      const op = walk(jx, -4.02, Math.PI / 2, c.t + 0.27, 0, 0, K.kid, {}, -SW + 0.008);
      const turn = ss(1.05, 1.35, c.tau);
      return {
        place: "street", subj: ["june", "ollie"],
        actors: [
          { key: "june", look: JUNE, pose: alivePose({ ...jp, headYaw: 0.25 }, c.t, 3, 0.5), emo: "happy", s: K.kid, seed: 3, gy: SW, lift: 0 },
          { key: "ollie", look: OLLIE, pose: alivePose({ ...op, headYaw: 0.55 * turn }, c.t, 5, 0.5), emo: turn > 0.3 ? "joy" : "happy", s: K.kid, seed: 5, gy: SW, lift: 0 },
        ],
      };
    },
    lens: (c, s) => ({ fit: [62, 5, 46], pts: [...body(by(s, "june")), ...body(by(s, "ollie"))], o: { pad: 0.82, face: 0.42, push: 0.08 } }),
  },
  S10: {
    stage: (c) => {
      const up = ss(0.05, 0.45, c.tau) * (1 - ss(1.45, 1.8, c.tau));
      const lift = 0.05 * ss(0.95, 1.5, c.tau);
      return {
        place: "street", subj: ["ollie", "june"],
        actors: [
          june(c, -0.5, -3.3, 0.95, { gy: SW, lift, emo: c.tau > 0.6 ? "love" : "happy" }),
          ollie(c, 0.5, -3.3, -0.95, { gy: SW, emo: "joy", o: { armR: 0.06 + 1.45 * up, outR: 0.1 } }),
        ],
        fx: [{ kind: "heart", p: [lerp(0.35, -0.45, ss(0.55, 1.0, c.tau)), 1.35 + 0.2 * Math.sin(Math.PI * ss(0.55, 1.0, c.tau)), -3.15], u: (c.tau - 0.5) / 0.9 }],
      };
    },
    lens: (c, s) => ({ fit: [0, 4, 44], pts: [...upper(by(s, "june")), ...upper(by(s, "ollie"))], o: { pad: 0.8, face: 0.44, push: 0.08 } }),
  },
  S11: {
    stage: (c) => ({
      place: "street", subj: [],
      shoes: ["june", "ollie"],
      actors: [june(c, -0.5, -3.3, 0.95, { gy: SW, lift: 0.05, emo: "love" }), ollie(c, 0.5, -3.3, -0.95, { gy: SW, emo: "joy" })],
    }),
    // the vertical frame is narrow: from a 3/4 side angle the two pairs of shoes line up in depth instead of 1 m apart
    lens: (c, s) => ({ fit: [58, 3, 34], pts: [...feet(by(s, "june")), ...feet(by(s, "ollie"))], o: { pad: 0.86, face: 0.68, follow: false, push: 0.1 } }),
    dof: 2.6,
  },
  S12: {
    stage: (c) => ({
      place: "street", subj: ["june"],
      actors: [june(c, -0.5, -3.3, 0.55, { gy: SW, lift: 0.05, emo: "love", o: { headPitch: -0.15, headYaw: -0.1 } })],
    }),
    lens: (c, s) => ({ fit: [22, 4, 32], pts: head(by(s, "june")), o: { pad: 0.6, face: 0.44, push: 0.1 } }),
    dof: 2.4,
  },
  // ---------------------------------------------------------------- nobody compliments Ollie (school)
  S13: {
    stage: (c) => ({
      place: "hall", subj: ["ollie"],
      actors: [
        ollie(c, -1.15, -5.0, 0.45, { sink: SINK, emo: "sad", o: { headPitch: -0.3, headYaw: 0.3 } }),
        stand("k5", KIDS[0], 1.0, -7.4 + 0.7 * c.tau, -0.4, c.t, { lift: 1.2, emo: "joy", seed: 41, o: { headYaw: 0.5 } }),
        stand("k6", KIDS[2], 0.1, -6.2 + 0.7 * c.tau, -0.9, c.t, { lift: 1.6, emo: "happy", seed: 42, o: { headYaw: -0.3 } }),
      ],
    }),
    lens: (c, s) => ({ fit: [8, 6, 56], pts: [...body(by(s, "ollie")), ...head(by(s, "k5")), ...head(by(s, "k6"))], o: { pad: 0.82, face: 0.42, follow: false } }),
  },
  S14: {
    stage: (c) => ({
      place: "hall", subj: ["ollie"],
      actors: [
        ollie(c, -1.15, -5.0, 0.45, { sink: SINK, emo: "sad", o: { headPitch: -0.32 + 0.08 * ss(0.5, 1.0, c.tau), headYaw: 0.12 } }),
        stand("k5", KIDS[0], 0.75, -6.5 + 0.7 * c.tau, -0.4, c.t, { lift: 1.3, emo: "joy", seed: 41 }),
      ],
    }),
    lens: (c, s) => ({ fit: [14, -6, 32], pts: head(by(s, "ollie")), o: { pad: 0.6, face: 0.44, push: 0.1 } }),
    dof: 2.4,
  },
  S15: {
    stage: (c) => ({
      place: "hall", subj: ["ollie"],
      actors: [
        ollie(c, -1.0, -5.0, 0.3, { sink: SINK, emo: "sad", o: { headPitch: 0.25 } }),
        stand("k6", KIDS[2], 0.8, -7.2, -0.3, c.t, { lift: 1.0, emo: "happy", seed: 42 }),
      ],
    }),
    lens: (c, s) => ({ fit: [18, -28, 56], pts: [...feet(by(s, "ollie")), ...head(by(s, "ollie"))], o: { pad: 0.8, face: 0.5, push: 0.08 } }),
  },
  // ---------------------------------------------------------------- the birthday (park)
  S16: {
    stage: (c) => ({
      place: "park", subj: ["ollie", "june"],
      actors: [ollie(c, OX, OZ, OLLIE_YAW, { emo: "joy" }), june(c, JX, JZ, JUNE_YAW, { emo: "happy", o: { ...SCROLL_ARM } })],
      props: null,
    }),
    lens: (c, s) => ({ fit: [24, 12, 50], pts: [...body(by(s, "ollie")), ...body(by(s, "june")), [-2.5, 2.4, 2.0], [-2.4, 0, 3.4]], o: { pad: 0.85, face: 0.45, follow: false } }),
  },
  S17: {
    stage: (c) => {
      const j = june(c, JX, JZ, JUNE_YAW, { emo: c.tau > 0.6 ? "sly" : "happy", o: { ...SCROLL_ARM, headPitch: 0.1 } });
      return { place: "park", subj: ["june"], actors: [j, ollie(c, OX, OZ, OLLIE_YAW, { emo: "curious" })], props: scrollProp(j, ss(0.15, 0.55, c.tau), 0.65 * ss(0.55, 1.3, c.tau)) };
    },
    lens: (c, s) => ({ fit: [55, 6, 44], pts: [...body(by(s, "june")), [JX + 0.9, 0, JZ]], o: { pad: 0.82, face: 0.42, follow: false, push: 0.07 } }),
  },
  S18: {
    stage: (c) => {
      const lift = 0.12 * ss(0.2, 1.3, c.tau);
      const j = june(c, JX, JZ, JUNE_YAW, { emo: "happy", o: { ...SCROLL_ARM, headPitch: 0.15 } });
      return {
        place: "park", subj: ["ollie"], actors: [j, ollie(c, OX, OZ, OLLIE_YAW, { lift, emo: "joy" })],
        props: scrollProp(j, 1, 0.65),
        fx: [heart(c.tau, 0.1, [OX, 1.65 + lift, OZ + 0.1]), heart(c.tau, 0.72, [OX + 0.2, 1.7 + lift, OZ + 0.1], 0.9)],
      };
    },
    lens: (c, s) => ({ fit: [12, 5, 46], pts: [...upper(by(s, "june")), ...body(by(s, "ollie"))], o: { pad: 0.82, face: 0.44, push: 0.07 } }),
  },
  S19: {
    stage: (c) => {
      const lift = 0.12 + 0.35 * ss(0.1, 1.2, c.tau);
      return {
        place: "park", subj: ["ollie"], actors: [ollie(c, OX, OZ, OLLIE_YAW, { lift, emo: "joy", o: { headPitch: -0.12, outL: 0.5, outR: 0.5 } })],
        fx: [heart(c.tau, 0.05, [OX - 0.3, 1.7 + lift, OZ + 0.2]), heart(c.tau, 0.45, [OX + 0.35, 1.8 + lift, OZ + 0.2], 0.85)],
      };
    },
    lens: (c, s) => ({ fit: [-18, 2, 36], pts: upper(by(s, "ollie")), o: { pad: 0.66, face: 0.44, push: 0.1 } }),
    dof: 2.2,
  },
  S20: {
    stage: (c) => {
      const lift = 0.5 + 3.2 * ss(0.0, 1.66, c.tau) ** 1.3;
      return {
        solids: birdSolids(c.t), place: "park", subj: ["ollie", "june"],
        actors: [
          ollie(c, OX, OZ, OLLIE_YAW, { lift, emo: "joy", o: { armR: 2.4, outR: 0.6, armL: 0.3 + 0.3 * Math.sin(c.t * 5), outL: 0.35 } }),
          june(c, JX, JZ, 1.05, { emo: "joy", o: { headPitch: -0.55 - 0.2 * ss(0, 1.6, c.tau), armR: 0.2, outL: 0.25 } }),
        ],
      };
    },
    lens: (c, s) => ({ fit: [30, -22, 58], pts: [...head(by(s, "june")), ...body(by(s, "ollie"))], o: { pad: 0.8, face: 0.5, push: 0.06 } }),
  },
  S21: {
    stage: (c) => {
      const lift = 4.6 + 2.4 * c.u;
      return { solids: birdSolids(c.t), place: "park", subj: ["ollie"], actors: [ollie(c, OX, OZ, OLLIE_YAW + 0.3, { lift, emo: "joy", o: { armL: 2.5, outL: 0.5, armR: 2.5, outR: 0.5, headPitch: 0.25 } })] };
    },
    lens: (c, s) => ({ fit: [8, 14, 50], pts: body(by(s, "ollie")), o: { pad: 0.5, face: 0.34, follow: true, push: 0.05 } }),
  },
  S22: {
    stage: (c) => {
      // he stops just under the cloud base (head top < 15.4 m): nobody passes into anything, even a cloud
      const lift = 7.6 + 6.1 * ss(0, 1.64, c.tau);
      return { solids: birdSolids(c.t), place: "park", subj: ["ollie"], actors: [ollie(c, OX, OZ, OLLIE_YAW + 0.4, { lift, emo: "joy", o: { armL: 2.5, outL: 0.6, armR: 2.5, outR: 0.6, headPitch: 0.2 } })] };
    },
    lens: (c, s) => ({ fit: [8, 6, 52], pts: body(by(s, "ollie")), o: { pad: 0.55, face: 0.5, follow: true, push: 0.04 } }),
  },
  // ---------------------------------------------------------------- the twist
  S23: {
    stage: (c) => ({ place: "park", subj: ["june"], actors: [june(c, JX, JZ, 0.75, { emo: c.tau > 0.36 ? "shock" : "joy", o: { headPitch: -0.3 + 0.25 * ss(0.3, 0.5, c.tau), armR: 2.3 * ss(0.4, 0.75, c.tau), outR: 0.55 * ss(0.4, 0.75, c.tau) } })] }),
    lens: (c, s) => ({ fit: [45, -4, 34], pts: [...head(by(s, "june"))], o: { pad: 0.62, face: 0.44, push: 0.1 } }),
    dof: 2.2,
  },
  S24: {
    stage: (c) => ({
      place: "street", subj: ["ruby", "paperman"],
      actors: [
        stand("ruby", RUBY, -4.7, -3.2, -0.35, c.t, { gy: SW, emo: "sly", seed: 51, o: { armL: 2.6, outL: 0.25, headPitch: -0.35 } }),
        stand("paperman", PAPER, -6.1, -6.0, 0.55, c.t, { s: K.adult, lift: 1.6, emo: c.tau > 0.5 ? "shock" : "happy", seed: 52, o: { armL: 0.9, armR: 0.9 } }),
      ],
      fx: [{ kind: "puff", p: [-4.9, 1.55, -3.6], u: (c.tau - 0.2) / 0.7, s: 0.9 }],
    }),
    lens: (c, s) => ({ fit: [-12, 6, 48], pts: [...body(by(s, "ruby")), ...body(by(s, "paperman"))], o: { pad: 0.74, face: 0.44, follow: false } }),
  },
  S25: {
    stage: (c) => {
      const fall = ss(0.0, 0.32, c.tau) ** 2;
      const lift = 1.6 * (1 - Math.min(1, fall * 1.0));
      const land = c.tau - 0.32;
      return {
        place: "street", subj: ["paperman"],
        actors: [stand("paperman", PAPER, -6.1, -6.0, 0.45, c.t, { s: K.adult, lift, emo: land > 0 ? "sad" : "shock", seed: 52, o: { armL: 2.0 * (1 - ss(0.3, 0.7, c.tau)) + 0.2, armR: 2.0 * (1 - ss(0.3, 0.7, c.tau)) + 0.2, outL: 0.4, outR: 0.4, bob: land > 0 ? -0.05 * Math.sin(Math.min(1, land / 0.25) * Math.PI) : 0 } })],
        fx: [{ kind: "dust", p: [-6.1, 0.0, -6.0], u: land / 0.6, s: 1.2 }],
      };
    },
    lens: (c, s) => ({ fit: [10, 4, 44], pts: [...box([-6.55, 0, -6.4], [-5.65, 3.4, -5.6])], o: { pad: 0.82, face: 0.42, follow: false } }),
  },
  S26: {
    stage: (c) => ({ place: "park", subj: ["june"], actors: [june(c, JX, JZ, 0.75, { emo: "sly", o: { headPitch: -0.55, armL: 0.25, armR: 0.25 } })] }),
    lens: (c, s) => ({ fit: [40, -30, 44], pts: [...upper(by(s, "june"))], o: { pad: 0.72, face: 0.4, push: 0.08 } }),
  },
  S27: {
    stage: (c) => {
      const w = ss(0.0, 0.6, c.tau);
      return { place: "park", subj: ["june"], actors: [june(c, JX, JZ, 0.75, { emo: "sly", o: { pitch: -0.12 * w, legL: -0.12 * w, legR: -0.12 * w, headPitch: -0.45 - 0.15 * w, armL: 0.25 + 2.35 * ss(0.2, 0.85, c.tau), outL: 0.35, armR: 0.2, outR: 0.2 + 0.3 * w } })] };
    },
    lens: (c, s) => ({ fit: [40, -12, 36], pts: [...upper(by(s, "june"))], o: { pad: 0.66, face: 0.42, push: 0.1 } }),
  },
  S28: {
    stage: (c) => ({ solids: birdSolids(c.t), place: "park", subj: ["ollie"], actors: [ollie(c, OX, OZ, 0.3, { lift: 13.4, emo: "curious", o: { headPitch: 0.4, armL: 0.4, armR: 0.4 } })] }),
    lens: (c, s) => ({ fit: [10, -20, 54], pts: [...body(by(s, "ollie")), [OX, 15.8, OZ]], o: { pad: 0.6, face: 0.55, push: 0.06 } }),
  },
  S29: {
    stage: (c) => ({
      place: "park", subj: ["june"],
      actors: [june(c, JX, JZ, 0.75, { emo: "sly", o: { pitch: 0.08 * ss(0, 0.2, c.tau), legL: 0.08 * ss(0, 0.2, c.tau), legR: 0.08 * ss(0, 0.2, c.tau), headPitch: -0.55, armL: 2.6, outL: 0.35, armR: 0.2, outR: 0.5 + 0.2 * ss(0, 0.2, c.tau) } })],
      fx: [{ kind: "puff", p: [JX + 0.2, 1.75, JZ + 0.35], u: (c.tau - 0.15) / 0.95, s: 1.1 }],
    }),
    lens: (c, s) => ({ fit: [55, -24, 40], pts: [...head(by(s, "june")), [JX + 0.3, 2.6, JZ + 0.35]], o: { pad: 0.7, face: 0.5, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- he comes down
  S30: {
    stage: (c) => {
      const lift = lerp(6.5, 2.2, ss(0, 0.94, c.tau));
      return { solids: birdSolids(c.t), place: "park", subj: ["ollie"], actors: [ollie(c, OX - 0.4, OZ, -0.2, { lift, emo: "sly", o: { armL: 0.5, armR: 0.5, outL: 0.5, outR: 0.5, headPitch: 0.3 } })] };
    },
    lens: (c, s) => ({ fit: [6, -8, 48], pts: body(by(s, "ollie")), o: { pad: 0.62, face: 0.45, follow: true, push: 0.04 } }),
  },
  S31: {
    stage: (c) => {
      const lift = 1.0 * (1 - ss(0, 0.55, c.tau));
      const land = c.tau - 0.55;
      return {
        place: "park", subj: ["june", "ollie"],
        actors: [
          june(c, JX, JZ, 0.55, { emo: "joy", o: { headPitch: -0.2 * (1 - ss(0.3, 0.8, c.tau)) } }),
          ollie(c, JX + 1.15, JZ - 0.25, -0.45, { lift, emo: "sly", o: { bob: land > 0 ? -0.04 * Math.sin(Math.min(1, land / 0.25) * Math.PI) : 0 } }),
        ],
        fx: [{ kind: "dust", p: [JX + 1.15, 0.0, JZ - 0.25], u: land / 0.6 }],
      };
    },
    lens: (c, s) => ({ fit: [12, 5, 44], pts: [...body(by(s, "june")), ...body(by(s, "ollie")), [JX + 1.15, 2.4, JZ - 0.25]], o: { pad: 0.82, face: 0.44, follow: false, push: 0.07 } }),
  },
  S32: {
    stage: (c) => ({ place: "park", subj: ["ollie"], actors: [ollie(c, JX + 1.15, JZ - 0.25, -0.45, { emo: "sly", o: { headYaw: -0.15, headPitch: 0.05 } })] }),
    lens: (c, s) => ({ fit: [-30, 2, 32], pts: head(by(s, "ollie")), o: { pad: 0.6, face: 0.44, push: 0.1 } }),
    dof: 2.2,
  },
  S33: {
    stage: (c) => ({ place: "park", subj: ["june"], actors: [june(c, JX, JZ, 0.55, { emo: "sly", o: { headYaw: 0.1 } })] }),
    lens: (c, s) => ({ fit: [58, 2, 32], pts: head(by(s, "june")), o: { pad: 0.6, face: 0.44, push: 0.1 } }),
    dof: 2.2,
  },
  S34: {
    stage: (c) => {
      const lift = 0.05 * ss(0.15, 0.6, c.tau);
      return { place: "park", subj: [], shoes: ["june", "ollie"], actors: [june(c, JX, JZ, 0.55, { lift, emo: "joy" }), ollie(c, JX + 1.15, JZ - 0.25, -0.45, { lift, emo: "joy" })] };
    },
    lens: (c, s) => ({ fit: [50, 3, 34], pts: [...feet(by(s, "june")), ...feet(by(s, "ollie"))], o: { pad: 0.86, face: 0.68, follow: false, push: 0.1 } }),
    dof: 2.6,
  },
  S35: {
    stage: (c) => ({
      place: "park", subj: ["june", "ollie"],
      actors: [june(c, JX, JZ, 0.3, { lift: 0.05, emo: "joy" }), ollie(c, JX + 1.15, JZ - 0.25, -0.25, { lift: 0.05, emo: "joy" })],
      fx: [heart(c.tau, 0.1, [JX + 0.55, 1.75, JZ]), heart(c.tau, 0.55, [JX + 0.1, 1.85, JZ + 0.1], 0.8)],
    }),
    lens: (c, s) => ({ fit: [8, 4, 44], pts: [...body(by(s, "june")), ...body(by(s, "ollie"))], o: { pad: 0.8, face: 0.44, push: 0.08 } }),
  },
};
export const SPEC_IDS = Object.keys(SPECS);

// ------------------------------------------------------------------ the composition
export const shotIndexAt = (n: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (n >= Math.round(SHOTS[k].t * FPS)) i = k;
  return i;
};
const CHUNKS = makeChunks(WORDS as unknown as [string, number, number][], DURATION / FPS);
const CAP_UNTIL = (WORDS[WORDS.length - 1] as unknown as [string, number, number])[2] + 0.6;
const fitMemo = new Map<string, ReturnType<typeof Fit>>();
const ctxOf = (i: number, t: number): Ctx => {
  const shot = SHOTS[i];
  const d = shot.end - shot.t;
  return { t, tau: t - shot.t, d, u: Math.min(1, Math.max(0, (t - shot.t) / d)) };
};
export const CLOSE = new Set(["S07", "S12", "S14", "S15", "S19", "S23", "S26", "S27", "S29", "S32", "S33"]);
export const stageAt = (i: number, t: number): Stage => ({ ...SPECS[SHOTS[i].id].stage(ctxOf(i, t)), closeUp: CLOSE.has(SHOTS[i].id) });
export const camFor = (i: number, t: number): Cam => {
  const shot = SHOTS[i];
  const spec = SPECS[shot.id];
  const c = ctxOf(i, t);
  const Ls = spec.lens(c, spec.stage(c));
  if ("fit" in Ls) {
    let f = fitMemo.get(shot.id);
    if (!f) {
      f = Fit(Ls.fit[0], Ls.fit[1], Ls.fit[2], (tt) => { const cc = ctxOf(i, tt); const l = spec.lens(cc, spec.stage(cc)); return "fit" in l ? l.pts : []; }, Ls.o);
      fitMemo.set(shot.id, f);
    }
    const cf = f(t, c.tau, shot.t, shot.end);
    return cf.pos[1] < 0.14 ? { ...cf, pos: [cf.pos[0], 0.14, cf.pos[2]] } : cf;
  }
  const k = 1 - (Ls.push ?? 0.06) * c.tau;
  const p = Ls.pos, s = Ls.look;
  return aim([s[0] + (p[0] - s[0]) * k, s[1] + (p[1] - s[1]) * k, s[2] + (p[2] - s[2]) * k], s, Ls.fov, Ls.face ?? 0.46);
};

export const Film: React.FC<{ sub?: boolean; captions?: boolean }> = ({ sub = false, captions = true }) => {
  const ready = useFonts();
  const g = useCurrentFrame();
  const n0 = sub ? Math.floor(g / SUB) : g;
  const i = shotIndexAt(n0);
  const shot = SHOTS[i];
  const spec = SPECS[shot.id];
  const { fp } = sub ? subFrame(g, SUB, 0.35) : { fp: g };
  const t = fp / FPS;
  const tau = t - shot.t;
  const stg = stageAt(i, t);
  const c0 = camFor(i, t);
  const roll = (i % 2 ? 1 : -1) * (0.6 + 0.9 * Math.min(1, tau / Math.max(0.5, shot.end - shot.t)));
  const cam: Cam = { ...c0, roll };
  const mood = moodOf(shot.mood, shot.id, camFor(i, shot.t));
  const tc = n0 / FPS;
  const world = (
    <>
      {stg.props}
      {(stg.fx ?? []).map((f, k) => <FxNode key={k} fx={f} cam={cam.pos as V3} t={t} />)}
      {stg.actors.map((a) => (
        <React.Fragment key={a.key}>
          <Blocky pose={a.pose} look={a.look} emotion={a.emo} blink={autoBlink(t, a.seed)} scale={a.s} />
          {/* a soft shadow under everyone who floats, so the gap reads */}
          {a.lift > 0.02 ? <Blob p={[a.pose.x, a.gy + 0.004, a.pose.z]} sx={0.75 * a.s / (1 + a.lift * 0.6)} sz={0.6 * a.s / (1 + a.lift * 0.6)} op={0.55 / (1 + a.lift)} /> : null}
        </React.Fragment>
      ))}
    </>
  );
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View mood={mood} cam={cam} t={t} blur={spec.dof ?? 1.2}>
        {stg.place === "street" ? <Street t={t}>{world}</Street> : stg.place === "hall" ? <School t={t}>{world}</School> : <PartyPark t={t}>{world}</PartyPark>}
      </View>
      {captions && ready ? <PopCaptions chunks={CHUNKS} t={tc} until={CAP_UNTIL} /> : null}
    </AbsoluteFill>
  );
};
