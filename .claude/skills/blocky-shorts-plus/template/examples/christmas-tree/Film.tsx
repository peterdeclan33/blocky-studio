// "The Christmas Tree": a cat's honest thoughts, Christmas edition. 52 shots, hard cuts on the words of the voice-over
// (plan.gen.ts), a push-in inside every shot. Each shot stages its actors (Mother, the cat, the dog), the tree and the
// props as pure functions of the time inside the shot (tau) and frames them with a lens (placed, or Fit around what
// must be seen). Built on the house, cast and cat of "Not Today, Mother".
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
import { Ball, Bx, Home, HOME, Phone } from "./sets";
import {
  BAUBLES, CARD, CLOCK_P, COUNTER_TOP, ChristmasTree, Clock, Flash, FloorBaubles, GLASS0, Gifts, Glass, KCAT, LightWrap, STOOL, Star, Stool,
  TOP_Y, TREE, TURKEY, Turkey, XmasCard, treeR, treeW,
} from "./xmas";
import type { TreeProps } from "./xmas";

export const FILM_FRAMES = DURATION;
const FPS = 30;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const yawTo = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const deg = (r: number) => (r * 180) / Math.PI;

// ------------------------------------------------------------------ actors
export type Person = { key: string; look: Look; pose: Pose; emo: Emotion; s: number; seed: number; blink?: boolean };
export type CatA = { c: CatPose; face: CatFace };
export type DogA = { p: V3; yaw: number };
const STAND_Y = (L - 0.004) * ADULT;
const P0: Pose = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, legL: 0, legR: 0, armL: 0.06, armR: 0.06, outL: 0.05, outR: 0.05, headPitch: 0, headYaw: 0 };
const mother = (t: number, p: Partial<Pose>, emo: Emotion = "happy", look: Look = MOTHER, lift = 0): Person => {
  const lean = p.pitch ?? 0;
  const pose: Pose = { ...P0, y: STAND_Y + lift, legL: lean, legR: lean, ...p };
  return { key: "mother", look, pose: alivePose(pose, t, 2, 0.7), emo, s: ADULT, seed: 2 };
};
/** head turned to look at a point (yaw relative to the body, pitch + = down) */
const lookAt = (p: { x: number; z: number; yaw: number }, eyeY: number, to: V3): Partial<Pose> => {
  const hy = clamp(wrap(yawTo([p.x, p.z], [to[0], to[2]]) - p.yaw), -1.1, 1.1);
  const d = Math.hypot(to[0] - p.x, to[2] - p.z);
  return { headYaw: hy, headPitch: clamp(-Math.atan2(to[1] - eyeY, d), -0.75, 0.75) };
};
const EYE = STAND_Y + 0.85;

// ------------------------------------------------------------------ marks
const TOPW = treeW([0, TOP_Y, 0]);
const STAR_P: V3 = [TOPW[0], TOPW[1] + 0.13, TOPW[2]];
/** Mother beside the tree (front right), facing it */
const MT = { x: 1.72, z: -2.05, yaw: 0 };
MT.yaw = yawTo([MT.x, MT.z], [TREE.p[0], TREE.p[2]]);
/** Mother in front of the tree, a step back (pointing, admiring) */
const MF = { x: 1.65, z: -1.55, yaw: -0.9 };
/** Mother on the stepstool in front of the tree */
const MS = { x: STOOL.p[0], z: STOOL.p[2] + 0.02, yaw: Math.PI };
/** the cat in front of the paw-height baubles */
const BW = (i: number): V3 => treeW([BAUBLES[i][0], BAUBLES[i][1], BAUBLES[i][2]]);
const CB: CatPose = { x: -0.12, z: -1.95, yaw: 0, sit: 1, tailUp: 0.3, tailSwish: 0.5 };
CB.yaw = yawTo([CB.x, CB.z], [BW(0)[0], BW(0)[2]]);
/** the wreck: the tree lies tipped over toward the room */
const FALL = { tip: 1.32, lift: 0.3 };
const WCAT: CatPose = { x: 0.82, z: -0.5, yaw: 0.1, sit: 1, tailUp: 0, tailSwish: 0.2 };
const WRAP_AT: V3 = [WCAT.x, 0.02, WCAT.z];
/** Mother at night, come running in, facing the wreck */
const MN = { x: -0.55, z: -0.25, yaw: 0 };
MN.yaw = yawTo([MN.x, MN.z], [WCAT.x, WCAT.z]);
/** the dog by the fallen tree */
const DOGW: V3 = [1.62, 0, -1.75];

// ------------------------------------------------------------------ framing helpers
const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const around = (c: V3, r: number, ry = r): V3[] => box([c[0] - r, c[1] - ry, c[2] - r], [c[0] + r, c[1] + ry, c[2] + r]);
const headOf = (a: Person): V3[] => around(facePoint(a.pose, a.s), 0.19 * a.s, 0.21 * a.s);
const upperOf = (a: Person): V3[] => { const p = a.pose, f = facePoint(p, a.s); return [...around(f, 0.2 * a.s), ...around([p.x, p.y + 0.15, p.z], 0.3 * a.s)]; };
const catHead = (c: CatPose, r = 0.19): V3[] => around(catPoints(c).head, r);
const catAll = (c: CatPose): V3[] => { const k = catPoints(c); return [...around(k.head, 0.2), ...around(k.body, 0.26), ...around(k.toW([0, 0, 0]), 0.05)]; };
const dogAll = (d: DogA): V3[] => around([d.p[0] + Math.sin(d.yaw) * 0.15, d.p[1] + 0.35, d.p[2] + Math.cos(d.yaw) * 0.15], 0.33);
const dogHead = (d: DogA): V3[] => around([d.p[0] + Math.sin(d.yaw) * 0.33, d.p[1] + 0.5, d.p[2] + Math.cos(d.yaw) * 0.33], 0.17);
const treeAll = (tip = 0, lift = 0): V3[] => [treeW([-0.65, 0, 0.65], tip, lift), treeW([0.65, 0, -0.65], tip, lift), treeW([0, TOP_Y + 0.25, 0], tip, lift), treeW([0.65, 0.5, 0.65], tip, lift), treeW([-0.65, 0.5, -0.65], tip, lift)];
/** the cat's face direction as a Fit azimuth, turned by `off` degrees */
const faceAz = (c: CatPose, off = 0) => deg(c.yaw + (c.headYaw ?? 0)) + off;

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
export type Stage = {
  night?: boolean; people: Person[]; cat?: CatA; dog?: DogA; props?: React.ReactNode; hearts?: Fx[];
  /** the tree as it stands in this shot (omit for no tree) */
  tree?: Omit<TreeProps, "t">;
  /** the tree's lights warm the room (night) */
  glow?: number;
  stool?: boolean; phone?: boolean; card?: boolean; turkey?: boolean; wreck?: boolean; clock?: boolean;
  /** camera flash (0..1) */
  flash?: { p: V3; k: number };
  subj: string[];
  closeUp?: boolean;
};
type Lens = { pos: V3; look: V3; fov: number; face?: number; push?: number } | { fit: [number, number, number]; pts: V3[]; o?: FitOpts };
type Shot = { stage: (c: Ctx) => Stage; lens: (c: Ctx, s: Stage) => Lens; dof?: number };
const who = (s: Stage, k: string) => s.people.find((a) => a.key === k)!;

const DAY_TREE = { dressed: 1, star: true, lit: true };
const NIGHT_TREE = { dressed: 1, star: true, lit: true };
const WRECK_TREE = { dressed: 1, star: false, lit: true, tip: FALL.tip, lift: FALL.lift };
/** the cat on top of the tree (tipped by tip) */
const onTop = (o: Partial<CatPose> = {}, tip = 0): CatPose => {
  const p = treeW([0, TOP_Y, 0], tip);
  return { x: p[0], z: p[2], gy: p[1], yaw: 0, sit: 1, tailUp: 0.2, tailSwish: 0.4, pitch: tip * 0.8, ...o };
};
/** the cat climbing the front of the tree at height y (nose up, facing the tree) */
const climbing = (y: number, tau: number, o: Partial<CatPose> = {}): CatPose => {
  const r = treeR(y) + 0.02;
  const p = treeW([0.05 * Math.sin(tau * 3), y, r]);
  return { x: p[0], z: p[2], gy: p[1] - 0.12, yaw: Math.PI, pitch: -1.05, walk: tau * 6, stride: 0.5, tailUp: 0.1, tailSwish: 0.6, ...o };
};
const wrecked = (t: number): CatA => ({ c: { ...WCAT, tailSwish: 0.15 + 0.05 * Math.sin(t) }, face: "bored" });
const motherPJ = (t: number, p: Partial<Pose>, emo: Emotion) => mother(t, { ...MN, ...p }, emo, MOTHER_PJ);
const phoneAt = (m: Person): V3 => heldWorld(m.pose, "R", ADULT, [0, -0.02, 0]);

const SPECS: Record<string, Shot> = {
  // ---------------------------------------------------------------- the tree comes in (day)
  S01: {
    stage: (c) => ({
      subj: ["cat"], closeUp: true, tree: { dressed: 0, star: false, tip: -0.12 + 0.12 * ss(0, c.d, c.tau), wobble: 0.04 * Math.sin(c.tau * 5) },
      people: [mother(c.t, { ...MT, pitch: 0.3, armL: 1.3, armR: 1.4, outL: 0.1, outR: 0.1, headPitch: 0.1 }, "joy")],
      cat: { c: { x: 0.2, z: -0.25, yaw: 0.1, sit: 1, tailUp: 0.2, tailSwish: 0.5, lookX: -0.3 }, face: "bored" },
    }),
    lens: () => ({ pos: [0.05, 0.62, 0.75], look: [0.75, 0.95, -1.6], fov: 44, face: 0.55, push: 0.08 }),
    dof: 1.4,
  },
  S02: {
    stage: (c) => ({
      subj: ["mother"], tree: { dressed: 0, star: false, wobble: 0.03 * Math.sin(c.tau * 6) * (1 - c.u) },
      people: [mother(c.t, { ...MT, pitch: 0.15, armL: 1.2, armR: 1.2, outL: 0.1, outR: 0.1, headPitch: -0.3 }, "joy")],
    }),
    lens: () => ({ pos: [0.2, 0.25, 0.9], look: [1.05, 1.15, -2.6], fov: 52, face: 0.5, push: 0.06 }),
  },
  S03: {
    stage: (c) => ({
      subj: ["mother"], closeUp: true, tree: { dressed: 0, star: false },
      people: [mother(c.t, { ...MF, armL: 0.75, armR: 0.75, outL: -0.15, outR: -0.15, ...lookAt(MF, EYE, [TREE.p[0], 1.6, TREE.p[2]]) }, "love")],
      hearts: [{ p: [MF.x - 0.1, 1.85, MF.z - 0.1], at: 0.2 }, { p: [MF.x + 0.2, 1.95, MF.z], at: 0.6, s: 0.8 }],
    }),
    lens: (c, s) => ({ fit: [deg(MF.yaw) - 5, 2, 34], pts: headOf(who(s, "mother")), o: { pad: 0.8, face: 0.5, push: 0.08 } }),
  },
  S04: {
    stage: (c) => ({
      subj: [], tree: { dressed: 0, star: false },
      people: [],
      cat: { c: { x: TREE.p[0] + 0.1, z: -1.85, yaw: Math.PI + 0.1, sit: 1, tailUp: 0.4, tailSwish: 0.4, headPitch: -0.55 - 0.15 * ss(0, c.d, c.tau) }, face: "squint" },
    }),
    lens: () => ({ pos: [1.25, 0.3, -1.1], look: [0.8, 1.35, -2.7], fov: 60, face: 0.62, push: 0.05 }),
  },
  // ---------------------------------------------------------------- baubles
  S05: {
    stage: (c) => {
      const reach = ss(0, 0.6, c.tau);
      return {
        subj: ["mother"], tree: { dressed: 1, baubles: 2 + Math.floor(reach * 4), star: false, lit: false },
        people: [mother(c.t, { ...MT, pitch: 0.2, armR: 1.1 + 0.5 * reach, outR: 0.05, armL: 0.3, headPitch: 0.25 }, "happy")],
      };
    },
    lens: (c, s) => ({ fit: [deg(MT.yaw) + 75, 6, 36], pts: [...headOf(who(s, "mother")), heldWorld(who(s, "mother").pose, "R", ADULT), BW(1)], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S06: {
    stage: (c) => ({
      subj: ["cat"], tree: { dressed: 1, baubles: 6, star: false, lit: false, swing: [0.35 * Math.sin(c.tau * 5), 0.05] },
      people: [],
      cat: { c: { ...CB, headYaw: 0.25 * Math.sin(c.tau * 5) }, face: "stare" },
    }),
    lens: (c, s) => ({ fit: [faceAz(CB, -80), 2, 34], pts: [...catHead(s.cat!.c, 0.2), ...around(BW(0), 0.1)], o: { pad: 0.86, face: 0.45, push: 0.1, follow: false } }),
    dof: 1.6,
  },
  S07: {
    stage: (c) => ({
      subj: ["cat"], closeUp: true, tree: { dressed: 1, baubles: 6, star: false, lit: false, swing: [0.35 * Math.sin(c.tau * 5 + 1), 0.05] },
      people: [],
      cat: { c: { ...CB, headYaw: 0.3 * Math.sin(c.tau * 5 + 0.6), headPitch: -0.1, lookX: 0.8 * Math.sin(c.tau * 5 + 0.6) }, face: "stare" },
    }),
    lens: (c, s) => ({ fit: [faceAz(CB, -50), 2, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.9, face: 0.5, push: 0.1 } }),
  },
  S08: {
    stage: (c) => ({
      subj: ["cat"], tree: { dressed: 1, baubles: 6, star: false, lit: false, swing: [0.3 * Math.sin(c.tau * 5 + 2), 0.05] },
      people: [],
      cat: { c: { ...CB, sit: 0, pitch: 0.3, loaf: 0.35, tailUp: 0.5, tailSwish: 1.2, headPitch: -0.3, z: CB.z + 0.05 * Math.sin(c.tau * 18) * 0.3 }, face: "stare" },
    }),
    lens: (c, s) => ({ fit: [faceAz(CB, -70), 6, 38], pts: [...catAll(s.cat!.c), ...around(BW(0), 0.08)], o: { pad: 0.84, face: 0.5, push: 0.08, follow: false } }),
  },
  S09: {
    stage: (c) => {
      const hit = ss(0, 0.2, c.tau);
      return {
        subj: ["cat"], tree: { dressed: 1, baubles: 6, star: false, lit: false, swing: [hit * 0.9 * Math.cos(Math.max(0, c.tau - 0.2) * 9), 0.05] },
        people: [],
        cat: { c: { ...CB, sit: 0.4, paw: hit, headPitch: -0.2 }, face: "wide" },
      };
    },
    lens: (c, s) => ({ fit: [faceAz(CB, -75), 4, 40], pts: [...catHead(s.cat!.c, 0.2), ...around(BW(0), 0.12)], o: { pad: 0.86, face: 0.5, push: 0.12, follow: false } }),
  },
  S10: {
    stage: (c) => ({
      subj: ["mother"], closeUp: true, tree: { dressed: 1, baubles: 6, star: false, lit: false },
      people: [mother(c.t, { ...MF, pitch: 0.2, armR: 1.35 + 0.08 * Math.sin(c.tau * 16), outR: 0.0, armL: 0.2, ...lookAt(MF, EYE, [CB.x, 0.3, CB.z]) }, "sly")],
    }),
    lens: (c, s) => ({ fit: [deg(MF.yaw) - 10, -4, 34], pts: [...headOf(who(s, "mother")), heldWorld(who(s, "mother").pose, "R", ADULT)], o: { pad: 0.82, face: 0.5, push: 0.1 } }),
  },
  S11: {
    stage: () => ({
      subj: ["cat"], closeUp: true, tree: { dressed: 1, baubles: 6, star: false, lit: false },
      people: [],
      cat: { c: { ...CB, sit: 1, headYaw: -0.6, headPitch: -0.35, lookY: 0.4 }, face: "bored" },
    }),
    lens: (c, s) => ({ fit: [faceAz(s.cat!.c, -5), 10, 28], pts: catHead(s.cat!.c, 0.17), o: { pad: 0.9, face: 0.5, push: 0.1 } }),
  },
  S12: {
    stage: (c) => ({
      subj: ["cat"], closeUp: true, tree: { dressed: 1, baubles: 6, star: false, lit: false, swing: [0, 0.25 * ss(0.4, 0.9, c.tau) * Math.cos((c.tau - 0.4) * 4)] },
      people: [],
      cat: { c: { ...CB, x: CB.x + 0.25, sit: 0.5, paw: ss(0.1, 0.8, c.tau), headYaw: -0.6, lookX: -1 }, face: "side" },
    }),
    lens: (c, s) => ({ fit: [faceAz(s.cat!.c, -15), 4, 34], pts: [...catHead(s.cat!.c, 0.18), ...around(BW(1), 0.08)], o: { pad: 0.86, face: 0.5, push: 0.08 } }),
  },
  S13: {
    stage: (c) => {
      const cat: CatPose = { ...CB, x: CB.x + 0.25, sit: 0.5, paw: 0.6 + 0.4 * Math.sin(c.tau * 2), headYaw: -0.6, lookX: -1 };
      return {
        subj: ["cat", "mother"], tree: { dressed: 1, baubles: 6, star: false, lit: false, swing: [0, 0.2 * Math.sin(c.tau * 3)] },
        people: [mother(c.t, { ...MF, pitch: 0.2, armR: 1.35, outR: 0, armL: 0.2, ...lookAt(MF, EYE, [cat.x, 0.3, cat.z]) }, "shock")],
        cat: { c: cat, face: "smug" },
      };
    },
    lens: (c, s) => ({ fit: [20, 8, 44], pts: [...catHead(s.cat!.c, 0.2), ...headOf(who(s, "mother"))], o: { pad: 0.84, face: 0.5, push: 0.06, follow: false } }),
  },
  S14: {
    stage: (c) => {
      const a = c.tau * 9;
      return {
        subj: ["dog"], tree: { dressed: 1, baubles: 10, star: false, lit: false },
        people: [],
        dog: { p: [1.3 + 0.18 * Math.sin(a), 0, -1.0 + 0.18 * Math.cos(a)], yaw: a + Math.PI / 2 },
        props: <Bx s={[0.03, 0.02, 0.3]} p={[1.3 + 0.18 * Math.sin(a) + Math.sin(a + Math.PI / 2) * 0.5, 0.4, -1.0 + 0.18 * Math.cos(a) + Math.cos(a + Math.PI / 2) * 0.5]} r={[0.3, a + Math.PI / 2, 0]} c="#ffe48a" e={0.4} round={0.005} />,
      };
    },
    lens: () => ({ pos: [1.6, 1.3, 1.5], look: [1.3, 0.35, -1.0], fov: 46, face: 0.5, push: 0.08 }),
  },
  S15: {
    stage: (c) => ({
      subj: ["cat"], closeUp: true, tree: { dressed: 1, baubles: 10, star: false, lit: false },
      people: [],
      cat: { c: { x: 0.35, z: -1.1, yaw: 0.6, sit: 1, tailUp: 0.2, tailSwish: 0.4, headYaw: -0.3, lookX: 1 }, face: "side" },
    }),
    lens: (c, s) => ({ fit: [faceAz(s.cat!.c, -5), 4, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.9, face: 0.5, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- the star
  S16: {
    stage: (c) => {
      const m = mother(c.t, { ...MS, armL: 2.6, armR: 2.6, outL: 0.15, outR: 0.15, headPitch: -0.6 }, "joy", MOTHER, STOOL.h);
      const put = ss(0, 0.7, c.tau);
      const h = heldWorld(m.pose, "R", ADULT);
      return {
        subj: ["mother"], tree: { ...DAY_TREE, star: put >= 1, lit: true }, stool: true, people: [m],
        props: put < 1 ? <Star p={[lerp(h[0], STAR_P[0], put), lerp(h[1], STAR_P[1], put), lerp(h[2], STAR_P[2], put)]} /> : null,
      };
    },
    lens: () => ({ pos: [2.5, 0.75, 0.6], look: [0.8, 1.7, -2.4], fov: 56, face: 0.45, push: 0.06 }),
  },
  S17: {
    stage: (c) => ({
      subj: ["mother"], closeUp: true, tree: DAY_TREE,
      people: [mother(c.t, { ...MF, armL: 0.75, armR: 0.75, outL: -0.15, outR: -0.15, ...lookAt(MF, EYE, STAR_P) }, "love")],
      hearts: [{ p: [MF.x, 1.95, MF.z - 0.1], at: 0.2 }, { p: [MF.x - 0.25, 2.05, MF.z], at: 0.75, s: 0.8 }],
    }),
    lens: (c, s) => ({ fit: [deg(MF.yaw) + 5, -6, 34], pts: headOf(who(s, "mother")), o: { pad: 0.8, face: 0.48, push: 0.07 } }),
  },
  S18: {
    stage: () => ({ subj: ["cat"], closeUp: true, tree: DAY_TREE, people: [], cat: { c: { x: 0.3, z: -1.25, yaw: 0.5, sit: 1, tailUp: 0, tailSwish: 0.8, headPitch: -0.2, earL: -0.3, earR: -0.3 }, face: "squint" } }),
    lens: (c, s) => ({ fit: [faceAz(s.cat!.c), 0, 28], pts: catHead(s.cat!.c, 0.17), o: { pad: 0.86, face: 0.5, push: 0.3 } }),
  },
  S19: {
    stage: (c) => ({ subj: ["cat"], closeUp: true, tree: DAY_TREE, people: [], cat: { c: { x: 0.45, z: -1.2, yaw: Math.PI - 0.3, sit: 1, tailUp: 0, tailSwish: 0.6, headPitch: -0.75, headYaw: 0.2 * ss(0, c.d, c.tau), lookY: 0.8 }, face: "stare" } }),
    lens: () => ({ pos: [0.2, 0.5, 0.15], look: [0.8, 1.6, -2.85], fov: 56, face: 0.5, push: 0.06 }),
    dof: 1.6,
  },
  // ---------------------------------------------------------------- 3 a.m.
  S20: {
    stage: (c) => ({
      night: true, glow: 1, subj: [], tree: NIGHT_TREE, clock: true, people: [],
      cat: { c: { x: KCAT[0], z: KCAT[2], gy: COUNTER_TOP, yaw: Math.PI / 2, sit: 0, pitch: 0.35 * Math.sin(ss(0, c.d, c.tau) * Math.PI), loaf: 0.2 * Math.sin(ss(0, c.d, c.tau) * Math.PI), tailUp: 0.9, tailSwish: 0.4, headPitch: -0.2 }, face: "blink" },
      props: <Glass u={0} />,
    }),
    lens: () => ({ pos: [-4.25, 1.45, -1.55], look: [-4.6, 1.05, -3.65], fov: 44, face: 0.5, push: 0.1 }),
    dof: 1.0,
  },
  S21: {
    stage: (c) => ({
      night: true, glow: 1, subj: ["cat"], tree: NIGHT_TREE, clock: true, people: [],
      cat: { c: { x: KCAT[0] + 0.12, z: KCAT[2], gy: COUNTER_TOP, yaw: Math.PI / 2, sit: 0.4, paw: ss(0, 0.3, c.tau), headYaw: -0.9, lookX: -1, tailUp: 0.7, tailSwish: 0.3 }, face: "bored" },
      props: <Glass u={ss(0.1, c.d, c.tau)} />,
    }),
    lens: (c, s) => ({ fit: [25, 6, 42], pts: [...catHead(s.cat!.c, 0.2), ...around(GLASS0, 0.1), [GLASS0[0], 0.2, GLASS0[2] + 0.3]], o: { pad: 0.84, face: 0.5, push: 0.08, follow: false } }),
  },
  S22: {
    stage: () => ({
      night: true, glow: 1, subj: ["cat"], closeUp: true, tree: NIGHT_TREE, people: [],
      cat: { c: { x: 0.05, z: -1.3, yaw: 0.5, sit: 1, tailUp: 0.3, tailSwish: 0.8, headPitch: -0.2, lookY: 0.3, earL: -0.2, earR: -0.2 }, face: "squint" },
    }),
    lens: (c, s) => ({ fit: [faceAz(s.cat!.c, 15), 10, 28], pts: catHead(s.cat!.c, 0.17), o: { pad: 0.9, face: 0.5, push: 0.1 } }),
  },
  S23: {
    stage: (c) => ({ night: true, glow: 1, subj: [], tree: NIGHT_TREE, people: [], cat: { c: climbing(lerp(0.45, 0.8, c.u), c.tau), face: "stare" } }),
    lens: (c, s) => ({ fit: [30, 12, 40], pts: catAll(s.cat!.c), o: { pad: 0.8, face: 0.5, push: 0.08 } }),
  },
  S24: {
    stage: (c) => ({ night: true, glow: 1, subj: [], tree: { ...NIGHT_TREE, swing: [0.2 * Math.sin(c.tau * 6), 0.15 * Math.sin(c.tau * 5)] }, people: [], cat: { c: climbing(lerp(1.05, 1.45, c.u), c.tau), face: "stare" } }),
    lens: (c, s) => ({ fit: [-30, -10, 40], pts: catAll(s.cat!.c), o: { pad: 0.8, face: 0.5, push: 0.08 } }),
  },
  S25: {
    stage: (c) => ({ night: true, glow: 1, subj: [], tree: { ...NIGHT_TREE, wobble: 0.06 * Math.sin(c.tau * 7) }, people: [], cat: { c: climbing(1.55, c.tau * 0.2), face: "stare" } }),
    lens: () => ({ pos: [0.95, 1.2, 1.6], look: [0.8, 1.1, -2.85], fov: 50, face: 0.5, push: 0.05 }),
  },
  S26: {
    stage: (c) => {
      const cp = climbing(1.55, 0, { walk: 0, stride: 0, paw: 1 });
      return { night: true, glow: 1, subj: [], closeUp: true, tree: { ...NIGHT_TREE, wobble: 0.03 * Math.sin(c.tau * 7) }, people: [], cat: { c: { ...cp, headPitch: 0.5, headYaw: 0.5 * ss(0.1, 0.4, c.tau) }, face: "wide" } };
    },
    lens: (c, s) => ({ fit: [-20, 10, 32], pts: catHead(s.cat!.c, 0.22), o: { pad: 0.86, face: 0.5, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- the top
  S27: {
    stage: (c) => {
      const up = ss(0, 0.5, c.tau);
      return { night: true, glow: 1, subj: ["cat"], tree: NIGHT_TREE, people: [], cat: { c: onTop({ sit: 0.3, air: 0, gy: TOPW[1] - 0.35 * (1 - up), z: TOPW[2] + 0.12, headYaw: -0.3 }), face: "smug" } };
    },
    lens: (c, s) => ({ fit: [10, 6, 36], pts: [...catHead(s.cat!.c, 0.2), ...around(STAR_P, 0.14)], o: { pad: 0.84, face: 0.5, push: 0.08, follow: false } }),
  },
  S28: {
    stage: (c) => {
      const hit = ss(0.1, 0.3, c.tau), fall = ss(0.3, c.d, c.tau);
      return {
        night: true, glow: 1, subj: ["cat"], tree: { ...NIGHT_TREE, star: false }, people: [],
        cat: { c: onTop({ sit: 0.3, z: TOPW[2] + 0.12, paw: hit, headYaw: -0.4 }), face: "smug" },
        props: <Star p={[STAR_P[0] - 0.3 * fall, STAR_P[1] - 1.9 * fall * fall, STAR_P[2] + 0.2 * fall]} r={[0, 0, 4 * fall]} />,
      };
    },
    lens: (c, s) => ({ fit: [-15, 4, 40], pts: [...catHead(s.cat!.c, 0.2), ...around(STAR_P, 0.2)], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S29: {
    stage: (c) => ({ night: true, glow: 1, subj: ["cat"], tree: { ...NIGHT_TREE, star: false }, people: [], cat: { c: onTop({ tailUp: 0.6 * ss(0, 0.5, c.tau) }), face: "content" } }),
    lens: (c, s) => ({ fit: [0, 4, 38], pts: [...catAll(s.cat!.c), treeW([0, TOP_Y - 0.4, 0.3])], o: { pad: 0.84, face: 0.5, push: 0.08 } }),
  },
  S30: {
    stage: (c) => ({ night: true, glow: 1, subj: ["cat"], tree: { ...NIGHT_TREE, star: false }, people: [], cat: { c: onTop({ headPitch: -0.15, tailUp: 0.7, tailSwish: 0.3 }), face: "smug" } }),
    lens: () => ({ pos: [1.55, 1.2, -0.55], look: [0.8, 2.35, -2.85], fov: 40, face: 0.45, push: 0.05 }),
  },
  S31: {
    stage: (c) => ({ night: true, glow: 1, subj: ["cat"], closeUp: true, tree: { ...NIGHT_TREE, star: false }, people: [], cat: { c: onTop({ tailUp: 0.7 }), face: c.tau > 0.5 && c.tau < 1.0 ? "blink" : "smug" } }),
    lens: (c, s) => ({ fit: [-10, -8, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.88, face: 0.5, push: 0.08 } }),
  },
  // ---------------------------------------------------------------- the fall
  S32: {
    stage: (c) => {
      const tip = FALL.tip * Math.pow(ss(0.1, c.d + 0.25, c.tau), 2);
      return { night: true, glow: 1, subj: ["cat"], tree: { ...NIGHT_TREE, star: false, tip, lift: FALL.lift * ss(0.6, 1, tip / FALL.tip) }, people: [], cat: { c: onTop({ earL: -0.3, earR: -0.3, tailUp: 1 }, tip), face: "wide" } };
    },
    lens: () => ({ pos: [3.4, 1.3, 0.9], look: [0.8, 1.2, -2.0], fov: 54, face: 0.5, push: 0.03 }),
  },
  S33: {
    stage: (c) => ({ night: true, glow: 1, subj: ["cat"], wreck: true, tree: WRECK_TREE, people: [], cat: wrecked(c.t), dog: { p: DOGW, yaw: -0.6 } }),
    lens: (c, s) => ({ fit: [35, 20, 46], pts: [...catAll(s.cat!.c), ...treeAll(FALL.tip, FALL.lift)], o: { pad: 0.8, face: 0.5, push: 0.06, follow: false } }),
  },
  S34: {
    stage: (c) => ({ night: true, glow: 1, subj: [], wreck: true, tree: WRECK_TREE, people: [], cat: wrecked(c.t), dog: { p: DOGW, yaw: -0.6 } }),
    lens: () => ({ pos: [1.0, 3.0, -0.4], look: [0.95, 0, -1.6], fov: 58, face: 0.5, push: 0.06 }),
  },
  S35: {
    stage: (c) => ({ night: true, glow: 1, subj: ["dog"], wreck: true, tree: WRECK_TREE, people: [], cat: wrecked(c.t), dog: { p: DOGW, yaw: -0.6 + 0.2 * Math.sin(c.tau * 4) } }),
    lens: (c, s) => ({ fit: [-10, 8, 36], pts: dogAll(s.dog!), o: { pad: 0.84, face: 0.5, push: 0.08 } }),
  },
  S36: {
    stage: (c) => ({ night: true, glow: 1, subj: ["cat"], closeUp: true, wreck: true, tree: WRECK_TREE, people: [], cat: { c: { ...WCAT, headPitch: 0.05 }, face: "bored" } }),
    lens: (c, s) => ({ fit: [faceAz(WCAT), 4, 30], pts: [...catHead(WCAT, 0.2)], o: { pad: 0.86, face: 0.52, push: 0.1 } }),
  },
  S37: {
    stage: (c) => {
      const pop = ss(0, 0.35, c.tau);
      return { night: true, glow: 1, subj: ["dog"], wreck: true, tree: WRECK_TREE, people: [], cat: wrecked(c.t), dog: { p: [lerp(1.45, 1.55, pop), 0.06 * Math.abs(Math.sin(c.tau * 8)), lerp(-1.95, -1.45, pop)], yaw: -0.35 } };
    },
    lens: (c, s) => ({ fit: [-25, 6, 34], pts: dogHead(s.dog!), o: { pad: 0.8, face: 0.5, push: 0.1, follow: false } }),
  },
  // ---------------------------------------------------------------- Mother
  S38: {
    stage: (c) => {
      const run = 1 - ss(0, 0.5, c.tau);
      return {
        night: true, glow: 1, subj: ["mother"], wreck: true, tree: WRECK_TREE, cat: wrecked(c.t), dog: { p: DOGW, yaw: -0.6 },
        people: [motherPJ(c.t, { x: MN.x - 0.8 * run, z: MN.z + 0.5 * run, armL: 0.6, armR: 0.6, outL: 0.6, outR: 0.6, legL: 0.4 * Math.sin(c.tau * 14) * run, legR: -0.4 * Math.sin(c.tau * 14) * run }, "shock")],
      };
    },
    lens: (c, s) => ({ fit: [deg(MN.yaw) - 20, 6, 40], pts: upperOf(who(s, "mother")), o: { pad: 0.8, face: 0.48, push: 0.08 } }),
  },
  S39: {
    stage: () => ({ night: true, glow: 1, subj: ["cat"], closeUp: true, wreck: true, tree: WRECK_TREE, people: [], cat: { c: { ...WCAT, headYaw: -0.5, headPitch: -0.1, lookX: -0.8 }, face: "content" } }),
    lens: (c, s) => ({ fit: [faceAz(s.cat!.c, 20), 6, 30], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.86, face: 0.5, push: 0.08 } }),
  },
  S40: {
    stage: () => ({ night: true, glow: 1, subj: ["cat"], wreck: true, tree: WRECK_TREE, people: [], cat: { c: { ...WCAT, tailSwish: 0 }, face: "stare" } }),
    lens: (c, s) => ({ fit: [5, 2, 36], pts: [...catAll(s.cat!.c), ...around(WRAP_AT, 0.3)], o: { pad: 0.84, face: 0.5, push: 0.06 } }),
  },
  S41: {
    stage: (c) => ({
      night: true, glow: 1, subj: ["mother"], wreck: true, tree: WRECK_TREE, cat: { c: { ...WCAT, tailSwish: 0 }, face: "stare" }, dog: { p: DOGW, yaw: -0.6 },
      people: [motherPJ(c.t, { armL: 0.6, armR: 0.6, outL: 0.4, outR: 0.4, ...lookAt(MN, EYE, [WCAT.x, 0.3, WCAT.z]) }, "shock")],
    }),
    lens: () => ({ pos: [2.35, 1.15, 1.6], look: [0.2, 0.75, -0.55], fov: 50, face: 0.5, push: 0.05 }),
  },
  S42: {
    stage: (c) => {
      const melt = ss(0.2, 0.8, c.tau);
      return {
        night: true, glow: 1, subj: ["mother"], closeUp: true, wreck: true, tree: WRECK_TREE, cat: wrecked(c.t),
        people: [motherPJ(c.t, { armL: 0.6 + 0.3 * melt, armR: 0.6 + 0.3 * melt, outL: 0.4 - 0.5 * melt, outR: 0.4 - 0.5 * melt, ...lookAt(MN, EYE, [WCAT.x, 0.3, WCAT.z]) }, melt > 0.5 ? "love" : "shock")],
        hearts: [{ p: [MN.x + 0.2, 1.9, MN.z + 0.1], at: 0.55 }],
      };
    },
    lens: (c, s) => ({ fit: [deg(MN.yaw) + 15, 2, 32], pts: headOf(who(s, "mother")), o: { pad: 0.8, face: 0.5, push: 0.08 } }),
  },
  S43: {
    stage: (c) => {
      const m = motherPJ(c.t, { armR: 1.45, outR: 0.05, armL: 1.3, outL: -0.1, ...lookAt(MN, EYE, [WCAT.x, 0.3, WCAT.z]) }, "joy");
      const ph = phoneAt(m);
      const k = c.tau > 0.55 ? Math.max(0, 1 - (c.tau - 0.55) / 0.2) : 0;
      return {
        night: true, glow: 1, subj: ["mother"], wreck: true, tree: WRECK_TREE, cat: wrecked(c.t), people: [m],
        props: <Phone p={ph} r={[-1.4, MN.yaw, 0]} />, flash: { p: [ph[0] + Math.sin(MN.yaw) * 0.05, ph[1], ph[2] + Math.cos(MN.yaw) * 0.05], k },
      };
    },
    lens: (c, s) => ({ fit: [deg(MN.yaw) + 30, 4, 38], pts: [...headOf(who(s, "mother")), phoneAt(who(s, "mother"))], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S44: {
    stage: (c) => {
      const m = motherPJ(c.t, { x: MN.x + 0.45, z: MN.z - 0.05, pitch: 0.45, armR: 1.4, outR: 0.05, armL: 1.25, outL: -0.1, headPitch: 0.2 }, "joy");
      const ph = phoneAt(m);
      const k = 0.6 * Math.max(0, 1 - ((c.tau * 3.2) % 1) / 0.3);
      return {
        night: true, glow: 1, subj: ["cat"], wreck: true, tree: WRECK_TREE, cat: { c: { ...WCAT, headYaw: -0.4, lookX: -0.6 }, face: "bored" }, people: [m],
        props: <Phone p={ph} r={[-1.4, MN.yaw, 0]} />, flash: { p: [ph[0] + Math.sin(MN.yaw) * 0.05, ph[1], ph[2] + Math.cos(MN.yaw) * 0.05], k },
      };
    },
    lens: (c, s) => ({ fit: [faceAz(s.cat!.c, 40), 8, 44], pts: [...catAll(s.cat!.c), ...headOf(who(s, "mother"))], o: { pad: 0.82, face: 0.5, push: 0.06, follow: false } }),
  },
  // ---------------------------------------------------------------- the card (day)
  S45: {
    stage: () => ({ subj: [], tree: DAY_TREE, card: true, phone: false, people: [] }),
    lens: () => ({ pos: [2.6, 0.75, -0.55], look: [CARD.p[0], CARD.p[1] + 0.22, CARD.p[2]], fov: 34, face: 0.5, push: 0.1 }),
    dof: 1.6,
  },
  S46: {
    stage: () => ({ subj: [], tree: DAY_TREE, card: true, phone: false, people: [] }),
    lens: () => ({ pos: [2.68, 0.72, -1.2], look: [CARD.p[0] + 0.07, CARD.p[1] + 0.32, CARD.p[2]], fov: 30, face: 0.5, push: 0.12 }),
    dof: 1.8,
  },
  S47: {
    stage: () => ({ subj: ["cat"], closeUp: true, tree: DAY_TREE, card: true, phone: false, people: [], cat: { c: { x: 3.3, z: -1.25, yaw: -0.4, sit: 1, tailUp: 0.6, tailSwish: 0.4, headYaw: 0.25 }, face: "smug" } }),
    lens: (c, s) => ({ fit: [faceAz(s.cat!.c, -10), 2, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.88, face: 0.5, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- the next day
  S48: {
    stage: (c) => {
      const up = ss(0.2, 1.6, c.tau);
      return {
        subj: ["mother"], tree: { dressed: 1, star: false, lit: false, tip: 0.55 * (1 - up) },
        people: [mother(c.t, { ...MT, pitch: 0.35 - 0.2 * up, armL: 1.6, armR: 1.6, outL: 0.05, outR: 0.05, headPitch: -0.2 }, "happy")],
      };
    },
    lens: (c, s) => ({ fit: [deg(MT.yaw) + 85, 8, 48], pts: [...treeAll(0.3), ...headOf(who(s, "mother"))], o: { pad: 0.84, face: 0.5, push: 0.06, follow: false } }),
  },
  S49: {
    stage: (c) => {
      const u = ss(0.1, 1.2, c.tau);
      const m = mother(c.t, { ...MS, armL: lerp(1.5, 2.6, u), armR: lerp(1.5, 2.6, u), outL: 0.05, outR: 0.05, headPitch: -0.55 }, "love", MOTHER, STOOL.h);
      const hl = heldWorld(m.pose, "L", ADULT), hr = heldWorld(m.pose, "R", ADULT);
      const mid: V3 = [(hl[0] + hr[0]) / 2, (hl[1] + hr[1]) / 2, (hl[2] + hr[2]) / 2];
      const top = treeW([0, TOP_Y, 0]);
      const k = ss(0.6, 1, u);
      return {
        subj: ["cat"], tree: { dressed: 1, star: false, lit: true }, stool: true, people: [m],
        cat: { c: { x: lerp(mid[0], top[0], k), z: lerp(mid[2] - 0.12, top[2], k), gy: lerp(mid[1] - 0.15, top[1], k), yaw: 0, sit: 1, tailUp: 0.1, tailSwish: 0.3 }, face: "content" },
      };
    },
    lens: () => ({ pos: [2.7, 1.75, -1.25], look: [0.8, 1.9, -2.5], fov: 50, face: 0.45, push: 0.05 }),
  },
  S50: {
    stage: (c) => ({
      subj: ["cat", "mother"], tree: { dressed: 1, star: false, lit: true }, people: [mother(c.t, { ...MF, armL: 0.75, armR: 0.75, outL: -0.15, outR: -0.15, ...lookAt(MF, EYE, TOPW) }, "love")],
      cat: { c: onTop({ tailUp: 0.7 }), face: "smug" }, dog: { p: [0.05, 0, -1.4], yaw: Math.PI - 0.4 },
      hearts: [{ p: [MF.x, 1.95, MF.z - 0.1], at: 0.4 }],
    }),
    lens: () => ({ pos: [0.0, 0.95, 1.4], look: [1.0, 1.35, -2.4], fov: 54, face: 0.5, push: 0.05 }),
  },
  S51: {
    stage: (c) => ({ subj: ["cat"], closeUp: true, tree: { dressed: 1, star: false, lit: true }, people: [], cat: { c: onTop({ tailUp: 0.7, headRoll: 0.05 * Math.sin(c.tau) }), face: c.tau > 0.95 && c.tau < 1.35 ? "blink" : "smug" } }),
    lens: (c, s) => ({ fit: [5, -4, 30], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.88, face: 0.5, push: 0.12 } }),
  },
  // ---------------------------------------------------------------- next year
  S52: {
    stage: (c) => {
      const turn = ss(0.6, 0.85, c.tau);
      return {
        subj: ["cat"], closeUp: true, tree: { dressed: 1, star: false, lit: true }, turkey: true, phone: false, people: [],
        cat: { c: { x: 2.95, z: -1.72, gy: HOME.table.s[1], yaw: -Math.PI / 2, sit: 1, tailUp: 0.5, tailSwish: 0.7, headYaw: lerp(0, -1.05, turn), lookX: lerp(0.2, -1, turn), headPitch: 0.2 * (1 - turn) }, face: turn > 0.5 ? "smug" : "stare" },
      };
    },
    lens: (c, s) => ({ fit: [-35, 10, 40], pts: [...catHead(s.cat!.c, 0.2), ...around([TURKEY[0], TURKEY[1] + 0.12, TURKEY[2]], 0.22)], o: { pad: 0.84, face: 0.5, push: 0.08, follow: false } }),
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
  const tr = stg.tree;
  const glowAt = tr ? treeW([0, 1.0, 0.9], tr.tip ?? 0, tr.lift ?? 0) : TREE.p;
  const flashK = stg.flash?.k ?? 0;
  const world = (
    <>
      {tr ? <ChristmasTree t={t} {...tr} /> : null}
      {tr && (tr.dressed ?? 1) > 0 && (tr.baubles ?? 99) >= 10 ? <Gifts /> : null}
      {stg.glow ? <pointLight position={glowAt} intensity={5 * stg.glow} distance={5.5} decay={1.6} color="#ffb070" /> : null}
      {stg.stool ? <Stool /> : null}
      {stg.clock ? <Clock p={CLOCK_P} text="3:00" /> : null}
      {stg.card ? <XmasCard /> : null}
      {stg.turkey ? <Turkey /> : null}
      {stg.wreck ? <><FloorBaubles /><Star p={[1.35, 0.04, -0.3]} r={[-Math.PI / 2, 0, 0.4]} glow={0.9} /><LightWrap c={WRAP_AT} t={t} /></> : null}
      {stg.flash ? <Flash p={stg.flash.p} k={stg.flash.k} /> : null}
      {stg.props}
      {(stg.hearts ?? []).map((h, k) => <Heart key={k} p={h.p} u={(tau - h.at) / 0.9} s={h.s} />)}
      {stg.people.map((a) => <Blocky key={a.key} pose={a.pose} look={a.look} emotion={a.emo} blink={a.blink ?? autoBlink(t, a.seed)} scale={a.s} />)}
      {stg.cat ? <Cat c={stg.cat.c} face={stg.cat.face} t={t} shadow={(stg.cat.c.air ?? 0) === 0} /> : null}
      {stg.dog ? <Dog p={stg.dog.p} yaw={stg.dog.yaw} t={t} /> : null}
    </>
  );
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View mood={mood} cam={cam} t={t} blur={spec.dof ?? 1.2} sky={false}>
        <Home t={t} night={!!stg.night} phone={stg.phone ?? true}>{world}</Home>
      </View>
      {flashK > 0.01 ? <AbsoluteFill style={{ background: "#ffffff", opacity: 0.35 * flashK }} /> : null}
      {captions && ready ? <PopCaptions chunks={CHUNKS} t={tc} until={CAP_UNTIL} /> : null}
    </AbsoluteFill>
  );
};
