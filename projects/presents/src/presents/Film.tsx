// "Presents Make You Older": 83 shots, hard cuts on the words (plan.gen.ts, locked to the 1.2x voice), a push-in
// inside every shot. Each shot stages its own actors and props as pure functions of the time inside the shot (tau)
// and frames them with a lens (placed, or Fit around what must be seen), the Tree Town pattern.
// LOOP: S84 ends on the exact first frame of S01 (same place, same people, same lens), so the film loops.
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
import { Hallway, NightStreet, STREET } from "../library/places";
import { Fit } from "../library/fit";
import type { FitOpts } from "../library/fit";
import { DURATION, FX, SHOTS, WORDS } from "../plan.gen";
import { BABY, BROWN, DAD, DOCTOR, GREY, grandpaAt, GRANDPA_80, KIDS, MOM, MRS_PELL, NEIGHBOUR, RUBY, SCALE, WHITE, WREN } from "./cast";
import { moodOf } from "./moods";
import { moodFor } from "../library/mood";
import { BED, Bedroom, HOME, Home } from "./sets";
import { Birdhouse, Cookies, LumpyMug, LumpyScarf, Present, PRESENT_LOOKS, PresentPile, Snow, SnowGround, Socks, TapeRoll, Tree } from "./xmas";
import type { PresentLook } from "./xmas";
import { Bx, Card } from "./sets";
import { textTex } from "../library/props";

export const FILM_FRAMES = DURATION;
const FPS = 30;
const A = SCALE.adult, K = SCALE.kid;

// ------------------------------------------------------------------ places
const TREE_P: V3 = [0.35, 0, -3.2];
const PILE: V3 = [0.35, 0, -2.45];
const GP_FLOOR: V3 = [1.35, 0, -1.55]; // where Grandpa sits on Christmas Eve
const NEAR = STREET.walkNear;
/** the two piles under the tree (the overlap check reads these too) */
export const PILES = { taped: { p: PILE, n: 7, seed: 3, spread: 0.7 }, open: { p: [PILE[0] - 0.4, 0, PILE[2]] as V3, n: 6, seed: 5, spread: 0.55 } };
export { TREE_P, GP_FLOOR };
const BX = BED.o[0];

// ------------------------------------------------------------------ actors
type Item = { key: string; look: Look; pose: Pose; emo: Emotion; s: number; held?: Held; seed: number; closed?: boolean };
const stand = (key: string, look: Look, x: number, z: number, yaw: number, s: number, t: number, o: Partial<Pose> = {}, emo: Emotion = "happy", seed = 1, held?: Held): Item =>
  ({ key, look, pose: alivePose(base(x, z, yaw, s, o), t, seed), emo, s, held, seed });
/** sitting on the floor (y = 0) or on a seat of height y */
const seated = (key: string, look: Look, x: number, z: number, yaw: number, s: number, t: number, o: Partial<Pose> = {}, emo: Emotion = "happy", seed = 1, y = 0, held?: Held): Item => {
  const p = sit(x, z, yaw, o);
  return { key, look, pose: alivePose({ ...p, y: p.y * s + y }, t, seed, 0.6), emo, s, held, seed };
};
/** lying on the back, face up, head toward -z rotated by yaw (Grandpa after he falls) */
const lying = (key: string, look: Look, x: number, z: number, yaw: number, s: number, t: number, emo: Emotion = "sad", seed = 1): Item =>
  ({ key, look, pose: { ...base(x, z, yaw, s), y: 0.15 * s, pitch: -Math.PI / 2 + 0.04 * Math.sin(t * 1.3), armL: 0.1, armR: 0.25, outL: 0.2, outR: 0.3, headPitch: 0.1 }, emo, s, seed, closed: true });
const walker = (key: string, look: Look, x0: number, z0: number, yaw: number, t: number, t0: number, v: number, s: number, o: Partial<Pose> = {}, emo: Emotion = "happy", seed = 1, held?: Held): Item =>
  ({ key, look, pose: walk(x0, z0, yaw, t, t0, v, s, o), emo, s, held, seed });
const gp = (hair: string, beard: number, extra: Partial<Look> = {}) => grandpaAt(hair, beard, extra);
const by = (s: Stage, k: string) => s.actors.find((a) => a.key === k)!;

// held props
const H = {
  box: (i: number, open = 0, tape = 0): Held => ({ side: "R", node: <group position={[0, -0.04, 0.17]} scale={0.78}><Present p={[0, -0.1, 0]} look={PRESENT_LOOKS[i]} open={open} tape={tape} /></group> }),
  boxL: (i: number, open = 0): Held => ({ side: "L", node: <group position={[0, -0.04, 0.17]} scale={0.78}><Present p={[0, -0.1, 0]} look={PRESENT_LOOKS[i]} open={open} /></group> }),
  scarf: (): Held => ({ side: "R", node: <LumpyScarf p={[0, -0.05, 0.1]} s={0.6} yaw={1.4} /> }),
  mug: (): Held => ({ side: "R", node: <LumpyMug p={[0, -0.02, 0.12]} s={1.1} /> }),
  bird: (broken = 0): Held => ({ side: "R", node: <Birdhouse p={[0, -0.06, 0.16]} s={1.0} broken={broken} /> }),
  socks: (): Held => ({ side: "R", node: <Socks p={[0, -0.04, 0.08]} /> }),
  cookies: (): Held => ({ side: "R", node: <Cookies p={[0, -0.04, 0.1]} /> }),
  phone: (): Held => ({ side: "R", node: <Bx s={[0.07, 0.14, 0.02]} p={[0, 0.02, 0.0]} c="#1a1a22" /> }),
  medicine: (): Held => ({ side: "R", node: <Present p={[0, -0.06, 0.14]} look={{ s: [0.2, 0.14, 0.14], c: "#f4f4f2", ribbon: "#e0303a" }} /> }),
};
const TAPED: PresentLook = { s: [0.36, 0.28, 0.32], c: "#e0303a", ribbon: "#ffd23a" };
const HOMEMADE: PresentLook = { s: [0.3, 0.24, 0.26], c: "#c8a878", ribbon: "#2f9a4a" };

// ------------------------------------------------------------------ framing helpers
const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const body = (a: Item): V3[] => { const p = a.pose, s = a.s; const g = p.y - 0.54 * s; return box([p.x - 0.32 * s, Math.max(0, g), p.z - 0.3 * s], [p.x + 0.32 * s, p.y + 0.86 * s, p.z + 0.3 * s]); };
const upper = (a: Item): V3[] => { const p = a.pose, s = a.s; return box([p.x - 0.32 * s, p.y + 0.1 * s, p.z - 0.25 * s], [p.x + 0.32 * s, p.y + 0.86 * s, p.z + 0.25 * s]); };
const head = (a: Item): V3[] => { const f = facePoint(a.pose, a.s), r = 0.17 * a.s; return box([f[0] - r, f[1] - r * 1.1, f[2] - r], [f[0] + r, f[1] + r * 1.2, f[2] + r]); };
const around = (c: V3, r: number): V3[] => box([c[0] - r, c[1] - r, c[2] - r], [c[0] + r, c[1] + r, c[2] + r]);
const flat = (a: Item): V3[] => { const p = a.pose, s = a.s; return box([p.x - 0.35 * s, 0, p.z - 1.0 * s], [p.x + 0.35 * s, 0.4 * s, p.z + 0.6 * s]); };

// ------------------------------------------------------------------ the shots
type Ctx = { t: number; tau: number; d: number; u: number };
type Place = "home" | "eve" | "bed" | "street" | "hall";
type Stage = { place: Place; actors: Item[]; props?: React.ReactNode; pile?: "taped" | "open" | "none"; light?: boolean };
type Lens = { cam: Cam } | { pos: V3; look: V3; fov: number; face?: number; push?: number } | { fit: [number, number, number]; pts: V3[]; o?: FitOpts };
type Shot = { stage: (c: Ctx) => Stage; lens: (c: Ctx, s: Stage) => Lens; dof?: number };

const wren = (c: Ctx, x: number, z: number, yaw: number, o: Partial<Pose> = {}, emo: Emotion = "curious", held?: Held) => stand("wren", WREN, x, z, yaw, K, c.t, o, emo, 3, held);
const fitHead = (k: string, az = 0, el = 4, fov = 30, push = 0.1, pad = 0.55): Shot["lens"] => (_c, s) => ({ fit: [az, el, fov], pts: head(by(s, k)), o: { pad, face: 0.4, push } });
const fitUpper = (keys: string[], az = 0, el = 6, fov = 38, push = 0.08, pad = 0.7): Shot["lens"] => (_c, s) => ({ fit: [az, el, fov], pts: keys.flatMap((k) => upper(by(s, k))), o: { pad, face: 0.42, push } });
const fitBody = (keys: string[], az = 0, el = 8, fov = 44, push = 0.06, pad = 0.78, extra: V3[] = []): Shot["lens"] => (_c, s) => ({ fit: [az, el, fov], pts: [...keys.flatMap((k) => body(by(s, k))), ...extra], o: { pad, face: 0.45, push } });
const fitAt = (c: V3, r: number, az = 0, el = 25, fov = 34, push = 0.12): Shot["lens"] => () => ({ fit: [az, el, fov], pts: around(c, r), o: { pad: 0.6, face: 0.5, push } });

// the opening / loop frame: Wren and Grandpa (80) on the snowy street, presents in hand; the neighbour behind
const OPEN_W: [number, number] = [-0.55, NEAR - 0.15], OPEN_G: [number, number] = [0.35, NEAR - 0.35], OPEN_N: [number, number] = [1.55, NEAR - 1.7];
/** loop time: the last seconds run as negative time, so S84's last frame is t = 0 (idle sway, blinks, snow all match S01) */
const lt = (t: number) => (t > DURATION / FPS - 4 ? t - DURATION / FPS : t);
const openStage = (c0: Ctx, beard: number, enter = 1): Stage => {
  const c = { ...c0, t: lt(c0.t) };
  const e = 1 - enter; // 0 = in place; S84 walks them in from the left
  return {
    place: "street",
    actors: [
      stand("wren", WREN, OPEN_W[0] - e * 1.6, OPEN_W[1], 0.25, K, c.t, { armR: 0.85, legL: e * 0.35 * Math.sin(c.t * 14), legR: -e * 0.35 * Math.sin(c.t * 14) }, "happy", 3, H.box(1)),
      stand("gp", GRANDPA_80, OPEN_G[0] - e * 1.6, OPEN_G[1], -0.15, A, c.t, { armR: 0.85, legL: -e * 0.3 * Math.sin(c.t * 12), legR: e * 0.3 * Math.sin(c.t * 12) }, "joy", 4, H.box(4)),
      stand("man", NEIGHBOUR(beard, beard > 0.25 ? GREY : BROWN), OPEN_N[0], OPEN_N[1], -0.45, A, c.t, { armR: 0.9, headPitch: 0.25 }, beard > 0.25 ? "sad" : "curious", 9, H.box(2, beard > 0.05 ? 1 : 0)),
    ],
  };
};

const SPECS: Record<string, Shot> = {
  // ================================================================ the rule
  S01: {
    stage: (c) => openStage(c, 0.9 * ss(0.5, 1.2, c.tau)),
    lens: (_c, s) => ({ fit: [0, 6, 46], pts: [...body(by(s, "wren")), ...body(by(s, "gp")), ...upper(by(s, "man"))], o: { pad: 0.72, face: 0.5, push: 0.07 } }),
  },
  S02: {
    stage: (c) => openStage(c, 0.9),
    lens: fitUpper(["man"], -20, 8, 36, 0.08, 0.66),
  },
  S03: {
    stage: (c) => ({ place: "home", pile: "none", actors: [seated("baby", BABY, PILE[0], PILE[2] + 0.2, 0, 0.5, c.t, { armL: 0.9, armR: 0.9 + 0.3 * Math.sin(c.t * 5) }, "joy", 5)] }),
    lens: (c, s) => ({ fit: [10, 14, 40], pts: [...body(by(s, "baby")), [TREE_P[0], 1.4, TREE_P[2]]], o: { pad: 0.75, face: 0.55, push: 0.08 } }),
  },
  S04: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [seated("kid", KIDS[0], 1.2, -1.75, -0.5, K, c.t, { pitch: 0.3, armR: 0.9, armL: 0.7, headPitch: 0.35 }, "curious", 6)], props: <Present p={[0.9, 0, -1.45]} look={PRESENT_LOOKS[2]} /> }),
    lens: fitUpper(["kid"], -20, 14, 38, 0.08, 0.72),
  },
  S05: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [seated("kid", KIDS[0], 1.2, -1.75, -0.5, K, c.t, { pitch: 0.3, armR: 0.9, armL: 0.7, headPitch: 0.35 }, "curious", 6)], props: (
      <group>
        <Present p={[0.9, 0, -1.45]} look={PRESENT_LOOKS[2]} />
        <Bx s={[0.16, 0.035, 0.004]} p={[0.9, 0.12 + 0.02 * c.u, -1.45 + 0.172]} r={[-0.5 * c.u, 0, 0.2]} c="#e8f0f4" op={0.8} round={0} />
      </group>
    ) }),
    lens: fitAt([0.9, 0.14, -1.33], 0.14, -10, 10, 30, 0.15),
    dof: 2.4,
  },
  S06: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [
      seated("mom", MOM, 2.15, -2.95, 0.1, A, c.t, { armR: 0.8, armL: 0.6 }, "sad", 7, HOME.seat, H.box(0)),
      seated("dad", DAD, 3.05, -2.95, -0.1, A, c.t, { armR: 0.8, armL: 0.6 }, "sad", 8, HOME.seat, H.box(5)),
    ] }),
    lens: fitUpper(["mom", "dad"], 0, 8, 40, 0.07, 0.74),
  },
  S07: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [
      seated("dad", gpLikeDad(c.u), 3.05, -2.95, -0.1, A, c.t, { armR: 0.8, armL: 0.6, headPitch: -0.15 * ss(0.2, 0.6, c.u) }, c.u > 0.4 ? "sad" : "curious", 8, HOME.seat, H.box(5, ss(0, 0.4, c.u))),
    ] }),
    lens: fitHead("dad", -8, 4, 30, 0.1, 0.55),
  },
  S08: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [wren(c, -0.6, -1.3, 0.35, { armR: 2.7 * ss(0, 0.25, c.tau), outR: 0.15 }, "sly")] }),
    lens: fitUpper(["wren"], 10, 4, 34, 0.1, 0.62),
  },
  S09: {
    stage: () => ({ place: "home", pile: "none", actors: [], props: (
      <group>
        <Present p={[0.6, 0, -1.6]} look={PRESENT_LOOKS[0]} />
        <Card tex={textTex("tagWren", ["TO: WREN"], { w: 256, h: 128, bg: "#fff4c8", fg: "#c8323c" })} w={0.14} h={0.07} p={[0.6, 0.2, -1.6 + 0.152]} r={[0, 0, -0.12]} />
      </group>
    ) }),
    lens: fitAt([0.6, 0.18, -1.45], 0.13, 0, 12, 30, 0.14),
    dof: 2.4,
  },
  S10: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [
      stand("dad", gpLikeDad(ss(0.3, 0.8, c.u)), 1.45, -1.4, -0.4, A, c.t, { armR: 0.9 }, c.u > 0.5 ? "shock" : "curious", 8, H.box(0, ss(0.1, 0.4, c.u))),
      wren(c, 0.45, -1.0, 0.5, {}, c.u > 0.5 ? "sly" : "curious"),
    ] }),
    lens: fitBody(["dad", "wren"], 0, 8, 42, 0.06, 0.8),
  },
  S11: {
    stage: (c) => ({ place: "home", pile: "none", actors: [], props: (
      <group>
        <Present p={[0.6, 0, -1.6]} look={HOMEMADE} lumpy={1} />
        <Card tex={textTex("tagHome", ["MADE BY ME"], { w: 256, h: 128, bg: "#fff4c8", fg: "#2f9a4a" })} w={0.13} h={0.065} p={[0.6, 0.15, -1.6 + 0.14]} r={[0, 0, 0.15]} />
      </group>
    ) }),
    lens: fitAt([0.6, 0.15, -1.55], 0.18, 15, 16, 30, 0.12),
    dof: 2.2,
  },
  S12: {
    stage: (c) => {
      const young = ss(0.3, 0.7, c.u);
      return { place: "street", actors: [stand("man", NEIGHBOUR(0.9 * (1 - young), young > 0.5 ? BROWN : GREY), 0.3, NEAR - 0.4, -0.1, A, c.t, { armR: 0.9 }, young > 0.5 ? "joy" : "curious", 9, { side: "R", node: <Present p={[0, -0.08, 0.17]} look={HOMEMADE} lumpy={1} open={ss(0, 0.35, c.u)} /> })] };
    },
    lens: fitUpper(["man"], 0, 6, 36, 0.08, 0.66),
  },
  S13: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [seated("pell", MRS_PELL, -1.2, -2.55, 0.25, A, c.t, { armL: 1.1 + 0.25 * Math.sin(c.t * 22), armR: 1.1 - 0.25 * Math.sin(c.t * 22), outL: -0.15, outR: -0.15, headPitch: 0.3 }, "happy", 11)], props: <Socks p={[-1.05, 0.55, -2.2]} /> }),
    lens: fitUpper(["pell"], 15, 8, 38, 0.08, 0.68),
  },
  // ================================================================ the odd detail
  S14: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [wren(c, -0.6, -1.3, 0.3, { headYaw: 0.15 }, "sly")] }),
    lens: fitHead("wren", 10, 2, 30, 0.12, 0.5),
  },
  S15: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [wren(c, -0.7, -0.6, 2.6, { headPitch: 0.1 }, "curious")] }),
    lens: () => ({ pos: [1.6, 1.4, 1.8], look: [0.3, 0.9, -2.8], fov: 50, push: 0.08 }),
  },
  S16: {
    stage: () => ({ place: "home", pile: "taped", actors: [] }),
    lens: fitAt([PILE[0], 0.2, PILE[2] + 0.3], 0.5, 0, 22, 36, 0.12),
  },
  S17: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [], props: <Present p={[0.6, 0, -1.75]} look={TAPED} tape={2.5} yaw={0.4} /> }),
    lens: fitAt([0.6, 0.2, -1.7], 0.24, 20, 14, 32, 0.12),
    dof: 1.8,
  },
  S18: {
    stage: (c) => ({ place: "home", pile: "none", actors: [stand("mom", MOM, -3.4, -2.2, 0.3, A, c.t, { outL: 0.9 * ss(0, 0.3, c.tau), outR: 0.9 * ss(0, 0.3, c.tau), armL: 0.3, armR: 0.3 }, "happy", 7)] }),
    lens: fitUpper(["mom"], 10, 6, 38, 0.08, 0.66),
  },
  S19: {
    stage: (c) => ({ place: "home", pile: "none", actors: [] }),
    lens: () => ({ pos: [-2.7, 0.8, -1.95], look: [-2.72, 0.08, -3.0], fov: 46, push: 0.1 }),
    dof: 1.6,
  },
  // ================================================================ Wren
  S20: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [wren(c, -0.4, -1.2, 0.15, { armR: 2.3 + 0.3 * Math.sin(c.t * 9), outR: 0.3 }, "happy")] }),
    lens: fitUpper(["wren"], 5, 4, 36, 0.08, 0.64),
  },
  S21: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [wren(c, 2.6, -2.45, 0, { armL: 0.9 + 0.2 * Math.sin(c.t * 7), armR: 1.0, pitch: 0.12 }, "curious")], props: (
      <group>
        <LumpyScarf p={[2.4, 0.43, -1.75]} s={0.5} />
        <Bx s={[0.12, 0.14, 0.12]} p={[2.95, 0.5, -1.65]} c="#f4f4f2" />
        {[0, 1, 2, 3].map((i) => <Bx key={i} s={[0.08, 0.004, 0.05]} p={[2.2 + i * 0.22, 0.425, -1.55 - (i % 2) * 0.1]} r={[0, i, 0]} c={["#e0303a", "#ffd23a", "#2f7de8", "#3fae4a"][i]} round={0} />)}
      </group>
    ) }),
    lens: (c, s) => ({ fit: [0, 22, 40], pts: [...upper(by(s, "wren")), ...around([2.6, 0.45, -1.75], 0.4)], o: { pad: 0.74, face: 0.45, push: 0.07 } }),
  },
  S22: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [wren(c, -0.4, -1.2, 0.2, { armR: 1.5, armL: 1.5, outL: 0.2, outR: 0.2 }, "joy", { side: "R", node: <LumpyScarf p={[-0.25, 0.05, 0.12]} s={0.75} yaw={0} /> })] }),
    lens: fitUpper(["wren"], 5, 4, 38, 0.08, 0.68),
  },
  S23: {
    stage: () => ({ place: "home", pile: "none", actors: [], props: <LumpyScarf p={[0.5, 0.0, -1.7]} s={1.1} yaw={0.2} /> }),
    lens: fitAt([0.5, 0.05, -1.7], 0.45, 0, 40, 32, 0.12),
  },
  S24: {
    stage: (c) => ({ place: "hall", actors: [
      wren(c, -0.5, 0.1, 0.35, {}, "sad", H.scarf()),
      stand("k0", KIDS[0], 0.8, -0.9, -0.6, K, c.t, { armL: 1.4, outL: 0.1 }, "joy", 11),
      stand("k1", KIDS[1], 1.3, -1.7, -0.6, K, c.t, { armL: 0.4, armR: 0.4 }, "joy", 12),
      stand("k3", KIDS[3], -1.2, -2.6, 0.3, K, c.t, { armR: 1.3 }, "sly", 13),
    ] }),
    lens: () => ({ pos: [0.4, 1.45, 3.0], look: [0, 1.0, -2.5], fov: 50, push: 0.08 }),
  },
  S25: {
    stage: (c) => ({ place: "street", actors: [
      wren(c, -0.2, NEAR - 0.1, 0.0, {}, "sly", H.scarf()),
      stand("pell", MRS_PELL, -1.6, NEAR - 1.3, 0.5, A, c.t, { armR: 2.4 + 0.3 * Math.sin(c.t * 9) }, "happy", 11),
      stand("dad", DAD, 1.4, NEAR - 1.1, -0.5, A, c.t, { armL: 2.4 + 0.3 * Math.sin(c.t * 8 + 1) }, "joy", 8),
    ] }),
    lens: fitBody(["wren", "pell", "dad"], 0, 8, 46, 0.06, 0.82),
  },
  // ================================================================ Grandpa
  S26: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [seated("gp", gp(WHITE, 1.3), 1.85, -2.95, 0.15, A, c.t, { pitch: 0.12, headPitch: 0.1 }, "sad", 4, HOME.seat)] }),
    lens: fitUpper(["gp"], 30, 16, 40, 0.07, 0.72),
  },
  S27: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [seated("gp", gp(WHITE, 1.3), 1.85, -2.95, 0.15, A, c.t, { pitch: 0.12, headPitch: 0.1 }, "sad", 4, HOME.seat)] }),
    lens: fitHead("gp", 10, 2, 30, 0.1, 0.5),
  },
  S28: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [stand("gp", gp(WHITE, 1.3), 1.85, -2.4, 0.15, A, c.t, { pitch: 0.28 - 0.1 * c.u, headPitch: -0.2 }, "sad", 4)] }),
    lens: fitBody(["gp"], 20, 4, 42, 0.06, 0.74),
  },
  S29: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [
      stand("gp", gp(WHITE, 1.3), 1.6, -2.1, -0.9, A, c.t, { pitch: 0.18, armL: 1.3 * ss(0.3, 0.6, c.u), outL: -0.2 }, "happy", 4),
      wren(c, 0.7, -1.45, 1.1, { armR: 1.1, armL: 1.1 }, "curious", H.box(0)),
    ] }),
    lens: fitBody(["gp", "wren"], 10, 8, 42, 0.06, 0.8),
  },
  S30: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [
      stand("gp", gp(WHITE, 1.3), 1.5, -2.1, -0.8, A, c.t, { pitch: 0.2, armL: 1.6 * ss(0, 0.3, c.u), outL: -0.5 }, "happy", 4),
      wren(c, 0.75, -1.5, 1.1, { headPitch: -0.3 }, "joy"),
    ] }),
    lens: fitUpper(["gp", "wren"], 10, 6, 38, 0.07, 0.72),
  },
  S31: {
    stage: (c) => ({ place: "home", pile: "taped", actors: [stand("gp", gp(WHITE, 1.3), 1.5, -2.1, -0.5, A, c.t, { pitch: 0.18, armR: 1.4, outR: 0.2 }, "happy", 4)] }),
    lens: fitHead("gp", -25, 2, 30, 0.1, 0.52),
  },
  // ================================================================ Christmas Eve
  S32: {
    stage: () => ({ place: "street", actors: [] }),
    lens: () => ({ pos: [0.5, 1.6, NEAR + 1.2], look: [-2.8, 2.0, -7.0], fov: 52, push: 0.06 }),
  },
  S33: {
    stage: (c) => ({ place: "bed", actors: [{ key: "wren", look: WREN, pose: { ...base(BX, -2.85, 0, K), y: BED.bed.top + 0.16, pitch: -Math.PI / 2, armL: 0.1, armR: 0.1, outL: 0.25, outR: 0.25, headPitch: 0 }, emo: "curious", s: K, seed: 3 }] }),
    lens: () => ({ pos: [BX + 0.35, 2.3, -2.1], look: [BX, 0.7, -3.55], fov: 40, push: 0.1 }),
  },
  S34: {
    stage: (c) => ({ place: "eve", pile: "open", actors: [walker("wren", WREN, -2.4, -0.3, 2.2, c.t, c.t - c.tau, 0.35, K, { pitch: 0.12 }, "curious", 3)] }),
    lens: fitBody(["wren"], 60, 10, 46, 0.05, 0.86),
  },
  S35: {
    stage: (c) => ({ place: "eve", pile: "open", actors: [
      seated("gp", gp(WHITE, 1.3), GP_FLOOR[0], GP_FLOOR[2], -0.15, A, c.t, { armL: 0.9, armR: 1.0, headPitch: 0.15 }, "sad", 4, 0, H.box(3)),
    ] }),
    lens: () => ({ pos: [GP_FLOOR[0] - 1.9, 1.25, GP_FLOOR[2] + 2.7], look: [GP_FLOOR[0] - 0.1, 0.6, GP_FLOOR[2] - 0.05], fov: 48, push: 0.07 }),
  },
  S36: {
    stage: (c) => ({ place: "eve", pile: "open", actors: [seated("gp", gp(WHITE, 1.3), GP_FLOOR[0], GP_FLOOR[2], -0.15, A, c.t, { armL: 0.9, armR: 1.0, headPitch: 0.25 }, "sad", 4, 0, H.box(3))] }),
    lens: fitHead("gp", -25, 6, 32, 0.1, 0.55),
  },
  S37: {
    stage: (c) => ({ place: "eve", pile: "open", actors: [seated("gp", gp(WHITE, 1.3), GP_FLOOR[0], GP_FLOOR[2], -0.15, A, c.t, { armL: 0.95, armR: 0.95, headPitch: 0.35 }, "curious", 4, 0, H.box(3, ss(0.3, 0.8, c.u)))] }),
    lens: (c, s) => ({ fit: [-20, 25, 32], pts: around([GP_FLOOR[0] - 0.05, 0.55, GP_FLOOR[2] + 0.55], 0.25), o: { pad: 0.6, face: 0.5, push: 0.12 } }),
    dof: 2.0,
  },
  S38: {
    stage: (c) => {
      const g = ss(0.0, 0.3, c.u) * 0.5 + ss(0.4, 0.7, c.u) * 0.5;
      return { place: "eve", pile: "open", actors: [seated("gp", gp(WHITE, 1.3 + g * 1.0), GP_FLOOR[0], GP_FLOOR[2], -0.15, A, c.t, { armL: 1.0, armR: 1.0, headPitch: 0.2 }, "shock", 4, 0, H.box(c.u < 0.4 ? 0 : 4, c.u < 0.4 ? ss(0, 0.2, c.u) : ss(0.4, 0.6, c.u)))] };
    },
    lens: fitUpper(["gp"], -30, 20, 36, 0.12, 0.66),
  },
  S40: {
    stage: (c) => ({ place: "eve", pile: "open", actors: [seated("gp", gp(WHITE, 2.3 + 0.6 * ss(0, 0.5, c.u)), GP_FLOOR[0], GP_FLOOR[2], -0.15, A, c.t, { armL: 1.0, armR: 1.0, headPitch: 0.25, pitch: 0.1 }, "sad", 4, 0, H.box(5, ss(0, 0.4, c.u)))] }),
    lens: fitUpper(["gp"], 30, 20, 36, 0.14, 0.66),
  },
  S41: {
    stage: (c) => ({ place: "eve", pile: "open", actors: [stand("gp", gp(WHITE, 3.0), GP_FLOOR[0], GP_FLOOR[2], -0.15, A, c.t, { pitch: 0.3, headPitch: 0.2, armL: 0.3, armR: 0.3 }, "sad", 4)] }),
    lens: fitBody(["gp"], -10, 6, 42, 0.06, 0.76),
  },
  S43: {
    stage: (c) => ({ place: "eve", pile: "open", actors: [wren(c, -1.5, -0.55, 2.0, { pitch: 0.06 }, "shock")] }),
    lens: fitHead("wren", 60, 4, 30, 0.12, 0.5),
  },
  S42: {
    stage: (c) => {
      const f = ss(0, 0.5, c.u);
      const p = base(GP_FLOOR[0], GP_FLOOR[2], -0.15, A, { pitch: 0.3 - f * (Math.PI / 2 + 0.3), headPitch: 0.2, armL: 0.3 + f, armR: 0.3 + f });
      return { place: "eve", pile: "open", actors: [{ key: "gp", look: gp(WHITE, 3.0), pose: { ...p, y: p.y * (1 - f) + 0.15 * A * f }, emo: "shock", s: A, seed: 4, closed: c.u > 0.6 }] };
    },
    lens: () => ({ pos: [GP_FLOOR[0] + 1.0, 2.3, GP_FLOOR[2] + 2.2], look: [GP_FLOOR[0] - 0.05, 0.3, GP_FLOOR[2] + 0.25], fov: 46, push: 0.05 }),
  },
  S44: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [stand("mom", MOM, -3.4, -2.2, 0.4, A, c.t, { armR: 2.6, outR: 0.1 }, "shock", 7, H.phone())] }),
    lens: fitUpper(["mom"], 10, 4, 38, 0.1, 0.66),
  },
  S45: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [
      lying("gp", gp(WHITE, 3.0), GP_FLOOR[0], GP_FLOOR[2] + 0.2, 0, A, c.t),
      seated("doc", DOCTOR, GP_FLOOR[0] - 1.3, GP_FLOOR[2] - 0.1, Math.PI / 2, A, c.t, { pitch: 0.35, headYaw: 0.4 * Math.sin(c.t * 6) }, "sad", 12),
    ] }),
    lens: (c, s) => ({ fit: [40, 18, 42], pts: [...flat(by(s, "gp")), ...upper(by(s, "doc"))], o: { pad: 0.78, face: 0.45, push: 0.06 } }),
  },
  S46: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [seated("doc", DOCTOR, GP_FLOOR[0] - 1.3, GP_FLOOR[2] - 0.1, Math.PI / 2, A, c.t, { pitch: 0.2 }, "sad", 12)] }),
    lens: fitHead("doc", 60, 4, 30, 0.1, 0.52),
  },
  S47: {
    stage: (c) => ({ place: "street", actors: [walker("dad", DAD, -3.0, NEAR - 0.2, Math.PI / 2, c.t, c.t - c.tau, 3.2, A, { pitch: 0.15 }, "shock", 8)] }),
    lens: (c, s) => ({ fit: [35, 6, 44], pts: body(by(s, "dad")), o: { pad: 0.74, face: 0.45, push: 0.04, follow: true } }),
  },
  S48: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [stand("dad", DAD, -2.4 + 0.8 * ss(0, 0.6, c.u), -0.4, 2.0, A, c.t, { armR: 1.4 }, "joy", 8, H.medicine())] }),
    lens: fitUpper(["dad"], 50, 6, 38, 0.08, 0.68),
  },
  S49: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [seated("gp", gp(WHITE, 3.0 + 0.35 * ss(0.4, 0.8, c.u)), GP_FLOOR[0], GP_FLOOR[2], -0.15, A, c.t, { armL: 0.8, armR: 0.9, headPitch: 0.4, pitch: -0.25 }, "sad", 4, 0, { side: "R", node: <Present p={[0, -0.06, 0.14]} look={{ s: [0.2, 0.14, 0.14], c: "#f4f4f2", ribbon: "#e0303a" }} open={ss(0, 0.4, c.u)} /> })] }),
    lens: fitUpper(["gp"], -30, 20, 36, 0.1, 0.66),
  },
  S50: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [
      stand("pell", MRS_PELL, -3.85, 3.2, Math.PI - 0.2, A, c.t, { armR: 0.9 }, "happy", 11, H.socks()),
      stand("ruby", RUBY, -2.55, 3.1, Math.PI + 0.2, K, c.t, { armR: 0.9 }, "happy", 13, H.cookies()),
    ] }),
    lens: fitBody(["pell", "ruby"], 180, 6, 42, 0.06, 0.8),
  },
  S51: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [stand("pell", MRS_PELL, 0.0, -1.1, -2.6, A, c.t, { armR: 1.3, pitch: 0.15 }, "love", 11, H.socks())] }),
    lens: fitUpper(["pell"], -150, 6, 38, 0.08, 0.66),
  },
  S52: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [lying("gp", gp(WHITE, 3.0), GP_FLOOR[0], GP_FLOOR[2] + 0.2, 0, A, c.t)], props: <Socks p={[GP_FLOOR[0] + 0.35, 0.02, GP_FLOOR[2] + 0.3]} yaw={0.4} /> }),
    lens: (c, s) => ({ fit: [-30, 45, 36], pts: flat(by(s, "gp")), o: { pad: 0.72, face: 0.5, push: 0.08 } }),
  },
  S53: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [stand("ruby", RUBY, 0.0, -1.0, -2.6, K, c.t, { armR: 1.3 }, "happy", 13, H.cookies())] }),
    lens: fitUpper(["ruby"], -150, 2, 38, 0.08, 0.66),
  },
  S54: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [
      lying("gp", gp(WHITE, 3.0), GP_FLOOR[0], GP_FLOOR[2] + 0.2, 0, A, c.t),
      stand("ruby", RUBY, -0.2, -1.0, -2.4, K, c.t, { headPitch: 0.4, armR: 0.6 }, "sad", 13, H.cookies()),
    ] }),
    lens: (c, s) => ({ fit: [-60, 20, 42], pts: [...flat(by(s, "gp")), ...body(by(s, "ruby"))], o: { pad: 0.78, face: 0.45, push: 0.06 } }),
  },
  // ================================================================ the reframe
  S55: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [wren(c, -0.8, -0.6, 0.6, { headPitch: 0.1 }, c.u > 0.5 ? "shock" : "sad")] }),
    lens: fitHead("wren", 15, 2, 28, 0.16, 0.5),
  },
  S56: {
    stage: (c) => ({ place: "eve", pile: "taped", actors: [seated("gp", gp(WHITE, 0.9, { hairStyle: "shaggy" }), GP_FLOOR[0], GP_FLOOR[2], -0.3, A, c.t, { armL: 1.0, armR: 1.1, headPitch: 0.35, pitch: 0.15 }, "love", 4, 0, H.box(0, 0, 1.5))], props: <TapeRoll p={[GP_FLOOR[0] + 0.55, 0, GP_FLOOR[2] + 0.25]} /> }),
    lens: fitUpper(["gp"], -30, 20, 36, 0.08, 0.66),
  },
  S57: {
    stage: (c) => {
      const k = Math.min(2, Math.floor(c.u * 3));
      const look = [gp(GREY, 0.4, { hairStyle: "shaggy" }), gp(GREY, 0.8), gp(WHITE, 1.2)][k];
      return { place: "eve", pile: "taped", actors: [seated("gp", look, GP_FLOOR[0], GP_FLOOR[2], -0.3, A, c.t, { armL: 1.0, armR: 1.1, headPitch: 0.3, pitch: 0.1 + k * 0.05 }, "love", 4, 0, H.box(k + 1, 0, 1.5))] };
    },
    lens: fitUpper(["gp"], -30, 20, 36, 0.06, 0.66),
  },
  S58: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [wren(c, -0.8, -0.6, 0.6, { headPitch: 0.15 }, "sad")] }),
    lens: fitHead("wren", 25, 4, 28, 0.12, 0.48),
  },
  S59: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [wren(c, -0.8, -0.6, 0.6, { armL: 0.9 * (1 - ss(0.5, 0.8, c.u)), armR: 0.9 * (1 - ss(0.5, 0.8, c.u)), headPitch: 0.45 * (1 - ss(0.5, 0.8, c.u)) - 0.1 }, c.u > 0.6 ? "sly" : "curious")] }),
    lens: fitUpper(["wren"], 15, 6, 34, 0.1, 0.62),
  },
  // ================================================================ the failures
  S60: {
    stage: (c) => ({ place: "bed", actors: [walker("wren", WREN, BX + 2.8, -1.1, -Math.PI / 2, c.t, c.t - c.tau, 2.2, K, { pitch: 0.12 }, "curious", 3)] }),
    lens: () => ({ pos: [BX - 0.8, 1.3, 1.8], look: [BX + 1.6, 0.8, -1.3], fov: 50, push: 0.05 }),
  },
  S61: {
    stage: (c) => ({ place: "bed", actors: [seated("wren", WREN, BX + 0.3, -1.05, Math.PI, K, c.t, { pitch: 0.5, armL: 1.2, armR: 1.2, headPitch: 0.1 }, "curious", 3)] }),
    lens: () => ({ pos: [BX + 2.1, 1.1, 0.7], look: [BX + 0.2, 0.3, -1.4], fov: 46, push: 0.06 }),
  },
  S62: {
    stage: () => ({ place: "bed", actors: [] }),
    lens: fitAt([BX - 0.4, 0.05, -1.75], 0.3, 10, 30, 32, 0.12),
  },
  S63: {
    stage: () => ({ place: "bed", actors: [] }),
    lens: fitAt([BX + 0.15, 0.1, -1.65], 0.15, 0, 12, 30, 0.12),
  },
  S64: {
    stage: () => ({ place: "bed", actors: [] }),
    lens: fitAt([BX + 0.55, 0.15, -1.75], 0.2, -15, 12, 30, 0.12),
  },
  S65: {
    stage: (c) => ({ place: "bed", actors: [seated("wren", WREN, BX + 0.6, -0.6, 0.2, K, c.t, { armL: 1.0 + 0.3 * Math.sin(c.t * 18), armR: 1.0 - 0.3 * Math.sin(c.t * 18), pitch: 0.2, headPitch: 0.3 }, "sly", 3)], props: (
      <group>
        <Present p={[BX + 0.55, 0, -0.1]} look={TAPED} tape={1} />
        <TapeRoll p={[BX + 0.95, 0, -0.2]} />
      </group>
    ) }),
    lens: fitUpper(["wren"], 10, 14, 38, 0.08, 0.7),
  },
  S66: {
    stage: () => ({ place: "bed", actors: [], props: (
      <group>
        <Present p={[BX + 0.2, 0, -0.4]} look={{ ...TAPED, c: "#2f9a4a" }} tape={3} lumpy={1} />
        <Present p={[BX + 0.65, 0, -0.5]} look={{ ...TAPED, s: [0.28, 0.2, 0.22], c: "#2f7de8" }} tape={3} lumpy={0.6} yaw={0.4} />
        <Present p={[BX + 0.42, 0, -0.05]} look={{ ...TAPED, s: [0.3, 0.36, 0.28], c: "#e0303a" }} tape={3} lumpy={0.8} yaw={-0.3} />
      </group>
    ) }),
    lens: fitAt([BX + 0.42, 0.2, -0.3], 0.42, 10, 22, 34, 0.12),
  },
  // ================================================================ the act
  S67: { stage: (c) => gpStage(c, WHITE, 3.0, 0.15, "sad", H.box(1, ss(0.2, 0.6, c.u))), lens: fitUpper(["gp"], -30, 20, 36, 0.1, 0.66) },
  S68: { stage: (c) => gpStage(c, WHITE, 3.0 - 0.4 * c.u, 0.15 - 0.2 * ss(0, 0.6, c.u), "curious", { side: "R", node: <LumpyScarf p={[0, -0.05, 0.1]} s={0.6} yaw={1.4} /> }), lens: fitBody(["gp"], -25, 8, 42, 0.06, 0.74) },
  S69: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [
      wren(c, -0.4, -0.75, 0.7, { armL: 0.5, armR: 0.5 }, "sad"),
      stand("mom", MOM, -1.3, -1.4, 0.7, A, c.t, {}, "sad", 7),
      stand("dad", DAD, -1.9, -0.9, 0.9, A, c.t, {}, "sad", 8),
    ] }),
    lens: fitUpper(["wren", "mom"], 40, 6, 38, 0.08, 0.72),
  },
  S70: { stage: (c) => gpStage(c, WHITE, 2.6, -0.05, "curious", H.box(3, ss(0.2, 0.7, c.u))), lens: fitUpper(["gp"], 30, 20, 36, 0.1, 0.66) },
  S71: { stage: (c) => gpStage(c, c.u < 0.4 ? WHITE : GREY, c.u < 0.4 ? 2.6 : 1.8, -0.05, c.u < 0.4 ? "curious" : "shock", H.mug()), lens: fitUpper(["gp"], -30, 20, 34, 0.12, 0.64) },
  S72: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [
      gpItem(c, GREY, 1.8, -0.05, "curious"),
      wren(c, GP_FLOOR[0] - 1.25, GP_FLOOR[2] + 0.35, 1.0, { armR: 1.3 * (1 - ss(0.5, 0.9, c.u)), pitch: 0.2 }, "curious", c.u < 0.6 ? H.box(2) : undefined),
    ] }),
    lens: (c, s) => ({ fit: [10, 14, 42], pts: [...upper(by(s, "gp")), ...upper(by(s, "wren"))], o: { pad: 0.76, face: 0.45, push: 0.06 } }),
  },
  S73: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [wren(c, GP_FLOOR[0] - 1.25, GP_FLOOR[2] + 0.35, 1.0, { pitch: 0.2, headPitch: 0.2 }, "sad")] }),
    lens: fitHead("wren", 35, 2, 28, 0.12, 0.48),
  },
  S74: { stage: (c) => gpStage(c, GREY, 1.8, -0.05, "shock", H.bird(ss(0.05, 0.45, c.u))), lens: fitUpper(["gp"], -30, 20, 36, 0.06, 0.66) },
  S75: {
    stage: (c) => gpStage(c, GREY, 1.8, -0.05, "sad", H.bird(1)),
    lens: (c) => ({ fit: [-15, 30, 32], pts: around([GP_FLOOR[0] - 0.05, 0.55, GP_FLOOR[2] + 0.55], 0.25), o: { pad: 0.6, face: 0.5, push: 0.12 } }),
    dof: 2.0,
  },
  S76: { stage: (c) => gpStage(c, c.u < 0.5 ? GREY : BROWN, c.u < 0.5 ? 1.8 - 1.2 * c.u : 0.5, -0.05, "curious", undefined, c.u > 0.5 ? { hairStyle: "shaggy" } : {}), lens: fitUpper(["gp"], -30, 20, 34, 0.1, 0.64) },
  S77: { stage: (c) => gpStage(c, BROWN, 0.5, -0.05, "curious", undefined, { hairStyle: "shaggy" }, c.u < 0.35), lens: fitHead("gp", -15, 2, 28, 0.14, 0.48) },
  S78: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [
      { ...seated("gp", GRANDPA_80, GP_FLOOR[0], GP_FLOOR[2], -0.6, A, c.t, { armL: 0.5, armR: 0.5, headYaw: -0.4 }, "happy", 4) },
      wren(c, GP_FLOOR[0] - 1.25, GP_FLOOR[2] + 0.35, 1.0, { pitch: 0.2 }, "curious"),
    ] }),
    lens: (c, s) => ({ fit: [10, 14, 40], pts: [...upper(by(s, "gp")), ...upper(by(s, "wren"))], o: { pad: 0.74, face: 0.45, push: 0.07 } }),
  },
  S79: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [wren(c, GP_FLOOR[0] - 1.25, GP_FLOOR[2] + 0.35, 1.0, { pitch: 0.2, headPitch: 0.15 }, "sad")] }),
    lens: fitHead("wren", 35, 2, 28, 0.1, 0.48),
  },
  S80: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [seated("gp", GRANDPA_80, GP_FLOOR[0], GP_FLOOR[2], -0.6, A, c.t, { armL: 0.5, armR: 0.5, headYaw: -0.3 }, "happy", 4)] }),
    lens: fitHead("gp", -25, 2, 28, 0.1, 0.48),
  },
  S81: {
    stage: (c) => ({ place: "eve", pile: "open", light: true, actors: [
      seated("gp", GRANDPA_80, GP_FLOOR[0], GP_FLOOR[2], -0.6, A, c.t, { armL: 1.2, armR: 1.4, outL: -0.3, outR: -0.2, headYaw: -0.3 }, "joy", 4),
      wren(c, GP_FLOOR[0] - 1.05, GP_FLOOR[2] + 0.05, 1.3, { pitch: 0.25, armL: 1.0, armR: 1.0 }, "love"),
    ] }),
    lens: (c, s) => ({ fit: [10, 14, 38], pts: [...upper(by(s, "gp")), ...upper(by(s, "wren"))], o: { pad: 0.72, face: 0.45, push: 0.08 } }),
  },
  // ================================================================ the coda (and the loop)
  S82: {
    stage: (c) => ({ place: "home", pile: "none", actors: [
      wren(c, 2.6, -2.45, 0, { armL: 1.0 + 0.2 * Math.sin(c.t * 7), armR: 1.0, pitch: 0.12 }, "joy"),
      stand("gp", GRANDPA_80, 1.65, -1.85, 1.2, A, c.t, { armL: 0.9 + 0.2 * Math.sin(c.t * 6 + 1), armR: 0.9, pitch: 0.1 }, "joy", 4),
    ], props: <CraftMess /> }),
    lens: (c, s) => ({ fit: [15, 16, 42], pts: [...upper(by(s, "wren")), ...upper(by(s, "gp")), ...around([2.6, 0.45, -1.75], 0.35)], o: { pad: 0.76, face: 0.45, push: 0.07 } }),
  },
  S83: {
    stage: () => ({ place: "home", pile: "none", actors: [], props: (
      <group>
        <CraftMess />
        <Present p={[2.35, 0.42, -1.75]} look={{ ...HOMEMADE, c: "#e0303a" }} lumpy={1} tape={2} />
        <Present p={[2.85, 0.42, -1.7]} look={{ ...HOMEMADE, s: [0.24, 0.3, 0.22] }} lumpy={1} tape={2} yaw={0.5} />
      </group>
    ) }),
    lens: fitAt([2.6, 0.6, -1.72], 0.32, 10, 20, 34, 0.12),
  },
  S84: {
    // LOOP: they walk in from the left and stop on S01's first frame; the lens eases onto S01's start
    stage: (c) => openStage(c, 0, ss(0, 0.85, c.u)),
    lens: (c) => {
      // ends exactly on S01's first camera, so the cut back to the start is invisible
      const o = camFor("S01", 0, SHOTS[0].t);
      const e = 1 - ss(0, 0.92, c.u);
      return { cam: { ...o, pos: [o.pos[0] - 1.0 * e, o.pos[1] + 0.1 * e, o.pos[2] + 0.7 * e], look: [o.look[0] - 0.7 * e, o.look[1], o.look[2]] } };
    },
  },
};

/** Dad greying as he opens (S07, S10): his hair and a beard go grey with u */
function gpLikeDad(u: number): Look {
  return u < 0.5 ? DAD : { ...DAD, hair: GREY, acc: { ...DAD.acc, mustache: GREY } };
}
/** Grandpa on the floor on Christmas Eve, propped up, at a given age */
function gpItem(c: Ctx, hair: string, beard: number, stoop: number, emo: Emotion, held?: Held, extra: Partial<Look> = {}, closed = false): Item {
  const it = seated("gp", gp(hair, beard, extra), GP_FLOOR[0], GP_FLOOR[2], -0.15, A, c.t, { armL: 0.95, armR: 1.0, headPitch: 0.25, pitch: stoop }, emo, 4, 0, held);
  return { ...it, closed };
}
function gpStage(c: Ctx, hair: string, beard: number, stoop: number, emo: Emotion, held?: Held, extra: Partial<Look> = {}, closed = false): Stage {
  return { place: "eve", pile: "open", light: true, actors: [gpItem(c, hair, beard, stoop, emo, held, extra, closed)] };
}
/** the craft mess on the coffee table */
const CraftMess: React.FC = () => (
  <group>
    <LumpyScarf p={[2.25, 0.43, -1.6]} s={0.4} />
    {[0, 1, 2, 3, 4].map((i) => <Bx key={i} s={[0.08, 0.004, 0.05]} p={[2.15 + i * 0.2, 0.425, -1.55 - (i % 2) * 0.12]} r={[0, i, 0]} c={["#e0303a", "#ffd23a", "#2f7de8", "#3fae4a", "#ff6ab4"][i]} round={0} />)}
    <TapeRoll p={[3.0, 0.42, -1.9]} />
  </group>
);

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
/** keep every lens inside its room (the cat video's lesson: a lens behind a wall shows black) */
const ROOMS: Partial<Record<Place, [number, number, number, number]>> = { home: [-5.8, -3.8, 5.8, 3.8], eve: [-5.8, -3.8, 5.8, 3.8], bed: [BX - 3.3, -3.85, BX + 3.3, 4.6] };
const clampCam = (c: Cam, place: Place): Cam => {
  const r = ROOMS[place];
  if (!r) return c;
  const p: V3 = [Math.min(r[2], Math.max(r[0], c.pos[0])), Math.min(2.8, Math.max(0.15, c.pos[1])), Math.min(r[3], Math.max(r[1], c.pos[2]))];
  return { ...c, pos: p };
};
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
    return clampCam(f(t, c.tau, shot.t, shot.end), stg.place);
  }
  const k = 1 - (L.push ?? 0.06) * c.tau;
  const p = L.pos, s = L.look;
  return clampCam(aim([s[0] + (p[0] - s[0]) * k, s[1] + (p[1] - s[1]) * k, s[2] + (p[2] - s[2]) * k], s, L.fov, L.face ?? 0.46), stg.place);
};
export const stageAt = (id: string, i: number, t: number) => {
  const shot = SHOTS[i];
  const d = shot.end - shot.t;
  const stg = SPECS[id].stage({ t, tau: t - shot.t, d, u: Math.min(1, Math.max(0, (t - shot.t) / d)) });
  const gs = GEST[id];
  if (!gs) return stg;
  return { ...stg, actors: stg.actors.map((a) => { const g = gs.find((x) => x[0] === a.key); return g ? { ...a, pose: gesture(a.pose, g[1], t - shot.t, d, g[2] ?? 0.12, a.seed) } : a; }) };
};

// ------------------------------------------------------------------ gestures (pose-to-pose acting, the reference style)
type G = "shock" | "cover" | "facepalm" | "cheer" | "shrug" | "point" | "present" | "sob" | "hug" | "stop" | "laugh";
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
  if (live && g === "shrug") out.headYaw += 0.12 * Math.sin(e * 3);
  if (live && g === "facepalm") out.headYaw += 0.1 * Math.sin(e * 6);
  return out;
};
/** shot -> [actor, gesture, where it hits (0..1)]; S01 and S84 have none (the loop frame must not move) */
const GEST: Record<string, [string, G, number?][]> = {
  S02: [["man", "facepalm"]], S03: [["baby", "cheer"]], S06: [["mom", "shrug"], ["dad", "facepalm", 0.3]],
  S07: [["dad", "shock", 0.35]], S10: [["dad", "shock", 0.4], ["wren", "cover", 0.55]], S12: [["man", "cheer", 0.5]],
  S14: [["wren", "shrug"]], S15: [["wren", "point"]], S18: [["mom", "shrug"]], S22: [["wren", "cheer"]],
  S24: [["k1", "laugh"], ["k3", "laugh", 0.25]], S29: [["gp", "stop", 0.35]], S38: [["gp", "shock", 0.4]],
  S41: [["gp", "shock"]], S43: [["wren", "shock"]], S44: [["mom", "facepalm"]], S46: [["doc", "shrug"]],
  S48: [["dad", "present", 0.3]], S50: [["pell", "present"], ["ruby", "present", 0.3]], S51: [["pell", "present"]],
  S53: [["ruby", "present"]], S54: [["ruby", "sob", 0.4]], S55: [["wren", "shock", 0.3]], S58: [["wren", "sob"]],
  S59: [["wren", "point", 0.6]], S69: [["wren", "sob"], ["mom", "facepalm", 0.3], ["dad", "shrug", 0.2]],
  S71: [["gp", "shock", 0.45]], S72: [["wren", "present"]], S73: [["wren", "sob"]], S74: [["gp", "shock", 0.3]],
  S76: [["gp", "shock", 0.5]], S78: [["wren", "cover", 0.3]], S79: [["wren", "cover"]], S81: [["wren", "hug"], ["gp", "hug"]],
  S82: [["wren", "cheer", 0.4], ["gp", "cheer", 0.55]],
};

// ------------------------------------------------------------------ 2D icons over the 3D scene (the reference style)
type Icon = "?" | "!" | "sweat" | "sparkle" | "heart" | "tear";
const ICONS: Record<string, [string, Icon, number?][]> = {
  S06: [["mom", "sweat", 0.3]], S07: [["dad", "!", 0.35]], S10: [["dad", "!", 0.4]], S12: [["man", "sparkle", 0.4]],
  S14: [["wren", "?", 0.15]], S15: [["wren", "?", 0.2]], S38: [["gp", "sweat", 0.45]],
  S43: [["wren", "!"]], S44: [["mom", "sweat"]], S54: [["ruby", "tear", 0.45]], S55: [["wren", "!", 0.3]],
  S58: [["wren", "tear", 0.2]], S68: [["gp", "sparkle", 0.3]], S71: [["gp", "sweat", 0.5]], S73: [["wren", "tear", 0.25]],
  S74: [["gp", "!", 0.3]], S76: [["gp", "sparkle", 0.4]], S77: [["gp", "sparkle", 0.1]], S81: [["wren", "heart", 0.3]],
  S82: [["gp", "heart", 0.4]],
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

const PLACE_MOOD: Record<Place, string> = { home: "home", eve: "tree", bed: "night", street: "street", hall: "hall" };
const World: React.FC<{ stg: Stage; t: number }> = ({ stg, t }) => {
  if (stg.place === "street")
    return (
      <NightStreet t={t}>
        <SnowGround area={[-14, -6.9, 14, -3.9]} />
        <SnowGround area={[-14, 4.0, 14, 9]} />
        <Snow centre={[0, 2.2, NEAR - 0.6]} box={[9, 4.5, 3.2]} t={t} />
      </NightStreet>
    );
  if (stg.place === "hall") return <Hallway t={t} />;
  if (stg.place === "bed")
    return (
      <Bedroom t={t} clock="11:58">
        <LumpyScarf p={[BX - 0.4, 0, -1.75]} s={0.7} yaw={0.2} />
        <LumpyMug p={[BX + 0.15, 0, -1.65]} />
        <Birdhouse p={[BX + 0.55, 0, -1.75]} yaw={0.3} />
      </Bedroom>
    );
  const night = stg.place === "eve";
  return (
    <Home t={t} phone={false} night={night}>
      <Tree p={TREE_P} t={t} />
      {stg.pile === "taped" ? <PresentPile {...PILES.taped} tape={1} /> : null}
      {stg.pile === "open" ? <PresentPile {...PILES.open} open={6} /> : null}
      {night && stg.light ? <pointLight position={[-3.4, 2.4, -2.0]} intensity={2.2} distance={5} color="#ffe0b0" /> : null}
    </Home>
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
  return { zoom, shake, flash };
};
const BIG = FX.map((f) => f.t);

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
  // S01 and S84 share the loop frame: no roll there, so the cut back to the start is invisible
  const loop = shot.id === "S01" || shot.id === "S84";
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
  const mood = stg.place === "street" || stg.place === "hall" ? moodFor(stg.place, shot.id, c1, stg.place === "street") : moodOf(PLACE_MOOD[stg.place], shot.id, c1);
  const tc = n0 / FPS;
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View mood={mood} cam={cam} t={lt(t)} blur={spec.dof ?? 1.2}>
        <World stg={stg} t={lt(t)} />
        {stg.props}
        {stg.actors.map((a) => (
          <Blocky key={a.key} pose={a.pose} look={a.look} emotion={a.emo} blink={a.closed || blinkAt(lt(t), a.seed)} scale={a.s} held={a.held} />
        ))}
      </View>
      <IconLayer id={shot.id} stg={stg} cam={cam} tau={tau} d={shot.end - shot.t} t={t} />
      {fx.flash > 0.01 ? <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(255,250,235,1) 0%, rgba(255,240,200,0.75) 55%, rgba(255,230,180,0.5) 100%)", opacity: 0.8 * fx.flash }} /> : null}
      {captions && ready ? <PopCaptions chunks={CHUNKS} t={tc} until={CAP_UNTIL} big={BIG} /> : null}
    </AbsoluteFill>
  );
};
