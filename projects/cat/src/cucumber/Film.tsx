// "The Cucumber": the fearless cat meets a cucumber behind its bowl, jumps higher than the fridge, lives in the sink,
// watches the dog eat half of it, wins the rematch, and leaves the rest on Mother's pillow at 3 a.m.
// 43 shots, hard cuts on the words (plan.gen.ts), a push-in inside every shot. New props in ep/props.tsx.
import React from "react";
import type { V3 } from "../blocky/motion";
import { heldWorld, facePoint } from "../library/characters";
import { ADULT } from "../cat/cast";
import { catPoints } from "../cat/kitty";
import type { CatPose } from "../cat/kitty";
import { Card, Cyl, HOME, Phone, BED } from "../cat/sets";
import { textTex } from "../library/props";
import { DURATION, SHOTS, WORDS } from "./plan.gen";
import { Cucumber, Sink, SINK, SINK_FLOOR } from "../ep/props";
import {
  around, BEDSOFT, catAll, catHead, dogAll, dogHead, EYE_STAND, FACE_B, headOf, lerp, lookAt, makeFilm, mother, PILLOW_TOP, sleeper, ss, who, yawTo,
} from "../ep/film";
import type { Shot, Stage } from "../ep/film";

// ------------------------------------------------------------------ marks
const BOWL: V3 = [-1.05, 0, -2.0]; // the cat's bowl, moved to the middle of the kitchen
const EAT: CatPose = { x: -0.62, z: -2.0, yaw: -Math.PI / 2, sit: 0.2, tailUp: 0.4, tailSwish: 0.3, headPitch: 0.35 }; // eating, facing -x
const CUKE: V3 = [0.02, 0, -2.0]; // the cucumber, lying across, behind the cat
const SINKC: CatPose = { x: SINK.p[0], z: SINK.p[2], gy: SINK_FLOOR, yaw: Math.PI / 2, loaf: 1, tailUp: 0, tailSwish: 0.2 };
const MF = { x: 1.05, z: -1.25, yaw: 0 }; // Mother filming, by the living room
MF.yaw = yawTo([MF.x, MF.z], [-0.4, -2.0]);
const COUCH: CatPose = { x: 2.1, z: -2.95, gy: HOME.seat, yaw: 0.25, sit: 1, tailUp: 0.2, tailSwish: 0.5 };
const DOGR: V3 = [2.35, 0, -1.0]; // the dog on the rug

const Bowl: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl r={0.13} r2={0.1} h={0.07} p={[0, 0.035, 0]} c="#e8402a" rough={0.3} />
    <Card tex={textTex("bowl0", ["CAT"], { w: 256, h: 96, fg: "#ffffff" })} w={0.16} h={0.06} p={[0, 0.04, 0.122]} r={[-0.32, 0, 0]} />
    <Cyl r={0.09} h={0.02} p={[0, 0.065, 0]} c="#9a5a32" rough={0.85} />
  </group>
);
const cukeAt = (eaten = 0, roll = 0, p: V3 = CUKE, yaw = Math.PI / 2) => <Cucumber p={p} yaw={yaw} eaten={eaten} roll={roll} />;
const cukePts = (p: V3 = CUKE, r = 0.22): V3[] => around([p[0], 0.05, p[2]], r, 0.07);
const scream = (c: CatPose, tau: number): CatPose => ({ ...c, headPitch: (c.headPitch ?? 0) - 0.05 * Math.abs(Math.sin(tau * 22)), earL: -0.3, earR: -0.3 });
// the jump: up from the bowl, over toward the counter, into the sink (u 0..1)
const jumpAt = (u: number): CatPose => {
  const x = lerp(EAT.x, SINKC.x, ss(0.35, 1, u)), z = lerp(EAT.z, SINKC.z, ss(0.35, 1, u));
  const up = u < 0.45 ? 2.25 * Math.sin((u / 0.45) * (Math.PI / 2)) : lerp(2.25, SINK_FLOOR, ss(0.45, 1, u));
  return { x, z, gy: 0, air: up, yaw: -Math.PI / 2, pitch: -0.25, tailUp: 1, tailSwish: 0.5, earL: -0.3, earR: -0.3, sit: 0.4 };
};

const SPECS: Record<string, Shot> = {
  // ---------------------------------------------------------------- hook
  C01: {
    stage: (c) => ({
      place: "home", subj: ["cat"], closeUp: true, people: [],
      cat: { c: scream({ x: EAT.x - 0.1, z: EAT.z, gy: 0, air: 0.95 + 0.03 * c.tau, yaw: -0.4, pitch: -0.2, sit: 0.4, tailUp: 1, tailSwish: 0.5 }, c.tau), face: "scream" },
      props: <>{cukeAt()}<Bowl p={BOWL} /></>,
    }),
    lens: (c, s) => ({ fit: [0, 10, 46], pts: [...catAll(s.cat!.c), ...cukePts()], o: { pad: 0.86, face: 0.42, push: 0.06, follow: false } }),
  },
  C02: {
    stage: (c) => ({ place: "home", subj: ["cat"], closeUp: true, people: [], cat: { c: { ...COUCH, headRoll: 0.08, headYaw: -0.1 }, face: c.tau > 0.6 && c.tau < 0.85 ? "blink" : "smug" } }),
    lens: (c, s) => ({ fit: [10, 4, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.88, face: 0.5, push: 0.08 } }),
  },
  C03: {
    stage: (c) => {
      const swat = Math.max(0, Math.sin(((c.tau - 0.2) / 0.35) * Math.PI)) * (c.tau > 0.2 && c.tau < 1.25 ? 1 : 0);
      return {
        place: "home", subj: ["cat"], people: [],
        cat: { c: { x: DOGR[0] - 0.85, z: DOGR[2] + 0.05, yaw: 0.95, sit: 0.5, paw: swat, tailUp: 0.8, tailSwish: 0.4, headPitch: 0.05 }, face: "annoyed" },
        dog: { p: DOGR, yaw: -0.95 + 0.15 * swat },
      };
    },
    lens: (c, s) => ({ fit: [0, 14, 36], pts: [...catAll(s.cat!.c), ...dogHead(s.dog!)], o: { pad: 0.84, face: 0.5, push: 0.07, follow: false } }),
  },
  C04: {
    stage: (c) => ({ place: "home", subj: ["dog"], closeUp: true, people: [], dog: { p: DOGR, yaw: -Math.PI / 2 + 0.6 + 0.1 * Math.sin(c.tau * 5) } }),
    lens: (c, s) => ({ fit: [-50, 6, 30], pts: dogHead(s.dog!), o: { pad: 0.86, face: 0.5, push: 0.09 } }),
  },
  // ---------------------------------------------------------------- the bowl
  C05: {
    stage: (c) => {
      const u = ss(0, 1.4, c.tau);
      return {
        place: "home", subj: ["cat"], people: [], props: <Bowl p={BOWL} />,
        cat: { c: { x: lerp(0.9, EAT.x, u), z: EAT.z + 0.15 * (1 - u), yaw: -Math.PI / 2, walk: c.tau * 6, stride: 0.8 * (1 - ss(0.85, 1, u)), tailUp: 1, tailSwish: 0.15, headPitch: 0.1 }, face: "content" },
      };
    },
    lens: (c, s) => ({ fit: [-55, 8, 36], pts: [...catAll(s.cat!.c), ...around([BOWL[0], 0.05, BOWL[2]], 0.15)], o: { pad: 0.82, face: 0.5, push: 0.06, follow: false } }),
  },
  C06: {
    stage: (c) => {
      const reach = ss(0.1, 0.7, c.tau), back = ss(1.1, 1.5, c.tau);
      const m0 = { x: 0.62, z: -2.0, yaw: -Math.PI / 2 };
      const m = mother(c.t, { ...m0, pitch: 0.5 * (reach - back), armR: 0.3 + 0.9 * (reach - back), outR: 0.05, armL: 0.3, headPitch: 0.6 }, "sly");
      const h = heldWorld(m.pose, "R", ADULT);
      const placed = c.tau > 0.75;
      const dip = 0.5 * Math.max(0, Math.sin(c.tau * 8));
      return {
        place: "home", subj: ["cat"], people: [m], props: <><Bowl p={BOWL} />{placed ? cukeAt() : <Cucumber p={[h[0], h[1] - 0.06, h[2]]} yaw={Math.PI / 2} />}</>,
        cat: { c: { ...EAT, headPitch: 0.25 + dip }, face: dip > 0.25 ? "blink" : "content" },
      };
    },
    lens: (c, s) => ({ fit: [-80, 10, 40], pts: [...catAll(s.cat!.c), ...cukePts()], o: { pad: 0.82, face: 0.48, push: 0.06, follow: false } }),
  },
  C07: {
    stage: () => ({ place: "home", subj: [], people: [], props: <><Bowl p={BOWL} />{cukeAt()}</>, cat: { c: EAT, face: "content" } }),
    lens: () => ({ pos: [CUKE[0] + 0.55, 0.09, CUKE[2] + 0.35], look: [CUKE[0], 0.05, CUKE[2]], fov: 34, face: 0.55, push: 0.18 }),
    dof: 0.5,
  },
  C08: {
    stage: (c) => {
      const dip = 0.5 * Math.max(0, Math.sin(c.tau * 9));
      return { place: "home", subj: ["cat"], closeUp: true, people: [], props: <><Bowl p={BOWL} />{cukeAt()}</>, cat: { c: { ...EAT, headPitch: 0.25 + dip, earR: c.tau > 0.4 && c.tau < 0.7 ? 0.8 : 0 }, face: "content" } };
    },
    lens: (c, s) => ({ fit: [-70, 6, 28], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.86, face: 0.5, push: 0.08 } }),
  },
  C09: {
    stage: (c) => {
      const turn = ss(0.05, 0.45, c.tau);
      return { place: "home", subj: [], closeUp: true, people: [], props: <><Bowl p={BOWL} />{cukeAt()}</>, cat: { c: { ...EAT, headPitch: 0, headYaw: 1.1 * turn, lookX: 0.8 * turn, earL: -0.3, earR: -0.3 }, face: turn > 0.6 ? "wide" : "content" } };
    },
    lens: (c, s) => ({ fit: [5, 6, 32], pts: [...catHead(s.cat!.c, 0.2), ...cukePts(CUKE, 0.15)], o: { pad: 0.86, face: 0.5, push: 0.1, follow: false } }),
    dof: 0.8,
  },
  // ---------------------------------------------------------------- the jump
  C10: {
    stage: (c) => ({ place: "home", subj: ["cat"], people: [], props: <><Bowl p={BOWL} />{cukeAt()}</>, cat: { c: scream({ ...jumpAt(0.42 * ss(0.05, 1.3, c.tau)), yaw: -0.5 }, c.tau), face: "scream" } }),
    lens: (c, s) => ({ fit: [-20, -8, 34], pts: [...catHead(s.cat!.c, 0.24), ...around(catPoints(s.cat!.c).body, 0.3)], o: { pad: 0.86, face: 0.5, push: 0.04, follow: true } }),
  },
  C11: {
    stage: (c) => ({ place: "home", subj: ["cat"], closeUp: true, people: [], cat: { c: { ...jumpAt(0.44 + 0.01 * c.tau), yaw: -0.3 }, face: "wide" } }),
    lens: (c, s) => ({ fit: [-15, -4, 30], pts: catHead(s.cat!.c, 0.2), o: { pad: 0.86, face: 0.5, push: 0.08 } }),
  },
  C12: {
    stage: (c) => ({ place: "home", subj: [], people: [], cat: { c: { ...jumpAt(0.46), yaw: -0.3 }, face: "wide" } }),
    lens: () => ({ pos: [-1.45, 1.25, -1.6], look: [HOME.fridge.p[0], 1.35, HOME.fridge.p[2] + 0.4], fov: 40, face: 0.5, push: 0.12 }),
  },
  C13: {
    stage: (c) => {
      const u = lerp(0.9, 1, ss(0, 0.26, c.tau));
      const sq = ss(0.26, 0.36, c.tau) - ss(0.36, 0.7, c.tau);
      return { place: "home", subj: [], people: [], soft: ["cat|sinkFloor"], cat: { c: u < 1 ? jumpAt(u) : { ...SINKC, loaf: 0.3 + 0.7 * sq, sit: 0, earL: -0.3, earR: -0.3 }, face: "wide" } };
    },
    lens: () => ({ pos: [SINK.p[0] + 0.95, 1.85, SINK.p[2] + 1.7], look: [SINK.p[0], 1.38, SINK.p[2]], fov: 48, face: 0.5, push: 0.06 }),
  },
  C14: {
    stage: (c) => ({ place: "home", subj: ["cat"], closeUp: true, people: [], soft: ["cat|sinkFloor"], cat: { c: { ...SINKC, yaw: 0.25, headPitch: -0.05 }, face: c.tau > 0.8 && c.tau < 1.0 ? "blink" : "bored" } }),
    lens: (c, s) => ({ fit: [18, 12, 30], pts: [...catHead(s.cat!.c, 0.2), ...around([SINK.p[0], SINK.p[1] + 0.1, SINK.p[2] + 0.24], 0.1)], o: { pad: 0.86, face: 0.5, push: 0.08 } }),
  },
  C15: {
    stage: () => ({ place: "home", subj: [], people: [], soft: ["cat|sinkFloor"], props: <><Bowl p={BOWL} />{cukeAt()}</>, cat: { c: { ...SINKC, yaw: 0.45, headPitch: 0.35, lookY: -0.6 }, face: "stare" } }),
    lens: () => ({ pos: [SINK.p[0] - 0.3, 1.55, SINK.p[2] + 0.25], look: [CUKE[0] - 0.4, 0.05, CUKE[2]], fov: 44, face: 0.5, push: 0.06 }),
  },
  C16: {
    stage: () => ({ place: "home", subj: [], people: [], props: <><Bowl p={BOWL} />{cukeAt()}</> }),
    lens: () => ({ pos: [CUKE[0] - 0.5, 0.22, CUKE[2] + 0.55], look: [CUKE[0], 0.04, CUKE[2]], fov: 30, face: 0.5, push: 0.12 }),
    dof: 0.5,
  },
  C17: {
    stage: (c) => ({ place: "home", subj: ["cat"], closeUp: true, people: [], soft: ["cat|sinkFloor"], cat: { c: { ...SINKC, yaw: 0.55, headPitch: 0.25, headRoll: 0.15 * ss(0, 0.8, c.tau) }, face: "squint" } }),
    lens: (c, s) => ({ fit: [30, 8, 28], pts: catHead(s.cat!.c, 0.19), o: { pad: 0.88, face: 0.5, push: 0.09 } }),
  },
  // ---------------------------------------------------------------- Mother
  C18: {
    stage: (c) => {
      const m = mother(c.t, { ...MF, armR: 1.75, outR: -0.15, armL: 0.3, headPitch: 0.25 }, "sly");
      const h = heldWorld(m.pose, "R", ADULT);
      return { place: "home", subj: ["mother"], closeUp: true, people: [m], props: <><Bowl p={BOWL} />{cukeAt()}<Phone p={[h[0], h[1] + 0.06, h[2]]} r={[1.25, MF.yaw, 0]} /></> };
    },
    lens: (c, s) => ({ fit: [-115, 4, 36], pts: [...headOf(who(s, "mother")), heldWorld(who(s, "mother").pose, "R", ADULT)], o: { pad: 0.84, face: 0.5, push: 0.07 } }),
  },
  C19: {
    stage: (c) => {
      const m = mother(c.t, { ...MF, pitch: 0.08 + 0.06 * Math.sin(c.tau * 16), armR: 1.6, outR: -0.15, armL: 0.8, outL: 0.1, headPitch: -0.1 }, "joy");
      const h = heldWorld(m.pose, "R", ADULT);
      return { place: "home", subj: ["mother"], closeUp: true, people: [m], props: <Phone p={[h[0], h[1] + 0.06, h[2]]} r={[1.25, MF.yaw, 0]} /> };
    },
    lens: (c, s) => ({ fit: [-95, 2, 30], pts: headOf(who(s, "mother")), o: { pad: 0.86, face: 0.5, push: 0.09 } }),
  },
  C20: {
    stage: (c) => {
      const m = mother(c.t, { ...MF, armR: 1.6, outR: -0.15, armL: 0.3, headPitch: 0.1, headYaw: -0.25 }, "sly");
      const h = heldWorld(m.pose, "R", ADULT);
      return { place: "home", subj: ["mother"], closeUp: true, people: [m], props: <Phone p={[h[0], h[1] + 0.06, h[2]]} r={[1.25, MF.yaw, 0]} /> };
    },
    lens: (c, s) => ({ fit: [-150, 0, 26], pts: headOf(who(s, "mother")), o: { pad: 0.9, face: 0.5, push: 0.1 } }),
  },
  // ---------------------------------------------------------------- the dog
  C21: {
    stage: (c) => {
      const u = ss(0, 0.9, c.tau);
      const lick = c.tau > 0.95 ? 0.75 + 0.1 * Math.sin(c.tau * 18) : 0.75 * ss(0.8, 0.95, c.tau);
      return { place: "home", subj: [], people: [], props: <><Bowl p={BOWL} />{cukeAt()}</>, dog: { p: [lerp(1.4, CUKE[0] + 0.32, u), 0, CUKE[2] + 0.02], yaw: -Math.PI / 2, dip: lick } };
    },
    lens: (c, s) => ({ fit: [40, 8, 38], pts: [...dogAll({ p: [CUKE[0] + 0.32, 0, CUKE[2]], yaw: -Math.PI / 2 }), ...cukePts()], o: { pad: 0.8, face: 0.5, push: 0.06, follow: false } }),
  },
  C22: {
    stage: (c) => ({ place: "home", subj: ["cat"], closeUp: true, people: [], soft: ["cat|sinkFloor"], cat: { c: { ...SINKC, yaw: 0.55, sit: 0.6, loaf: 0.4, headPitch: 0.15, earL: -0.3, earR: -0.3 }, face: "wide" } }),
    lens: (c, s) => ({ fit: [28, 6, 26], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.88, face: 0.5, push: 0.2 } }),
  },
  C23: {
    stage: (c) => {
      const chomp = Math.max(0, Math.sin(c.tau * 14));
      return { place: "home", subj: [], people: [], props: <><Bowl p={BOWL} />{cukeAt(ss(0.2, 0.6, c.tau))}</>, dog: { p: [CUKE[0] + 0.32, 0, CUKE[2] + 0.02], yaw: -Math.PI / 2, dip: 0.6 + 0.15 * chomp } };
    },
    lens: (c, s) => ({ fit: [-35, 6, 32], pts: [...dogHead({ ...s.dog!, p: [s.dog!.p[0], -0.2, s.dog!.p[2]] }), ...cukePts()], o: { pad: 0.84, face: 0.5, push: 0.08, follow: false } }),
  },
  C24: {
    stage: (c) => ({ place: "home", subj: ["dog"], closeUp: true, people: [], props: <><Bowl p={BOWL} />{cukeAt(1)}</>, dog: { p: [CUKE[0] + 0.32, 0, CUKE[2] + 0.02], yaw: -Math.PI / 2 + 0.7 + 0.12 * Math.sin(c.tau * 12) } }),
    lens: (c, s) => ({ fit: [-25, 6, 30], pts: dogHead(s.dog!), o: { pad: 0.86, face: 0.5, push: 0.07 } }),
  },
  C25: {
    stage: (c) => ({ place: "home", subj: ["cat"], closeUp: true, people: [], soft: ["cat|sinkFloor"], cat: { c: { ...SINKC, yaw: 0.35, sit: 0.5, loaf: 0.5, headRoll: 0.12, headPitch: 0.1 }, face: c.tau > 1.3 ? "annoyed" : "squint" } }),
    lens: (c, s) => ({ fit: [15, 6, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.88, face: 0.5, push: 0.06 } }),
  },
  // ---------------------------------------------------------------- the rematch
  C26: {
    stage: (c) => {
      const u = ss(0.1, 0.9, c.tau);
      const land: V3 = [SINK.p[0] + 0.1, 0, -2.7];
      const cp: CatPose = c.tau < 0.1
        ? { ...SINKC, yaw: 0.2, loaf: 0, sit: 0.3 }
        : { x: lerp(SINK.p[0], land[0], u), z: lerp(SINK.p[2], land[2], u), gy: 0, air: u < 1 ? lerp(SINK_FLOOR + 0.1, 0, u * u) + 0.2 * Math.sin(u * Math.PI) : 0, yaw: 0.2, pitch: lerp(-0.1, 0.4, u), tailUp: 0.6 };
      return { place: "home", subj: [], people: [], soft: ["cat|sinkFloor", "cat|counter"], cat: { c: cp, face: "bored" } };
    },
    lens: () => ({ pos: [SINK.p[0] + 1.35, 1.05, -1.35], look: [SINK.p[0] + 0.05, 0.6, -3.1], fov: 46, face: 0.5, push: 0.05 }),
  },
  C27: {
    stage: (c) => {
      const x = lerp(-2.4, -1.7, c.tau / 1.5);
      return { place: "home", subj: ["cat"], people: [], props: <><Bowl p={BOWL} />{cukeAt(1)}</>, cat: { c: { x, z: -2.25, yaw: Math.PI / 2 - 0.15, loaf: 0.45, walk: c.tau * 3, stride: 0.5, pitch: 0.1, tailUp: 0, tailSwish: 0.6, headPitch: 0.1, earL: 0.3, earR: 0.3 }, face: "stare" } };
    },
    lens: (c, s) => ({ fit: [60, 2, 34], pts: catAll(s.cat!.c), o: { pad: 0.74, face: 0.55, push: 0.04, follow: true } }),
  },
  C28: {
    stage: (c) => {
      const x = lerp(-1.2, -0.48, ss(0, 1.24, c.tau));
      return { place: "home", subj: ["cat"], people: [], cat: { c: { x, z: CUKE[2], yaw: Math.PI / 2, loaf: 0.45, walk: c.tau * 3, stride: 0.45, pitch: 0.1, tailUp: 0, tailSwish: 0.6, headPitch: 0.1, earL: 0.3, earR: 0.3 }, face: "stare" }, props: cukeAt(1) };
    },
    lens: (c, s) => ({ fit: [62, 4, 34], pts: [...catAll(s.cat!.c), ...cukePts(CUKE, 0.12)], o: { pad: 0.84, face: 0.5, push: 0.05, follow: false } }),
    dof: 0.9,
  },
  C29: {
    stage: (c) => ({ place: "home", subj: ["cat"], closeUp: true, people: [], props: cukeAt(1), cat: { c: { x: -0.42, z: CUKE[2], yaw: Math.PI / 2, loaf: 0.3, pitch: 0.2, headPitch: 0.45 + 0.05 * Math.sin(c.tau * 20), tailUp: 0.1 }, face: "squint" } }),
    lens: (c, s) => ({ fit: [40, 6, 28], pts: [...catHead(s.cat!.c, 0.18), ...cukePts(CUKE, 0.12)], o: { pad: 0.86, face: 0.5, push: 0.08 } }),
  },
  C30: {
    stage: (c) => ({ place: "home", subj: ["cat"], closeUp: true, people: [], props: cukeAt(1), cat: { c: { x: -0.48, z: CUKE[2], yaw: Math.PI / 2 + 0.6, sit: 0.6, headPitch: -0.05, headRoll: -0.12, earL: 0.4, earR: 0.4 }, face: "annoyed" } }),
    lens: (c, s) => ({ fit: [75, 6, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.88, face: 0.5, push: 0.09 } }),
  },
  C31: {
    stage: (c) => {
      const sw = Math.max(0, Math.sin(((c.tau - 0.05) / 0.4) * Math.PI)) * (c.tau > 0.05 && c.tau < 0.45 ? 1 : 0);
      const r = ss(0.25, 1.2, c.tau);
      return {
        place: "home", subj: ["cat"], people: [], props: cukeAt(1, -9 * r, [CUKE[0] + 0.6 * r, 0, CUKE[2] + 0.1 * r]),
        cat: { c: { x: -0.42, z: CUKE[2], yaw: Math.PI / 2, sit: 0.4, paw: sw, tailUp: 0.6, headPitch: 0.15 }, face: "annoyed" },
      };
    },
    lens: (c, s) => ({ fit: [30, 12, 38], pts: [...catAll(s.cat!.c), ...cukePts([CUKE[0] + 0.6, 0, CUKE[2] + 0.1], 0.2)], o: { pad: 0.82, face: 0.5, push: 0.06, follow: false } }),
  },
  C32: {
    stage: (c) => ({ place: "home", subj: ["cat"], closeUp: true, people: [], props: cukeAt(1, 0, [CUKE[0] + 0.6, 0, CUKE[2] + 0.1]), cat: { c: { x: -0.42, z: CUKE[2], yaw: 0.6, sit: 1, tailUp: 1, tailSwish: 0.1, headPitch: -0.2, headRoll: 0.1 }, face: "smug" } }),
    lens: (c, s) => ({ fit: [25, -10, 30], pts: catAll(s.cat!.c), o: { pad: 0.84, face: 0.5, push: 0.1 } }),
  },
  C33: {
    stage: (c) => {
      const m = mother(c.t, { ...MF, pitch: 0.12 + 0.05 * Math.sin(c.tau * 14), armR: 1.6, outR: -0.15, armL: 0.9, outL: 0.25, headPitch: 0.15 }, "joy");
      const h = heldWorld(m.pose, "R", ADULT);
      return { place: "home", subj: ["mother"], people: [m], props: <><Phone p={[h[0], h[1] + 0.06, h[2]]} r={[1.25, MF.yaw, 0]} />{cukeAt(1, 0, [CUKE[0] + 0.6, 0, CUKE[2] + 0.1])}</>, cat: { c: { x: -0.42, z: CUKE[2], yaw: 0.6, sit: 1, tailUp: 1 }, face: "smug" } };
    },
    lens: (c, s) => ({ fit: [-110, 6, 40], pts: [...headOf(who(s, "mother")), heldWorld(who(s, "mother").pose, "L", ADULT)], o: { pad: 0.82, face: 0.48, push: 0.06 } }),
  },
  C34: {
    stage: (c) => ({ place: "home", subj: ["cat"], closeUp: true, people: [], cat: { c: { x: -0.42, z: CUKE[2], yaw: 0.9, sit: 1, tailUp: 0.4, tailSwish: 0.8, headPitch: -0.15, headRoll: 0.15 }, face: "squint" } }),
    lens: (c, s) => ({ fit: [55, 8, 28], pts: catHead(s.cat!.c, 0.18), o: { pad: 0.88, face: 0.5, push: 0.08 } }),
  },
  C35: {
    stage: () => ({ place: "home", subj: [], people: [], props: cukeAt(1, 0, [CUKE[0] + 0.6, 0, CUKE[2] + 0.1]) }),
    lens: () => ({ pos: [CUKE[0] + 0.6 + 0.42, 0.07, CUKE[2] + 0.1 + 0.18], look: [CUKE[0] + 0.6, 0.05, CUKE[2] + 0.1], fov: 30, face: 0.55, push: 0.15 }),
    dof: 0.4,
  },
  // ---------------------------------------------------------------- 3 a.m.
  C36: {
    stage: (c) => ({ place: "bed", subj: [], people: [sleeper(c.t)], soft: BEDSOFT, clock: "11:00" }),
    lens: () => ({ pos: [BED.o[0] + 2.6, 2.0, 1.6], look: [BED.o[0] + 0.3, 0.7, -2.5], fov: 46, face: 0.46, push: 0.05 }),
  },
  C37: {
    stage: (c) => {
      const cp: CatPose = { x: 22.25 - 0.45 * c.tau, z: -1.35, gy: 0, yaw: -Math.PI / 2 - 0.2, walk: c.tau * 5, stride: 0.6, tailUp: 0.9, tailSwish: 0.3, headPitch: 0.05 };
      const hd = catPoints(cp).head;
      const fwd: V3 = [Math.sin(cp.yaw) * 0.17, -0.08, Math.cos(cp.yaw) * 0.17];
      return {
        place: "bed", subj: ["cat"], people: [sleeper(c.t)], soft: BEDSOFT, clock: "3:00",
        cat: { c: cp, face: "stare" },
        props: <Cucumber p={[hd[0] + fwd[0], hd[1] + fwd[1] - 0.045, hd[2] + fwd[2]]} yaw={cp.yaw + Math.PI / 2} eaten={1} />,
      };
    },
    lens: (c, s) => ({ fit: [-60, 8, 36], pts: catAll(s.cat!.c), o: { pad: 0.78, face: 0.5, push: 0.05, follow: true } }),
  },
  C38: {
    stage: (c) => {
      const r = ss(0.1, 0.9, c.tau);
      return { place: "bed", subj: ["mother"], closeUp: true, people: [{ ...sleeper(c.t, { headYaw: 0.55 * r }, r > 0.8 ? "curious" : "happy"), blink: r < 0.8 }], soft: BEDSOFT, props: <Cucumber p={[FACE_B[0] - 0.42, PILLOW_TOP, FACE_B[2] - 0.05]} yaw={0.2} eaten={1} /> };
    },
    lens: () => ({ pos: [FACE_B[0] + 0.3, 2.1, FACE_B[2] + 1.95], look: [FACE_B[0] - 0.22, FACE_B[1] + 0.05, FACE_B[2] - 0.05], fov: 44, face: 0.5, push: 0.05 }),
  },
  C39: {
    stage: (c) => ({ place: "bed", subj: [], closeUp: true, people: [{ ...sleeper(c.t, { headYaw: 0.55 }, "curious") }], soft: BEDSOFT, props: <Cucumber p={[FACE_B[0] - 0.42, PILLOW_TOP, FACE_B[2] - 0.05]} yaw={0.2} eaten={1} /> }),
    lens: () => ({ pos: [FACE_B[0] - 0.95, PILLOW_TOP + 0.6, FACE_B[2] + 0.5], look: [FACE_B[0] - 0.3, PILLOW_TOP + 0.06, FACE_B[2] - 0.05], fov: 40, face: 0.5, push: 0.1 }),
    dof: 0.7,
  },
  C40: {
    stage: (c) => ({ place: "bed", subj: ["mother"], closeUp: true, people: [{ ...sleeper(c.t, { headYaw: 0.55 }, "shock"), blink: false }], soft: BEDSOFT, props: <Cucumber p={[FACE_B[0] - 0.42, PILLOW_TOP, FACE_B[2] - 0.05]} yaw={0.2} eaten={1} /> }),
    lens: (c, s) => { const f = facePoint(who(s, "mother").pose, ADULT); return { pos: [f[0] + 0.25, f[1] + 1.15, f[2] + 1.15], look: f, fov: 40, face: 0.5, push: 0.15 }; },
  },
  C41: {
    stage: (c) => ({ place: "bed", subj: ["mother"], closeUp: true, people: [{ ...sleeper(c.t, { headYaw: 0.3 + 0.08 * Math.sin(c.tau * 30), pitch: -1.2 + 0.25 * ss(0, 0.3, c.tau), armL: 0.6, armR: 0.6, outL: 0.6, outR: 0.6 }, "shock"), blink: false }], soft: BEDSOFT, props: <Cucumber p={[FACE_B[0] - 0.42, PILLOW_TOP, FACE_B[2] - 0.05]} yaw={0.2} eaten={1} /> }),
    lens: (c, s) => ({ fit: [20, 30, 40], pts: headOf(who(s, "mother")), o: { pad: 0.7, face: 0.5, push: 0.06 } }),
  },
  C42: {
    stage: (c) => ({ place: "bed", subj: ["dog"], closeUp: true, people: [], dog: { p: [BED.door[0] - 0.65, 0, -1.4 + 0.05 * Math.sin(c.tau * 20)], yaw: -Math.PI / 2 - 0.3 } }),
    lens: (c, s) => ({ fit: [-80, 6, 30], pts: dogHead(s.dog!), o: { pad: 0.86, face: 0.5, push: 0.12 } }),
  },
  C43: {
    stage: (c) => ({
      place: "bed", subj: ["cat"], closeUp: true, people: [{ ...sleeper(c.t, { headYaw: 0.3, pitch: -0.95, armL: 0.6, armR: 0.6, outL: 0.6, outR: 0.6 }, "shock"), blink: false }], soft: BEDSOFT,
      cat: { c: { x: BED.o[0] + 1.15, z: -1.55, yaw: -0.35, sit: 1, tailUp: 1, tailSwish: 0.2, headPitch: -0.15, headRoll: 0.1 * ss(0.8, 1.4, c.tau) }, face: c.tau > 1.2 && c.tau < 1.45 ? "blink" : "smug" },
      props: <Cucumber p={[FACE_B[0] - 0.42, PILLOW_TOP, FACE_B[2] - 0.05]} yaw={0.2} eaten={1} />,
    }),
    lens: (c, s) => ({ fit: [-20, 4, 30], pts: catAll(s.cat!.c), o: { pad: 0.84, face: 0.5, push: 0.08 } }),
  },
};

const homeExtras = (_st: Stage, _t: number) => <Sink />;
export const CUCUMBER = makeFilm({ SPECS, SHOTS, WORDS, DURATION, homeExtras });
void lookAt; void EYE_STAND;
