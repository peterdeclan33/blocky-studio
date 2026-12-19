// "Baby Bron": everyone in town wants to be like LeBron, except me. 48 shots, hard cuts on the words (plan.gen.ts,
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
import { HAND, L, SHOULDER_Y, SPEC, U, ss } from "../blocky/motion";
import { autoBlink, alivePose } from "../library/acting";
import { base, facePoint, heldWorld, walk } from "../library/characters";
import { Fit } from "../library/fit";
import type { FitOpts } from "../library/fit";
import { Hallway, HALL, NightStreet, Park, PARK, STREET } from "../library/places";
import { CUES, DURATION, SHOTS, WORDS } from "../plan.gen";
import { parts } from "./body";
import { area, capRect, projector, rectOf } from "./screen";
import { DEF, FANS, GRANDPA, JAX, MATE, ME, ME23, ME_BAND, ME_BANDS, ME_JERSEY, MO, PRO, SIZE, THEO } from "./cast";
import { moodOf } from "./moods";
import type { Place } from "./moods";
import { Basketball, BBALL_R, Bx } from "./parts";
import { BED, Bedroom, Home, HOME } from "./home";
import { BigShoe, BobanPoster, Bucket, Court, COURT, HeightChart, KingPoster, OldTV, PizzaBox, Router, seat } from "./court";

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
const ball = (spin = 0): Held => ({ side: "R", node: <Basketball p={[0, 0.13, 0]} spin={spin} /> });
/** hip height so the hands, arms straight up, reach height h */
const HANG_TILT = 0.32;
const hangY = (h: number, s: number) => h - (SHOULDER_Y + HAND * Math.cos(HANG_TILT) + 0.03) * s - 0.05;
const HANG_DZ = 0.2; // the body hangs this far in front of the bar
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
const HUSS1 = [2.32, 2.74, 3.1], HUSS2 = [43.54, 43.82, 44.22], HUSS3 = [53.32, 53.7, 54.04];
const CROSSED: Partial<Pose> = { armL: 1.25, armR: 1.25, outL: -0.55, outR: -0.55 };
const FLEX: Partial<Pose> = { armL: 1.6, armR: 1.6, outL: 1.35, outR: 1.35 };
/** lying face down (pitch forward), feet kicked up */
const FLAT = (s: number): Partial<Pose> => ({ pitch: Math.PI / 2 - 0.05, y: 0.12 * s + 0.02, legL: -0.55, legR: -0.35, armL: 2.6, armR: 2.4, outL: 0.5, outR: 0.5, headPitch: -0.6 });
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
};
export const subjOf = (s: Stage) => s.subj ?? (s.people.some((a) => a.key === "me") ? ["me"] : s.people.length ? [s.people[0].key] : []);
type Lens = { pos: V3; look: V3; fov: number; face?: number; push?: number } | { fit: [number, number, number]; pts: V3[]; o?: FitOpts };
type Shot = { stage: (c: Ctx) => Stage; lens: (c: Ctx, s: Stage) => Lens; dof?: number };
const who = (s: Stage, k: string) => s.people.find((a) => a.key === k)!;

// marks
const FT: V3 = [0, 0, COURT.ft[2] + 0.35]; // the narrator's spot at the free-throw line (the bucket)
const BUCKET_H = 0.33;
const RIM = COURT.rim;
const S_ME = SIZE.me;
const PI = Math.PI;
// the airball: from the hands over the head to the floor a metre short of the rim, then a little bounce
const shotArc = (tau: number, t0: number, t1: number, from: V3): V3 | null => {
  if (tau < t0) return null;
  const to: V3 = [0.15, BBALL_R, RIM[2] + 1.05];
  const u = (tau - t0) / (t1 - t0);
  if (u <= 1) return [lerp(from[0], to[0], u), lerp(from[1], to[1], u) + 1.3 * Math.sin(u * PI), lerp(from[2], to[2], u)];
  const k = tau - t1; // bounce away toward the camera, rolling
  return [to[0] + 0.3 * k, BBALL_R + Math.max(0, 0.5 * Math.sin(Math.min(PI, k * 4.5)) * Math.exp(-k * 2)), to[2] + 0.9 * k];
};
const OnBucket = (t: number, tau: number, look: Look, release: number, tip: number, emo: (tau: number) => Emotion): { a: A; hand: V3; props: React.ReactNode; tipA: number } => {
  const wob = 0.07 * Math.sin(tau * 9) + 0.04 * Math.sin(tau * 5.3);
  const up = ss(0, 0.4, tau);
  const shoot = ss(release - 0.25, release, tau);
  const tipA = 0.9 * ss(tip, tip + 0.35, tau);
  const o: O = { lift: BUCKET_H - 0.02 * tipA, sway: wob + tipA * 0.6, armL: lerp(0.4, 2.7, up) + 0.4 * shoot, armR: lerp(0.4, 2.7, up) + 0.4 * shoot, outL: 0.12, outR: 0.12, headPitch: -0.3, x: FT[0] - 0.25 * tipA };
  const a = P("me", look, S_ME, FT[0], FT[2], PI, t, emo(tau), { ...o, held: tau < release ? { side: "R", node: <Basketball p={[0.12, 0.13, 0]} /> } : undefined });
  const hand = heldWorld(a.pose, "R", S_ME, [0, 0.13, 0]);
  return { a, hand, tipA, props: <Bucket p={[FT[0] + 0.15 * tipA, 0, FT[2]]} tip={-tipA} /> };
};
// the giant shoes on the narrator's feet
const shoesOn = (a: A, big = 1.0): React.ReactNode => {
  const p = a.pose;
  return (["L", "R"] as const).map((side) => {
    const sw = side === "L" ? p.legL : p.legR;
    const sx = (side === "L" ? 1 : -1) * SPEC.hipX * U * a.s;
    const lx = sx, lz = Math.sin(sw) * L * a.s, ly = -Math.cos(sw) * L * a.s;
    // through pitch (forward lean about x) and yaw
    const cy = Math.cos(p.pitch), sy = Math.sin(p.pitch);
    const y1 = ly * cy - lz * sy, z1 = ly * sy + lz * cy;
    const wx = p.x + lx * Math.cos(p.yaw) + z1 * Math.sin(p.yaw), wz = p.z - lx * Math.sin(p.yaw) + z1 * Math.cos(p.yaw);
    return <group key={side} scale={big}><BigShoe p={[wx / big, (p.y + y1 - 0.03) / big, wz / big]} yaw={p.yaw} pitch={p.pitch - sw} /></group>;
  });
};

// Grandpa's living room: the couch faces +z, the old TV faces it from z = 0.25
const TVP: V3 = [2.6, 0, 0.35];
const TV_SCREEN: V3 = [TVP[0] + 0.08, 0.76, TVP[2] - 0.3];
const SEAT = HOME.seat;
const ME_SEAT: [number, number] = [1.9, -2.92];
const GP_SEAT: [number, number] = [3.4, -2.95];
const grandpa = (t: number): A => P("gp", GRANDPA, SIZE.adult, GP_SEAT[0], GP_SEAT[1], -0.15, t, "happy", { y: sitY(SEAT, SIZE.adult), ...SITLEGS, pitch: -0.12, legL: PI / 2 - 0.12, legR: PI / 2 - 0.12, headPitch: 0.35, headYaw: -0.3, armL: 0.5, armR: 0.5, outL: 0.15, outR: 0.15, blink: true, seed: 9 });
const meCouch = (t: number, emo: Emotion, o: O = {}): A => P("me", ME, S_ME, ME_SEAT[0], ME_SEAT[1], 0.15, t, emo, { y: sitY(SEAT, S_ME), ...o, legL: PI / 2 + (o.pitch ?? 0), legR: PI / 2 + (o.pitch ?? 0) });
const tvGlow = (t: number) => `hsl(${205 + 25 * Math.sin(t * 3.1)}, 70%, ${52 + 6 * Math.sin(t * 7.7)}%)`;

// the bedroom: the poster wall right of the bed
const POSTER: V3 = [22.45, 1.45, BED.o[2] - 3.99];
const ME_BED: [number, number] = [21.7, -2.7];

const SPECS: Record<string, Shot> = {
  // ---------------------------------------------------------------- in this town
  S01: {
    stage: (c) => {
      const dunk = 0.6 + 0.35 * Math.sin(Math.min(PI, c.tau * 3.2));
      return {
        speed: [0, 0.55], place: "court",
        people: [
          P("me", ME, S_ME, 0.1, 1.3, 0, c.t, "sad", { ...CROSSED }),
          P("jax", JAX, SIZE.jax, 0.25, RIM[2] + 0.5, PI, c.t, "joy", { lift: dunk, armR: PI, armL: 2.2, outL: 0.3, legL: 0.4, legR: -0.2, held: ball(c.t * 4) }),
          P("mo", MO, SIZE.mo, -1.25, 0.2, 0.35, c.t, "joy", { ...FLEX }),
          P("theo", THEO, SIZE.kid, 1.35, 0.1, -0.4, c.t, "joy", { armR: 2.6, outR: 0.2, held: ball(0) }),
          ...crowd(c.t, "chant", [0.4, 0.8]),
        ],
      };
    },
    lens: () => ({ pos: [0.4, 2.0, 6.2], look: [0, 1.4, -1.5], fov: 50, face: 0.5, push: 0.08 }),
  },
  S02: {
    stage: (c) => {
      const j = (k: number) => 0.45 * Math.max(0, Math.sin((c.tau - k * 0.05) * 5));
      return {
        place: "court", banner: 0.3,
        subj: [], people: [-1.3, 0, 1.3].map((x, k) => P(`k${k}`, [JAX, MO, THEO][k], [SIZE.jax, SIZE.mo, SIZE.kid][k], x, -2.6, PI + x * 0.1, c.t, "joy", { lift: j(k), armR: PI - 0.1, armL: 0.3, legL: 0.35, legR: -0.25 })),
      };
    },
    lens: () => ({ pos: [0.2, 0.7, 1.6], look: [0, 3.0, -6.5], fov: 58, face: 0.4, push: 0.06 }),
  },
  S03: {
    stage: (c) => ({
      place: "court", subj: [],
      people: [
        ...[-1.8, -0.6, 0.6, 1.8].map((x, k) => P(`k${k}`, [JAX, MO, THEO, FANS[2]][k], [SIZE.jax, SIZE.mo, SIZE.kid, 1][k], x, -1.0 + (k % 2) * 0.5, 0.2 * (k - 1.5) * -0.3, c.t, "joy", chant(c.t - k * 0.03, HUSS1))),
        ...crowd(c.t, "chant", HUSS1),
      ],
    }),
    lens: () => ({ pos: [0.3, 2.4, 6.6], look: [0, 1.6, -1.2], fov: 54, face: 0.5, push: 0.1 }),
  },
  S04: {
    stage: (c) => {
      const frozen = c.tau > 4.96 - 3.88;
      const drop = Math.max(0, c.tau - 1.08);
      const by = Math.max(BBALL_R, 2.0 - 4.9 * drop * drop);
      return {
        marks: [{ who: "jax", kind: "!", at: 1.1 }, { who: "mo", kind: "!", at: 1.14 }, { who: "me", kind: "sweat", at: 1.2, dur: 0.5 }], place: "court",
        people: [
          P("me", ME, S_ME, 0, 0.8, 0, c.t, "sad", { ...CROSSED }),
          P("mo", MO, SIZE.mo, -0.9, -1.0, 0.3, c.t, frozen ? "shock" : "joy", frozen ? { armL: 1.9, armR: 1.9, outL: 0.5, outR: 0.5, still: true } : chant(c.t, [4.1, 4.5])),
          P("jax", JAX, SIZE.jax, 0.85, -1.3, -0.3, c.t, frozen ? "shock" : "joy", frozen ? { armL: 2.4, armR: 1.4, outL: 0.4, still: true } : { ...chant(c.t, [4.15, 4.55]), held: ball(0) }),
          ...crowd(c.t, frozen ? "gasp" : "chant", [4.1, 4.5]),
        ],
        props: frozen ? <Basketball p={[0.95, by, -1.1]} spin={drop * 6} /> : null,
      };
    },
    lens: (c, s) => ({ fit: [8, 6, 34], pts: [...headOf(who(s, "me")), ...headOf(who(s, "jax")), ...headOf(who(s, "mo"))], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
    dof: 2.0,
  },
  // ---------------------------------------------------------------- Boban
  S05: {
    stage: (c) => ({
      place: "bed",
      people: [P("me", ME, S_ME, ME_BED[0], ME_BED[1], -0.5, c.t, "love", { armL: 0.9, armR: 0.9, outL: -0.3, outR: -0.3, headYaw: 0.6, headPitch: -0.35 })],
      props: <Heart p={[ME_BED[0] - 0.05, 1.45, ME_BED[1] + 0.1]} u={c.tau / 0.85} s={1.3} />,
    }),
    lens: () => ({ pos: [20.9, 1.35, 0.4], look: [22.0, 1.25, -3.0], fov: 48, face: 0.5, push: 0.06 }),
  },
  S06: {
    stage: (c) => ({ place: "bed", subj: [], people: [P("me", ME, S_ME, ME_BED[0], ME_BED[1], -0.5, c.t, "love", { headYaw: 0.6, headPitch: -0.55 })] }),
    lens: (c) => ({ pos: [POSTER[0] - 0.2, 0.9, -0.6], look: [POSTER[0], lerp(0.45, 2.75, ss(0, 0.9, c.tau / c.d)), POSTER[2]], fov: 46, face: 0.5, push: 0.02 }),
  },
  S07: {
    stage: (c) => {
      const up = ss(0, 0.3, c.tau);
      const box = <group rotation={[PI / 2 - 0.15, 0, 0]} position={[0, 0.25, 0.05]}><PizzaBox /></group>;
      return {
        place: "bed",
        people: [P("me", ME, S_ME, ME_BED[0] - 0.3, ME_BED[1] + 0.4, 0, c.t, "curious", { armR: lerp(0.3, 2.3, up), outR: 0.15, armL: lerp(0.2, 2.0, up), outL: 0.1, headYaw: -0.3, held: { side: "R", node: box } })],
        props: <Sparks c={[ME_BED[0] - 0.55, 1.5, ME_BED[1] + 0.6]} u={(c.tau - 0.4) / 0.6} r={0.35} />,
      };
    },
    lens: (c, s) => ({ fit: [10, 6, 36], pts: [...upperOf(who(s, "me")), heldWorld(who(s, "me").pose, "R", S_ME, [0, 0.45, 0])], o: { pad: 0.85, face: 0.5, push: 0.07, follow: false } }),
  },
  // ---------------------------------------------------------------- shortest kid in school
  S08: {
    stage: (c) => ({
      marks: [{ who: "me", kind: "sweat", at: 0.15 }], place: "hall",
      people: [P("me", ME, S_ME, -1.25, -1.6, PI / 2 + 0.4, c.t, "sad", { headPitch: -0.5, headYaw: -0.3 })],
      props: <HeightChart p={[-HALL.w / 2 + 0.27, 0, -1.4]} yaw={PI / 2} marks={[1.6, 1.52, 1.47, 1.56, 1.16]} />,
    }),
    lens: () => ({ pos: [0.9, 1.25, -0.6], look: [-1.6, 1.2, -1.45], fov: 46, face: 0.5, push: 0.07 }),
  },
  S09: {
    stage: (c) => {
      const kids: [Look, number][] = [[JAX, SIZE.jax], [MO, SIZE.mo], [FANS[4], 1.02], [THEO, SIZE.kid], [ME, S_ME]];
      let x = -2.2;
      return {
        place: "court",
        people: kids.map(([lk, s], i) => {
          if (i) x += 0.55 * (s + kids[i - 1][1]) + 0.08;
          return P(i === 4 ? "me" : `k${i}`, lk, s, x, -0.6, 0, c.t, i === 4 ? "sad" : "happy", i === 4 ? { headPitch: -0.3, headYaw: -0.3 } : { headPitch: 0.3, headYaw: -0.45, outL: 0, outR: 0 });
        }),
        marks: [{ who: "me", kind: "sweat", at: 0.35, dur: 0.95 }],
      };
    },
    lens: () => ({ pos: [1.65, 1.05, 5.4], look: [1.6, 0.95, -0.6], fov: 44, face: 0.42, push: 0.04 }),
  },
  // ---------------------------------------------------------------- training
  S10: {
    stage: (c) => {
      const yaw = PI + 0.5;
      const a = W("me", ME, S_ME, 1.6, 1.4, yaw, c.t, SHOTS[9].t, 0.95, "sly", { armR: 0.35, outR: -0.1 });
      const bx = a.pose.x - Math.sin(yaw) * -0.45 + 0.18, bz = a.pose.z - Math.cos(yaw) * -0.45;
      return { place: "court", people: [a], props: <Bucket p={[bx, 0, bz]} tip={0.25} /> };
    },
    lens: () => ({ pos: [-0.2, 1.0, -2.2], look: [1.1, 0.75, 0.6], fov: 46, face: 0.45, push: 0.05 }),
  },
  S11: {
    stage: (c) => {
      const R = 1.45, A1 = 14.36 - 12.3;
      const b = OnBucket(c.t, c.tau, ME, R, A1 + 0.05, (tau) => (tau < R ? "curious" : tau < A1 ? "sly" : "shock"));
      const from = heldWorld({ ...b.a.pose, armR: 2.9 }, "R", S_ME, [0, 0.13, 0]);
      const bp = shotArc(c.tau, R, A1, from);
      return { marks: [{ who: "me", kind: "!", at: 2.1, dur: 0.5 }], place: "court", subj: [], people: [b.a], props: <>{b.props}{bp ? <Basketball p={bp} spin={c.tau * 9} /> : null}</> };
    },
    lens: () => ({ pos: [1.6, 1.3, 2.2], look: [0, 1.6, -3.0], fov: 56, face: 0.5, push: 0.05 }),
  },
  S12: {
    stage: (c) => {
      const a = W("me", ME, S_ME, -2.2, 0.6, PI / 2, c.t, SHOTS[11].t, 0.55, "sly", { armL: 0.5, armR: 0.5, outL: 0.5, outR: 0.5 });
      a.pose = { ...a.pose, legL: a.pose.legL * 0.6, legR: a.pose.legR * 0.6, y: a.pose.y + 0.1 };
      return { place: "court", people: [a], props: shoesOn(a, 1.0) };
    },
    lens: () => ({ pos: [0.9, 0.75, 2.6], look: [-1.8, 0.55, 0.6], fov: 50, face: 0.5, push: 0.05 }),
  },
  S13: {
    stage: (c) => {
      const b = 0.04 * Math.max(0, Math.sin(c.tau * 18)) * Math.exp(-c.tau * 6);
      const a = P("me", ME, S_ME, -0.6, 0.6, PI / 2, c.t, "shock", { ...FLAT(S_ME), still: true });
      a.pose = { ...a.pose, y: a.pose.y + b };
      return { place: "court", subj: [], people: [a], props: <>{shoesOn(a, 1.0)}<Sparks c={[-0.1, 0.35, 0.6]} u={c.tau / 0.5} r={0.3} n={5} col="#ffffff" /></> };
    },
    lens: () => ({ pos: [-0.9, 1.7, 2.7], look: [-0.45, 0.2, 0.55], fov: 48, face: 0.5, push: 0.04 }),
  },
  S14: {
    stage: (c) => {
      const sw = 0.18 * Math.sin(c.t * 2.2);
      return {
        place: "park", soft: ["me.arm|bar"],
        people: [P("me", ME, S_ME, 0, PARK.swing[2] + HANG_DZ, 0, c.t, "sad", { y: hangY(PARK.barY, S_ME), armL: PI + HANG_TILT, armR: PI + HANG_TILT, outL: 0.08, outR: 0.08, legL: sw, legR: -sw * 0.7, still: true, headPitch: -0.2 })],
      };
    },
    lens: () => ({ pos: [0.6, 0.6, 2.4], look: [0, 1.75, -1.6], fov: 58, face: 0.4, push: 0.05 }),
  },
  S15: {
    stage: (c) => {
      const shake = 0.02 * Math.sin(c.t * 40);
      return { marks: [{ who: "me", kind: "sweat", at: 0.1, dur: 1.1 }], place: "park", soft: ["me.arm|bar"], people: [P("me", ME, S_ME, 0, PARK.swing[2] + HANG_DZ, 0, c.t, "sad", { y: hangY(PARK.barY, S_ME) + shake, armL: PI + HANG_TILT, armR: PI + HANG_TILT, outL: 0.08, outR: 0.08, still: true, headPitch: -0.25, blink: c.tau > 0.6 && c.tau < 0.8 })] };
    },
    lens: (c, s) => ({ fit: [12, -8, 32], pts: [...headOf(who(s, "me")), [0, PARK.barY, PARK.swing[2]] as V3], o: { pad: 0.82, face: 0.42, push: 0.08, follow: false } }),
  },
  S16: {
    stage: (c) => {
      const step = ss(0.15, 0.5, c.tau);
      return {
        marks: [{ who: "me", kind: "?", at: 0.3 }], place: "bed",
        people: [P("me", ME, S_ME, lerp(23.05, 22.55, step), -3.75 + 0.3 * step, lerp(0, -0.6, step), c.t, "sad", { headYaw: 0.5 * step })],
        props: <><HeightChart p={[23.1, 0, -3.99]} marks={[0.92, 1.03, 1.12, 1.16, 1.16]} /><Sparks c={[23.1, 1.16, -3.9]} u={(c.tau - 0.1) / 0.5} r={0.18} n={4} s={0.5} /></>,
      };
    },
    lens: () => ({ pos: [22.3, 1.25, -1.7], look: [22.85, 1.05, -3.9], fov: 50, face: 0.5, push: 0.05 }),
  },
  // ---------------------------------------------------------------- Baby Boban
  S17: {
    stage: (c) => ({ place: "court", people: [P("jax", JAX, SIZE.jax, 0.3, -0.5, -0.25, c.t, "sly", { armR: 2.75, outR: 0.12, armL: 0.6, held: { side: "R", node: <group position={[0, 0.2, 0]} rotation={[0, c.t * 14, 0]}><Basketball p={[0, 0, 0]} /></group> } })] }),
    lens: (c, s) => ({ fit: [-12, 8, 36], pts: [...upperOf(who(s, "jax")), heldWorld(who(s, "jax").pose, "R", SIZE.jax, [0, 0.35, 0])], o: { pad: 0.85, face: 0.5, push: 0.07, follow: false } }),
  },
  S18: {
    stage: (c) => {
      const laugh = (k: number): O => ({ armR: 1.5, outR: 0.0, armL: 0.9 + 0.15 * Math.sin(c.t * 15 + k), outL: -0.4, bob: 0.025 * Math.sin(c.t * 16 + k), pitch: 0.08 * Math.sin(c.t * 15 + k) });
      return {
        marks: [{ who: "me", kind: "sweat", at: 0.3, dur: 1.2 }], place: "court",
        people: [
          P("me", ME, S_ME, 0, 1.2, 0, c.t, "sad", {}),
          P("jax", JAX, SIZE.jax, -1.0, -0.3, 0.35, c.t, "joy", laugh(0)),
          P("mo", MO, SIZE.mo, 1.05, -0.4, -0.4, c.t, "joy", laugh(1.3)),
          P("theo", THEO, SIZE.kid, 0.1, -1.35, 0.0, c.t, "joy", laugh(2.6)),
          P("f2", FANS[1], 1.0, -1.7, -1.0, 0.6, c.t, "joy", laugh(3.9)),
        ],
      };
    },
    lens: () => ({ pos: [0.1, 1.1, 4.0], look: [0, 1.0, -0.4], fov: 46, face: 0.5, push: 0.07 }),
  },
  // ---------------------------------------------------------------- the night the internet went down
  S19: {
    stage: (c) => ({
      place: "street", dark: ss(0.95, 1.05, c.tau) ? 1 : 0, people: [],
      props: <group position={[0.7, 0, 2.6]}><Bx s={[0.5, 1.1, 0.4]} p={[0, 0.55, 0]} c="#6a6e7a" /><Router p={[0, 1.1, 0]} down={c.tau > 1.0} t={c.t} /></group>,
    }),
    lens: () => ({ pos: [1.5, 1.45, 4.3], look: [-0.6, 1.2, -7], fov: 54, face: 0.4, push: 0.05 }),
  },
  S20: {
    stage: (c) => ({ place: "living", people: [grandpa(c.t)], props: <OldTV p={TVP} yaw={PI} screen={tvGlow(c.t)} t={c.t} /> }),
    lens: () => ({ pos: [5.4, 1.45, 2.3], look: [2.8, 0.85, -2.1], fov: 54, face: 0.45, push: 0.05 }),
  },
  S21: {
    stage: (c) => ({ place: "living", subj: [], people: [grandpa(c.t)], props: <OldTV p={TVP} yaw={PI} screen={c.tau < 0.25 ? "#e8f0ff" : tvGlow(c.t)} t={c.t} /> }),
    lens: () => ({ pos: [2.75, 1.0, -1.6], look: TV_SCREEN, fov: 46, face: 0.5, push: 0.18 }),
  },
  // the TV: a night game; the pro in red 23 seen from behind
  S22: {
    stage: (c) => ({
      place: "tv", crt: true, subj: [],
      people: [
        P("pro", PRO, 1.3, 0.2, 1.4 - 0.5 * c.tau, PI, c.t, "happy", { armR: 1.0 + 0.3 * Math.sin(c.t * 9), held: ball(c.t * 6), pitch: 0.12 }),
        P("d1", DEF, 1.2, -0.6, -0.8, 0.2, c.t, "curious", { armL: 1.6, armR: 1.6, outL: 0.6, outR: 0.6 }),
        P("d2", DEF, 1.25, 1.2, -1.7, -0.3, c.t, "curious", { armL: 1.4, outL: 0.5 }),
        ...crowd(c.t, "still"),
      ],
    }),
    lens: () => ({ pos: [0.6, 2.4, 5.4], look: [0.1, 1.3, -1.6], fov: 50, face: 0.5, push: 0.06 }),
  },
  S23: {
    stage: (c) => {
      const flop = ss(0, 0.3, c.tau);
      return {
        place: "living",
        people: [grandpa(c.t), meCouch(c.t, c.tau < 0.3 ? "curious" : "sly", { ...CROSSED, y: sitY(SEAT, S_ME) + 0.25 * (1 - flop), pitch: -0.2 * flop })],
        props: <OldTV p={TVP} yaw={PI} screen={tvGlow(c.t)} t={c.t} />,
      };
    },
    lens: (c, s) => ({ fit: [-8, 8, 40], pts: [...bodyOf(who(s, "me")), ...headOf(who(s, "gp"))], o: { pad: 0.8, face: 0.5, push: 0.06, follow: false } }),
  },
  S24: {
    stage: (c) => {
      const u = ss(0.1, 0.65, c.tau);
      const leap = Math.sin(Math.min(PI, Math.max(0, (c.tau - 0.25) * 3.6)));
      const pinned = c.tau > 0.6;
      const dB: V3 = pinned ? [0.2, RIM[1] + 0.55, COURT.board.z + 0.18] : [lerp(-0.3, 0.2, u), lerp(2.3, RIM[1] + 0.55, u), lerp(-3.4, COURT.board.z + 0.18, u)];
      return {
        speed: [0.1, 0.62], place: "tv", crt: true, subj: [],
        people: [
          P("pro", PRO, 1.3, lerp(2.2, 0.7, u), lerp(-1.4, -3.75, u), PI + 0.5, c.t, "happy", { lift: 0.75 * leap, armL: 2.9 * leap + 0.4, outL: 0.1, armR: 0.8, legL: 0.5 * leap, legR: -0.3 * leap }),
          P("d1", DEF, 1.2, -0.55, -3.3, PI - 0.1, c.t, "shock", { lift: 0.35 * leap, armR: 2.8, armL: 1.0 }),
          ...crowd(c.t, c.tau > 0.6 ? "chant" : "still", [29.9, 30.2]),
        ],
        soft: ["pro|d1"],
        props: <><Basketball p={dB} spin={c.tau * 7} />{pinned ? <Sparks c={[0.2, RIM[1] + 0.6, COURT.board.z + 0.25]} u={(c.tau - 0.6) / 0.5} r={0.35} /> : null}</>,
      };
    },
    lens: () => ({ pos: [3.8, 2.7, 2.8], look: [0.4, 2.0, -3.8], fov: 50, face: 0.5, push: 0.06 }),
  },
  S25: {
    stage: (c) => {
      const drop = ss(0.1, 0.4, c.tau);
      return { marks: [{ who: "me", kind: "!", at: 0.15, dur: 0.95 }], place: "living", people: [meCouch(c.t, drop > 0.5 ? "shock" : "sly", { ...CROSSED, armL: lerp(1.25, 0.5, drop), armR: lerp(1.25, 0.5, drop), outL: lerp(-0.55, 0.2, drop), outR: lerp(-0.55, 0.2, drop), pitch: 0.15 * drop })], props: <OldTV p={TVP} yaw={PI} screen={tvGlow(c.t)} t={c.t} /> };
    },
    lens: (c, s) => ({ fit: [5, 4, 30], pts: headOf(who(s, "me")), o: { pad: 0.9, face: 0.5, push: 0.1, follow: false } }),
    dof: 2.2,
  },
  S26: {
    stage: (c) => {
      const u = ss(0.3, 0.75, c.tau);
      const from: V3 = [-0.75, 1.0, -1.2], to: V3 = [2.6, 1.3, -2.6];
      const bp: V3 = c.tau < 0.3 ? [-0.5 + 0.3 * Math.sin(c.tau * 20), 0.6 + 0.4 * Math.abs(Math.sin(c.tau * 10)), -1.0] : [lerp(from[0], to[0], u), lerp(from[1], to[1], u) + 0.3 * Math.sin(u * PI), lerp(from[2], to[2], u)];
      return {
        speed: [0.3, 0.75], place: "tv", crt: true, subj: [],
        people: [
          P("pro", PRO, 1.3, -0.6, -1.0, PI, c.t, "happy", { armR: 0.3, armL: c.tau > 0.25 ? -0.6 : 0.6, outL: 0.5, pitch: 0.15 }),
          P("mate", MATE, 1.2, 2.7, -2.9, -PI / 2 - 0.4, c.t, "joy", { armL: 1.5, armR: 1.5, outL: 0.3, outR: 0.3 }),
          ...[-3.0, -1.4, 0.2].map((x, k) => P(`d${k}`, DEF, 1.2, x, -2.2 - (k % 2) * 0.6, 0.15, c.t, "curious", { armL: 1.5, armR: 1.5, outL: 0.45, outR: 0.45 })),
          ...crowd(c.t, "still"),
        ],
        props: <Basketball p={bp} spin={c.tau * 9} />,
      };
    },
    lens: () => ({ pos: [0.6, 4.2, 5.2], look: [0.6, 0.8, -1.9], fov: 52, face: 0.5, push: 0.06 }),
  },
  S27: {
    stage: (c) => {
      const jump = Math.sin(Math.min(PI, Math.max(0, (c.tau - 0.15) * 3.4)));
      const u = ss(0.2, 0.7, c.tau);
      const bp: V3 = c.tau < 0.7 ? [lerp(1.5, RIM[0], u), lerp(2.2, RIM[1] + 0.4, u) + 0.6 * Math.sin(u * PI), lerp(-3.2, RIM[2], u)] : [RIM[0], RIM[1] + 0.2 - 3 * (c.tau - 0.7), RIM[2]];
      return {
        place: "tv", crt: true, subj: [],
        people: [
          P("mate", MATE, 1.2, 1.5, -3.3, PI - 0.6, c.t, "joy", { lift: 0.5 * jump, armR: 2.9, armL: 2.5, outL: 0.2 }),
          P("d1", DEF, 1.2, -1.6, -2.0, 0.6, c.t, "shock", { armL: 1.5, armR: 1.5, outL: 0.6, outR: 0.6 }),
          ...crowd(c.t, c.tau > 0.7 ? "chant" : "still", [32.5, 32.75]),
        ],
        props: <><Basketball p={bp} spin={c.tau * 8} />{c.tau > 0.7 ? <Sparks c={[RIM[0], RIM[1] - 0.1, RIM[2] + 0.2]} u={(c.tau - 0.7) / 0.4} r={0.3} /> : null}</>,
      };
    },
    lens: () => ({ pos: [2.6, 1.8, 1.0], look: [0.6, 2.0, -4.2], fov: 50, face: 0.5, push: 0.06 }),
  },
  S28: {
    stage: (c) => {
      const lift = 0.35 * ss(0.05, 0.35, c.tau);
      return {
        place: "tv", crt: true, subj: [],
        people: [
          P("pro", PRO, 1.3, 0, -0.5, PI, c.t, "happy", { armL: 1.7, armR: 1.7, outL: -0.35, outR: -0.35, pitch: -0.1 }),
          P("mate", MATE, 1.2, 0, -1.05, 0, c.t, "joy", { lift, armL: 2.4, armR: 2.4, outL: 0.6, outR: 0.6, legL: 0.3, legR: -0.2 }),
          ...crowd(c.t, "chant", [33.0, 33.3]),
        ],
        soft: ["pro|mate"],
        props: <Heart p={[0, 2.4, -0.7]} u={(c.tau - 0.2) / 0.6} s={1.8} />,
      };
    },
    lens: () => ({ pos: [0.4, 1.9, 3.2], look: [0, 1.55, -0.8], fov: 46, face: 0.5, push: 0.06 }),
  },
  S29: {
    stage: (c) => ({
      place: "living", people: [meCouch(c.t, "love", { pitch: 0.3, armL: 0.9, armR: 0.9, outL: -0.25, outR: -0.25 })],
      props: <><OldTV p={TVP} yaw={PI} screen={tvGlow(c.t)} t={c.t} /><Heart p={[ME_SEAT[0] - 0.25, 1.25, ME_SEAT[1] + 0.35]} u={c.tau / 0.8} /><Heart p={[ME_SEAT[0] + 0.25, 1.3, ME_SEAT[1] + 0.35]} u={(c.tau - 0.2) / 0.8} /></>,
    }),
    lens: (c, s) => ({ fit: [10, 2, 30], pts: headOf(who(s, "me")), o: { pad: 0.85, face: 0.48, push: 0.1, follow: false } }),
    dof: 2.2,
  },
  S30: {
    stage: (c) => {
      const n = Math.floor(c.tau * 9);
      const tb = HOME.table;
      return {
        speed: [0, 1.42], place: "living",
        people: [grandpa(c.t), meCouch(c.t, "love", { pitch: 0.25, armL: 0.7 + 0.5 * (n % 2), armR: 0.8, outL: 0.1, outR: 0.1 })],
        props: (
          <>
            <OldTV p={TVP} yaw={PI} screen={tvGlow(c.t * 5)} t={c.t * 5} />
            {Array.from({ length: Math.min(12, n + 2) }, (_, i) => <Bx key={i} s={[0.16, 0.06, 0.1]} p={[tb.p[0] - 0.35 + (i % 4) * 0.2, tb.s[1] + 0.03 + Math.floor(i / 4) * 0.06, tb.p[2] + 0.1 * Math.sin(i)]} r={[0, i * 0.7, 0]} c={["#ff7a1a", "#e8402a", "#ffd23a", "#3fae4a"][i % 4]} />)}
            <Sparks c={[ME_SEAT[0], 1.4, ME_SEAT[1] + 0.3]} u={(c.tau - 0.85) / 0.5} r={0.3} />
          </>
        ),
      };
    },
    lens: () => ({ pos: [4.4, 1.7, 0.9], look: [2.6, 0.75, -2.2], fov: 50, face: 0.5, push: 0.06 }),
  },
  // ---------------------------------------------------------------- the morning after
  S31: {
    stage: (c) => ({ place: "bed", people: [P("me", ME, S_ME, ME_BED[0] - 0.3, ME_BED[1] + 0.3, 0.35, c.t, "joy", { armR: 1.0, outR: 0.6, headYaw: 0.5 })], props: <KingPoster p={[POSTER[0], 1.7, POSTER[2]]} u={1} /> }),
    lens: () => ({ pos: [21.1, 1.4, 1.0], look: [22.1, 1.3, -3.0], fov: 50, face: 0.45, push: 0.06 }),
  },
  S32: {
    stage: (c) => {
      const slap = ss(0.2, 0.45, c.tau);
      return {
        place: "bed", subj: [],
        people: [P("me", ME, S_ME, POSTER[0] + 0.35, POSTER[2] + 0.55, PI - 0.3, c.t, slap > 0.5 ? "joy" : "curious", { armR: lerp(1.8, 2.4, slap), outR: -0.1, headPitch: -0.3 })],
        props: <><KingPoster p={[POSTER[0], 1.7, POSTER[2]]} u={0.6 + 0.4 * slap} /><Sparks c={[POSTER[0] + 0.46, 1.04, POSTER[2] + 0.05]} u={(c.tau - 0.4) / 0.5} r={0.16} s={0.6} /></>,
      };
    },
    lens: () => ({ pos: [POSTER[0] - 1.3, 1.2, -0.9], look: [POSTER[0] + 0.15, 1.3, POSTER[2]], fov: 46, face: 0.5, push: 0.06 }),
  },
  S33: {
    stage: (c) => {
      const tj = 38.92 - 38.4, th = 39.58 - 38.4;
      const look = c.tau < tj ? ME : c.tau < th ? ME_JERSEY : ME_BAND;
      return {
        place: "bed",
        people: [P("me", look, S_ME, 20.6, -1.3, 0.1, c.t, c.tau < tj ? "curious" : "joy", { armL: 0.5 + 0.6 * pump(c.t, [38.92, 39.58]), armR: 0.5 + 0.6 * pump(c.t, [38.92, 39.58]), outL: 0.4, outR: 0.4 })],
        props: <><Sparks c={[20.6, 0.9, -1.1]} u={(c.tau - tj) / 0.45} r={0.45} n={8} /><Sparks c={[20.6, 1.4, -1.1]} u={(c.tau - th) / 0.45} r={0.3} n={6} /></>,
      };
    },
    lens: (c, s) => ({ fit: [0, 6, 36], pts: bodyOf(who(s, "me")), o: { pad: 0.8, face: 0.5, push: 0.07, follow: false } }),
  },
  S34: {
    stage: (c) => {
      const ts = 0, tk = 40.86 - 40.18;
      const look = c.tau < tk ? ME_BANDS : ME23;
      const pose = ss(tk + 0.1, tk + 0.4, c.tau);
      return {
        place: "bed",
        people: [P("me", look, S_ME, 20.6, -1.3, 0.1, c.t, "joy", { armL: lerp(1.6, 1.6, pose), armR: lerp(1.6, PI - 0.3, pose), outL: lerp(1.35, 1.35, pose), outR: lerp(1.35, 0.2, pose) })],
        props: <><Sparks c={[20.6, 0.85, -1.1]} u={(c.tau - ts) / 0.45} r={0.5} n={6} /><Sparks c={[20.6, 0.25, -1.1]} u={(c.tau - tk) / 0.45} r={0.35} n={6} /></>,
      };
    },
    lens: (c, s) => ({ fit: [-10, 4, 38], pts: bodyOf(who(s, "me")), o: { pad: 0.78, face: 0.5, push: 0.08, follow: false } }),
  },
  // ---------------------------------------------------------------- the next game
  S35: {
    stage: (c) => {
      const [x, y, z] = seat(-1, 0, 0.6);
      return { place: "courtNight", people: [P("me", ME23, S_ME, x, z, PI / 2 - 0.4, c.t, "joy", { lift: y, ...chant(c.t, [41.6, 41.95]) }), ...crowd(c.t, "chant", [41.65, 42.0], (f) => f.side === -1 && f.r === 0 && Math.abs(f.z - 0.6) < 0.7)] };
    },
    lens: () => ({ pos: [-2.3, 1.5, 3.0], look: [-5.4, 1.3, 0.3], fov: 50, face: 0.5, push: 0.06 }),
  },
  S36: {
    stage: (c) => {
      const [x, y, z] = seat(-1, 0, 0.6);
      return { place: "courtNight", people: [P("me", ME23, S_ME, x, z, PI / 2 - 0.4, c.t, "joy", { lift: y, ...chant(c.t, [42.45, 42.85, 43.25]) }), ...crowd(c.t, "chant", [42.5, 42.9, 43.3], (f) => f.side === -1 && f.r === 0 && Math.abs(f.z - 0.6) < 0.7)] };
    },
    lens: (c, s) => ({ fit: [55, 4, 40], pts: [...upperOf(who(s, "me"))], o: { pad: 0.6, face: 0.5, push: 0.08, follow: false } }),
  },
  S37: {
    stage: (c) => {
      const [x, y, z] = seat(-1, 0, 0.6);
      return { place: "courtNight", people: [P("me", ME23, S_ME, x, z, PI / 2 - 0.3, c.t, "joy", { lift: y + COURT.bleach.rise, ...chant(c.t, HUSS2, 1.2) }), ...crowd(c.t, "chant", HUSS2.map((h) => h + 0.05), (f) => f.side === -1 && f.r <= 1 && Math.abs(f.z - 0.6) < 0.7)] };
    },
    lens: (c, s) => ({ fit: [62, -12, 46], pts: upperOf(who(s, "me")), o: { pad: 0.5, face: 0.45, push: 0.07, follow: false } }),
  },
  // ---------------------------------------------------------------- still bad
  S38: {
    stage: (c) => ({ place: "court", people: [P("me", ME23, S_ME, 0.2, 0.4, -0.2, c.t, "sly", { armR: 1.3 + 0.2 * Math.sin(c.t * 6), outR: 0.2, armL: 1.6, outL: 1.3, held: ball(c.t * 3) })] }),
    lens: (c, s) => ({ fit: [-15, 4, 38], pts: bodyOf(who(s, "me")), o: { pad: 0.8, face: 0.5, push: 0.07, follow: false } }),
  },
  S39: {
    stage: (c) => ({ marks: [{ who: "me", kind: "sweat", at: 0.12, dur: 0.55 }], place: "court", people: [P("me", ME23, S_ME, 0.2, 0.4, 0, c.t, "sad", { still: true, blink: c.tau > 0.25 && c.tau < 0.35 })] }),
    lens: (c, s) => ({ fit: [0, 2, 26], pts: headOf(who(s, "me")), o: { pad: 0.9, face: 0.5, push: 0.04, follow: false } }),
    dof: 2.4,
  },
  S40: {
    stage: (c) => {
      const b = OnBucket(c.t, c.tau + 1.6, ME23, 1.45, 2.1, (tau) => (tau < 2.05 ? "sly" : "shock"));
      const from = heldWorld({ ...b.a.pose, armR: 2.9 }, "R", S_ME, [0, 0.13, 0]);
      const bp = shotArc(c.tau + 1.6, 1.45, 1.95, from);
      return { marks: [{ who: "me", kind: "!", at: 0.4, dur: 0.75 }], place: "court", people: [b.a], props: <>{b.props}{bp ? <Basketball p={bp} spin={c.tau * 9} /> : null}</> };
    },
    lens: () => ({ pos: [1.1, 1.15, -3.75], look: [0, 1.3, -1.8], fov: 54, face: 0.45, push: 0.05 }),
  },
  S41: {
    stage: (c) => {
      const T0 = 48.22 - 48.0;
      if (c.tau < T0) {
        const a = W("me", ME23, S_ME, 0.4, 1.0, -PI / 2, c.t, SHOTS[40].t - 0.6, 0.55, "sly", { armL: 0.5, armR: 0.5, outL: 0.5, outR: 0.5 });
        a.pose = { ...a.pose, legL: a.pose.legL * 0.6, legR: a.pose.legR * 0.6, y: a.pose.y + 0.1, pitch: 0.5 * (c.tau / T0) };
        return { place: "court", subj: [], people: [a], props: shoesOn(a) };
      }
      const a = P("me", ME23, S_ME, 0.0, 1.0, -PI / 2, c.t, "shock", { ...FLAT(S_ME), still: true });
      a.pose = { ...a.pose, y: a.pose.y + 0.04 * Math.max(0, Math.sin((c.tau - T0) * 18)) * Math.exp(-(c.tau - T0) * 6) };
      return { place: "court", subj: [], people: [a], props: <>{shoesOn(a)}<Sparks c={[-0.45, 0.35, 1.0]} u={(c.tau - T0) / 0.5} r={0.3} n={5} col="#ffffff" /></> };
    },
    lens: () => ({ pos: [0.6, 1.8, 3.2], look: [0.0, 0.25, 1.0], fov: 48, face: 0.5, push: 0.04 }),
  },
  S42: {
    stage: (c) => {
      const a = P("me", ME23, S_ME, 0.0, 1.0, -PI / 2, c.t, "sad", { ...FLAT(S_ME), still: true });
      return { place: "court", subj: [], people: [a], props: <>{shoesOn(a)}<Basketball p={[-1.0 + 0.9 * c.tau, BBALL_R, 0.2 - 0.4 * c.tau]} spin={-c.tau * 6} /></> };
    },
    lens: () => ({ pos: [-1.7, 0.3, 2.5], look: [0.0, 0.25, 0.9], fov: 50, face: 0.5, push: 0.04 }),
  },
  S43: {
    stage: (c) => ({ place: "court", subj: [], people: crowd(c.t, "laugh") }),
    lens: () => ({ pos: [1.2, 1.9, 0.6], look: [-6.2, 1.6, -0.8], fov: 50, face: 0.5, push: 0.07 }),
  },
  S44: {
    stage: (c) => {
      const up = ss(0.0, 0.4, c.tau);
      const turn = ss(0.35, 0.6, c.tau);
      const p0 = FLAT(S_ME);
      const a = P("me", ME23, S_ME, 0.0, 1.0, lerp(-PI / 2, PI, turn), c.t, "sly", {
        pitch: lerp(p0.pitch!, 0, up), y: lerp(p0.y!, (L - 0.003) * S_ME, up), legL: lerp(-0.55, 0, up), legR: lerp(-0.35, 0, up),
        armL: lerp(1.6, 0.4, up), armR: lerp(1.6, 0.4, up), outL: 0.2, outR: 0.2, still: true,
      });
      return { speed: [0, 0.4], place: "court", subj: [], people: [a], banner: 0.2 };
    },
    lens: () => ({ pos: [1.6, 0.9, 3.4], look: [0, 0.7, 0.6], fov: 50, face: 0.5, push: 0.05 }),
  },
  S45: {
    stage: (c) => ({
      place: "court", subj: [], banner: 0.5 + 0.5 * ss(0.2, 0.5, c.tau),
      people: [P("me", ME23, S_ME, 0, -1.0, PI, c.t, "sly", { armL: 0.2, armR: 0.2, outL: 0.35, outR: 0.35 })],
      props: <Sparks c={[0, COURT.banner.y + 0.4, COURT.banner.z + 0.4]} u={(c.tau - 0.3) / 0.5} r={1.5} n={8} s={2.5} />,
    }),
    lens: () => ({ pos: [0.5, 0.35, 1.6], look: [0, 2.6, -7.0], fov: 56, face: 0.4, push: 0.05 }),
  },
  S46: {
    stage: (c) => ({
      marks: [{ who: "fan2", kind: "?", at: 0.35 }, { who: "fan18", kind: "?", at: 0.55 }], place: "court", banner: 0.6,
      people: [P("me", ME23, S_ME, 0, 0.4, 0, c.t, "joy", { ...chant(c.t, HUSS3, 1.1) }), ...crowd(c.t, "quiet")],
    }),
    lens: () => ({ pos: [0.5, 0.9, 2.7], look: [0, 1.15, -1.5], fov: 62, face: 0.5, push: 0.06 }),
  },
  S47: {
    stage: (c) => {
      const [x, y, z] = seat(1, 1, 0.3);
      const g = c.tau > 0.5;
      return {
        marks: [{ who: "jax", kind: "!", at: 0.45, dur: 0.6 }], place: "court",
        people: [P("jax", JAX, SIZE.jax, x, z, -PI / 2 + 0.5, c.t, g ? "joy" : "sly", { lift: y, armL: 1.25, armR: 1.25, outL: -0.55, outR: -0.55 }), ...crowd(c.t, "quiet", [], (f) => f.side === 1 && f.r <= 2 && Math.abs(f.z - 0.3) < 1.1)],
      };
    },
    lens: (c, s) => ({ fit: [-70, 4, 32], pts: upperOf(who(s, "jax")), o: { pad: 0.85, face: 0.5, push: 0.08, follow: false } }),
    dof: 2.0,
  },
  S48: {
    stage: (c) => {
      const pose = ss(0.0, 0.4, c.tau);
      const point = (k: number): O => ({ armR: 1.5, outR: 0, armL: 0.5, outL: 0.3, bob: 0.02 * Math.sin(c.t * 12 + k) });
      return {
        place: "court", banner: 0.8,
        people: [
          P("me", ME23, S_ME, 0, 0.6, 0, c.t, "joy", { armR: lerp(0.4, PI - 0.05, pose), outR: 0.1, armL: lerp(0.4, 1.6, pose), outL: lerp(0.2, 1.35, pose), pitch: -0.08 * pose, held: ball(0) }),
          P("jax", JAX, SIZE.jax, -1.2, -0.6, 0.6, c.t, "joy", point(0)),
          P("mo", MO, SIZE.mo, 1.25, -0.7, -0.6, c.t, "joy", { ...point(1), armR: 0.5, armL: 1.5, outL: 0 }),
          P("theo", THEO, SIZE.kid, -0.4, -1.7, 0.2, c.t, "joy", point(2)),
          ...crowd(c.t, "chant", [55.9, 56.3, 56.42]),
        ],
        props: <Sparks c={[0, 1.25, 0.6]} u={(c.tau - 0.85) / 0.7} r={0.95} n={10} s={1.2} />,
      };
    },
    lens: () => ({ pos: [0.3, 0.8, 2.5], look: [0, 1.25, -0.2], fov: 50, face: 0.42, push: 0.1 }),
  },
};
export const SPEC_IDS = Object.keys(SPECS);

// ------------------------------------------------------------------ the composition
export const shotIndexAt = (n: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (n >= Math.round(SHOTS[k].t * FPS)) i = k;
  return i;
};
const ACCENTS = new Set(["lebron", "boban", "airball", "faceplant", "video", "twelve", "no", "king", "bron", "huss"]);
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

/** the old TV's picture: a warm bezel, rounded glass, scanlines */
const CRT: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: `repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 3px, rgba(255,255,255,0.0) 3px, rgba(255,255,255,0.0) 7px)`, mixBlendMode: "multiply", transform: `translateY(${(t * 60) % 7}px)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
    <AbsoluteFill style={{ border: "70px solid #6a4426", borderRadius: 90, boxShadow: "inset 0 0 60px 30px rgba(0,0,0,0.75)" }} />
    <AbsoluteFill style={{ border: "70px solid transparent", borderRadius: 90, outline: "18px solid #3a2414", outlineOffset: -18 }} />
  </AbsoluteFill>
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
  const night = stg.place !== "court";
  let set: React.ReactNode;
  if (stg.place === "court" || stg.place === "courtNight" || stg.place === "tv") set = <Court t={t} night={stg.place !== "court"} bannerGlow={stg.banner ?? 0} banner={stg.place !== "tv"}>{world}</Court>;
  else if (stg.place === "park") set = <><Park t={t} lampOn={1} />{world}</>;
  else if (stg.place === "street") set = <NightStreet t={t} lit={stg.dark ? [0, 1, 2, 3].map(() => [false, false, false]) : [0, 1, 2, 3].map(() => [true, true, true])}>{world}</NightStreet>;
  else if (stg.place === "hall") set = <><Hallway t={t} />{world}</>;
  else if (stg.place === "bed") set = <Bedroom t={t} day doorOpen={0.2}><BobanPoster p={POSTER} />{world}</Bedroom>;
  else set = <Home t={t} phone={false}>{world}</Home>;
  const sky = stg.place === "court" || stg.place === "courtNight" || stg.place === "tv" || stg.place === "park" || stg.place === "street";
  void night;
  void STREET;
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View mood={mood} cam={cam} t={t} blur={spec.dof ?? 1.2} sky={sky}>
        {set}
      </View>
      {stg.speed && tau >= stg.speed[0] && tau <= stg.speed[1] ? <SpeedLines t={t} a={0.55 * Math.min(1, (tau - stg.speed[0]) / 0.08, (stg.speed[1] - tau) / 0.12)} /> : null}
      {stg.crt ? <CRT t={t} /> : null}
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
