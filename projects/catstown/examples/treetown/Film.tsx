// "In This Town, Everyone Grew on a Tree... Except Me": 49 shots, hard cuts on the words (plan.gen.ts, locked to
// the voice), a push-in inside every shot. Each shot stages its own actors and props as pure functions of the time
// inside the shot (tau) and frames them with a lens (C: placed, F: auto-fit around what must be seen).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SUB, subFrame, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { makeChunks } from "../engine/core/captions";
import { PopCaptions } from "../library/PopCaptions";
import { Blocky } from "../blocky/Blocky";
import type { Held, Look } from "../blocky/Blocky";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { ss } from "../blocky/motion";
import { base, blinkAt, facePoint, GRASS_SINK, sit, walk } from "../library/characters";
import { alivePose } from "../library/acting";
import { Sandwich } from "../library/props";
import { DURATION, SHOTS, WORDS } from "../plan.gen";
import { ADULTS, BABY, DAD, fall, HERO, IVY, IVY_FALL, KEVIN, KIDS, MOM, PIP, PIP_BALD, PIP_FALL } from "./cast";
import { moodOf } from "./moods";
import { Basket, Bird, Dog, Frame, Hole, Ladder, Moon, Nest, Pod, Rain, Schoolyard, SCHOOL, Shovel, TOWN, TREE, TreeStreet, WateringCan } from "./town";
import type { TreeState } from "./town";
import { Fit } from "./fit";
import type { FitOpts } from "./fit";

export const FILM_FRAMES = DURATION;
const FPS = 30;

// ------------------------------------------------------------------ places in the world
const HOME_TREE: V3 = [TOWN.xs[TOWN.home] - 1.2, 0, TOWN.treeZ]; // Max's family tree
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const TOP_LIMB = add(HOME_TREE, [TREE.top[0], TREE.top[1] - 0.12, TREE.top[2]]);
const TWIG = add(HOME_TREE, [TREE.twig[0] - 0.05, TREE.twig[1] + 0.0, TREE.twig[2]]);
const NB_TREE: V3 = [TOWN.xs[1] - 1.2, 0, TOWN.treeZ]; // the neighbours' tree (the pod-picking)
const NB_POD = add(NB_TREE, [1.2, 2.0, 0.9]);
const PORCH: V3 = [TOWN.xs[TOWN.home] + 2.1, 0.16, TOWN.houseZ + 0.45];
const PLANT: V3 = [0.9, 0, -5.5]; // where Max plants himself

// ------------------------------------------------------------------ actors
type Item = { key: string; look: Look; pose: Pose; emo: Emotion; s: number; held?: Held; seed: number; extra?: React.ReactNode };
const K = { hero: 0.82, kid: 1.0, adult: 1.18, kevin: 1.12, baby: 0.42 };
/** an actor standing at (x, z) facing yaw, alive (breathing, sway), with pose overrides */
const stand = (key: string, look: Look, x: number, z: number, yaw: number, s: number, t: number, o: Partial<Pose> = {}, emo: Emotion = "happy", seed = 1, w = 1, held?: Held, y = 0): Item => {
  const p = base(x, z, yaw, s, o, GRASS_SINK);
  return { key, look, pose: alivePose({ ...p, y: p.y + y }, t, seed, w), emo, s, held, seed };
};
const ARMS_OUT: Partial<Pose> = { outL: 1.45, outR: 1.45, armL: 0.08, armR: 0.08, headPitch: -0.42 };
const BRANCHY: Partial<Pose> = { outL: 1.25, outR: 1.25, armL: -0.25, armR: -0.25 };
const yawTo = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
const lookUp = (a: number): Partial<Pose> => ({ headPitch: -a });

// props in hands
const H = {
  sandwich: (): Held => ({ side: "R", node: <group position={[0, 0.03, 0.1]} rotation={[0.3, 0, 0]}><Sandwich /></group> }),
  basket: (): Held => ({ side: "R", node: <group position={[-0.18, -0.05, 0.22]}><Basket /></group> }),
  basketFull: (): Held => ({ side: "R", node: <group position={[-0.18, -0.05, 0.22]}><Basket full /></group> }),
  shovel: (): Held => ({ side: "R", node: <group position={[0, -0.05, 0.05]}><Shovel /></group> }),
  can: (tip: number, t: number): Held => ({ side: "R", node: <group position={[0, -0.05, 0.12]} rotation={[0, -Math.PI / 2, 0]}><WateringCan tip={tip} t={t} /></group> }),
  photo: (): Held => ({ side: "R", node: <group position={[0, 0.25, 0.06]} rotation={[0, Math.PI, 0]}><Frame p={[0, 0.27, 0]} who="LILY" skin="#f0c8a0" ribbon={0.001} /></group> }),
  mug: (): Held => ({ side: "R", node: <group position={[0, 0.02, 0.06]}><mesh><cylinderGeometry args={[0.05, 0.045, 0.11, 12]} /><meshStandardMaterial color="#f4f0e8" /></mesh></group> }),
};

// ------------------------------------------------------------------ framing helpers
const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const body = (a: Item): V3[] => { const p = a.pose, s = a.s; const g = p.y - (0.5 - 0.0) * s; return box([p.x - 0.32 * s, g, p.z - 0.3 * s], [p.x + 0.32 * s, p.y + 1.18 * s, p.z + 0.3 * s]); };
const upper = (a: Item): V3[] => { const p = a.pose, s = a.s; return box([p.x - 0.32 * s, p.y - 0.05 * s, p.z - 0.25 * s], [p.x + 0.32 * s, p.y + 1.18 * s, p.z + 0.25 * s]); };
const head = (a: Item): V3[] => { const f = facePoint(a.pose, a.s), r = 0.17 * a.s; return box([f[0] - r, f[1] - r * 1.1, f[2] - r], [f[0] + r, f[1] + r * 1.2, f[2] + r]); };
const around = (c: V3, r: number): V3[] => box([c[0] - r, c[1] - r, c[2] - r], [c[0] + r, c[1] + r, c[2] + r]);

// ------------------------------------------------------------------ the shots
type Ctx = { t: number; tau: number; d: number; u: number };
type Stage = { place: "street" | "school"; actors: Item[]; props?: React.ReactNode; st?: TreeState; sun?: number; autumn?: boolean; night?: boolean; rain?: boolean; moon?: V3 };
type Lens = { pos: V3; look: V3; fov: number; face?: number; push?: number } | { fit: [number, number, number]; pts: V3[]; o?: FitOpts };
type Shot = { stage: (c: Ctx) => Stage; lens: (c: Ctx, s: Stage) => Lens; dof?: number };

const hero = (c: Ctx, x: number, z: number, yaw: number, o: Partial<Pose> = {}, emo: Emotion = "sly", held?: Held, y = 0) => stand("hero", HERO, x, z, yaw, K.hero, c.t, o, emo, 3, 1, held, y);
const by = (s: Stage, k: string) => s.actors.find((a) => a.key === k)!;
/** neighbours in the street wide shots: a dad watering his tree, a mom hugging hers */
const neighbours = (c: Ctx): Item[] => [
  stand("n0", ADULTS[0], TOWN.xs[3] - 0.2, TOWN.treeZ + 1.6, yawTo([TOWN.xs[3] - 0.2, 0, TOWN.treeZ + 1.6], [TOWN.xs[3] - 1.2, 0, TOWN.treeZ]), K.adult, c.t, { armR: 0.9 }, "happy", 5, 1, H.can(1, c.t)),
  stand("n1", ADULTS[1], TOWN.xs[1] + 0.3, TOWN.treeZ + 1.2, yawTo([TOWN.xs[1] + 0.3, 0, TOWN.treeZ + 1.2], [TOWN.xs[1] - 1.2, 0, TOWN.treeZ]), K.adult, c.t, {}, "love", 6),
];
/** the class in a row on the grass (Max in the middle, index 3) */
const ROW = (i: number): [number, number] => [SCHOOL.row.x0 + i * SCHOOL.row.dx, SCHOOL.row.z];
const classRow = (c: Ctx, o: (i: number) => Partial<Pose>, emo: Emotion, autumn = false, skipHero = true): Item[] =>
  [0, 1, 2, 4, 5, 6].filter((i) => !(skipHero && i === 3)).map((i, k) => {
    const look = i === 2 ? (autumn ? IVY_FALL : IVY) : i === 4 ? (autumn ? PIP_FALL : PIP) : autumn ? fall(KIDS[k % KIDS.length]) : KIDS[k % KIDS.length];
    const [x, z] = ROW(i);
    return stand(`k${i}`, look, x, z, 0, K.kid, c.t, o(i), emo, 10 + i);
  });
const SUN_POSE = (i: number): Partial<Pose> => ({ ...ARMS_OUT, headPitch: -0.5 - 0.04 * (i % 2) });
const lerpV = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const HOME_SPOT: V3 = [-0.4, 0, -5.3]; // under the frames

const SPECS: Record<string, Shot> = {
  // ---- the rule
  S001: {
    stage: (c) => ({ place: "street", actors: [hero(c, TOWN.xs[3] - 1.0, -4.3, 0.05, {}, "sly")] }),
    lens: (c, s) => ({ fit: [6, 8, 46], pts: [...upper(by(s, "hero")), add([TOWN.xs[3] - 1.2, 0, TOWN.treeZ], [-1.3, 2.4, 0.95]), add([TOWN.xs[3] - 1.2, 0, TOWN.treeZ], [1.55, 2.6, 0.7])], o: { pad: 0.8, face: 0.48, push: 0.1 } }),
  },
  S002: {
    stage: (c) => ({ place: "street", actors: [...neighbours(c), hero(c, -0.2, -3.9, 0.1)] }),
    lens: () => ({ pos: [4.0, 4.2, 9.5], look: [0.5, 2.6, -7.0], fov: 52, face: 0.45, push: 0.05 }),
  },
  S003: {
    stage: (c) => ({ place: "street", actors: [hero(c, -0.2, -3.9, 0.0, { headPitch: 0.02 }, "sly")] }),
    lens: (c, s) => ({ fit: [0, 3, 30], pts: head(by(s, "hero")), o: { pad: 0.55, face: 0.46, push: 0.12 } }),
    dof: 2.2,
  },
  S004: {
    stage: (c) => ({ place: "street", actors: neighbours(c) }),
    lens: (c) => ({ pos: [12 - 6 * c.u, 3.3, 1.6], look: [6 - 6 * c.u, 2.3, -7.6], fov: 50, face: 0.45, push: 0.0 }),
  },
  S005: {
    stage: (c) => {
      const tx = TOWN.xs[3] - 1.2;
      const sw = Math.sin(c.t * 3) * 0.12;
      return { place: "street", actors: [
        stand("hugmom", ADULTS[1], tx + 0.05, TOWN.treeZ + 0.78, Math.PI, K.adult, c.t, { outL: 0.95, outR: 0.95, armL: 1.35, armR: 1.35, headYaw: 0.6, sway: 0.06 }, "love", 7),
        stand("hang", KIDS[0], tx + 1.25, TOWN.treeZ + 0.62, 0.3, 0.85, c.t, { armL: Math.PI - 0.1, armR: Math.PI - 0.1, outL: 0.12, outR: 0.12, legL: sw, legR: sw, pitch: sw * 0.5 }, "joy", 8, 0.3, undefined, 1.05),
      ] };
    },
    lens: () => ({ fit: [38, 8, 46], pts: [add([TOWN.xs[3] - 1.2, 0, TOWN.treeZ], [-0.6, 0.1, 0.9]), add([TOWN.xs[3] - 1.2, 0, TOWN.treeZ], [1.6, 3.0, 0.9])], o: { pad: 0.8, face: 0.5 } }),
  },
  S006: {
    stage: (c) => ({ place: "street", actors: [], st: { ripe: ss(0, c.d * 0.8, c.tau) } }),
    lens: () => ({ fit: [20, 6, 34], pts: around(NB_POD, 0.42), o: { pad: 0.6, face: 0.48, push: 0.14 } }),
    dof: 2.6,
  },
  S007: {
    stage: (c) => {
      const lad: V3 = [NB_POD[0] - 0.1, 0, NB_POD[2] + 0.85];
      return { place: "street", st: { ripe: 1 }, props: <Ladder p={lad} yaw={Math.PI} />, actors: [
        stand("ndad", DAD, lad[0], lad[2] - 0.05, Math.PI, K.adult, c.t, { armR: 2.6 + 0.2 * ss(0, c.d, c.tau), armL: 0.3, headPitch: -0.5 }, "curious", 11, 1, undefined, 1.6),
        stand("nmom", MOM, lad[0] + 1.1, lad[2] + 0.35, yawTo([lad[0] + 1.1, 0, lad[2] + 0.35], NB_POD), K.adult, c.t, { armL: 0.9, armR: 0.9, outL: 0.0, outR: 0.0, headPitch: -0.45 }, "joy", 12, 1, H.basket()),
      ] };
    },
    lens: (c, s) => ({ fit: [35, 8, 44], pts: [...body(by(s, "ndad")), ...body(by(s, "nmom")), ...around(NB_POD, 0.3)], o: { pad: 0.82, face: 0.5 } }),
  },
  S008: {
    stage: (c) => {
      const lad: V3 = [NB_POD[0] - 0.1, 0, NB_POD[2] + 0.85];
      const momP: V3 = [lad[0] + 1.1, 0, lad[2] + 0.35];
      const mom = stand("nmom", MOM, momP[0], momP[2], yawTo(momP, NB_POD), K.adult, c.t, { armL: 0.9, armR: 0.9, outL: 0, outR: 0, headPitch: 0.25 }, c.tau > 0.35 ? "joy" : "shock", 12, 1, c.tau > 0.38 ? H.basketFull() : H.basket());
      const u = ss(0.05, 0.38, c.tau);
      const fallP = lerpV(NB_POD, add(momP, [-0.15, 1.2, 0.0]), u);
      return { place: "street", st: { ripe: 1, podPicked: true }, props: <><Ladder p={lad} yaw={Math.PI} />{c.tau < 0.38 ? <Pod p={[fallP[0], fallP[1] + 0.25 * Math.sin(Math.PI * u), fallP[2]]} ripe={1} stem={0.05} spin={c.tau * 9} /> : null}</>, actors: [
        stand("ndad", DAD, lad[0], lad[2] - 0.05, Math.PI, K.adult, c.t, { armR: 2.4, headPitch: 0.2 }, "joy", 11, 1, undefined, 1.6), mom] };
    },
    lens: (c, s) => ({ fit: [-25, 10, 44], pts: [...upper(by(s, "nmom")), ...upper(by(s, "ndad"))], o: { pad: 0.82, face: 0.48, follow: false } }),
  },
  // ---- school: leaves in their hair
  S009: {
    stage: (c) => ({ place: "school", actors: [0, 1, 2, 3, 4].map((i) => ({ ...walk(-2.4 + i * 1.2 + (i % 2) * 0.3, 3.0 + (i % 3) * 0.9, Math.PI, c.t, 0, 1.1, K.kid, {}, GRASS_SINK), k: i })).map(({ k, ...p }) => ({ key: `w${k}`, look: [IVY, PIP, KIDS[1], KIDS[3], KIDS[4]][k], pose: p as Pose, emo: "happy" as Emotion, s: K.kid, seed: 20 + k })) }),
    lens: () => ({ pos: [0.5, 1.1, 7.5], look: [0, 1.35, 1.0], fov: 44, face: 0.45, push: 0.06 }),
  },
  S010: {
    stage: (c) => ({ place: "school", actors: [stand("ivy", IVY, 0, 0.5, 0.25, K.kid, c.t, { armR: 2.6 + 0.3 * Math.sin(c.tau * 3), outR: 0.6, headYaw: -0.2, sway: 0.08 }, "love", 21)] }),
    lens: (c, s) => ({ fit: [10, 4, 32], pts: head(by(s, "ivy")), o: { pad: 0.6, face: 0.45, push: 0.1 } }),
    dof: 2.4,
  },
  S011: {
    stage: (c) => ({ place: "school", autumn: true, actors: [0, 1, 2, 4, 5].map((i, k) => stand(`a${i}`, k === 1 ? IVY_FALL : k === 3 ? PIP_FALL : fall(KIDS[k]), -2.6 + k * 1.3, 0.4 + (k % 2) * 0.7, 0.1 * (k - 2), K.kid, c.t, {}, "happy", 30 + k)) }),
    lens: () => ({ pos: [0.3, 1.4, 6.5], look: [0, 1.3, 0.6], fov: 46, face: 0.45, push: 0.07 }),
  },
  S012: {
    stage: (c) => ({ place: "school", autumn: true, actors: [stand("ivy", IVY_FALL, 0, 0.5, 0.1, K.kid, c.t, { headPitch: -0.45, armR: 2.3 + 0.2 * Math.sin(c.tau * 8), outR: 0.5 }, "shock", 21)] }),
    lens: (c, s) => ({ fit: [5, -4, 32], pts: head(by(s, "ivy")), o: { pad: 0.58, face: 0.5, push: 0.08 } }),
    dof: 2.4,
  },
  S013: {
    stage: (c) => {
      const shake = Math.sin(c.tau * 38) * 0.35 * ss(0.1, 0.3, c.tau) * (1 - ss(1.0, 1.3, c.tau));
      return { place: "school", autumn: true, props: <Shed t={c.t} tau={c.tau} c={[0, 1.6, 0.5]} />, actors: [stand("pip", c.tau > 0.7 ? PIP_BALD : PIP_FALL, 0, 0.5, 0.0, K.kid, c.t, { headYaw: shake, sway: shake * 0.3 }, "joy", 22)] };
    },
    lens: (c, s) => ({ fit: [-12, 6, 40], pts: upper(by(s, "pip")), o: { pad: 0.7, face: 0.46, push: 0.08 } }),
  },
  S014: {
    stage: (c) => ({ place: "school", autumn: true, actors: [stand("pip", PIP_BALD, 0.45, 0.5, -0.25, K.kid, c.t, {}, "joy", 22), hero(c, -0.45, 0.6, 0.3, { armL: 1.9, outL: -0.2, headPitch: 0.15 }, "sly")] }),
    lens: (c, s) => ({ fit: [0, 6, 40], pts: [...upper(by(s, "pip")), ...upper(by(s, "hero"))], o: { pad: 0.78, face: 0.46 } }),
  },
  // ---- lunch: they eat sunlight
  S015: {
    stage: (c) => ({ place: "school", sun: 1, actors: [...classRow(c, () => ({}), "happy"), hero(c, ROW(3)[0], ROW(3)[1], 0, {}, "happy")] }),
    lens: () => ({ pos: [2.5, 3.6, 9.5], look: [0, 1.0, -1.5], fov: 48, face: 0.5, push: 0.05 }),
  },
  S016: {
    stage: (c) => ({ place: "school", sun: 1, actors: [...classRow(c, (i) => ({ ...SUN_POSE(i), outL: 0.1 + 1.35 * ss(0, 0.35, c.tau), outR: 0.1 + 1.35 * ss(0, 0.35, c.tau) }), "joy"), hero(c, ROW(3)[0], ROW(3)[1], 0, {}, "curious")] }),
    lens: () => ({ pos: [0, 1.6, 7.6], look: [0, 1.15, -1.0], fov: 52, face: 0.48, push: 0.06 }),
  },
  S017: {
    stage: (c) => ({ place: "school", sun: 1, actors: classRow(c, SUN_POSE, "joy", false, false) }),
    lens: (c) => ({ pos: [0.3, 0.55, -4.2], look: [0, 4.5, 8], fov: 58, face: 0.5, push: 0.03 }),
  },
  S018: {
    stage: (c) => ({ place: "school", sun: 1, actors: [...classRow(c, SUN_POSE, "joy"), hero(c, ROW(3)[0], ROW(3)[1], 0, {}, "curious")] }),
    lens: (c) => ({ pos: [-6.2 + 0.5 * c.u, 0.45, 0.8], look: [2, 1.6, -1.2], fov: 50, face: 0.5, push: 0.0 }),
  },
  S019: {
    stage: (c) => ({ place: "school", sun: 1, actors: [stand("ivy", IVY, ROW(2)[0], ROW(2)[1], 0, K.kid, c.t, { ...SUN_POSE(2), headPitch: -0.38 }, "joy", 21)] }),
    lens: (c, s) => ({ fit: [-15, 10, 32], pts: head(by(s, "ivy")), o: { pad: 0.6, face: 0.48, push: 0.1 } }),
    dof: 2.4,
  },
  S020: {
    stage: (c) => {
      const bite = Math.max(0, Math.sin(c.tau * 5)) * 0.25;
      return { place: "school", sun: 1, actors: [...classRow(c, SUN_POSE, "joy"), hero(c, ROW(3)[0], ROW(3)[1], 0, { armR: 1.75 + bite, outR: 0.25, headPitch: 0.05 }, "happy", H.sandwich())] };
    },
    lens: (c, s) => ({ fit: [0, 8, 40], pts: [...body(by(s, "hero")), ...head(by(s, "k2")), ...head(by(s, "k4"))], o: { pad: 0.78, face: 0.48 } }),
  },
  S021: {
    stage: (c) => {
      const turn = ss(0.0, 0.18, c.tau);
      return { place: "school", sun: 1, actors: [...classRow(c, (i) => ({ ...ARMS_OUT, headPitch: -0.05, headYaw: (i < 3 ? 1 : -1) * 0.75 * turn }), turn > 0.5 ? "shock" : "joy"), hero(c, ROW(3)[0], ROW(3)[1], 0, { armR: 1.75, outR: 0.25, headPitch: 0.0 }, "sly", H.sandwich())] };
    },
    lens: (c, s) => ({ fit: [0, 10, 44], pts: ["k2", "k4"].flatMap((k) => upper(by(s, k))).concat(upper(by(s, "hero"))), o: { pad: 0.85, face: 0.5, push: 0.1 } }),
  },
  // ---- Kevin
  S022: {
    stage: (c) => {
      const kx = TOWN.xs[3] + 3.0, kz = TOWN.walkFar;
      const u = ss(0, 1.5, c.tau);
      return { place: "street", props: <Dog p={[kx + 2.6 - 2.15 * u, 0.12, kz - 0.05]} yaw={-Math.PI / 2} t={c.t} walk={1 - ss(1.3, 1.6, c.tau)} leg={ss(1.7, 2.0, c.tau)} />, actors: [stand("kevin", KEVIN, kx, kz, 0.1, K.kevin, c.t, { ...BRANCHY }, "sly", 40, 0.4, undefined, 0.12)] };
    },
    lens: (c) => ({ pos: [TOWN.xs[3] + 4.2, 1.3, 2.6], look: [TOWN.xs[3] + 3.2, 0.95, TOWN.walkFar], fov: 46, face: 0.48, push: 0.06 }),
  },
  S023: {
    stage: (c) => ({ place: "street", actors: [stand("kevin", KEVIN, TOWN.xs[3] + 3.0, TOWN.walkFar, 0.1, K.kevin, c.t, { ...BRANCHY, sway: 0.1 * Math.sin(Math.PI * ss(0.2, 0.7, c.tau)) }, "sly", 40, 0.4, undefined, 0.12)] }),
    lens: (c, s) => ({ fit: [8, 2, 32], pts: head(by(s, "kevin")), o: { pad: 0.58, face: 0.46, push: 0.1 } }),
    dof: 2.2,
  },
  S024: {
    stage: (c) => {
      const k = stand("kevin", KEVIN, TOWN.xs[3] + 3.0, TOWN.walkFar, Math.PI + 0.1, K.kevin, c.t, { ...BRANCHY }, "sly", 40, 0.3, undefined, 0.12);
      const hand = add([k.pose.x, 0, k.pose.z], [-1.05, 1.55 + 0.12, 0.0]);
      const u = ss(0, 0.7, c.tau);
      const bp = lerpV(add(hand, [-1.8, 1.4, 2.0]), add(hand, [0, 0.1, 0]), u);
      return { place: "street", props: <Bird p={bp} yaw={Math.PI / 2} flap={1 - ss(0.6, 0.75, c.tau)} t={c.t} />, actors: [k] };
    },
    lens: (c) => ({ pos: [TOWN.xs[3] + 3.4, 2.0, TOWN.walkFar - 3.6], look: [TOWN.xs[3] + 2.6, 1.45, TOWN.walkFar], fov: 46, face: 0.46, push: 0.07 }),
  },
  // ---- our tree: no photo of me
  S025: {
    stage: (c) => ({ place: "street", actors: [hero(c, HOME_SPOT[0], HOME_SPOT[2], Math.PI, { ...lookUp(0.5) }, "curious")] }),
    lens: () => ({ fit: [20, 14, 50], pts: [add(HOME_TREE, [-2.0, 0.0, 1.2]), add(HOME_TREE, [2.0, 3.3, 1.2]), [HOME_SPOT[0], 0, HOME_SPOT[2]]], o: { pad: 0.82, face: 0.48 } }),
  },
  S026: {
    stage: (c) => ({ place: "street", actors: [], st: { frameTurn: [0.35 * Math.sin(c.t * 1.6), 0.3 * Math.sin(c.t * 1.3 + 1), 0.4 * Math.sin(c.t * 1.5 + 2)] } }),
    lens: () => ({ fit: [0, 4, 40], pts: [add(HOME_TREE, [-1.85, 1.75, 1.1]), add(HOME_TREE, [0.85, 2.15, 1.2])], o: { pad: 0.8, face: 0.5, push: 0.08 } }),
  },
  S027: {
    stage: (c) => ({ place: "street", actors: [], st: { frameTurn: [0.3 * Math.sin(c.t), 0.3 * Math.sin(c.t + 1), Math.PI * 2 * (1 - ss(0, 0.9, c.tau)) + 0.08 * Math.sin(c.t * 3)] } }),
    lens: () => ({ fit: [0, 2, 30], pts: around(add(HOME_TREE, [0.55, 1.83, 1.15]), 0.32), o: { pad: 0.62, face: 0.5, push: 0.1 } }),
    dof: 2.4,
  },
  S028: {
    stage: (c) => ({ place: "street", actors: [hero(c, HOME_SPOT[0], HOME_SPOT[2], 0.3, { armR: 1.55, outR: 0.35, headYaw: -0.25 + 0.5 * ss(0.3, 0.8, c.tau), headPitch: 0.05 }, "curious", H.photo())] }),
    lens: (c, s) => ({ fit: [20, 4, 38], pts: upper(by(s, "hero")), o: { pad: 0.7, face: 0.46 } }),
  },
  S029: {
    stage: (c) => ({ place: "street", actors: [hero(c, HOME_TREE[0] + 1.45, HOME_TREE[2] + 2.2, Math.PI, lookUp(0.65), "sad")] }),
    lens: () => ({ pos: add(HOME_TREE, [3.0, 0.75, 6.4]), look: add(HOME_TREE, [1.45, 1.55, 1.0]), fov: 44, face: 0.42, push: 0.06 }),
  },
  // ---- plant myself
  S030: {
    stage: (c) => {
      const dig = Math.sin(c.tau * 7);
      return { place: "street", props: <Hole p={[PLANT[0] + 0.0, 0, PLANT[2] - 0.0]} depth={0.4 + 0.6 * ss(0, c.d, c.tau)} />, actors: [hero(c, PLANT[0] - 0.55, PLANT[2] + 0.1, Math.PI / 2, { pitch: 0.35, armR: 1.0 + 0.5 * dig, armL: 0.6 + 0.4 * dig, headPitch: 0.3 }, "happy", H.shovel())] };
    },
    lens: (c, s) => ({ fit: [-35, 20, 42], pts: [...body(by(s, "hero")), ...around([PLANT[0] + 0.4, 0.1, PLANT[2]], 0.5)], o: { pad: 0.8, face: 0.5 } }),
  },
  S031: {
    stage: (c) => ({ place: "street", props: <Hole p={PLANT} />, actors: [hero(c, PLANT[0], PLANT[2], 0.1, { ...BRANCHY, outL: 0.2 + 1.1 * ss(0, 0.5, c.tau), outR: 0.2 + 1.1 * ss(0, 0.5, c.tau) }, "sly", undefined, -0.38)] }),
    lens: (c, s) => ({ fit: [5, 8, 44], pts: [...upper(by(s, "hero")), [PLANT[0], 0, PLANT[2] + 0.3]], o: { pad: 0.76, face: 0.48 } }),
  },
  S032: {
    stage: (c) => ({ place: "street", props: <Hole p={PLANT} />, actors: [hero(c, PLANT[0], PLANT[2], 0.2, { armR: 1.3, outR: 0.4, headPitch: 0.55, outL: 1.0 }, "sly", H.can(1, c.t), -0.38)] }),
    lens: (c, s) => ({ fit: [-30, 10, 38], pts: [...upper(by(s, "hero")), [PLANT[0], 0, PLANT[2]]], o: { pad: 0.72, face: 0.48 } }),
  },
  S033: {
    stage: (c) => ({ place: "street", night: true, st: { sway: c.u }, moon: [-30 + 60 * c.u, 18 + 6 * Math.sin(Math.PI * c.u), -70], props: <Hole p={PLANT} />, actors: [hero(c, PLANT[0], PLANT[2], 0.1, BRANCHY, "sly", undefined, -0.38)] }),
    lens: () => ({ pos: [PLANT[0] + 0.4, 1.15, PLANT[2] + 2.7], look: [PLANT[0], 1.25, PLANT[2] - 6.0], fov: 52, face: 0.5, push: 0.03 }),
  },
  S034: {
    stage: (c) => ({ place: "street", props: <Hole p={PLANT} />, actors: [hero(c, PLANT[0], PLANT[2], 0.1, { ...BRANCHY, outL: 1.0, outR: 1.0, headPitch: 0.15, pitch: 0.05 }, "sad", undefined, -0.38)] }),
    lens: (c, s) => ({ fit: [30, 6, 40], pts: upper(by(s, "hero")), o: { pad: 0.76, face: 0.46 } }),
  },
  S035: {
    stage: (c) => {
      const h = hero(c, PLANT[0], PLANT[2], 0.1, { ...BRANCHY, outL: 1.0, outR: 1.0, headPitch: -0.12 }, "curious", undefined, -0.38);
      const f = facePoint(h.pose, h.s);
      const top: V3 = [f[0], f[1] + 0.2 * h.s, f[2]];
      const u = ss(0, 0.5, c.tau);
      return { place: "street", props: <><Nest p={top} /><Bird p={lerpV(add(top, [1.2, 0.9, 0.6]), add(top, [0, 0.05, 0]), u)} yaw={-0.4 + 0.4 * u} flap={1 - ss(0.45, 0.6, c.tau)} t={c.t} /></>, actors: [h] };
    },
    lens: (c, s) => ({ fit: [8, 6, 30], pts: [...head(by(s, "hero")), add(facePoint(by(s, "hero").pose, K.hero), [0, 0.45, 0])], o: { pad: 0.62, face: 0.55, push: 0.08 } }),
    dof: 2.2,
  },
  S036: {
    stage: (c) => {
      const h = hero(c, PLANT[0], PLANT[2], 0.1, { ...BRANCHY, outL: 1.0, outR: 1.0 }, "sly", undefined, -0.38);
      const f = facePoint(h.pose, h.s);
      return { place: "street", props: <><Hole p={PLANT} /><Nest p={[f[0], f[1] + 0.2 * h.s, f[2]]} /><Bird p={[f[0], f[1] + 0.25 * h.s, f[2]]} t={c.t} /></>, actors: [h, stand("mom", MOM, PORCH[0], PORCH[2] + 0.2, yawTo(PORCH, PLANT), K.adult, c.t, { armR: 1.4 * (1 - ss(0.2, 0.5, c.tau)) + 0.3, headPitch: 0.05 }, c.tau > 0.3 ? "shock" : "happy", 50, 1, H.mug(), 0.16)] };
    },
    lens: () => ({ pos: [PLANT[0] - 1.6, 1.3, PLANT[2] + 3.4], look: [1.4, 1.2, -9.0], fov: 46, face: 0.48, push: 0.06 }),
  },
  // ---- the top of the tree
  S037: {
    stage: (c) => {
      const y = 0.4 + 1.6 * ss(0, c.d, c.tau);
      const cl = Math.sin(c.tau * 9);
      return { place: "street", actors: [hero(c, HOME_TREE[0] + 0.05, HOME_TREE[2] + 0.75, Math.PI, { armL: 2.6 + 0.35 * cl, armR: 2.6 - 0.35 * cl, outL: 0.25, outR: 0.25, legL: 0.3 * cl, legR: -0.3 * cl, headPitch: -0.3 }, "happy", undefined, y)] };
    },
    lens: (c, s) => ({ fit: [25, 10, 44], pts: [...body(by(s, "hero")), add(HOME_TREE, [0, 3.6, 0.6])], o: { pad: 0.8, face: 0.5, push: 0.06 } }),
  },
  S038: {
    stage: (c) => ({ place: "street", st: { sway: Math.sin(c.t * 2) * 0.6 }, actors: [] }),
    lens: (c) => ({ pos: add(HOME_TREE, [6.0 - 1.0 * c.u, 10.5, 9.0]), look: add(HOME_TREE, [0.5, 7.0, 0]), fov: 50, face: 0.42, push: 0.0 }),
  },
  S039: {
    stage: (c) => ({ place: "street", actors: [hero(c, HOME_TREE[0] + 0.3, HOME_TREE[2] + 0.4, 0.2, { headPitch: 0.1 - 0.1 * ss(0.2, 0.6, c.tau) }, "curious", undefined, 7.65 + 0.15 * ss(0, 0.3, c.tau))] }),
    lens: (c, s) => ({ fit: [15, 8, 36], pts: head(by(s, "hero")), o: { pad: 0.5, face: 0.5, push: 0.08 } }),
  },
  S040: {
    stage: () => ({ place: "street", actors: [] }),
    lens: () => ({ fit: [10, 4, 26], pts: around(add(TWIG, [0.05, 0.05, 0]), 0.22), o: { pad: 0.5, face: 0.5, push: 0.1 } }),
    dof: 2.6,
  },
  S041: {
    stage: () => ({ place: "street", actors: [] }),
    lens: () => ({ fit: [5, 2, 22], pts: around(add(TWIG, [0.1, -0.03, 0.02]), 0.13), o: { pad: 0.48, face: 0.5, push: 0.14 } }),
    dof: 3.0,
  },
  // ---- the truth
  S042: {
    stage: (c) => ({ place: "street", actors: [stand("mom", MOM, HOME_TREE[0] + 2.0, HOME_TREE[2] + 2.0, Math.PI - 0.3, K.adult, c.t, { headPitch: -0.55, armL: 0.4, armR: 0.2 }, "love", 50)] }),
    lens: (c, s) => ({ fit: [190, -18, 36], pts: upper(by(s, "mom")), o: { pad: 0.7, face: 0.42, push: 0.06 } }),
  },
  S043: {
    stage: (c) => {
      const u = ss(0.25, 0.9, c.tau);
      const p0 = add(TWIG, [0, 0.0, 0]);
      const pp: V3 = [p0[0] + 0.6 * u, p0[1] - 7.0 * u * u, p0[2] + 0.4 * u];
      return { place: "street", night: true, rain: true, st: { sway: 2.5 * Math.sin(c.t * 5) }, props: <Pod p={pp} s={1.0} ripe={1} stem={0.04} spin={c.tau * 8} />, actors: [] };
    },
    lens: () => ({ pos: add(HOME_TREE, [5.2, 5.6, 6.0]), look: add(HOME_TREE, [2.4, 5.0, 0.4]), fov: 50, face: 0.4, push: 0.04 }),
  },
  S044: {
    stage: (c) => {
      const b: V3 = [HOME_TREE[0] + 2.6, 0, HOME_TREE[2] + 2.0];
      return { place: "street", props: <Pod p={add(b, [0.35, 0.18, -0.2])} s={0.5} stem={0.01} baby={false} />, actors: [
        { key: "baby", look: BABY, pose: alivePose(sit(b[0], b[2], 0.3, { armL: 1.2 + 0.3 * Math.sin(c.t * 4), armR: 1.0 }), c.t, 60), emo: "joy", s: K.baby, seed: 60 },
        stand("mom", MOM, b[0] - 0.75, b[2] - 0.55, yawTo([b[0] - 0.75, 0, b[2] - 0.55], b), K.adult, c.t, { pitch: 0.45, headPitch: 0.3, armL: 0.8, armR: 0.8 }, "love", 50),
        stand("dad", DAD, b[0] + 0.8, b[2] - 0.6, yawTo([b[0] + 0.8, 0, b[2] - 0.6], b), K.adult, c.t, { pitch: 0.4, headPitch: 0.35 }, "joy", 51),
      ] };
    },
    lens: (c, s) => ({ fit: [5, 22, 44], pts: [...body(by(s, "baby")), ...upper(by(s, "mom")), ...upper(by(s, "dad"))], o: { pad: 0.82, face: 0.5 } }),
  },
  S045: {
    stage: (c) => ({ place: "street", actors: [heroSit(c, "happy")] }),
    lens: (c, s) => ({ fit: [35, 12, 40], pts: [...upper(by(s, "hero")), ...around(TWIG, 0.15)], o: { pad: 0.72, face: 0.48 } }),
  },
  S046: {
    stage: (c) => ({ place: "street", actors: [heroSit(c, "love", { armR: 1.7 + 0.1 * Math.sin(c.t * 2), outR: -0.15, headYaw: -0.8, headPitch: 0.2 })] }),
    lens: (c, s) => ({ fit: [-35, 8, 34], pts: [...head(by(s, "hero")), ...around(add(TWIG, [0.1, -0.05, 0]), 0.12)], o: { pad: 0.66, face: 0.46 } }),
    dof: 2.2,
  },
  S047: {
    stage: (c) => ({ place: "street", actors: [heroSit(c, "happy")] }),
    lens: (c) => ({ pos: add(TOP_LIMB, [3.2 - 0.8 * c.u, 2.6, 7.0]), look: add(TOP_LIMB, [0.4, -1.6, 0]), fov: 50, face: 0.4, push: 0.0 }),
  },
  S048: {
    stage: (c) => ({ place: "street", actors: [stand("dad", DAD, HOME_TREE[0] + 2.3, HOME_TREE[2] + 2.4, Math.PI - 0.2, K.adult, c.t, { outL: 0.55, outR: 0.55, armL: -0.35, armR: -0.35, headPitch: -0.5 }, "sly", 51)] }),
    lens: (c, s) => ({ fit: [185, -15, 38], pts: upper(by(s, "dad")), o: { pad: 0.7, face: 0.42, push: 0.06 } }),
  },
  S049: {
    stage: (c) => ({ place: "street", actors: [heroSit(c, "sly", { headYaw: 0, headPitch: 0.15 })] }),
    lens: (c, s) => ({ fit: [0, 2, 30], pts: head(by(s, "hero")), o: { pad: 0.55, face: 0.46, push: 0.05 } }),
    dof: 2.2,
  },
};
/** Max sitting on the top limb, legs over the side, facing the street */
function heroSit(c: Ctx, emo: Emotion, o: Partial<Pose> = {}): Item {
  const x = TOP_LIMB[0] + 0.55, z = TOP_LIMB[2];
  const p = sit(x, z, 0, { armL: 0.35, armR: 0.35, outL: 0.25, outR: 0.25, legL: 0.45, legR: 0.5, ...o });
  return { key: "hero", look: HERO, pose: alivePose({ ...p, y: p.y * K.hero + TOP_LIMB[1] + 0.13 }, c.t, 3), emo, s: K.hero, seed: 3 };
}

/** Pip's leaves flying off as he shakes */
const Shed: React.FC<{ t: number; tau: number; c: V3 }> = ({ t, tau, c }) => (
  <>
    {Array.from({ length: 18 }, (_, i) => {
      const u = Math.max(0, tau - 0.25 - (i % 6) * 0.04);
      if (u <= 0) return null;
      const a = i * 2.39, v = 1.2 + (i % 4) * 0.3;
      const p: V3 = [c[0] + Math.cos(a) * v * u, c[1] + 1.4 * u - 2.2 * u * u, c[2] + Math.sin(a) * v * u * 0.6 + 0.2];
      if (p[1] < 0.02) p[1] = 0.02;
      return <mesh key={i} position={p} rotation={[t * 4 + i, i, t * 3]} scale={[1, 0.22, 1.5]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color={i % 2 ? "#ff8a1f" : "#e8602a"} roughness={0.6} /></mesh>;
    })}
  </>
);

// ------------------------------------------------------------------ the composition
const shotIndexAt = (n: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (n >= Math.round(SHOTS[k].t * FPS)) i = k;
  return i;
};
const CHUNKS = makeChunks(WORDS as [string, number, number][], DURATION / FPS);
const CAP_UNTIL = (WORDS[WORDS.length - 1] as [string, number, number])[2] + 0.6;
const fitMemo = new Map<string, ReturnType<typeof Fit>>();
export const camFor = (id: string, i: number, t: number) => {
  const shot = SHOTS[i];
  const spec = SPECS[id];
  const d = shot.end - shot.t;
  const ctx = (tt: number): Ctx => ({ t: tt, tau: tt - shot.t, d, u: Math.min(1, Math.max(0, (tt - shot.t) / d)) });
  const c = ctx(t);
  const L = spec.lens(c, spec.stage(c));
  if ("fit" in L) {
    let f = fitMemo.get(id);
    if (!f) {
      f = Fit(L.fit[0], L.fit[1], L.fit[2], (tt) => { const cc = ctx(tt); const l = spec.lens(cc, spec.stage(cc)); return "fit" in l ? l.pts : []; }, L.o);
      fitMemo.set(id, f);
    }
    return f(t, c.tau, shot.t, shot.end);
  }
  const k = 1 - (L.push ?? 0.06) * c.tau;
  const p = L.pos, s = L.look;
  return aim([s[0] + (p[0] - s[0]) * k, s[1] + (p[1] - s[1]) * k, s[2] + (p[2] - s[2]) * k], s, L.fov, L.face ?? 0.46);
};
export const stageAt = (id: string, i: number, t: number) => {
  const shot = SHOTS[i];
  const d = shot.end - shot.t;
  return SPECS[id].stage({ t, tau: t - shot.t, d, u: Math.min(1, Math.max(0, (t - shot.t) / d)) });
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
  const stg = stageAt(shot.id, i, t);
  const c0 = camFor(shot.id, i, t);
  const roll = (i % 2 ? 1 : -1) * (0.6 + 0.9 * Math.min(1, tau / Math.max(0.5, shot.end - shot.t)));
  const cam: Cam = { ...c0, roll };
  const mood = moodOf(shot.mood, shot.id, camFor(shot.id, i, shot.t));
  const tc = n0 / FPS;
  const flash = shot.mood === "storm" ? Math.max(0, 1 - Math.abs(tau - 0.35) * 8) : 0;
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View mood={mood} cam={cam} t={t} blur={spec.dof ?? 1.2} exposure={flash * 1.2}>
        {stg.place === "school" ? (
          <Schoolyard t={t} autumn={stg.autumn} sun={stg.sun ?? 0} />
        ) : (
          <TreeStreet t={t} st={stg.st} night={stg.night}>
            {stg.rain ? <Rain t={t} c={[HOME_TREE[0] + 2, 0, HOME_TREE[2] + 3]} /> : null}
          </TreeStreet>
        )}
        {stg.moon ? <Moon p={stg.moon} /> : null}
        {stg.props}
        {stg.actors.map((a) => (
          <Blocky key={a.key} pose={a.pose} look={a.look} emotion={a.emo} blink={blinkAt(t, a.seed)} scale={a.s} held={a.held} />
        ))}
      </View>
      {captions && ready ? <PopCaptions chunks={CHUNKS} t={tc} until={CAP_UNTIL} /> : null}
    </AbsoluteFill>
  );
};
