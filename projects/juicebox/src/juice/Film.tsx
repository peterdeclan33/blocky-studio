// "The Juice Box": everyone in town is friends with LeBron, except me. 49 shots, hard cuts on the words (plan.gen.ts,
// locked to the voice), a push-in inside every shot. Each shot stages its people and props as pure functions of the
// time inside the shot (tau) and frames them with a lens (placed, or Fit around what must be seen).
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
import { LampPost, NightStreet, Park, PARK } from "../library/places";
import { CUES, DURATION, SHOTS, WORDS } from "../plan.gen";
import { parts } from "./body";
import { area, capRect, projector, rectOf } from "./screen";
import { FANS, GRANDMA, JAX, LEBRON, LIL_BRON, LIL_ME, MAILMAN, MAYOR, ME, MO, MOTHER, S_LB, S_LIL_LB, S_LIL_ME, SIZE, THEO } from "./cast";
import { Cat } from "./kitty";
import type { CatFace, CatPose } from "./kitty";
import { Dog } from "./dog";
import type { DogLook } from "./dog";
import { Cake, DECK, GoldKey, InviteCard, JuiceBox, LBH, LeBronHouse, Leaf, SILL } from "./party";
import { moodOf } from "./moods";
import type { Place } from "./moods";
import { Bx } from "./parts";
import { BED, Bedroom, Home } from "./home";
import { Court, KingPoster, seat } from "./court";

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
/** a fist pump that peaks on each hit (absolute times) */
const pump = (t: number, hits: number[]) => {
  let v = 0;
  for (const h of hits) {
    const k = t - h;
    v = Math.max(v, k < 0 ? ss(-0.12, 0, k) : 1 - ss(0.08, 0.36, k));
  }
  return v;
};
const chant = (t: number, hits: number[], amt = 1): Partial<Pose> => {
  const v = pump(t, hits) * amt;
  return { armL: 2.35 + 0.75 * v, armR: 2.35 + 0.75 * v, outL: 0.1, outR: 0.1, headPitch: -0.15 * v, bob: 0.03 * v };
};
const CROSSED: Partial<Pose> = { armL: 1.25, armR: 1.25, outL: -0.55, outR: -0.55 };
/** sitting on a seat of height h, legs out level */
const sitY = (h: number, s: number) => h + (SPEC.shoe.d * U * s) / 2 + 0.008;
const SITLEGS: Partial<Pose> = { legL: Math.PI / 2, legR: Math.PI / 2 };

// the town crowd in the bleachers: 3 tiers x 5 per side, kids and grown-ups in red 23s
type Fan = { side: -1 | 1; r: number; z: number; look: Look; s: number; seed: number };
const CROWD: Fan[] = (() => {
  const out: Fan[] = [];
  let k = 0;
  for (const side of [-1, 1] as const)
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 5; i++) {
        const z = -4.3 + i * 1.6 + (r % 2) * 0.8 + 0.08 * Math.sin(k * 2.3);
        out.push({ side, r, z, look: FANS[k % FANS.length], s: [0.95, 1.05, 1.15, 1.0, 1.2][(k * 7) % 5], seed: k + 1 });
        k++;
      }
  return out;
})();
const crowd = (t: number, mode: "chant" | "still" | "gasp" | "laugh" | "quiet", hits: number[] = [], skip: (f: Fan) => boolean = () => false): A[] =>
  CROWD.filter((f) => !skip(f)).map((f, i) => {
    const [x, y, z] = seat(f.side, f.r, f.z);
    const yaw = f.side < 0 ? Math.PI / 2 - 0.12 : -Math.PI / 2 + 0.12;
    const off = (i % 3) * 0.04;
    const o: Partial<Pose> =
      mode === "chant" ? chant(t - off, hits) :
      mode === "gasp" ? { armL: 2.2, armR: 2.2, outL: -0.15, outR: -0.15 } :
      mode === "laugh" ? { armL: 0.55 + 0.1 * Math.sin(t * 14 + i), armR: 0.55 + 0.1 * Math.sin(t * 14 + i), outL: -0.2, outR: -0.2, headPitch: -0.2 + 0.12 * Math.sin(t * 15 + i), bob: 0.02 * Math.sin(t * 16 + i) } :
      {};
    const emo: Emotion = mode === "chant" || mode === "laugh" ? "joy" : mode === "gasp" ? "shock" : mode === "quiet" ? "curious" : "happy";
    return P(`fan${i}`, f.look, f.s, x, z, yaw, t, emo, { ...o, lift: y, seed: f.seed, still: mode === "gasp" });
  });

// ------------------------------------------------------------------ framing helpers
const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const around = (c: V3, r: number, ry = r): V3[] => box([c[0] - r, c[1] - ry, c[2] - r], [c[0] + r, c[1] + ry, c[2] + r]);
const headOf = (a: A): V3[] => around(facePoint(a.pose, a.s), 0.2 * a.s, 0.22 * a.s);
const bodyOf = (a: A): V3[] => { const p = a.pose; return [...headOf(a), ...box([p.x - 0.3 * a.s, p.y - L * a.s, p.z - 0.25], [p.x + 0.3 * a.s, p.y, p.z + 0.25])]; };
const upperOf = (a: A): V3[] => { const p = a.pose; return [...headOf(a), ...around([p.x, p.y + 0.2 * a.s, p.z], 0.28 * a.s)]; };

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
  /** cats in the shot (drawn with kitty.tsx) */
  cats?: { c: CatPose; face: CatFace }[];
  /** the house: door open (0..1), porch light (0..1) */
  door?: number; porch?: number;
};
export const subjOf = (s: Stage) => s.subj ?? (s.people.some((a) => a.key === "me") ? ["me"] : s.people.length ? [s.people[0].key] : []);
type Lens = { pos: V3; look: V3; fov: number; face?: number; push?: number } | { fit: [number, number, number]; pts: V3[]; o?: FitOpts };
type Shot = { stage: (c: Ctx) => Stage; lens: (c: Ctx, s: Stage) => Lens; dof?: number };
const who = (s: Stage, k: string) => s.people.find((a) => a.key === k)!;

const PI = Math.PI;
const S_ME = SIZE.me;
/** the golden dog of the cat videos (a blue bandana) */
const GOLDEN: DogLook = { coat: "#e8c08a", ears: "#a8703a", muzzle: "#f4dcb8", band: "#3a8aff" };
// the bedroom: the poster wall right of the bed
const POSTER: V3 = [22.45, 1.45, BED.o[2] - 3.99];
/** world point of a local offset (lx, lz) from (x, z) turned by yaw (three.js y rotation) */
const loc = (x: number, z: number, yaw: number, lx: number, lz: number): [number, number] => [x + lx * Math.cos(yaw) + lz * Math.sin(yaw), z - lx * Math.sin(yaw) + lz * Math.cos(yaw)];
/** the yaw that faces from a to b */
const faceTo = (ax: number, az: number, bx: number, bz: number) => Math.atan2(bx - ax, bz - az);
const catHead = (c: CatPose): V3 => {
  const gy = c.gy ?? 0, k = 0.36;
  return [c.x + Math.sin(c.yaw) * k, gy + 0.42 + 0.1 * (c.sit ?? 0), c.z + Math.cos(c.yaw) * k];
};
const catBox = (c: CatPose): V3[] => around(catHead(c), 0.2, 0.18);
const WAVE = (t: number, side: "L" | "R" = "R"): Partial<Pose> => (side === "R" ? { armR: 2.85, outR: 0.3 + 0.28 * Math.sin(t * 13) } : { armL: 2.85, outL: 0.3 + 0.28 * Math.sin(t * 13) });
const HUG: Partial<Pose> = { armL: 1.35, armR: 1.35, outL: 0.85, outR: 0.85 };
const juice = (squash = 0, s = 1): Held => ({ side: "R", node: <JuiceBox p={[0, 0.02, 0.03]} s={1.25 * s} squash={squash} /> });
const card = (kind: "invite" | "notyou", s = 1): Held => ({ side: "R", node: <InviteCard p={[0, 0.12, 0.05]} kind={kind} s={s} /> });
const IN_PARK = (x: number) => x; // (the day town is the park set)
void IN_PARK;

// the park bench (PARK.bench, turned 0.5): seat top 0.475
const BEN = { x: PARK.bench[0], z: PARK.bench[2], yaw: 0.5, top: 0.475 };
const onBench = (lx: number): [number, number] => loc(BEN.x, BEN.z, BEN.yaw, lx, 0.02);
const lbBench = (t: number, emo: Emotion, o: O = {}): A => {
  const [x, z] = onBench(-0.35);
  return P("lb", LEBRON, S_LB, x, z, BEN.yaw, t, emo, { y: sitY(BEN.top, S_LB), ...SITLEGS, ...o });
};
const catOnBench = (o: Partial<CatPose> = {}): CatPose => {
  const [x, z] = onBench(0.55);
  return { x, z, yaw: BEN.yaw - 0.5, gy: BEN.top, sit: 1, tailUp: 0.3, ...o };
};

// the house on the night street
const DOOR_Z = LBH.z;
const LB_DOOR = (t: number, emo: Emotion, o: O = {}): A => P("lb", LEBRON, S_LB, LBH.x, DOOR_Z + 0.22, 0, t, emo, { lift: DECK, ...o });
const ME_PORCH: [number, number] = [LBH.x + 0.05, DOOR_Z + 1.25];
const meP = (t: number, emo: Emotion, o: O = {}): A => P("me", ME, S_ME, ME_PORCH[0], ME_PORCH[1], PI, t, emo, { lift: DECK, ...o });
const catSill = (o: Partial<CatPose> = {}): CatPose => ({ x: SILL[0], z: SILL[2], yaw: 0, gy: SILL[1], sit: 1, tailUp: 0.2, ...o });
// the porch step where the narrator sits at the end (facing the street)
const STEP: [number, number] = [LBH.x + 0.3, DOOR_Z + 0.75];
const meSit = (t: number, emo: Emotion, o: O = {}): A => P("me", ME, S_ME, STEP[0], STEP[1], 0, t, emo, { y: sitY(DECK, S_ME) + 0.0, ...SITLEGS, legL: PI / 2 - 0.9, legR: PI / 2 - 0.9, ...o, noShadow: true });

// the flashback: little LeBron and little me on the park at recess
const LL: [number, number] = [-0.2, 1.3];
const lilBron = (t: number, emo: Emotion, o: O = {}): A => P("llb", LIL_BRON, S_LIL_LB, LL[0], LL[1], 0.35, t, emo, o);

const SPECS: Record<string, Shot> = {
  // ---------------------------------------------------------------- everyone is friends with LeBron
  S01: {
    stage: (c) => {
      const hi = (k: number) => 0.5 + 0.5 * Math.sin(c.t * 7 + k);
      return {
        place: "court",
        people: [
          P("lb", LEBRON, S_LB, -0.2, -0.6, 0.15, c.t, "joy", { armL: 2.6 + 0.3 * hi(0), armR: 2.6 + 0.3 * hi(1), outL: 0.55, outR: 0.55 }),
          P("jax", JAX, SIZE.jax, -1.05, 0.1, 0.9, c.t, "joy", { armR: 2.5 + 0.4 * hi(1), outR: -0.2 }),
          P("mo", MO, SIZE.mo, 0.75, 0.05, -0.8, c.t, "joy", { armL: 2.5 + 0.4 * hi(0), outL: -0.2 }),
          P("theo", THEO, SIZE.kid, -0.45, 0.75, 0.3, c.t, "joy", { armR: 2.7, outR: 0.2 + 0.2 * hi(2) }),
          P("me", ME, S_ME, 1.75, 1.15, -0.35, c.t, "sad", { armR: 2.6, outR: 0.15 }),
          ...crowd(c.t, "chant", [0.3, 0.7, 1.1]),
        ],
        soft: ["jax|lb", "mo|lb"], subj: ["lb", "me"],
      };
    },
    lens: (c, s) => ({ fit: [4, 8, 50], pts: [...headOf(who(s, "lb")), ...headOf(who(s, "me")), ...headOf(who(s, "jax"))], o: { pad: 0.84, face: 0.5, push: 0.08, follow: false } }),
  },
  S02: {
    stage: (c) => {
      const sq = 0.12 * Math.sin(Math.min(PI, c.tau * 4));
      return {
        place: "court", soft: ["lb|jax", "lb|mo", "lb|theo", "jax|theo", "mo|theo"], subj: ["lb"],
        people: [
          P("lb", LEBRON, S_LB, 0, -0.3, 0, c.t, "joy", { ...HUG, outL: 0.7 - sq, outR: 0.7 - sq, headPitch: 0.2 }),
          P("jax", JAX, SIZE.jax, -0.62, 0.12, 0.7, c.t, "joy", { armR: 1.4, outR: -0.4, headYaw: -0.3 }),
          P("mo", MO, SIZE.mo, 0.62, 0.12, -0.7, c.t, "joy", { armL: 1.4, outL: -0.4, headYaw: 0.3 }),
          P("theo", THEO, SIZE.kid, 0.05, 0.42, 0.0, c.t, "love", { armL: 0.6, armR: 0.6 }),
          ...crowd(c.t, "chant", [1.5, 1.9]),
        ],
      };
    },
    lens: (c, s) => ({ fit: [-6, 6, 40], pts: [...headOf(who(s, "lb")), ...headOf(who(s, "jax")), ...headOf(who(s, "mo"))], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S03: {
    stage: (c) => {
      const droop = ss(0.35, 1.2, c.tau);
      return {
        place: "court", marks: [{ who: "me", kind: "sweat", at: 0.3, dur: 1.0 }],
        people: [
          P("me", ME, S_ME, 1.75, 1.15, -0.2, c.t, "sad", { armR: lerp(2.7, 1.7, droop), outR: lerp(0.15, 0.35, droop), headPitch: 0.15 * droop }),
          P("lb", LEBRON, S_LB, -0.4, -1.4, 0.3, c.t, "joy", { armL: 2.7, armR: 2.7, outL: 0.5, outR: 0.5 }),
          P("jax", JAX, SIZE.jax, -2.1, -0.6, 0.9, c.t, "joy", { armR: 2.8 }),
          ...crowd(c.t, "chant", [2.6, 3.0, 3.4]),
        ],
      };
    },
    lens: (c, s) => ({ fit: [-14, 4, 34], pts: [...headOf(who(s, "me")), heldWorld(who(s, "me").pose, "R", S_ME, [0, 0, 0])], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
    dof: 2.2,
  },
  S04: {
    stage: (c) => {
      const bump = ss(0.15, 0.35, c.tau);
      return {
        place: "parkDay", soft: ["lb|mail"], subj: ["lb", "mail"],
        people: [
          P("mail", MAILMAN, SIZE.adult, -0.62, 1.3, PI / 2 - 0.45, c.t, "joy", { armR: lerp(0.4, 1.5, bump), outR: 0.0 }),
          P("lb", LEBRON, S_LB, 0.62, 1.25, -PI / 2 + 0.45, c.t, "joy", { armR: lerp(0.4, 1.45, bump), outR: 0.0 }),
        ],
        props: <Sparks c={[0, 1.15, 1.45]} u={(c.tau - 0.33) / 0.4} r={0.2} n={5} s={0.6} />,
      };
    },
    lens: (c, s) => ({ fit: [2, 6, 40], pts: [...headOf(who(s, "lb")), ...headOf(who(s, "mail"))], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S05: {
    stage: (c) => {
      const give = ss(0.0, 0.3, c.tau);
      return {
        place: "parkDay", subj: ["lb", "mayor"],
        people: [
          P("mayor", MAYOR, SIZE.adult, -0.6, 1.3, PI / 2 - 0.45, c.t, "joy", { armR: lerp(0.6, 1.25, give), outR: 0.05, held: { side: "R", node: <GoldKey p={[0, 0.02, 0]} s={0.9} /> } }),
          P("lb", LEBRON, S_LB, 0.62, 1.25, -PI / 2 + 0.45, c.t, "shock", { armL: 2.6, armR: 2.6, outL: 0.6, outR: 0.6 }),
        ],
        props: <Sparks c={[-0.05, 1.45, 1.4]} u={(c.tau - 0.15) / 0.5} r={0.35} n={6} />,
      };
    },
    lens: (c, s) => ({ fit: [-4, 6, 40], pts: [...headOf(who(s, "lb")), ...headOf(who(s, "mayor"))], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S06: {
    stage: (c) => {
      const reach = ss(0.0, 0.3, c.tau);
      const wig = 0.08 * Math.sin(c.t * 22) * reach;
      return {
        place: "parkDay", soft: ["gr|lb"], subj: ["lb", "gr"],
        people: [
          P("gr", GRANDMA, 0.95, 0.05, 1.45, PI / 2 - 0.5, c.t, "love", { armR: lerp(0.4, 2.35, reach) + wig, outR: -0.15, headPitch: -0.3 }),
          P("lb", LEBRON, S_LB, 0.82, 1.3, -PI / 2 + 0.5, c.t, "joy", { pitch: 0.35 * reach, headPitch: 0.15, armL: 0.5, armR: 0.5, outL: 0.3, outR: 0.3 }),
        ],
        props: <Heart p={[0.5, 1.75, 1.5]} u={(c.tau - 0.25) / 0.6} s={1.2} />,
      };
    },
    lens: (c, s) => ({ fit: [-2, 4, 40], pts: [...headOf(who(s, "lb")), ...headOf(who(s, "gr"))], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  // ---------------------------------------------------------------- even the cat
  S07: {
    stage: (c) => {
      const cat = catOnBench({ headRoll: 0.25 * Math.sin(c.t * 3), tailSwish: Math.sin(c.t * 4), headYaw: -0.5 });
      return {
        place: "parkDay", subj: ["lb"],
        people: [lbBench(c.t, "joy", { armL: 0.25, outL: 0.05, armR: 0.9, outR: -0.2, headYaw: 0.5, headPitch: 0.25 })],
        cats: [{ c: cat, face: "content" }],
        props: <><Heart p={[catHead(cat)[0], catHead(cat)[1] + 0.2, catHead(cat)[2]]} u={(c.tau - 0.1) / 0.7} s={1.0} /></>,
      };
    },
    lens: (c, s) => ({ fit: [14, 16, 40], pts: [...headOf(who(s, "lb")), ...catBox(catOnBench())], o: { pad: 0.74, face: 0.5, push: 0.08, follow: false } }),
  },
  S08: {
    stage: (c) => {
      const back = ss(0.55, 0.9, c.tau);
      const [kx, kz] = loc(BEN.x, BEN.z, BEN.yaw, 0.95 + 0.35 * back, 0.75 + 0.35 * back);
      return {
        place: "parkDay", marks: [{ who: "kid", kind: "!", at: 0.5, dur: 0.7 }], subj: [],
        people: [
          P("kid", FANS[4], 0.95, kx, kz, BEN.yaw + PI + 0.6, c.t, back > 0.1 ? "shock" : "happy", { armR: lerp(1.5, 2.6, back), outR: lerp(0, 0.5, back), armL: lerp(0.3, 2.5, back), outL: lerp(0, 0.5, back), pitch: lerp(0.3, -0.15, back) }),
          lbBench(c.t, "happy", { headYaw: 0.4 }),
        ],
        cats: [{ c: catOnBench({ headYaw: 0.5 * ss(0.2, 0.45, c.tau), earL: 0.9 * ss(0.3, 0.45, c.tau), earR: 0.9 * ss(0.3, 0.45, c.tau), tailSwish: 2 * Math.sin(c.t * 9) }), face: c.tau < 0.3 ? "bored" : "annoyed" }],
      };
    },
    lens: (c, s) => ({ fit: [44, 6, 34], pts: [...headOf(who(s, "kid")), ...catBox(catOnBench())], o: { pad: 0.78, face: 0.5, push: 0.08, follow: false } }),
  },
  S09: {
    stage: (c) => {
      const turn = ss(0.15, 0.4, c.tau), go = Math.max(0, c.tau - 0.35);
      const cat: CatPose = { x: 0.3, z: -0.6 + 0.55 * go, yaw: lerp(PI, 0.1, turn), walk: c.t * 9, stride: go > 0 ? 0.9 : 0, tailUp: 1, headYaw: 0 };
      return {
        place: "homeDay", subj: ["mom"],
        people: [P("mom", MOTHER, SIZE.adult, 0.25, -1.7, 0.05, c.t, turn > 0.5 ? "sad" : "love", { pitch: 0.42, armL: 1.3, armR: 1.3, outL: 0.65, outR: 0.65, headPitch: 0.3 })],
        cats: [{ c: cat, face: turn > 0.5 ? "smug" : "bored" }],
      };
    },
    lens: (c, s) => ({ fit: [8, 12, 44], pts: [...headOf(who(s, "mom")), ...catBox({ x: 0.3, z: -0.6, yaw: 0 }), ...catBox({ x: 0.3, z: -0.0, yaw: 0 })], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  // ---------------------------------------------------------------- the dog likes everybody
  S10: {
    stage: (c) => {
      const wig = Math.sin(c.t * 16);
      return {
        place: "parkDay", subj: ["lb"],
        people: [P("lb", LEBRON, S_LB, 0.35, 0.8, -0.35, c.t, "joy", { headPitch: 0.45, armL: 0.5, armR: 0.8, outR: 0.4 })],
        props: (
          <group position={[-0.35, 0, 1.55]} rotation={[0, 0.9, 0]}>
            <group position={[0, 0.16, 0]} rotation={[0, 0, PI + 0.15 * wig]}>
              <Dog p={[0, -0.3, 0]} t={c.t} look={GOLDEN} wag={2.5} />
            </group>
          </group>
        ),
      };
    },
    lens: (c, s) => ({ fit: [10, 14, 42], pts: [...headOf(who(s, "lb")), [-0.35, 0.1, 1.55], [-0.35, 0.6, 1.55], [-0.8, 0.1, 1.55], [0.1, 0.1, 1.55]], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S11: {
    stage: (c) => {
      const hop = Math.abs(Math.sin(c.t * 9)) * 0.12;
      const a = 2.2 * c.tau;
      return {
        place: "parkDay", subj: [], people: [],
        props: (
          <>
            <LampPost p={[0.2, 0, 0.6]} on={0} />
            <Dog p={[0.2 + 0.9 * Math.sin(a), hop, 0.6 + 0.9 * Math.cos(a)]} yaw={a + PI} t={c.t} look={GOLDEN} wag={3} />
            <Heart p={[0.2 + 0.9 * Math.sin(a), 0.9, 0.6 + 0.9 * Math.cos(a)]} u={((c.tau * 2) % 1)} s={1.0} />
          </>
        ),
      };
    },
    lens: () => ({ pos: [1.4, 1.2, 4.4], look: [0.2, 0.75, 0.6], fov: 46, face: 0.5, push: 0.06 }),
  },
  S12: {
    stage: (c) => {
      const jump = 0.25 * Math.abs(Math.sin(c.t * 8));
      return {
        place: "parkDay", marks: [{ who: "me", kind: "sweat", at: 0.25, dur: 0.7 }],
        people: [P("me", ME, S_ME, 0, 1.3, 0.15, c.t, "sad", { armL: 0.25, armR: 0.25 })],
        props: <Dog p={[0.52, jump, 1.65]} yaw={faceTo(0.52, 1.65, 0, 1.3)} t={c.t} look={GOLDEN} wag={3} />,
      };
    },
    lens: (c, s) => ({ fit: [16, 6, 38], pts: [...headOf(who(s, "me")), [0.52, 0.1, 1.65], [0.52, 0.7, 1.65]], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S13: {
    stage: (c) => ({
      place: "parkDay", marks: [{ who: "me", kind: "?", at: 0.35, dur: 0.9 }],
      people: [P("me", ME, S_ME, 0.1, 1.3, 0.2, c.t, "sad", { headYaw: -0.2 })],
      props: <Leaf p={[1.4 - 2.4 * (c.tau / c.d), 0.25 + 0.12 * Math.sin(c.t * 7), 1.6]} a={c.t * 6} />,
    }),
    lens: (c, s) => ({ fit: [10, 3, 40], pts: bodyOf(who(s, "me")), o: { pad: 0.78, face: 0.5, push: 0.07, follow: false } }),
  },
  // ---------------------------------------------------------------- I waved, I baked
  S14: {
    stage: (c) => ({
      place: "parkDay", subj: ["me", "lb"],
      people: [
        P("lb", LEBRON, S_LB, -1.5, 0.4, PI / 2 - 0.25, c.t, "joy", WAVE(c.t)),
        P("me", ME, S_ME, 0.45, 1.5, -PI / 2 + 0.55, c.t, "joy", WAVE(c.t + 1)),
        P("mail", MAILMAN, SIZE.adult, 1.6, 0.8, -PI / 2 + 0.35, c.t, "joy", WAVE(c.t + 2, "L")),
      ],
    }),
    lens: (c, s) => ({ fit: [4, 6, 46], pts: [...headOf(who(s, "lb")), ...headOf(who(s, "me")), ...headOf(who(s, "mail"))], o: { pad: 0.84, face: 0.5, push: 0.06, follow: false } }),
  },
  S15: {
    stage: (c) => {
      const drop = ss(0.2, 0.6, c.tau);
      return {
        place: "parkDay", marks: [{ who: "me", kind: "?", at: 0.35, dur: 0.75 }], subj: ["me", "mail"],
        people: [
          P("me", ME, S_ME, 0.45, 1.5, -PI / 2 + 0.55, c.t, "sad", { armR: lerp(2.85, 0.4, drop), outR: 0.2, headYaw: lerp(0, -0.3, ss(0.35, 0.7, c.tau)) }),
          P("mail", MAILMAN, SIZE.adult, 1.6, 0.8, -PI / 2 + 0.35, c.t, "joy", WAVE(c.t + 2, "L")),
        ],
      };
    },
    lens: (c, s) => ({ fit: [-18, 6, 38], pts: [...headOf(who(s, "me")), ...headOf(who(s, "mail"))], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S16: {
    stage: (c) => {
      const up = ss(0, 0.3, c.tau);
      return {
        place: "parkDay", subj: ["me", "lb"],
        people: [
          P("me", ME, S_ME, 0.35, 1.45, -PI / 2 + 0.55, c.t, "joy", { armR: lerp(0.4, 1.45, up), armL: lerp(0.4, 1.45, up), outR: -0.12, outL: -0.12, held: { side: "R", node: <Cake p={[0.12, 0.0, 0.05]} s={0.85} /> } }),
          P("lb", LEBRON, S_LB, -0.75, 1.05, PI / 2 - 0.5, c.t, "curious", { headPitch: 0.3 }),
        ],
        props: <Sparks c={[0.0, 0.95, 1.4]} u={(c.tau - 0.3) / 0.6} r={0.25} n={5} s={0.6} />,
      };
    },
    lens: (c, s) => ({ fit: [4, 6, 40], pts: [...headOf(who(s, "me")), ...headOf(who(s, "lb"))], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S17: {
    stage: (c) => {
      const dig = 0.05 * Math.sin(c.t * 20);
      return {
        place: "parkDay", subj: ["lb"],
        people: [
          P("lb", LEBRON, S_LB, -0.55, 0.6, 0.4, c.t, "joy", { headPitch: 0.35, armL: 0.7, armR: 0.9, outR: 0.4 }),
          P("me", ME, S_ME, 0.95, 0.4, -0.5, c.t, "sad", { headPitch: 0.2 }),
        ],
        props: (
          <>
            <Cake p={[0.15, 0, 1.55]} eaten={ss(0.1, 0.8, c.tau)} />
            <Dog p={[-0.38, 0, 1.6 + dig]} yaw={PI / 2 + 0.1} t={c.t} look={GOLDEN} wag={3} />
          </>
        ),
      };
    },
    lens: (c, s) => ({ fit: [-8, 10, 42], pts: [...headOf(who(s, "lb")), [0.15, 0.05, 1.55], [-0.6, 0.5, 1.6], [-0.6, 0.05, 1.6]], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S18: {
    stage: (c) => ({
      place: "court", subj: ["me"],
      people: [
        P("me", ME, S_ME, 0.9, 1.4, -0.55, c.t, "joy", { armR: 1.55, outR: 0.1, headYaw: 0.15 }),
        P("lb", LEBRON, S_LB, -0.7, -0.5, 0.5, c.t, "happy", {}),
        ...crowd(c.t, "chant", [18.0, 18.4]),
      ],
      props: <Sparks c={[1.05, 1.0, 1.7]} u={(c.tau - 0.1) / 0.5} r={0.18} n={4} s={0.5} />,
    }),
    lens: (c, s) => ({ fit: [-12, 5, 40], pts: [...headOf(who(s, "me")), ...headOf(who(s, "lb"))], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S19: {
    stage: (c) => {
      const spread = ss(0.0, 0.35, c.tau);
      return {
        place: "court", subj: ["lb"],
        people: [
          P("lb", LEBRON, S_LB, -0.3, -0.4, 0.1, c.t, "joy", { armL: lerp(0.5, 1.6, spread), armR: lerp(0.5, 1.6, spread), outL: lerp(0.2, 1.3, spread), outR: lerp(0.2, 1.3, spread), headPitch: -0.15 }),
          P("me", ME, S_ME, 1.35, 1.25, -0.5, c.t, "joy", { armR: 1.55, outR: 0.1 }),
          ...crowd(c.t, "chant", [19.6, 19.9, 20.2]),
        ],
        props: <Sparks c={[-0.3, 2.3, -0.2]} u={(c.tau - 0.6) / 0.6} r={0.8} n={8} s={1.0} />,
      };
    },
    lens: (c, s) => ({ fit: [2, 8, 48], pts: [...bodyOf(who(s, "lb")), ...headOf(who(s, "me"))], o: { pad: 0.84, face: 0.5, push: 0.08, follow: false } }),
  },
  S20: {
    stage: (c) => ({
      place: "court", marks: [{ who: "me", kind: "sweat", at: 0.2, dur: 0.6 }],
      people: [P("me", ME, S_ME, 0.9, 1.4, -0.25, c.t, "sad", { armR: lerp(1.55, 0.6, ss(0.1, 0.8, c.tau)), outR: 0.1 }), ...crowd(c.t, "chant", [20.5, 20.9])],
    }),
    lens: (c, s) => ({ fit: [-8, 2, 30], pts: headOf(who(s, "me")), o: { pad: 0.88, face: 0.5, push: 0.1, follow: false } }),
    dof: 2.2,
  },
  S21: {
    stage: (c) => ({
      place: "court",
      people: [
        P("me", ME, S_ME, 0.2, 1.7, 0.0, c.t, "sad", { armR: 1.75, outR: -0.75, headPitch: 0.05 }),
        P("lb", LEBRON, S_LB, -0.6, -1.2, 0.2, c.t, "joy", { armL: 2.7, armR: 2.7, outL: 0.6, outR: 0.6 }),
        P("jax", JAX, SIZE.jax, 0.9, -1.0, -0.3, c.t, "joy", chant(c.t, [21.3, 21.7])),
        P("mo", MO, SIZE.mo, -2.3, -0.3, 0.5, c.t, "joy", chant(c.t, [21.4, 21.8])),
        ...crowd(c.t, "chant", [21.2, 21.6, 22.0]),
      ],
    }),
    lens: (c, s) => ({ fit: [0, 3, 46], pts: [...upperOf(who(s, "me")), ...headOf(who(s, "lb"))], o: { pad: 0.82, face: 0.42, push: 0.07, follow: false } }),
  },
  // ---------------------------------------------------------------- so I tried harder
  S22: {
    stage: (c) => {
      const clench = ss(0.05, 0.3, c.tau);
      return {
        place: "bed",
        people: [P("me", ME, S_ME, POSTER[0], POSTER[2] + 0.75, 0, c.t, "sly", { armL: lerp(0.3, 0.95, clench), armR: lerp(0.3, 0.95, clench), outL: 0.3, outR: 0.3, pitch: 0.06 * clench })],
        props: <Sparks c={[POSTER[0], 1.2, POSTER[2] + 0.9]} u={(c.tau - 0.35) / 0.5} r={0.4} n={6} s={0.8} />,
      };
    },
    lens: () => ({ pos: [POSTER[0] + 0.25, 1.05, POSTER[2] + 3.0], look: [POSTER[0], 1.15, POSTER[2] + 0.4], fov: 50, face: 0.5, push: 0.08 }),
  },
  S23: {
    stage: (c) => {
      const k = c.t * 18;
      return {
        place: "bed", speed: [0, c.d],
        people: [P("me", ME, S_ME, POSTER[0] - 0.3, POSTER[2] + 0.9, 0.25, c.t, "sly", { armR: 1.4 + 0.7 * Math.sin(k), armL: 1.4 + 0.7 * Math.sin(k + 1.7), outR: 0.3 * Math.cos(k), outL: 0.3 * Math.cos(k + 2), twist: 0.2 * Math.sin(k * 0.5), bob: 0.02 * Math.sin(k) })],
      };
    },
    lens: (c, s) => ({ fit: [14, 4, 40], pts: upperOf(who(s, "me")), o: { pad: 0.78, face: 0.5, push: 0.09, follow: false } }),
  },
  S24: {
    stage: (c) => {
      const jump = Math.sin(Math.min(PI, c.tau * 4.5));
      return {
        place: "court",
        people: [P("me", ME, S_ME, 0, 1.0, 0.1, c.t, "joy", { lift: 0.3 * jump, armR: 2.9, armL: 2.4, outL: 0.6, outR: 0.3, legL: 0.4 * jump, legR: -0.2 * jump })],
        props: <Sparks c={[0, 1.35, 1.0]} u={(c.tau - 0.05) / 0.55} r={0.55} n={8} s={1.0} />,
      };
    },
    lens: (c, s) => ({ fit: [4, 6, 44], pts: bodyOf({ ...who(s, "me"), pose: { ...who(s, "me").pose, y: who(s, "me").pose.y } }), o: { pad: 0.75, face: 0.5, push: 0.08, follow: false } }),
  },
  S25: {
    stage: (c) => {
      const k = c.t * 16;
      return {
        place: "court", subj: ["me"], marks: [{ who: "me", kind: "?", at: 0.6, dur: 0.4 }],
        people: [
          P("me", ME, S_ME, 0.9, 1.0, -0.9, c.t, "joy", { armR: 1.5 + 0.4 * Math.sin(k), outR: 0.2 * Math.cos(k), armL: 1.2 + 0.4 * Math.sin(k + 2), outL: 0.2 }),
          W("lb", LEBRON, S_LB, -0.6, -0.4, -PI / 2 - 0.3, c.t, SHOTS[24].t, 1.0, "happy"),
        ],
      };
    },
    lens: (c, s) => ({ fit: [-4, 8, 48], pts: [...headOf(who(s, "me")), ...headOf(P("lb", LEBRON, S_LB, -0.6, -0.4, 0, c.t)), ...headOf(P("lb", LEBRON, S_LB, -1.6, -0.75, 0, c.t))], o: { pad: 0.82, face: 0.5, push: 0.06, follow: false } }),
  },
  // ---------------------------------------------------------------- the cat walked away too
  S26: {
    stage: (c) => {
      const [mx, mz] = onBench(-0.25);
      const cat = catOnBench({ headYaw: -0.7, headPitch: 0.1 });
      return {
        place: "parkDay", subj: ["me"],
        people: [P("me", ME, S_ME, mx, mz, BEN.yaw, c.t, "curious", { y: sitY(BEN.top, S_ME), ...SITLEGS, headYaw: 0.75, armR: 1.1 + 0.2 * Math.sin(c.t * 8), outR: 0.2, armL: 0.9, outL: 0.3 })],
        cats: [{ c: cat, face: "bored" }],
      };
    },
    lens: (c, s) => ({ fit: [22, 8, 40], pts: [...headOf(who(s, "me")), ...catBox(catOnBench())], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S27: {
    stage: (c) => {
      const [mx, mz] = onBench(-0.25);
      const [cx, cz] = onBench(0.42);
      const go = ss(0.1, 0.35, c.tau), walk = Math.max(0, c.tau - 0.35);
      const cat: CatPose = c.tau < 0.35
        ? { ...catOnBench(), sit: 1 - go, tailUp: go, air: 0.1 * Math.sin(go * PI) }
        : { x: cx + 0.3 + 0.75 * walk, z: cz + 0.55 + 0.25 * walk, yaw: PI / 2 + 0.3, gy: 0, walk: c.t * 10, stride: 0.9, tailUp: 1 };
      return {
        place: "parkDay", subj: ["me"], marks: [{ who: "me", kind: "sweat", at: 0.4, dur: 0.6 }],
        people: [P("me", ME, S_ME, mx, mz, BEN.yaw, c.t, "sad", { y: sitY(BEN.top, S_ME), ...SITLEGS, headYaw: lerp(0.75, 0.3, ss(0.3, 0.7, c.tau)), armR: 1.3, outR: 0.2 })],
        cats: [{ c: cat, face: "smug" }],
      };
    },
    lens: (c, s) => ({ fit: [18, 8, 44], pts: [...headOf(who(s, "me")), ...catBox(catOnBench()), ...catBox({ x: onBench(0.42)[0] + 0.9, z: onBench(0.42)[1] + 0.85, yaw: 0 })], o: { pad: 0.82, face: 0.5, push: 0.07, follow: false } }),
  },
  // ---------------------------------------------------------------- the birthday
  S28: {
    stage: () => ({ place: "house", subj: [], people: [], door: 0, porch: 1 }),
    lens: () => ({ pos: [LBH.x + 0.9, 1.7, -1.2], look: [LBH.x, 2.0, LBH.z], fov: 54, face: 0.45, push: 0.06 }),
  },
  S29: {
    stage: (c) => {
      const k = (i: number): O => ({ armR: 2.6 + 0.25 * Math.sin(c.t * 10 + i), outR: 0.15, armL: 0.7 + 0.4 * Math.abs(Math.sin(c.t * 9 + i)), outL: -0.05, held: card("invite", 1.2) });
      const ppl: [string, Look, number, number, number][] = [["n0", FANS[0], 1.0, -4.6, 2.2], ["n1", GRANDMA, 0.95, -3.45, 2.6], ["n2", MO, SIZE.mo, -2.3, 2.1], ["n3", FANS[3], 1.05, -1.15, 2.5]];
      return {
        place: "house", subj: ["n1", "n2"], door: 0, porch: 1,
        people: ppl.map(([key, lk, s, x, z], i) => P(key, lk, s, x, z, 0.15 - 0.1 * i, c.t, "joy", { ...k(i), lift: 0.08 * Math.abs(Math.sin(c.t * 8 + i)) })),
      };
    },
    lens: (c, s) => ({ fit: [0, 6, 46], pts: s.people.flatMap((a) => headOf(a)), o: { pad: 0.8, face: 0.5, push: 0.07, follow: false } }),
  },
  S30: {
    stage: (c) => {
      const up = ss(0, 0.2, c.tau);
      return {
        place: "house", door: 0, porch: 1,
        people: [P("me", ME, S_ME, 1.6, -1.8, 0.1, c.t, c.tau < 0.5 ? "curious" : "shock", { armR: lerp(0.5, 1.15, up), outR: -0.1, held: card("notyou", 1.4), headPitch: 0.25 })],
      };
    },
    lens: (c, s) => ({ fit: [-8, 0, 30], pts: [...headOf(who(s, "me")), ...around(heldWorld(who(s, "me").pose, "R", S_ME, [0, 0.12, 0.05]), 0.3, 0.2)], o: { pad: 0.82, face: 0.5, push: 0.1, follow: false } }),
    dof: 2.2,
  },
  // ---------------------------------------------------------------- the door
  S31: {
    stage: (c) => {
      const walk = Math.min(1, c.tau / 0.9);
      const z = lerp(DOOR_Z + 2.2, ME_PORCH[1] - 0.2, walk);
      const knocks = [1.15, 1.32, 1.49];
      const kn = pump(c.tau, knocks);
      const a = c.tau < 0.9 ? W("me", ME, S_ME, ME_PORCH[0], DOOR_Z + 2.2, PI, c.t, SHOTS[30].t, 1.3, "sly") : P("me", ME, S_ME, ME_PORCH[0], ME_PORCH[1] - 0.2, PI, c.t, "sly", { armR: 1.55 + 0.25 * kn, outR: 0.05 });
      if (c.tau < 0.9) a.pose = { ...a.pose, z, y: a.pose.y + DECK * ss(0.0, 0.2, walk) };
      else a.pose = { ...a.pose, y: a.pose.y + DECK };
      return { place: "house", subj: [], people: [a], door: 0, porch: 1 };
    },
    lens: () => ({ pos: [LBH.x + 2.4, 1.3, DOOR_Z + 2.9], look: [LBH.x, 1.15, DOOR_Z + 0.3], fov: 46, face: 0.5, push: 0.06 }),
  },
  S32: {
    stage: (c) => ({
      place: "house", subj: ["lb"], door: ss(0, 0.35, c.tau), porch: 1,
      people: [LB_DOOR(c.t, "curious", { headPitch: 0.35 }), meP(c.t, "shock", { headPitch: -0.4 })],
    }),
    lens: () => ({ pos: [LBH.x + 0.55, 0.55, DOOR_Z + 2.4], look: [LBH.x, 1.75, DOOR_Z - 0.3], fov: 54, face: 0.5, push: 0.06 }),
  },
  S33: {
    stage: (c) => ({
      place: "house", subj: ["lb"], door: 1, porch: 1,
      people: [LB_DOOR(c.t, "curious", { headPitch: 0.4, blink: false, still: true })],
      cats: [{ c: catSill({ headYaw: -0.25 }), face: "stare" }],
    }),
    lens: (c, s) => ({ fit: [16, -8, 38], pts: [...headOf(who(s, "lb")), ...catBox(catSill())], o: { pad: 0.82, face: 0.5, push: 0.1, follow: false } }),
  },
  // ---------------------------------------------------------------- the flashback
  S34: {
    stage: (c) => ({
      place: "flash", subj: ["llb"],
      people: [
        lilBron(c.t, "happy", { armR: 1.3, armL: 1.3, outR: -0.2, outL: -0.2, held: juice(0, 0.9) }),
        P("k1", FANS[2], 0.6, 1.4, -0.4, -0.5, c.t, "joy", { armL: 2.6, armR: 2.6 }),
        P("k2", FANS[5], 0.62, -1.7, -0.6, 0.5, c.t, "joy", chant(c.t, [37.8, 38.3])),
      ],
    }),
    lens: (c, s) => ({ fit: [6, 6, 40], pts: bodyOf(who(s, "llb")), o: { pad: 0.7, face: 0.5, push: 0.07, follow: false } }),
  },
  S35: {
    stage: (c) => {
      const lift = ss(0, 0.3, c.tau);
      const a = lilBron(c.t, "love", { armR: lerp(1.3, 2.1, lift), armL: lerp(1.3, 2.0, lift), outR: -0.2, outL: -0.25, held: juice(0, 0.9) });
      const h = heldWorld(a.pose, "R", S_LIL_LB, [0, 0.12, 0.03]);
      return { place: "flash", subj: ["llb"], people: [a], props: <Sparks c={h} u={(c.tau - 0.2) / 0.6} r={0.18} n={6} s={0.55} /> };
    },
    lens: (c, s) => ({ fit: [10, 2, 32], pts: [...headOf(who(s, "llb")), ...around(heldWorld(who(s, "llb").pose, "R", S_LIL_LB, [0, 0.12, 0]), 0.15)], o: { pad: 0.74, face: 0.5, push: 0.1, follow: false } }),
    dof: 2.2,
  },
  S36: {
    stage: (c) => {
      const grab = c.tau > 0.3;
      const run = ss(0, 0.3, c.tau);
      return {
        place: "flash", speed: [0.0, 0.4], subj: ["llb"], soft: ["lme|llb"], marks: [{ who: "llb", kind: "!", at: 0.32, dur: 0.5 }],
        people: [
          lilBron(c.t, grab ? "shock" : "love", { armR: grab ? 1.3 : 2.0, armL: grab ? 1.3 : 1.9, outR: grab ? 0.5 : -0.2, outL: grab ? 0.5 : -0.25, held: grab ? undefined : juice(0, 0.9) }),
          P("lme", LIL_ME, S_LIL_ME, lerp(1.4, LL[0] + 0.48, run), LL[1] + 0.28, -PI / 2 + 0.6, c.t, "sly", { armR: grab ? 2.3 : 1.6, outR: 0.1, held: grab ? juice(0, 1.0) : undefined }),
        ],
      };
    },
    lens: (c, s) => ({ fit: [2, 4, 34], pts: [...headOf(who(s, "llb")), ...headOf(P("lme", LIL_ME, S_LIL_ME, LL[0] + 0.48, LL[1] + 0.28, 0, c.t))], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S37: {
    stage: (c) => {
      const sq = ss(0.15, 0.85, c.tau);
      return {
        place: "flash", subj: ["lme"],
        people: [
          P("lme", LIL_ME, S_LIL_ME, LL[0] + 0.48, LL[1] + 0.28, -0.25, c.t, "joy", { armR: 2.55, outR: -0.35, headPitch: -0.25, held: juice(sq, 1.0), bob: 0.01 * Math.sin(c.t * 30) }),
          lilBron(c.t, "shock", { armR: 1.3, armL: 1.3, outR: 0.5, outL: 0.5 }),
        ],
      };
    },
    lens: (c, s) => ({ fit: [-14, 4, 34], pts: [...headOf(who(s, "lme")), ...headOf(who(s, "llb"))], o: { pad: 0.82, face: 0.5, push: 0.1, follow: false } }),
    dof: 2.2,
  },
  S38: {
    stage: (c) => {
      const pat = 0.12 * Math.max(0, Math.sin(c.tau * 16)) * ss(0.4, 0.6, c.tau);
      return {
        place: "flash", subj: ["llb", "lme"], soft: ["lme|llb"], marks: [{ who: "llb", kind: "sweat", at: 0.6, dur: 0.5 }],
        people: [
          lilBron(c.t, "sad", { headPitch: 0.15 }),
          P("lme", LIL_ME, S_LIL_ME, LL[0] + 0.45, LL[1] + 0.22, -0.55, c.t, "joy", { armL: 2.0 + pat, outL: -0.15, armR: 0.6, held: juice(1, 1.0) }),
        ],
      };
    },
    lens: (c, s) => ({ fit: [4, 4, 36], pts: [...headOf(who(s, "lme")), ...headOf(who(s, "llb"))], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  // ---------------------------------------------------------------- not forgiven
  S39: {
    stage: (c) => ({ place: "house", subj: ["lb"], door: 1, porch: 1, people: [LB_DOOR(c.t, "sad", { ...CROSSED, headPitch: 0.3 })], cats: [{ c: catSill(), face: "stare" }] }),
    lens: (c, s) => ({ fit: [-6, -10, 40], pts: upperOf(who(s, "lb")), o: { pad: 0.8, face: 0.5, push: 0.1, follow: false } }),
  },
  S40: {
    stage: (c) => ({ place: "house", door: 1, porch: 1, marks: [{ who: "me", kind: "sweat", at: 0.1, dur: 0.8 }], people: [P("me", ME, S_ME, ME_PORCH[0], ME_PORCH[1], PI - 0.35, c.t, "shock", { lift: DECK, headPitch: -0.45 })] }),
    lens: (c, s) => ({ fit: [160, 14, 32], pts: headOf(who(s, "me")), o: { pad: 0.88, face: 0.5, push: 0.1, follow: false } }),
    dof: 2.2,
  },
  S41: {
    stage: (c) => ({
      place: "house", door: 1, porch: 1, subj: ["lb"],
      people: [LB_DOOR(c.t, "sad", { ...CROSSED, headPitch: 0.35 }), meP(c.t, "shock", { headPitch: -0.4 })],
      cats: [{ c: catSill({ headYaw: -0.3 }), face: "stare" }],
    }),
    lens: () => ({ pos: [LBH.x + 2.3, 1.45, DOOR_Z + 3.3], look: [LBH.x + 0.2, 1.3, DOOR_Z], fov: 50, face: 0.5, push: 0.06 }),
  },
  // ---------------------------------------------------------------- the new juice box
  S42: {
    stage: (c) => {
      const a = W("me", ME, S_ME, -6.5, 1.2, PI / 2, c.t, SHOTS[41].t, 4.0, "sly", { armL: 0, armR: 0 });
      const k = Math.sin(c.t * 22);
      a.pose = { ...a.pose, legL: 0.9 * k, legR: -0.9 * k, armL: -0.9 * k, armR: 0.9 * k, pitch: 0.3 };
      return { place: "house", speed: [0, c.d], subj: [], people: [a], door: 1, porch: 1 };
    },
    lens: (c, s) => { const x = who(s, "me").pose.x; return { pos: [x + 0.9, 0.9, 1.2 + 3.2], look: [x - 0.1, 0.6, 1.2], fov: 44, face: 0.5, push: 0.0 }; },
  },
  S43: {
    stage: (c) => {
      const up = ss(0, 0.25, c.tau);
      const me = P("me", ME, S_ME, ME_PORCH[0] + 0.1, ME_PORCH[1], PI - 0.45, c.t, "joy", { lift: DECK, armR: lerp(0.6, 2.75, up), outR: 0.1, held: juice(0, 1.1), bob: 0.03 * Math.sin(c.t * 18) });
      return {
        place: "house", door: 1, porch: 1, subj: ["me"],
        people: [me],
        props: <Sparks c={heldWorld(me.pose, "R", S_ME, [0, 0.12, 0])} u={(c.tau - 0.35) / 0.6} r={0.22} n={6} s={0.6} />,
      };
    },
    lens: (c, s) => ({ fit: [168, 12, 40], pts: [...headOf(who(s, "me")), heldWorld(who(s, "me").pose, "R", S_ME, [0, 0.15, 0])], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S44: {
    stage: (c) => {
      const up = ss(0, 0.3, c.tau);
      return {
        place: "house", door: 1, porch: 1, subj: ["lb"],
        people: [LB_DOOR(c.t, "curious", { armR: lerp(0.5, 1.95, up), outR: -0.15, headPitch: 0.1, headYaw: -0.15, held: juice(0, 0.95) })],
        cats: [{ c: catSill({ headYaw: -0.4 }), face: "stare" }],
      };
    },
    lens: (c, s) => ({ fit: [14, -4, 36], pts: [...headOf(who(s, "lb")), heldWorld(who(s, "lb").pose, "R", S_LB, [0, 0.12, 0])], o: { pad: 0.8, face: 0.5, push: 0.1, follow: false } }),
  },
  S45: {
    stage: (c) => ({ place: "house", door: 1, porch: 1, subj: ["lb"], people: [LB_DOOR(c.t, "sad", { armR: 1.95, outR: -0.15, headPitch: 0.25, held: juice(0, 0.95), still: true })] }),
    lens: (c, s) => ({ fit: [0, -6, 28], pts: headOf(who(s, "lb")), o: { pad: 0.9, face: 0.5, push: 0.12, follow: false } }),
    dof: 2.2,
  },
  S46: {
    stage: (c) => {
      const shut = ss(0.05, 0.3, c.tau);
      return {
        place: "house", door: 1 - shut, porch: 1, subj: [],
        people: [meP(c.t, "shock", { headPitch: -0.3, armR: 1.4, outR: 0.1 }), ...(shut < 0.6 ? [LB_DOOR(c.t, "sad", { ...CROSSED, still: true })] : [])],
      };
    },
    lens: () => ({ pos: [LBH.x + 0.9, 1.25, DOOR_Z + 2.9], look: [LBH.x, 1.25, DOOR_Z], fov: 46, face: 0.5, push: 0.07 }),
  },
  S47: {
    stage: (c) => ({
      place: "house", door: 0, porch: c.t < 51.78 ? 1 : 0, marks: [{ who: "me", kind: "sweat", at: 0.5, dur: 0.6 }],
      people: [meSit(c.t, "sad", { armL: 0.45, armR: 0.7, outR: -0.2, held: juice(0, 1.0), headPitch: 0.2 })],
    }),
    lens: (c, s) => ({ fit: [6, 6, 40], pts: bodyOf(who(s, "me")), o: { pad: 0.78, face: 0.5, push: 0.08, follow: false } }),
  },
  S48: {
    stage: (c) => {
      const walk = ss(0, 0.8, c.tau), sit = ss(0.85, 1.1, c.tau);
      const cat: CatPose = { x: lerp(STEP[0] - 1.6, STEP[0] - 0.5, walk), z: STEP[1] + 0.05, yaw: lerp(PI / 2, 0.2, sit), gy: DECK, walk: c.t * 10, stride: walk < 1 ? 0.9 : 0, sit, tailUp: 1 - 0.5 * sit };
      return {
        place: "house", door: 0, porch: 0,
        people: [meSit(c.t, c.tau > 0.9 ? "curious" : "sad", { armL: 0.45, armR: 0.7, outR: -0.2, held: juice(0, 1.0), headYaw: 0.5 * ss(0.5, 0.9, c.tau) })],
        cats: [{ c: cat, face: "bored" }],
      };
    },
    lens: (c, s) => ({ fit: [10, 6, 42], pts: [...headOf(who(s, "me")), ...catBox({ x: STEP[0] - 0.5, z: STEP[1], yaw: 0, gy: DECK, sit: 1 }), ...catBox({ x: STEP[0] - 1.4, z: STEP[1], yaw: 0, gy: DECK })], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S49: {
    stage: (c) => {
      const look = ss(1.05, 1.3, c.tau);
      const box: V3 = [STEP[0] - 0.24, DECK, STEP[1] + 0.12];
      const cat: CatPose = { x: STEP[0] - 0.55, z: STEP[1] + 0.05, yaw: lerp(1.1, 0.05, look), gy: DECK, sit: 1, headPitch: lerp(0.55, 0, look), headYaw: lerp(0.3, 0, look), tailUp: 0.4, tailSwish: Math.sin(c.t * 2) };
      const face: CatFace = c.tau < 1.05 ? "content" : c.tau > 1.5 && c.tau < 1.62 ? "blink" : "stare";
      return {
        place: "house", door: 0, porch: 0, subj: ["me"],
        people: [meSit(c.t, "sad", { armL: 0.45, armR: 0.45, headYaw: 0.6, headPitch: 0.15 })],
        cats: [{ c: cat, face }],
        props: <JuiceBox p={box} r={[0, 0.6, 0]} s={1.2} squash={ss(0.2, 1.0, c.tau) * 0.8} />,
      };
    },
    lens: (c, s) => ({ fit: [4, 4, 36], pts: [...headOf(who(s, "me")), ...catBox({ x: STEP[0] - 0.55, z: STEP[1], yaw: 0, gy: DECK, sit: 1 })], o: { pad: 0.84, face: 0.5, push: 0.1, follow: false } }),
  },
};
export const SPEC_IDS = Object.keys(SPECS);

// ------------------------------------------------------------------ the composition
export const shotIndexAt = (n: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (n >= Math.round(SHOTS[k].t * FPS)) i = k;
  return i;
};
const ACCENTS = new Set(["lebron", "everybody", "back", "you", "juice", "forgiven", "warm"]);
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
    if ((c.kind === "thud" && c.gain >= -6) || (c.kind === "hit" && c.gain >= -4) || c.kind === "ding" && c.word === "Bron") flash = Math.max(flash, t >= c.t ? Math.max(0, 1 - (t - c.t) / 0.1) : 0);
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
  const cats = (stg.cats ?? []).map((k, j) => <Cat key={`cat${j}`} c={k.c} face={k.face} t={t} />);
  let set: React.ReactNode;
  if (stg.place === "court" || stg.place === "courtNight") set = <Court t={t} night={stg.place !== "court"} bannerGlow={stg.banner ?? 0} banner>{world}{cats}</Court>;
  else if (stg.place === "park" || stg.place === "parkDay" || stg.place === "flash") set = <><Park t={t} lampOn={stg.place === "park" ? 1 : 0} />{world}{cats}</>;
  else if (stg.place === "house") set = <NightStreet t={t} skip={[1]} porch={[1, 0, 0, 1]}><LeBronHouse t={t} open={stg.door ?? 0} porch={stg.porch ?? 1} />{world}{cats}</NightStreet>;
  else if (stg.place === "bed") set = <Bedroom t={t} day doorOpen={0.2}><KingPoster p={POSTER} />{world}{cats}</Bedroom>;
  else set = <Home t={t} phone={false}>{world}{cats}</Home>;
  const sky = stg.place !== "bed" && stg.place !== "homeDay" && stg.place !== "living";
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <AbsoluteFill style={stg.place === "flash" ? { filter: "sepia(0.55) saturate(1.15) brightness(1.06) contrast(0.95)" } : undefined}>
        <View mood={mood} cam={cam} t={t} blur={spec.dof ?? 1.2} sky={sky}>
          {set}
        </View>
      </AbsoluteFill>
      {stg.place === "flash" ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 50% 45%, rgba(255,236,200,0) 55%, rgba(255,236,200,0.85) 100%)" }} /> : null}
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
