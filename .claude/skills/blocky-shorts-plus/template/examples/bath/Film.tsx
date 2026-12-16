// "The Bath": a cat watches the dog's bath from the sink, gloats, leans in, falls in. 46 shots, hard cuts on the
// words (plan.gen.ts, locked to the voice), a push-in inside every shot. Each shot stages its actors (Mother, the
// cat, the dog) as pure functions of the time inside the shot (tau) and frames them with a lens (placed, or Fit).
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
import { L, SPEC, U, ss } from "../blocky/motion";
import { autoBlink, alivePose } from "../library/acting";
import { facePoint, heldWorld } from "../library/characters";
import { Fit } from "../library/fit";
import type { FitOpts } from "../library/fit";
import { DURATION, SHOTS, WORDS } from "../plan.gen";
import { ADULT, MOTHER } from "./cast";
import { moodOf } from "./moods";
import { Cat, catPoints } from "./kitty";
import type { CatFace, CatPose } from "./kitty";
import { Dog } from "./dog";
import type { DogLook } from "./dog";
import { Ball, BATH, Bathroom, BED, Bedroom, Bx, Home, Towel } from "./sets";

export const FILM_FRAMES = DURATION;
const FPS = 30;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const yawTo = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

// ------------------------------------------------------------------ actors
export type Person = { key: string; look: Look; pose: Pose; emo: Emotion; s: number; seed: number; blink?: boolean };
export type CatA = { c: CatPose; face: CatFace; wet?: boolean; soap?: number };
export type DogA = { p: V3; yaw: number; look?: DogLook; roll?: number };
const STAND_Y = (L - 0.004) * ADULT;
const LEG_T = (SPEC.shoe.d * U * ADULT) / 2;
const FLOOR_SIT_Y = LEG_T + 0.008;
const P0: Pose = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, legL: 0, legR: 0, armL: 0.06, armR: 0.06, outL: 0.05, outR: 0.05, headPitch: 0, headYaw: 0 };
const mother = (t: number, p: Partial<Pose>, emo: Emotion = "happy"): Person => {
  const lean = p.pitch ?? 0;
  const pose: Pose = { ...P0, y: STAND_Y, legL: lean, legR: lean, ...p };
  return { key: "mother", look: MOTHER, pose: alivePose(pose, t, 2, 0.7), emo, s: ADULT, seed: 2 };
};
const floorSit = (t: number, p: Partial<Pose>, emo: Emotion): Person => mother(t, { y: FLOOR_SIT_Y, ...p, legL: Math.PI / 2, legR: Math.PI / 2 }, emo);
const lookAt = (p: { x: number; z: number; yaw: number }, eye: V3, to: V3): Partial<Pose> => {
  const hy = clamp(wrap(yawTo([p.x, p.z], [to[0], to[2]]) - p.yaw), -1.1, 1.1);
  const d = Math.hypot(to[0] - eye[0], to[2] - eye[2]);
  return { headYaw: hy, headPitch: clamp(-Math.atan2(to[1] - eye[1], d), -0.75, 0.75) };
};

// ------------------------------------------------------------------ marks
const TUB = BATH.tub;
const TUB_IN = TUB.wall; // the tub floor
const SEAT_X = BATH.seat[0] + 0.1, SEAT_Z = BATH.seat[2]; // the cat on the counter corner
const COUNTER = BATH.vanity.s[1];
/** the cat on the counter corner, facing the tub (-x) */
const onSink = (o: Partial<CatPose> = {}): CatPose => ({ x: SEAT_X, z: SEAT_Z, yaw: -Math.PI / 2, gy: COUNTER, sit: 1, tailUp: 0.25, tailSwish: 0.35, ...o });
/** the dog standing in the tub */
const DOG_TUB: V3 = [TUB.p[0] + 0.15, TUB_IN, TUB.p[2] + 0.02];
const DOG_TUB_YAW = 0.9; // facing the cat (+x) and the room (+z)
/** Mother leaning over the tub from the front */
const MLEAN = { x: TUB.p[0] - 0.45, z: TUB.p[2] + TUB.d / 2 + 0.4, yaw: Math.PI };
/** the lens for Mother's close-ups: above the tub's back corner, she turns her head to it */
const MCAM: V3 = [39.85, 1.55, -2.4];
const leaning = (t: number, o: Partial<Pose> = {}, emo: Emotion = "happy") => mother(t, { ...MLEAN, pitch: 0.42, armL: 1.25, armR: 1.25, outL: 0.1, outR: 0.1, headPitch: 0.35, ...o }, emo);
/** the cat in the tub (after the fall) */
const CAT_TUB = (o: Partial<CatPose> = {}): CatPose => ({ x: TUB.p[0] + 0.5, z: TUB.p[2] + 0.04, yaw: -0.35, gy: TUB_IN + 0.12, sit: 1, tailUp: 0.9, earL: 0.5, earR: 0.5, ...o });
const DOG_TUB2: V3 = [TUB.p[0] - 0.3, TUB_IN, TUB.p[2]];
// the bed
const TOP = BED.bed.top;
const CAT_BED = (o: Partial<CatPose> = {}): CatPose => ({ x: BED.bed.p[0] - 0.25, z: BED.bed.p[2] + 0.25, yaw: 0.15, gy: TOP, loaf: 1, earL: 0.5, earR: 0.5, ...o });
const DOG_BED: V3 = [BED.bed.p[0] + 0.32, TOP, BED.bed.p[2] + 0.15];
// the living room
const RUG: V3 = [2.4, 0, -0.55]; // in front of the coffee table

// ------------------------------------------------------------------ framing helpers
const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const around = (c: V3, r: number, ry = r): V3[] => box([c[0] - r, c[1] - ry, c[2] - r], [c[0] + r, c[1] + ry, c[2] + r]);
const headOf = (a: Person): V3[] => around(facePoint(a.pose, a.s), 0.19 * a.s, 0.21 * a.s);
const upperOf = (a: Person): V3[] => { const p = a.pose, f = facePoint(p, a.s); return [...around(f, 0.2 * a.s), ...around([p.x, p.y + 0.15, p.z], 0.3 * a.s)]; };
const catHead = (c: CatPose, r = 0.19): V3[] => around(catPoints(c).head, r);
const catAll = (c: CatPose): V3[] => { const k = catPoints(c); return [...around(k.head, 0.2), ...around(k.body, 0.26)]; };
const dogHead = (d: DogA): V3[] => around([d.p[0] + Math.sin(d.yaw) * 0.3, d.p[1] + 0.52 - 0.13 * (d.look?.lie ?? 0), d.p[2] + Math.cos(d.yaw) * 0.3], 0.17);
const dogAll = (d: DogA): V3[] => around([d.p[0] + Math.sin(d.yaw) * 0.12, d.p[1] + 0.35, d.p[2] + Math.cos(d.yaw) * 0.12], 0.34);

// ------------------------------------------------------------------ little effects
const Sparkle: React.FC<{ p: V3; u: number; s?: number; c?: string }> = ({ p, u, s = 1, c = "#fff4a0" }) => {
  if (u <= 0 || u >= 1) return null;
  const k = s * Math.sin(u * Math.PI);
  return (
    <group position={[p[0], p[1] + 0.12 * u, p[2]]} scale={[k, k, k]} rotation={[0, 0, u * 2]}>
      <Bx s={[0.02, 0.12, 0.02]} p={[0, 0, 0]} c={c} e={1.2} round={0.005} cast={false} />
      <Bx s={[0.12, 0.02, 0.02]} p={[0, 0, 0]} c={c} e={1.2} round={0.005} cast={false} />
    </group>
  );
};
type Fx = { p: V3; at: number; s?: number; c?: string };
/** water drops flying out from a point (the shake) */
const Spray: React.FC<{ p: V3; u: number; n?: number; r?: number }> = ({ p, u, n = 22, r = 1.6 }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + i * 0.37, up = 0.4 + ((i * 37) % 10) / 10;
      const d = r * u * (0.5 + ((i * 53) % 10) / 20);
      return <Ball key={i} r={0.028} p={[Math.cos(a) * d, 0.3 + up * d * 0.8 - 1.2 * u * u, Math.sin(a) * d * 0.8]} c="#8ad0ff" rough={0.1} seg={8} />;
    })}
  </group>
);

// ------------------------------------------------------------------ shots
type Ctx = { t: number; tau: number; d: number; u: number };
export type Place = "home" | "bath" | "bed";
export type Stage = {
  place: Place; people: Person[]; cat?: CatA; dog?: DogA; props?: React.ReactNode; fx?: Fx[];
  subj: string[];
  soft?: string[];
  closeUp?: boolean;
  set?: { waterOn?: boolean; water?: boolean; foam?: number; towel?: boolean; splash?: number };
};
type Lens = { pos: V3; look: V3; fov: number; face?: number; push?: number } | { fit: [number, number, number]; pts: V3[]; o?: FitOpts };
type Shot = { stage: (c: Ctx) => Stage; lens: (c: Ctx, s: Stage) => Lens; dof?: number };
const who = (s: Stage, k: string) => s.people.find((a) => a.key === k)!;
const dogTub = (look: DogLook = {}, o: Partial<DogA> = {}): DogA => ({ p: DOG_TUB, yaw: DOG_TUB_YAW, look: { sad: true, soap: 1, ...look }, ...o });

const SPECS: Record<string, Shot> = {
  // ---------------------------------------------------------------- the hook: front row seat
  S01: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], set: { waterOn: true, foam: 0.5 },
      cat: { c: onSink({ lookX: -0.7, lookY: -0.5, headPitch: 0.25, headYaw: 0.25, tailSwish: 0.6 }), face: "smug" },
    }),
    lens: (c, s) => ({ fit: [-35, 14, 34], pts: [...catAll(s.cat!.c), [TUB.p[0] + 0.4, BATH.water, TUB.p[2]]], o: { pad: 0.8, face: 0.42, push: 0.08 } }),
  },
  S02: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], set: { waterOn: true, foam: 0.5 }, closeUp: true,
      cat: { c: onSink({ headYaw: 0.6, headPitch: -0.1, tailSwish: 0.8 }), face: c.tau > 0.25 ? "content" : "smug" },
      fx: [{ p: [SEAT_X - 0.1, COUNTER + 0.55, SEAT_Z + 0.12], at: 0.4 }, { p: [SEAT_X + 0.12, COUNTER + 0.62, SEAT_Z + 0.05], at: 0.8, s: 0.7 }],
    }),
    lens: (c, s) => ({ fit: [-20, 6, 30], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.86, face: 0.5, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- the rug
  S03: {
    stage: (c) => ({
      place: "home", subj: ["dog"], people: [], closeUp: true,
      dog: { p: [RUG[0], 0, RUG[2] - 0.3], yaw: 0.15, look: { sad: true, wag: 0 } },
    }),
    lens: (c, s) => ({ fit: [10, 8, 32], pts: dogHead(s.dog!), o: { pad: 0.85, face: 0.5, push: 0.12 } }),
  },
  S04: {
    stage: (c) => ({
      place: "home", subj: ["dog"], people: [],
      dog: { p: [RUG[0], 0, RUG[2] - 0.3], yaw: 0.15, look: { sad: true, lie: ss(0, 0.35, c.tau), wag: 0 } },
    }),
    lens: (c, s) => ({ pos: [RUG[0] + 0.05, 2.6, RUG[2] + 0.2], look: [RUG[0], 0.1, RUG[2] - 0.32], fov: 40, face: 0.5, push: 0.06 }),
  },
  S05: {
    stage: (c) => ({
      place: "home", subj: ["dog"], people: [], closeUp: true,
      dog: { p: [RUG[0], 0, RUG[2] - 0.3], yaw: 0.15, look: { sad: true, lie: 1, wag: 0 } },
    }),
    lens: (c, s) => ({ fit: [12, 3, 30], pts: dogHead(s.dog!), o: { pad: 0.82, face: 0.5, push: 0.08 } }),
  },
  S06: {
    stage: (c) => {
      const w = ss(0, 0.8, c.tau);
      const m = { x: lerp(4.6, 3.45, w), z: lerp(0.9, -0.15, w), yaw: -2.3 };
      return {
        place: "home", subj: ["mother"],
        people: [mother(c.t, { ...m, legL: 0.4 * Math.sin(c.tau * 9) * (1 - w), legR: -0.4 * Math.sin(c.tau * 9) * (1 - w), ...lookAt(m, [m.x, 2.2, m.z], [RUG[0], 0.1, RUG[2] - 0.3]) }, c.tau > 0.5 ? "sly" : "curious")],
        dog: { p: [RUG[0], 0, RUG[2] - 0.3], yaw: 0.15, look: { sad: true, lie: 1, wag: 0 } },
      };
    },
    lens: () => ({ pos: [1.75, 0.95, -1.3], look: [3.2, 0.85, 0.05], fov: 52, face: 0.45, push: 0.05 }),
  },
  // ---------------------------------------------------------------- carried in
  S07: {
    stage: (c) => {
      const w = ss(0, 0.94, c.tau);
      const m = { x: lerp(41.6, 40.7, w), z: lerp(-0.2, -0.6, w), yaw: -1.8 };
      const P = mother(c.t, { ...m, armL: 0.25, outL: 0.35, legL: 0.45 * Math.sin(c.tau * 9), legR: -0.45 * Math.sin(c.tau * 9), headPitch: 0.1 }, "happy");
      const h = heldWorld(P.pose, "L", ADULT);
      return {
        place: "bath", subj: ["mother"], people: [P], set: { waterOn: true, foam: 0.5 },
        dog: { p: [h[0], h[1] - 0.36, h[2]], yaw: m.yaw + Math.PI / 2, look: { sad: true, wag: 0 } },
        cat: { c: onSink({ headYaw: -0.9, lookX: 1 }), face: "smug" },
      };
    },
    lens: (c, s) => ({ fit: [-20, 8, 44], pts: [...upperOf(who(s, "mother")), ...dogAll(s.dog!)], o: { pad: 0.8, face: 0.45, push: 0.06 } }),
  },
  S08: {
    stage: (c) => {
      const m = { x: 40.7, z: -0.6, yaw: -1.8 };
      const P = mother(c.t, { ...m, armL: 0.25, outL: 0.35, headPitch: 0.2 }, "happy");
      const h = heldWorld(P.pose, "L", ADULT);
      return {
        place: "bath", subj: ["dog"], people: [P], closeUp: true, set: { waterOn: true, foam: 0.5 },
        dog: { p: [h[0], h[1] - 0.36, h[2]], yaw: m.yaw + Math.PI / 2, look: { sad: true, wag: 0 } },
      };
    },
    lens: (c, s) => ({ fit: [-30, 4, 32], pts: dogHead(s.dog!), o: { pad: 0.84, face: 0.5, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- the front-row seat
  S09: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [leaning(c.t, {}, "happy")], set: { waterOn: true, foam: 0.6 },
      cat: { c: onSink({ sit: ss(0, 0.5, c.tau), headYaw: 0.4, lookX: -0.5 }), face: "smug" },
      dog: dogTub({ soap: 0 }),
    }),
    lens: () => ({ pos: [41.3, 1.75, 1.0], look: [39.95, 0.72, -2.05], fov: 50, face: 0.45, push: 0.05 }),
  },
  S10: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], closeUp: true, set: { waterOn: true, foam: 0.6 },
      cat: { c: onSink({ headYaw: 0.35, lookX: -0.8, lookY: -0.4, tailSwish: 0.5 }), face: "smug" },
    }),
    lens: (c, s) => ({ fit: [-30, 8, 30], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.86, face: 0.5, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- the bath
  S11: {
    stage: (c) => ({
      place: "bath", subj: ["dog"], people: [], set: { waterOn: true, foam: 0.5 },
      dog: dogTub({ soap: 0 }),
    }),
    lens: () => ({ pos: [38.95, 1.15, -1.25], look: [38.75, 0.55, -2.25], fov: 40, face: 0.5, push: 0.08 }),
  },
  S12: {
    stage: (c) => ({
      place: "bath", subj: ["dog"], people: [], closeUp: true, set: { waterOn: true, foam: 0.5 },
      dog: dogTub({ soap: 0, shake: 0.12 }),
    }),
    lens: (c, s) => ({ fit: [52, 10, 30], pts: dogHead(s.dog!), o: { pad: 0.84, face: 0.5, push: 0.1 } }),
  },
  S13: {
    stage: (c) => ({
      place: "bath", subj: ["dog"], people: [leaning(c.t, { armL: 1.35 + 0.1 * Math.sin(c.tau * 12), armR: 1.35 + 0.1 * Math.sin(c.tau * 12 + 2) }, "happy")], set: { foam: 0.7 },
      dog: dogTub({ soap: ss(0, 0.8, c.tau) }),
    }),
    lens: (c, s) => ({ fit: [40, 14, 36], pts: [...dogHead(s.dog!), ...headOf(who(s, "mother"))], o: { pad: 0.82, face: 0.45, push: 0.07 } }),
  },
  S14: {
    stage: (c) => ({
      place: "bath", subj: ["dog", "cat"], people: [], set: { foam: 0.7 },
      dog: dogTub({}, { yaw: 1.35 }), cat: { c: onSink({ headPitch: 0.3, lookY: -0.6 }), face: "bored" },
    }),
    lens: (c, s) => ({ fit: [-5, 20, 40], pts: [...dogHead(s.dog!), ...catHead(s.cat!.c)], o: { pad: 0.82, face: 0.45, push: 0.07 } }),
  },
  S15: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.7 },
      cat: { c: onSink({ headYaw: 0.45, lookX: -0.5, headPitch: 0.1 }), face: c.tau > 0.3 ? "squint" : "bored" },
    }),
    lens: (c, s) => ({ fit: [-25, 6, 30], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.86, face: 0.5, push: 0.1 } }),
  },
  S16: {
    stage: (c) => {
      const lick = Math.sin(c.tau * 10) > 0 ? "blink" : "content";
      return {
        place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.7 },
        cat: { c: onSink({ paw: 1, headPitch: 0.35 + 0.08 * Math.sin(c.tau * 10), headYaw: 0.2 }), face: lick },
      };
    },
    lens: (c, s) => ({ fit: [-40, 8, 32], pts: [...catHead(s.cat!.c, 0.2), catPoints(s.cat!.c).paw], o: { pad: 0.84, face: 0.5, push: 0.08 } }),
  },
  S17: {
    stage: (c) => ({
      place: "bath", subj: ["mother"], people: [leaning(c.t, { ...lookAt(MLEAN, [MLEAN.x, 1.6, MLEAN.z - 0.4], MCAM) }, "love")], set: { foam: 0.7 }, closeUp: true,
      dog: dogTub(),
      fx: [{ p: [MLEAN.x + 0.2, 1.75, MLEAN.z - 0.55], at: 0.1, c: "#ff6a9a" }, { p: [MLEAN.x - 0.25, 1.85, MLEAN.z - 0.45], at: 0.45, s: 0.8, c: "#ff6a9a" }],
    }),
    lens: (c, s) => { const f = facePoint(who(s, "mother").pose, ADULT); return { pos: MCAM, look: f, fov: 42, face: 0.5, push: 0.06 }; },
  },
  S18: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.7 },
      cat: { c: onSink({ headYaw: 0.75, lookX: -1 }), face: "side" },
    }),
    lens: (c, s) => ({ fit: [-10, 4, 30], pts: catHead(s.cat!.c, 0.19), o: { pad: 0.88, face: 0.5, push: 0.1 } }),
  },
  S19: {
    stage: (c) => ({
      place: "bath", subj: ["dog"], people: [], closeUp: true, set: { foam: 0.3 },
      dog: dogTub({ soap: 0, wet: true }),
    }),
    lens: (c, s) => ({ fit: [50, 6, 30], pts: dogHead(s.dog!), o: { pad: 0.8, face: 0.5, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- me? never wet
  S20: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.3 },
      cat: { c: onSink({ headYaw: 1.2, headPitch: -0.2 * ss(0, 0.4, c.tau), tailUp: 0.8 }), face: "smug" },
    }),
    lens: (c, s) => ({ fit: [15, -6, 30], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.86, face: 0.5, push: 0.1 } }),
  },
  S21: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.3 },
      cat: { c: onSink({ paw: 1, headYaw: 0.9, headPitch: 0.3 + 0.08 * Math.sin(c.tau * 11) }), face: "content" },
    }),
    lens: (c, s) => ({ fit: [-15, 6, 32], pts: [...catHead(s.cat!.c, 0.2), catPoints(s.cat!.c).paw], o: { pad: 0.84, face: 0.5, push: 0.08 } }),
  },
  S22: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.3 },
      cat: { c: onSink({ headYaw: 1.25 }), face: c.tau > 0.3 && c.tau < 0.7 ? "blink" : "bored" },
    }),
    lens: (c, s) => ({ fit: [30, 2, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.88, face: 0.5, push: 0.11 } }),
  },
  // ---------------------------------------------------------------- the shake
  S23: {
    stage: (c) => {
      const u = ss(0.1, 0.6, c.tau);
      return {
        place: "bath", subj: ["dog"], people: [leaning(c.t, { pitch: 0.42 - 0.3 * u, armL: 1.25 - 0.5 * u, armR: 1.25 - 0.5 * u }, u > 0.5 ? "shock" : "happy")], set: { foam: 0.3 },
        dog: dogTub({ soap: 0, wet: true, sad: false, shake: u }),
        cat: { c: onSink({ headYaw: 0.3 }), face: "bored" },
        props: <Spray p={[DOG_TUB[0], DOG_TUB[1] + 0.2, DOG_TUB[2]]} u={u} />,
      };
    },
    lens: () => ({ pos: [40.6, 1.7, 1.2], look: [39.6, 0.7, -2.05], fov: 50, face: 0.45, push: 0.05 }),
  },
  S24: {
    stage: (c) => ({
      place: "bath", subj: [], people: [], set: { foam: 0.3 },
      dog: dogTub({ soap: 0, wet: true, sad: false, shake: 1 }),
      props: <Spray p={[DOG_TUB[0], DOG_TUB[1] + 0.2, DOG_TUB[2]]} u={0.55 + 0.4 * ss(0, 1, c.tau)} n={30} r={2.2} />,
    }),
    lens: () => ({ pos: [40.1, 0.75, -0.2], look: [39.45, 1.05, -2.3], fov: 62, face: 0.5, push: 0.05 }),
  },
  S25: {
    stage: (c) => ({
      place: "bath", subj: ["mother"], people: [leaning(c.t, { pitch: 0.1, armL: 0.6, armR: 0.6, outL: 0.5, outR: 0.5, ...lookAt(MLEAN, [MLEAN.x, 1.7, MLEAN.z - 0.1], MCAM) }, "shock")], set: { foam: 0.3 }, closeUp: true,
      props: <Spray p={[MLEAN.x, 1.5, MLEAN.z - 0.3]} u={0.3 + 0.3 * c.u} n={14} r={0.9} />,
    }),
    lens: (c, s) => { const f = facePoint(who(s, "mother").pose, ADULT); return { pos: MCAM, look: f, fov: 44, face: 0.5, push: 0.06 }; },
  },
  S26: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.3 },
      cat: { c: onSink({ headYaw: 0.9, tailUp: 1 }), face: "content" },
      fx: [{ p: [SEAT_X - 0.2, COUNTER + 0.45, SEAT_Z + 0.15], at: 0.1 }, { p: [SEAT_X + 0.15, COUNTER + 0.6, SEAT_Z + 0.1], at: 0.35, s: 0.8 }, { p: [SEAT_X - 0.05, COUNTER + 0.2, SEAT_Z + 0.22], at: 0.6, s: 0.7 }],
    }),
    lens: (c, s) => ({ fit: [10, 6, 32], pts: catAll(s.cat!.c), o: { pad: 0.8, face: 0.5, push: 0.08 } }),
  },
  // ---------------------------------------------------------------- closer… slippery
  S27: {
    stage: (c) => {
      const u = ss(0, 2.0, c.tau);
      return {
        place: "bath", subj: ["cat"], people: [], set: { foam: 0.4 },
        dog: dogTub({ soap: 0, wet: true }),
        cat: { c: onSink({ x: SEAT_X - 0.06 * u, sit: 1 - 0.7 * u, pitch: 0.35 * u, headPitch: 0.25 * u, lookY: -0.7, lookX: 0 }), face: "smug" },
      };
    },
    lens: (c, s) => ({ pos: [39.15, 0.75, -0.55], look: [SEAT_X - 0.1, COUNTER + 0.22, SEAT_Z], fov: 34, face: 0.5, push: 0.07 }),
  },
  S28: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.4 },
      cat: { c: onSink({ x: SEAT_X - 0.06 - 0.06 * c.u, sit: 0.3, pitch: 0.35 + 0.2 * c.u, headPitch: 0.35, lookY: -0.8 }), face: "smug" },
    }),
    lens: (c, s) => ({ fit: [-80, -18, 30], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.86, face: 0.5, push: 0.14 } }),
  },
  S29: {
    stage: (c) => {
      const sl = ss(0.15, 0.85, c.tau);
      return {
        place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.4 },
        cat: { c: onSink({ x: SEAT_X - 0.12 - 0.12 * sl, sit: 0.3 * (1 - sl), pitch: 0.55 + 0.35 * sl, headPitch: 0.1, earL: -0.3, earR: -0.3, tailUp: 1 }), face: sl > 0.2 ? "wide" : "smug" },
      };
    },
    lens: (c, s) => ({ fit: [-60, 4, 34], pts: catAll(s.cat!.c), o: { pad: 0.82, face: 0.5, push: 0.06, follow: true } }),
  },
  S30: {
    stage: (c) => ({
      place: "bath", subj: [], people: [], set: { foam: 0.4, splash: ss(0.05, 0.9, c.tau) },
    }),
    lens: () => ({ pos: [41.0, 1.35, -0.6], look: [40.3, 0.9, -2.15], fov: 38, face: 0.5, push: 0.05 }),
  },
  // ---------------------------------------------------------------- two of us in the bath
  S31: {
    stage: (c) => ({
      place: "bath", subj: ["cat", "dog"], people: [], set: { foam: 0.7, splash: 0.4 + 0.3 * c.u },
      cat: { c: CAT_TUB(), face: "scream" }, dog: { p: DOG_TUB2, yaw: 0.9, look: { wet: true, wag: 0.9 } },
    }),
    lens: () => ({ pos: [40.35, 1.3, -0.55], look: [39.55, 0.5, -2.1], fov: 40, face: 0.45, push: 0.06 }),
  },
  S32: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.7 },
      cat: { c: CAT_TUB({ headPitch: -0.15 }), face: "scream", wet: true, soap: 1 }, dog: { p: DOG_TUB2, yaw: 0.9, look: { wet: true, wag: 0.9 } },
    }),
    lens: (c, s) => ({ fit: [-10, 8, 30], pts: catHead(s.cat!.c, 0.22), o: { pad: 0.86, face: 0.5, push: 0.1 } }),
  },
  S33: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.7 },
      cat: { c: CAT_TUB({ headPitch: -0.2, headRoll: 0.05 * Math.sin(c.tau * 30) }), face: "scream", wet: true, soap: 1 },
    }),
    lens: (c, s) => ({ fit: [-20, 0, 26], pts: catHead(s.cat!.c, 0.15), o: { pad: 0.94, face: 0.5, push: 0.12 } }),
  },
  S34: {
    stage: (c) => ({
      place: "bath", subj: ["dog"], people: [], closeUp: true, set: { foam: 0.7 },
      dog: { p: DOG_TUB2, yaw: 0.9, look: { wet: true, wag: 1 } },
    }),
    lens: (c, s) => ({ fit: [50, 6, 32], pts: dogHead(s.dog!), o: { pad: 0.82, face: 0.5, push: 0.1 } }),
  },
  S35: {
    stage: (c) => ({
      place: "bath", subj: ["dog", "cat"], people: [], set: { foam: 0.7 },
      dog: { p: [DOG_TUB2[0] + 0.15 * ss(0, 0.6, c.tau), DOG_TUB2[1], DOG_TUB2[2]], yaw: 1.4, look: { wet: true, wag: 1 } },
      cat: { c: CAT_TUB({ yaw: -0.9, headYaw: 0.5, lookX: -1 }), face: "annoyed", wet: true, soap: 0.8 },
    }),
    lens: (c, s) => ({ fit: [10, 12, 38], pts: [...dogHead(s.dog!), ...catHead(s.cat!.c)], o: { pad: 0.8, face: 0.45, push: 0.07 } }),
  },
  S36: {
    stage: (c) => ({
      place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.7 },
      cat: { c: CAT_TUB({ yaw: -0.2, earL: 0.9, earR: 0.9 }), face: "annoyed", wet: true, soap: 0.8 },
    }),
    lens: (c, s) => ({ fit: [-10, 4, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.9, face: 0.5, push: 0.12 } }),
  },
  // ---------------------------------------------------------------- the towel
  S37: {
    stage: (c) => {
      const drop = ss(0, 0.35, c.tau);
      const m = { x: 40.55, z: -0.9, yaw: -0.7 };
      const P = drop < 1 ? mother(c.t, { ...m, y: lerp(STAND_Y, FLOOR_SIT_Y, drop), legL: Math.PI / 2 * drop, legR: Math.PI / 2 * drop, armL: 0.5, armR: 0.5, outL: 0.3, outR: 0.3, headPitch: -0.25 }, "joy")
        : floorSit(c.t, { ...m, armL: 0.5 + 0.15 * Math.sin(c.tau * 14), armR: 0.5 + 0.15 * Math.sin(c.tau * 14 + 1), outL: 0.35, outR: 0.35, headPitch: -0.3 + 0.08 * Math.sin(c.tau * 14) }, "joy");
      return { place: "bath", subj: ["mother"], people: [P], set: { foam: 0.7 } };
    },
    lens: (c, s) => ({ pos: [39.75, 1.15, 0.6], look: [40.45, 0.6, -0.95], fov: 44, face: 0.45, push: 0.06 }),
  },
  S38: {
    stage: (c) => {
      const ck: CatPose = { x: BATH.mat[0] + 0.25, z: BATH.mat[1] + 0.05, yaw: -0.5, gy: 0.015, loaf: 1, earL: 0.5, earR: 0.5 };
      const b = catPoints(ck).body;
      const m = { x: BATH.mat[0] + 0.85, z: BATH.mat[1] - 0.45, yaw: -0.93 };
      return {
        place: "bath", subj: ["cat"], set: { foam: 0.7, towel: false },
        people: [floorSit(c.t, { ...m, armL: 0.75 + 0.08 * Math.sin(c.tau * 8), armR: 0.75 + 0.08 * Math.sin(c.tau * 8 + 2), outL: 0.2, outR: 0.2, headPitch: 0.35 }, "joy")],
        cat: { c: ck, face: "annoyed", wet: true },
        props: <Towel p={[b[0], b[1] + 0.02, b[2]]} s={[0.4, 0.28, 0.5]} r={[0, -0.5, 0]} />,
      };
    },
    lens: () => ({ pos: [38.45, 1.25, 0.7], look: [39.85, 0.35, -1.15], fov: 44, face: 0.45, push: 0.06 }),
  },
  S39: {
    stage: (c) => {
      const ck: CatPose = { x: BATH.mat[0] + 0.25, z: BATH.mat[1] + 0.05, yaw: 0.35, gy: 0.015, loaf: 1, earL: 0.5, earR: 0.5, headPitch: -0.1 };
      const b = catPoints(ck).body;
      return {
        place: "bath", subj: ["cat"], people: [], closeUp: true, set: { foam: 0.7, towel: false },
        cat: { c: ck, face: c.tau > 0.6 ? "squint" : "annoyed", wet: true },
        props: <Towel p={[b[0], b[1] + 0.02, b[2] - 0.03]} s={[0.4, 0.28, 0.5]} r={[0, 0.35, 0]} />,
      };
    },
    lens: (c, s) => ({ fit: [20, 14, 32], pts: catHead(s.cat!.c, 0.24), o: { pad: 0.84, face: 0.5, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- the bed: best day of his life
  S40: {
    stage: (c) => ({
      place: "bed", subj: ["cat"], people: [],
      cat: { c: CAT_BED({ lookX: 0 }), face: "annoyed", wet: true },
    }),
    lens: (c, s) => ({ fit: [-15, 22, 40], pts: catAll(s.cat!.c), o: { pad: 0.55, face: 0.5, push: 0.08 } }),
  },
  S41: {
    stage: (c) => ({
      place: "bed", subj: ["cat", "dog"], people: [],
      cat: { c: CAT_BED({ lookX: 0.8 }), face: "annoyed", wet: true },
      dog: { p: DOG_BED, yaw: -0.3, look: { fluffy: true, lie: 1, sleep: true, wag: 0.15 } },
    }),
    lens: (c, s) => ({ fit: [0, 16, 38], pts: [...catAll(s.cat!.c), ...dogAll(s.dog!)], o: { pad: 0.82, face: 0.45, push: 0.06 } }),
  },
  S42: {
    stage: (c) => ({
      place: "bed", subj: ["dog"], people: [], closeUp: true,
      dog: { p: DOG_BED, yaw: -0.3, look: { fluffy: true, lie: 1, sleep: true, wag: 0.15 } },
      fx: [0, 1, 2].map((i) => ({ p: [DOG_BED[0] - 0.1 + i * 0.12, TOP + 0.6 + 0.05 * i, DOG_BED[2] + 0.2] as V3, at: 0.2 + 0.45 * i, s: 0.6, c: i === 1 ? "#ff9ad0" : "#fff4a0" })),
    }),
    lens: (c, s) => ({ fit: [-20, 10, 32], pts: dogHead(s.dog!), o: { pad: 0.72, face: 0.5, push: 0.08 } }),
  },
  S43: {
    stage: (c) => ({
      place: "bed", subj: ["cat"], people: [], closeUp: true,
      cat: { c: CAT_BED({ headYaw: -0.5, lookX: 1 }), face: "side", wet: true },
      dog: { p: DOG_BED, yaw: -0.3, look: { fluffy: true, lie: 1, sleep: true, wag: 0.15 } },
    }),
    lens: (c, s) => ({ fit: [-35, 6, 32], pts: [...catHead(s.cat!.c, 0.2)], o: { pad: 0.84, face: 0.5, push: 0.08 } }),
  },
  S44: {
    stage: (c) => ({
      place: "bed", subj: ["cat"], people: [], closeUp: true,
      cat: { c: CAT_BED({ headYaw: -0.15 }), face: "bored", wet: true },
    }),
    lens: (c, s) => ({ fit: [0, 4, 30], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.86, face: 0.5, push: 0.08 } }),
  },
  S45: {
    stage: (c) => ({
      place: "bed", subj: ["cat"], people: [], closeUp: true,
      cat: { c: CAT_BED({ headYaw: -0.15, headRoll: 0.08 }), face: "squint", wet: true },
    }),
    lens: (c, s) => ({ fit: [8, 2, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.88, face: 0.5, push: 0.1 } }),
  },
  S46: {
    stage: (c) => ({
      place: "bed", subj: ["cat"], people: [], closeUp: true,
      cat: { c: CAT_BED({ headYaw: -0.15 }), face: "stare", wet: true },
    }),
    lens: (c, s) => ({ fit: [0, 2, 26], pts: catHead(s.cat!.c, 0.16), o: { pad: 0.92, face: 0.5, push: 0.12 } }),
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
export const stageAt = (i: number, t: number): Stage => {
  const s = SPECS[SHOTS[i].id].stage(ctxOf(i, t));
  return { ...s, closeUp: s.closeUp ?? false };
};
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
    return cf.pos[1] < 0.12 ? { ...cf, pos: [cf.pos[0], 0.12, cf.pos[2]] } : cf;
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
  // the cat is soaked and bubbly from the fall on (S31): shots after it default to wet
  const ca = stg.cat;
  const fell = i >= SHOTS.findIndex((s) => s.id === "S31");
  const world = (
    <>
      {stg.props}
      {(stg.fx ?? []).map((h, k) => <Sparkle key={k} p={h.p} u={(tau - h.at) / 0.6} s={h.s} c={h.c} />)}
      {stg.people.map((a) => <Blocky key={a.key} pose={a.pose} look={a.look} emotion={a.emo} blink={a.blink ?? autoBlink(t, a.seed)} scale={a.s} />)}
      {ca ? <Cat c={ca.c} face={ca.face} t={t} wet={ca.wet ?? fell} soap={ca.soap ?? (fell && stg.place === "bath" && !stg.props ? 1 : 0)} shadow={(ca.c.gy ?? 0) < 0.9} /> : null}
      {stg.dog ? <group rotation={[0, 0, 0]}><Dog p={stg.dog.p} yaw={stg.dog.yaw} t={t} {...(stg.dog.look ?? {})} /></group> : null}
    </>
  );
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View mood={mood} cam={cam} t={t} blur={spec.dof ?? 1.2} sky={false}>
        {stg.place === "home" ? <Home t={t}>{world}</Home> : stg.place === "bath" ? <Bathroom t={t} {...(stg.set ?? {})}>{world}</Bathroom> : <Bedroom t={t} day>{world}</Bedroom>}
      </View>
      {captions && ready ? <PopCaptions chunks={CHUNKS} t={tc} until={CAP_UNTIL} /> : null}
    </AbsoluteFill>
  );
};
