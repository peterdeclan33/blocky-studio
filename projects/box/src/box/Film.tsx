// "The Box": Mother buys the cat a castle; the cat chooses the box it came in. 48 shots, hard cuts on the words
// (plan.gen.ts, locked to the voice), a push-in inside every shot. Same cast and house as "Not Today, Mother".
// Each shot stages its actors and props as pure functions of the time inside the shot (tau) and frames them with a
// lens (placed, or Fit around what must be seen).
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
import { ADULT, MOTHER, MOTHER_PJ } from "../cat/cast";
import { moodOf } from "../cat/moods";
import { Cat, catPoints } from "../cat/kitty";
import type { CatFace, CatPose } from "../cat/kitty";
import { Dog } from "../cat/dog";
import { Ball, Bx, Home, Phone } from "../cat/sets";
import { BIN, BOX, CASTLE, CardBox, Castle, Feather, FLAT, FlatBox, HAMMOCK_Y, Instructions, Laser, Receipt, RecycleBin, SHOE, ShoeBox, Tear } from "./props";

export const BOX_FRAMES = DURATION;
const FPS = 30;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const yawTo = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const mix3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// ------------------------------------------------------------------ actors
type Person = { key: string; look: Look; pose: Pose; emo: Emotion; s: number; seed: number; blink?: boolean };
type CatA = { c: CatPose; face: CatFace };
type DogA = { p: V3; yaw: number };
const STAND_Y = (L - 0.004) * ADULT;
const P0: Pose = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, legL: 0, legR: 0, armL: 0.06, armR: 0.06, outL: 0.05, outR: 0.05, headPitch: 0, headYaw: 0 };
const mother = (t: number, p: Partial<Pose>, emo: Emotion = "happy", look: Look = MOTHER, blink?: boolean): Person => {
  const lean = p.pitch ?? 0;
  const pose: Pose = { ...P0, y: STAND_Y, legL: lean, legR: lean, ...p };
  return { key: "mother", look, pose: alivePose(pose, t, 2, 0.7), emo, s: ADULT, seed: 2, blink };
};
const EYE = STAND_Y + 1.0;
/** head turned to look at a point (yaw relative to the body, pitch + = down) */
const lookAt = (p: { x: number; z: number; yaw: number }, to: V3, eyeY = EYE): Partial<Pose> => {
  const hy = clamp(wrap(yawTo([p.x, p.z], [to[0], to[2]]) - p.yaw), -1.1, 1.1);
  const d = Math.hypot(to[0] - p.x, to[2] - p.z);
  return { headYaw: hy, headPitch: clamp(-Math.atan2(to[1] - eyeY, d), -0.75, 0.75) };
};
const at = (x: number, z: number, to: [number, number]) => ({ x, z, yaw: yawTo([x, z], to) });

// ------------------------------------------------------------------ framing helpers
const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const around = (c: V3, r: number, ry = r): V3[] => box([c[0] - r, c[1] - ry, c[2] - r], [c[0] + r, c[1] + ry, c[2] + r]);
const headOf = (a: Person): V3[] => around(facePoint(a.pose, a.s), 0.19 * a.s, 0.21 * a.s);
const bodyOf = (a: Person): V3[] => { const p = a.pose; return [...headOf(a), ...box([p.x - 0.3, 0.05, p.z - 0.25], [p.x + 0.3, p.y, p.z + 0.25])]; };
const catHead = (c: CatPose, r = 0.19): V3[] => around(catPoints(c).head, r);
const catAll = (c: CatPose): V3[] => { const k = catPoints(c); return [...around(k.head, 0.2), ...around(k.body, 0.26)]; };
const dogAll = (d: DogA): V3[] => around([d.p[0] + Math.sin(d.yaw) * 0.15, d.p[1] + 0.35, d.p[2] + Math.cos(d.yaw) * 0.15], 0.33);
const dogHead = (d: DogA): V3[] => around([d.p[0] + Math.sin(d.yaw) * 0.33, d.p[1] + 0.5, d.p[2] + Math.cos(d.yaw) * 0.33], 0.17);
const boxPts = (): V3[] => box([BOX.p[0] - BOX.s[0] / 2, 0, BOX.p[2] - BOX.s[2] / 2], [BOX.p[0] + BOX.s[0] / 2, BOX.s[1], BOX.p[2] + BOX.s[2] / 2]);
const castlePts = (): V3[] => box([CASTLE.p[0] - CASTLE.w / 2, 0, CASTLE.p[2] - CASTLE.d / 2], [CASTLE.p[0] + CASTLE.w / 2, CASTLE.f3 + 0.45, CASTLE.p[2] + CASTLE.d / 2]);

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
type Stage = {
  people: Person[]; cat?: CatA; dog?: DogA; props?: React.ReactNode; hearts?: Fx[];
  /** what is in the room: the castle (built 0..1, boing time), the box (state), the night */
  castle?: { built?: number; boing?: number } | null;
  box?: { closed?: number; squash?: number; eye?: number } | null;
  night?: boolean;
  /** camera flashes (tau of each) */
  flash?: number[];
};
type Lens = { pos: V3; look: V3; fov: number; face?: number; push?: number } | { fit: [number, number, number]; pts: V3[]; o?: FitOpts };
type Shot = { stage: (c: Ctx) => Stage; lens: (c: Ctx, s: Stage) => Lens; dof?: number };
const who = (s: Stage, k: string) => s.people.find((a) => a.key === k)!;

// marks
const CB: CatPose = { x: BOX.p[0], z: BOX.p[2] + 0.02, gy: 0.022, yaw: 0, sit: 1, tailUp: 0.2, tailSwish: 0.4 }; // the cat sitting in the box
const CBL: CatPose = { ...CB, sit: 0, loaf: 1 }; // loafed in the box
const CR: CatPose = { x: 0.15, z: -1.25, yaw: 0.2, sit: 1, tailUp: 0.3, tailSwish: 0.5 }; // the cat on the rug (start)
const HAM: V3 = [CASTLE.p[0] + CASTLE.w * 0.22, HAMMOCK_Y - 0.16, CASTLE.p[2]]; // the dog lying in the hammock
const SPRING_TOP: V3 = [CASTLE.p[0] + CASTLE.w / 2 + 0.03, CASTLE.f1 + 0.25, CASTLE.p[2] + CASTLE.d / 2 + 0.04];
const HOLE: V3 = [BOX.p[0] + BOX.s[0] * 0.22, BOX.s[1] * 0.58, BOX.p[2] + BOX.s[2] / 2];
const MP = at(0.3, -2.35, [-0.2, -0.6]); // Mother by the present
const MBX = { x: -0.3, z: -2.95, yaw: 0.05 }; // Mother behind the box, facing the room
const DOG0: V3 = [0.75, 0, -1.55];
const FEATHER_TIP = (tau: number): V3 => [BOX.p[0] + 0.05 + 0.14 * Math.sin(tau * 5), 0.85 + 0.06 * Math.sin(tau * 9), BOX.p[2] + 0.3];
const DOT = (tau: number): V3 => [BOX.p[0] + 0.45 + 0.18 * Math.sin(tau * 4), 0, BOX.p[2] + 0.55 + 0.12 * Math.cos(tau * 5)];
const FLASH_AT = (fx: number[], tau: number) => fx.reduce((m, a) => Math.max(m, tau >= a ? 1 - (tau - a) / 0.16 : 0), 0);
/** the phone held up in both hands, screen toward her */
const heldPhone = (m: Person) => {
  const a = heldWorld(m.pose, "L", ADULT), b = heldWorld(m.pose, "R", ADULT);
  const c = mix3(a, b, 0.5);
  return (
    <group position={[c[0], c[1] + 0.05, c[2]]} rotation={[0, m.pose.yaw, 0]}>
      <group rotation={[-Math.PI / 2 + 0.2, 0, 0]}><Phone p={[0, 0, 0]} /></group>
    </group>
  );
};
const dogLoves = (tau: number): DogA => ({ p: HAM, yaw: 0.12 * Math.sin(tau * 3) });
const PHOTO = at(1.75, -2.45, [HAM[0], HAM[2]]);
const photographer = (c: Ctx, emo: Emotion = "love") => mother(c.t, { ...PHOTO, armL: 1.75, armR: 1.75, outL: 0.12, outR: 0.12, headPitch: 0.15 }, emo);

const SPECS: Record<string, Shot> = {
  // ---------------------------------------------------------------- the present
  S01: {
    stage: (c) => ({
      people: [mother(c.t, { ...MP, armL: 1.3 + 0.2 * Math.sin(c.tau * 4), outL: 0.5, armR: 0.4, headYaw: lookAt(MP, [CR.x, 0.4, CR.z]).headYaw, headPitch: 0.15 }, "joy")],
      cat: { c: { ...CR, headYaw: -0.25 * ss(0.3, 0.9, c.tau), lookX: -0.7 }, face: "bored" },
      box: { closed: 1 }, castle: null,
    }),
    lens: (c, s) => ({ fit: [14, 2, 36], pts: [...catHead(s.cat!.c, 0.3), ...around(catPoints(s.cat!.c).body, 0.2)], o: { pad: 0.62, face: 0.5, push: 0.08 } }),
  },
  S02: {
    stage: (c) => {
      const m = mother(c.t, { ...MP, armR: 2.0, outR: 0.25, armL: 0.5, outL: 0.3, headPitch: 0.1 }, c.tau > 0.35 ? "shock" : "happy");
      const h = heldWorld(m.pose, "R", ADULT);
      return { people: [m], box: { closed: 1 }, castle: null, props: <Receipt hand={h} len={0.2 + 1.25 * ss(0.05, 0.5, c.tau)} yaw={m.pose.yaw} /> };
    },
    lens: (c, s) => { const m = who(s, "mother"); const h = heldWorld(m.pose, "R", ADULT); return { fit: [-8, 4, 36], pts: [...headOf(m), ...around([h[0], h[1] - 0.6, h[2]], 0.2)], o: { pad: 0.8, face: 0.42, push: 0.06 } }; },
  },
  S03: {
    stage: (c) => {
      const m0 = at(0.3, -2.3, [DOG0[0], DOG0[2]]);
      const hop = 0.16 * Math.abs(Math.sin(c.tau * 9));
      return {
        people: [mother(c.t, { ...m0, pitch: 0.22, armR: 0.9, outR: 0.1, armL: 0.3, headPitch: 0.3 }, "sly")],
        dog: { p: [DOG0[0], hop, DOG0[2]], yaw: yawTo([DOG0[0], DOG0[2]], [0.3, -2.3]) + 0.3 * Math.sin(c.tau * 9) },
        box: { closed: 1 }, castle: null,
      };
    },
    lens: (c, s) => ({ fit: [100, 6, 38], pts: [...headOf(who(s, "mother")), ...dogAll({ ...s.dog!, p: [DOG0[0], 0, DOG0[2]] })], o: { pad: 0.82, face: 0.5, push: 0.07 } }),
  },
  // ---------------------------------------------------------------- the castle
  S04: {
    stage: (c) => {
      const m0 = at(1.55, -2.3, [0.6, -0.2]);
      const up = ss(0, 0.35, c.tau);
      return {
        people: [mother(c.t, { ...m0, armL: 0.4 + 2.0 * up, armR: 0.4 + 2.0 * up, outL: 0.2 + 0.5 * up, outR: 0.2 + 0.5 * up, headPitch: -0.1 }, "joy")],
        cat: { c: { ...CR, yaw: Math.PI + 0.1, headPitch: -0.3 }, face: "bored" },
        castle: { built: 1 }, box: {},
        hearts: [{ p: [CASTLE.p[0] - 0.2, 1.9, CASTLE.p[2] + 0.3], at: 0.25, s: 1.2 }],
      };
    },
    lens: () => ({ pos: [1.0, 0.38, 1.35], look: [0.95, 1.0, -2.6], fov: 54, face: 0.5, push: 0.08 }),
  },
  S04b: {
    stage: () => ({ people: [], castle: { built: 1 }, box: {} }),
    lens: (c) => { const up = ss(0, 1.1, c.tau); return { pos: [0.85, 0.25, -1.55], look: [0.45, lerp(0.55, 1.55, up), -2.9], fov: 46, face: 0.5, push: 0.05 }; },
  },
  S05: {
    stage: (c) => ({ people: [], castle: { built: 1 }, box: {} }),
    lens: () => ({ fit: [24, 14, 30], pts: around([HAM[0], HAMMOCK_Y + 0.05, HAM[2]], 0.28), o: { pad: 0.84, face: 0.5, push: 0.1 } }),
  },
  S06: {
    stage: (c) => ({ people: [], castle: { built: 1, boing: c.tau - 0.15 }, box: {} }),
    lens: () => ({ fit: [-28, 8, 30], pts: around(SPRING_TOP, 0.16), o: { pad: 0.86, face: 0.5, push: 0.1 } }),
  },
  S07: {
    stage: (c) => {
      const m0 = { x: 1.5, z: -2.3, yaw: -0.35 };
      const m = mother(c.t, { ...m0, armL: 1.25, outL: 0.15, armR: 0.95 + 0.2 * Math.sin(c.tau * 6), outR: 0.2, headPitch: 0.3, headYaw: -0.2 * Math.sin(c.tau * 3) }, "curious");
      const h = heldWorld(m.pose, "L", ADULT);
      return { people: [m], castle: { built: 0.3 }, box: {}, props: <Instructions hand={h} r={[-0.5, m.pose.yaw, 0]} /> };
    },
    lens: (c, s) => ({ fit: [-10, 12, 42], pts: [...bodyOf(who(s, "mother")), ...box([0.1, 0, -3.2], [1.1, 0.5, -1.8])], o: { pad: 0.84, face: 0.44, push: 0.06 } }),
  },
  S08: {
    stage: (c) => {
      const m0 = { x: 1.5, z: -2.3, yaw: -0.35 };
      const m = mother(c.t, { ...m0, armL: 1.25, outL: 0.15, armR: 0.3, headPitch: 0.1 }, "sad");
      const f = facePoint(m.pose, ADULT);
      const fw: V3 = [Math.sin(m.pose.yaw), 0, Math.cos(m.pose.yaw)], rt: V3 = [Math.cos(m.pose.yaw), 0, -Math.sin(m.pose.yaw)];
      const drop = ss(0.1, 0.85, c.tau);
      const tp: V3 = [f[0] + fw[0] * 0.2 + rt[0] * 0.12, f[1] - 0.02 - 0.16 * drop, f[2] + fw[2] * 0.2 + rt[2] * 0.12];
      return { people: [m], castle: { built: 0.3 }, box: {}, props: <>{c.tau > 0.1 ? <Tear p={tp} /> : null}<Instructions hand={heldWorld(m.pose, "L", ADULT)} r={[-0.5, m.pose.yaw, 0]} /></> };
    },
    lens: (c, s) => ({ fit: [-24, 4, 30], pts: headOf(who(s, "mother")), o: { pad: 0.88, face: 0.5, push: 0.1 } }),
  },
  S09: {
    stage: (c) => {
      const z = lerp(-1.95, -1.4, ss(0, 0.6, c.tau));
      const m0 = { x: 1.45, z, yaw: lerp(Math.PI + 0.4, Math.PI * 2 - 0.9, ss(0.3, 0.9, c.tau)) };
      return {
        people: [mother(c.t, { ...m0, armL: 0.25, armR: 0.25, outL: 0.55, outR: 0.55, legL: 0.3 * Math.sin(c.tau * 9) * (1 - ss(0.4, 0.6, c.tau)), legR: -0.3 * Math.sin(c.tau * 9) * (1 - ss(0.4, 0.6, c.tau)), headPitch: -0.15 }, "joy")],
        cat: { c: { ...CR }, face: "bored" }, castle: { built: 1 }, box: {},
      };
    },
    lens: (c, s) => ({ fit: [-20, 14, 46], pts: [...castlePts(), ...headOf(who(s, "mother"))], o: { pad: 0.86, face: 0.46, push: 0.05, follow: false } }),
  },
  S10: {
    stage: (c) => {
      const m0 = at(1.0, -1.55, [CR.x, CR.z]);
      const m = mother(c.t, { ...m0, pitch: 0.18, armR: 1.35, outR: 0.5 + 0.1 * Math.sin(c.tau * 5), armL: 0.6, outL: 0.2, headPitch: 0.25 }, "love");
      const f = facePoint(m.pose, ADULT);
      return { people: [m], cat: { c: CR, face: "bored" }, castle: { built: 1 }, box: {}, hearts: [{ p: [f[0] + 0.15, f[1] + 0.25, f[2]], at: 0.2, s: 0.8 }] };
    },
    lens: (c, s) => ({ fit: [-62, -6, 32], pts: headOf(who(s, "mother")), o: { pad: 0.88, face: 0.5, push: 0.09 } }),
  },
  // ---------------------------------------------------------------- the choice
  S11: {
    stage: (c) => ({ people: [], cat: { c: { ...CR, yaw: Math.PI + 0.25, headPitch: -0.35 + 0.05 * Math.sin(c.tau * 2) }, face: "bored" }, castle: { built: 1 }, box: {} }),
    lens: () => ({ pos: [-0.75, 0.16, 0.35], look: [0.55, 0.95, -2.85], fov: 46, face: 0.5, push: 0.06 }),
    dof: 1.6,
  },
  S12: {
    stage: (c) => ({ people: [], cat: { c: { ...CR, yaw: Math.PI + 0.25, headYaw: 0.45 * ss(0.3, 0.7, c.tau), lookX: lerp(0, 1, ss(0.1, 0.4, c.tau)) }, face: "side" }, castle: { built: 1 }, box: {} }),
    lens: (c, s) => { const h = catPoints(s.cat!.c).head; return { pos: [h[0] + 0.3, h[1] + 0.04, h[2] - 0.85], look: h, fov: 36, face: 0.5, push: 0.1 }; },
  },
  S13: {
    stage: () => ({ people: [], castle: { built: 1 }, box: {} }),
    lens: () => ({ fit: [8, 26, 34], pts: boxPts(), o: { pad: 0.82, face: 0.5, push: 0.14 } }),
  },
  S14: {
    stage: (c) => {
      const u = ss(0.15, 0.75, c.tau);
      const fly = c.tau > 0.15 && c.tau < 0.75;
      const x0 = BOX.p[0] + 0.05, z0 = BOX.p[2] + 0.75;
      const cp: CatPose = c.tau <= 0.15
        ? { x: x0, z: z0, yaw: Math.PI, pitch: 0.15 * ss(0, 0.15, c.tau), tailUp: 0.5 }
        : fly
          ? { x: lerp(x0, CB.x, u), z: lerp(z0, CB.z, u), gy: 0, air: lerp(0, CB.gy!, u) + 0.5 * Math.sin(u * Math.PI), yaw: Math.PI, pitch: lerp(-0.3, 0.35, u), tailUp: 0.6 }
          : { ...CB, yaw: lerp(Math.PI, 0.25, ss(0.8, 1.15, c.tau)), sit: ss(0.85, 1.15, c.tau) };
      return { people: [], cat: { c: cp, face: "smug" }, castle: { built: 1 }, box: {} };
    },
    lens: (c, s) => ({ fit: [48, 10, 40], pts: [...boxPts(), ...around([BOX.p[0], 0.6, BOX.p[2] + 0.4], 0.3)], o: { pad: 0.82, face: 0.5, push: 0.06, follow: false } }),
  },
  S15: {
    stage: (c) => {
      const pt = ss(0, 0.3, c.tau);
      return {
        people: [mother(c.t, { ...MBX, armL: 0.3 + 1.2 * pt, outL: 0.2 + 1.0 * pt, armR: 0.5, outR: 0.3, headPitch: 0.4, headYaw: -0.1 }, "shock")],
        cat: { c: { ...CB, yaw: 0.2 }, face: "bored" }, castle: { built: 1 }, box: {},
      };
    },
    lens: (c, s) => ({ fit: [8, 6, 36], pts: [...headOf(who(s, "mother")), heldWorld(who(s, "mother").pose, "L", ADULT), ...catHead(s.cat!.c)], o: { pad: 0.84, face: 0.44, push: 0.1 } }),
  },
  S15b: {
    stage: (c) => ({
      people: [mother(c.t, { ...MBX, armL: 1.5, outL: 1.2 + 0.08 * Math.sin(c.tau * 8), armR: 0.5, outR: 0.3, headPitch: 0.15, headYaw: 0.35 * ss(0.2, 0.6, c.tau) }, "shock")],
      cat: { c: { ...CB, yaw: 0.2 }, face: "bored" }, castle: { built: 1 }, box: {},
    }),
    lens: (c, s) => ({ fit: [-6, 4, 30], pts: headOf(who(s, "mother")), o: { pad: 0.88, face: 0.5, push: 0.1 } }),
  },
  S16: {
    stage: (c) => ({ people: [], cat: { c: { ...CB, yaw: 0.15, headYaw: 0.1 * Math.sin(c.tau * 2) }, face: "bored" }, castle: { built: 1 }, box: {} }),
    lens: (c, s) => ({ fit: [10, 8, 32], pts: [...catHead(s.cat!.c, 0.2), ...boxPts()], o: { pad: 0.84, face: 0.46, push: 0.08 } }),
  },
  S17: {
    stage: (c) => ({ people: [], cat: { c: { ...CBL, yaw: 0.1 }, face: "content" }, castle: { built: 1 }, box: {} }),
    lens: () => ({ pos: [BOX.p[0] + 0.55, 0.3, BOX.p[2] + 1.6], look: [BOX.p[0], 0.24, BOX.p[2]], fov: 40, face: 0.5, push: 0.1 }),
  },
  S18: {
    stage: (c) => ({ people: [], cat: { c: { ...CBL, yaw: 0.1, headRoll: 0.08 * ss(0, 1, c.tau) }, face: "content" }, castle: { built: 1 }, box: {} }),
    lens: (c, s) => ({ fit: [6, 10, 28], pts: catHead(s.cat!.c, 0.17), o: { pad: 0.9, face: 0.5, push: 0.12 } }),
  },
  // ---------------------------------------------------------------- the toys
  S19: {
    stage: (c) => {
      const m0 = { x: 1.55, z: -2.15, yaw: -0.5 };
      const flick = ss(0.1, 0.3, c.tau) - ss(0.35, 0.55, c.tau);
      return {
        people: [mother(c.t, { ...m0, pitch: 0.12, armR: 1.1 + 0.4 * flick, outR: 0.35, armL: 0.3, headYaw: -0.6, headPitch: 0.2 }, "happy")],
        cat: { c: CBL, face: "bored" }, castle: { built: 1, boing: c.tau - 0.3 }, box: {},
      };
    },
    lens: (c, s) => ({ fit: [-25, 6, 38], pts: [...headOf(who(s, "mother")), ...around(SPRING_TOP, 0.12)], o: { pad: 0.84, face: 0.48, push: 0.07 } }),
  },
  S20: {
    stage: (c) => ({ people: [], castle: { built: 1, boing: c.tau + 0.05 }, box: {}, cat: { c: CBL, face: "bored" } }),
    lens: () => ({ fit: [-20, 4, 26], pts: around(SPRING_TOP, 0.13), o: { pad: 0.88, face: 0.5, push: 0.14 } }),
  },
  S21: {
    stage: (c) => ({ people: [], cat: { c: { ...CBL, yaw: 0.2, headPitch: 0.05 * ss(0.2, 0.6, c.tau) }, face: c.tau > 0.35 ? "blink" : "bored" }, castle: { built: 1 }, box: {} }),
    lens: (c, s) => ({ fit: [-12, 8, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.9, face: 0.5, push: 0.08 } }),
  },
  S22: {
    stage: (c) => {
      const m0 = MBX;
      const m = mother(c.t, { ...m0, armR: 1.7 + 0.15 * Math.sin(c.tau * 5), outR: 0.15, armL: 0.4, headPitch: 0.45 }, "joy");
      return {
        people: [m], cat: { c: { ...CB, lookY: 0.8, lookX: 0.3 }, face: "bored" }, castle: { built: 1 }, box: {},
        props: <Feather hand={heldWorld(m.pose, "R", ADULT)} tip={FEATHER_TIP(c.tau)} t={c.t} />,
      };
    },
    lens: (c, s) => ({ fit: [10, 8, 40], pts: [...headOf(who(s, "mother")), ...boxPts()], o: { pad: 0.84, face: 0.44, push: 0.06 } }),
  },
  S23: {
    stage: (c) => {
      const m0 = MBX;
      const m = mother(c.t, { ...m0, armR: 1.7 + 0.15 * Math.sin(c.tau * 5), outR: 0.15, armL: 0.4 }, "joy");
      return {
        people: [m], cat: { c: { ...CB, headPitch: -0.15, lookY: 1, lookX: 0.5 }, face: "side" }, castle: { built: 1 }, box: {},
        props: <Feather hand={heldWorld(m.pose, "R", ADULT)} tip={FEATHER_TIP(c.tau)} t={c.t} />,
      };
    },
    lens: (c, s) => ({ fit: [-18, 6, 30], pts: [...catHead(s.cat!.c, 0.18), ...around([FEATHER_TIP(c.tau)[0], FEATHER_TIP(c.tau)[1] - 0.25, FEATHER_TIP(c.tau)[2]], 0.06)], o: { pad: 0.86, face: 0.5, push: 0.08 } }),
  },
  S24: {
    stage: (c) => ({ people: [], cat: { c: { ...CB, headPitch: -0.1, headRoll: -0.12 * ss(0, 0.8, c.tau), lookY: 0.6, lookX: 0.6 }, face: "squint" }, castle: { built: 1 }, box: {} }),
    lens: (c, s) => ({ fit: [-6, 4, 26], pts: catHead(s.cat!.c, 0.16), o: { pad: 0.92, face: 0.5, push: 0.18 } }),
  },
  S25: {
    stage: (c) => {
      const m0 = { x: 0.05, z: -2.95, yaw: 0.2 };
      const m = mother(c.t, { ...m0, armR: 1.1, outR: 0.05, armL: 0.3, headPitch: 0.4 }, "sly");
      return {
        people: [m], cat: { c: { ...CB, headYaw: 0.5, headPitch: 0.4, lookX: 0.6, lookY: -0.6 }, face: "stare" }, castle: { built: 1 }, box: {},
        props: <Laser hand={heldWorld(m.pose, "R", ADULT)} dot={DOT(c.tau)} />,
      };
    },
    lens: (c, s) => ({ fit: [12, 12, 42], pts: [...headOf(who(s, "mother")), ...boxPts(), ...around(DOT(c.tau), 0.1)], o: { pad: 0.84, face: 0.44, push: 0.06 } }),
  },
  S26: {
    stage: (c) => {
      const u = ss(0.2, 0.8, c.tau);
      const dot: V3 = DOT(0.9);
      const fly = c.tau > 0.2 && c.tau < 0.8;
      const yaw = yawTo([CB.x, CB.z], [dot[0], dot[2]]);
      const cp: CatPose = c.tau <= 0.2
        ? { ...CB, yaw: lerp(0.3, yaw, ss(0, 0.2, c.tau)), sit: 1 - ss(0, 0.2, c.tau), pitch: 0.2 * ss(0, 0.2, c.tau) }
        : fly
          ? { x: lerp(CB.x, dot[0], u), z: lerp(CB.z, dot[2] - 0.1, u), gy: 0, air: lerp(CB.gy!, 0, u) + 0.45 * Math.sin(u * Math.PI), yaw, pitch: lerp(-0.4, 0.4, u), paw: 1, tailUp: 0.9 }
          : { x: dot[0], z: dot[2] - 0.1, yaw, pitch: 0.2, paw: 0.6, tailUp: 0.8 };
      return {
        people: [], cat: { c: cp, face: "wide" }, castle: { built: 1 }, box: {},
        props: <Laser hand={[1.2, 1.3, -1.1]} dot={dot} />,
      };
    },
    lens: (c, s) => ({ fit: [70, 8, 40], pts: [...boxPts(), ...around(DOT(0.9), 0.3)], o: { pad: 0.82, face: 0.5, push: 0.06, follow: false } }),
  },
  S27: {
    stage: (c) => ({ people: [], cat: { c: { ...CB, yaw: 0, earL: 0.2, earR: 0.2 }, face: "stare" }, castle: { built: 1 }, box: {} }),
    lens: (c, s) => ({ fit: [0, 4, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.9, face: 0.5, push: 0.12 } }),
  },
  // ---------------------------------------------------------------- the dog
  S28: {
    stage: (c) => {
      const u = ss(0, 1, c.tau / c.d);
      const a: V3 = [2.0, 0, -2.25], b: V3 = [1.2, 0, -2.25];
      const p = mix3(a, b, u);
      return { people: [], dog: { p: [p[0], 0.05 * Math.abs(Math.sin(c.tau * 12)), p[2]], yaw: yawTo([a[0], a[2]], [b[0], b[2]]) }, cat: { c: { ...CB, headYaw: 0.5 }, face: "bored" }, castle: { built: 1 }, box: {} };
    },
    lens: (c, s) => ({ fit: [-50, 8, 40], pts: dogAll(s.dog!), o: { pad: 0.72, face: 0.55, push: 0.05, follow: true } }),
  },
  S29: {
    stage: (c) => {
      const u = ss(0.05, 0.6, c.tau);
      const a: V3 = [1.2, 0, -2.25];
      const p = mix3(a, HAM, u);
      return {
        people: [], dog: { p: [p[0], p[1] + 0.3 * Math.sin(u * Math.PI), p[2]], yaw: lerp(yawTo([a[0], a[2]], [HAM[0], HAM[2]]), 0, ss(0.5, 0.9, c.tau)) },
        cat: { c: { ...CB, headYaw: 0.6 }, face: "bored" }, castle: { built: 1 }, box: {},
      };
    },
    lens: () => ({ fit: [22, 10, 40], pts: [...around([HAM[0], 0.7, HAM[2]], 0.45), ...around([1.2, 0.3, -2.25], 0.3)], o: { pad: 0.84, face: 0.5, push: 0.06 } }),
  },
  S30: {
    stage: (c) => ({ people: [], cat: { c: { ...CB, yaw: 0.5, headYaw: 0.3, earL: -0.25, earR: -0.25, lookX: 1 }, face: "wide" }, castle: { built: 1 }, box: {}, dog: dogLoves(c.tau) }),
    lens: (c, s) => ({ fit: [-10, 2, 30], pts: catHead(s.cat!.c, 0.17), o: { pad: 0.84, face: 0.5, push: 0.3 } }),
  },
  S30b: {
    stage: (c) => ({ people: [], dog: { p: HAM, yaw: 0.35 * Math.sin(c.tau * 2) }, cat: { c: { ...CB, yaw: 0.9 }, face: "wide" }, castle: { built: 1 }, box: {} }),
    lens: () => ({ fit: [-18, 12, 38], pts: castlePts(), o: { pad: 0.82, face: 0.5, push: 0.06 } }),
  },
  S31: {
    stage: (c) => ({ people: [], dog: dogLoves(c.tau), castle: { built: 1 }, box: {}, hearts: [{ p: [HAM[0] + 0.2, HAM[1] + 0.75, HAM[2] + 0.2], at: 0.2, s: 0.8 }] }),
    lens: (c, s) => ({ fit: [10, 6, 30], pts: dogHead(s.dog!), o: { pad: 0.86, face: 0.5, push: 0.1 } }),
  },
  S32: {
    stage: (c) => {
      const m = photographer(c);
      return { people: [m], dog: dogLoves(c.tau), castle: { built: 1 }, box: {}, cat: { c: CB, face: "annoyed" }, props: heldPhone(m), flash: [0.45] };
    },
    lens: (c, s) => ({ fit: [-35, 8, 40], pts: [...headOf(who(s, "mother")), ...dogHead(s.dog!)], o: { pad: 0.84, face: 0.46, push: 0.08 } }),
    dof: 1.6,
  },
  S33: {
    stage: (c) => {
      const m = photographer(c);
      const f = facePoint(m.pose, ADULT);
      return { people: [m], dog: dogLoves(c.tau), castle: { built: 1 }, box: {}, props: heldPhone(m), flash: [0.08, 0.3, 0.52], hearts: [{ p: [f[0], f[1] + 0.3, f[2]], at: 0.15, s: 0.8 }] };
    },
    lens: (c, s) => ({ fit: [-62, 6, 34], pts: [...headOf(who(s, "mother"))], o: { pad: 0.86, face: 0.5, push: 0.1 } }),
  },
  S34: {
    stage: (c) => ({ people: [], cat: { c: { ...CB, yaw: 0, earL: 0.35, earR: 0.35, tailSwish: 1 }, face: "annoyed" }, castle: { built: 1 }, box: {}, dog: dogLoves(c.tau) }),
    lens: (c, s) => ({ fit: [4, 4, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.9, face: 0.5, push: 0.1 } }),
  },
  S35: {
    stage: (c) => {
      const m = photographer(c);
      return { people: [m], dog: dogLoves(c.tau), cat: { c: { ...CB, yaw: 0.7, headYaw: 0.3 }, face: "annoyed" }, castle: { built: 1 }, box: {}, props: heldPhone(m), flash: [0.5] };
    },
    lens: () => ({ pos: [0.05, 1.05, 0.75], look: [0.15, 0.55, -2.5], fov: 46, face: 0.5, push: 0.05 }),
  },
  S36: {
    stage: (c) => ({ people: [], cat: { c: { ...CB, yaw: 0.2, headRoll: 0.16 * ss(0, 0.6, c.tau), lookX: 0.8 }, face: "squint" }, castle: { built: 1 }, box: {}, dog: dogLoves(c.tau) }),
    lens: (c, s) => ({ fit: [-4, 6, 26], pts: catHead(s.cat!.c, 0.16), o: { pad: 0.92, face: 0.5, push: 0.12 } }),
  },
  S37: {
    stage: (c) => {
      const sink = ss(0.1, 0.9, c.tau);
      return { people: [], cat: { c: { ...CB, yaw: lerp(0.4, 1.3, ss(0, 0.5, c.tau)), sit: 1 - sink, loaf: sink, lookX: 0.6 }, face: "stare" }, dog: dogLoves(c.tau), castle: { built: 1 }, box: {} };
    },
    lens: (c, s) => ({ fit: [-16, 10, 34], pts: [...catHead(s.cat!.c, 0.2), ...dogHead(s.dog!)], o: { pad: 0.84, face: 0.5, push: 0.07 } }),
  },
  S38: {
    stage: (c) => ({ people: [], castle: { built: 1 }, box: { eye: c.tau > 0.12 ? 1 : ss(0, 0.12, c.tau) }, dog: dogLoves(c.tau) }),
    lens: () => ({ pos: [HOLE[0] + 0.08, HOLE[1] + 0.04, HOLE[2] + 0.55], look: HOLE, fov: 30, face: 0.5, push: 0.22 }),
  },
  S39: {
    stage: (c) => {
      const u = ss(0.0, 0.5, c.tau), w = ss(0.5, 1, c.tau / c.d);
      const down: V3 = [1.15, 0, -2.2];
      const p = c.tau < 0.5 ? mix3(HAM, down, u) : mix3(down, [2.05, 0, -2.0], w);
      return {
        people: [], dog: { p: [p[0], c.tau < 0.5 ? p[1] + 0.25 * Math.sin(u * Math.PI) : 0, p[2]], yaw: c.tau < 0.5 ? 0.6 : yawTo([down[0], down[2]], [2.05, -2.0]) },
        cat: { c: { ...CBL, yaw: 1.3 }, face: "stare" }, castle: { built: 1 }, box: {},
      };
    },
    lens: () => ({ pos: [1.35, 1.05, 1.0], look: [1.45, 0.45, -2.2], fov: 52, face: 0.5, push: 0.05 }),
  },
  // ---------------------------------------------------------------- that night
  S40: {
    stage: (c) => {
      const m0 = { x: BOX.p[0], z: BOX.p[2] - 0.62, yaw: 0 };
      const press = ss(0.2, 0.9, c.tau);
      return {
        people: [mother(c.t, { ...m0, pitch: 0.35 + 0.15 * press, armL: 1.0 - 0.15 * press, armR: 1.0 - 0.15 * press, outL: 0.1, outR: 0.1, headPitch: 0.35 }, "happy", MOTHER_PJ)],
        castle: { built: 1 }, box: { squash: press }, night: true,
      };
    },
    lens: (c, s) => ({ fit: [14, 10, 40], pts: [...headOf(who(s, "mother")), ...boxPts()], o: { pad: 0.84, face: 0.46, push: 0.06 } }),
  },
  S41: {
    stage: () => ({ people: [], castle: { built: 1 }, box: null, night: true, props: <><FlatBox /><RecycleBin /></> }),
    lens: () => ({ fit: [12, 32, 36], pts: [...around([FLAT.p[0], 0.05, FLAT.p[2]], 0.5, 0.1), ...around([BIN[0], 0.3, BIN[2]], 0.25)], o: { pad: 0.84, face: 0.5, push: 0.08 } }),
  },
  S42: {
    stage: (c) => {
      const u = ss(0, 0.45, c.tau);
      const cp: CatPose = { x: lerp(FLAT.p[0] + 0.6, FLAT.p[0], u), z: FLAT.p[2] + 0.05, gy: FLAT.s[1], yaw: lerp(-Math.PI / 2, 0.2, ss(0.3, 0.6, c.tau)), walk: c.tau * 6, stride: 0.7 * (1 - ss(0.35, 0.5, c.tau)), sit: ss(0.45, 0.75, c.tau), tailUp: 0.8 };
      return { people: [], cat: { c: cp, face: "smug" }, castle: { built: 1 }, box: null, night: true, props: <><FlatBox /><RecycleBin /></> };
    },
    lens: (c, s) => ({ fit: [14, 12, 36], pts: [...around([FLAT.p[0], 0.25, FLAT.p[2]], 0.5, 0.25)], o: { pad: 0.84, face: 0.5, push: 0.07 } }),
  },
  S43: {
    stage: (c) => ({ people: [], cat: { c: { x: FLAT.p[0], z: FLAT.p[2] + 0.05, gy: FLAT.s[1], yaw: 0.2, loaf: 1, tailSwish: 0.3 }, face: "content" }, castle: { built: 1 }, box: null, night: true, props: <><FlatBox /><RecycleBin /></> }),
    lens: (c, s) => ({ fit: [8, 8, 28], pts: catHead(s.cat!.c, 0.17), o: { pad: 0.9, face: 0.5, push: 0.1 } }),
  },
  S44: {
    stage: (c) => ({ people: [], cat: { c: { x: FLAT.p[0], z: FLAT.p[2] + 0.05, gy: FLAT.s[1], yaw: 0.6, loaf: 1, tailSwish: 0.3, headYaw: -0.4 }, face: "smug" }, castle: { built: 1 }, box: null, night: true, props: <><FlatBox /><RecycleBin /></> }),
    lens: () => ({ pos: [FLAT.p[0] + 1.2, 0.1, FLAT.p[2] + 1.15], look: [FLAT.p[0], 0.2, FLAT.p[2]], fov: 38, face: 0.5, push: 0.1 }),
  },
  S45: {
    stage: (c) => {
      const m0 = { x: -0.1, z: -3.3, yaw: -0.1 };
      const m = mother(c.t, { ...m0, armL: 1.3, armR: 1.3, outL: 0.05, outR: 0.05, headPitch: 0.3 + 0.12 * ss(0, 0.5, c.tau) - 0.1 * ss(0.5, 1, c.tau) }, "sad", MOTHER_PJ);
      const a = heldWorld(m.pose, "L", ADULT), b = heldWorld(m.pose, "R", ADULT);
      const h = mix3(a, b, 0.5);
      return {
        people: [m], cat: { c: { x: FLAT.p[0] - 0.15, z: FLAT.p[2] + 0.1, gy: FLAT.s[1], yaw: 0.4, sit: 1, headPitch: -0.2, lookY: 0.6, lookX: 0.4 }, face: "bored" },
        castle: { built: 1 }, box: null, night: true,
        props: <><FlatBox /><RecycleBin /><group rotation={[0, 0, 0]}><ShoeBox p={[h[0], h[1] - 0.06, h[2]]} lid={false} /></group></>,
      };
    },
    lens: (c, s) => ({ fit: [12, 8, 40], pts: [...headOf(who(s, "mother")), ...catHead(s.cat!.c, 0.2)], o: { pad: 0.84, face: 0.44, push: 0.06 } }),
  },
  S46: {
    stage: () => ({ people: [], castle: { built: 1 }, box: null, night: true, props: <><FlatBox /><RecycleBin /><ShoeBox /></> }),
    lens: () => ({ fit: [10, 28, 26], pts: around([SHOE.p[0] + 0.1, 0.07, SHOE.p[2]], 0.28, 0.08), o: { pad: 0.86, face: 0.5, push: 0.12 } }),
  },
  S47: {
    stage: (c) => {
      const m0 = { x: -0.1, z: -3.3, yaw: -0.1 };
      return { people: [mother(c.t, { ...m0, armL: 0.3, armR: 0.3, outL: 0.3, outR: 0.3, headPitch: 0.3, headYaw: 0.3 * ss(0, 0.5, c.tau) }, "curious", MOTHER_PJ)], castle: { built: 1 }, box: null, night: true, props: <><FlatBox /><RecycleBin /><ShoeBox /></> };
    },
    lens: (c, s) => ({ fit: [-6, 4, 30], pts: headOf(who(s, "mother")), o: { pad: 0.88, face: 0.5, push: 0.1 } }),
  },
  S48: {
    stage: (c) => ({
      people: [], cat: { c: { x: SHOE.p[0], z: SHOE.p[2] + 0.04, gy: 0.014, yaw: 0, loaf: 1, tailSwish: 0.4, headRoll: 0.05 * Math.sin(c.tau * 1.5) }, face: c.tau > 0.5 ? "content" : "smug" },
      castle: { built: 1 }, box: null, night: true, props: <><FlatBox /><RecycleBin /><ShoeBox /></>,
    }),
    lens: (c, s) => ({ fit: [30, 32, 30], pts: [...catAll(s.cat!.c), ...around([SHOE.p[0], 0.06, SHOE.p[2]], 0.24, 0.06)], o: { pad: 0.8, face: 0.5, push: 0.08 } }),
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
export const stageAt = (i: number, t: number): Stage => SPECS[SHOTS[i].id].stage(ctxOf(i, t));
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
    return cf.pos[1] < 0.08 ? { ...cf, pos: [cf.pos[0], 0.08, cf.pos[2]] } : cf;
  }
  const k = 1 - (Ls.push ?? 0.06) * c.tau;
  const p = Ls.pos, s = Ls.look;
  return aim([s[0] + (p[0] - s[0]) * k, s[1] + (p[1] - s[1]) * k, s[2] + (p[2] - s[2]) * k], s, Ls.fov, Ls.face ?? 0.46);
};

export const BoxFilm: React.FC<{ sub?: boolean; captions?: boolean }> = ({ sub = false, captions = true }) => {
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
  const flash = FLASH_AT(stg.flash ?? [], tau);
  const world = (
    <>
      {stg.castle ? <Castle built={stg.castle.built} boing={stg.castle.boing} t={t} /> : null}
      {stg.box ? <CardBox closed={stg.box.closed} squash={stg.box.squash} eye={stg.box.eye} /> : null}
      {stg.props}
      {(stg.hearts ?? []).map((h, k) => <Heart key={k} p={h.p} u={(tau - h.at) / 0.9} s={h.s} />)}
      {stg.people.map((a) => <Blocky key={a.key} pose={a.pose} look={a.look} emotion={a.emo} blink={a.blink ?? autoBlink(t, a.seed)} scale={a.s} />)}
      {stg.cat ? <Cat c={stg.cat.c} face={stg.cat.face} t={t} shadow={(stg.cat.c.air ?? 0) < 0.05} /> : null}
      {stg.dog ? <Dog p={stg.dog.p} yaw={stg.dog.yaw} t={t} /> : null}
    </>
  );
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View mood={mood} cam={cam} t={t} blur={spec.dof ?? 1.2} sky={false}>
        <Home t={t} night={stg.night}>{world}</Home>
      </View>
      {flash > 0 ? <AbsoluteFill style={{ background: "#ffffff", opacity: 0.85 * flash }} /> : null}
      {captions && ready ? <PopCaptions chunks={CHUNKS} t={tc} until={CAP_UNTIL} /> : null}
    </AbsoluteFill>
  );
};
