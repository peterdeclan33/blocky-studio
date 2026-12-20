// "I Got the Moon": in this town, when you turn twelve, a claw machine picks your pet; mine picked the moon. 40 shots,
// hard cuts on the words (plan.gen.ts), every frame a pure function of time.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SUB, subFrame, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { makeChunks } from "../engine/core/captions";
import { capWidth, PopCaptions } from "../library/PopCaptions";
import { Blocky } from "../blocky/Blocky";
import type { Held, Look } from "../blocky/Blocky";
import { Blob } from "../blocky/Contact";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { L, SPEC, U, ss } from "../blocky/motion";
import { autoBlink, alivePose } from "../library/acting";
import { base, facePoint, heldWorld, walk } from "../library/characters";
import { Fit } from "../library/fit";
import type { FitOpts } from "../library/fit";
import { Hallway, HALL, NightStreet, Park } from "../library/places";
import { CUES, DURATION, SHOTS, WORDS } from "../plan.gen";
import { parts } from "../juice/body";
import { area, capRect, projector, rectOf } from "../juice/screen";
import { Dog } from "../juice/dog";
import type { DogLook } from "../juice/dog";
import { LBH, LeBronHouse } from "../juice/party";
import { moodOf } from "./moods";
import type { Place } from "./moods";
import { BED, Bedroom, Home, Bx, Cyl, Ball } from "../juice/home";
import { geoOf, plastic } from "../blocky/mat";
import { textTex } from "../library/props";
import * as THREE from "three";
import { Cheese, Claw, ClawMachine, CM, Leash, Lettuce, Moon, Shark, Tornado, TRex } from "./beasts";
import type { MoonFace } from "./beasts";
import { BATH, Bathroom, Cloud, CloudField, GIANT, GiantRoom, PLAZA, Plaza, SkyCrack } from "./sets";
import { DAD, GIRL, GRANDMA, KID, MAYOR, S, SIS, TOWN } from "./cast";

export const FILM_FRAMES = DURATION;
const FPS = 30;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// ------------------------------------------------------------------ actors
export type A = { key: string; look: Look; pose: Pose; emo: Emotion; s: number; seed: number; blink?: boolean; held?: Held; noShadow?: boolean };
type O = Partial<Pose> & { lift?: number; still?: boolean; blink?: boolean; held?: Held; seed?: number; noShadow?: boolean };
/** a standing person at (x, z) facing yaw; lift raises the feet (bleachers, bucket, a jump) */
const P = (key: string, look: Look, s: number, x: number, z: number, yaw: number, t: number, emo: Emotion = "happy", o: O = {}): A => {
  const { lift = 0, still, blink, held, seed = key.length * 1.3, noShadow, ...po } = o;
  const p0 = base(x, z, yaw, s, po);
  const p1 = { ...p0, y: p0.y + lift };
  return { key, look, pose: still ? p1 : alivePose(p1, t, seed), emo, s, seed, blink, held, noShadow: noShadow ?? lift > 0.05 };
};
const W = (key: string, look: Look, s: number, x0: number, z0: number, yaw: number, t: number, t0: number, v: number, emo: Emotion = "happy", o: O = {}): A => {
  const { held, seed = 3, ...po } = o;
  return { key, look, pose: walk(x0, z0, yaw, t, t0, v, s, po), emo, s, seed, held };
};
/** sitting on a seat of height h, legs out level */
const sitY = (h: number, s: number) => h + (SPEC.shoe.d * U * s) / 2 + 0.008;
const SITLEGS: Partial<Pose> = { legL: Math.PI / 2, legR: Math.PI / 2 };

// ------------------------------------------------------------------ framing helpers
const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const around = (c: V3, r: number, ry = r): V3[] => box([c[0] - r, c[1] - ry, c[2] - r], [c[0] + r, c[1] + ry, c[2] + r]);
const headOf = (a: A): V3[] => around(facePoint(a.pose, a.s), 0.2 * a.s, 0.22 * a.s);
const bodyOf = (a: A): V3[] => { const p = a.pose; return [...headOf(a), ...box([p.x - 0.3 * a.s, p.y - L * a.s, p.z - 0.25], [p.x + 0.3 * a.s, p.y, p.z + 0.25])]; };

// ------------------------------------------------------------------ fx: sparkles, hearts, pops
const Spark: React.FC<{ p: V3; u: number; s?: number; c?: string }> = ({ p, u, s = 1, c = "#ffe27a" }) => {
  if (u <= 0 || u >= 1) return null;
  const k = s * Math.sin(u * Math.PI);
  return (
    <group position={[p[0], p[1] + 0.15 * u, p[2]]} rotation={[0, 0, u * 2]} scale={[k, k, k]}>
      <Bx s={[0.22, 0.04, 0.04]} p={[0, 0, 0]} c={c} e={2.2} round={0.01} cast={false} />
      <Bx s={[0.04, 0.22, 0.04]} p={[0, 0, 0]} c={c} e={2.2} round={0.01} cast={false} />
    </group>
  );
};
const Sparks: React.FC<{ c: V3; u: number; r?: number; n?: number; s?: number; col?: string }> = ({ c, u, r = 0.4, n = 6, s = 1, col }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + 0.4;
      const uu = (u - i * 0.04) * 1.3;
      return <Spark key={i} p={[c[0] + Math.cos(a) * r * (0.6 + 0.6 * uu), c[1] + Math.sin(a) * r * (0.6 + 0.6 * uu), c[2] + 0.05]} u={uu} s={s} c={col} />;
    })}
  </>
);
const Heart: React.FC<{ p: V3; u: number; s?: number }> = ({ p, u, s = 1 }) => {
  if (u <= 0 || u >= 1) return null;
  const k = s * Math.min(1, u * 5) * (1 - ss(0.75, 1, u));
  return (
    <group position={[p[0], p[1] + 0.3 * u, p[2]]} scale={[k, k, k]}>
      <mesh position={[-0.045, 0.03, 0]}><sphereGeometry args={[0.055, 12, 8]} /><meshStandardMaterial color="#ff3a6a" emissive="#ff3a6a" emissiveIntensity={0.6} /></mesh>
      <mesh position={[0.045, 0.03, 0]}><sphereGeometry args={[0.055, 12, 8]} /><meshStandardMaterial color="#ff3a6a" emissive="#ff3a6a" emissiveIntensity={0.6} /></mesh>
      <Bx s={[0.085, 0.085, 0.09]} p={[0, -0.02, 0]} r={[0, 0, Math.PI / 4]} c="#ff3a6a" e={0.6} round={0.02} />
    </group>
  );
};

// ------------------------------------------------------------------ shots
type Ctx = { t: number; tau: number; d: number; u: number };
/** a reaction mark over a head: "!" (surprise), "?" (confused), "sweat" (a drop), "!?" ; at = tau it pops in */
export type Mark = { who: string; kind: "!" | "?" | "sweat" | "!?"; at: number; dur?: number };
export type Stage = {
  place: Place; people: A[]; props?: React.ReactNode; banner?: number; dark?: number; crt?: boolean;
  /** faces that must read (default: whoever is "me", else the first person) */
  subj?: string[];
  /** contacts that are meant ("a|b": hugs, a hand on a shoulder) */
  soft?: string[];
  marks?: Mark[];
  /** anime speed lines over the frame between these taus */
  speed?: [number, number];
};
export const subjOf = (s: Stage) => s.subj ?? (s.people.some((a) => a.key === "me") ? ["me"] : s.people.length ? [s.people[0].key] : []);
type Lens = { pos: V3; look: V3; fov: number; face?: number; push?: number } | { fit: [number, number, number]; pts: V3[]; o?: FitOpts };
type Shot = { stage: (c: Ctx) => Stage; lens: (c: Ctx, s: Stage) => Lens; dof?: number };
const who = (s: Stage, k: string) => s.people.find((a) => a.key === k)!;
const PI = Math.PI;
const faceTo = (ax: number, az: number, bx: number, bz: number) => Math.atan2(bx - ax, bz - az);
const shotT = (t: number) => SHOTS[shotIndexAt(Math.round(t * 30))].t;
const moonBox = (c: V3, r: number): V3[] => box([c[0] - r, c[1] - r, c[2] - r], [c[0] + r, c[1] + r, c[2] + r]);
const GOLDEN: DogLook = { coat: "#e8c08a", ears: "#a8703a", muzzle: "#f4dcb8", band: "#3a8aff" };
const DOGS: DogLook[] = [GOLDEN, { coat: "#3a3a40", ears: "#1a1a20", muzzle: "#c8c8c8", band: "#e8402a" }, { coat: "#f4f0e8", ears: "#c8a080", muzzle: "#ffffff", band: "#3fae4a" }];

// ------------------------------------------------------------------ blocking
const M = PLAZA.machine; // the claw machine (front panel faces +z)
const FRONT = M[2] + CM.w / 2;
const SKY_MOON: V3 = [0, 5.4, M[2] - 1.4];
const KID_P: [number, number] = [0.75, 1.1];
/** the town on the plaza, in a loose crescent facing the lens side, looking at the machine / up at the moon */
const TOWN_AT: [number, number, number][] = [[-2.3, 0.9, 0], [-1.2, 2.1, 1], [2.1, 0.6, 2], [2.8, 2.0, 3], [-3.4, -0.1, 4], [3.6, -0.4, 5], [-1.5, -1.0, 4]];
const town = (t: number, emo: Emotion, up: number, o: O = {}): A[] => TOWN_AT.map(([x, z, i], k) => P(`town${k}`, TOWN[i], S.adult * (k % 2 ? 0.95 : 1.05), x, z, faceTo(x, z, 0, M[2]) * 0.6, t, emo, { headPitch: -0.55 * up, ...o, seed: k + 2 }));
const moonClaw = (c: V3, r: number, open = 0.15, cable = 30): React.ReactNode => <Claw p={[c[0], c[1] + r * 0.92, c[2]]} s={r * 2.2} open={open} cable={cable / (r * 2.2)} />;
// the backyard: in front of the kid's house on the night street (the juice house, no party)
const YARD_MOON: V3 = [LBH.x + 3.4, 1.45, LBH.z + 3.2];
const YARD_KID: [number, number] = [LBH.x + 1.6, LBH.z + 3.0];
const kidYard = (t: number, emo: Emotion, o: O = {}): A => P("kid", KID, S.kid, YARD_KID[0], YARD_KID[1], faceTo(YARD_KID[0], YARD_KID[1], YARD_MOON[0], YARD_MOON[2]) - 0.7, t, emo, o);
const yardMoon = (t: number, face: MoonFace, o: { hop?: number; blush?: number; r?: number; dy?: number; mouth?: number } = {}) => (
  <Moon p={[YARD_MOON[0], YARD_MOON[1] + (o.dy ?? 0) + (o.hop ?? 0) * Math.abs(Math.sin(t * 4)) * 0.3, YARD_MOON[2]]} r={o.r ?? 1.4} face={face} t={t} blush={o.blush} mouth={o.mouth} yaw={0.25} />
);
// the park walk / the T-rex
const REX: V3 = [4.4, 0, 0.5];
const GR: [number, number] = [5.25, 1.9];
// the living room
const TOR_IN: V3 = [-0.5, 0, -1.3];

const SPECS: Record<string, Shot> = {
  // ---------------------------------------------------------------- the hook: the moon over the plaza
  S01: {
    stage: (c) => ({
      place: "plaza", subj: ["kid"], marks: [{ who: "kid", kind: "!", at: 0.2, dur: 1.0 }],
      people: [P("kid", KID, S.kid, KID_P[0], KID_P[1], 0.15, c.t, "shock", { headPitch: -0.55, armL: 0.4, armR: 0.4, outL: -0.3, outR: -0.3 }), ...town(c.t, "shock", 1, { still: true })],
      props: <><ClawMachine p={M} t={c.t} showClaw={false} roof={1} />{moonClaw(SKY_MOON, 2.2)}<Moon p={SKY_MOON} r={2.2} face="wow" t={c.t} /></>,
    }),
    lens: (c, s) => ({ fit: [-6, -8, 50], pts: [...headOf(who(s, "kid")), ...moonBox(SKY_MOON, 1.6)], o: { pad: 0.8, face: 0.5, push: 0.05, follow: false } }),
  },
  S02: {
    stage: (c) => ({ place: "plaza", subj: [], people: [], props: <ClawMachine p={M} t={c.t} claw={[0.25 * Math.sin(c.t * 2.2), 1.8, 0.15 * Math.cos(c.t * 1.7)]} open={0.7} /> }),
    lens: () => ({ fit: [12, 6, 40], pts: box([M[0] - 0.6, M[1] + 0.9, M[2] - 0.6], [M[0] + 0.6, M[1] + 2.5, M[2] + 0.6]), o: { pad: 0.78, face: 0.5, push: 0.1, follow: false } }),
  },
  S03: {
    stage: (c) => ({
      place: "plaza", subj: ["kid"],
      people: [P("kid", KID, S.kid, KID_P[0], KID_P[1], 0.1, c.t, "sly", { headPitch: 0.05, armR: 0.5, outR: 0.6, armL: 0.2 })],
      props: <>{moonClaw(SKY_MOON, 2.2)}<Moon p={SKY_MOON} r={2.2} face="happy" t={c.t} /></>,
    }),
    lens: (c, s) => ({ fit: [4, -14, 40], pts: [...headOf(who(s, "kid")), [SKY_MOON[0], SKY_MOON[1] - 1.2, SKY_MOON[2]]], o: { pad: 0.78, face: 0.55, push: 0.12, follow: false } }),
    dof: 2.2,
  },
  // ---------------------------------------------------------------- everybody's pets
  S04: {
    stage: (c) => {
      const back = ss(0.1, 0.35, c.tau);
      return {
        place: "bath", subj: ["dad"], marks: [{ who: "dad", kind: "!", at: 0.15, dur: 0.8 }],
        people: [P("dad", DAD, S.adult, BATH.tub[0] + 1.25 + 0.35 * back, BATH.tub[2] + 1.0 + 0.3 * back, -0.9, c.t, "shock", { armL: 2.4, armR: 2.4, outL: 0.5, outR: 0.5, pitch: -0.12 * back, still: true })],
        props: <Shark p={[BATH.tub[0] + 0.05, 0.55, BATH.tub[2]]} yaw={1.0} s={0.85} bite={0.5 + 0.5 * Math.sin(c.t * 10)} t={c.t} />,
      };
    },
    lens: (c, s) => ({ fit: [-10, 10, 46], pts: [...headOf(who(s, "dad")), [BATH.tub[0] - 0.5, 0.4, BATH.tub[2]], [BATH.tub[0] + 0.5, 0.95, BATH.tub[2]]], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S05: {
    stage: (c) => ({ place: "bath", subj: [], people: [], props: <Shark p={[BATH.tub[0] + 0.05, 0.6, BATH.tub[2]]} yaw={0.35} s={0.85} bite={0.3 + 0.3 * Math.sin(c.t * 4)} t={c.t} /> }),
    lens: () => ({ fit: [10, 6, 36], pts: box([BATH.tub[0] - 0.3, 0.45, BATH.tub[2]], [BATH.tub[0] + 0.4, 0.95, BATH.tub[2] + 0.5]), o: { pad: 0.7, face: 0.5, push: 0.14, follow: false } }),
    dof: 2.2,
  },
  S06: {
    stage: (c) => {
      const a = W("sis", SIS, S.sis, -2.2, 1.35, PI / 2, c.t, shotT(c.t), 0.75, "joy", { armR: 1.3, outR: 0.1 });
      a.pose = { ...a.pose, armR: 1.25, outR: 0.15, headYaw: 0.4 };
      const tor: V3 = [a.pose.x + 1.3, 0, 1.2];
      return { place: "parkDay", subj: ["sis"], people: [a], props: <><Tornado p={tor} s={0.7} t={c.t} /><Leash a={heldWorld(a.pose, "R", S.sis, [0, 0.02, 0.05])} b={[tor[0], 0.18, tor[2]]} /></> };
    },
    lens: (c, s) => ({ fit: [35, 6, 46], pts: [...headOf(who(s, "sis")), [who(s, "sis").pose.x + 1.3, 1.4, 1.2], [who(s, "sis").pose.x + 1.3, 0, 1.2]], o: { pad: 0.82, face: 0.5, push: 0.05, follow: true } }),
  },
  S07: {
    stage: (c) => {
      const pull = Math.sin(c.t * 7) * 0.1;
      const a = P("sis", SIS, S.sis, TOR_IN[0] + 1.3, TOR_IN[2] - 0.9, faceTo(TOR_IN[0] + 1.3, TOR_IN[2] - 0.9, TOR_IN[0], TOR_IN[2]), c.t, "shock", { pitch: -0.25 + pull, armR: 1.45, outR: 0.0, armL: 1.3, outL: -0.2, still: true });
      return {
        place: "homeDay", subj: ["sis"], marks: [{ who: "sis", kind: "sweat", at: 0.3, dur: 0.9 }],
        people: [a],
        props: <><Tornado p={TOR_IN} s={0.85} t={c.t} wild={1} />{[0, 1, 2, 3].map((i) => { const an = c.t * 5 + i * 1.6, rr = 1.0 + 0.2 * i; return <Bx key={i} s={[0.4, 0.15, 0.4]} p={[TOR_IN[0] + Math.cos(an) * rr, 0.6 + i * 0.35, TOR_IN[2] + Math.sin(an) * rr]} r={[an, an * 0.7, 0]} c={["#3a6ad8", "#e8402a", "#ffd23a", "#3fae4a"][i]} round={0.05} />; })}<Leash a={heldWorld(a.pose, "R", S.sis, [0, 0.02, 0.05])} b={[TOR_IN[0], 0.22, TOR_IN[2]]} /></>,
      };
    },
    lens: () => ({ pos: [TOR_IN[0] + 2.3, 1.35, TOR_IN[2] + 4.3], look: [TOR_IN[0] + 0.6, 1.05, TOR_IN[2] - 0.4], fov: 54, face: 0.5, push: 0.06 }),
  },
  S08: {
    stage: (c) => {
      const up = ss(0, 0.3, c.tau);
      return {
        place: "parkDay", subj: ["gr"],
        people: [P("gr", GRANDMA, S.gr, GR[0], GR[1], 0.3, c.t, "love", { armR: lerp(0.6, 2.7, up), outR: 0.15, headPitch: -0.35, headYaw: 0.3, held: { side: "R", node: <Lettuce p={[0, 0.04, 0.04]} s={1.3} /> } })],
        props: <TRex p={REX} yaw={faceTo(REX[0], REX[2], GR[0], GR[1])} s={0.85} duck={0.55} headPitch={0.35} jaw={0.5 + 0.3 * Math.sin(c.t * 5)} t={c.t} />,
      };
    },
    lens: (c, s) => ({ fit: [18, 6, 46], pts: [...headOf(who(s, "gr")), [REX[0], 2.4, REX[2]], [REX[0] - 0.6, 1.6, REX[2] + 0.4]], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S09: {
    stage: (c) => {
      const roar = ss(0.42, 0.55, c.tau);
      return {
        place: "parkDay", subj: [],
        people: [P("gr", GRANDMA, S.gr, GR[0], GR[1], 0.3, c.t, "happy", { armR: 1.6 + 0.2 * Math.sin(c.t * 9), outR: 0.0 })],
        props: <TRex p={REX} yaw={lerp(faceTo(REX[0], REX[2], GR[0], GR[1]), 0.15, roar)} s={0.85} chew={1 - roar} jaw={roar} headPitch={-0.1 * roar} lettuce={roar < 0.5} t={c.t} />,
      };
    },
    lens: () => ({ fit: [10, -4, 40], pts: box([REX[0] - 0.4, 1.7, REX[2]], [REX[0] + 0.4, 2.6, REX[2] + 0.9]), o: { pad: 0.7, face: 0.5, push: 0.16, follow: false } }),
    dof: 2.2,
  },
  // ---------------------------------------------------------------- my turn
  S10: {
    stage: (c) => {
      const ins = ss(0.4, 0.75, c.tau);
      const kx = M[0] + 0.88, kz = FRONT + 0.3;
      const a = P("kid", KID, S.kid, kx, kz, 0.45, c.t, "sly", { armR: lerp(0.9, 1.45, ins), outR: lerp(0.5, 1.05, ins), headYaw: 0.15 });
      const hw = heldWorld(a.pose, "R", S.kid, [0, 0.03, 0.04]);
      const coin: V3 = [lerp(hw[0], M[0] + 0.43, ins), lerp(hw[1], 0.6, ins), lerp(hw[2], FRONT + 0.03, ins)];
      return {
        place: "plaza", subj: ["kid"],
        people: [a, ...town(c.t, "joy", 0).slice(0, 4)],
        props: <><ClawMachine p={M} t={c.t} />{ins < 0.98 ? <Cyl r={0.03} h={0.008} p={coin} c="#ffd23a" rot={[PI / 2, 0, 0]} e={0.4} /> : null}</>,
      };
    },
    lens: (c, s) => ({ fit: [30, 8, 48], pts: [...bodyOf(who(s, "kid")), [M[0] + 0.43, 0.6, FRONT], [M[0] + 0.2, 1.9, FRONT]], o: { pad: 0.84, face: 0.5, push: 0.07, follow: false } }),
  },
  S11: {
    stage: (c) => {
      const d = ss(0.05, 0.5, c.tau);
      return { place: "plaza", subj: [], people: [], props: <ClawMachine p={M} t={c.t} claw={[0.1, lerp(1.85, 1.12, d), 0.05]} open={lerp(0.9, 0.2, ss(0.55, 0.8, c.tau))} /> };
    },
    lens: () => ({ fit: [20, 14, 34], pts: box([M[0] - 0.35, M[1] + 0.95, M[2] - 0.3], [M[0] + 0.45, M[1] + 2.05, M[2] + 0.3]), o: { pad: 0.72, face: 0.5, push: 0.12, follow: false } }),
  },
  S12: {
    stage: (c) => {
      const up = ss(0.05, 0.6, c.tau);
      return { place: "plaza", subj: [], people: [], speed: [0.1, c.d], props: <ClawMachine p={M} t={c.t} claw={[0.1, lerp(1.2, 6, up * up), 0.05]} open={0.2} roof={c.tau > 0.2 ? Math.min(1, (c.tau - 0.2) * 3) + 0.5 : 0} /> };
    },
    lens: () => ({ pos: [M[0] + 1.2, 0.35, M[2] + 2.6], look: [M[0], 2.6, M[2]], fov: 56, face: 0.5, push: 0.05 }),
  },
  S13: {
    stage: (c) => ({ place: "sky", subj: [], people: [], speed: [0, c.d], props: <><CloudField y0={30} y1={110} /><Claw p={[0, 40 + 40 * c.tau, 0]} s={2.2} open={0.25} cable={20} /></> }),
    lens: (c) => ({ pos: [4.5, 40 + 40 * c.tau - 3.5, 7.5], look: [0, 40 + 40 * c.tau + 1.5, 0], fov: 58, face: 0.5, push: 0 }),
  },
  S14: {
    stage: (c) => {
      const y = lerp(16, SKY_MOON[1], ss(0, 0.8, c.tau));
      const mc: V3 = [SKY_MOON[0], y, SKY_MOON[2]];
      return { place: "plaza", subj: [], people: [...town(c.t, "shock", 1), P("kid", KID, S.kid, KID_P[0], KID_P[1], 0.1, c.t, "shock", { headPitch: -0.6 })], props: <><ClawMachine p={M} t={c.t} showClaw={false} roof={1} />{moonClaw(mc, 2.2)}<Moon p={mc} r={2.2} face="wow" t={c.t} /></> };
    },
    lens: () => ({ pos: [1.5, 0.6, 8.5], look: [0, 4.2, -1.5], fov: 58, face: 0.5, push: 0.05 }),
  },
  S15: {
    stage: (c) => ({ place: "plaza", subj: ["town0", "town2"], people: [...town(c.t, "shock", 0.7, { armL: 2.25, armR: 2.25, outL: 0.35, outR: 0.35, still: true })], props: <Moon p={SKY_MOON} r={2.2} face="calm" t={c.t} light={false} /> }),
    lens: (c, s) => ({ fit: [4, 6, 50], pts: [...headOf(who(s, "town0")), ...headOf(who(s, "town1")), ...headOf(who(s, "town2"))], o: { pad: 0.82, face: 0.5, push: 0.06, follow: false } }),
  },
  S16: {
    stage: (c) => ({ place: "plazaNight", subj: [], people: [...town(c.t, "shock", 0.7, { still: true })], props: <ClawMachine p={M} t={c.t} showClaw={false} roof={1} /> }),
    lens: () => ({ pos: [0.5, 1.3, 9.0], look: [0, 2.6, -1.5], fov: 58, face: 0.5, push: 0.08 }),
  },
  // ---------------------------------------------------------------- the moon in my backyard
  S17: {
    stage: (c) => ({ place: "yard", subj: ["kid"], people: [kidYard(c.t, "shock", { headPitch: -0.3 })], props: yardMoon(c.t, "calm") }),
    lens: (c, s) => ({ fit: [22, 8, 46], pts: [...headOf(who(s, "kid")), ...moonBox(YARD_MOON, 1.1)], o: { pad: 0.84, face: 0.5, push: 0.08, follow: false } }),
  },
  S18: {
    stage: (c) => ({ place: "yard", subj: ["kid"], people: [kidYard(c.t, "sad", { headYaw: 0.5 })], props: yardMoon(c.t, "wow", { hop: 1 }) }),
    lens: (c, s) => ({ fit: [25, 6, 44], pts: [...headOf(who(s, "kid")), ...moonBox([YARD_MOON[0], YARD_MOON[1] + 0.15, YARD_MOON[2]], 1.45)], o: { pad: 0.82, face: 0.5, push: 0.1, follow: false } }),
  },
  S19: {
    stage: (c) => {
      const { p, top } = BED.bed;
      return {
        place: "bedNight", subj: ["kid"], marks: [{ who: "kid", kind: "sweat", at: 0.4, dur: 1.0 }],
        people: [P("kid", KID, S.kid, p[0], p[2] - 0.2, 0, c.t, "shock", { y: sitY(top, S.kid), ...SITLEGS, armL: 0.3, armR: 0.3, still: true, blink: false, noShadow: true })],
        props: <><Moon p={[BED.o[0] - 1.85, 1.7, -6.6]} r={1.7} face="happy" t={c.t} glow={1.6} /><pointLight color="#fff2c8" intensity={30} distance={14} decay={1.4} position={[BED.o[0] - 1.85, 1.7, -4.4]} /></>,
      };
    },
    lens: (c, s) => ({ fit: [-18, 6, 48], pts: [...headOf(who(s, "kid")), [BED.o[0] - 1.85, 2.2, -4.05], [BED.o[0] - 1.85, 1.0, -4.05]], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S20: {
    stage: (c) => {
      const h = 0.05 + 0.35 * ss(0, 0.9, c.tau);
      return { place: "yard", subj: [], people: [], props: <>{yardMoon(c.t, "wow", { dy: 0.3 * Math.sin(c.t * 3) })}<mesh geometry={geoOf("flood", () => new THREE.PlaneGeometry(40, 30, 40, 1))} material={plastic("#2a7ad8", { rough: 0.05, transparent: true, opacity: 0.7, emissive: "#1a4a8a", ei: 0.3 })} position={[0, h + 0.03 * Math.sin(c.t * 5), 6]} rotation={[-PI / 2, 0, 0]} /><Fishy p={[YARD_MOON[0] - 2.5, h + 0.4 * Math.abs(Math.sin(c.t * 4)), YARD_MOON[2] + 3]} a={c.t * 4} /></> };
    },
    lens: () => ({ pos: [YARD_MOON[0] - 1.5, 1.4, YARD_MOON[2] + 7.5], look: [YARD_MOON[0] - 1.0, 1.2, YARD_MOON[2]], fov: 52, face: 0.5, push: 0.06 }),
  },
  S21: {
    stage: (c) => ({
      place: "hall", subj: ["kid"], marks: [{ who: "kid", kind: "sweat", at: 0.3, dur: 0.7 }],
      people: [P("kid", KID, S.kid, HALL.lockersR - 0.5, -3.2, -0.5, c.t, "sad", { armL: 0.3, armR: 0.3 })],
      props: <>
        <mesh geometry={geoOf("sandFloor", () => new THREE.PlaneGeometry(4.2, 18))} material={plastic("#f0d8a0", { rough: 1 })} position={[0, 0.01, -6]} rotation={[-PI / 2, 0, 0]} receiveShadow />
        <mesh geometry={geoOf("hallSea", () => new THREE.PlaneGeometry(1.6, 18))} material={plastic("#3aa8e8", { rough: 0.05, transparent: true, opacity: 0.75, emissive: "#1a6aa8", ei: 0.25 })} position={[-1.2 + 0.15 * Math.sin(c.t * 3), 0.03, -6]} rotation={[-PI / 2, 0, 0]} />
        <Crab p={[0.2, 0.02, -2.4]} t={c.t} />
        <Cyl r={0.3} h={0.02} p={[0.6, 0.03, -4.0]} c="#ff5a8a" />
      </>,
    }),
    lens: (c, s) => ({ fit: [-14, 10, 50], pts: [...bodyOf(who(s, "kid")), [0.2, 0.05, -2.4], [-1.2, 0.05, -3]], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S22: {
    stage: (c) => ({
      place: "yard", subj: [], people: [],
      props: <>{[0, 1, 2].map((i) => { const x = LBH.x + 0.6 + i * 1.0, z = LBH.z + 2.6 + 0.3 * (i % 2); const how = 0.45 + 0.08 * Math.sin(c.t * 6 + i); return <group key={i} position={[x, 0, z]} rotation={[0, PI + 0.2 * (i - 1), 0]}><group rotation={[-how, 0, 0]}><Dog p={[0, 0, 0]} t={c.t} look={DOGS[i]} wag={1.5} /></group></group>; })}<Moon p={[LBH.win.x, 1.6, LBH.z - 1.2]} r={0.9} face="happy" t={c.t} glow={1.3} /></>,
    }),
    lens: () => ({ pos: [LBH.x + 1.6, 0.5, LBH.z + 6.2], look: [LBH.x + 1.2, 1.1, LBH.z + 1.0], fov: 52, face: 0.5, push: 0.06 }),
  },
  S23: {
    stage: (c) => {
      const pt = ss(0.3, 0.55, c.tau);
      const mx = YARD_MOON[0] + 1.9, mz = YARD_MOON[2] + 0.6;
      return {
        place: "yard", subj: ["mayor"],
        people: [P("mayor", MAYOR, S.adult, mx, mz, 0.15, c.t, c.tau > 0.5 ? "shock" : "curious", { armR: lerp(0.4, 1.5, pt), outR: 0.9 * pt })],
        props: yardMoon(c.t, "sad"),
      };
    },
    lens: (c, s) => ({ fit: [14, 6, 46], pts: [...headOf(who(s, "mayor")), ...moonBox(YARD_MOON, 0.9)], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S24: {
    stage: (c) => {
      const push = 0.15 * ss(0.1, 1.0, c.tau);
      const mc: V3 = [M[0] + 0.3, 1.4, FRONT + 2.2 - push];
      return {
        place: "plazaNight", subj: [],
        people: [P("kid", KID, S.kid, mc[0] + 0.1, mc[2] + 1.55, PI, c.t, "sad", { pitch: 0.3, armL: 1.6, armR: 1.6, outL: 0.05, outR: 0.05 })],
        props: <><ClawMachine p={M} t={c.t} showClaw={false} roof={1} /><Moon p={mc} r={1.4} face="sad" t={c.t} yaw={PI * 0.85} /></>,
      };
    },
    lens: () => ({ pos: [M[0] + 3.6, 1.7, FRONT + 7.2], look: [M[0] + 0.2, 1.1, FRONT + 2.4], fov: 50, face: 0.5, push: 0.06 }),
  },
  S25: {
    stage: (c) => ({ place: "plazaNight", subj: [], people: [], props: <ClawMachine p={M} t={c.t} showClaw={false} roof={1} screen="NO RETURNS" screenRed /> }),
    lens: () => ({ fit: [0, 0, 30], pts: box([M[0] - 0.32, 0.5, FRONT], [M[0] + 0.32, 0.7, FRONT + 0.05]), o: { pad: 0.55, face: 0.5, push: 0.14, follow: false } }),
  },
  // ---------------------------------------------------------------- I took care of it
  S26: {
    stage: (c) => {
      const kx = YARD_MOON[0] + 1.35, kz = YARD_MOON[2] + 0.45;
      return { place: "yard", subj: ["kid"], people: [P("kid", KID, S.kid, kx, kz, 0.35, c.t, "love", { armL: 1.0, armR: 1.6, outL: 0.4, outR: 1.0, headYaw: -0.35 })], props: yardMoon(c.t, "happy") };
    },
    lens: (c, s) => ({ fit: [22, 6, 44], pts: [...headOf(who(s, "kid")), ...moonBox([YARD_MOON[0] + 0.5, YARD_MOON[1], YARD_MOON[2]], 0.75)], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S27: {
    stage: (c) => {
      const kx = YARD_MOON[0] + 1.35, kz = YARD_MOON[2] + 0.45;
      const k = c.t * 12;
      const a = P("kid", KID, S.kid, kx, kz, 0.35, c.t, "joy", { armR: 1.9 + 0.25 * Math.sin(k), outR: 0.25 * Math.cos(k), held: { side: "R", node: <Bx s={[0.12, 0.03, 0.12]} p={[0, 0.02, 0.05]} c="#3a8aff" round={0.01} /> } });
      return { place: "yard", subj: ["kid"], people: [a], props: <>{yardMoon(c.t, "happy")}<Sparks c={heldWorld(a.pose, "R", S.kid, [0, 0.05, 0.1])} u={(c.tau - 0.2) / 0.6} r={0.25} n={6} s={0.6} /></> };
    },
    lens: (c, s) => ({ fit: [22, 8, 40], pts: [...headOf(who(s, "kid")), ...moonBox([YARD_MOON[0] + 0.5, YARD_MOON[1], YARD_MOON[2]], 0.75)], o: { pad: 0.8, face: 0.5, push: 0.1, follow: false } }),
  },
  S28: {
    stage: (c) => {
      const up = ss(0, 0.3, c.tau);
      const kx = YARD_MOON[0] + 1.35, kz = YARD_MOON[2] + 0.45;
      return { place: "yard", subj: ["kid"], people: [P("kid", KID, S.kid, kx, kz, 0.35, c.t, "joy", { armR: lerp(0.5, 2.3, up), outR: 0.0, held: { side: "R", node: <Cheese p={[0, 0.03, 0.05]} r={[PI / 2, 0, 0]} s={1.6} /> } })], props: yardMoon(c.t, "wow", { mouth: up }) };
    },
    lens: (c, s) => ({ fit: [22, 4, 42], pts: [...headOf(who(s, "kid")), ...moonBox([YARD_MOON[0] + 0.5, YARD_MOON[1], YARD_MOON[2]], 0.75)], o: { pad: 0.8, face: 0.5, push: 0.1, follow: false } }),
  },
  S29: {
    stage: (c) => {
      const kx = YARD_MOON[0] + 1.35, kz = YARD_MOON[2] + 0.45;
      return {
        place: "yard", subj: ["kid"],
        people: [P("kid", KID, S.kid, kx, kz, 0.35, c.t, "sly", { armL: 1.2, armR: 1.2, outL: 0.9, outR: 0.9, headYaw: 0.2 })],
        props: <>{yardMoon(c.t, "chew")}{Array.from({ length: 7 }, (_, i) => <Cheese key={i} p={[YARD_MOON[0] + 0.3 + (i % 4) * 0.22, 0.1 * Math.floor(i / 4), YARD_MOON[2] + 1.35 + (i % 3) * 0.12]} r={[0, i, 0]} s={1.4} />)}</>,
      };
    },
    lens: (c, s) => ({ fit: [22, 6, 44], pts: [...headOf(who(s, "kid")), ...moonBox([YARD_MOON[0] + 0.5, YARD_MOON[1], YARD_MOON[2]], 0.75)], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S30: {
    stage: (c) => {
      const kx = YARD_MOON[0] + 1.35, kz = YARD_MOON[2] + 0.45;
      const mc: V3 = [YARD_MOON[0] - 0.12 * ss(0.2, 0.8, c.tau), YARD_MOON[1], YARD_MOON[2]];
      return {
        place: "yard", subj: ["kid"],
        people: [P("kid", KID, S.kid, kx, kz, 0.35, c.t, "joy", { headYaw: -0.3 })],
        props: <><Moon p={mc} r={1.4} face="love" blush={1} t={c.t} yaw={-0.35 - 0.3 * ss(0.2, 0.8, c.tau)} /><Heart p={[mc[0] - 0.6, mc[1] + 1.4, mc[2] + 0.6]} u={(c.tau - 0.15) / 0.8} s={1.6} /><Heart p={[mc[0] + 0.3, mc[1] + 1.2, mc[2] + 0.9]} u={(c.tau - 0.45) / 0.8} s={1.2} /></>,
      };
    },
    lens: (c, s) => ({ fit: [22, 6, 44], pts: [...headOf(who(s, "kid")), ...moonBox([YARD_MOON[0] + 0.5, YARD_MOON[1], YARD_MOON[2]], 0.75)], o: { pad: 0.8, face: 0.5, push: 0.09, follow: false } }),
  },
  // ---------------------------------------------------------------- the sky cracks
  S31: {
    stage: (c) => ({
      place: "yard", subj: ["kid"], marks: [{ who: "kid", kind: "!", at: 0.35, dur: 0.8 }],
      people: [kidYard(c.t, "shock", { headPitch: -0.6 })],
      props: <>{yardMoon(c.t, "wow")}<SkyCrack p={[YARD_KID[0] + 2, 34, -55]} u={ss(0.05, 0.9, c.tau)} s={3.2} /></>,
    }),
    lens: () => ({ pos: [YARD_KID[0] - 0.4, 0.45, YARD_KID[1] + 3.2], look: [YARD_KID[0] + 1.6, 3.2, YARD_KID[1] - 4], fov: 62, face: 0.5, push: 0.05 }),
  },
  S32: {
    stage: (c) => ({ place: "yard", subj: [], people: [], props: <><SkyCrack p={[YARD_KID[0] + 2, 34, -55]} u={1} s={3.2} w={1.6} /><Claw p={[YARD_KID[0] + 2, lerp(52, 34, ss(0, 1, c.tau)), -50]} s={34} open={0.9} cable={2} glow={0.3} /></> }),
    lens: () => ({ pos: [YARD_KID[0] - 0.4, 0.6, YARD_KID[1] + 3.2], look: [YARD_KID[0] + 2, 26, -50], fov: 58, face: 0.5, push: 0.05 }),
  },
  S33: {
    stage: (c) => ({ place: "yard", subj: [], people: [], props: <><SkyCrack p={[0, 34, -55]} u={1} s={3.2} w={1.6} /><Claw p={[0, lerp(70, 52, ss(0, 1, c.tau)), -40]} s={130} open={0.95} cable={1} glow={0.3} /></> }),
    lens: () => ({ pos: [2, 1.2, 18], look: [0, 16, -12], fov: 70, face: 0.5, push: 0.04 }),
  },
  S34: {
    stage: (c) => {
      const duck = ss(0.0, 0.3, c.tau);
      return { place: "yard", subj: ["mayor"], people: [P("mayor", MAYOR, S.adult, 2.6, 1.3, 0.1, c.t, "shock", { pitch: 0.55 * duck, armL: 2.6, armR: 2.6, outL: -0.2, outR: -0.2, still: true })], props: <Claw p={[2.6 + lerp(-9, 9, c.u), 4.2, 0.6]} s={7} open={0.9} cable={3} spin={c.t} /> };
    },
    lens: (c, s) => ({ fit: [6, -6, 50], pts: [...headOf(who(s, "mayor")), [2.6, 4.2, 0.6]], o: { pad: 0.82, face: 0.5, push: 0.06, follow: false } }),
  },
  S35: {
    stage: (c) => ({ place: "yard", subj: [], people: [], props: <><TRex p={[2.6, 0, 0.6]} s={0.85} duck={ss(0, 0.3, c.tau)} jaw={0.6} t={c.t} /><Claw p={[2.6 + lerp(9, -9, c.u), 5.0, 0.6]} s={7} open={0.9} cable={3} spin={-c.t} /></> }),
    lens: () => ({ fit: [8, -4, 50], pts: box([2.0, 0, 0.2], [3.2, 5.0, 1.4]), o: { pad: 0.82, face: 0.5, push: 0.06, follow: false } }),
  },
  S36: {
    stage: (c) => {
      const a = P("sis", SIS, S.sis, 1.9, 1.4, 0.4, c.t, "shock", { pitch: 0.4 * ss(0.1, 0.4, c.tau), armR: 1.3, outR: 0.1, armL: 2.6, outL: 0.0, still: true });
      const tor: V3 = [3.2, 0, 1.0];
      return { place: "yard", subj: ["sis"], people: [a], props: <><Tornado p={tor} s={0.75} t={c.t} wild={0.6} /><Leash a={heldWorld(a.pose, "R", S.sis, [0, 0.02, 0.05])} b={[tor[0], 0.2, tor[2]]} /><Claw p={[2.6 + lerp(-9, 9, c.u), 4.4, 0.8]} s={7} open={0.9} cable={3} spin={c.t} /></> };
    },
    lens: (c, s) => ({ fit: [10, -4, 50], pts: [...headOf(who(s, "sis")), [3.2, 1.6, 1.0], [2.6, 4.4, 0.8]], o: { pad: 0.82, face: 0.5, push: 0.06, follow: false } }),
  },
  S37: {
    stage: (c) => {
      const grab = ss(0.0, 0.3, c.tau), lift = ss(0.35, 0.95, c.tau);
      const kx = YARD_KID[0], kz = YARD_KID[1];
      return {
        place: "yard", subj: [], speed: [0.35, c.d],
        people: [P("kid", KID, S.kid, kx, kz, 0.3, c.t, "shock", { lift: 3.2 * lift * lift, armL: 2.6, armR: 2.6, outL: 0.6, outR: 0.6, legL: 0.4 * Math.sin(c.t * 20) * lift, legR: -0.4 * Math.sin(c.t * 20) * lift, still: true, noShadow: lift > 0.05 })],
        props: <><Claw p={[kx, 1.15 + 3.2 * lift * lift, kz]} s={3.0} open={lerp(0.9, 0.15, grab)} cable={4} />{yardMoon(c.t, "sad", { dy: 0.6 * lift })}</>,
      };
    },
    lens: () => ({ pos: [YARD_KID[0] - 0.5, 1.2, YARD_KID[1] + 5.4], look: [YARD_KID[0] + 0.6, 2.0, YARD_KID[1]], fov: 58, face: 0.5, push: 0.05 }),
  },
  // ---------------------------------------------------------------- up there
  S38: {
    stage: (c) => ({ place: "sky", subj: [], people: [], props: <><GirlGiant t={c.t} />{[[-9, 150, 30], [8, 146, 34], [-3, 138, 40], [14, 156, 20], [-15, 160, 18]].map(([x, y, z], i) => <Cloud key={i} p={[x, y, z]} s={2.2} />)}</> }),
    lens: (c) => ({ pos: [0, 150 + 1.0 * c.tau, 58 - 2 * c.tau], look: [0, 152, 0], fov: 52, face: 0.5, push: 0 }),
  },
  S39: {
    stage: (c) => ({ place: "giant", subj: ["kid"], people: [P("kid", KID, S.kid, GIANT.o[0], GIANT.o[2], 0, c.t, "sad", { headPitch: 0.15, armL: 0.1, armR: 0.1 })], props: <PetJar t={c.t} /> }),
    lens: (c, s) => ({ fit: [6, 6, 40], pts: [...bodyOf(who(s, "kid")), [GIANT.o[0], 1.9, GIANT.o[2]]], o: { pad: 0.78, face: 0.5, push: 0.1, follow: false } }),
  },
  S40: {
    stage: (c) => ({
      place: "giant", subj: ["kid"],
      people: [P("kid", KID, S.kid, GIANT.o[0], GIANT.o[2], 0, c.t, "sad", { headPitch: 0.05, armR: 2.6 + 0.12 * Math.sin(c.t * 10), outR: 0.3 })],
      props: <><PetJar t={c.t} /><GirlBehind t={c.t} tau={c.tau} /></>,
    }),
    lens: (c, s) => ({ fit: [0, 4, 46], pts: [...headOf(who(s, "kid")), [GIANT.o[0], 0.2, GIANT.o[2] + 1], [GIANT.o[0], 5.5, GIANT.o[2] - 6]], o: { pad: 0.86, face: 0.45, push: 0.08, follow: false } }),
  },
};

export const SPEC_IDS = Object.keys(SPECS);

// ------------------------------------------------------------------ the composition
export const shotIndexAt = (n: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (n >= Math.round(SHOTS[k].t * FPS)) i = k;
  return i;
};
const ACCENTS = new Set(["moon", "moon.", "shark.", "tornado.", "t-rex.", "dark.", "returns.", "cheese.", "twelve.", "pet.", "moon"]);
const CHUNKS = makeChunks(WORDS as unknown as [string, number, number][], DURATION / FPS);
const CAP_UNTIL = (WORDS[WORDS.length - 1] as unknown as [string, number, number])[2] + 0.6;
const fitMemo = new Map<string, ReturnType<typeof Fit>>();
const ctxOf = (i: number, t: number): Ctx => {
  const shot = SHOTS[i];
  const d = shot.end - shot.t;
  return { t, tau: t - shot.t, d, u: clamp((t - shot.t) / d, 0, 1) };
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
    return cf.pos[1] < 0.12 ? { ...cf, pos: [cf.pos[0], 0.12, cf.pos[2]] } : cf;
  }
  const k = 1 - (Ls.push ?? 0.06) * c.tau;
  const p = Ls.pos, s = Ls.look;
  return aim([s[0] + (p[0] - s[0]) * k, s[1] + (p[1] - s[1]) * k, s[2] + (p[2] - s[2]) * k], s, Ls.fov, Ls.face ?? 0.46);
};

// ------------------------------------------------------------------ impacts: zoom punch, shake, flash (from the sound cues)
const PUNCH: Record<string, number> = { thud: 0.16, hit: 0.1, boing: 0.09, ding: 0.1, sparkle: 0.06, pop: 0.07, zap: 0.06, squeak: 0.05, click: 0.04 };
const SHAKE: Record<string, number> = { thud: 1, hit: 0.55, boing: 0.35, zap: 0.3 };
const IMPACTS = (CUES as unknown as { t: number; kind: string; gain: number; word?: string }[]).filter((c) => c.kind !== "cut");
const env = (t: number, t0: number, decay: number) => (t < t0 - 0.03 ? 0 : t < t0 ? (t - t0 + 0.03) / 0.03 : Math.exp((-3 * (t - t0)) / decay));
export const impactAt = (t: number, shotT: number) => {
  let punch = 0, shake = 0, flash = 0;
  for (const c of IMPACTS) {
    if (c.t < shotT - 0.02 || c.t > t + 0.05) continue; // never bleed across a cut
    punch = Math.max(punch, (PUNCH[c.kind] ?? 0) * env(t, c.t, 0.35));
    shake = Math.max(shake, (SHAKE[c.kind] ?? 0) * env(t, c.t, 0.4));
    if ((c.kind === "thud" && c.gain >= -6) || (c.kind === "hit" && c.gain >= -4)) flash = Math.max(flash, t >= c.t ? Math.max(0, 1 - (t - c.t) / 0.1) : 0);
  }
  return { punch, shake, flash };
};
const withImpact = (c: Cam, t: number, shotT: number): Cam => {
  const { punch, shake } = impactAt(t, shotT);
  if (!punch && !shake) return c;
  const d = Math.hypot(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]);
  const a = shake * 0.022 * d;
  const nx = a * Math.sin(t * 71.3) * Math.cos(t * 23.1), ny = a * Math.sin(t * 57.7 + 1.3);
  const off = (v: V3): V3 => [v[0] + nx, v[1] + ny, v[2]];
  return { ...c, pos: off(c.pos), look: off(c.look), fov: c.fov * (1 - punch), roll: (c.roll ?? 0) + shake * 1.5 * Math.sin(t * 43) };
};

// ------------------------------------------------------------------ captions: placed per shot where no face is
const HEADS = (st: Stage, pr: ReturnType<typeof projector>, all: boolean) => {
  const subj = subjOf(st);
  const out: { r: NonNullable<ReturnType<typeof rectOf>>; w: number }[] = [];
  for (const a of st.people) {
    const head = parts(a.pose, a.s).find((q) => q.part === "head")!;
    const big = { ...head, h: [head.h[0] * 1.25, head.h[1] * 1.3, head.h[2] * 1.25] as [number, number, number] };
    const r = rectOf(pr, big);
    if (!r || r.x1 < 0 || r.x0 > 1 || r.y1 < 0 || r.y0 > 1) continue;
    const isSubj = subj.includes(a.key);
    if (!isSubj && !all && r.y1 - r.y0 < 0.045) continue; // small background heads may sit behind a caption
    out.push({ r, w: isSubj ? 3 : 1 });
  }
  return out;
};
export const CAP_YS = [0.7, 0.76, 0.64, 0.82, 0.58, 0.3, 0.24];
const capMemo = new Map<number, number>();
export const capYOf = (i: number): number => {
  const hit = capMemo.get(i);
  if (hit !== undefined) return hit;
  const sh = SHOTS[i];
  const samples = [0.05, 0.3, 0.55, 0.8, 0.97].map((u) => sh.t + u * (sh.end - sh.t - 0.02));
  const frames = samples.map((t) => ({ st: stageAt(i, t), pr: projector(camFor(i, t)) }));
  let best = CAP_YS[0], bestCost = Infinity;
  for (const cy of CAP_YS) {
    const cap = capRect(cy, 0.62);
    let cost = 0;
    for (const f of frames) for (const h of HEADS(f.st, f.pr, false)) cost += (h.w * area(cap, h.r)) / Math.max(1e-4, (h.r.x1 - h.r.x0) * (h.r.y1 - h.r.y0));
    if (cost < 0.05) { best = cy; bestCost = cost; break; }
    if (cost < bestCost - 1e-6) { best = cy; bestCost = cost; }
  }
  capMemo.set(i, best);
  return best;
};
export const capWidthAt = (t: number) => {
  const c = CHUNKS.find((x) => t >= x.a && t < x.b);
  return c ? capWidth(c.words) : 0;
};

// ------------------------------------------------------------------ reaction marks and speed lines (2D over the picture)
const MarkView: React.FC<{ kind: Mark["kind"]; x: number; y: number; size: number; u: number }> = ({ kind, x, y, size, u }) => {
  if (u <= 0 || u >= 1) return null;
  const pop = u < 0.12 ? 0.4 + 0.75 * (u / 0.12) : u < 0.2 ? 1.15 - 0.15 * ((u - 0.12) / 0.08) : 1;
  const fade = 1 - ss(0.85, 1, u);
  const wob = Math.sin(u * 30) * 6 * (1 - u);
  const common: React.CSSProperties = { position: "absolute", left: x * 1080, top: y * 1920, transform: `translate(-50%, -100%) scale(${pop}) rotate(${wob + (kind === "?" ? 12 : -8)}deg)`, opacity: fade, transformOrigin: "50% 100%" };
  if (kind === "sweat")
    return <div style={{ ...common, width: size * 0.42, height: size * 0.6, background: "linear-gradient(160deg, #bfe8ff, #3aa0ff)", borderRadius: "50% 0 50% 50%", rotate: "-45deg", border: `${Math.max(3, size * 0.05)}px solid #0e2440`, top: y * 1920 + size * 0.35 * u }} />;
  const col = kind === "?" ? "#ffd23a" : "#ff3a2a";
  return (
    <div style={{ ...common, fontFamily: "Poppins", fontWeight: 900, fontSize: size, lineHeight: 1, color: col, WebkitTextStroke: `${Math.max(4, size * 0.09)}px #140c1c`, paintOrder: "stroke fill", textShadow: "0 6px 14px rgba(0,0,0,0.45)" }}>{kind}</div>
  );
};
const SpeedLines: React.FC<{ t: number; a: number }> = ({ t, a }) => (
  <AbsoluteFill style={{ pointerEvents: "none", opacity: a, transform: `rotate(${(t * 37) % 9}deg) scale(1.6)`, background: "repeating-conic-gradient(from 0deg at 50% 45%, rgba(255,255,255,0) 0deg 3.1deg, rgba(255,255,255,0.75) 3.1deg 3.5deg, rgba(255,255,255,0) 3.5deg 7.3deg)", WebkitMaskImage: "radial-gradient(ellipse 38% 30% at 50% 45%, transparent 55%, black 100%)", maskImage: "radial-gradient(ellipse 38% 30% at 50% 45%, transparent 55%, black 100%)" }} />
);

export const BOARD_FRAMES = SHOTS.length;
export const Film: React.FC<{ sub?: boolean; captions?: boolean; board?: boolean }> = ({ sub = false, captions = true, board = false }) => {
  const ready = useFonts();
  const g0 = useCurrentFrame();
  const g = board ? Math.round(((SHOTS[g0].t + SHOTS[g0].end) / 2) * FPS) : g0;
  const n0 = sub ? Math.floor(g / SUB) : g;
  const i = shotIndexAt(n0);
  const shot = SHOTS[i];
  const spec = SPECS[shot.id];
  const { fp } = sub ? subFrame(g, SUB, 0.35) : { fp: g };
  const t = fp / FPS;
  const tau = t - shot.t;
  const stg = stageAt(i, t);
  const c0 = camFor(i, t);
  const cam: Cam = withImpact(c0, t, shot.t);
  const fx = impactAt(t, shot.t);
  const pr = projector(cam);
  const capY = capYOf(i);
  const mood = moodOf(stg.place, shot.id, camFor(i, shot.t));
  const tc = n0 / FPS;
  const world = (
    <>
      {stg.props}
      {stg.people.map((a) => (
        <React.Fragment key={a.key}>
          <Blocky pose={a.pose} look={a.look} emotion={a.emo} blink={a.blink ?? autoBlink(t, a.seed)} scale={a.s} held={a.held} />
          {a.noShadow || a.pose.pitch > 1 ? null : <Blob p={[a.pose.x, 0.003, a.pose.z]} sx={0.7 * a.s} sz={0.42 * a.s} yaw={a.pose.yaw} op={0.45} />}
        </React.Fragment>
      ))}
    </>
  );
  let set: React.ReactNode;
  const pl = stg.place;
  if (pl === "plaza" || pl === "plazaNight") set = <Plaza t={t} night={pl === "plazaNight"}>{world}</Plaza>;
  else if (pl === "parkDay") set = <><Park t={t} lampOn={0} />{world}</>;
  else if (pl === "yard") set = <NightStreet t={t} skip={[1]} porch={[1, 0, 0, 1]}><LeBronHouse t={t} open={0} porch={1} party={0} />{world}</NightStreet>;
  else if (pl === "bath") set = <Bathroom t={t}>{world}</Bathroom>;
  else if (pl === "bedNight") set = <Bedroom t={t} doorOpen={0.1}>{world}</Bedroom>;
  else if (pl === "hall") set = <><Hallway t={t} />{world}</>;
  else if (pl === "sky") set = <>{world}</>;
  else if (pl === "giant") set = <GiantRoom t={t}>{world}</GiantRoom>;
  else set = <Home t={t} phone={false}>{world}</Home>;
  const sky = pl !== "bedNight" && pl !== "homeDay" && pl !== "bath" && pl !== "hall" && pl !== "giant";
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <AbsoluteFill>
        <View mood={mood} cam={cam} t={t} blur={spec.dof ?? 1.2} sky={sky}>
          {set}
        </View>
      </AbsoluteFill>
      {stg.speed && tau >= stg.speed[0] && tau <= stg.speed[1] ? <SpeedLines t={t} a={0.55 * Math.min(1, (tau - stg.speed[0]) / 0.08, (stg.speed[1] - tau) / 0.12)} /> : null}
            {(stg.marks ?? []).map((m, k) => {
        const a = stg.people.find((q) => q.key === m.who);
        if (!a) return null;
        const f = facePoint(a.pose, a.s);
        const top = pr([f[0], f[1] + 0.23 * a.s, f[2]]);
        const bot = pr([f[0], f[1] - 0.2 * a.s, f[2]]);
        const hh = Math.abs(bot[1] - top[1]) * 1920;
        const sweat = m.kind === "sweat";
        const size = sweat ? Math.min(150, Math.max(34, hh * 0.38)) : Math.min(260, Math.max(70, hh * 0.75));
        // the head is ~0.9 hh wide: put the mark clear of its right edge
        const dx = sweat ? 0.62 * hh + 0.25 * size : 0.45 * hh;
        return <MarkView key={k} kind={m.kind} x={top[0] + dx / 1080} y={top[1] + (sweat ? (0.3 * hh) / 1920 : 0)} size={size} u={(tau - m.at) / (m.dur ?? 0.9)} />;
      })}
      {fx.flash > 0 ? <AbsoluteFill style={{ background: "#ffffff", opacity: 0.6 * fx.flash }} /> : null}
      {captions && ready ? <PopCaptions chunks={CHUNKS} t={tc} until={CAP_UNTIL} y={capY} accent={ACCENTS} /> : null}
    </AbsoluteFill>
  );
};
// ------------------------------------------------------------------ the little extras of this story
const Fishy: React.FC<{ p: V3; a: number }> = ({ p, a }) => (
  <group position={p} rotation={[0, 0.6, Math.sin(a) * 0.6]}>
    <Ball r={0.12} p={[0, 0, 0]} s={[1.6, 0.8, 0.5]} c="#ff8a2a" />
    <Bx s={[0.1, 0.14, 0.02]} p={[-0.2, 0, 0]} c="#ff6a1a" round={0.01} />
    <Ball r={0.02} p={[0.12, 0.03, 0.05]} c="#140c1c" />
  </group>
);
const Crab: React.FC<{ p: V3; t: number }> = ({ p, t }) => (
  <group position={[p[0] + 0.25 * Math.sin(t * 2), p[1], p[2]]}>
    <Ball r={0.1} p={[0, 0.08, 0]} s={[1.4, 0.6, 1]} c="#e8402a" />
    {[-1, 1].map((k) => <Bx key={k} s={[0.07, 0.06, 0.05]} p={[k * 0.17, 0.12 + 0.03 * Math.sin(t * 8 + k), 0.06]} c="#e8402a" round={0.015} />)}
    {[-1, 1].map((k) => <group key={`e${k}`}><Cyl r={0.008} h={0.06} p={[k * 0.04, 0.16, 0.04]} c="#e8402a" /><Ball r={0.018} p={[k * 0.04, 0.2, 0.04]} c="#ffffff" /></group>)}
  </group>
);
/** the giant girl in the sky (her head about 150 m up), beaming */
const GirlGiant: React.FC<{ t: number }> = ({ t }) => {
  const s = 60;
  const pose = { ...alivePose(base(0, 0, 0, s, { headPitch: 0.25, armL: 0.3, armR: 0.3 }), t, 4), y: 0 };
  return <group position={[0, 150 - facePoint(pose, s)[1], -10]}><Blocky pose={pose} look={GIRL} emotion="joy" blink={autoBlink(t, 4)} scale={s} /></group>;
};
/** behind the jar at the end: her face, close (scale 9), peering in */
const GirlBehind: React.FC<{ t: number; tau: number }> = ({ t, tau }) => {
  const s = 9;
  const lean = ss(0, 0.6, tau);
  const pose = { ...base(GIANT.o[0], GIANT.o[2] - 7.5, 0, s, { headPitch: 0.2, pitch: 0.15 + 0.1 * lean, armL: 0.2, armR: 0.2 }) };
  const f = facePoint(pose, s);
  return <group position={[0, 4.2 - f[1], 0]}><Blocky pose={pose} look={GIRL} emotion="joy" blink={autoBlink(t, 6)} scale={s} /></group>;
};
/** the kid's jar on the giant table: glass, a lid with holes, a water dish, a tag: MOON */
const PetJar: React.FC<{ t: number }> = () => {
  const [x, , z] = GIANT.o;
  const R = 0.95, H = 2.0;
  return (
    <group>
      <mesh geometry={geoOf("petJarWall", () => new THREE.CylinderGeometry(R, R, H, 48, 1, true))} material={plastic("#cfeaff", { rough: 0.05, transparent: true, opacity: 0.14, emissive: "#bfe4ff", ei: 0.05 })} position={[x, H / 2, z]} renderOrder={3} />
      <mesh geometry={geoOf("petJarLid", () => new THREE.CylinderGeometry(R * 1.05, R * 1.05, 0.14, 48))} material={plastic("#e8402a", { rough: 0.3 })} position={[x, H + 0.07, z]} castShadow />
      {[-0.4, 0, 0.4].map((dx) => <Cyl key={dx} r={0.05} h={0.02} p={[x + dx, H + 0.15, z]} c="#2a0a0a" />)}
      <mesh geometry={geoOf("petJarStreak", () => new THREE.PlaneGeometry(0.08, H * 0.8))} material={plastic("#ffffff", { transparent: true, opacity: 0.35, emissive: "#ffffff", ei: 0.3 })} position={[x - 0.55, H / 2, z + 0.78]} rotation={[0, -0.6, 0]} renderOrder={4} />
      <Cyl r={0.22} r2={0.18} h={0.08} p={[x + 0.5, 0.04, z - 0.3]} c="#3a8aff" />
      <group position={[x, 0.22, z + R + 0.02]} scale={0.6}>
        <mesh geometry={geoOf("petTag", () => new THREE.PlaneGeometry(0.9, 0.42))} material={plastic("#ffffff", { map: textTex("petTagMoon", ["MOON"], { w: 512, h: 240, bg: "#fff6e0", fg: "#e8402a", border: "#ffd23a" }) })} />
      </group>
    </group>
  );
};
