// "The Cat Picked Me": in this town, LeBron's cat picks his best friend; it picked me. 38 shots, hard cuts on the words (plan.gen.ts,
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
import { NightStreet, Park, PARK } from "../library/places";
import { CUES, DURATION, SHOTS, WORDS } from "../plan.gen";
import { parts } from "./body";
import { area, capRect, projector, rectOf } from "./screen";
import { FANS, GRANDMA, LEBRON, MAILMAN, MAYOR, ME, S_LB, SIZE } from "./cast";
import { Cat } from "./kitty";
import type { CatFace, CatPose } from "./kitty";
import { Dog } from "./dog";
import type { DogLook } from "./dog";
import { DECK, JuiceBox, LBH, LeBronHouse } from "./party";
import { moodOf } from "./moods";
import type { Place } from "./moods";
import { Bx } from "./parts";
import { BED, Bedroom, Home } from "./home";
import { Court, KingPoster, seat } from "./court";
import { Catnip, Fish, Suitcase, Tuna } from "./pick";
import { HOME } from "./home";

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
const juice = (squash = 0, s = 1): Held => ({ side: "R", node: <JuiceBox p={[0, 0.02, 0.03]} s={1.25 * s} squash={squash} /> });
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
// the porch step where the narrator sits at the end (facing the street)

// the flashback: little LeBron and little me on the park at recess

// ---------------------------------------------------------------- "The Cat Picked Me": blocking
const COURT_Z = 0.6; // the line-up on the court, facing the lens side (+z)
const LINE = { mail: -3.45, mayor: -1.9, gr: -0.4, dog: 0.55, me: 1.5 };
const TUNA_AT: V3 = [LINE.mail + 0.05, 0, COURT_Z + 0.5];
/** the cat's walk down the line (absolute time): trots at 1.35 m/s from the far end, stops on the narrator's shoe */
const CAT_T0 = 15.88, CAT_V = 1.75, CAT_X0 = -4.6, CAT_LANE = COURT_Z + 0.48;
const SHOE: [number, number] = [LINE.me, COURT_Z + 0.3];
const lineCat = (t: number): { c: CatPose; face: CatFace } => {
  const x = CAT_X0 + CAT_V * (t - CAT_T0);
  if (x < SHOE[0] - 0.35) return { c: { x, z: CAT_LANE, yaw: PI / 2, walk: t * 11, stride: 0.95, tailUp: 1, headYaw: 0.25 * Math.sin(t * 3) }, face: "bored" };
  const tArr = CAT_T0 + (SHOE[0] - 0.35 - CAT_X0) / CAT_V;
  const u = ss(0, 0.35, t - tArr);
  return { c: { x: lerp(SHOE[0] - 0.35, SHOE[0], u), z: lerp(CAT_LANE, SHOE[1], u), yaw: lerp(PI / 2, 0, u), gy: 0.05 * u, walk: t * 11, stride: 0.95 * (1 - u), sit: ss(0.25, 0.5, t - tArr), tailUp: 1 - 0.5 * u, tailSwish: Math.sin(t * 2.5) }, face: u < 1 ? "bored" : "content" };
};
const catShoe = (t: number, o: Partial<CatPose> = {}): CatPose => ({ x: SHOE[0], z: SHOE[1], yaw: 0, gy: 0.05, sit: 1, tailUp: 0.5, tailSwish: Math.sin(t * 2.5), ...o });
const lineup = (t: number, mode: "hope" | "gasp" | "watch", only?: string[]): A[] => {
  const gasp: O = { armL: 2.3, armR: 2.3, outL: 0.35, outR: 0.35 };
  const ppl: A[] = [
    P("mail", MAILMAN, SIZE.adult, LINE.mail, COURT_Z, -0.05, t, mode === "gasp" ? "shock" : "happy", mode === "gasp" ? gasp : { armL: 1.0, armR: 1.0, outL: -0.1, outR: -0.1 }),
    P("mayor", MAYOR, SIZE.adult, LINE.mayor, COURT_Z, 0.05, t, mode === "gasp" ? "shock" : "joy", mode === "gasp" ? gasp : {}),
    P("gr", GRANDMA, 0.95, LINE.gr, COURT_Z, -0.05, t, mode === "gasp" ? "shock" : "love", mode === "gasp" ? gasp : { armL: 1.6, armR: 1.6, outL: -0.35, outR: -0.35 }),
  ];
  return only ? ppl.filter((a) => only.includes(a.key)) : ppl;
};
const FISH_HAT = (a: A, t: number) => {
  const f = facePoint(a.pose, a.s), k = 0.37 * a.s;
  const up: V3 = [Math.sin(a.pose.yaw) * Math.sin(a.pose.pitch), Math.cos(a.pose.pitch), Math.cos(a.pose.yaw) * Math.sin(a.pose.pitch)];
  return <Fish p={[f[0] + up[0] * k, f[1] + up[1] * k, f[2] + up[2] * k]} r={[0, a.pose.yaw + 0.25, 0.08 * Math.sin(t * 6)]} s={1.0} wig={0.5 * Math.sin(t * 14)} />;
};
const DOGC: V3 = [LINE.dog, 0, COURT_Z + 0.1];
const meCourt = (t: number, emo: Emotion, o: O = {}): A => P("me", ME, S_ME, SHOE[0], COURT_Z, 0, t, emo, o);
// the bench offerings: in front of the bench (local +z), facing it
// my porch: me in the doorway, LeBron on the deck turned to the street, the cat by the suitcase
const ME_DOOR: [number, number] = [LBH.x, DOOR_Z + 0.22];
const LB_P: [number, number] = [LBH.x + 0.98, DOOR_Z + 1.05];
const CAT_P: [number, number] = [LBH.x + 0.22, DOOR_Z + 1.08];
const CASE_P: V3 = [LBH.x + 0.52, DECK, DOOR_Z + 1.3];
const meDoor = (t: number, emo: Emotion, o: O = {}): A => P("me", ME, S_ME, ME_DOOR[0], ME_DOOR[1], 0.25, t, emo, { lift: DECK, ...o });
const lbPorch = (t: number, emo: Emotion, o: O = {}): A => P("lb", LEBRON, S_LB, LB_P[0], LB_P[1], -1.15, t, emo, { lift: DECK, headYaw: -0.35, ...o });
const catPorch = (o: Partial<CatPose> = {}): CatPose => ({ x: CAT_P[0], z: CAT_P[1], yaw: -0.35, gy: DECK, sit: 1, tailUp: 0.3, headPitch: -0.35, ...o });
// my living room: the coffee table, the cat on it, the juice box at its edge
const TB = HOME.table;
const TOP = TB.s[1];
const EDGE = TB.p[0] + TB.s[0] / 2;
const CAT_T: CatPose = { x: TB.p[0] - 0.05, z: TB.p[2] + 0.02, yaw: PI / 2 - 0.25, gy: TOP, sit: 1, tailUp: 0.4 };
const ME_LR: [number, number] = [EDGE + 0.6, TB.p[2] + 0.35];
const meLR = (t: number, emo: Emotion, o: O = {}): A => P("me", ME, S_ME, ME_LR[0], ME_LR[1], faceTo(ME_LR[0], ME_LR[1], TB.p[0], TB.p[2]), t, emo, o);
// the park ending: the mailman on the path, the tuna on his shoes, me beside him
const MAIL_E: [number, number] = [-0.2, 1.05];
const TUNA_E: V3 = [MAIL_E[0], 0, MAIL_E[1] + 0.42];
const ME_E: [number, number] = [0.95, 1.15];
const CAT_E = (t: number, t0: number): { c: CatPose; face: CatFace } => {
  const x = -1.9 + 1.25 * (t - t0);
  const z = MAIL_E[1] + 0.75;
  if (x < ME_E[0] - 0.3) return { c: { x, z, yaw: PI / 2, walk: t * 11, stride: 0.95, tailUp: 1 }, face: "bored" };
  const tArr = t0 + (ME_E[0] - 0.3 + 1.9) / 1.25;
  const u = ss(0, 0.3, t - tArr);
  return { c: { x: lerp(ME_E[0] - 0.3, ME_E[0], u), z: lerp(z, ME_E[1] + 0.3, u), yaw: lerp(PI / 2, 0, u), gy: 0.05 * u, walk: t * 11, stride: 0.95 * (1 - u), sit: ss(0.2, 0.45, t - tArr), tailUp: 1 - 0.5 * u }, face: "content" };
};
// the offerings: the cat sits on the park path, its back to the lens; the town kneels in front of it, facing the lens
const CAT_G: CatPose = { x: 1.0, z: 1.75, yaw: PI, sit: 1, tailUp: 0.5 };
const OFFER_AT: [number, number][] = [[-0.5, 0.95], [1.0, 0.7], [2.5, 0.95]];
const OFFER_WHO: Record<string, [Look, number]> = { mail: [MAILMAN, SIZE.adult], mayor: [MAYOR, SIZE.adult], gr: [GRANDMA, 0.95] };
const offerer = (k: string, t: number, slot: number, o: O = {}): A => {
  const [x, z] = OFFER_AT[slot];
  const [lk, s] = OFFER_WHO[k];
  return P(k, lk, s, x, z, faceTo(x, z, CAT_G.x, CAT_G.z), t, k === "gr" ? "love" : "joy", o);
};
const tunaHeld = (s = 1): Held => ({ side: "R", node: <Tuna p={[0, 0.02, 0.04]} r={[PI / 2, 0, 0]} s={1.1 * s} /> });

const SPECS: Record<string, Shot> = {
  // ---------------------------------------------------------------- the hook: it picked me
  S01: {
    stage: (c) => ({
      place: "court", subj: ["me", "lb"],
      marks: [{ who: "me", kind: "!", at: 0.15, dur: 1.1 }],
      people: [
        meCourt(c.t, "shock", { headPitch: 0.4, armL: 0.5, armR: 0.5, outL: -0.45, outR: -0.45 }),
        P("lb", LEBRON, S_LB, SHOE[0] - 0.75, COURT_Z - 1.3, 0.3, c.t, "shock", { armL: 2.3, armR: 2.3, outL: 0.35, outR: 0.35 }),
        ...lineup(c.t, "gasp", ["gr"]),
        ...crowd(c.t, "gasp"),
      ],
      cats: [{ c: catShoe(c.t, { headYaw: 0.15 }), face: "content" }],
    }),
    lens: (c, s) => ({ fit: [-6, 8, 44], pts: [...headOf(who(s, "me")), ...catBox(catShoe(c.t)), ...headOf(who(s, "lb"))], o: { pad: 0.8, face: 0.5, push: 0.1, follow: false } }),
  },
  S02: {
    stage: (c) => {
      const cat = catOnBench({ headRoll: 0.25 * Math.sin(c.t * 3), tailSwish: Math.sin(c.t * 4), headYaw: -0.5 });
      return {
        place: "parkDay", subj: ["lb"],
        people: [lbBench(c.t, "joy", { armL: 0.25, outL: 0.05, armR: 0.9, outR: -0.2, headYaw: 0.5, headPitch: 0.25 })],
        cats: [{ c: cat, face: "content" }],
        props: <Heart p={[catHead(cat)[0], catHead(cat)[1] + 0.2, catHead(cat)[2]]} u={(c.tau - 0.05) / 0.7} s={1.0} />,
      };
    },
    lens: (c, s) => ({ fit: [14, 16, 40], pts: [...headOf(who(s, "lb")), ...catBox(catOnBench())], o: { pad: 0.74, face: 0.5, push: 0.1, follow: false } }),
  },
  S03: {
    stage: (c) => {
      const back = ss(0.3, 0.6, c.tau);
      const [kx, kz] = loc(BEN.x, BEN.z, BEN.yaw, 0.95 + 0.35 * back, 0.75 + 0.35 * back);
      return {
        place: "parkDay", marks: [{ who: "kid", kind: "!", at: 0.3, dur: 0.5 }], subj: [],
        people: [P("kid", FANS[4], 0.95, kx, kz, BEN.yaw + PI + 0.6, c.t, back > 0.1 ? "shock" : "happy", { armR: lerp(1.5, 2.6, back), outR: lerp(0, 0.5, back), armL: lerp(0.3, 2.5, back), outL: lerp(0, 0.5, back), pitch: lerp(0.3, -0.15, back) })],
        cats: [{ c: catOnBench({ headYaw: 0.5 * ss(0.1, 0.3, c.tau), earL: 0.9 * ss(0.2, 0.3, c.tau), earR: 0.9 * ss(0.2, 0.3, c.tau), tailSwish: 2 * Math.sin(c.t * 9) }), face: c.tau < 0.2 ? "bored" : "annoyed" }],
      };
    },
    lens: (c, s) => ({ fit: [-5, 8, 36], pts: [...headOf(who(s, "kid")), ...catBox(catOnBench())], o: { pad: 0.78, face: 0.5, push: 0.1, follow: false } }),
  },
  S04: {
    stage: (c) => {
      const snap = ss(0.12, 0.22, c.tau);
      return { place: "parkDay", subj: [], people: [], cats: [{ c: catOnBench({ headYaw: lerp(-0.1, 0.45, snap), headPitch: -0.05, earL: -0.3 * snap, earR: -0.3 * snap, tailUp: 0.3 + 0.6 * snap }), face: snap > 0.5 ? "wide" : "squint" }] };
    },
    lens: () => ({ fit: [30, 4, 30], pts: catBox(catOnBench()), o: { pad: 0.6, face: 0.5, push: 0.14, follow: false } }),
    dof: 2.2,
  },
  S05: {
    stage: (c) => ({
      place: "court", marks: [{ who: "me", kind: "sweat", at: 0.35, dur: 1.1 }],
      people: [meCourt(c.t, c.tau < 0.3 ? "shock" : "sad", { headPitch: lerp(0.45, 0.25, ss(0.2, 0.5, c.tau)), armL: 0.3, armR: 0.3 }), ...lineup(c.t, "gasp", ["gr"]), ...crowd(c.t, "gasp")],
      cats: [{ c: catShoe(c.t, { headPitch: -0.4, lookY: 0.6 }), face: "content" }],
    }),
    lens: (c, s) => ({ fit: [-10, 6, 34], pts: [...headOf(who(s, "me")), ...catBox(catShoe(c.t))], o: { pad: 0.8, face: 0.5, push: 0.16, follow: false } }),
    dof: 2.2,
  },
  // ---------------------------------------------------------------- everybody tried
  S07: {
    stage: (c) => ({
      place: "parkDay", subj: ["mail", "gr", "mayor"],
      people: [
        offerer("mail", c.t, 0, { pitch: 0.35, armR: 1.4, outR: 0, held: tunaHeld() }),
        offerer("mayor", c.t, 1, { pitch: 0.2, armL: 0.5, armR: 0.9 }),
        offerer("gr", c.t, 2, { pitch: 0.3, armL: 1.5, armR: 1.5, outL: 0.2, outR: 0.2 }),
      ],
      cats: [{ c: { ...CAT_G, headYaw: 0.4 * Math.sin(c.t * 1.5) }, face: "bored" }],
      props: FISH_HAT(offerer("mayor", c.t, 1, { pitch: 0.2 }), c.t),
    }),
    lens: (c, s) => ({ fit: [8, 14, 46], pts: [...headOf(who(s, "mail")), ...headOf(who(s, "gr")), ...headOf(who(s, "mayor")), ...catBox(CAT_G)], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S08: {
    stage: (c) => {
      const up = ss(0, 0.3, c.tau);
      return {
        place: "parkDay", subj: ["mail"],
        people: [offerer("mail", c.t, 1, { pitch: 0.4, armR: lerp(0.6, 1.5, up), outR: 0.05, held: tunaHeld() })],
        cats: [{ c: { ...CAT_G, headYaw: -0.5, headPitch: 0.1 }, face: "bored" }],
      };
    },
    lens: (c, s) => ({ fit: [16, 10, 38], pts: [...headOf(who(s, "mail")), ...catBox(CAT_G), heldWorld(who(s, "mail").pose, "R", SIZE.adult, [0, 0.03, 0.04])], o: { pad: 0.8, face: 0.5, push: 0.1, follow: false } }),
  },
  S09: {
    stage: (c) => {
      const bow = 0.28 * ss(0.05, 0.35, c.tau);
      const a = offerer("mayor", c.t, 1, { pitch: bow, armL: 0.3, armR: 1.1, outR: 0.5 });
      return { place: "parkDay", subj: ["mayor"], people: [a], props: FISH_HAT(a, c.t), cats: [{ c: { ...CAT_G, headYaw: 0.5 }, face: "bored" }] };
    },
    lens: (c, s) => ({ fit: [-10, 10, 40], pts: [...headOf(who(s, "mayor")), ...catBox(CAT_G), ...around(facePoint(who(s, "mayor").pose, SIZE.adult), 0.12, 0.5)], o: { pad: 0.8, face: 0.5, push: 0.1, follow: false } }),
  },
  S10: {
    stage: (c) => {
      const rub = Math.sin(c.t * 18);
      const a = offerer("gr", c.t, 1, { pitch: 0.15, armL: 2.45 + 0.12 * rub, armR: 2.45 - 0.12 * rub, outL: -0.32, outR: -0.32, headPitch: -0.15 });
      return { place: "parkDay", subj: ["gr"], people: [a], props: <Catnip c={facePoint(a.pose, 0.95)} u={(c.tau - 0.15) / 1.1} n={14} />, cats: [{ c: { ...CAT_G, earL: 0.6, earR: 0.6, headYaw: -0.3 }, face: "annoyed" }] };
    },
    lens: (c, s) => ({ fit: [12, 8, 38], pts: [...headOf(who(s, "gr")), ...catBox(CAT_G)], o: { pad: 0.78, face: 0.5, push: 0.1, follow: false } }),
  },
  S11: {
    stage: (c) => {
      const jump = ss(0.05, 0.25, c.tau);
      const hop = Math.sin(Math.min(PI, Math.max(0, c.tau - 0.05) * 6)) * 0.25;
      const o: O = { lift: hop, armL: 2.5, armR: 2.5, outL: -0.3, outR: -0.3, pitch: -0.15 * jump, still: true };
      const back = (a: A): A => ({ ...a, pose: { ...a.pose, z: a.pose.z - 0.45 * jump } });
      const may = back(offerer("mayor", c.t, 1, o));
      return {
        place: "parkDay", subj: [], marks: [{ who: "mail", kind: "!", at: 0.1, dur: 0.8 }, { who: "gr", kind: "!", at: 0.15, dur: 0.8 }],
        people: [back(offerer("mail", c.t, 0, o)), may, back(offerer("gr", c.t, 2, o))],
        cats: [{ c: { ...CAT_G, sit: 0.4, pitch: -0.15, air: 0.06 * Math.sin(Math.min(PI, c.tau * 8)), earL: 1.2, earR: 1.2, tailUp: 1, tailSwish: 3 * Math.sin(c.t * 20), yaw: -0.45, headYaw: 0 }, face: "meow" }],
        props: <>{FISH_HAT(may, c.t)}<Tuna p={[CAT_G.x - 0.45, 0, CAT_G.z - 0.35]} r={[0, 0.4, 0.0]} /></>,
      };
    },
    lens: (c, s) => ({ fit: [-38, 8, 40], pts: [...headOf(who(s, "mayor")), ...catBox(CAT_G)], o: { pad: 0.72, face: 0.5, push: 0.08, follow: false } }),
  },
  // ---------------------------------------------------------------- the line-up
  S12: {
    stage: (c) => ({
      place: "court", subj: ["lb"],
      people: [...lineup(c.t, "hope"), meCourt(c.t, "sad", { armL: 0.05, armR: 0.05 }), P("lb", LEBRON, S_LB, -1.15, -1.1, 0, c.t, "joy", { armL: 0.8, armR: 0.8, outL: 0.5, outR: 0.5 }), ...crowd(c.t, "chant", [12.6, 13.0, 13.74])],
      props: <><Tuna p={TUNA_AT} />{FISH_HAT(lineup(c.t, "hope", ["mayor"])[0], c.t)}<Dog p={DOGC} yaw={0} t={c.t} look={GOLDEN} wag={2.5} /></>,
      cats: [{ c: { x: CAT_X0, z: CAT_LANE, yaw: PI / 2, sit: 1, tailUp: 0.6 }, face: "bored" }],
    }),
    lens: (c) => ({ pos: [-0.2, 2.3, 7.4], look: [-0.3, 0.9, 0], fov: 50, face: 0.5, push: 0.06 }),
  },
  S13: {
    stage: (c) => ({
      place: "court", subj: ["me"], marks: [{ who: "me", kind: "sweat", at: 0.9, dur: 0.6 }],
      people: [meCourt(c.t, "sad", { armL: 0.04, armR: 0.04, headYaw: lerp(-0.35, 0.25, ss(0.4, 0.9, c.tau)), headPitch: 0.1 }), ...lineup(c.t, "hope", ["gr"])],
      props: <Dog p={DOGC} yaw={0.2} t={c.t} look={GOLDEN} wag={3} />,
    }),
    lens: (c, s) => ({ fit: [-24, 6, 38], pts: [...bodyOf(who(s, "me")), [DOGC[0], 0.5, DOGC[2]]], o: { pad: 0.8, face: 0.5, push: 0.1, follow: false } }),
  },
  S14: {
    stage: (c) => ({
      place: "court", subj: [],
      people: [P("mail", MAILMAN, SIZE.adult, LINE.mail, COURT_Z, 0.35, c.t, "joy", { pitch: 0.3, armL: 1.2, armR: 1.2, outL: 0.2, outR: 0.2, headYaw: -0.3 + 0.5 * c.u })],
      props: <Tuna p={TUNA_AT} />,
      cats: [lineCat(c.t)],
    }),
    lens: (c, s) => { const x = lineCat(c.t).c.x; return { pos: [x + 0.35, 0.42, CAT_LANE + 2.3], look: [x - 0.15, 0.55, CAT_LANE - 0.2], fov: 50, face: 0.5, push: 0.0 }; },
  },
  S15: {
    stage: (c) => ({
      place: "court", subj: ["gr"],
      people: [...lineup(c.t, "hope", ["gr", "mayor"]).map((a) => (a.key === "gr" ? { ...a, pose: { ...a.pose, pitch: 0.25, headPitch: 0.2 } } : a))],
      props: <>{FISH_HAT(lineup(c.t, "hope", ["mayor"])[0], c.t)}<Dog p={DOGC} yaw={-0.5} t={c.t} look={GOLDEN} wag={3} /></>,
      cats: [lineCat(c.t)],
    }),
    lens: (c, s) => ({ fit: [8, 8, 48], pts: [...headOf(who(s, "gr")), ...catBox(lineCat(c.t).c), [DOGC[0] + 0.3, 0.6, DOGC[2]]], o: { pad: 0.84, face: 0.5, push: 0.06, follow: true } }),
  },
  S16: {
    stage: (c) => ({
      place: "court", subj: ["me"],
      people: [meCourt(c.t, c.tau < 0.35 ? "curious" : "shock", { headPitch: 0.45, armL: 0.4, armR: 0.4, outL: 0.3 * ss(0.3, 0.5, c.tau), outR: 0.3 * ss(0.3, 0.5, c.tau) })],
      cats: [lineCat(c.t)],
      props: <Dog p={DOGC} yaw={0.6} t={c.t} look={GOLDEN} wag={3} />,
    }),
    lens: (c, s) => ({ fit: [14, 2, 38], pts: [...headOf(who(s, "me")), ...catBox(catShoe(c.t)), ...catBox(lineCat(SHOTS[14].t).c)], o: { pad: 0.8, face: 0.5, push: 0.1, follow: false } }),
  },
  S17: {
    stage: (c) => ({
      place: "court", subj: ["lb", "gr"],
      people: [...lineup(c.t, "gasp"), meCourt(c.t, "shock", { headPitch: 0.4 }), P("lb", LEBRON, S_LB, 0.1, -1.1, 0, c.t, "shock", { armL: 2.3, armR: 2.3, outL: -0.1, outR: -0.1 }), ...crowd(c.t, "gasp")],
      props: <><Tuna p={TUNA_AT} />{FISH_HAT(lineup(c.t, "gasp", ["mayor"])[0], c.t)}<Dog p={DOGC} yaw={0} t={c.t} look={GOLDEN} wag={1} /></>,
      cats: [{ c: catShoe(c.t), face: "content" }],
    }),
    lens: (c, s) => ({ fit: [0, 10, 50], pts: [...headOf(who(s, "lb")), ...headOf(who(s, "mail")), ...headOf(who(s, "me"))], o: { pad: 0.86, face: 0.5, push: 0.08, follow: false } }),
  },
  S18: {
    stage: (c) => {
      const up = ss(0.0, 0.35, c.tau);
      const sway = 0.55 * Math.sin(Math.max(0, c.tau - 0.3) * 5.5) * ss(0.25, 0.5, c.tau);
      const cx = 0.3, cz = 0.2;
      const [mx, mz] = loc(cx, cz, sway, 0, 0.1);
      return {
        place: "court", subj: ["lb", "me"], soft: ["lb|me"],
        people: [
          P("lb", LEBRON, S_LB, cx, cz, sway, c.t, "joy", { armL: lerp(1.0, 2.95, up), armR: lerp(1.0, 2.95, up), outL: 0.3, outR: 0.3, headPitch: -0.35 * up, still: true }),
          P("me", ME, S_ME, mx, mz, sway, c.t, up > 0.6 ? "joy" : "shock", { lift: 1.75 * up, armL: 2.7, armR: 2.7, outL: 0.6, outR: 0.6, legL: 0.25, legR: -0.25, still: true }),
          ...crowd(c.t, "chant", [21.5, 21.9, 22.3, 22.7]),
        ],
        props: <Sparks c={[cx, 2.6, cz + 0.4]} u={(c.tau - 0.6) / 0.8} r={0.7} n={8} s={1.0} />,
      };
    },
    lens: (c, s) => ({ fit: [0, 4, 50], pts: [...headOf(who(s, "lb")), ...headOf(P("me", ME, S_ME, 0.3, 0.3, 0, 0, "joy", { lift: 1.75 })), [0.3, 0.05, 0.2]], o: { pad: 0.8, face: 0.45, push: 0.07, follow: false } }),
  },
  S19: {
    stage: (c) => ({
      place: "court", subj: ["lb"],
      people: [P("lb", LEBRON, S_LB, 0.1, 0.3, 0.1, c.t, "joy", { armL: 2.8, armR: 2.8, outL: 0.55 + 0.05 * Math.sin(c.t * 12), outR: 0.55, headPitch: -0.2 }), ...crowd(c.t, "chant", [23.1, 23.3, 23.6])],
      props: <Sparks c={[0.1, 2.0, 0.4]} u={(c.tau - 0.05) / 0.6} r={0.6} n={8} s={1.1} />,
    }),
    lens: (c, s) => ({ fit: [6, -6, 40], pts: upperOf(who(s, "lb")), o: { pad: 0.72, face: 0.5, push: 0.1, follow: false } }),
  },
  // ---------------------------------------------------------------- one perfect week
  S20: {
    stage: (c) => {
      const t0 = SHOTS[c.t >= 0 ? shotIndexAt(Math.round(c.t * 30)) : 0].t;
      const lb = W("lb", LEBRON, S_LB, -1.6, 1.0, PI / 2, c.t, t0, 0.9, "joy", { armR: 1.6 });
      const me = W("me", ME, S_ME, -1.05, 1.4, PI / 2, c.t, t0, 0.9, "joy", { armL: 0.2 });
      lb.pose = { ...lb.pose, headYaw: 0.35 };
      me.pose = { ...me.pose, headYaw: -0.4, headPitch: -0.2 };
      return { place: "parkDay", subj: ["lb", "me"], soft: ["lb|me"], people: [lb, me] };
    },
    lens: (c, s) => ({ fit: [68, 6, 44], pts: [...headOf(who(s, "lb")), ...headOf(who(s, "me"))], o: { pad: 0.78, face: 0.5, push: 0.06, follow: true } }),
  },
  S21: {
    stage: (c) => {
      const [sx, sy, sz] = seat(1, 0, -0.4);
      return {
        place: "court", subj: ["me"],
        people: [
          P("me", ME, S_ME, sx, sz, -PI / 2 + 0.25, c.t, "joy", { lift: sy, ...chant(c.t, [25.4, 25.8, 26.2]), armR: 1.6, outR: 0.0, held: juice(0, 1.1) }),
          ...crowd(c.t, "chant", [25.4, 25.8, 26.2], (f) => f.side === 1 && f.r < 2 && Math.abs(f.z + 0.4) < 2.2),
        ],
      };
    },
    lens: (c, s) => ({ fit: [-70, 6, 40], pts: [...headOf(who(s, "me")), heldWorld(who(s, "me").pose, "R", S_ME, [0, 0.1, 0])], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S22: {
    stage: (c) => {
      const k = c.t * 16;
      const hit = pump(c.tau, [0.15, 0.4, 0.65, 0.9]);
      return {
        place: "court", subj: ["lb", "me"], soft: ["lb|me"],
        people: [
          P("me", ME, S_ME, 0.42, 0.75, -PI / 2 + 0.45, c.t, "joy", { armR: 1.5 + 0.35 * Math.sin(k), outR: 0.15 * Math.cos(k), armL: 1.2 + 0.6 * hit, outL: 0.2, lift: 0.08 * hit }),
          P("lb", LEBRON, S_LB, -0.42, 0.55, PI / 2 - 0.45, c.t, "joy", { armR: 1.4 + 0.35 * Math.sin(k + 0.5), outR: 0.15 * Math.cos(k), armL: 1.1 + 0.6 * hit, outL: 0.2 }),
          ...crowd(c.t, "chant", [26.9, 27.3, 27.7]),
        ],
        props: <Sparks c={[0, 1.15, 0.75]} u={(c.tau - 0.5) / 0.55} r={0.3} n={7} s={0.7} />,
      };
    },
    lens: (c, s) => ({ fit: [4, 4, 40], pts: [...headOf(who(s, "lb")), ...headOf(who(s, "me"))], o: { pad: 0.8, face: 0.5, push: 0.1, follow: false } }),
  },
  // ---------------------------------------------------------------- one night
  S23: {
    stage: (c) => {
      const kn = pump(c.tau, [0.75, 0.92, 1.09]);
      return { place: "house", subj: [], door: 0, porch: 1, people: [P("lb", LEBRON, S_LB, LBH.x + 0.1, DOOR_Z + 0.75, PI, c.t, "sad", { lift: DECK, armR: 1.55 + 0.25 * kn, outR: 0.05, headPitch: 0.15 })], props: <Suitcase p={CASE_P} r={[0, 0.3, 0]} />, cats: [{ c: catPorch({ headPitch: -0.1 }), face: "bored" }] };
    },
    lens: () => ({ pos: [LBH.x + 2.6, 1.6, DOOR_Z + 3.4], look: [LBH.x + 0.2, 1.2, DOOR_Z + 0.4], fov: 46, face: 0.5, push: 0.07 }),
  },
  S24: {
    stage: (c) => ({
      place: "house", subj: ["lb"], door: ss(0, 0.3, c.tau), porch: 1,
      people: [lbPorch(c.t, "sad", { armR: 0.35, outR: 0.3, headPitch: 0.25 }), ...(c.tau > 0.15 ? [meDoor(c.t, "curious", { headPitch: -0.3 })] : [])],
      props: <Suitcase p={CASE_P} r={[0, 0.3, 0]} />,
      cats: [{ c: catPorch(), face: "bored" }],
    }),
    lens: (c, s) => ({ fit: [-38, 6, 44], pts: [...headOf(who(s, "lb")), [CASE_P[0], CASE_P[1], CASE_P[2]], [CASE_P[0], CASE_P[1] + 0.45, CASE_P[2]]], o: { pad: 0.78, face: 0.5, push: 0.1, follow: false } }),
  },
  S25: {
    stage: (c) => ({
      place: "house", subj: [], door: 1, porch: 1, people: [],
      props: <Suitcase p={CASE_P} r={[0, 0.3, 0]} />,
      cats: [{ c: catPorch({ headPitch: -0.45 + 0.1 * ss(0.3, 0.6, c.tau), tailSwish: Math.sin(c.t * 3) }), face: c.tau > 0.55 && c.tau < 0.68 ? "blink" : "stare" }],
    }),
    lens: () => ({ fit: [-30, -6, 34], pts: [...catBox(catPorch()), [CASE_P[0], CASE_P[1] + 0.4, CASE_P[2]]], o: { pad: 0.7, face: 0.5, push: 0.12, follow: false } }),
    dof: 2.2,
  },
  S26: {
    stage: (c) => {
      const pt = ss(0, 0.25, c.tau);
      return { place: "house", subj: ["lb"], door: 1, porch: 1, people: [lbPorch(c.t, "sad", { armL: lerp(0.3, 1.55, pt), outL: -0.15, headPitch: 0.3 }), meDoor(c.t, "shock", { headPitch: -0.35 })], props: <Suitcase p={CASE_P} r={[0, 0.3, 0]} /> };
    },
    lens: (c, s) => ({ fit: [-50, -2, 38], pts: upperOf(who(s, "lb")), o: { pad: 0.78, face: 0.5, push: 0.12, follow: false } }),
  },
  S27: {
    stage: (c) => {
      const slide = ss(0.1, 0.55, c.tau);
      return {
        place: "house", subj: ["me", "lb"], door: 1, porch: 1, marks: [{ who: "me", kind: "!", at: 0.45, dur: 0.6 }],
        people: [lbPorch(c.t, "sad", { pitch: 0.35 * Math.sin(slide * PI), armL: lerp(0.3, 0.9, slide), outL: 0.1 }), meDoor(c.t, "shock", { headPitch: -0.2, armL: 1.6, armR: 1.6, outL: 0.5, outR: 0.5 })],
        props: <Suitcase p={[lerp(CASE_P[0], ME_DOOR[0] + 0.35, slide), DECK, lerp(CASE_P[2], ME_DOOR[1] + 0.5, slide)]} r={[0, 0.3 + 0.4 * slide, 0]} />,
        cats: [{ c: catPorch({ headYaw: 0.3 }), face: "smug" }],
      };
    },
    lens: (c, s) => ({ fit: [-20, 10, 46], pts: [...headOf(who(s, "lb")), ...headOf(who(s, "me")), ...catBox(catPorch())], o: { pad: 0.82, face: 0.5, push: 0.08, follow: false } }),
  },
  S28: {
    stage: (c) => ({ place: "house", subj: ["lb"], door: 1, porch: 1, marks: [{ who: "lb", kind: "sweat", at: 0.2, dur: 0.8 }], people: [lbPorch(c.t, "sad", { headPitch: 0.1 - 0.15 * ss(0.4, 0.9, c.tau), headYaw: -0.1 })] }),
    lens: (c, s) => ({ fit: [-60, 0, 30], pts: headOf(who(s, "lb")), o: { pad: 0.88, face: 0.5, push: 0.14, follow: false } }),
    dof: 2.2,
  },
  S29: {
    stage: (c) => {
      const pat = 0.1 * Math.max(0, Math.sin(c.tau * 14)) * ss(0.2, 0.4, c.tau);
      return {
        place: "house", subj: ["lb", "me"], soft: ["lb|me"], door: 1, porch: 1,
        people: [lbPorch(c.t, "happy", { armL: 1.25 + pat, outL: -0.1, headPitch: 0.35 + 0.1 * Math.sin(c.t * 9) }), meDoor(c.t, "sad", { headPitch: -0.3 })],
        props: <Suitcase p={[ME_DOOR[0] + 0.35, DECK, ME_DOOR[1] + 0.5]} r={[0, 0.7, 0]} />,
        cats: [{ c: catPorch(), face: "bored" }],
      };
    },
    lens: (c, s) => ({ fit: [-30, 6, 42], pts: [...headOf(who(s, "lb")), ...headOf(who(s, "me"))], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S30: {
    stage: (c) => {
      const a = W("lb", LEBRON, S_LB, LBH.x + 1.2, 1.4, PI / 2, c.t, SHOTS[shotIndexAt(Math.round(c.t * 30))].t, 4.6, "shock", { armL: 0, armR: 0 });
      const k = Math.sin(c.t * 24);
      a.pose = { ...a.pose, legL: 0.95 * k, legR: -0.95 * k, armL: -1.0 * k, armR: 1.0 * k, pitch: 0.32 };
      return { place: "house", speed: [0, c.d], subj: ["lb"], people: [a], door: 1, porch: 1 };
    },
    lens: (c, s) => { const x = who(s, "lb").pose.x; return { pos: [x + 2.4, 1.2, 1.4 + 2.6], look: [x - 0.1, 1.15, 1.4], fov: 46, face: 0.5, push: 0.0 }; },
  },
  S31: {
    stage: (c) => ({
      place: "house", door: 1, porch: 1, subj: ["me"], marks: [{ who: "me", kind: "sweat", at: 0.4, dur: 0.7 }],
      people: [meDoor(c.t, "sad", { headYaw: 0.75 - 0.25, headPitch: 0.05 })],
      props: <Suitcase p={[ME_DOOR[0] + 0.35, DECK, ME_DOOR[1] + 0.5]} r={[0, 0.7, 0]} />,
      cats: [{ c: catPorch({ yaw: -0.2, headPitch: 0, headYaw: 0.5 }), face: "smug" }],
    }),
    lens: (c, s) => ({ fit: [-25, 8, 42], pts: [...headOf(who(s, "me")), ...catBox(catPorch())], o: { pad: 0.78, face: 0.5, push: 0.08, follow: false } }),
  },
  // ---------------------------------------------------------------- my living room
  S32: {
    stage: (c) => ({
      place: "homeDay", subj: ["me"],
      people: [meLR(c.t, "curious", { headPitch: 0.25 })],
      cats: [{ c: { ...CAT_T, yaw: faceTo(CAT_T.x, CAT_T.z, ME_LR[0], ME_LR[1]), headPitch: -0.2 }, face: "stare" }],
      props: <JuiceBox p={[EDGE - 0.22, TOP, TB.p[2] + 0.1]} r={[0, 0.4, 0]} s={1.2} />,
    }),
    lens: (c, s) => ({ fit: [-45, 12, 40], pts: [...headOf(who(s, "me")), ...catBox(CAT_T)], o: { pad: 0.8, face: 0.5, push: 0.1, follow: false } }),
  },
  S33: {
    stage: (c) => {
      const push = ss(0.25, 1.1, c.tau);
      const paw = 0.5 + 0.5 * Math.sin(Math.min(PI, c.tau * 3));
      return {
        place: "homeDay", subj: [], people: [],
        cats: [{ c: { ...CAT_T, yaw: PI / 2, headPitch: 0.25, paw: 0.4 + 0.6 * paw, lookX: 0.4 }, face: c.tau > 0.7 ? "smug" : "stare" }],
        props: <JuiceBox p={[EDGE - 0.22 + 0.17 * push, TOP, TB.p[2] + 0.1]} r={[0, 0.4, 0]} s={1.2} />,
      };
    },
    lens: () => ({ fit: [8, 12, 32], pts: [...catBox(CAT_T), [EDGE, TOP, TB.p[2] + 0.1], [EDGE, TOP + 0.25, TB.p[2] + 0.1]], o: { pad: 0.72, face: 0.5, push: 0.12, follow: false } }),
    dof: 2.2,
  },
  S34: {
    stage: (c) => {
      const f = Math.max(0, c.tau - 0.05);
      const y = Math.max(0, TOP - 4.9 * f * f);
      const land = TOP - 4.9 * f * f <= 0;
      return {
        place: "homeDay", subj: ["me"], marks: [{ who: "me", kind: "!", at: 0.3, dur: 0.7 }],
        people: [meLR(c.t, "shock", { armL: 2.2, armR: 2.2, outL: 0.4, outR: 0.4, headPitch: 0.3 })],
        cats: [{ c: { ...CAT_T, yaw: PI / 2 + 0.2, headYaw: 0.5, headPitch: 0.15 }, face: "smug" }],
        props: <JuiceBox p={[EDGE + 0.08 + 0.12 * Math.min(f, 0.3), y, TB.p[2] + 0.1]} r={land ? [0, 0.4, PI / 2] : [0, 0.4, -6 * f]} s={1.2} />,
      };
    },
    lens: (c, s) => ({ fit: [-45, 6, 42], pts: [...headOf(who(s, "me")), ...catBox(CAT_T), [EDGE + 0.15, 0, TB.p[2] + 0.1]], o: { pad: 0.82, face: 0.5, push: 0.1, follow: false } }),
  },
  // ---------------------------------------------------------------- the tuna
  S35: {
    stage: (c) => {
      const up = ss(0, 0.3, c.tau);
      const a = P("me", ME, S_ME, 0.3, 1.3, 0.2, c.t, "sly", { armR: lerp(0.6, 2.6, up), outR: 0.1, held: tunaHeld(1.1) });
      return { place: "parkDay", subj: ["me"], people: [a], props: <Sparks c={heldWorld(a.pose, "R", S_ME, [0, 0.05, 0])} u={(c.tau - 0.3) / 0.6} r={0.22} n={6} s={0.6} /> };
    },
    lens: (c, s) => ({ fit: [12, 6, 38], pts: [...headOf(who(s, "me")), heldWorld(who(s, "me").pose, "R", S_ME, [0, 0.08, 0])], o: { pad: 0.78, face: 0.5, push: 0.1, follow: false } }),
  },
  S36: {
    stage: (c) => {
      const down = ss(0.05, 0.45, c.tau);
      return {
        place: "parkDay", subj: ["mail"], marks: [{ who: "mail", kind: "?", at: 0.4, dur: 0.6 }],
        people: [
          P("mail", MAILMAN, SIZE.adult, MAIL_E[0], MAIL_E[1], 0.2, c.t, "curious", { headPitch: 0.4, armL: 0.3, armR: 0.3, outL: 0.05, outR: 0.05 }),
          P("me", ME, S_ME, 1.0, 0.72, faceTo(1.0, 0.72, TUNA_E[0], TUNA_E[2]), c.t, "sly", { pitch: 0.45 * down, armR: 1.1, outR: 0.0, held: down < 0.85 ? tunaHeld(1.1) : undefined }),
        ],
        props: down >= 0.85 ? <Tuna p={TUNA_E} /> : null,
      };
    },
    lens: (c, s) => ({ fit: [30, 8, 42], pts: [...headOf(who(s, "mail")), ...headOf(who(s, "me")), TUNA_E], o: { pad: 0.8, face: 0.5, push: 0.08, follow: false } }),
  },
  S37: {
    stage: (c) => ({
      place: "parkDay", subj: [],
      people: [P("mail", MAILMAN, SIZE.adult, MAIL_E[0], MAIL_E[1], 0.2, c.t, "joy", { headPitch: 0.45, headYaw: lerp(-0.4, 0.4, c.u) })],
      props: <Tuna p={TUNA_E} />,
      cats: [CAT_E(c.t, SHOTS[shotIndexAt(Math.round(c.t * 30))].t)],
    }),
    lens: () => ({ pos: [0.35, 0.4, 4.0], look: [0.0, 0.45, 1.6], fov: 52, face: 0.5, push: 0.06 }),
  },
  S38: {
    stage: (c) => {
      const t0 = SHOTS[shotIndexAt(Math.round(c.t * 30))].t - 1.4;
      return {
        place: "parkDay", subj: ["me"],
        people: [P("me", ME, S_ME, ME_E[0], ME_E[1], -0.1, c.t, "sad", { headPitch: 0.4, armL: 0.04, armR: 0.04 }), P("mail", MAILMAN, SIZE.adult, MAIL_E[0], MAIL_E[1], 0.2, c.t, "sad", { headYaw: 0.5, headPitch: 0.3 })],
        props: <Tuna p={TUNA_E} />,
        cats: [CAT_E(c.t, t0)],
      };
    },
    lens: (c, s) => ({ fit: [16, 6, 42], pts: [...headOf(who(s, "me")), ...catBox({ x: ME_E[0], z: ME_E[1] + 0.3, yaw: 0, gy: 0.05, sit: 1 })], o: { pad: 0.78, face: 0.5, push: 0.1, follow: false } }),
  },
  S39: {
    stage: (c) => {
      const cat: CatPose = { x: ME_E[0], z: ME_E[1] + 0.3, yaw: 0.1, gy: 0.05, sit: 1, headPitch: -0.12, tailUp: 0.5, tailSwish: Math.sin(c.t * 2) };
      const face: CatFace = c.tau > 0.45 && c.tau < 0.68 ? "blink" : "stare";
      return { place: "parkDay", subj: ["me"], people: [P("me", ME, S_ME, ME_E[0], ME_E[1], -0.1, c.t, "sad", { headPitch: 0.35, armL: 0.04, armR: 0.04 })], cats: [{ c: cat, face }] };
    },
    lens: (c, s) => ({ fit: [6, 2, 34], pts: [...headOf(who(s, "me")), ...catBox({ x: ME_E[0], z: ME_E[1] + 0.3, yaw: 0, gy: 0.05, sit: 1 })], o: { pad: 0.84, face: 0.5, push: 0.14, follow: false } }),
    dof: 2.2,
  },
};
export const SPEC_IDS = Object.keys(SPECS);

// ------------------------------------------------------------------ the composition
export const shotIndexAt = (n: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (n >= Math.round(SHOTS[k].t * FPS)) i = k;
  return i;
};
const ACCENTS = new Set(["lebron's", "me", "worst", "tuna", "shoe", "best", "friend", "yours", "table", "again"]);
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
  else if (stg.place === "house") set = <NightStreet t={t} skip={[1]} porch={[1, 0, 0, 1]}><LeBronHouse t={t} open={stg.door ?? 0} porch={stg.porch ?? 1} party={0} />{world}{cats}</NightStreet>;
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
