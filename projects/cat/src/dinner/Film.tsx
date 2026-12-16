// "Dinner Is at Six": the cat ignores Mother all day, loves her desperately from 5:55, eats three bites and leaves.
// 38 shots, hard cuts on the words (plan.gen.ts), a push-in inside every shot. Same house, cat, Mother and dog as
// "Not Today, Mother"; new props in ep/props.tsx (wall clock, laptop, can, bowl food).
import React from "react";
import type { V3 } from "../blocky/motion";
import { heldWorld, facePoint } from "../library/characters";
import { ADULT } from "../cat/cast";
import { catPoints } from "../cat/kitty";
import type { CatPose } from "../cat/kitty";
import { Bx, Card, Cyl, HOME } from "../cat/sets";
import { textTex } from "../library/props";
import { DURATION, SHOTS, WORDS } from "./plan.gen";
import { CLOCK_FACE, Can, Laptop, LAPTOP_TOP, SCREEN_C, WallClock } from "../ep/props";
import {
  around, bodyOf, catAll, catHead, dogAll, dogHead, EYE_STAND, headOf, lerp, lookAt, makeFilm, mother, onFridge, sitting, ss, upperOf, who, yawTo,
} from "../ep/film";
import type { Shot, Stage } from "../ep/film";

// ------------------------------------------------------------------ marks
const C0: CatPose = { x: 1.95, z: -2.98, gy: HOME.seat, yaw: 0.35, loaf: 1, tailUp: 0, tailSwish: 0.5 };
const M0 = { x: 1.42, z: -2.2, yaw: 0 };
M0.yaw = yawTo([M0.x, M0.z], [C0.x, C0.z]);
const CTOP = HOME.counter.h;
const CC: CatPose = { x: -3.1, z: -3.58, gy: CTOP, yaw: 0, sit: 1, tailUp: 0.4, tailSwish: 0.4 }; // the cat on the counter
const MC = { x: -2.82, z: -2.8, yaw: 0 }; // Mother at the counter facing the cat
MC.yaw = yawTo([MC.x, MC.z], [CC.x, CC.z]);
const MS = { x: -1.25, z: -2.7, yaw: 0.25 }; // Mother in the kitchen, standing, facing the room
const DBOWL: V3 = [-1.15, 0, -2.2]; // the dinner bowl on the kitchen floor
const KC: V3 = [-0.6, 0, -2.55]; // Mother under the clock

const Bowl: React.FC<{ p: V3; food?: number }> = ({ p, food = 0 }) => (
  <group position={p}>
    <Cyl r={0.13} r2={0.1} h={0.07} p={[0, 0.035, 0]} c="#e8402a" rough={0.3} />
    <Card tex={textTex("bowl0", ["CAT"], { w: 256, h: 96, fg: "#ffffff" })} w={0.16} h={0.06} p={[0, 0.04, 0.122]} r={[-0.32, 0, 0]} />
    {food > 0 ? <Bx s={[0.17, 0.05 * food + 0.01, 0.17]} p={[0, 0.07, 0]} c="#9a5a32" round={0.02} rough={0.85} /> : null}
  </group>
);

const clockAt = (t: number) => (t < 7.3 ? "9:00" : t < 11.7 ? "12:00" : t < 15 ? "3:00" : t < 24.2 ? "5:55" : t < 36.3 ? "5:57" : t < 47.9 ? "6:00" : "7:00");
const S = (id: string) => SHOTS.find((s) => s.id === id)!;
const typed = (t: number) => {
  const s = S("D25");
  if (t < s.t) return "";
  return "f".repeat(Math.max(1, Math.min(8, Math.ceil(8 * ss(s.t + 0.1, s.t + 1.1, t)))));
};

// a cat screaming: mouth open, head up, a small jitter
const scream = (c: CatPose, tau: number): CatPose => ({ ...c, headPitch: (c.headPitch ?? 0) - 0.05 * Math.abs(Math.sin(tau * 22)), earL: -0.3, earR: -0.3 });

const SPECS: Record<string, Shot> = {
  // ---------------------------------------------------------------- cold open: 5:55
  D01: {
    stage: (c) => ({
      place: "home", subj: ["cat"], noPhone: true, clock: "5:55", closeUp: true,
      people: [mother(c.t, { ...MC, pitch: 0.08, armL: 0.3, armR: 0.3, headPitch: 0.45 }, "shock")],
      cat: { c: scream({ ...CC, headPitch: -0.45, lookY: 0.4 }, c.tau), face: "scream" },
    }),
    lens: (c, s) => ({ fit: [-30, 6, 38], pts: catAll(s.cat!.c), o: { pad: 0.8, face: 0.5, push: 0.1 } }),
  },
  D02: {
    stage: (c) => ({
      place: "home", subj: ["cat"], noPhone: true, clock: "5:55", closeUp: true,
      people: [mother(c.t, { ...MC, pitch: 0.08, armL: 0.3, armR: 0.3, headPitch: 0.45 }, "shock")],
      cat: { c: scream({ ...CC, headPitch: -0.5, lookY: 0.5, pitch: -0.05 }, c.tau), face: "scream" },
    }),
    lens: (c, s) => ({ fit: [-28, -4, 30], pts: catHead(s.cat!.c, 0.17), o: { pad: 0.82, face: 0.5, push: 0.2 } }),
  },
  // ---------------------------------------------------------------- the day: I do not need Mother
  D03: {
    stage: (c) => {
      const m0 = { x: 0.95, z: -1.55, yaw: 0 };
      m0.yaw = yawTo([m0.x, m0.z], [C0.x, C0.z]);
      return {
        place: "home", subj: ["cat"], noPhone: true,
        people: [mother(c.t, { ...m0, armR: 1.2 + 0.25 * Math.sin(c.tau * 10), outR: 0.3, armL: 0.2, ...lookAt(m0, [m0.x, EYE_STAND, m0.z], [C0.x, 0.6, C0.z]) }, "happy")],
        cat: { c: { ...C0, headYaw: -0.3, lookX: 0.3 }, face: "bored" },
      };
    },
    lens: (c, s) => ({ fit: [15, 8, 36], pts: catAll(s.cat!.c), o: { pad: 0.84, face: 0.5, push: 0.07 } }),
  },
  D04: {
    stage: (c) => ({ place: "home", subj: ["cat"], noPhone: true, closeUp: true, people: [], cat: { c: { ...C0, headYaw: -0.15, headRoll: 0.1 * ss(0.2, 1, c.tau), lookX: 0.1 }, face: c.tau > 0.7 && c.tau < 0.95 ? "blink" : "bored" } }),
    lens: (c, s) => ({ fit: [14, 4, 26], pts: catHead(s.cat!.c, 0.17), o: { pad: 0.9, face: 0.5, push: 0.08 } }),
  },
  D05: {
    stage: (c) => {
      const m0 = { x: -0.85, z: -2.45, yaw: 0 };
      m0.yaw = yawTo([m0.x, m0.z], [-1.75, -3.49]);
      return {
        place: "home", subj: [], noPhone: true, clock: "9:00",
        people: [mother(c.t, { ...m0, armR: 2.5 + 0.2 * Math.sin(c.tau * 12), outR: 0.35, armL: 0.9, ...lookAt(m0, [m0.x, EYE_STAND, m0.z], [-1.75, 2.1, -3.49]) }, "happy")],
        cat: { c: onFridge({ headPitch: 0.25, lookY: -0.4 }), face: "bored" },
      };
    },
    lens: () => ({ pos: [0.55, 1.35, -0.35], look: [-1.25, 1.85, -3.6], fov: 46, face: 0.5, push: 0.06 }),
  },
  D06: {
    stage: (c) => {
      const turn = ss(0.05, 0.6, c.tau);
      return { place: "home", subj: [], noPhone: true, closeUp: true, people: [], cat: { c: onFridge({ yaw: lerp(-1.09, -2.75, turn), loaf: 1, headPitch: -0.1 }), face: "bored" } };
    },
    lens: (c, s) => ({ fit: [-75, 4, 30], pts: around(catPoints(s.cat!.c).head, 0.2), o: { pad: 0.88, face: 0.5, push: 0.08, follow: false } }),
  },
  D07: {
    stage: (c) => {
      const reach = ss(0.0, 1.0, c.tau);
      return {
        place: "home", subj: ["cat"], noPhone: true, closeUp: true,
        people: [mother(c.t, { ...M0, pitch: 0.4, armR: 0.9 + 0.5 * reach, outR: 0.12, armL: 0.3, ...lookAt(M0, [M0.x, 1.4, M0.z], [C0.x, 0.8, C0.z]) }, "love")],
        cat: { c: { ...C0, headYaw: 0.2 }, face: "bored" },
      };
    },
    lens: (c, s) => ({ fit: [40, 8, 36], pts: [...catAll(s.cat!.c), ...headOf(who(s, "mother"))], o: { pad: 0.84, face: 0.5, push: 0.07 } }),
  },
  D08: {
    stage: (c) => {
      const slide = ss(0.15, 0.45, c.tau);
      return {
        place: "home", subj: ["cat"], noPhone: true, closeUp: true,
        people: [mother(c.t, { ...M0, pitch: 0.42, armR: 1.4 + 0.06 * Math.sin(c.tau * 9), outR: 0.12, armL: 0.3, headPitch: 0.4 }, "love")],
        cat: { c: { ...C0, x: C0.x + 0.13 * slide, headYaw: 0.35, lookX: -0.8 }, face: "side" },
      };
    },
    lens: (c, s) => ({ fit: [55, 12, 32], pts: [...catHead(s.cat!.c, 0.2), heldWorld(who(s, "mother").pose, "R", ADULT)], o: { pad: 0.82, face: 0.5, push: 0.08 } }),
  },
  D09: {
    stage: (c) => ({
      place: "home", subj: ["cat"], noPhone: true, closeUp: true,
      people: [mother(c.t, { ...M0, pitch: 0.42, armR: 1.4 + 0.08 * Math.sin(c.tau * 11), outR: 0.12, armL: 0.3, headPitch: 0.4 }, "sad")],
      cat: { c: { ...C0, x: C0.x + 0.13, headYaw: 0.2, headRoll: -0.1, lookX: -0.5 }, face: "smug" },
    }),
    lens: (c, s) => ({ fit: [45, 6, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.88, face: 0.5, push: 0.09 } }),
  },
  D10: {
    stage: (c) => {
      const m0 = { x: KC[0], z: KC[2], yaw: -0.35 };
      return {
        place: "home", subj: ["mother"], noPhone: true, clock: "3:00", closeUp: true,
        people: [mother(c.t, { ...m0, armR: 2.2, outR: -0.15, armL: 0.25, headPitch: -0.25 + 0.05 * Math.sin(c.tau * 8) }, "joy")],
      };
    },
    lens: () => ({ pos: [0.25, 1.45, -0.6], look: [-0.75, 1.75, -3.4], fov: 44, face: 0.5, push: 0.07 }),
  },
  D11: {
    stage: (c) => ({ place: "home", subj: ["cat"], noPhone: true, closeUp: true, people: [], cat: { c: onFridge({ headPitch: 0.1, earR: c.tau > 0.5 && c.tau < 0.8 ? 0.9 * Math.sin(((c.tau - 0.5) / 0.3) * Math.PI) : 0 }), face: "content" } }),
    lens: (c, s) => ({ fit: [-62, -8, 28], pts: catHead(s.cat!.c, 0.19), o: { pad: 0.88, face: 0.5, push: 0.07 } }),
  },
  // ---------------------------------------------------------------- 5:55
  D12: {
    stage: () => ({ place: "home", subj: [], noPhone: true, clock: "5:55", people: [] }),
    lens: () => ({ pos: [CLOCK_FACE[0] + 0.12, CLOCK_FACE[1] - 0.05, CLOCK_FACE[2] + 1.3], look: CLOCK_FACE, fov: 30, face: 0.5, push: 0.35 }),
  },
  D13: {
    stage: (c) => {
      const u = ss(0, 1.6, c.tau);
      const cp: CatPose = { x: lerp(0.9, -2.15, u), z: -2.35, yaw: -Math.PI / 2, walk: c.tau * 16, stride: 1, tailUp: 0.7, tailSwish: 0.2, headPitch: -0.2 };
      return {
        place: "home", subj: ["cat"], noPhone: true,
        people: [mother(c.t, { x: -2.9, z: -2.5, yaw: 0.55, armL: 0.3, armR: 0.3, headYaw: 0.3, headPitch: 0.35 }, "shock")],
        cat: { c: scream(cp, c.tau), face: "scream" },
      };
    },
    lens: (c, s) => ({ fit: [-55, 6, 34], pts: catAll(s.cat!.c), o: { pad: 0.7, face: 0.55, push: 0.04, follow: true } }),
  },
  D14: {
    stage: (c) => {
      const m = { x: -2.9, z: -2.5, yaw: 0.55 };
      const a = 0.6 + c.tau * 2.2;
      const r = 0.4;
      const cp: CatPose = { x: m.x + Math.sin(a) * r, z: m.z + Math.cos(a) * r, yaw: a + Math.PI / 2, walk: c.tau * 7, stride: 0.6, tailUp: 1, tailSwish: 0.3, headRoll: 0.35, headYaw: -0.35 };
      return {
        place: "home", subj: [], noPhone: true, soft: ["cat|mother"],
        people: [mother(c.t, { ...m, armL: 0.3, armR: 0.3, ...lookAt(m, [m.x, EYE_STAND, m.z], [cp.x, 0.2, cp.z]) }, "curious")],
        cat: { c: cp, face: "content" },
        hearts: [{ p: [cp.x, 0.75, cp.z], at: 0.2, s: 0.8 }, { p: [cp.x + 0.1, 0.85, cp.z], at: 0.9, s: 0.7 }],
      };
    },
    lens: (c, s) => ({ fit: [35, 16, 38], pts: [...bodyOf(who(s, "mother")), ...around([-2.9, 0.25, -2.5], 0.6, 0.25)], o: { pad: 0.84, face: 0.46, push: 0.06, follow: false } }),
  },
  D15: {
    stage: (c) => {
      const m = { x: -2.9, z: -2.5, yaw: 0.55 };
      const lean = 0.25 + 0.15 * Math.sin(c.tau * 9);
      const cp: CatPose = { x: m.x + 0.36, z: m.z + 0.12, yaw: -0.2, walk: c.tau * 5, stride: 0.4, tailUp: 1, tailSwish: 0.5, headRoll: 0.4 + lean, headYaw: -0.5, pitch: -0.05 };
      return {
        place: "home", subj: ["cat"], noPhone: true, closeUp: true, soft: ["cat|mother"],
        people: [mother(c.t, { ...m, armL: 0.3, armR: 0.3, headPitch: 0.5 }, "curious")],
        cat: { c: cp, face: "content" },
      };
    },
    lens: (c, s) => ({ fit: [-30, -4, 34], pts: catAll(s.cat!.c), o: { pad: 0.82, face: 0.5, push: 0.08 } }),
  },
  D16: {
    stage: (c) => {
      const m = { x: -2.9, z: -2.5, yaw: 0.55 };
      const f = ss(0.12, 0.42, c.tau);
      const cp: CatPose = { x: m.x + 0.38, z: m.z + 0.16, yaw: -0.2, loaf: f, roll: 1.45 * f, tailUp: 1 - f, tailSwish: 0.4, headRoll: 0.2 };
      return {
        place: "home", subj: ["cat"], noPhone: true, soft: ["cat|mother"],
        people: [mother(c.t, { ...m, armL: 0.3, armR: 0.3, headPitch: 0.5 }, f > 0.5 ? "shock" : "curious")],
        cat: { c: cp, face: f > 0.5 ? "bored" : "content" },
      };
    },
    lens: (c, s) => ({ fit: [10, 22, 34], pts: [...catAll({ ...s.cat!.c, roll: 0, loaf: 0 }), ...around([-2.9, 0.3, -2.5], 0.25)], o: { pad: 0.8, face: 0.5, push: 0.06, follow: false } }),
  },
  D17: {
    stage: (c) => {
      const m0 = { x: KC[0], z: KC[2], yaw: 0.1 };
      const pt = ss(0.1, 0.45, c.tau);
      return {
        place: "home", subj: ["mother"], noPhone: true, clock: "5:56", closeUp: true,
        people: [mother(c.t, { ...m0, armR: 0.3 + 2.25 * pt, outR: 0.15 + 0.45 * pt, armL: 0.3, headYaw: -0.35 * pt, headPitch: 0.35 - 0.45 * pt }, "sly")],
        cat: { c: { x: KC[0] + 0.42, z: KC[2] + 0.5, yaw: -0.4, sit: 1, tailUp: 0.3, headPitch: -0.45, lookY: 0.5 }, face: "wide" },
      };
    },
    lens: () => ({ pos: [0.3, 1.25, -0.45], look: [-0.8, 1.45, -3.2], fov: 46, face: 0.5, push: 0.06 }),
  },
  D18: {
    stage: () => ({ place: "home", subj: [], noPhone: true, clock: "5:57", people: [] }),
    lens: () => ({ pos: [CLOCK_FACE[0] - 0.15, CLOCK_FACE[1] + 0.05, CLOCK_FACE[2] + 1.1], look: CLOCK_FACE, fov: 28, face: 0.5, push: 0.25 }),
  },
  D19: {
    stage: (c) => ({
      place: "home", subj: ["cat"], noPhone: true, closeUp: true,
      people: [mother(c.t, { x: KC[0], z: KC[2], yaw: 0.1, armL: 0.3, armR: 0.3, headPitch: 0.5 }, "sly")],
      cat: { c: { x: KC[0] + 0.42, z: KC[2] + 0.5, yaw: 0.2, sit: 1, tailUp: 0.2, tailSwish: 0.9, headPitch: -0.1, headRoll: 0.12 }, face: "squint" },
    }),
    lens: (c, s) => ({ fit: [18, 6, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.88, face: 0.5, push: 0.08 } }),
  },
  // ---------------------------------------------------------------- the screaming
  D20: {
    stage: (c) => ({
      place: "home", subj: ["cat"], noPhone: true, closeUp: true,
      props: <Bowl p={DBOWL} />,
      cat: { c: scream({ x: DBOWL[0] - 0.42, z: DBOWL[2], yaw: Math.PI / 2, sit: 0.6, tailUp: 0.6, headPitch: 0.25 }, c.tau), face: "scream" },
      people: [],
    }),
    lens: (c, s) => ({ fit: [60, 12, 32], pts: [...catHead(s.cat!.c, 0.2), ...around([DBOWL[0], 0.05, DBOWL[2]], 0.14)], o: { pad: 0.84, face: 0.5, push: 0.08 } }),
  },
  D21: {
    stage: (c) => ({
      place: "home", subj: [], noPhone: true, closeUp: true, people: [],
      cat: { c: scream({ x: -4.0, z: -2.85, yaw: Math.PI, sit: 1, tailUp: 0.5, headPitch: -0.15 }, c.tau), face: "scream" },
    }),
    lens: (c, s) => ({ fit: [-40, 12, 40], pts: [...catAll(s.cat!.c), ...around([-4.0, 0.45, -3.3], 0.1)], o: { pad: 0.84, face: 0.5, push: 0.08 } }),
  },
  D22: {
    stage: (c) => ({
      place: "home", subj: [], noPhone: true, closeUp: true, people: [],
      cat: { c: scream({ x: -0.55, z: -2.3, yaw: Math.PI / 2, sit: 0.6, tailUp: 0.6, headPitch: -0.1 }, c.tau), face: "scream" },
      dog: { p: [0.3, 0, -2.3], yaw: -Math.PI / 2 + 0.25 },
    }),
    lens: (c, s) => ({ fit: [35, 10, 36], pts: [...catHead(s.cat!.c, 0.2), ...dogHead(s.dog!)], o: { pad: 0.84, face: 0.5, push: 0.08 } }),
  },
  D23: {
    stage: (c) => {
      const turn = ss(0.05, 0.5, c.tau);
      const go = Math.max(0, c.tau - 0.5);
      return {
        place: "home", subj: [], noPhone: true, people: [],
        cat: { c: { x: -0.55, z: -2.3, yaw: Math.PI / 2, sit: 0.6, tailUp: 0.4 }, face: "bored" },
        dog: { p: [0.3 + 0.5 * go, 0, -2.3 + 0.1 * go], yaw: lerp(-Math.PI / 2 + 0.25, Math.PI / 2 - 0.3, turn) },
      };
    },
    lens: (c, s) => ({ fit: [25, 10, 34], pts: [...dogAll(s.dog!), ...catHead(s.cat!.c, 0.2)], o: { pad: 0.84, face: 0.5, push: 0.06, follow: false } }),
  },
  // ---------------------------------------------------------------- the laptop
  D24: {
    stage: (c) => {
      const land = ss(0, 0.3, c.tau);
      return {
        place: "home", subj: ["mother", "cat"], noPhone: true, soft: ["cat|laptop"],
        people: [sitting(c.t, { armL: 1.0, armR: 1.0, outL: 0.05, outR: 0.05, headPitch: 0.25 }, land > 0.6 ? "shock" : "happy")],
        cat: { c: { x: 2.68, z: -1.8, gy: LAPTOP_TOP, air: 0.3 * (1 - land), yaw: Math.PI / 2 - 0.5, sit: ss(0.3, 0.6, c.tau), tailUp: 0.6, tailSwish: 0.6, headYaw: 0.2 }, face: "smug" },
      };
    },
    lens: (c, s) => ({ fit: [25, 14, 38], pts: [...headOf(who(s, "mother")), ...catAll({ ...s.cat!.c, air: 0 })], o: { pad: 0.82, face: 0.48, push: 0.06, follow: false } }),
  },
  D25: {
    stage: () => ({ place: "home", subj: [], noPhone: true, people: [] }),
    lens: () => ({ pos: [SCREEN_C[0] + 0.03, SCREEN_C[1] + 0.1, SCREEN_C[2] - 0.95], look: SCREEN_C, fov: 30, face: 0.5, push: 0.12 }),
  },
  D26: {
    stage: (c) => ({
      place: "home", subj: ["mother"], noPhone: true, closeUp: true, soft: ["cat|laptop"],
      people: [sitting(c.t, { armL: 0.9, armR: 0.9, outL: 0.1, outR: 0.1, headPitch: 0.05, headYaw: 0.15 }, "sly")],
      cat: { c: { x: 2.68, z: -1.8, gy: LAPTOP_TOP, yaw: Math.PI / 2 - 0.5, sit: 1, tailUp: 0.6, tailSwish: 0.6 }, face: "smug" },
    }),
    lens: (c, s) => ({ fit: [-30, 6, 30], pts: headOf(who(s, "mother")), o: { pad: 0.88, face: 0.5, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- six o'clock
  D27: {
    stage: (c) => {
      const m = mother(c.t, { ...MS, armR: 1.45, outR: -0.05, armL: 1.3, outL: -0.1, headPitch: 0.35 }, "happy");
      const h = heldWorld(m.pose, "R", ADULT, [0, 0, 0]);
      return {
        place: "home", subj: ["mother"], noPhone: true, clock: "6:00", people: [m],
        cat: { c: { x: MS.x + 0.45, z: MS.z + 0.5, yaw: -0.9, sit: 1, tailUp: 0.8, tailSwish: 0.2, headPitch: -0.5, lookY: 0.6 }, face: "wide" },
        props: <Can p={[h[0], h[1] + 0.02, h[2] + 0.02]} r={[0.2, MS.yaw, 0]} open={ss(0.35, 0.75, c.tau)} />,
      };
    },
    lens: (c, s) => ({ fit: [25, 4, 40], pts: [...headOf(who(s, "mother")), ...catHead(s.cat!.c, 0.2)], o: { pad: 0.84, face: 0.5, push: 0.07 } }),
  },
  D28: {
    stage: (c) => ({
      place: "home", subj: ["cat"], noPhone: true, closeUp: true,
      people: [mother(c.t, { ...MS, armR: 1.45, outR: -0.05, armL: 1.3, outL: -0.1, headPitch: 0.35 }, "happy")],
      cat: { c: { x: MS.x + 0.45, z: MS.z + 0.5, yaw: -0.6, sit: 1, tailUp: 1, tailSwish: 0.1, headPitch: -0.45, lookY: 0.7, headRoll: 0.08 * Math.sin(c.tau * 3) }, face: "wide" },
      hearts: [{ p: [MS.x + 0.6, 0.9, MS.z + 0.6], at: 0.3, s: 0.7 }],
    }),
    lens: (c, s) => ({ fit: [-25, 18, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.88, face: 0.48, push: 0.1 } }),
  },
  D29: {
    stage: (c) => {
      const u = ss(0.1, 0.8, c.tau);
      const m0 = { x: DBOWL[0], z: DBOWL[2] - 0.5, yaw: 0 };
      const m = mother(c.t, { ...m0, pitch: 0.55 * u, armR: 0.6 + 0.5 * u, armL: 0.6 + 0.5 * u, outL: 0.05, outR: 0.05, headPitch: 0.25 }, "happy");
      const h = heldWorld(m.pose, "R", ADULT);
      const hl = heldWorld(m.pose, "L", ADULT);
      const bp: V3 = [lerp((h[0] + hl[0]) / 2, DBOWL[0], ss(0.75, 1, c.tau / 1.26)), Math.max(0, lerp((h[1] + hl[1]) / 2 - 0.05, 0, ss(0.75, 1, c.tau / 1.26))), lerp((h[2] + hl[2]) / 2, DBOWL[2], ss(0.75, 1, c.tau / 1.26))];
      return {
        place: "home", subj: ["mother"], noPhone: true, people: [m],
        cat: { c: { x: DBOWL[0] + 0.75, z: DBOWL[2] + 0.25, yaw: -0.9, sit: 1, tailUp: 1, headPitch: 0.1 }, face: "wide" },
        props: <Bowl p={bp} food={1} />,
      };
    },
    lens: (c, s) => ({ fit: [15, 4, 40], pts: [...bodyOf(who(s, "mother")), ...catHead(s.cat!.c, 0.2)], o: { pad: 0.84, face: 0.46, push: 0.06, follow: false } }),
  },
  D30: {
    stage: (c) => {
      const m0 = { x: DBOWL[0], z: DBOWL[2] - 0.5, yaw: 0 };
      const m = mother(c.t, { ...m0, pitch: 0.55, armR: 1.1, armL: 1.1, outL: 0.05, outR: 0.05, headPitch: -0.25 + 0.05 * Math.sin(c.tau * 6) }, "love");
      const f = facePoint(m.pose, ADULT);
      return {
        place: "home", subj: ["mother"], noPhone: true, closeUp: true, people: [m], props: <Bowl p={DBOWL} food={1} />,
        hearts: [{ p: [f[0] + 0.2, f[1] + 0.25, f[2] + 0.1], at: 0.15 }, { p: [f[0] - 0.2, f[1] + 0.35, f[2] + 0.1], at: 0.6, s: 0.8 }],
      };
    },
    lens: (c, s) => ({ fit: [8, 4, 30], pts: headOf(who(s, "mother")), o: { pad: 0.86, face: 0.5, push: 0.08 } }),
  },
  D31: {
    stage: (c) => {
      const bite = Math.min(3, Math.floor(c.tau / 0.3));
      const dip = Math.max(0, Math.sin((c.tau / 0.3) * Math.PI)) * (c.tau < 0.9 ? 1 : 0);
      return {
        place: "home", subj: [], noPhone: true, closeUp: true, people: [],
        props: <Bowl p={DBOWL} food={1 - 0.05 * bite} />,
        cat: { c: { x: DBOWL[0], z: DBOWL[2] + 0.42, yaw: Math.PI, sit: 0.2, tailUp: 0.4, tailSwish: 0.3, headPitch: 0.25 + 0.45 * dip, pitch: 0.12 * dip }, face: dip > 0.4 ? "blink" : "content" },
      };
    },
    lens: (c, s) => ({ fit: [140, 22, 32], pts: [...catHead(s.cat!.c, 0.2), ...around([DBOWL[0], 0.05, DBOWL[2]], 0.14)], o: { pad: 0.84, face: 0.5, push: 0.08, follow: false } }),
  },
  D32: {
    stage: (c) => {
      const turn = ss(0, 0.3, c.tau);
      return {
        place: "home", subj: [], noPhone: true, props: <Bowl p={DBOWL} food={0.85} />,
        people: [mother(c.t, { x: DBOWL[0], z: DBOWL[2] - 0.5, yaw: 0, pitch: 0.55, armR: 1.1, armL: 1.1, outL: 0.05, outR: 0.05, headPitch: 0.1 }, "love")],
        cat: { c: { x: DBOWL[0] + 0.45 * ss(0.15, 0.86, c.tau), z: DBOWL[2] + 0.42, yaw: lerp(Math.PI, Math.PI / 2, turn), walk: c.tau * 6, stride: 0.8, tailUp: 1, tailSwish: 0.15 }, face: "smug" },
      };
    },
    lens: (c, s) => ({ fit: [60, 10, 38], pts: [...catAll(s.cat!.c), ...headOf(who(s, "mother")), ...around([DBOWL[0], 0.05, DBOWL[2]], 0.14)], o: { pad: 0.84, face: 0.5, push: 0.06, follow: false } }),
  },
  D33: {
    stage: (c) => {
      const open = ss(0, 0.5, c.tau);
      return {
        place: "home", subj: ["mother"], noPhone: true, props: <Bowl p={DBOWL} food={0.85} />,
        people: [mother(c.t, { x: DBOWL[0], z: DBOWL[2] - 0.5, yaw: 0.3, pitch: 0.3, armR: 1.1 + 0.3 * open, armL: 1.1 + 0.3 * open, outL: 0.2 + 0.4 * open, outR: 0.2 + 0.4 * open, headPitch: 0.1 }, "sad")],
        cat: { c: { x: DBOWL[0] + 1.3 + 0.35 * c.tau, z: DBOWL[2] + 0.45, yaw: Math.PI / 2, walk: c.tau * 6, stride: 0.8, tailUp: 1, tailSwish: 0.15 }, face: "smug" },
      };
    },
    lens: (c, s) => ({ fit: [20, 6, 38], pts: upperOf(who(s, "mother")), o: { pad: 0.8, face: 0.48, push: 0.07, follow: false } }),
  },
  D34: {
    stage: (c) => ({
      place: "home", subj: ["mother"], noPhone: true, closeUp: true, props: <Bowl p={DBOWL} food={0.85} />,
      people: [mother(c.t, { x: DBOWL[0], z: DBOWL[2] - 0.5, yaw: 0.3, pitch: 0.3, armR: 1.4, armL: 1.4, outL: 0.6, outR: 0.6, headPitch: 0.05, headYaw: 0.2 }, "sad")],
    }),
    lens: (c, s) => ({ fit: [30, 4, 28], pts: headOf(who(s, "mother")), o: { pad: 0.86, face: 0.5, push: 0.1 } }),
  },
  D35: {
    stage: (c) => {
      const look = ss(0.05, 0.4, c.tau);
      return {
        place: "home", subj: ["cat"], noPhone: true, closeUp: true, people: [],
        cat: { c: { x: 0.35 + 0.1 * c.tau, z: -2.2, yaw: Math.PI / 2, walk: c.tau * 3, stride: 0.4 * (1 - look), tailUp: 1, tailSwish: 0.2, headYaw: -1.05 * look, lookX: -0.4 }, face: "smug" },
      };
    },
    lens: (c, s) => ({ fit: [25, 8, 28], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.86, face: 0.5, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- seven p.m.
  D36: {
    stage: (c) => {
      const m0 = { x: KC[0], z: KC[2], yaw: 0.45 };
      return {
        place: "home", subj: ["mother"], noPhone: true, clock: "7:00", closeUp: true,
        people: [mother(c.t, { ...m0, armR: 2.45 + 0.25 * Math.sin(c.tau * 10), outR: 0.3, armL: 0.25, headPitch: 0.05 }, "happy")],
      };
    },
    lens: () => ({ pos: [0.35, 1.4, -0.5], look: [-0.7, 1.75, -3.3], fov: 44, face: 0.5, push: 0.07 }),
  },
  D37: {
    stage: (c) => {
      const turn = ss(0, 0.6, c.tau);
      return { place: "home", subj: [], noPhone: true, people: [], cat: { c: { ...C0, z: -2.86, yaw: lerp(0.35, Math.PI - 0.25, turn), headPitch: -0.05 }, face: "bored" } };
    },
    lens: (c, s) => ({ fit: [25, 12, 32], pts: catAll(s.cat!.c), o: { pad: 0.82, face: 0.5, push: 0.06, follow: false } }),
  },
  D38: {
    stage: (c) => {
      const back = ss(0.25, 0.75, c.tau);
      return {
        place: "home", subj: back > 0.6 ? ["cat"] : [], noPhone: true, closeUp: true, people: [],
        cat: { c: { ...C0, z: -2.86, yaw: Math.PI - 0.25, headYaw: -1.1 * back, lookX: -0.6 * back, tailSwish: 0.6 }, face: back > 0.5 ? "side" : "bored" },
      };
    },
    lens: (c, s) => ({ fit: [85, 6, 28], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.9, face: 0.5, push: 0.09 } }),
  },
};

const homeExtras = (st: Stage, t: number) => (
  <>
    <WallClock time={st.clock ?? clockAt(t)} />
    <Laptop text={typed(t)} />
  </>
);
export const DINNER = makeFilm({ SPECS, SHOTS, WORDS, DURATION, homeExtras });
