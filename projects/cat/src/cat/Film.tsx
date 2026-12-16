// "Not Today, Mother": a cat's honest thoughts. 37 shots, hard cuts on the words (plan.gen.ts, locked to the voice),
// a push-in inside every shot. Each shot stages its actors (Mother, the cat, the dog) and props as pure functions of
// the time inside the shot (tau) and frames them with a lens (placed, or Fit around what must be seen).
// stageAt / camFor are also what tools/cat_check.ts tests on every frame (clashes, lens, faces, framing).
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
import { ADULT, MOTHER, MOTHER_PJ } from "./cast";
import { moodOf } from "./moods";
import { Cat, catPoints } from "./kitty";
import type { CatFace, CatPose } from "./kitty";
import { Dog } from "./dog";
import { Ball, BED, Bedroom, Bx, Duvet, FRIDGE_TOP, Home, HOME, Phone, TreatBag } from "./sets";

export const FILM_FRAMES = DURATION;
const FPS = 30;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const yawTo = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

// ------------------------------------------------------------------ actors
export type Person = { key: string; look: Look; pose: Pose; emo: Emotion; s: number; seed: number; blink?: boolean };
export type CatA = { c: CatPose; face: CatFace };
export type DogA = { p: V3; yaw: number };
const STAND_Y = (L - 0.004) * ADULT;
const LEG_T = (SPEC.shoe.d * U * ADULT) / 2; // half the leg thickness, legs held out level (sitting)
const SIT_Y = HOME.seat + LEG_T + 0.008;
export const LAP_Y = SIT_Y + LEG_T; // top of the legs of Mother sitting on the couch
const P0: Pose = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, legL: 0, legR: 0, armL: 0.06, armR: 0.06, outL: 0.05, outR: 0.05, headPitch: 0, headYaw: 0 };
const mother = (t: number, p: Partial<Pose>, emo: Emotion = "happy", look: Look = MOTHER, blink?: boolean): Person => {
  // a forward lean keeps the legs vertical (they swing back against the pitch)
  const lean = p.pitch ?? 0;
  const pose: Pose = { ...P0, y: STAND_Y, legL: lean, legR: lean, ...p };
  return { key: "mother", look, pose: alivePose(pose, t, 2, 0.7), emo, s: ADULT, seed: 2, blink };
};
/** Mother sitting on the couch (blocky sit: legs straight out) */
const SEAT_X = 2.3, SEAT_Z = -3.02;
const sitting = (t: number, p: Partial<Pose>, emo: Emotion = "happy"): Person => mother(t, { x: SEAT_X, z: SEAT_Z, yaw: 0, y: SIT_Y, ...p, legL: Math.PI / 2, legR: Math.PI / 2 }, emo);
/** head turned to look at a point (yaw relative to the body, pitch + = down) */
const lookAt = (p: Partial<Pose> & { x: number; z: number; yaw: number }, eye: V3, to: V3): Partial<Pose> => {
  const hy = clamp(wrap(yawTo([p.x, p.z], [to[0], to[2]]) - p.yaw), -1.1, 1.1);
  const d = Math.hypot(to[0] - eye[0], to[2] - eye[2]);
  return { headYaw: hy, headPitch: clamp(-Math.atan2(to[1] - eye[1], d), -0.75, 0.75) };
};
const EYE_STAND = STAND_Y + 1.0;

// the cat on the fridge
const FR: V3 = [HOME.fridge.p[0], FRIDGE_TOP, HOME.fridge.p[2] + 0.06];
const onFridge = (o: Partial<CatPose>): CatPose => ({ x: FR[0], z: FR[2], gy: FR[1], yaw: -1.09, loaf: 1, tailUp: 0, tailSwish: 0.3, ...o });
const FRIDGE_LIVING = 1.45; // the cat on the fridge facing the living room (after it turns its back)
// the kitchen marks
const MK: [number, number] = [-2.9, -2.85]; // Mother at the counter (faces the counter, -z)
const MB: [number, number] = [-2.55, -2.5]; // Mother shaking the bag up at the fridge
const DOG_SEAT: V3 = [3.4, HOME.seat, -3.0];

// ------------------------------------------------------------------ framing helpers
const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const around = (c: V3, r: number, ry = r): V3[] => box([c[0] - r, c[1] - ry, c[2] - r], [c[0] + r, c[1] + ry, c[2] + r]);
const headOf = (a: Person): V3[] => around(facePoint(a.pose, a.s), 0.19 * a.s, 0.21 * a.s);
const upperOf = (a: Person): V3[] => { const p = a.pose, f = facePoint(p, a.s); return [...around(f, 0.2 * a.s), ...around([p.x, p.y + 0.15, p.z], 0.3 * a.s)]; };
const bodyOf = (a: Person): V3[] => { const p = a.pose; return [...headOf(a), ...box([p.x - 0.35, p.y - L * a.s, p.z - 0.3], [p.x + 0.35, p.y, p.z + 0.3])]; };
const catHead = (c: CatPose, r = 0.19): V3[] => around(catPoints(c).head, r);
const catAll = (c: CatPose): V3[] => { const k = catPoints(c); return [...around(k.head, 0.2), ...around(k.body, 0.26), ...around(k.toW([0, 0, 0]), 0.05)]; };
const dogAll = (d: DogA): V3[] => around([d.p[0] + Math.sin(d.yaw) * 0.15, d.p[1] + 0.35, d.p[2] + Math.cos(d.yaw) * 0.15], 0.33);
const dogHead = (d: DogA): V3[] => around([d.p[0] + Math.sin(d.yaw) * 0.33, d.p[1] + 0.5, d.p[2] + Math.cos(d.yaw) * 0.33], 0.17);

// ------------------------------------------------------------------ hearts (a pop that rises and fades)
const Heart: React.FC<{ p: V3; u: number; s?: number }> = ({ p, u, s = 1 }) => {
  if (u <= 0 || u >= 1) return null;
  const k = s * (u < 0.2 ? ss(0, 0.2, u) * 1.15 : 1.15 - 0.15 * ss(0.2, 0.4, u)) * (1 - ss(0.75, 1, u));
  return (
    <group position={[p[0], p[1] + 0.35 * u, p[2]]} scale={[k, k, k]}>
      <Ball r={0.055} p={[-0.045, 0.03, 0]} c="#ff3a6a" e={0.6} />
      <Ball r={0.055} p={[0.045, 0.03, 0]} c="#ff3a6a" e={0.6} />
      <Bx s={[0.085, 0.085, 0.09]} p={[0, -0.02, 0]} r={[0, 0, Math.PI / 4]} c="#ff3a6a" e={0.6} round={0.02} />
    </group>
  );
};
type Fx = { p: V3; at: number; s?: number };

// ------------------------------------------------------------------ shots
type Ctx = { t: number; tau: number; d: number; u: number };
export type Place = "home" | "bed";
export type Stage = {
  place: Place; people: Person[]; cat?: CatA; dog?: DogA; props?: React.ReactNode; hearts?: Fx[];
  /** faces that must read in this shot (mother / cat / dog) */
  subj: string[];
  /** contacts that are meant (holding, sitting on): "a|b" with a and b as "who" or "who.part" prefixes */
  soft?: string[];
  closeUp?: boolean;
  /** time flash (the 3 a.m. flash-forward): the clock reads */
  clock?: string;
};
type Lens = { pos: V3; look: V3; fov: number; face?: number; push?: number } | { fit: [number, number, number]; pts: V3[]; o?: FitOpts };
type Shot = { stage: (c: Ctx) => Stage; lens: (c: Ctx, s: Stage) => Lens; dof?: number };
const who = (s: Stage, k: string) => s.people.find((a) => a.key === k)!;

// the opening on the couch: the cat sits on the seat, Mother leans in from the left
const C0: CatPose = { x: 1.95, z: -2.98, gy: HOME.seat, yaw: 0.35, sit: 1, tailUp: 0.2, tailSwish: 0.5 };
const M0 = { x: 1.42, z: -2.2, yaw: 0 };
M0.yaw = yawTo([M0.x, M0.z], [C0.x, C0.z]);

// the bedroom: Mother propped on the pillow, asleep
const BEDP = { x: BED.pillow[0], z: BED.pillow[2] + 1.0, yaw: 0, pitch: -1.2, y: BED.bed.top + 0.2, outL: 0, outR: 0, armL: 0, armR: 0 };
const sleeper = (t: number, p: Partial<Pose> = {}, emo: Emotion = "happy") => mother(t, { ...BEDP, legL: 0, legR: 0, ...p }, emo, MOTHER_PJ, true);
const FACE_B = facePoint({ ...P0, ...BEDP } as Pose, ADULT);
const FACE_TOP = FACE_B[1] + 0.5 * SPEC.head.d * U * ADULT;
const PILLOW_TOP = BED.bed.top + 0.24;
const onFace = (o: Partial<CatPose> = {}): CatPose => ({ x: FACE_B[0], z: FACE_B[2] - 0.17, yaw: 0, gy: FACE_TOP, loaf: 1, tailUp: 0, tailSwish: 0.5, ...o });
const BEDSOFT = ["mother|bed", "mother|headboard", "mother|pillow"];

// the cat's jump from the fridge (S24): start on top, land in front of it, to the right
const JUMP_TO: V3 = [-0.75, 0, -3.0];

const SPECS: Record<string, Shot> = {
  // ---------------------------------------------------------------- not today (the couch)
  S01: {
    stage: (c) => {
      const reach = ss(0.0, 0.9, c.tau);
      const lean = ss(0.3, 1.1, c.tau);
      return {
        place: "home", subj: ["cat"],
        people: [mother(c.t, { ...M0, pitch: 0.42, armR: 1.05 + 0.35 * reach, outR: 0.12, armL: 0.3, ...lookAt(M0, [M0.x, 1.4, M0.z], [C0.x, 0.9, C0.z]) }, "love")],
        cat: { c: { ...C0, headYaw: 0.35 * lean, headRoll: -0.12 * lean, lookX: -0.6 * lean }, face: "bored" },
      };
    },
    lens: (c, s) => ({ fit: [28, 6, 32], pts: [...catHead(s.cat!.c, 0.22), heldWorld(who(s, "mother").pose, "R", ADULT)], o: { pad: 0.86, face: 0.5, push: 0.09 } }),
  },
  S02: {
    stage: (c) => ({
      place: "home", subj: ["cat"],
      people: [mother(c.t, { ...M0, pitch: 0.42, armR: 1.4 + 0.08 * Math.sin(c.tau * 9), outR: 0.12, armL: 0.3, headPitch: 0.4 }, "love")],
      cat: { c: { ...C0, headYaw: 0.35 + 0.55 * ss(0, 0.35, c.tau), headRoll: -0.12, lookX: -1 }, face: "side" },
    }),
    lens: (c, s) => ({ fit: [40, 4, 28], pts: catHead(s.cat!.c, 0.17), o: { pad: 0.9, face: 0.52, push: 0.1 } }),
  },
  S03: {
    stage: (c) => {
      const open = ss(0, 0.5, c.tau);
      return {
        place: "home", subj: ["mother"], closeUp: true,
        people: [mother(c.t, { ...M0, pitch: 0.38, armL: 0.6 + 0.4 * open, armR: 0.6 + 0.4 * open, outL: 0.25 + 0.6 * open, outR: 0.25 + 0.6 * open, headPitch: 0.25 + 0.05 * Math.sin(c.tau * 5) }, "love")],
        cat: { c: { ...C0, headYaw: 0.8, lookX: -1 }, face: "side" },
        hearts: [{ p: [M0.x + 0.15, 1.75, M0.z - 0.25], at: 0.35 }, { p: [M0.x - 0.2, 1.85, M0.z - 0.1], at: 0.7, s: 0.8 }],
      };
    },
    lens: (c, s) => { const f = facePoint(who(s, "mother").pose, ADULT); return { pos: [3.05, 0.92, -2.5], look: [f[0], f[1] - 0.3, f[2]], fov: 50, face: 0.56, push: 0.07 }; },
  },
  S04: {
    stage: (c) => {
      const w = ss(0.1, 1.68, c.tau);
      return {
        place: "home", subj: ["cat"],
        people: [mother(c.t, { ...M0, pitch: 0.38, armL: 1.0, armR: 1.0, outL: 0.85, outR: 0.85, headPitch: 0.3 }, "love")],
        cat: { c: { x: lerp(C0.x + 0.05, 2.95, w), z: C0.z + 0.02, gy: HOME.seat, yaw: lerp(0.9, Math.PI / 2, ss(0, 0.3, c.tau)), sit: 1 - ss(0, 0.25, c.tau), walk: c.tau * 7, stride: ss(0.05, 0.3, c.tau), tailUp: ss(0, 0.5, c.tau), tailSwish: 0.15, headYaw: -0.35, lookX: -0.5 }, face: "smug" },
      };
    },
    lens: (c, s) => ({ fit: [22, 8, 36], pts: [...catAll(s.cat!.c), ...headOf(who(s, "mother"))], o: { pad: 0.84, face: 0.5, push: 0.07, follow: true } }),
  },
  // ---------------------------------------------------------------- the fridge
  S05: {
    stage: (c) => ({
      place: "home", subj: ["cat"], closeUp: true,
      people: [mother(c.t, { x: MK[0], z: MK[1], yaw: Math.PI, armL: 0.9, armR: 0.9 + 0.1 * Math.sin(c.t * 6), headPitch: 0.55 }, "happy")],
      cat: { c: onFridge({ lookY: -0.6, lookX: -0.3, headPitch: 0.35, headYaw: 0.1 }), face: "bored" },
    }),
    lens: (c, s) => { const h = catPoints(s.cat!.c).head; return { pos: [-2.05, 0.75, -1.75], look: [h[0], h[1] - 0.05, h[2]], fov: 30, face: 0.6, push: 0.1 }; },
    dof: 0.6,
  },
  S06: {
    stage: (c) => ({
      place: "home", subj: [],
      people: [mother(c.t, { x: MK[0], z: MK[1], yaw: Math.PI, armL: 0.95 + 0.12 * Math.sin(c.t * 7), armR: 0.95 + 0.12 * Math.sin(c.t * 7 + 2), headPitch: 0.6, headYaw: 0.15 * Math.sin(c.t * 2.5) }, "happy")],
      cat: { c: onFridge({ headPitch: 0.4 }), face: "bored" },
    }),
    lens: () => ({ pos: [-1.5, 2.72, -2.9], look: [MK[0], 1.05, MK[1]], fov: 44, face: 0.45, push: 0.06 }),
  },
  S07: {
    stage: (c) => {
      const up = ss(0.15, 0.55, c.tau);
      const m0 = { x: MK[0], z: MK[1], yaw: Math.PI };
      const la = lookAt(m0, [MK[0], EYE_STAND + 0.35, MK[1]], [-1.4, 2.6, -3.7]);
      return {
        place: "home", subj: up > 0.6 ? ["mother"] : [], closeUp: true,
        people: [mother(c.t, { ...m0, armL: 0.95, armR: 0.95, headPitch: lerp(0.6, la.headPitch!, up), headYaw: lerp(0, la.headYaw!, up) }, up > 0.5 ? "sly" : "happy")],
        cat: { c: onFridge({ headPitch: 0.4 }), face: "bored" },
      };
    },
    lens: (c, s) => { const f = facePoint(who(s, "mother").pose, ADULT); return { pos: [-1.5, 2.72, -2.9], look: [f[0], f[1] - 0.2, f[2]], fov: 38, face: 0.55, push: 0.12 }; },
  },
  S08: {
    stage: (c) => {
      const m0 = { x: MB[0], z: MB[1], yaw: yawTo(MB, [FR[0], FR[2]]) };
      const m = mother(c.t, { ...m0, armL: 2.55 + 0.18 * Math.sin(c.tau * 26), outL: 0.1, armR: 0.2, ...lookAt(m0, [m0.x, EYE_STAND + 0.35, m0.z], FR) }, "happy");
      const h = heldWorld(m.pose, "L", ADULT, [0, -0.04, 0]);
      return {
        place: "home", subj: ["mother"], people: [m], closeUp: true,
        cat: { c: onFridge({ lookY: -0.6, headPitch: 0.35 }), face: "bored" },
        props: <TreatBag p={[h[0], h[1] + 0.06, h[2]]} r={[0.25 * Math.sin(c.tau * 26), m0.yaw, 0]} />,
      };
    },
    lens: (c, s) => { const m = who(s, "mother").pose; const f = facePoint(m, ADULT), h = heldWorld(m, "L", ADULT); return { pos: [-1.5, 2.72, -2.9], look: [(f[0] * 3 + h[0]) / 4, (f[1] * 3 + h[1]) / 4, (f[2] * 3 + h[2]) / 4], fov: 56, face: 0.44, push: 0.06 }; },
  },
  S09: {
    stage: () => ({ place: "home", subj: ["cat"], people: [], cat: { c: onFridge({ lookY: -0.7, headPitch: 0.3 }), face: "bored" } }),
    lens: (c, s) => ({ fit: [-64, -12, 30], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.86, face: 0.5, push: 0.06 } }),
  },
  S10: {
    stage: (c) => {
      const m0 = { x: MB[0], z: MB[1], yaw: yawTo(MB, [FR[0], FR[2]]) };
      const m = mother(c.t, { ...m0, armL: 2.55 + 0.18 * Math.sin(c.tau * 26), outL: 0.1, armR: 0.2, ...lookAt(m0, [m0.x, EYE_STAND + 0.35, m0.z], FR) }, "happy");
      const h = heldWorld(m.pose, "L", ADULT, [0, -0.04, 0]);
      const hop = 0.2 * Math.abs(Math.sin(c.tau * 8));
      const dp: V3 = [-1.65, hop, -1.8];
      return {
        place: "home", subj: ["dog"], people: [m], dog: { p: dp, yaw: 0.35 + 0.35 * Math.sin(c.tau * 8) },
        cat: { c: onFridge({}), face: "bored" },
        props: <TreatBag p={[h[0], h[1] + 0.06, h[2]]} r={[0.25 * Math.sin(c.tau * 26), m0.yaw, 0]} />,
      };
    },
    lens: (c, s) => ({ fit: [20, 6, 40], pts: [...dogAll({ ...s.dog!, p: [s.dog!.p[0], 0, s.dog!.p[2]] }), ...headOf(who(s, "mother"))], o: { pad: 0.84, face: 0.5, push: 0.08, follow: false } }),
  },
  S11: {
    stage: (c) => {
      const m0 = { x: MB[0], z: MB[1], yaw: yawTo(MB, [FR[0], FR[2]]) };
      const m = mother(c.t, { ...m0, armL: 2.55 + 0.2 * Math.sin(c.tau * 28), outL: 0.1, armR: 0.2, ...lookAt(m0, [m0.x, EYE_STAND + 0.35, m0.z], FR) }, "happy");
      const h = heldWorld(m.pose, "L", ADULT, [0, -0.04, 0]);
      return {
        place: "home", subj: [], people: [m], cat: { c: onFridge({}), face: "bored" },
        props: <TreatBag p={[h[0], h[1] + 0.06, h[2]]} r={[0.3 * Math.sin(c.tau * 28), m0.yaw, 0]} />,
      };
    },
    lens: (c, s) => { const h = heldWorld(who(s, "mother").pose, "L", ADULT, [0, -0.04, 0]); return { fit: [95, -14, 30], pts: around([h[0], h[1] + 0.06, h[2]], 0.22), o: { pad: 0.9, face: 0.5, push: 0.08, follow: false } }; },
  },
  S12: {
    stage: (c) => ({ place: "home", subj: ["cat"], people: [], cat: { c: onFridge({ lookY: -0.7, headPitch: 0.3, earR: c.tau > 0.35 && c.tau < 0.6 ? 0.9 * Math.sin(((c.tau - 0.35) / 0.25) * Math.PI) : 0 }), face: "bored" }, closeUp: true }),
    lens: (c, s) => ({ fit: [-50, 6, 26], pts: around(catPoints(s.cat!.c).head, 0.16, 0.2), o: { pad: 0.92, face: 0.46, push: 0.08 } }),
  },
  S13: {
    stage: (c) => ({ place: "home", subj: ["cat"], people: [], cat: { c: onFridge({ lookY: -0.5, headPitch: 0.25, headRoll: 0.1 * ss(0, 1, c.tau) }), face: c.tau > 0.45 && c.tau < 0.8 ? "blink" : "smug" }, closeUp: true }),
    lens: (c, s) => ({ fit: [-66, -6, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.9, face: 0.5, push: 0.1 } }),
  },
  S14: {
    stage: (c) => ({ place: "bed", subj: [], people: [sleeper(c.t)], soft: BEDSOFT, clock: "3:00" }),
    lens: () => ({ pos: [BED.stand[0] + 0.55, 0.82, BED.stand[2] + 0.7], look: [BED.stand[0] - 0.05, 0.62, BED.stand[2] + 0.02], fov: 32, face: 0.5, push: 0.12 }),
    dof: 1.6,
  },
  S15: {
    stage: (c) => {
      const turn = ss(0.1, 1.0, c.tau);
      return { place: "home", subj: [], people: [], cat: { c: onFridge({ yaw: lerp(-1.09, FRIDGE_LIVING, turn), loaf: 1 - ss(0, 0.25, c.tau) + ss(0.9, 1.2, c.tau), walk: c.tau * 9, stride: 0.5 * (ss(0.1, 0.3, c.tau) - ss(0.8, 1.0, c.tau)), tailUp: 0.6 * turn, tailSwish: 0.6 }), face: "annoyed" } };
    },
    lens: () => ({ pos: [-2.35, 1.05, -1.6], look: [FR[0], FR[1] + 0.25, FR[2]], fov: 38, face: 0.5, push: 0.08 }),
  },
  // ---------------------------------------------------------------- the dog
  S16: {
    stage: (c) => {
      const drop = 1 - ss(0, 0.38, c.tau);
      const bounce = 0.04 * Math.sin(ss(0.38, 0.7, c.tau) * Math.PI);
      return {
        place: "home", subj: ["mother"],
        people: [sitting(c.t, { y: SIT_Y + 0.28 * drop + bounce, armL: 0.5, armR: 0.5, outL: 0.15 + 0.2 * drop, outR: 0.3 + 0.2 * drop, headPitch: -0.1 }, "joy")],
        dog: { p: DOG_SEAT, yaw: -0.5 },
      };
    },
    lens: (c, s) => ({ fit: [10, 12, 46], pts: [...bodyOf(who(s, "mother")), ...dogAll(s.dog!)], o: { pad: 0.82, face: 0.42, push: 0.06, follow: false } }),
  },
  S17: {
    stage: (c) => {
      const u = ss(0.1, 0.7, c.tau);
      const to: V3 = [SEAT_X + 0.05, LAP_Y, SEAT_Z + 0.48];
      const dp: V3 = [lerp(DOG_SEAT[0], to[0], ss(0.25, 1, u)), lerp(DOG_SEAT[1], to[1], u) + 0.25 * Math.sin(u * Math.PI), lerp(DOG_SEAT[2], to[2], ss(0, 0.45, u))];
      return {
        place: "home", subj: u > 0.5 && u < 0.95 ? [] : ["mother"],
        people: [sitting(c.t, { armL: 0.5 + 0.5 * u, armR: 0.9 + 0.2 * u - 0.5 * (1 - u), outR: 0.2 * (1 - u) + 0.1, outL: 0.1, headYaw: 0.5 * (1 - u), headPitch: 0.2 }, "love")],
        dog: { p: dp, yaw: lerp(-0.5, 0, ss(0.75, 1, u)) },
        soft: ["mother.arm|dog", "mother.leg|dog"],
      };
    },
    lens: (c, s) => ({ fit: [18, 8, 40], pts: [...upperOf(who(s, "mother")), ...dogAll({ p: DOG_SEAT, yaw: 0 })], o: { pad: 0.82, face: 0.44, push: 0.07, follow: false } }),
  },
  S18: {
    stage: (c) => ({ place: "home", subj: ["cat"], people: [], cat: { c: onFridge({ yaw: FRIDGE_LIVING, loaf: 1 - ss(0, 0.12, c.tau), sit: ss(0, 0.12, c.tau), tailUp: 0.9 * ss(0, 0.15, c.tau), earL: -0.25, earR: -0.25 }), face: "wide" }, closeUp: true }),
    lens: (c, s) => ({ fit: [84, 0, 30], pts: catHead(s.cat!.c, 0.17), o: { pad: 0.84, face: 0.5, push: 0.3 } }),
  },
  S19: {
    stage: (c) => ({
      place: "home", subj: ["mother", "dog"],
      people: [sitting(c.t, { armL: 0.95, armR: 1.35 + 0.15 * Math.sin(c.tau * 14), outR: 0.05, outL: 0.15, headPitch: 0.3 }, "love")],
      dog: { p: [SEAT_X + 0.05, LAP_Y, SEAT_Z + 0.48], yaw: 0.15 * Math.sin(c.tau * 3) },
      soft: ["mother.arm|dog", "mother.leg|dog"],
      hearts: [{ p: [SEAT_X + 0.2, 1.4, SEAT_Z + 0.5], at: 0.2 }, { p: [SEAT_X - 0.15, 1.55, SEAT_Z + 0.45], at: 0.55, s: 0.8 }],
    }),
    lens: (c, s) => ({ fit: [14, 10, 38], pts: [...headOf(who(s, "mother")), ...dogAll(s.dog!)], o: { pad: 0.84, face: 0.46, push: 0.07 } }),
  },
  S20: {
    stage: (c) => ({
      place: "home", subj: ["dog"],
      people: [sitting(c.t, { armL: 0.95, armR: 1.35 + 0.15 * Math.sin(c.tau * 14), outR: 0.05, outL: 0.15, headPitch: 0.3 }, "love")],
      dog: { p: [SEAT_X + 0.05, LAP_Y, SEAT_Z + 0.48], yaw: 0.2 * Math.sin(c.tau * 4) }, closeUp: true,
      soft: ["mother.arm|dog", "mother.leg|dog"],
      hearts: [{ p: [SEAT_X + 0.3, 1.25, SEAT_Z + 0.75], at: 0.3, s: 0.8 }, { p: [SEAT_X - 0.15, 1.3, SEAT_Z + 0.8], at: 0.9, s: 0.7 }],
    }),
    lens: (c, s) => ({ fit: [8, 4, 30], pts: dogHead(s.dog!), o: { pad: 0.88, face: 0.5, push: 0.09 } }),
  },
  S21: {
    stage: (c) => {
      const m = sitting(c.t, { armL: 1.45, armR: 1.45, outL: 0.05, outR: 0.05, headPitch: -0.05, headYaw: 0.08 * Math.sin(c.tau * 5) }, "love");
      const fp = facePoint(m.pose, ADULT);
      return {
        place: "home", subj: ["mother"], people: [m], closeUp: true,
        dog: { p: [fp[0], fp[1] - 0.5, fp[2] + 0.75], yaw: Math.PI },
        soft: ["mother.arm|dog"],
        hearts: [{ p: [fp[0], fp[1] + 0.3, fp[2] + 0.35], at: 0.3 }],
      };
    },
    lens: (c, s) => ({ fit: [52, 4, 32], pts: [...headOf(who(s, "mother")), ...dogHead(s.dog!)], o: { pad: 0.86, face: 0.5, push: 0.08 } }),
  },
  S22: {
    stage: (c) => ({ place: "home", subj: ["cat"], people: [], cat: { c: onFridge({ yaw: FRIDGE_LIVING, loaf: 0, sit: 1, tailUp: 0.2, tailSwish: 0.8, headRoll: 0.18 * ss(0, 0.6, c.tau), lookX: 0.4, lookY: 0.3 }), face: "squint" }, closeUp: true }),
    lens: (c, s) => ({ fit: [70, -8, 30], pts: catHead(s.cat!.c, 0.19), o: { pad: 0.88, face: 0.5, push: 0.08 } }),
  },
  S23: {
    stage: () => ({ place: "home", subj: ["cat"], people: [], cat: { c: onFridge({ yaw: FRIDGE_LIVING, loaf: 0, sit: 1, tailUp: 0.2, tailSwish: 0.6, headYaw: -0.45, lookX: 1 }), face: "side" }, closeUp: true }),
    lens: (c, s) => ({ fit: [100, 2, 26], pts: catHead(s.cat!.c, 0.17), o: { pad: 0.9, face: 0.52, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- the plan
  S24: {
    stage: (c) => {
      const u = ss(0.12, 0.62, c.tau);
      const fly = c.tau > 0.12 && c.tau < 0.62;
      const land = ss(0.62, 0.72, c.tau) - ss(0.72, 0.95, c.tau);
      const ux = Math.pow(u, 0.55);
      const x = lerp(FR[0] + 0.15, JUMP_TO[0], ux), z = lerp(FR[2], JUMP_TO[2], ux);
      const h = lerp(FR[1], 0, u * u) + 0.25 * Math.sin(u * Math.PI);
      const crouch = c.tau < 0.12 ? ss(0, 0.12, c.tau) : 0;
      const cp: CatPose = c.tau <= 0.12
        ? { x: FR[0] + 0.15, z: FR[2], gy: FR[1], yaw: FRIDGE_LIVING, pitch: 0.15 * crouch, tailUp: 0.4 }
        : { x, z, gy: 0, air: fly ? h : 0, yaw: FRIDGE_LIVING, pitch: fly ? lerp(0, 0.45, u) : 0.1 * land, tailUp: 0.5, tailSwish: 0.2 };
      return {
        place: "home", subj: ["cat"],
        people: [sitting(c.t, { armL: 0.95, armR: 1.35 + 0.15 * Math.sin(c.tau * 14), outR: 0.05, outL: 0.15, headPitch: 0.3 }, "love")],
        dog: { p: [SEAT_X + 0.05, LAP_Y, SEAT_Z + 0.48], yaw: 0 },
        soft: ["mother.arm|dog", "mother.leg|dog"],
        cat: { c: cp, face: "smug" },
      };
    },
    lens: () => ({ pos: [0.9, 1.35, -0.35], look: [-1.2, 1.15, -3.2], fov: 50, face: 0.5, push: 0.04 }),
  },
  S25: {
    stage: (c) => {
      const x = lerp(0.55, 1.6, c.tau / 1.5);
      return {
        place: "home", subj: ["cat"],
        people: [sitting(c.t, { armL: 1.45, armR: 1.45, outL: 0.05, outR: 0.05, headPitch: -0.05 }, "love")],
        dog: (() => { const fp = facePoint(sitting(c.t, { armL: 1.45, armR: 1.45 }).pose, ADULT); return { p: [fp[0], fp[1] - 0.5, fp[2] + 0.75] as V3, yaw: Math.PI }; })(),
        soft: ["mother.arm|dog"],
        cat: { c: { x, z: -1.0, yaw: Math.PI / 2, walk: c.tau * 5.5, stride: 0.85, tailUp: 1, tailSwish: 0.15, headYaw: 0.35, lookX: 0.5 }, face: "smug" },
      };
    },
    lens: (c, s) => ({ fit: [52, 4, 36], pts: catAll(s.cat!.c), o: { pad: 0.7, face: 0.62, push: 0.05, follow: true } }),
  },
  S26: {
    stage: (c) => {
      const x = lerp(1.6, 2.35, c.tau / 1.22);
      return {
        place: "home", subj: [],
        people: [sitting(c.t, { armL: 1.45, armR: 1.45, outL: 0.05, outR: 0.05, headPitch: -0.05 }, "love")],
        dog: (() => { const fp = facePoint(sitting(c.t, { armL: 1.45, armR: 1.45 }).pose, ADULT); return { p: [fp[0], fp[1] - 0.5, fp[2] + 0.75] as V3, yaw: Math.PI }; })(),
        soft: ["mother.arm|dog"],
        cat: { c: { x, z: -1.0, yaw: Math.PI / 2, walk: c.tau * 5.5, stride: 0.85, tailUp: 1, tailSwish: 0.2 }, face: "smug" },
      };
    },
    lens: (c, s) => ({ pos: [s.cat!.c.x - 0.55, 0.34, -0.3], look: [SEAT_X + 0.1, 1.05, SEAT_Z], fov: 44, face: 0.5, push: 0.04 }),
    dof: 1.8,
  },
  S27: {
    stage: (c) => {
      const tb = HOME.table;
      const cp: CatPose = { x: 2.95, z: tb.p[2] + 0.08, gy: tb.s[1], yaw: Math.PI, sit: 0.3, paw: 0.35 + 0.65 * ss(0.15, 0.5, c.tau), headPitch: -0.12, lookY: 0.2 };
      const pw = catPoints(cp).paw;
      const slide = 0.28 * ss(0.2, 0.75, c.tau);
      const fall = ss(0.75, 1.15, c.tau);
      const edge = tb.p[2] - tb.s[2] / 2;
      const pz = Math.min(pw[2] - 0.08 - slide, edge + 0.02) - 0.3 * fall;
      const py = tb.s[1] + 0.001 - (tb.s[1] - 0.006) * (fall * fall);
      return {
        place: "home", subj: ["cat"], closeUp: true,
        people: [sitting(c.t, { armL: 0.6, armR: 0.6, outL: 0.25, outR: 0.25, headPitch: -0.05 }, "happy")],
        dog: { p: DOG_SEAT, yaw: -0.4 },
        cat: { c: cp, face: "smug" },
        props: <Phone p={[pw[0] - 0.02, py, pz]} r={[-1.4 * fall, 0.25, 0.6 * fall]} />,
      };
    },
    lens: (c, s) => { const h = catPoints(s.cat!.c).head; return { pos: [3.85, 0.95, -2.72], look: [h[0] - 0.05, h[1] - 0.14, h[2] - 0.12], fov: 56, face: 0.5, push: 0.03 }; },
  },
  S28: {
    stage: (c) => ({
      place: "home", subj: ["mother"], closeUp: true,
      people: [sitting(c.t, { armL: 0.9, armR: 0.9, outL: 0.3, outR: 0.5, headPitch: 0.35, headYaw: 0.25 }, "shock")],
      dog: { p: DOG_SEAT, yaw: -0.4 },
      cat: { c: { x: 2.95, z: HOME.table.p[2] + 0.08, gy: HOME.table.s[1], yaw: Math.PI, sit: 1, tailUp: 0.6 }, face: "smug" },
      props: <Phone p={[2.93, 0.006, -2.34]} r={[0, 1.1, Math.PI]} lit={0} />,
    }),
    lens: (c, s) => ({ fit: [14, 4, 34], pts: [...headOf(who(s, "mother"))], o: { pad: 0.86, face: 0.5, push: 0.12 } }),
  },
  S29: {
    stage: (c) => ({
      place: "home", subj: ["mother", "cat"],
      people: [sitting(c.t, { armL: 0.75, armR: 1.05 + 0.18 * Math.max(0, Math.sin(c.tau * 9)), outL: 0.25, outR: 0.12, headPitch: 0.3 }, "love")],
      dog: { p: DOG_SEAT, yaw: -0.4 },
      cat: { c: { x: SEAT_X + 0.02, z: SEAT_Z + 0.55, gy: LAP_Y, yaw: -0.75, loaf: 1, tailUp: 0, tailSwish: 0.6, headYaw: 0.3, lookX: 0.6 }, face: "bored" },
      soft: ["mother.arm|cat", "mother.leg|cat"],
    }),
    lens: (c, s) => ({ fit: [16, 8, 38], pts: [...headOf(who(s, "mother")), ...catAll(s.cat!.c)], o: { pad: 0.84, face: 0.46, push: 0.07 } }),
  },
  S30: {
    stage: (c) => ({
      place: "home", subj: ["cat"],
      people: [sitting(c.t, { armL: 0.75, armR: 1.05 + 0.18 * Math.max(0, Math.sin(c.tau * 9)), outL: 0.25, outR: 0.12, headPitch: 0.3 }, "love")],
      dog: { p: DOG_SEAT, yaw: -0.4 },
      cat: { c: { x: SEAT_X + 0.02, z: SEAT_Z + 0.55, gy: LAP_Y, yaw: -0.75, loaf: 1, tailUp: 0, tailSwish: 1.0, headYaw: 0.35, earL: 0.4, earR: 0.4 }, face: "annoyed" },
      soft: ["mother.arm|cat", "mother.leg|cat"],
      closeUp: true,
    }),
    lens: (c, s) => ({ fit: [-10, 6, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.9, face: 0.5, push: 0.1 } }),
  },
  S31: {
    stage: (c) => {
      const u = ss(0.1, 0.5, c.tau);
      const fly = c.tau > 0.1 && c.tau < 0.5;
      const walk = Math.max(0, c.tau - 0.5);
      const x0 = SEAT_X + 0.02, z0 = SEAT_Z + 0.55;
      const lx = 1.55, lz = -2.3;
      const cp: CatPose = c.tau <= 0.1
        ? { x: x0, z: z0, gy: LAP_Y, yaw: -0.75, loaf: 0, tailUp: 0.5 }
        : fly
          ? { x: lerp(x0, lx, u), z: lerp(z0, lz, u), gy: 0, air: lerp(LAP_Y, 0, u) + 0.3 * Math.sin(u * Math.PI), yaw: -0.75, pitch: lerp(0, 0.35, u), tailUp: 0.5 }
          : { x: lx - 0.5 * walk, z: lz + 0.45 * walk, gy: 0, yaw: -0.75, headYaw: 0.3, walk: walk * 6, stride: 0.8, tailUp: 1, tailSwish: 0.2 };
      return {
        place: "home", subj: ["cat"],
        people: [sitting(c.t, { armL: 0.75, armR: 0.75, outL: 0.25, outR: 0.25, headPitch: 0.2, headYaw: -0.35 }, "sad")],
        dog: { p: DOG_SEAT, yaw: -0.4 },
        cat: { c: cp, face: "smug" },
        soft: c.tau < 0.42 ? ["mother.arm|cat", "mother.leg|cat"] : [],
      };
    },
    lens: (c, s) => ({ fit: [20, 10, 42], pts: [...catAll(s.cat!.c), ...headOf(who(s, "mother"))], o: { pad: 0.8, face: 0.48, push: 0.05, follow: true } }),
  },
  // ---------------------------------------------------------------- 3 a.m.
  S32: {
    stage: (c) => ({
      place: "bed", subj: [], people: [sleeper(c.t)], soft: BEDSOFT,
      cat: { c: { x: 22.05 - 0.35 * c.tau, z: -1.3, gy: 0, yaw: -Math.PI / 2 - 0.2, walk: c.tau * 5, stride: 0.6, tailUp: 0.8, tailSwish: 0.3 }, face: "stare" },
    }),
    lens: () => ({ pos: [BED.o[0] + 2.85, 2.15, 1.9], look: [BED.o[0] + 1.0, 0.6, -2.0], fov: 52, face: 0.46, push: 0.05 }),
  },
  S33: {
    stage: (c) => {
      const plop = ss(0.0, 0.25, c.tau);
      return {
        place: "bed", subj: ["cat"], people: [sleeper(c.t, {}, plop > 0.5 ? "shock" : "happy")], soft: [...BEDSOFT, "cat|mother.head"],
        cat: { c: onFace({ air: 0.25 * (1 - plop), lookY: -0.3 }), face: "stare" },
      };
    },
    lens: (c, s) => ({ fit: [25, 38, 40], pts: [...catHead(s.cat!.c), ...headOf(who(s, "mother"))], o: { pad: 0.82, face: 0.5, push: 0.07, follow: false } }),
  },
  S34: {
    stage: (c) => ({
      place: "bed", subj: ["cat"], people: [sleeper(c.t, {}, "shock")], soft: [...BEDSOFT, "cat|mother.head"],
      cat: { c: onFace({ lookY: -1, headPitch: 0.35 + 0.05 * Math.sin(c.tau * 3) }), face: "stare" }, closeUp: true,
    }),
    lens: (c, s) => { const h = catPoints(s.cat!.c).head; return { pos: [h[0] + 0.35, h[1] - 0.1, h[2] + 1.1], look: h, fov: 42, face: 0.5, push: 0.06 }; },
  },
  S35: {
    stage: (c) => {
      const r = ss(0.1, 0.8, c.tau);
      return {
        place: "bed", subj: ["mother"], closeUp: true, people: [sleeper(c.t, { headYaw: 0.55 * r }, "happy")], soft: [...BEDSOFT, "cat|mother.head"],
        cat: { c: onFace({ x: FACE_B[0] + lerp(0, -0.45, ss(0.2, 0.9, c.tau)), gy: lerp(FACE_TOP, PILLOW_TOP, ss(0.25, 0.85, c.tau)), z: FACE_B[2] - lerp(0.17, 0.1, ss(0.25, 0.85, c.tau)), loaf: 1 - ss(0.3, 0.9, c.tau), sit: ss(0.5, 1.0, c.tau), tailUp: 0 }), face: "wide" },
      };
    },
    lens: () => ({ pos: [FACE_B[0] + 0.3, 2.1, FACE_B[2] + 1.95], look: [FACE_B[0] - 0.22, FACE_B[1] + 0.05, FACE_B[2] - 0.05], fov: 44, face: 0.5, push: 0.05 }),
  },
  S36: {
    stage: (c) => ({
      place: "bed", subj: ["mother"], people: [sleeper(c.t, { headYaw: 0.55 }, "sly")], soft: BEDSOFT,
      cat: { c: { x: FACE_B[0] - 0.45, z: FACE_B[2] - 0.1, gy: PILLOW_TOP, yaw: 0.3, sit: 1, tailUp: 0 }, face: "wide" }, closeUp: true,
    }),
    lens: (c, s) => { const f = facePoint(who(s, "mother").pose, ADULT); return { pos: [f[0] + 0.55, f[1] + 0.75, f[2] + 1.05], look: f, fov: 40, face: 0.5, push: 0.02 }; },
  },
  S37: {
    stage: (c) => ({
      place: "bed", subj: ["cat"], people: [sleeper(c.t, { headYaw: 0.55 }, "sly")], soft: BEDSOFT,
      cat: { c: { x: FACE_B[0] - 0.45, z: FACE_B[2] - 0.1, gy: PILLOW_TOP, yaw: 0.3, sit: 1, tailUp: 0, earL: -0.2, earR: -0.2, headPitch: 0.25 * (ss(1.15, 1.35, c.tau) - ss(1.4, 1.6, c.tau)) }, face: "wide" }, closeUp: true,
    }),
    lens: (c, s) => ({ fit: [16, 6, 30], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.9, face: 0.5, push: 0.09 } }),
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
  const bedChest = stg.place === "bed" ? facePoint(stg.people[0]?.pose ?? ({ ...P0, ...BEDP } as Pose), ADULT)[2] + 0.2 : 0;
  const world = (
    <>
      {stg.props}
      {(stg.hearts ?? []).map((h, k) => <Heart key={k} p={h.p} u={(tau - h.at) / 0.9} s={h.s} />)}
      {stg.people.map((a) => <Blocky key={a.key} pose={a.pose} look={a.look} emotion={a.emo} blink={a.blink ?? autoBlink(t, a.seed)} scale={a.s} />)}
      {stg.cat ? <Cat c={stg.cat.c} face={stg.cat.face} t={t} shadow={(stg.cat.c.gy ?? 0) < 0.5 || (stg.cat.c.gy ?? 0) === FRIDGE_TOP || (stg.cat.c.gy ?? 0) === HOME.table.s[1] || (stg.cat.c.gy ?? 0) === HOME.seat} /> : null}
      {stg.dog ? <Dog p={stg.dog.p} yaw={stg.dog.yaw} t={t} /> : null}
      {stg.place === "bed" && stg.people.length ? <Duvet chestZ={bedChest} /> : null}
    </>
  );
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View mood={mood} cam={cam} t={t} blur={spec.dof ?? 1.2} sky={false}>
        {stg.place === "home" ? <Home t={t} phone={!["S27", "S28"].includes(shot.id)}>{world}</Home> : <Bedroom t={t} clock={stg.clock ?? "3:00"}>{world}</Bedroom>}
      </View>
      {captions && ready ? <PopCaptions chunks={CHUNKS} t={tc} until={CAP_UNTIL} /> : null}
    </AbsoluteFill>
  );
};
