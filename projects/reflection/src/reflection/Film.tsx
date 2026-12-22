// "The Reflection": 33 shots, hard cuts on the words (plan.gen.ts, locked to the 1.2x voice), a push-in inside every
// shot. Each shot stages its actors as pure functions of the time inside the shot (tau) and frames them with a lens.
// The bathroom mirror is a hole with the room built again behind it (bathroom.tsx): mirror-world actors are given in
// real coordinates in stage.mirror; a reflection out in the world is drawn flipped (flip: true).
// LOOP: S34 ends on the exact first frame of S01: the swapped Mira on the mirror-side sink, about to climb out, while
// the reflection (now "Mira") watches. So the first shot of the film is, on a rewatch, the ending.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SUB, subFrame, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import type { Chunk } from "../engine/core/captions";
import { PopCaptions } from "../library/PopCaptions";
import { Blocky } from "../blocky/Blocky";
import type { Held, Look } from "../blocky/Blocky";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { ss } from "../blocky/motion";
import { base, blinkAt, facePoint, sit, walk } from "../library/characters";
import { alivePose } from "../library/acting";
import { Fit } from "../library/fit";
import type { FitOpts } from "../library/fit";
import { DURATION, FX, SHOTS, WORDS } from "../plan.gen";
import { DAD, MIRA, MIRA_PJ, MOM, PHOTOGRAPHER, REFL_KIDS, REFLECTION, SCALE, TEACHER } from "./cast";
import { moodOf } from "./moods";
import { DINNER, DinnerTable, HALLMIRROR, HOME, Home } from "./sets";
import { BATH, Bathroom } from "./bathroom";
import { CLASS, Classroom, GYM, Gym, TestPaper } from "./school";
import { NB, nb, Neighbourhood } from "./neighbourhood";
import { Dog } from "./dog";
import { Flipped } from "./CastSheet";

export const FILM_FRAMES = DURATION;
const FPS = 30;
const A = SCALE.adult, K = SCALE.kid;

// ------------------------------------------------------------------ actors
type Item = { key: string; look: Look; pose: Pose; emo: Emotion; s: number; held?: Held; seed: number; flip?: boolean; closed?: boolean };
const stand = (key: string, look: Look, x: number, z: number, yaw: number, s: number, t: number, o: Partial<Pose> = {}, emo: Emotion = "happy", seed = 1, held?: Held, flip = false): Item =>
  ({ key, look, pose: alivePose(base(x, z, yaw, s, o), t, seed), emo, s, held, seed, flip });
const seated = (key: string, look: Look, x: number, z: number, yaw: number, s: number, t: number, o: Partial<Pose> = {}, emo: Emotion = "happy", seed = 1, y = 0, flip = false, held?: Held): Item => {
  const p = sit(x, z, yaw, o);
  return { key, look, pose: alivePose({ ...p, y: p.y * s + y }, t, seed, 0.6), emo, s, held, seed, flip };
};
const walker = (key: string, look: Look, x0: number, z0: number, yaw: number, t: number, t0: number, v: number, s: number, o: Partial<Pose> = {}, emo: Emotion = "happy", seed = 1, flip = false, held?: Held): Item =>
  ({ key, look, pose: walk(x0, z0, yaw, t, t0, v, s, o), emo, s, held, seed, flip });
const by = (s: Stage, k: string) => (s.actors.find((a) => a.key === k) ?? s.mirror?.find((a) => a.key === k))!;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const keysAt = (k: [number, number][], u: number) => {
  if (u <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (u <= k[i][0]) { const w = (u - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return lerp(k[i - 1][1], k[i][1], w * w * (3 - 2 * w)); }
  return k[k.length - 1][1];
};

/** climbing through the bathroom mirror toward the room (+z), u: -1 walks up to the mirror-side sink, 0 crouched on
 *  it (the loop frame), 0.45 on the real sink, 1 down on the bath mat. Mirror-handed: draw it with flip. */
const climb = (u: number, t: number, s = K): Pose => {
  const z = keysAt([[-1, -2.75], [-0.35, -2.42], [-0.15, -2.36], [0, -1.9], [0.45, -1.3], [0.72, -0.86], [0.85, -0.62], [1, -0.45]], u);
  const feet = keysAt([[-0.35, 0], [-0.15, 0.95], [0, 0.9], [0.45, 0.9], [0.62, 0.98], [0.72, 0.92], [0.86, 0], [1, 0]], u);
  const pitch = keysAt([[-0.35, 0], [-0.15, 0.45], [0, 0.5], [0.45, 0.45], [0.7, 0.25], [0.85, 0.12], [1, 0]], u);
  const reach = keysAt([[-0.4, 0.1], [-0.15, 1.6], [0, 2.15], [0.18, 1.5], [0.45, 1.2], [0.75, 0.6], [1, 0.15]], u); // palms up beside her face on the glass at u = 0
  const stride = u < -0.35 ? Math.sin(t * 9) * 0.35 : 0;
  const spread = keysAt([[-0.3, 0.15], [0, 0.42], [0.2, 0.15]], u);
  const p = base(BATH.mirror.x, z, 0, s, { pitch, legL: pitch + stride, legR: pitch - stride, armL: reach, armR: reach, outL: spread, outR: spread, headPitch: -0.7 * pitch });
  return { ...p, y: p.y + feet - 0.1 * pitch };
};
// the bathroom spots: at the sink (facing the glass) and beside it (watching the climb)
const [SX, , SZ] = BATH.stand;
const SEAT = 0.43; // seated() y: the classroom chair top (0.44) + the leg half-thickness (0.135) - the sit pose's own hip height (0.15)
const WATCH: [number, number, number] = [39.22, -0.32, 2.45];

// ------------------------------------------------------------------ props
const paper = (g: string): Held => ({ side: "R", node: <TestPaper p={[0, -0.02, 0.12]} r={[-0.25, 0, 0]} grade={g} s={1.1} /> });
const phone = (): Held => ({ side: "R", node: <mesh position={[0, 0.02, 0.05]}><boxGeometry args={[0.07, 0.14, 0.02]} /><meshStandardMaterial color="#1a1a22" /></mesh> });
const ballAt = (u: number): V3 => {
  // the jump shot: from the hands to the hoop in 0.55 s, then down through the net
  const a: V3 = [102.85, 1.45, -1], h: V3 = [GYM.hoop[0] - 0.05, GYM.hoop[1] + 0.05, GYM.hoop[2]];
  if (u < 0) return a;
  if (u < 1) return [lerp(a[0], h[0], u), lerp(a[1], h[1], u) + 1.1 * Math.sin(Math.PI * u), lerp(a[2], h[2], u)];
  return [h[0], h[1] - 2.2 * (u - 1), h[2]];
};
// ------------------------------------------------------------------ framing helpers
const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const body = (a: Item): V3[] => { const p = a.pose, s = a.s; const g = p.y - 0.54 * s; return box([p.x - 0.32 * s, Math.max(0, g), p.z - 0.3 * s], [p.x + 0.32 * s, p.y + 0.86 * s, p.z + 0.3 * s]); };
const upper = (a: Item): V3[] => { const p = a.pose, s = a.s; return box([p.x - 0.32 * s, p.y + 0.1 * s, p.z - 0.25 * s], [p.x + 0.32 * s, p.y + 0.86 * s, p.z + 0.25 * s]); };
const head = (a: Item): V3[] => { const f = facePoint(a.pose, a.s), r = 0.17 * a.s; return box([f[0] - r, f[1] - r * 1.1, f[2] - r], [f[0] + r, f[1] + r * 1.2, f[2] + r]); };
const around = (c: V3, r: number): V3[] => box([c[0] - r, c[1] - r, c[2] - r], [c[0] + r, c[1] + r, c[2] + r]);
export const flat = (a: Item): V3[] => { const p = a.pose, s = a.s; return box([p.x - 0.35 * s, 0, p.z - 1.0 * s], [p.x + 0.35 * s, 0.4 * s, p.z + 0.6 * s]); };


// ------------------------------------------------------------------ the shots
type Ctx = { t: number; tau: number; d: number; u: number };
type Place = "bath" | "home" | "dinner" | "hood" | "class" | "gym";
type Stage = { place: Place; actors: Item[]; mirror?: Item[]; ripples?: [number, number, number][]; light?: number; dog?: { p: V3; yaw: number; growl: number }; ball?: V3; flash?: number; papers?: Record<number, string>; leaves?: V3 };
type Lens = { cam: Cam } | { pos: V3; look: V3; fov: number; face?: number; push?: number } | { fit: [number, number, number]; pts: V3[]; o?: FitOpts };
type Shot = { stage: (c: Ctx) => Stage; lens: (c: Ctx, s: Stage) => Lens; dof?: number };

const fitHead = (k: string, az = 0, el = 4, fov = 30, push = 0.1, pad = 0.55): Shot["lens"] => (_c, s) => ({ fit: [az, el, fov], pts: head(by(s, k)), o: { pad, face: 0.4, push } });
const fitUpper = (keys: string[], az = 0, el = 6, fov = 38, push = 0.08, pad = 0.7): Shot["lens"] => (_c, s) => ({ fit: [az, el, fov], pts: keys.flatMap((k) => upper(by(s, k))), o: { pad, face: 0.42, push } });
const fitBody = (keys: string[], az = 0, el = 8, fov = 44, push = 0.06, pad = 0.78, extra: V3[] = []): Shot["lens"] => (_c, s) => ({ fit: [az, el, fov], pts: [...keys.flatMap((k) => body(by(s, k))), ...extra], o: { pad, face: 0.45, push } });
const fitAt = (c: V3, r: number, az = 0, el = 25, fov = 34, push = 0.12): Shot["lens"] => () => ({ fit: [az, el, fov], pts: around(c, r), o: { pad: 0.6, face: 0.5, push } });
const at = (pos: V3, look: V3, fov: number, push = 0.06): Shot["lens"] => () => ({ pos, look, fov, push });

/** loop time: the last seconds run as negative time, so S34's last frame is t = 0 (idle sway and blinks match S01) */
const lt = (t: number) => (t > DURATION / FPS - 4 ? t - DURATION / FPS : t);
const END = DURATION / FPS;
// the loop frame (S01 start = S34 end): the reflection-as-Mira watches; the swapped Mira crouches on the mirror-side sink
const LOOP_LENS: { pos: V3; look: V3; fov: number } = { pos: [41.3, 1.55, 1.95], look: [39.85, 1.2, -1.3], fov: 50 };
// THE HOOK. Frame 0: an extreme close-up of the glass, the swapped Mira pressed against it from inside, palms flat,
// ripples running out from her hands. At HOOK.breach she bursts through toward the lens (punch + shake + hit) and the
// camera crashes back to the bathroom. S34 pushes in along the same path, so its last frame is frame 0.
// s = loop time from S01's start (negative inside S34).
const HOOK = { hold: 0.16, breach: 0.2, lunge: 0.34, out: 1.5 };
const easeOut3 = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const hookU = (s: number, d34: number) => {
  if (s < 0) return Math.max(-1, Math.min(0, s / Math.max(0.5, d34)));
  if (s < HOOK.hold) return 0;
  const a = (s - HOOK.hold) / HOOK.lunge;
  if (a < 1) return 0.42 * easeOut3(a);
  return Math.min(0.88, 0.42 + 0.36 * ((s - HOOK.hold - HOOK.lunge) / 1.1));
};
const HOOK_CLOSE = { pos: [40.0, 1.97, -0.78] as V3, look: [40.0, 1.95, -1.6] as V3, fov: 46 }; // eye level with her face at the glass
const hookCam = (s: number): { pos: V3; look: V3; fov: number; push: number } => {
  const C = HOOK_CLOSE;
  if (s < HOOK.breach) {
    // the push-in: fast from the middle of the room, slowing onto the glass, still creeping at frame 0
    const x = Math.min(1, (HOOK.breach - s) / 1.55);
    const d = 1.9 * x * x; // one curve across the seam: no jump between S34's last frame and frame 0
    return { pos: [C.pos[0] + 0.25 * x * x, C.pos[1] - 0.05 * x * x, C.pos[2] + d], look: C.look, fov: C.fov + 8 * x * x, push: 0 };
  }
  // the crash back: out to the bathroom, the watcher with the bag entering frame left
  const w = easeOut3((s - HOOK.breach) / HOOK.out);
  const L = LOOP_LENS;
  const mix = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] + (b[2] - a[2]) * w];
  return { pos: mix(C.pos, L.pos), look: mix(C.look, L.look), fov: C.fov + (L.fov - C.fov) * w, push: 0 };
};
/** glass ripples: rings on the mirror, [x, y, age 0..1] */
const hookRipples = (s: number): [number, number, number][] => {
  const out: [number, number, number][] = [];
  const palms: [number, number][] = [[39.74, 2.0], [40.26, 2.0]];
  // small rings from the palms while she presses (the last 0.5 s of S34 and the hold), one big ring at the breach
  for (let k = 0; k < 4; k++) {
    const t0 = -0.5 + k * 0.17;
    const a = (s - t0) / 0.5;
    if (a > 0 && a < 1) palms.forEach(([x, y]) => out.push([x, y, a * 0.45]));
  }
  const b = (s - HOOK.breach) / 0.45;
  if (b > 0 && b < 1) out.push([40.0, 1.95, b]);
  return out;
};
const loopStage = (c: Ctx, u: number): Stage => {
  const t = lt(c.t);
  const w = stand("watch", REFLECTION, WATCH[0], WATCH[1], WATCH[2], K, t, { armL: 0.25, armR: 0.25 }, "happy", 3, undefined, true);
  return {
    place: "bath",
    actors: [w, { key: "mira", look: MIRA, pose: climb(u, t), emo: (c.t > END - 4 ? c.t - END : c.t) < HOOK.breach ? "shock" : "curious", s: K, seed: 4, flip: true }],
    mirror: [{ ...w, key: "watchM", flip: false }],
    ripples: hookRipples(c.t > END - 4 ? c.t - END : c.t),
  };
};
// at the dinner table
const seatAt = (k: string, s: number, t: number, o: Partial<Pose> = {}, seed = 1): Pose => {
  const [x, z, yaw] = DINNER.seats[k];
  return alivePose({ ...sit(x + 0.04 * Math.sin(yaw), z + 0.04 * Math.cos(yaw), yaw, o), y: 0.405 + 0.135 * s }, t, seed, 0.6);
};
const dinnerStage = (c: Ctx, reflEmo: Emotion = "sly"): Stage => {
  const [mx, , mz] = HALLMIRROR.inside;
  const eat = 0.9 + 0.25 * Math.max(0, Math.sin(c.t * 3));
  return {
    place: "dinner",
    actors: [
      { key: "mom", look: MOM, pose: seatAt("left", A, c.t, { armL: 0.9, armR: eat }, 1), emo: "joy", s: A, seed: 1 },
      { key: "dad", look: DAD, pose: seatAt("right", A, c.t, { armL: eat, armR: 0.9 }, 2), emo: "happy", s: A, seed: 2 },
      { key: "refl", look: REFLECTION, pose: seatAt("head", K, c.t, { armL: 0.9, armR: 0.9 }, 3), emo: reflEmo, s: K, seed: 3, flip: true },
      stand("mira", MIRA, mx - 0.22, mz + 0.05, -Math.PI / 2, K, c.t, { armL: 1.5 + 0.08 * Math.sin(c.t * 11), armR: 1.5 + 0.08 * Math.sin(c.t * 12), outL: 0.25, outR: 0.25 }, "sad", 4, undefined, true),
    ],
  };
};
const reflWalkers = (t: number, t0: number, list: [number, number, number][], skip = -1): Item[] =>
  list.map(([x, z, yaw], i) => (i === skip ? null : walker(`k${i}`, REFL_KIDS[i % REFL_KIDS.length], x, z, yaw, t, t0, 0.95 + (i % 3) * 0.08, K, {}, "happy", 30 + i, true))).filter(Boolean) as Item[];

const SPECS: Record<string, Shot> = {
  // ================================================================ the rule
  S01: { stage: (c) => loopStage(c, hookU(c.tau, SHOTS[SHOTS.length - 1].end - SHOTS[SHOTS.length - 1].t)), lens: (c) => hookCam(c.tau) },
  S02: {
    stage: (c) => ({
      place: "hood",
      actors: [
        walker("refl", REFLECTION, NB.mira.door[0], NB.mira.door[2] + 0.9, 0.05, c.t, SHOTS[1].t, 1.15, K, {}, "happy", 3, true),
        stand("mira", MIRA_PJ, NB.mira.door[0] - 0.05, NB.mira.door[2] + 0.25, 0.15, K, c.t, {}, "happy", 4),
      ],
      leaves: [NB.mira.door[0] + 1, 0, NB.mira.door[2] + 3],
    }),
    lens: at([NB.mira.door[0] - 1.9, 1.15, NB.mira.door[2] + 4.4], [NB.mira.door[0] + 0.1, 1.1, NB.mira.door[2] + 1.0], 50),
  },
  S03: {
    stage: (c) => {
      const m = stand("mira", MIRA_PJ, SX - 0.1, SZ - 0.28, Math.PI, K, c.t, { pitch: 0.12 }, "curious", 4);
      return { place: "bath", actors: [m], mirror: [{ ...m, key: "mirM", look: REFLECTION, emo: "happy" }] };
    },
    lens: at([SX + 0.55, 1.36, SZ + 0.05], [SX - 0.05, 1.3, BATH.glassZ], 44, 0.1),
  },
  S04: {
    stage: (c) => ({
      place: "bath",
      actors: [
        { key: "refl", look: REFLECTION, pose: climb(Math.min(1, -0.05 + c.tau / 1.15), c.t), emo: "happy", s: K, seed: 3, flip: true },
        stand("mira", MIRA_PJ, WATCH[0], WATCH[1], WATCH[2], K, c.t, {}, "happy", 4),
      ],
    }),
    lens: at([41.3, 1.5, 1.85], [39.85, 1.15, -1.2], 52),
  },
  S05: {
    stage: (c) => ({
      place: "hood",
      actors: reflWalkers(c.t, SHOTS[4].t, [
        [196.1, 1.5, Math.PI], [203.9, 0.5, Math.PI], [196.1, -2.5, Math.PI], [203.9, -4.0, Math.PI], [196.3, -6.5, Math.PI], [203.7, -8.5, Math.PI],
        [190.5, -3.9, Math.PI / 2], [187.5, -3.7, Math.PI / 2], [209.5, -3.9, -Math.PI / 2], [212.5, -3.7, -Math.PI / 2], [190, 3.9, Math.PI / 2], [210.5, 3.9, -Math.PI / 2],
      ]),
      leaves: nb(2, 2),
    }),
    lens: at(nb(7.5, 7.5, 3.0), nb(-1, -8, 1.0), 54, 0.04),
  },
  S06: {
    stage: (c) => ({
      place: "class",
      papers: {},
      actors: CLASS.desks.map(([x, z], i) =>
        seated(i === 3 ? "refl" : `k${i}`, i === 3 ? REFLECTION : REFL_KIDS[i % REFL_KIDS.length], x, z + 0.52, Math.PI, K, c.t, { armL: 1.0, armR: 1.0, outL: -0.28, outR: -0.28 }, "happy", 10 + i, SEAT, true)),
    }),
    lens: at([80.6, 2.05, -3.0], [80, 1.25, 0.9], 58, 0.05),
  },
  S07: {
    stage: (c) => ({
      place: "class",
      actors: [
        seated("refl", REFLECTION, CLASS.desks[3][0], CLASS.desks[3][1] + 0.52, Math.PI, K, c.t, { armL: 1.0, armR: 1.0, outL: -0.28, outR: -0.28 }, "happy", 3, SEAT, true),
        seated("k4", REFL_KIDS[1], CLASS.desks[6][0], CLASS.desks[6][1] + 0.52, Math.PI, K, c.t, { armL: 1.0, armR: 1.0, outL: -0.28, outR: -0.28 }, "happy", 12, SEAT, true),
        stand("teacher", TEACHER, CLASS.desks[3][0] + 0.85, CLASS.desks[3][1] - 0.75, -0.55, A, c.t, {}, "shock", 20),
      ],
    }),
    lens: at([79.55, 1.6, -2.5], [80.15, 1.3, -0.7], 52, 0.07),
  },
  S08: {
    stage: (c) => ({
      place: "hood",
      actors: reflWalkers(c.t, SHOTS[7].t, [[188, -3.9, Math.PI / 2], [190.5, -3.7, Math.PI / 2], [193, -3.9, Math.PI / 2], [185, -4.0, Math.PI / 2], [195.5, 3.9, -Math.PI / 2], [199, 3.7, -Math.PI / 2], [202.5, 3.9, -Math.PI / 2]]),
      leaves: nb(-8, -3),
    }),
    lens: at(nb(-15.5, -1.2, 1.5), nb(-4, -4.6, 1.15), 48, 0.05),
  },
  S09: {
    stage: (c) => ({ place: "home", actors: [seated("mira", MIRA_PJ, HOME.couch.p[0] - 0.3, HOME.couch.p[2] + 0.12, 0.2, K, c.t, { armR: 1.3, armL: 0.6, headPitch: 0.3, pitch: -0.2 }, "joy", 4, HOME.seat + 0.04, false, phone())] }),
    lens: fitBody(["mira"], 20, 10, 44, 0.07, 0.75),
  },
  S11: {
    stage: (c) => ({
      place: "class",
      papers: { 3: " " },
      actors: [seated("refl", REFLECTION, CLASS.desks[3][0], CLASS.desks[3][1] + 0.52, Math.PI, K, c.t, { armR: 1.05 + 0.07 * Math.sin(c.t * 31), outR: 0.05 + 0.08 * Math.sin(c.t * 23), armL: 0.9, headPitch: 0.45 }, "sly", 3, SEAT, true)],
    }),
    lens: fitAt([CLASS.desks[3][0], 1.3, CLASS.desks[3][1] + 0.25], 0.45, 200, 25, 38, 0.12),
  },
  S12: {
    stage: (c) => {
      const jump = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (c.tau - 0.02) / 0.42))));
      const p = base(102.6, -1, Math.PI / 2, K, { armL: 2.6 - 0.6 * ss(0.2, 0.4, c.tau), armR: 2.6 - 0.6 * ss(0.2, 0.4, c.tau), headPitch: -0.3 });
      return { place: "gym", ball: ballAt((c.tau - 0.12) / 0.48), actors: [{ key: "refl", look: REFLECTION, pose: { ...p, y: p.y + 0.35 * jump }, emo: "joy", s: K, seed: 3, flip: true }] };
    },
    lens: at([101.5, 1.25, 2.3], [103.5, 1.85, -1.0], 56, 0.08),
  },
  S13: {
    stage: (c) => ({
      place: "gym",
      flash: c.tau < 0.04 ? 0 : Math.exp(-(c.tau - 0.04) * 6),
      actors: [
        seated("refl", REFLECTION, GYM.stool[0], GYM.stool[2] + 0.05, 0, K, c.t, { armL: 0.5, armR: 0.5 }, "joy", 3, 0.525, true),
        stand("photo", PHOTOGRAPHER, GYM.camera[0] + 0.05, GYM.camera[2] + 0.45, Math.PI, A, c.t, { armL: 1.3, armR: 1.3 }, "happy", 10),
      ],
    }),
    lens: at([101.45, 1.6, -2.4], [100, 1.35, -5.7], 42, 0.08),
  },
  // ================================================================ the weird part
  S14: {
    stage: (c) => ({ place: "home", actors: [seated("mira", MIRA_PJ, HOME.couch.p[0] - 0.3, HOME.couch.p[2] + 0.12, 0, K, c.t, { armR: 0.9, armL: 0.6 }, "sly", 4, HOME.seat, false, phone())] }),
    lens: fitHead("mira", 0, 3, 30, 0.1, 0.5),
  },
  S15: {
    stage: (c) => ({
      place: "home",
      actors: [
        stand("mom", MOM, -3.2, -2.45, Math.PI / 2, A, c.t, { armR: 1.1 }, "joy", 1),
        stand("refl", REFLECTION, -2.35, -2.45, -Math.PI / 2, K, c.t, { armR: 1.25 }, "happy", 3, paper("A+"), true),
      ],
    }),
    lens: fitUpper(["mom", "refl"], 35, 6, 40, 0.08, 0.74),
  },
  S16: {
    stage: () => ({ place: "home", actors: [] }),
    lens: at([-1.75, 1.33, -1.8], [-1.75, 1.33, -3.16], 50, 0.1),
  },
  S17: {
    stage: (c) => ({
      place: "home",
      actors: [
        stand("mom", MOM, -3.55, -2.65, 0.95, A, c.t, {}, "joy", 1),
        stand("refl", REFLECTION, -2.75, -2.35, -1.75, K, c.t, { armR: 0.9 }, "sly", 3, undefined, true),
        walker("mira", MIRA_PJ, -0.6, -1.5, -Math.PI / 2, c.t, SHOTS[15].t, 0.7, K, {}, "curious", 4),
      ],
    }),
    lens: fitBody(["mom", "refl", "mira"], 12, 8, 46, 0.05, 0.8),
  },
  S18: {
    stage: (c) => ({ place: "home", actors: [stand("mom", MOM, -3.55, -2.65, 0.95, A, c.t, {}, "joy", 1), stand("refl", REFLECTION, -2.75, -2.35, -1.75, K, c.t, { armR: 0.9 }, "sly", 3, undefined, true)] }),
    lens: fitHead("mom", 55, 4, 32, 0.1, 0.52),
  },
  S19: {
    stage: (c) => ({ place: "home", dog: { p: [1.12, 0, -0.45], yaw: -Math.PI / 2, growl: 0 }, actors: [stand("refl", REFLECTION, 0.4, -0.6, 0.35, K, c.t, { headPitch: 0.35, armR: 0.5 }, "happy", 3, undefined, true)] }),
    lens: at([1.55, 0.95, 1.95], [0.65, 0.55, -0.5], 46, 0.07),
  },
  S20: {
    stage: (c) => ({
      place: "home",
      dog: { p: [0.1, 0, 0.0], yaw: 0, growl: Math.min(1, 0.4 + c.tau * 2) },
      actors: [
        stand("mira", MIRA_PJ, 0.1, 1.05 + 0.2 * ss(0.3, 1.4, c.tau), Math.PI + 0.6, K, c.t, { headPitch: 0.3 }, "shock", 4),
        stand("refl", REFLECTION, -0.9, -0.6, 0.5, K, c.t, {}, "sly", 3, undefined, true),
      ],
    }),
    lens: at([-3.4, 1.0, 0.8], [0.1, 0.8, 0.8], 50, 0.05),
  },
  // ================================================================ last Friday
  S21: {
    stage: (c) => ({ place: "hood", leaves: nb(5, -3), actors: [walker("refl", REFLECTION, 203.5, -3.9, Math.PI / 2, c.t, SHOTS[19].t, 1.0, K, {}, "sly", 3, true)] }),
    lens: (_c, s) => { const p = by(s, "refl").pose; return { pos: [p.x + 2.6, 1.0, -0.9], look: [p.x + 0.2, 1.0, -3.9], fov: 46, push: 0.05 }; },
  },
  S22: {
    stage: (c) => {
      const m = stand("mira", MIRA_PJ, WATCH[0], WATCH[1], 0.9, K, c.t, {}, "curious", 4);
      return { place: "bath", actors: [walker("refl", REFLECTION, 41.15, 1.6, -2.68, c.t, SHOTS[20].t, 0.95, K, {}, "happy", 3, true), m], mirror: [{ ...m, key: "mM" }] };
    },
    lens: at([40.9, 1.4, -1.1], [40.4, 1.0, 1.0], 54),
  },
  S23: {
    stage: (c) => {
      const m = stand("mira", MIRA_PJ, 39.5, -0.35, 0.55, K, c.t, {}, "sad", 4);
      return { place: "bath", light: 0.65, actors: [stand("refl", REFLECTION, 40.15, -0.55, -0.6, K, c.t, { armL: 0.05, armR: 0.05 }, "sly", 3, undefined, true), m], mirror: [{ ...m, key: "mM" }] };
    },
    lens: at([39.85, 1.3, 1.9], [39.8, 1.1, -0.45], 46, 0.08),
  },
  S24: {
    stage: (c) => ({
      place: "bath", light: 0.65,
      actors: [stand("refl", REFLECTION, 40.15, -0.55, -1.75, K, c.t, { armR: 1.25 }, "sly", 3, undefined, true), stand("mira", MIRA_PJ, 39.5, -0.35, 1.3, K, c.t, { armR: 1.15 }, "shock", 4)],
    }),
    lens: fitAt([39.83, 0.95, -0.45], 0.3, 8, 12, 34, 0.14),
  },
  S25: {
    stage: (c) => {
      const m = stand("mira", MIRA_PJ, SX - 0.05, SZ - 0.28, Math.PI, K, c.t, { pitch: 0.12 }, "shock", 4);
      return { place: "bath", light: 0.6, actors: [m, stand("refl", REFLECTION, SX + 0.58, SZ - 0.2, -2.6, K, c.t, { armL: 1.2 }, "sly", 3, undefined, true)], mirror: [{ ...m, key: "mM" }] };
    },
    lens: at([40.2, 1.95, 0.6], [40.0, 1.3, -1.6], 46, 0.08),
  },
  S26: {
    stage: (c) => {
      const u = Math.min(1, Math.max(0, c.tau / 0.6));
      const z = keysAt([[0, -0.83], [0.12, -0.86], [0.3, -1.3], [0.55, -1.95], [0.75, -2.4], [1, -2.55]], u), feet = keysAt([[0, 0], [0.12, 0.92], [0.7, 0.95], [0.9, 0], [1, 0]], u), pitch = keysAt([[0, 0.1], [0.3, 0.5], [0.7, 0.4], [1, 0]], u);
      const p = base(SX - 0.05, z, Math.PI, K, { pitch, legL: pitch, legR: pitch, armL: 1.5, armR: 1.5 });
      return { place: "bath", light: 0.6, actors: [{ key: "mira", look: MIRA_PJ, pose: { ...p, y: p.y + feet - 0.1 * pitch }, emo: "shock", s: K, seed: 4 }, stand("refl", REFLECTION, SX + 0.62, SZ - 0.15, -2.7, K, c.t, {}, "sly", 3, undefined, true)] };
    },
    lens: at([39.3, 1.5, 1.2], [40.0, 1.45, -1.9], 50, 0.06),
  },
  // ================================================================ the other side
  S27: {
    stage: (c) => ({
      place: "bath", light: 0.6,
      actors: [
        stand("mira", MIRA_PJ, SX, -2.55, Math.sin(c.t * 2.2) * 0.9, K, c.t, { headYaw: Math.sin(c.t * 3.1) * 0.4 }, "shock", 4, undefined, true),
        stand("refl", REFLECTION, SX + 0.3, SZ, Math.PI, K, c.t, {}, "sly", 3, undefined, true),
      ],
    }),
    lens: at([41.05, 1.45, -4.2], [40.0, 1.15, -1.2], 50, 0.05),
  },
  S28: {
    stage: (c) => ({
      place: "bath", light: 0.6,
      actors: [
        stand("mira", MIRA_PJ, SX - 0.05, -2.37, 0, K, c.t, { armL: 1.55, armR: 1.55, outL: 0.22, outR: 0.22, pitch: 0.06 }, "sad", 4, undefined, true),
        stand("refl", REFLECTION, SX + 0.35, SZ + 0.1, Math.PI, K, c.t, {}, "happy", 3, undefined, true),
      ],
    }),
    lens: at([40.45, 1.5, -3.05], [40.05, 1.25, 0.3], 50, 0.06),
  },
  S29: {
    stage: (c) => ({
      place: "bath", light: 0.6,
      actors: [stand("mira", MIRA_PJ, SX, -2.37, 0, K, c.t, { armL: 1.6 + 0.3 * Math.max(0, Math.sin(c.t * 13)), armR: 1.6 + 0.3 * Math.max(0, Math.sin(c.t * 13 + 1.6)), outL: 0.2, outR: 0.2 }, "shock", 4, undefined, true)],
    }),
    lens: at([SX + 0.15, 1.33, -0.75], [SX, 1.3, -2.2], 40, 0.1),
  },
  // ================================================================ dinner
  S30: { stage: (c) => dinnerStage(c), lens: at([1.25, 2.0, 0.9], [6.0, 1.2, 1.75], 58, 0.05) },
  S31: { stage: (c) => dinnerStage(c), lens: at([HALLMIRROR.inside[0] + 0.55, 1.72, HALLMIRROR.inside[2] - 0.3], [3.2, 1.15, 1.75], 46, 0.06) },
  S32: { stage: (c) => dinnerStage(c), lens: at([4.0, 1.55, 1.95], [2.5, 1.3, 1.7], 36, 0.1) },
  // ================================================================ tomorrow (and the loop)
  S33: {
    stage: (c) => ({
      place: "bath", light: 0.7,
      actors: [
        stand("refl", REFLECTION, SX + 0.05, SZ - 0.28, Math.PI, K, c.t, { pitch: 0.12 }, "sly", 3, undefined, true),
        stand("mira", MIRA, SX + 0.05, -2.37, 0, K, c.t, { armL: 1.45, armR: 1.45, outL: 0.25, outR: 0.25 }, "sad", 4, undefined, true),
      ],
    }),
    lens: at([39.45, 1.45, -0.3], [40.1, 1.3, -2.0], 46, 0.08),
  },
  S34: {
    stage: (c) => loopStage(c, hookU(c.t - END, c.d)),
    lens: (c) => hookCam(c.t - END), // the push-in onto the glass: its last frame is the hook's first
  },
};
// ------------------------------------------------------------------ gestures (pose-to-pose acting, the reference style)
type G = "shock" | "cover" | "facepalm" | "cheer" | "shrug" | "point" | "present" | "sob" | "hug" | "stop" | "laugh" | "wave" | "tap";
const GPOSE: Record<G, Partial<Record<"armL" | "armR" | "outL" | "outR" | "headPitch" | "headYaw" | "pitch" | "sway", number>>> = {
  shock: { armL: 2.55, armR: 2.55, outL: -0.42, outR: -0.42, headPitch: -0.15, pitch: -0.1 }, // hands to the cheeks
  cover: { armL: 2.3, armR: 2.3, outL: -0.55, outR: -0.55, headPitch: 0.05 }, // hands over the mouth
  facepalm: { armR: 2.6, outR: -0.55, headPitch: 0.32, pitch: 0.08 },
  cheer: { armL: 2.95, armR: 2.95, outL: 0.45, outR: 0.45, headPitch: -0.22 },
  shrug: { armL: 0.45, armR: 0.45, outL: 0.8, outR: 0.8, headPitch: 0.05, sway: 0.14 },
  point: { armR: 1.55, outR: 0.12 },
  present: { armL: 1.35, armR: 1.35, outL: -0.12, outR: -0.12, pitch: 0.08 },
  sob: { armL: 2.25, armR: 2.25, outL: -0.5, outR: -0.5, headPitch: 0.42, pitch: 0.16 },
  hug: { armL: 1.3, armR: 1.3, outL: -0.38, outR: -0.38, pitch: 0.12 },
  stop: { armL: 1.75, outL: 0.1 },
  laugh: { armL: 0.6, armR: 0.6, outL: -0.25, outR: -0.25, headPitch: -0.3, pitch: -0.12 },
  wave: { armR: 2.75, outR: 0.3 },
  tap: { armR: 1.62, outR: -0.08, pitch: 0.12 }, // knuckles to the glass
};
/** blend a pose to a gesture: a small dip the other way (anticipation), a fast move that overshoots, then a lively hold
 * (shock trembles, cheer pumps, sob shakes, laugh bounces). at = where in the shot it hits (0..1 of the shot). */
const gesture = (p: Pose, g: G, tau: number, d: number, at: number, seed: number): Pose => {
  const t0 = Math.max(0.08, at * d);
  const u = (tau - t0) / 0.32;
  let w = u < -0.3 ? 0 : u < 0 ? -0.12 * Math.sin((Math.PI * (u + 0.3)) / 0.3) : u < 1 ? 1 + 0.18 * Math.sin(Math.PI * u) * (1 - u) + (Math.min(1, u * 1.6) - 1) : 1;
  w = Math.max(-0.15, Math.min(1.12, w));
  const q = GPOSE[g];
  const out: Pose = { ...p };
  for (const k of Object.keys(q) as (keyof typeof q)[]) {
    const cur = (p[k] as number | undefined) ?? 0;
    (out as any)[k] = cur + (q[k]! - cur) * w;
  }
  const live = u > 1 ? 1 : 0;
  const e = tau * 1 + seed;
  if (live && g === "shock") { out.armL += 0.04 * Math.sin(e * 31); out.armR += 0.04 * Math.sin(e * 29); }
  if (live && g === "cheer") { const k2 = 0.22 * Math.max(0, Math.sin(e * 9)); out.armL -= k2; out.armR -= k2; out.bob = (out.bob ?? 0) - 0.02 * k2; }
  if (live && g === "sob") { out.bob = (out.bob ?? 0) - 0.012 * Math.abs(Math.sin(e * 11)); out.headPitch += 0.03 * Math.sin(e * 11); }
  if (live && g === "laugh") { out.bob = (out.bob ?? 0) - 0.02 * Math.abs(Math.sin(e * 12)); out.pitch -= 0.03 * Math.sin(e * 12); }
  if (live && g === "wave") out.outR += 0.28 * Math.sin(e * 11);
  // two taps: the hand pulls back and knocks, twice, then holds on the glass
  if (live && g === "tap") { const k2 = (tau - t0 - 0.32) / 0.42; if (k2 > 0 && k2 < 2) out.armR -= 0.22 * Math.max(0, Math.sin(Math.PI * (k2 % 1))); }
  if (live && g === "shrug") out.headYaw += 0.12 * Math.sin(e * 3);
  if (live && g === "facepalm") out.headYaw += 0.1 * Math.sin(e * 6);
  return out;
};

// ------------------------------------------------------------------ the composition
const shotIndexAt = (n: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (n >= Math.round(SHOTS[k].t * FPS)) i = k;
  return i;
};
// one word on screen at a time (the reference style), shown 2 frames early, held until the next word
const CHUNKS: Chunk[] = (WORDS as unknown as [string, number, number][]).map((w, k, all) => ({ words: [w[0].toLowerCase()], a: w[1] - 2 / FPS, b: k + 1 < all.length ? all[k + 1][1] - 2 / FPS : DURATION / FPS }));
const CAP_UNTIL = (WORDS[WORDS.length - 1] as unknown as [string, number, number])[2] + 0.3;
const fitMemo = new Map<string, ReturnType<typeof Fit>>();
/** keep every lens inside its room (a lens behind a wall shows black); the shots inside a mirror skip this */
const ROOMS: Partial<Record<Place, [number, number, number, number]>> = {
  home: [-5.8, -3.8, 5.8, 3.8], dinner: [-5.8, -3.8, 5.8, 3.8], bath: [38.5, -1.5, 41.5, 2.5], class: [76.6, -3.4, 83.4, 3.4], gym: [95.2, -6.8, 104.8, 4.8],
};
const clampCam = (c: Cam, place: Place, id: string): Cam => {
  const r = ROOMS[place];
  if (!r || MOOD_OF[id] === "void") return c;
  const p: V3 = [Math.min(r[2], Math.max(r[0], c.pos[0])), Math.min(2.5, Math.max(0.15, c.pos[1])), Math.min(r[3], Math.max(r[1], c.pos[2]))];
  return { ...c, pos: p };
};
const MOOD_OF: Record<string, string> = Object.fromEntries(SHOTS.map((s) => [s.id, s.mood]));
export const camFor = (id: string, i: number, t: number) => {
  const shot = SHOTS[i];
  const spec = SPECS[id];
  const d = shot.end - shot.t;
  const ctx = (tt: number): Ctx => ({ t: tt, tau: tt - shot.t, d, u: Math.min(1, Math.max(0, (tt - shot.t) / d)) });
  const c = ctx(t);
  const stg = spec.stage(c);
  const L = spec.lens(c, stg);
  if ("cam" in L) return L.cam;
  if ("fit" in L) {
    let f = fitMemo.get(id);
    if (!f) {
      // the house style (from the reference Shorts): 5 deg lower, an 8 deg wider lens, subjects 12 % bigger in frame
      f = Fit(L.fit[0], Math.max(-6, L.fit[1] - 5), L.fit[2] + 8, (tt) => { const cc = ctx(tt); const l = spec.lens(cc, spec.stage(cc)); return "fit" in l ? l.pts : []; }, { ...L.o, pad: Math.min(0.94, (L.o?.pad ?? 0.78) * 1.12) });
      fitMemo.set(id, f);
    }
    return clampCam(f(t, c.tau, shot.t, shot.end), stg.place, id);
  }
  const k = 1 - (L.push ?? 0.06) * c.tau;
  const p = L.pos, s = L.look;
  return clampCam(aim([s[0] + (p[0] - s[0]) * k, s[1] + (p[1] - s[1]) * k, s[2] + (p[2] - s[2]) * k], s, L.fov, L.face ?? 0.46), stg.place, id);
};
export const stageAt = (id: string, i: number, t: number) => {
  const shot = SHOTS[i];
  const d = shot.end - shot.t;
  const stg = SPECS[id].stage({ t, tau: t - shot.t, d, u: Math.min(1, Math.max(0, (t - shot.t) / d)) });
  const gs = GEST[id];
  if (!gs) return stg;
  const g1 = (a: Item) => { const g = gs.find((x) => x[0] === a.key); return g ? { ...a, pose: gesture(a.pose, g[1], t - shot.t, d, g[2] ?? 0.12, a.seed) } : a; };
  // a mirror copy acts with its owner (key + "M")
  const gm = (a: Item) => { const g = gs.find((x) => x[0] + "M" === a.key || x[0] === a.key.replace(/M$/, "")); return g ? { ...a, pose: gesture(a.pose, g[1], t - shot.t, d, g[2] ?? 0.12, a.seed) } : a; };
  return { ...stg, actors: stg.actors.map(g1), mirror: stg.mirror?.map(gm) };
};
/** shot -> [actor, gesture, where it hits (0..1)]; S01 and S34 have none (the loop frame must not move) */
const GEST: Record<string, [string, G, number?][]> = {
  S02: [["mira", "wave", 0.1]], S03: [["mira", "tap", 0.05]], S04: [["mira", "cheer", 0.75]], S07: [["teacher", "point", 0.1]],
  S09: [["mira", "laugh", 0.3]], S13: [["refl", "cheer", 0.3]], S14: [["mira", "shrug", 0.15]], S15: [["mom", "cheer", 0.35], ["refl", "present", 0.05]],
  S17: [["mom", "laugh", 0.1]], S18: [["mom", "laugh", 0.05]], S20: [["mira", "shock", 0.15]], S22: [["mira", "wave", 0.3]],
  S23: [["mira", "cover", 0.55]], S25: [["mira", "tap", 0.1]], S27: [["mira", "shock", 0.2]], S28: [["refl", "wave", 0.25]],
  S32: [], S33: [["refl", "tap", 0.1]],
};
type Icon = "?" | "!" | "sweat" | "sparkle" | "heart" | "tear";
const ICONS: Record<string, [string, Icon, number?][]> = {
  S07: [["teacher", "!", 0.2]], S09: [["mira", "heart", 0.3]], S13: [["refl", "sparkle", 0.2]], S14: [["mira", "?", 0.2]], S15: [["mom", "heart", 0.4]],
  S17: [["mira", "?", 0.5]], S20: [["mira", "sweat", 0.2]], S23: [["mira", "sweat", 0.4]], S24: [["mira", "!", 0.1]], S27: [["mira", "!", 0.15]],
  S29: [["mira", "tear", 0.3]],
};
const pcam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.05, 500);
const pv = new THREE.Vector3();
/** a world point -> [x px, y px, metres-to-pixels at that depth] in the 1080x1920 frame, or null behind the lens */
const project = (c: Cam, p: V3): [number, number, number] | null => {
  pcam.fov = c.fov;
  pcam.position.set(...c.pos);
  const dir = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]).normalize();
  pcam.up.copy(new THREE.Vector3(0, 1, 0).applyAxisAngle(dir, ((c.roll ?? 0) * Math.PI) / 180));
  pcam.lookAt(...c.look);
  pcam.updateProjectionMatrix();
  pcam.updateMatrixWorld();
  pv.set(...p).applyMatrix4(pcam.matrixWorldInverse);
  const depth = -pv.z;
  if (depth < 0.15) return null;
  pv.set(...p).project(pcam);
  const k = 960 / (depth * Math.tan((c.fov * Math.PI) / 360));
  return [(pv.x + 1) * 540, (1 - pv.y) * 960, k];
};
const Drop: React.FC<{ c: string; w: number }> = ({ c, w }) => (
  <svg width={w} height={w * 1.4} viewBox="0 0 20 28"><path d="M10 1 C10 1 2 13 2 18 A8 8 0 0 0 18 18 C18 13 10 1 10 1 Z" fill={c} stroke="#14202e" strokeWidth="1.6" /><ellipse cx="7" cy="17" rx="2" ry="3.5" fill="#ffffff" opacity="0.7" /></svg>
);
const Star: React.FC<{ w: number; c?: string }> = ({ w, c = "#fff6c8" }) => (
  <svg width={w} height={w} viewBox="0 0 20 20"><path d="M10 0 L12.2 7.8 L20 10 L12.2 12.2 L10 20 L7.8 12.2 L0 10 L7.8 7.8 Z" fill={c} stroke="#5a4210" strokeWidth="0.8" /></svg>
);
const Heart: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w} viewBox="0 0 24 22"><path d="M12 21 C5 15 1 11 1 6.5 A5.5 5.5 0 0 1 12 4.5 A5.5 5.5 0 0 1 23 6.5 C23 11 19 15 12 21 Z" fill="#ff3a5a" stroke="#3a0812" strokeWidth="1.6" /><ellipse cx="7" cy="7" rx="2.2" ry="1.6" fill="#ffffff" opacity="0.6" /></svg>
);
const IconLayer: React.FC<{ id: string; stg: Stage; cam: Cam; tau: number; d: number; t: number }> = ({ id, stg, cam, tau, d, t }) => {
  const list = ICONS[id];
  if (!list) return null;
  return (
    <>
      {list.map(([key, kind, at], n) => {
        const a = stg.actors.find((x) => x.key === key);
        if (!a) return null;
        const t0 = (at ?? 0) * d;
        const u = (tau - t0) / 0.22;
        if (u < 0) return null;
        const pop = u >= 1 ? 1 : Math.max(0, 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2));
        const f = facePoint(a.pose, a.s);
        const s = a.s;
        const side = kind === "sweat" ? 0.24 : kind === "tear" ? 0.07 : 0.16;
        const lift = kind === "sweat" ? 0.12 : kind === "tear" ? -0.02 - 0.12 * Math.min(1, (tau - t0) / 0.9) : 0.36;
        const P = project(cam, [f[0] + side * s * Math.cos(a.pose.yaw), f[1] + lift * s, f[2] - side * s * Math.sin(a.pose.yaw)]);
        if (!P) return null;
        const [x, y, k] = P;
        const size = Math.min(320, Math.max(40, 0.24 * s * k)) * pop;
        const bob = Math.sin(t * 5 + n) * size * 0.05;
        const box = (child: React.ReactNode, w = size) => (
          <div key={n} style={{ position: "absolute", left: x - w / 2, top: y - w / 2 + bob, width: w, height: w, display: "flex", alignItems: "center", justifyContent: "center" }}>{child}</div>
        );
        if (kind === "?" || kind === "!")
          return box(<span style={{ fontFamily: "Poppins", fontWeight: 800, fontSize: size, lineHeight: 1, color: kind === "!" ? "#ff3a3a" : "#ffd23a", WebkitTextStroke: `${size * 0.07}px #140c1c`, paintOrder: "stroke fill", transform: `rotate(${kind === "!" ? 8 : -8}deg)` }}>{kind}</span>);
        if (kind === "sweat") return box(<Drop c="#7ad0ff" w={size * 0.45} />);
        if (kind === "tear") return box(<Drop c="#5ab8ff" w={size * 0.28} />);
        if (kind === "heart") return box(<div style={{ transform: `translateY(${-size * 0.4 * Math.min(1, (tau - t0) / 1.2)}px)` }}><Heart w={size * 0.6} /></div>);
        // sparkles: three stars twinkling round the head
        return (
          <div key={n} style={{ position: "absolute", left: x, top: y + size * 0.2, width: 0, height: 0 }}>
            {[[-0.9, -0.3, 0.5], [0.7, -0.6, 0.38], [0.2, 0.55, 0.3]].map(([dx, dy, sc], m) => {
              const tw = 0.6 + 0.4 * Math.abs(Math.sin(t * 7 + m * 2.1));
              const w2 = size * sc * tw;
              return <div key={m} style={{ position: "absolute", left: dx * size - w2 / 2, top: dy * size - w2 / 2, transform: `rotate(${t * 90 + m * 40}deg)` }}><Star w={w2} /></div>;
            })}
          </div>
        );
      })}
    </>
  );
};

/** the editing hits at time t (plan FX, anchored to words): punch = fast zoom-in that eases back, shake = impact,
 *  flash = a white flash for the magic (years given or taken). Pure functions of t. */
export const fxAt = (t: number) => {
  let zoom = 0, shake = 0, flash = 0;
  for (const f of FX) {
    const d = t - f.t;
    if (d < 0 || d > 0.7) continue;
    if (f.kind === "punch") zoom = Math.max(zoom, d < 0.06 ? d / 0.06 : Math.exp(-(d - 0.06) * 5.5));
    if (f.kind === "shake") { shake = Math.max(shake, Math.exp(-d * 8)); zoom = Math.max(zoom, 0.7 * (d < 0.04 ? d / 0.04 : Math.exp(-(d - 0.04) * 7))); }
    if (f.kind === "flash") { flash = Math.max(flash, d < 0.03 ? d / 0.03 : Math.exp(-(d - 0.03) * 6)); zoom = Math.max(zoom, 0.5 * Math.exp(-d * 5)); }
  }
  // the hook's breach (frame 6): a punch and a short shake, not in the plan because it is not on a word
  const d = t - HOOK.breach;
  if (d >= 0 && d < 0.7) { zoom = Math.max(zoom, d < 0.05 ? d / 0.05 : Math.exp(-(d - 0.05) * 6)); shake = Math.max(shake, 0.8 * Math.exp(-d * 9)); }
  return { zoom, shake, flash };
};
const BIG = FX.map((f) => f.t);


const World: React.FC<{ stg: Stage; t: number }> = ({ stg, t }) => {
  if (stg.place === "hood") return <Neighbourhood t={t} leaves={stg.leaves} />;
  if (stg.place === "class") return <Classroom t={t} papers={stg.papers ?? { 0: "C", 2: "C+", 6: "B-", 8: "B" }} />;
  if (stg.place === "gym") return <Gym t={t} flash={stg.flash ?? 0} ball={stg.ball} />;
  if (stg.place === "bath")
    return (
      <Bathroom t={t} light={stg.light ?? 1} children={(stg.ripples ?? []).map(([x, y, a], k) => (
        <mesh key={k} position={[x, y, BATH.glassZ + 0.004]}>
          <ringGeometry args={[0.03 + 0.42 * a, 0.038 + 0.42 * a + 0.012 * (1 - a), 48]} />
          <meshBasicMaterial color="#e8fbff" transparent opacity={0.38 * (1 - a) * (1 - a)} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      ))} mirror={<>{(stg.mirror ?? []).map((a) => <Blocky key={a.key} pose={a.pose} look={a.look} emotion={a.emo} blink={blinkAt(t, a.seed)} scale={a.s} held={a.held} />)}</>} />
    );
  if (stg.place === "dinner") return <Home t={t} phone={false} night mirror><DinnerTable /></Home>;
  return (
    <Home t={t} phone={false}>
      {stg.dog ? <Dog p={stg.dog.p} yaw={stg.dog.yaw} t={t} growl={stg.dog.growl} /> : null}
      {/* the fridge: its A+ beside Mira's C */}
      <TestPaper p={[-1.97, 1.36, -3.155]} r={[0, 0, 0.06]} grade="A+" s={1.0} />
      <TestPaper p={[-1.53, 1.3, -3.155]} r={[0, 0, -0.08]} grade="C" good={false} s={1.0} />
    </Home>
  );
};



export const Film: React.FC<{ sub?: boolean; captions?: boolean; at?: number }> = ({ sub = false, captions = true, at }) => {
  const ready = useFonts();
  const cf = useCurrentFrame();
  const g = at ?? cf;
  const n0 = sub ? Math.floor(g / SUB) : g;
  const i = shotIndexAt(n0);
  const shot = SHOTS[i];
  const spec = SPECS[shot.id];
  const { fp } = sub ? subFrame(g, SUB, 0.35) : { fp: g };
  const t = fp / FPS;
  const tau = t - shot.t;
  const stg = stageAt(shot.id, i, t);
  const c0 = camFor(shot.id, i, t);
  // S01 and S34 share the loop frame: no roll there, so the cut back to the start is invisible
  const loop = shot.id === "S01" || shot.id === "S34";
  const roll = loop ? 0 : (i % 2 ? 1 : -1) * (0.6 + 0.9 * Math.min(1, tau / Math.max(0.5, shot.end - shot.t)));
  const fx = fxAt(t);
  const sh = fx.shake;
  const D = Math.hypot(c0.look[0] - c0.pos[0], c0.look[1] - c0.pos[1], c0.look[2] - c0.pos[2]);
  const cam: Cam = {
    ...c0,
    fov: c0.fov / (1 + 0.12 * fx.zoom),
    look: [c0.look[0] + sh * 0.035 * D * Math.sin(t * 57), c0.look[1] + sh * 0.03 * D * Math.cos(t * 49), c0.look[2]],
    roll: roll + sh * 2.4 * Math.sin(t * 71),
  };
  const c1 = camFor(shot.id, i, shot.t);
  const mood = moodOf(shot.mood, shot.id, c1);
  const tc = n0 / FPS;
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View mood={mood} cam={cam} t={lt(t)} blur={spec.dof ?? 1.2}>
        <World stg={stg} t={lt(t)} />
        {stg.actors.map((a) =>
          a.flip ? (
            <Flipped key={a.key} pose={a.pose} look={a.look} emotion={a.emo} scale={a.s} blink={a.closed || blinkAt(lt(t), a.seed)} held={a.held} />
          ) : (
            <Blocky key={a.key} pose={a.pose} look={a.look} emotion={a.emo} blink={a.closed || blinkAt(lt(t), a.seed)} scale={a.s} held={a.held} />
          ),
        )}
      </View>
      <IconLayer id={shot.id} stg={stg} cam={cam} tau={tau} d={shot.end - shot.t} t={t} />
      {fx.flash > 0.01 ? <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(255,250,235,1) 0%, rgba(255,240,200,0.75) 55%, rgba(255,230,180,0.5) 100%)", opacity: 0.8 * fx.flash }} /> : null}
      {captions && ready ? <PopCaptions chunks={CHUNKS} t={tc} until={CAP_UNTIL} big={BIG} /> : null}
    </AbsoluteFill>
  );
};
