// "Your Imaginary Friend Retires": 92 shots, hard cuts on the words (plan.gen.ts), a push-in inside every shot. Each
// shot stages its actors and props as pure functions of the time inside the shot (tau); Fit() finds the lens distance.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SUB, subFrame, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { makeChunks } from "../engine/core/captions";
import { PopCaptions } from "../library/PopCaptions";
import { Blocky } from "../blocky/Blocky";
import type { Held, Look } from "../blocky/Blocky";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { L, ss } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { alivePose, autoBlink, bigMove, hop } from "../library/acting";
import { facePoint, SINK } from "../library/characters";
import { aim } from "../engine/core/rig";
import { Fit } from "../library/fit";
import type { FitOpts } from "../library/fit";
import { Hallway, NightStreet, STREET } from "../library/places";
import { DURATION, SHOTS, WORDS } from "../plan.gen";
import { C1, C2, C3, DRAGON, DRIVER, GIRL, GUS, GUS_HAT, KID, KID_HAT, LADY, MOM, MOVER, NEIGHBOR, NEWKID, ROBOT, S, SISTER, TEACHER } from "./cast";
import { moodOf } from "./moods";
import { BUS, BusInside, BusOutside, Cafeteria } from "./bus";
import type { RiderLook } from "./bus";
import { Ball, Bx, Cyl, Home, HOME } from "./home";
import { FxNode, Street } from "./town";
import { Eyeball, Hand, Jelly } from "./monsters";
import type { Fx } from "./town";
import { AutoDoor, Cake, Canada, Classroom, CLOSET, DINE, Dining, GirlRoom, GR, Lanterns, lanternRow, MH, MomHouse, NightRoad, OpenCase, Plate, Puffs, RuleSign, Ruler, Sandwich, SofaGuy, Soup, Suitcase } from "./sets";

export const FILM_FRAMES = DURATION;
const FPS = 30;
type Item = { key: string; look: Look; pose: Pose; emo: Emotion; s: number; seed: number; ghost?: number; held?: Held; chest?: React.ReactNode; gy: number; sit?: boolean };
type Op = { emo?: Emotion; s?: number; gy?: number; o?: Partial<Pose>; ghost?: number; held?: Held; seat?: number; w?: number; up?: number; flip?: boolean };
type C = { t: number; tau: number; d: number; u: number };
let T0 = 0;
let N = 0;
let TAU = 9; // seconds since the cut (the settle every body does as a shot opens)
/** a big move with wind-up and overshoot, from second t0 of the shot */
const mv = (c: C, t0: number, dur: number, from: number, to: number) => bigMove(c.tau, t0, dur, from, to);
const jump = (c: C, t0: number, h: number, dur = 0.34) => hop(c.tau, t0, dur, h)[0];
const sw = (c: C, amp: number, f: number, ph = 0) => amp * Math.sin(c.tau * f + ph);
const walk = (c: C, amp = 0.45, f = 10): Partial<Pose> => ({ legL: sw(c, amp, f), legR: -sw(c, amp, f), armL: -sw(c, amp, f), armR: sw(c, amp, f) });
const when = (c: C, at: number, before: Emotion, after: Emotion): Emotion => (c.tau < at ? before : after);
const sob = (c: C): Partial<Pose> => ({ bob: -0.028 * Math.abs(Math.sin(c.tau * 9)), headPitch: 0.1 + 0.05 * Math.sin(c.tau * 9) });
const a = (key: string, look: Look, x: number, z: number, yaw: number, op: Op = {}): Item => {
  const s = op.s ?? 1, gy = op.gy ?? 0, seed = 3 + (N++ % 9) + key.length;
  const sit = op.seat !== undefined;
  const y = (sit ? gy + op.seat! + 0.14 * s : gy + (L - SINK) * s) + (op.up ?? 0);
  const legs = sit ? { legL: Math.PI / 2, legR: Math.PI / 2, armL: 0.55, armR: 0.55 } : {};
  const p: Pose = { x, y, z, yaw, pitch: 0, legL: 0, legR: 0, armL: 0.06, armR: 0.06, outL: 0.05, outR: 0.05, headPitch: 0, headYaw: 0, ...legs, ...(op.o ?? {}) };
  if (sit && op.o?.pitch) { p.legL += op.o.pitch; p.legR += op.o.pitch; }
  p.bob = (p.bob ?? 0) - 0.04 * Math.exp(-TAU * 7) * Math.cos(TAU * 20 + (N % 3));
  return { key, look, pose: alivePose(p, T0, seed, op.w ?? 1), emo: op.emo ?? "happy", s, seed, ghost: op.ghost, held: op.held, gy, sit };
};
const kid = (x: number, z: number, yaw: number, op: Op = {}, hat = false) => a("kid", hat ? KID_HAT : KID, x, z, yaw, op);
const gus = (x: number, z: number, yaw: number, op: Op = {}, hat = false) => a("gus", op.flip ? (hat ? GUS_HAT_F : GUS_F) : hat ? GUS_HAT : GUS, x, z, yaw, { s: S.gus, ...op });
const mom = (x: number, z: number, yaw: number, op: Op = {}) => a("mom", MOM, x, z, yaw, { s: S.adult, emo: "flat", ...op });
const GUS_F: Look = { ...GUS, acc: { ...GUS.acc, tailFlip: true } }, GUS_HAT_F: Look = { ...GUS_HAT, acc: { ...GUS_HAT.acc, tailFlip: true } };
const girl = (x: number, z: number, yaw: number, op: Op = {}) => a("girl", GIRL, x, z, yaw, { s: S.girl, emo: "joy", ...op });
const driver = (x: number, z: number, yaw: number, op: Op = {}) => a("driver", DRIVER, x, z, yaw, { s: S.adult, emo: "flat", ...op });
const robot = (x: number, z: number, yaw: number, op: Op = {}) => a("robot", ROBOT, x, z, yaw, op);
const dragon = (x: number, z: number, yaw: number, op: Op = {}) => a("dragon", DRAGON, x, z, yaw, { s: 1.35, ...op });
const x2 = (key: string, look: Look, x: number, z: number, yaw: number, op: Op = {}) => a(key, look, x, z, yaw, op);
const CASE = (tag?: string, c?: string, side: "L" | "R" = "R", s = 1): Held => ({ side, node: <Suitcase p={[0, 0, 0]} yaw={0.35} tag={tag} c={c} s={s} /> });
const WAVE = (c: C, side: "L" | "R" = "R"): Partial<Pose> => (side === "R" ? { armR: 0.2, outR: 2.45 + 0.28 * Math.sin(c.t * 9) } : { armL: 0.2, outL: 2.45 + 0.28 * Math.sin(c.t * 9) });
const UP = (c: C): Partial<Pose> => ({ outL: 2.5 + 0.15 * Math.sin(c.t * 14), outR: 2.5 - 0.15 * Math.sin(c.t * 14), armL: 0.1, armR: 0.1 });
const shrug = (c: C, t0 = 0.05): Partial<Pose> => ({ armL: mv(c, t0, 0.4, 0.1, 0.75), armR: mv(c, t0, 0.4, 0.1, 0.75), outL: mv(c, t0, 0.4, 0.05, 0.6), outR: mv(c, t0, 0.4, 0.05, 0.6) });
const HOLD: Partial<Pose> = { armL: 1.2, armR: 1.2, outL: -0.05, outR: -0.05 };

// ------------------------------------------------------------------ framing helpers
const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const topOf = (i: Item) => 1.16 + (i.look.acc?.party ? (i.look.hairStyle === "shaggy" ? 0.31 : 0.27) : i.look.acc?.horns ? 0.13 : 0);
const body = (i: Item): V3[] => { const p = i.pose, s = i.s, low = i.sit ? 0.2 : L; return box([p.x - 0.42 * s, p.y - low * s, p.z - 0.25 * s], [p.x + 0.42 * s, p.y + topOf(i) * s, p.z + 0.25 * s]); };
const upper = (i: Item): V3[] => { const p = i.pose, s = i.s; return box([p.x - 0.42 * s, p.y - 0.02 * s, p.z - 0.2 * s], [p.x + 0.42 * s, p.y + topOf(i) * s, p.z + 0.2 * s]); };
const bust = (i: Item): V3[] => { const p = i.pose, s = i.s; return box([p.x - 0.36 * s, p.y + 0.36 * s, p.z - 0.18 * s], [p.x + 0.36 * s, p.y + topOf(i) * s, p.z + 0.18 * s]); };
const head = (i: Item): V3[] => { const f = facePoint(i.pose, i.s), r = 0.17 * i.s, e = (topOf(i) - 1.16) * i.s; return box([f[0] - r, f[1] - r * 1.1, f[2] - r], [f[0] + r, f[1] + r * 1.2 + e, f[2] + r]); };
const near = (c: V3, r: number): V3[] => box([c[0] - r, c[1] - r, c[2] - r], [c[0] + r, c[1] + r, c[2] + r]);

type SetOpts = { near?: boolean; night?: boolean; couch?: boolean; dining?: boolean; board?: string; desks?: boolean; hole?: boolean; tea?: boolean; pic?: string; chairs?: [boolean, boolean]; curtain?: number; hide?: number[]; bus?: { x?: number; door?: number; riders?: (RiderLook | null)[]; z?: number } | null };
export type Stage = { act: Item[]; props?: React.ReactNode; fx?: Fx[]; set?: SetOpts };
type M = Record<string, Item>;
type Shot = { lens: [number, number, number]; st: (c: C) => Stage; pts: (m: M, c: C) => V3[]; o: FitOpts & { dof?: number; cut?: number } };
const sh = (lens: [number, number, number], st: Shot["st"], pts: Shot["pts"], o: Shot["o"] = {}): Shot => ({ lens, st, pts, o });
const CUP0: V3 = [0.3, GR.th + 0.06, GR.table[2] + 0.12];
const L3 = (a0: number, b0: number, u: number) => a0 + (b0 - a0) * u;
const D = (deg: number) => (deg * Math.PI) / 180;
const heart = (tau: number, at: number, p: V3, s = 1): Fx => ({ kind: "heart", p, u: (tau - at) / 0.9, s });

// the bus outside: parked with its door by the near sidewalk
const BX = -2.5, G = 0.12, WZ = 3.55;
const FRIENDS: (RiderLook | null)[] = [{ c: "#4fc46a", face: "sad", horns: "#fff0c8", eyes: 1, teeth: 3 }, { c: "#b8c4d4", face: "flat", eyes: 4, top: "toast" }, { c: "#ff8ac8", face: "happy", top: "stalks", eyes: 3, shape: "blob" }, { c: "#ffb52a", face: "sad", top: "fingers", teeth: 5, eyes: 0 }, { c: "#5fd8ff", face: "flat", top: "fin", eyes: 1, teeth: 2 }, { c: "#b48cf0", face: "sad", top: "stalks", eyes: 0, teeth: 1, shape: "blob" }, { c: "#ff7a5a", face: "happy", horns: "#fff0c8", eyes: 5, teeth: 6 }, { c: "#9be36e", face: "flat", top: "fin", eyes: 3, teeth: 1 }, null];
const KIDFACE: RiderLook = { c: "#f0c090", face: "flat", hair: "#6a3a1c" };
const ONE = (face: RiderLook["face"]): (RiderLook | null)[] => [null, null, null, null, null, { ...KIDFACE, face }, null, null, null];
const SEAT = (r: number) => BUS.rowZ(r + 3) + 0.02; // passengers sit in the back half, the lens stands in the front
const hideRows = (...r: number[]) => r.flatMap((k) => [BUS.num(k, true), BUS.num(k, false)]);
const LUGGAGE = (z: number) => <>{([[-0.75, 0.55, "#e0423a", 0.3], [0.7, 0.75, "#2aa58a", -0.4], [-0.62, 1.35, "#ffc93a", -0.2], [0.55, 1.6, "#8a5ad8", 0.25], [-1.35, 0.95, "#3a8af0", 0.1], [1.4, 1.15, "#ff8ab8", -0.15]] as [number, number, string, number][]).map(([x, dz, c, y], i) => <Suitcase key={i} p={[x, 0.42, z + dz]} yaw={y} c={c} s={0.95} />)}</>;
const CREW = (c: C, r: number): Item[] => [x2("bg1", { ...ROBOT, skin: "#ff8a7a", shirt: "#e85a5a", pants: "#8a3040" }, 1.6, SEAT(r), -0.1, { seat: BUS.seatTop, emo: "sad", o: { headYaw: sw(c, 0.2, 2) } }), x2("bg2", { ...DRAGON, skin: "#ffb52a", shirt: "#e8902a", pants: "#b8681a" }, -1.5, SEAT(r), 0.1, { seat: BUS.seatTop, emo: "curious", s: 1.15, o: { headYaw: sw(c, 0.25, 1.7) } })];
const TZ = GR.table[2];
const seatGirl = (c: C, emo: Emotion, o: Partial<Pose> = {}) => girl(-0.9, TZ - 0.02, 1.0, { emo, seat: 0.33, o: { headYaw: -0.35, ...o } });

/** the other tables are full: everyone sits with someone */
const DINERS = (c: C, near = false): Item[] => ([[1.05, -0.62, C1, 0], [1.95, -0.62, C2, 0], [2.9, -0.62, NEWKID, 0], [3.7, -0.62, C3, 0], [1.3, 1.98, C3, 0], [2.2, 1.98, C1, 0], [3.1, 1.98, C2, 0]] as [number, number, Look, number][]).slice(near ? 0 : 0, near ? 7 : 4).map(([x, z, look], i) => x2(`d${i}`, look, x, z, 0, { seat: 0.46, emo: i % 3 ? "joy" : "happy", o: { headYaw: (i % 2 ? -0.6 : 0.6) + sw(c, 0.12, 4 + i), armL: 0.8 + sw(c, 0.2, 7 + i) } }));

const HOMELAMPS = [...lanternRow(7, -4.2, 4.2, -2.9, 2.8, 0.16)];
const HOMELAMPS2 = [...HOMELAMPS, ...lanternRow(5, -2.8, 1.8, 0.5, 2.92, 0.15), ...lanternRow(4, -2.2, 1.2, 1.5, 2.94, 0.15)];
const CAFELAMPS = [...lanternRow(8, -4.5, 4.5, -3.0, 2.9, 0.18), ...lanternRow(6, -3.4, 3.4, -1.2, 2.94, 0.18)];
const SPECS: Record<string, Shot> = {
  // ---------------------------------------------------------------- the law
  world: sh([4, 2, 54], (c) => ({ act: [gus(-0.6, -3.5, 0.12, { emo: "joy", o: WAVE(c, "L") }), kid(0.75, -3.0, -0.08, { emo: "joy", up: jump(c, 0.12, 0.16) }), dragon(-2.9, -6.0, 0.4, { emo: "happy", up: jump(c, 0.3, 0.2) }), x2("c1", C1, -1.95, -5.6, 0.3, { emo: "joy" }), x2("c2", C2, 3.3, -6.1, -0.4, { emo: "joy" })], props: <Eyeball p={[2.05, 0.02, -5.6]} yaw={-0.3} t={c.t} s={1.25} /> }), (m) => [...body(m.gus), ...body(m.kid)], { pad: 0.86, face: 0.46 }),
  turn10: sh([-14, 5, 42], (c) => ({ act: [x2("c1", NEWKID, -1.0, -1.95, 0, { emo: "love", o: { ...UP(c) }, gy: 0.12, up: jump(c, 0.08, 0.14) + jump(c, 0.5, 0.14) }), robot(-2.1, -2.2, 0.35, { emo: "joy", s: 1.1, up: jump(c, 0.28, 0.1), o: { armL: 0.9 + sw(c, 0.5, 16), armR: 0.9 - sw(c, 0.5, 16) } })], set: { dining: true }, props: <><Cake p={[DINE[0], 0.75, DINE[2] + 0.05]} t={c.t} s={1.25} /></>, }), (m) => [...upper(m.c1), ...head(m.robot), ...near([DINE[0], 0.85, DINE[2] + 0.1], 0.25)], { pad: 0.8, face: 0.44 }),
  retires: sh([24, 3, 40], (c) => ({ act: [robot(-0.55 + 0.4 * c.tau, -2.9, 0.5, { emo: "flat", held: CASE(undefined, "#e0423a"), o: { legL: 0.35 * Math.sin(c.t * 7), legR: -0.35 * Math.sin(c.t * 7), armL: 0.3 * Math.sin(c.t * 7) } }), x2("c1", NEWKID, -1.35, -3.5, 0.7, { emo: "cry", o: WAVE(c) })] }), (m) => [...body(m.robot), ...head(m.c1)], { pad: 0.82, face: 0.44 }),
  pack: sh([18, 14, 42], (c) => ({ act: [dragon(-1.0, -1.98, 0.05, { emo: "sad", o: { armL: 1.0 + 0.2 * Math.sin(c.t * 5), armR: 1.0 - 0.2 * Math.sin(c.t * 5), headPitch: 0.3 } })], set: { night: true, dining: true }, props: <OpenCase p={[DINE[0], 0.75, DINE[2] + 0.02]} c="#2aa58a"><Ball r={0.07} p={[-0.24, 0.2, 0.05]} c="#ff5f6e" /><Bx s={[0.2, 0.1, 0.24]} p={[0.0, 0.19, 0]} c="#ffd23a" /><Bx s={[0.16, 0.07, 0.2]} p={[0.25, 0.18, 0.04]} c="#5fb8ff" r={[0, 0.4, 0]} /></OpenCase> }), (m) => [...upper(m.dragon), ...near([DINE[0], 0.85, DINE[2]], 0.4)], { pad: 0.84, face: 0.46 }),
  shake: sh([6, 4, 44], (c) => ({ act: [robot(2.05, WZ, 1.2, { gy: G, emo: "sad", s: 1.15, o: { armR: 1.2 + 0.1 * Math.sin(c.t * 12), headYaw: -0.5 } }), x2("c1", NEWKID, 3.1, WZ + 0.05, -1.2, { gy: G, emo: "sad", o: { armL: 1.35 + 0.1 * Math.sin(c.t * 12), headYaw: 0.5 } })], set: { bus: { door: 1 } } }), (m) => [...upper(m.robot), ...upper(m.c1)], { pad: 0.84, face: 0.44 }),
  bus: sh([60, 7, 50], (c) => ({ act: [robot(1.75 - 0.25 * Math.min(1, c.tau), 3.45 - 0.2 * Math.min(1, c.tau), Math.PI * 0.86, { gy: G, emo: "sad", s: 1.15, held: CASE(undefined, "#e0423a", "L"), o: { ...walk(c, 0.25, 9), armL: 0.06, headYaw: -1.2 } }), x2("c1", NEWKID, 3.2, 4.2, -2.2, { gy: G, emo: "cry", o: { ...WAVE(c, "L"), headYaw: 1.2 } })], set: { bus: { door: 1, riders: FRIENDS } }, props: <><Eyeball p={[0.55, G, 3.55]} yaw={1.2} t={c.t} mood="sad" bag /><Hand p={[-0.7, G, 3.5]} yaw={1.2} t={c.t} mood="sad" /></> }), (m) => [...body(m.robot), ...body(m.c1), [0.2, 3.0, 2.5]], { pad: 0.9, face: 0.46 }),
  watch: sh([-12, 0, 34], (c) => ({ act: [robot(2.4, WZ, -0.05, { gy: G, emo: when(c, 0.22, "curious", "love"), s: 1.15, held: { side: "L", node: <group position={[0, -0.02, 0]}><Cyl r={0.12} h={0.035} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c="#ffc93a" e={0.35} seg={26} /><Cyl r={0.095} h={0.04} p={[0, 0, 0.004]} rot={[Math.PI / 2, 0, 0]} c="#fffbe8" seg={26} /><Bx s={[0.012, 0.07, 0.01]} p={[0, 0.03, 0.03]} c="#1a1a22" /><Bx s={[0.05, 0.012, 0.01]} p={[0.022, 0, 0.03]} c="#1a1a22" /><Bx s={[0.07, 0.12, 0.02]} p={[0, 0.17, 0]} c="#d89a1a" /><Bx s={[0.07, 0.12, 0.02]} p={[0, -0.17, 0]} c="#d89a1a" /></group> }, o: { armL: mv(c, 0.02, 0.4, 0.9, 2.0), outL: 0.12, headYaw: 0.25 } })], set: { bus: { door: 1, riders: FRIENDS } }, fx: [heart(c.tau, 0.5, [2.0, 1.9, 3.7], 0.8)] }), (m) => [...bust(m.robot), ...near([2.9, 1.75, 3.9], 0.16)], { pad: 0.84, face: 0.44 }),
  cake: sh([10, 4, 40], (c) => ({ act: [dragon(2.0, WZ, 0.12, { gy: G, emo: "joy", o: { ...HOLD, headYaw: sw(c, 0.2, 6), bob: -0.02 * Math.abs(Math.sin(c.tau * 8)) } }), robot(3.25, 3.0, -0.3, { gy: G, emo: "flat", s: 1.15, o: { headYaw: 0.5 } })], set: { bus: { riders: FRIENDS } }, props: <Cake p={[2.07, 1.17, 4.17]} t={c.t} s={1.35} /> }), (m) => [...upper(m.dragon), ...head(m.robot)], { pad: 0.82, face: 0.44 }),
  rule: sh([-8, -3, 34], (c) => ({ act: [driver(2.3, WZ, -0.08, { gy: G, emo: "angry", o: { armL: 2.55 + sw(c, 0.22, 15), outL: 0.25, headPitch: 0.05, pitch: mv(c, 0, 0.4, 0, 0.08) } })], set: { bus: { door: 1 } } }), (m) => bust(m.driver), { pad: 0.8, face: 0.44 }),
  sign: sh([-6, 1, 48], (c) => ({ act: [robot(1.2 + sw(c, 0.012, 60), WZ + 0.45, 0.25, { gy: G, emo: "scared", s: 1.15, o: { headPitch: -0.3, headYaw: 0.35 } }), dragon(3.3 + sw(c, 0.012, 55), WZ + 0.3, -0.3, { gy: G, emo: "scared", o: { headPitch: -0.2, headYaw: -0.3 } })], set: { bus: { x: -7 } }, props: <><group position={[2.2, G, 3.2]} rotation={[0, 0, 0.16 * Math.exp(-c.tau * 5) * Math.cos(c.tau * 18)]}><RuleSign p={[0, 0, 0]} /></group><Jelly p={[2.15, G, 4.0]} t={c.t} s={0.72} mood="sad" /></> }), (m) => [...upper(m.robot), ...upper(m.dragon), [1.1, 3.05, 3.2], [3.3, 3.05, 3.2]], { pad: 0.88, face: 0.5 }),
  // ---------------------------------------------------------------- the sofa, the weird part
  sister: sh([-6, 5, 46], (c) => ({ act: [x2("sister", SISTER, 0.75, -2.55, 0.25, { emo: "joy", o: { armL: 0.3, outL: mv(c, 0.05, 0.45, 0.1, 1.35) } })], set: { couch: false }, props: <SofaGuy p={[2.6, 0, -3.1]} yaw={-0.05} face="happy" t={c.t} /> }), (m) => [...body(m.sister), [3.5, 0.1, -2.7], [3.5, 1.2, -3.1]], { pad: 0.86, face: 0.44 }),
  sofa: sh([-12, 2, 38], (c) => ({ act: [], set: { couch: false }, props: <SofaGuy p={[2.6, 0, -3.1]} yaw={-0.1} face={c.tau < 0.35 ? "happy" : "smug"} t={c.t} /> }), () => box([1.55, 0.05, -3.4], [3.65, 1.25, -2.7]), { pad: 0.92, face: 0.46 }),
  fourmen: sh([34, 4, 46], (c) => { const j = 0.03 * Math.sin(c.t * 11); return { act: [x2("m1", MOVER, 0.55, 3.95, 1.45, { gy: G, emo: "angry", s: 1.1, o: { ...HOLD, headYaw: -0.8, bob: j } }), x2("m2", { ...MOVER, shirt: "#3a9af0", skin: "#8a5432" }, 0.55, 3.05, 1.45, { gy: G, emo: "scared", s: 1.1, o: { ...HOLD, headYaw: -0.8 } }), x2("m3", { ...MOVER, shirt: "#5ac04a" }, 3.45, 3.95, -1.45, { gy: G, emo: "shock", s: 1.1, o: { ...HOLD, headYaw: 0.8 } }), x2("m4", MOVER, 3.45, 3.05, -1.45, { gy: G, emo: "angry", s: 1.1, o: { ...HOLD, headYaw: 0.8 } })], set: { bus: { door: 1, riders: FRIENDS } }, props: <SofaGuy p={[2.0, 0.75 + j, 3.4]} face="happy" roll={j} s={1.0} /> }; }, (m) => [...upper(m.m1), ...upper(m.m3), ...upper(m.m2)], { pad: 0.88, face: 0.46 }),
  stuck: sh([20, 5, 48], (c) => ({ act: [x2("m1", MOVER, 0.9, 3.75, Math.PI - 0.35, { gy: G, emo: "angry", s: 1.1, o: { ...HOLD, armL: 1.5, armR: 1.5, pitch: 0.15 + sw(c, 0.09, 14) } }), x2("m2", { ...MOVER, shirt: "#3a9af0", skin: "#8a5432" }, 2.7, 3.75, Math.PI + 0.35, { gy: G, emo: "angry", s: 1.1, o: { ...HOLD, armL: 1.5, armR: 1.5, pitch: 0.15 - sw(c, 0.09, 14) } })], set: { bus: { door: 1 } }, props: <SofaGuy p={[1.75, 0.95 + 0.02 * Math.sin(c.t * 16), 2.85]} face="sad" roll={0.16 + 0.03 * Math.sin(c.t * 13)} s={0.92} /> }), (m) => [...body(m.m1), ...body(m.m2), [1.7, 2.35, 3]], { pad: 0.86, face: 0.44 }),
  weird: sh([8, 0, 32], (c) => ({ act: [kid(0.2, -3.2, 0.05, { emo: "sly", o: { headYaw: 0.12, pitch: mv(c, 0.05, 0.5, 0, 0.12), armR: mv(c, 0.05, 0.45, 0.1, 1.9), outR: -0.5 } })] }), (m) => bust(m.kid), { pad: 0.82, face: 0.44, dof: 2.2 }),
  full: sh([20, 3, 44], (c) => ({ act: [], set: { bus: { x: 2.6 * ss(0.35, 1.9, c.tau) + 0.02 * Math.sin(c.t * 40), riders: FRIENDS } } }), () => box([-1.9, 0.75, 2.48], [2.4, 2.95, 2.55]), { pad: 0.92, face: 0.46 }),
  onekid: sh([6, 2, 36], (c) => ({ act: [], set: { bus: { x: -7 * (1 - ss(-0.3, 1.0, c.tau)) + 0.012 * Math.sin(c.t * 40), riders: ONE("flat") } } }), () => box([-1.0, 0.75, 2.48], [2.0, 2.95, 2.55]), { pad: 0.98, face: 0.46 }),
  nobodyasks: sh([-14, 4, 46], (c) => ({ act: [kid(1.6, 3.5, 0.05, { gy: G, emo: "sad", held: CASE("WHO", undefined, "L") }), x2("nb", NEIGHBOR, 0.75 - 0.35 * c.u, 4.3, -1.35, { gy: G, s: S.adult, emo: "happy", o: { ...walk(c, 0.4, 8), headYaw: 0.3 } }), x2("lady", LADY, 2.55 + 0.35 * c.u, 4.1, 1.35, { gy: G, s: S.adult, emo: "joy", o: { ...walk(c, 0.4, 8.6), headYaw: -0.3 } })], set: { bus: { door: 1 } } }), (m) => [...body(m.kid), ...upper(m.nb), ...upper(m.lady)], { pad: 0.86, face: 0.45 }),
  // ---------------------------------------------------------------- Gus and the narrator
  gus: sh([14, -8, 50], (c) => ({ act: [gus(-0.35, -3.6, 0.15, { emo: "joy", o: WAVE(c) }), kid(0.95, -3.1, -0.15, { emo: "love", o: { headPitch: -0.35, headYaw: -0.4 }, up: jump(c, 0.25, 0.12) })] }), (m) => [...body(m.gus), ...body(m.kid)], { pad: 0.84, face: 0.46 }),
  ninefeet: sh([0, 3, 46], (c) => ({ act: [gus(-0.45, -3.6, 0.05, { emo: "happy", o: { headPitch: 0.05 } }), kid(0.85, -3.2, -0.05, { emo: when(c, 0.35, "flat", "curious"), o: { armL: 0.1, outL: 1.0, headPitch: mv(c, 0.25, 0.4, 0, -0.45), headYaw: -0.25 } })], props: <group position={[1.65, 0.02, -3.6]} scale={[1, Math.max(0.04, mv(c, 0, 0.5, 0.04, 1)), 1]}><Ruler p={[0, 0, 0]} h={2.66} /></group> }), (m) => [...body(m.gus), ...body(m.kid), [1.95, 3.0, -3.6]], { pad: 0.86, face: 0.47 }),
  purple: sh([-16, 2, 30], (c) => ({ act: [gus(-0.2, -3.5, -0.1, { emo: "love", o: { headYaw: sw(c, 0.35, 11), sway: sw(c, 0.06, 11) } })] }), (m) => bust(m.gus), { pad: 0.82, face: 0.45, dof: 2 }),
  soup: sh([-10, 3, 48], (c) => ({ act: [gus(-0.75, -2.55, 0, { emo: when(c, 0.3, "happy", "shock"), up: jump(c, 0.34, 0.22), o: c.tau < 0.22 ? { headPitch: 0.4, outL: 0.1, outR: 0.1 } : { ...UP(c), outL: 0.1 + 2.4 * ss(0.22, 0.5, c.tau) + sw(c, 0.1, 22), outR: 0.1 + 2.4 * ss(0.22, 0.5, c.tau) - sw(c, 0.1, 22), pitch: -0.12, legL: -0.12, legR: -0.12 } })], set: { dining: true }, props: <Soup p={[DINE[0] + 0.15, 0.75, DINE[2] + 0.1]} t={c.t} s={1.7} /> }), (m) => [...upper(m.gus), [-1.9, 2.75, -2.5], [0.4, 2.75, -2.5], ...near([DINE[0], 0.8, DINE[2] + 0.1], 0.2)], { pad: 0.9, face: 0.47 }),
  notgood: sh([-10, 2, 38], (c) => ({ act: [kid(0.2, -3.2, -0.05, { emo: "flat", o: shrug(c) })] }), (m) => [...upper(m.kid), [-0.5, 0.6, -3.2], [0.9, 0.6, -3.2]], { pad: 0.82, face: 0.44 }),
  teachers: sh([12, 3, 42], (c) => ({ act: [x2("teacher", TEACHER, -0.65, -2.3, 0.35, { s: S.adult, emo: "curious", o: { armR: 2.2 + sw(c, 0.14, 17), outR: 0.1, headYaw: 0.15 } }), kid(0.65, -1.6, 0.35, { emo: "flat", o: { headYaw: mv(c, 0.55, 0.4, -0.6, 0) } })], set: { board: "HELLO... UM...", desks: false } }), (m) => [...upper(m.teacher), ...upper(m.kid), [-1.5, 2.4, -2.9], [1.5, 2.4, -2.9]], { pad: 0.9, face: 0.46 }),
  doors: sh([4, 3, 46], (c) => ({ act: [kid(0, -2.85, 0, { gy: 0.02, emo: "curious", up: jump(c, 0.12, 0.22) + jump(c, 0.5, 0.22), o: { headPitch: -0.3, ...WAVE(c, "L"), ...WAVE(c, "R") } })] }), () => box([-1.05, 0, -2.2], [1.05, 2.75, -2.2]), { pad: 0.9, face: 0.47 }),
  doorface: sh([-6, 1, 32], (c) => ({ act: [kid(0.52, mv(c, -0.04, 0.3, -3.1, -2.62), 0, { gy: 0.02, emo: when(c, 0.12, "happy", "flat"), o: { armL: 1.7, armR: 1.7, outL: 0.25, outR: 0.25 } })] }), (m) => [...head(m.kid), [0.02, 1.0, -2.6], [1.0, 1.0, -2.6]], { pad: 0.8, face: 0.44 }),
  school: sh([10, 9, 48], (c) => ({ act: [x2("c1", C1, -1.35, 0.02, 0, { seat: 0.42, emo: "joy" }), x2("c2", C2, 0, 0.02, 0, { seat: 0.42, emo: "joy", o: { headYaw: 0.4 } }), x2("c3", C3, 1.35, 0.02, 0, { seat: 0.42, emo: "sly", o: { headYaw: -0.3 } }), gus(-2.05, -1.9, 0.2, { emo: "happy", o: { armR: 0.1, outR: 0.3 + 2.45 * ss(0.0, 0.25, c.tau) + sw(c, 0.1, 13) } })], set: { board: "ROLL CALL" } }), (m) => [...head(m.c1), ...upper(m.c2), ...head(m.c3), ...head(m.gus)], { pad: 0.86, face: 0.47 }),
  who: sh([0, -2, 42], (c) => ({ act: [x2("c1", C1, -0.95, -1.6, 0.2, { emo: "curious", o: shrug(c, 0.02) }), x2("c2", C2, 0, -1.1, 0, { emo: "curious", o: shrug(c, 0.17) }), x2("c3", C3, 0.95, -1.6, -0.2, { emo: "curious", o: shrug(c, 0.32) })], set: { board: "WHO?", desks: false } }), (m) => [...upper(m.c1), ...upper(m.c2), ...upper(m.c3), [0, 2.6, -2.9]], { pad: 0.9, face: 0.46 }),
  walkin: sh([5, 1, 40], (c) => ({ act: [kid(0, -4.2 + 0.7 * c.tau, 0.05, { emo: "flat", o: { legL: 0.35 * Math.sin(c.t * 7), legR: -0.35 * Math.sin(c.t * 7), armL: -0.3 * Math.sin(c.t * 7), armR: 0.3 * Math.sin(c.t * 7) } })] }), (m) => body(m.kid), { pad: 0.7, face: 0.46 }),
  gusays: sh([-4, 4, 42], (c) => ({ act: [gus(-0.45, -3.75, 0.55, { emo: "happy", o: { pitch: mv(c, 0.05, 0.6, 0, 0.28), legL: mv(c, 0.05, 0.6, 0, 0.28), legR: mv(c, 0.05, 0.6, 0, 0.28), headPitch: 0.15, headYaw: -0.1 } }), kid(0.85, -3.1, -0.45, { emo: "sad", o: { headPitch: mv(c, 0.4, 0.4, 0.25, -0.35), headYaw: -0.25 } })] }), (m) => [...head(m.gus), ...upper(m.kid), [-0.9, 2.4, -3.5]], { pad: 0.78, face: 0.45 }),
  iseeyou: sh([18, -4, 28], (c) => ({ act: [gus(-0.3, -3.6, 0.3, { emo: when(c, 0.3, "happy", "joy"), o: { sway: sw(c, 0.05, 6) } })] }), (m) => bust(m.gus), { pad: 0.84, face: 0.45, dof: 2.2 }),
  // ---------------------------------------------------------------- the birthday
  birthday: sh([8, 3, 40], (c) => ({ act: [kid(1.0, -1.7, 0.05, { emo: "joy", o: UP(c), up: jump(c, 0.05, 0.2) + jump(c, 0.46, 0.2) + jump(c, 0.87, 0.2) }, true)], set: { night: true } }), (m) => [...upper(m.kid), [0.35, 1.55, -1.7], [1.65, 1.55, -1.7]], { pad: 0.82, face: 0.45 }),
  nocake: sh([12, 5, 48], (c) => ({ act: [mom(-2.35, -2.75, Math.PI, { emo: "flat", o: { armL: 1.1 + sw(c, 0.2, 9), armR: 1.1 - sw(c, 0.2, 9) } }), kid(-1.15, -1.7, 0.1, { emo: when(c, 0.55, "happy", "sad"), o: { headYaw: mv(c, 0.4, 0.4, -0.7, 0.05), armL: 0.9 - 0.8 * ss(0.4, 0.6, c.tau), armR: 0.9 - 0.8 * ss(0.4, 0.6, c.tau) } }, true), gus(0.0, -2.3, -0.15, { flip: true, emo: "sad", o: { headYaw: -0.3, headPitch: 0.15 } })], set: { near: true, night: true } }), (m) => [...upper(m.mom), ...body(m.kid), ...upper(m.gus)], { pad: 0.9, face: 0.46 }),
  tableforone: sh([-4, 7, 46], (c) => ({ act: [mom(DINE[0], DINE[2] - 0.68, 0, { seat: 0.46, emo: "flat", o: { armR: 0.95 + (c.tau > 1.0 ? 0.55 * Math.abs(Math.sin((c.tau - 1.0) * 5)) : 0), armL: 0.95, headPitch: 0.12 + (c.tau > 1.0 ? 0.12 * Math.abs(Math.sin((c.tau - 1.0) * 10)) : 0) } }), kid(0.15, -1.55, -0.25, { emo: "sad", o: { headYaw: -0.3 } }, true), gus(0.95, -2.4, -0.3, { flip: true, emo: "sad", o: { headPitch: 0.25 } })], set: { near: true, night: true, dining: true }, props: <Plate p={[DINE[0], 0.75, DINE[2] - 0.05]} /> }), (m) => [...upper(m.mom), ...body(m.kid), ...head(m.gus), ...near([-1.6, 0.7, -0.8], 0.1)], { pad: 0.9, face: 0.46 }),
  midnight: sh([22, 3, 54], (c) => ({ act: [kid(2.9, 3.9, 0.1, { gy: G, emo: "scared", o: { headYaw: -0.4 } }, true), gus(3.95, 3.5, -0.05, { flip: true, gy: G, emo: "sad", o: { headYaw: -0.4 } })], set: { bus: { x: -2.7 - 7 * (1 - ss(-0.35, 0.95, c.tau)), door: 0, riders: FRIENDS } } }), (m) => [...body(m.kid), ...body(m.gus), [-0.4, 2.9, 2.5]], { pad: 0.88, face: 0.46 }),
  hug: sh([-2, 3, 44], (c) => ({ act: [gus(1.7, 3.35, 0.95, { gy: G, emo: "sad", o: { armL: mv(c, 0.08, 0.4, 1.3, 0.75), armR: mv(c, 0.08, 0.4, 1.3, 0.75), outL: -0.12, outR: -0.12, pitch: 0.1, legL: 0.1, legR: 0.1, headPitch: 0.4, headYaw: -0.25 } }), kid(mv(c, 0, 0.35, 2.5, 2.13), mv(c, 0, 0.35, 3.92, 3.66), 0.95 + Math.PI, { gy: G, emo: "sad", o: { armL: 1.6, armR: 1.6, outL: 0.45, outR: 0.45, headYaw: 0.9 } })], set: { bus: { x: -6, door: 1, riders: FRIENDS } } }), (m) => [...body(m.gus), ...body(m.kid)], { pad: 0.8, face: 0.46 }),
  longtime: sh([22, 6, 30], (c) => ({ act: [gus(1.7, 3.35, 0.95, { gy: G, emo: "cry", o: { armL: 0.75, armR: 0.75, outL: -0.12, outR: -0.12, pitch: 0.1, legL: 0.1, legR: 0.1, headPitch: 0.35 + sw(c, 0.03, 9), headYaw: -0.35, sway: sw(c, 0.04, 3) } }), kid(2.13, 3.66, 0.95 + Math.PI, { gy: G, emo: "sad", o: { armL: 1.6, armR: 1.6, outL: 0.45, outR: 0.45, headYaw: 0.9 } })], set: { bus: { x: -6, door: 1, riders: FRIENDS } } }), (m) => [...head(m.gus), ...head(m.kid)], { pad: 0.7, face: 0.46 }),
  packs: sh([-12, 13, 42], (c) => ({ act: [kid(-1.0, -1.95, 0.0, { gy: 0.2, emo: "sad", o: { armL: 1.05 + 0.2 * Math.sin(c.t * 5), armR: 1.05 - 0.2 * Math.sin(c.t * 5), headPitch: 0.28 } })], set: { night: true, dining: true }, props: <OpenCase p={[DINE[0], 0.75, DINE[2] + 0.05]}><Bx s={[0.3, 0.1, 0.26]} p={[-0.2, 0.19, 0.02]} c="#c9a2f2" round={0.03} /><Bx s={[0.12, 0.22, 0.04]} p={[0.08, 0.2, 0.02]} r={[1.3, 0.3, 0]} c="#ff8a1f" /><Ball r={0.075} p={[0.28, 0.21, 0.04]} c="#ff5f6e" /></OpenCase> }), (m) => [...upper(m.kid), ...near([DINE[0], 0.85, DINE[2]], 0.42)], { pad: 0.84, face: 0.46 }),
  sandwich: sh([6, 3, 34], (c) => ({ act: [kid(-1.0, -1.75, 0, { emo: "happy", o: { ...HOLD, armL: mv(c, 0, 0.4, 0.7, 1.2), armR: mv(c, 0, 0.4, 0.7, 1.2) } })], set: { night: true }, props: <Sandwich p={[-1.0, mv(c, 0, 0.4, 0.7, 0.92), -1.25]} s={1.15} /> }), (m) => [...head(m.kid), ...near([-1.0, 0.95, -1.3], 0.3)], { pad: 0.78, face: 0.46 }),
  nosoup: sh([-16, 4, 46], (c) => ({ act: [gus(0.15 + sw(c, 0.014, 58), -2.2, -0.15, { flip: true, emo: "scared", o: { headYaw: -0.45, headPitch: 0.3, armL: 0.9, armR: 0.9, outL: -0.1, outR: -0.1, pitch: -0.08, legL: -0.08, legR: -0.08 } })], set: { night: true, dining: true }, props: <Soup p={[DINE[0] - 0.2, 0.75, DINE[2] + 0.1]} t={c.t} s={1.7} /> }), (m) => [...upper(m.gus), ...near([DINE[0] - 0.2, 0.9, DINE[2]], 0.28)], { pad: 0.86, face: 0.46 }),
  // ---------------------------------------------------------------- the wrong suitcase
  didnt: sh([10, 2, 50], (c) => ({ act: [gus(2.0, 3.4, 0.1, { gy: G, emo: "sad", o: { headYaw: sw(c, 0.3, 9) } }), kid(3.25, 3.75, -0.3, { gy: G, emo: "curious", o: { headPitch: -0.25, headYaw: -0.35, armR: 0.2, outR: mv(c, 0.1, 0.4, 0.1, 1.3) } })], set: { bus: { door: 1, riders: FRIENDS } } }), (m) => [...body(m.gus), ...body(m.kid), [0.9, 2.9, 2.5]], { pad: 0.86, face: 0.46 }),
  crying: sh([-10, -4, 30], (c) => ({ act: [gus(2.2, 3.5, -0.08, { gy: G, emo: "cry", o: sob(c) })], set: { bus: { riders: FRIENDS } } }), (m) => bust(m.gus), { pad: 0.84, face: 0.45, dof: 2 }),
  hands: sh([0, 4, 42], (c) => ({ act: [gus(1.6, 3.25, 0.75, { gy: G, emo: "cry", o: { armL: 0.75, armR: 0.75, outL: -0.1, outR: -0.1, pitch: 0.22, legL: 0.22, legR: 0.22, headPitch: 0.2, headYaw: -0.25 } }), kid(3.0, 4.0, -0.75, { gy: G, emo: "curious", o: { headYaw: 0.15, headPitch: mv(c, 0.5, 0.4, -0.25, 0.1), armR: mv(c, 0.45, 0.4, 0.1, 1.0) } })], set: { bus: { x: -6, riders: FRIENDS } }, props: <Suitcase p={[mv(c, 0.2, 0.7, 2.12, 2.36), mv(c, 0.2, 0.7, 1.3, 1.2), 4.0]} yaw={0.1} s={1.15} /> }), (m) => [...upper(m.gus), ...body(m.kid)], { pad: 0.84, face: 0.46 }),
  name: sh([-4, 5, 34], (c) => ({ act: [kid(2.4, 3.4, 0, { gy: G, emo: when(c, 0.3, "curious", "shock"), o: { ...HOLD, armL: 1.05, armR: 1.05, headPitch: 0.22 } })], set: { bus: { x: -6 } }, props: <Suitcase p={[2.4, mv(c, 0, 0.35, 0.66, 0.8), 4.0]} yaw={0} tag="WHO" s={1.35} /> }), (m) => [...head(m.kid), ...box([2.0, 0.5, 4.0], [2.8, 1.0, 4.1])], { pad: 0.8, face: 0.47 }),
  no: sh([8, 0, 28], (c) => ({ act: [kid(2.4, 3.5, 0.05, { gy: G, emo: "scared", o: { headYaw: sw(c, 0.38, 14), pitch: mv(c, 0, 0.4, 0, -0.08) } })], set: { bus: { x: -6 } } }), (m) => bust(m.kid), { pad: 0.86, face: 0.44, dof: 2.2 }),
  imkid: sh([-14, -2, 42], (c) => ({ act: [kid(1.9, 3.9, -0.1, { gy: G, emo: "angry", o: { armR: mv(c, 0, 0.3, 0.2, 1.35), outR: -0.35, pitch: mv(c, 0, 0.3, 0, 0.1) } }), gus(3.0, 2.9, -0.25, { flip: true, gy: G, emo: "cry" })], set: { bus: { x: -6 } } }), (m) => [...upper(m.kid), ...head(m.gus)], { pad: 0.8, face: 0.46 }),
  purpleone: sh([6, -4, 42], (c) => ({ act: [gus(2.2, 3.4, 0.05, { gy: G, emo: "cry", o: { headPitch: 0.45, ...shrug(c, 0.1), bob: -0.02 * Math.abs(Math.sin(c.tau * 9)) } })], set: { bus: { riders: FRIENDS } } }), (m) => body(m.gus), { pad: 0.8, face: 0.46 }),
  prove: sh([-12, 1, 30], (c) => ({ act: [kid(2.4, 3.6, -0.1, { gy: G, emo: when(c, 0.3, "flat", "angry"), o: { pitch: mv(c, 0.2, 0.4, 0, 0.12), armL: mv(c, 0.2, 0.4, 0.1, 1.5), armR: mv(c, 0.2, 0.4, 0.1, 1.5), outL: -0.2, outR: -0.2 } })], set: { bus: null } }), (m) => bust(m.kid), { pad: 0.82, face: 0.44, dof: 2 }),
  yelled: sh([10, 5, 48], (c) => ({ act: [kid(1.75, 3.75, -0.7, { gy: G, emo: "shock", up: jump(c, 0.1, 0.16) + jump(c, 0.5, 0.16), o: { ...UP(c), headYaw: 0.3 } }), x2("nb", NEIGHBOR, 0.2, 4.0, 0.5, { gy: G, s: S.adult, emo: "happy", o: { headYaw: 0.5 + sw(c, 0.1, 4) } }), x2("lady", LADY, 0.95, 2.9, 0.1, { gy: G, s: S.adult, emo: "joy", o: { headYaw: -0.4 } })], set: { bus: null } }), (m) => [...body(m.kid), ...body(m.nb), ...head(m.lady), [2.4, 1.7, 3.7]], { pad: 0.86, face: 0.45 }),
  nothing: sh([0, 1, 36], (c) => ({ act: [kid(1.5, 3.1, 0, { gy: G, emo: "shock", o: UP(c) }), x2("nb", NEIGHBOR, 0.75, 3.75, 1.2, { gy: G, s: S.adult, emo: "happy", o: { headYaw: -0.4 } }), x2("lady", LADY, 2.25, 3.75, -1.2, { gy: G, s: S.adult, emo: "joy", o: { headYaw: 0.4 } })], set: { bus: null } }), (m) => [...bust(m.kid), ...bust(m.nb), ...bust(m.lady)], { pad: 0.88, face: 0.44 }),
  bell: sh([12, 4, 40], (c) => ({ act: [kid(-2.6, -4.9, -1.7, { emo: when(c, 0.3, "happy", "curious"), o: { armL: mv(c, 0, 0.3, 0.4, 1.72), headYaw: 0.95 } })] }), (m) => [...body(m.kid), ...near(MH.bell, 0.15), [-4.3, 2.0, -5.5]], { pad: 0.84, face: 0.46 }),
  finger: sh([10, 2, 30], (c) => ({ act: [kid(mv(c, 0, 0.35, -2.5, -2.76), -4.95, -1.7, { emo: when(c, 0.25, "curious", "shock"), ghost: c.tau < 0.12 ? 0.95 : 0.8, o: { armL: 1.92, headYaw: 1.05 } })], fx: [] }), (m) => [...head(m.kid), ...near(MH.bell, 0.16)], { pad: 0.78, face: 0.46 }),
  ranwindow: sh([26, 6, 46], (c) => ({ act: [kid(-0.35 - 0.5 * c.tau, -4.5, -1.75, { emo: "scared", o: { headYaw: 1.0, pitch: 0.12, legL: 0.6 * Math.sin(c.t * 11), legR: -0.6 * Math.sin(c.t * 11), armL: -0.7 * Math.sin(c.t * 11), armR: 0.7 * Math.sin(c.t * 11) } }), mom(MH.win[0] - 0.1, MH.z - 0.75, 0, { gy: 0.15, emo: "flat" })] }), (m) => [...body(m.kid), ...box([-2.6, 0.9, -5.6], [-0.9, 2.3, -5.6])], { pad: 0.86, face: 0.46 }),
  waved: sh([14, 8, 42], (c) => ({ act: [kid(-1.35, -4.6, Math.PI, { emo: "scared", o: UP(c) }), mom(MH.win[0] - 0.12, MH.z - 0.7, 0.05, { gy: 0.2, emo: "flat" })] }), (m) => [...upper(m.kid), ...box([-2.6, 0.9, -5.6], [-0.9, 2.3, -5.6])], { pad: 0.88, face: 0.46 }),
  curtain: sh([8, 2, 38], (c) => ({ act: [kid(-1.75, -4.75, 0.05, { emo: when(c, 0.4, "sad", "cry"), o: c.tau < 0.4 ? { headYaw: 0.5 } : sob(c) }), ...(c.tau < 0.3 ? [mom(MH.win[0] - 0.12, MH.z - 0.7, 0.05, { gy: 0.2, emo: "flat" })] : [])], set: { curtain: ss(0.02, 0.3, c.tau) } }), (m) => [...upper(m.kid), ...box([-2.5, 1.0, -5.6], [-1.0, 2.2, -5.6])], { pad: 0.86, face: 0.46 }),
  // ---------------------------------------------------------------- the truth
  understood: sh([0, 1, 24], (c) => ({ act: [kid(2.4, 3.6, 0, { gy: G, emo: when(c, 0.28, "sad", "shock"), o: { headPitch: mv(c, 0.2, 0.35, 0.22, 0) } })], set: { bus: null } }), (m) => head(m.kid), { pad: 0.74, face: 0.44, push: 0.16, dof: 2.4 }),
  fdoors: sh([-8, 3, 42], () => ({ act: [kid(0, -2.8, 0, { gy: 0.02, emo: "flat", ghost: 0.45 })] }), () => box([-1.0, 0, -2.2], [1.0, 2.7, -2.2]), { pad: 0.92, face: 0.47 }),
  fteach: sh([4, 3, 48], (c) => ({ act: [x2("teacher", TEACHER, -0.85, -2.1, 0.25, { s: S.adult, emo: "love", o: { ...WAVE(c), headYaw: 0.5 } }), kid(-0.1, -1.6, 0.2, { emo: "flat", ghost: 0.45 }), gus(1.2, -2.0, -0.2, { flip: true, emo: "joy", o: WAVE(c, "L") })], set: { board: "HI GUS!", desks: false } }), (m) => [...upper(m.teacher), ...body(m.kid), ...upper(m.gus)], { pad: 0.88, face: 0.46 }),
  fplate: sh([-16, 16, 38], () => ({ act: [mom(DINE[0] + 0.2, DINE[2] - 0.85, 0, { emo: "love", o: { headPitch: 0.15 } })], set: { night: true, dining: true }, props: <><Plate p={[DINE[0] - 0.2, 0.75, DINE[2] + 0.12]} /><group position={[DINE[0] + 0.33, 0.75, DINE[2] + 0.2]} rotation={[-0.35, 0, 0]}><Bx s={[0.46, 0.24, 0.02]} p={[0, 0.12, 0]} c="#fffdf2" /><NameCard text="GUS" /></group></> }), (m) => [...bust(m.mom), ...near([DINE[0] - 0.15, 0.85, DINE[2] + 0.2], 0.28), ...near([DINE[0] + 0.33, 0.85, DINE[2] + 0.2], 0.24)], { pad: 0.82, face: 0.48 }),
  gus10: sh([6, -3, 32], (c) => ({ act: [gus(2.2, 3.5, 0.05, { gy: G, emo: "cry", o: sob(c) }, true)], set: { bus: { x: -6 } } }), (m) => bust(m.gus), { pad: 0.84, face: 0.46 }),
  iwashis: sh([-6, 2, 46], (c) => ({ act: [gus(1.65, 3.4, 0.2, { gy: G, emo: "sad", o: { headPitch: 0.2, headYaw: 0.3 } }, true), kid(2.95, 3.8, -0.1, { gy: G, emo: "sad", ghost: Math.round((1 - 0.55 * ss(0.15, 0.95, c.tau)) * 20) / 20, o: { headYaw: -0.1, headPitch: mv(c, 0.5, 0.5, 0, 0.3), armL: mv(c, 0.5, 0.5, 0.1, 0.9), armR: mv(c, 0.5, 0.5, 0.1, 0.9) } })], set: { bus: { x: -6 } } }), (m) => [...body(m.gus), ...body(m.kid)], { pad: 0.84, face: 0.46 }),
  lonely: sh([-10, 3, 42], (c) => ({ act: [gus(1.7, 3.0, 0.35, { gy: G, seat: 0.3, emo: "sad", o: { headPitch: 0.2, headYaw: 0.2 } }, true), kid(2.95, 3.3, -0.3, { gy: G, seat: 0.3, emo: "happy", ghost: 0.6, o: { headPitch: -0.2, headYaw: mv(c, 0.1, 0.5, 0.1, -0.45), sway: 0.06 } })], set: { bus: null }, props: <Bench2 x={2.3} z={3.05} /> }), (m) => [...upper(m.gus), ...upper(m.kid)], { pad: 0.82, face: 0.46 }),
  gustalks: sh([14, 0, 34], (c) => ({ act: [gus(1.7, 3.0, 0.15, { gy: G, seat: 0.3, emo: "cry", o: { headPitch: 0.05 + sw(c, 0.1, 7), armL: 0.9 + sw(c, 0.12, 6), armR: 0.9 - sw(c, 0.12, 6), outL: 0.45, outR: 0.45 } }, true)], set: { bus: null }, props: <Bench2 x={2.3} z={3.05} /> }), (m) => bust(m.gus), { pad: 0.8, face: 0.46 }),
  nobodysit: sh([10, 8, 50], (c) => ({ act: [...DINERS(c), gus(-1.8, -0.62, 0, { seat: 0.46, emo: "sad", o: { headPitch: mv(c, 0.3, 0.6, -0.1, 0.22), armL: 0.8, armR: 0.8 } }), x2("c1", C1, 0.35, -1.5, 0.9, { emo: "joy", up: jump(c, 0.2, 0.08), o: { headYaw: -0.6 } }), x2("c2", C2, 0.95, -1.0, -0.9, { emo: "joy" }), x2("c3", C3, 1.4, -1.7, -0.8, { emo: "sly" })], props: <Lanterns top={3.2} e={0.2} at={CAFELAMPS} /> }), (m) => [...upper(m.gus), ...upper(m.c1), ...upper(m.c2), [-2.6, 0.7, 0.4]], { pad: 0.88, face: 0.46 }),
  madeup: sh([-4, 4, 46], (c) => ({ act: [...DINERS(c), gus(-1.0, 1.15, 0.35, { up: jump(c, 0.5, 0.16), emo: when(c, 0.3, "happy", "love"), o: UP(c) }), kid(0.3, 1.75, -0.15, { emo: "curious", s: Math.max(0.02, mv(c, 0.25, 0.45, 0, 1)), ghost: 0.88, o: { outL: 0.5, outR: 0.5 } })], props: <><Puffs p={[0.3, 0, 1.75]} t={c.t} n={16} /><Lanterns top={3.2} e={0.2} at={CAFELAMPS} /></> }), (m) => [...body(m.gus), ...body(m.kid), [-1.9, 2.8, 1.2]], { pad: 0.86, face: 0.46 }),
  // ---------------------------------------------------------------- the bus
  honked: sh([16, 0, 38], (c) => ({ act: [driver(1.9, 3.35, 0.1, { gy: G, emo: "flat", o: { armR: mv(c, 0.15, 0.35, 0.3, 1.45), outR: 0.2 } })], set: { bus: { door: 1 } } }), (m) => upper(m.driver), { pad: 0.74, face: 0.44 }),
  honk1: sh([62, -2, 46], (c) => ({ act: [], set: { bus: { x: BX + 0.05 * Math.sin(c.t * 40), riders: FRIENDS } } }), () => box([3.4, 0.2, 0.05], [3.9, 2.9, 2.45]), { pad: 0.88, face: 0.46 }),
  honk2: sh([0, 2, 44], (c) => ({ act: [gus(1.65, 3.3, 0.1, { gy: G, emo: "shock", up: jump(c, 0, 0.3, 0.4), o: UP(c) }, true), kid(3.1, 3.8, -0.1, { gy: G, emo: "shock", ghost: 0.7, up: jump(c, 0.02, 0.24, 0.4), o: UP(c) })], set: { bus: { x: -6, riders: FRIENDS } } }), (m) => [...upper(m.gus), ...body(m.kid), [0.55, 2.7, 3.3]], { pad: 0.88, face: 0.46 }),
  honk3: sh([0, 0, 22], (c) => ({ act: [driver(2.0, 3.6, 0, { gy: G, emo: "angry", o: { headYaw: sw(c, 0.05, 50) } })], set: { bus: { door: 1 } } }), (m) => head(m.driver), { pad: 0.8, face: 0.44, push: 0.16 }),
  goton: sh([18, 3, 48], (c) => ({ act: [kid(1.75, mv(c, 0.05, 0.6, 3.5, 3.1), 0.15, { gy: G + 0.12 * ss(0.1, 0.35, c.tau), emo: "sad", held: CASE("WHO", undefined, "R"), o: { headYaw: 0.35, headPitch: -0.12, legL: 0.4 * Math.sin(Math.min(1, c.tau / 0.6) * 9) * (c.tau < 0.6 ? 1 : 0), armL: 0.2, outL: 0.05 + (2.4 + 0.28 * Math.sin(c.t * 9)) * ss(0.45, 0.72, c.tau) } }), gus(3.25, 3.95, -0.9, { gy: G, emo: "cry", o: { headPitch: 0.2, headYaw: 0.35 } }, true)], set: { bus: { door: 1, riders: FRIENDS } } }), (m) => [...body(m.kid), ...body(m.gus)], { pad: 0.84, face: 0.46 }),
  therule: sh([-20, 7, 50], (c) => ({ act: [gus(1.6, 3.7, Math.PI - 0.75, { gy: G, emo: "cry", o: { ...WAVE(c, "L"), headYaw: 0.1 } }, true)], set: { bus: { x: 8.2 + 5 * c.tau * c.tau, riders: FRIENDS } } }), (m) => [...body(m.gus), [4.6, 2.9, 2.5], [4.6, 0.2, 2.5]], { pad: 0.86, face: 0.46 }),
  inbus: sh([0, 4, 56], (c) => ({ act: [dragon(-1.25, SEAT(3), 0.2, { seat: BUS.seatTop, emo: "sad", s: 1.2 }), kid(1.05, SEAT(3), -0.1, { seat: BUS.seatTop, emo: "scared", o: { headYaw: -0.4 } }), robot(0.9, SEAT(5), -0.05, { seat: BUS.seatTop, emo: "flat", s: 1.15 }), x2("al", { ...ROBOT, skin: "#ff8a7a", shirt: "#e85a5a", pants: "#8a3040", hairStyle: "none", eyes: [[-0.3, 0.06, 0.7], [-0.1, 0.1, 0.8], [0.11, 0.1, 0.8], [0.31, 0.06, 0.7]], fangs: 2, acc: { toast: true } }, -0.95, SEAT(5), 0.05, { seat: BUS.seatTop, emo: "sad", s: 1.15 })], props: <><Hand p={[0, 0, SEAT(6)]} t={c.t} s={0.95} mood="sad" /><Jelly p={[0, 0, SEAT(3) + 0.3]} t={c.t} s={0.6} mood="sad" />{LUGGAGE(SEAT(2) + 0.1)}</>, set: { hide: hideRows(0, 1, 2, 3, 4, 5, 7) } }), (m) => [...upper(m.dragon), ...upper(m.kid), ...head(m.robot)], { pad: 0.9, face: 0.46 }),
  sadsofa: sh([-3, 5, 48], (c) => ({ act: [...CREW(c, 6), kid(1.45, SEAT(5), -0.2, { seat: BUS.seatTop, emo: "flat", o: { headYaw: -0.5 } })], set: { hide: hideRows(0, 1, 2, 3, 4, 5, 6, 7) }, props: <><SofaGuy p={[0, 0, SEAT(3)]} face="sad" s={1.02} t={c.t} />{LUGGAGE(SEAT(3) + 0.35)}</> }), (m) => [...box([-1.1, 0.05, SEAT(3)], [1.1, 1.25, SEAT(3)]), ...head(m.kid)], { pad: 0.92, face: 0.47 }),
  drove: sh([12, 9, 50], (c) => ({ act: [], props: <BusOutside x={-1 + 3 * c.tau} t={c.t} riders={[...FRIENDS.slice(0, 5), KIDFACE, ...FRIENDS.slice(6, 8), null]} /> }), () => [[-5.2, 0, 2.4], [5.4, 0, 2.4], [0, 5.4, 0]], { pad: 0.94, face: 0.56, follow: false }),
  stopped: sh([176, 4, 42], (c) => ({ act: [driver(0.1, 2.9, Math.PI, { emo: "flat", o: { armR: mv(c, 0.6, 0.45, 0.2, 1.45), outR: 0.12, headPitch: 0.1 } })], set: { hide: hideRows(0, 1, 2, 3, 4) } }), (m) => upper(m.driver), { pad: 0.72, face: 0.45 }),
  asking: sh([0, 4, 40], (c) => ({ act: [...CREW(c, 6), kid(1.05, SEAT(4), -0.1, { seat: BUS.seatTop, emo: when(c, 0.65, "shock", "curious"), o: { armR: mv(c, 0.6, 0.4, 0.55, 1.45), outR: mv(c, 0.6, 0.4, 0, -0.45), headYaw: c.tau < 0.6 ? 0.5 * Math.sin(c.tau * 9) : -0.1 } }), robot(-1.0, SEAT(4), 0.3, { seat: BUS.seatTop, emo: "curious", s: 1.1, o: { headYaw: 0.6 } })], set: { hide: hideRows(0, 1, 2, 3, 4, 5, 6) } , props: <>{LUGGAGE(SEAT(4) + 0.2)}<Jelly p={[0, 0, SEAT(6)]} t={c.t} s={0.7} mood="sad" /></> }), (m) => [...upper(m.kid), ...head(m.robot)], { pad: 0.82, face: 0.46 }),
  // ---------------------------------------------------------------- the tiny house
  tinyhouse: sh([6, 4, 44], () => ({ act: [] }), () => box([-1.7, 0, -4], [1.7, 3.6, -4]), { pad: 0.74, face: 0.52, follow: false }),
  girl: sh([28, 2, 32], (c) => ({ act: [seatGirl(c, "joy", { armL: 0.25, armR: 0.25, sway: sw(c, 0.08, 7), headYaw: -0.35 + sw(c, 0.12, 3.5) })] }), (m) => bust(m.girl), { pad: 0.76, face: 0.44 }),
  alone: sh([4, 9, 50], (c) => ({ act: [seatGirl(c, "sad", { headPitch: mv(c, 0.3, 0.5, 0, 0.3), legL: 1.57 + sw(c, 0.22, 7), legR: 1.57 - sw(c, 0.22, 7) })] }), (m) => [...body(m.girl), [1.3, 0, TZ], [1.3, 0.9, TZ], [0, 2.5, GR.back]], { pad: 0.88, face: 0.48 }),
  twocups: sh([4, 20, 32], (c) => ({ act: [seatGirl(c, "happy", { headPitch: 0.2, headYaw: mv(c, 0.05, 0.35, -0.5, 0.1) })] }), (m) => [...box([-0.48, GR.th, TZ - 0.2], [0.48, GR.th + 0.3, TZ + 0.25]), ...head(m.girl)], { pad: 0.86, face: 0.48 }),
  looked: sh([0, -1, 24], (c) => ({ act: [girl(0, 0.2, 0, { emo: when(c, 0.55, "flat", "happy"), o: { headPitch: mv(c, 0.1, 0.45, 0.35, 0), headYaw: mv(c, 0.1, 0.45, -0.5, 0) } })], set: { tea: false, chairs: [false, false] } }), (m) => head(m.girl), { pad: 0.66, face: 0.44, push: 0.14, dof: 2.4 }),
  nobodylooks: sh([-5, 1, 32], (c) => ({ act: [kid(0.2, 0.2, 0, { emo: "shock", o: { headYaw: c.tau < 0.8 ? sw(c, 0.45, 8) : 0 }, held: CASE("WHO") })], set: { tea: false, chairs: [false, false] } }), (m) => bust(m.kid), { pad: 0.8, face: 0.44, dof: 2 }),
  late: sh([2, 4, 42], (c) => ({ act: [girl(-0.55, 0.55, 0.45, { emo: "joy", o: { armR: 0.1, outR: 0.55, armL: mv(c, 0, 0.35, 0.3, 1.5) + sw(c, 0.12, 15), outL: 0.2, headPitch: -0.12 } }), kid(0.65, 0.4, -0.35, { emo: when(c, 0.5, "curious", "love"), held: CASE("WHO", undefined, "L") })], set: { chairs: [false, false], tea: false } }), (m) => [...body(m.girl), ...body(m.kid)], { pad: 0.84, face: 0.46 }),
  thatswho: sh([6, 2, 36], (c) => ({ act: [], set: { bus: { x: -0.5 + 0.35 * c.tau, riders: ONE("happy") } } }), () => box([-0.6, 0.95, 2.48], [1.6, 2.9, 2.55]), { pad: 0.98, face: 0.46 }),
  backtowork: sh([8, 2, 46], (c) => ({ act: [kid(1.75, 3.5, 0.2, { gy: G, emo: "joy", held: CASE("WHO", undefined, "R"), o: WAVE(c, "L") }), driver(3.0, 3.3, -0.35, { gy: G, emo: "happy", o: { armR: 0.1, outR: 0.1, headYaw: -0.3 } })], set: { bus: { door: 1 } } }), (m) => [...body(m.kid), ...body(m.driver)], { pad: 0.82, face: 0.46 }),
  // ---------------------------------------------------------------- now
  closet: sh([-4, 2, 42], (c) => ({ act: [kid(CLOSET[0], CLOSET[2] + 0.12, -0.05, { gy: 0.06, emo: when(c, 0.3, "flat", "happy"), s: 0.96, up: jump(c, 0.25, 0.06), o: { armR: 0.2, outR: 0.1 + (1.9 + sw(c, 0.25, 12)) * ss(0.22, 0.45, c.tau), headPitch: -0.05 } })] }), () => box([CLOSET[0] - 0.75, 0, CLOSET[2] + 0.3], [CLOSET[0] + 0.75, 2.35, CLOSET[2] + 0.3]), { pad: 0.88, face: 0.47 }),
  tea: sh([0, 7, 44], (c) => ({ act: [seatGirl(c, "joy", { headYaw: 0.1 }), kid(0.95, TZ - 0.02, -1.0, { seat: 0.33, emo: "sly", held: { side: "R", node: <Cyl r={0.055} r2={0.038} h={0.08} p={[0, 0.03, 0]} c="#3aa0f0" /> }, o: { armR: 1.1 + 0.75 * Math.sin(Math.min(1, c.tau / 0.9) * Math.PI), outR: -0.1, headYaw: 0.5 } })] }), (m) => [...body(m.girl), ...body(m.kid)], { pad: 0.88, face: 0.46 }),
  gusvisits: sh([-6, 2, 50], (c) => ({ act: [gus(0.35, -1.6, 0, { flip: true, emo: "joy", s: 1.78, up: jump(c, -0.12, 0.3), o: WAVE(c, "L") }), girl(-0.95, -0.9, 0.35, { up: jump(c, 0.15, 0.2) + jump(c, 0.6, 0.2), emo: "love", o: { headPitch: -0.3, headYaw: 0.3, ...UP(c) } })], set: { tea: false, chairs: [false, false] } }), (m) => [...body(m.gus), ...body(m.girl)], { pad: 0.88, face: 0.46 }),
  normal: sh([-4, 7, 44], (c) => ({ act: [
    seatGirl(c, "happy", { headYaw: -0.2, armL: 0.55 + sw(c, 0.1, 5) }),
    gus(1.1, TZ - 0.25, -0.42, { flip: true, seat: 0.1, emo: "happy", s: 1.6, o: { headYaw: 0.25 + sw(c, 0.06, 3), headPitch: 0.08 + sw(c, 0.05, 4), armL: 0.7, armR: 0.7, outL: 0.25, outR: 0.25 } }),
    kid(-0.05, -2.35, 0, { emo: "happy", o: { headYaw: 0.35 + sw(c, 0.1, 3) } }),
  ], props: <Cyl r={0.075} r2={0.05} h={0.1} p={CUP0} c="#ffd23a" />, set: { chairs: [true, false] } }), (m) => [...upper(m.girl), ...upper(m.gus), ...head(m.kid)], { pad: 0.92, face: 0.46, push: 0.12 }),
  // the last look: his belly eats a tea cup. The girl looks at it, and finds nothing odd about it.
  gulp: sh([2, 4, 40], (c) => {
    const u = ss(0.08, 0.52, c.tau), g = c.tau - 0.5;
    const cup: V3 = [L3(CUP0[0], 0.93, u), L3(CUP0[1], 0.62, u) + 1.9 * u * (1 - u), L3(CUP0[2], -0.86, u)];
    return {
      act: [
        girl(-0.66, TZ - 0.02, 0.5, { seat: 0.33, s: 0.95, emo: c.tau < 0.62 ? "curious" : "joy", o: { headYaw: c.tau < 0.8 ? 0.3 - 0.75 * ss(0.62, 0.8, c.tau) : -0.45, armL: 0.6 + sw(c, 0.1, 5) } }),
        gus(1.0, TZ - 0.35, -0.12, { flip: true, seat: 0.1, emo: c.tau < 0.52 ? "joy" : "happy", s: 1.6, o: { headYaw: -0.15, armL: 0.7, armR: 0.7, outL: 0.4, outR: 0.4, bob: g > 0 ? -0.03 * Math.abs(Math.sin(g * 16)) * Math.exp(-g * 2.2) : 0 } }),
      ],
      props: u < 1 ? <group position={cup} rotation={[0, 0, u * 7]}><Cyl r={0.12} r2={0.085} h={0.16} p={[0, 0, 0]} c="#ffd23a" /></group> : null,
      set: { chairs: [true, false], tea: true },
    };
  }, (m) => [...upper(m.girl), ...upper(m.gus)], { pad: 0.94, face: 0.46, push: 0.08 }),
};
export const SPEC_IDS = Object.keys(SPECS);
import { textTex } from "../library/props";
import { Card } from "./home";
function NameCard({ text }: { text: string }) { return <Card tex={textTex(`nc${text}`, [text], { w: 384, h: 200, bg: "#fffdf2", fg: "#8444e0", px: 140, border: "#ffc93a" })} w={0.44} h={0.225} p={[0, 0.12, 0.013]} />; }
/** tufts and flowers on the near lawn, so the grass at the bottom of the frame is not a flat plate */
const BITS = Array.from({ length: 110 }, (_, i) => { const h = (k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); }; return { x: -7 + 15 * h(1), z: 5.25 + 6 * h(2), s: 0.6 + 0.8 * h(3), y: h(4) * 3, c: h(5) }; });
function LawnBits() { return <>{BITS.map((b, i) => <group key={i} position={[b.x, 0, b.z]} rotation={[0, b.y, 0]} scale={b.s}>{b.c < 0.8 ? [-0.07, 0, 0.07].map((k, j) => <Bx key={j} s={[0.035, 0.12 + (j === 1 ? 0.06 : 0), 0.035]} p={[k, 0.06, j * 0.02]} c={j === 1 ? "#5aa06a" : "#3f7f58"} />) : <><Bx s={[0.02, 0.14, 0.02]} p={[0, 0.07, 0]} c="#3f7f58" /><Bx s={[0.09, 0.05, 0.09]} p={[0, 0.16, 0]} c={b.c < 0.9 ? "#ffd23a" : "#ff8ab8"} /></>}</group>)}</>; }
/** a bench at the bus stop */
function Bench2({ x, z }: { x: number; z: number }) { return <group position={[x, G, z]}><Bx s={[2.9, 0.08, 0.5]} p={[0, 0.26, -0.05]} c="#c8763a" />{[-1.2, 0, 1.2].map((k) => <Bx key={k} s={[0.09, 0.24, 0.42]} p={[k, 0.12, -0.05]} c="#2f3a54" />)}</group>; }

// ------------------------------------------------------------------ the composition
export const at = (i: number, t: number): { spec: Shot; c: C; st: Stage; m: M } => {
  const s = SHOTS[i], d = s.end - s.t, spec = SPECS[s.id];
  const c: C = { t, tau: t - s.t, d, u: Math.min(1, Math.max(0, (t - s.t) / d)) };
  T0 = t; N = i; TAU = c.tau;
  const st = spec.st(c);
  return { spec, c, st, m: Object.fromEntries(st.act.map((x) => [x.key, x])) };
};
export const shotIndexAt = (n: number) => { let i = 0; for (let k = 0; k < SHOTS.length; k++) if (n >= Math.round(SHOTS[k].t * FPS)) i = k; return i; };
const CHUNKS = makeChunks((WORDS as unknown as [string, number, number][]).map(([w, x, y]) => [w.replace(/["“”]/g, ""), x, y]), DURATION / FPS);
const CAP_UNTIL = SHOTS[SHOTS.length - 1].t; // the last look plays without words
const memo = new Map<string, ReturnType<typeof Fit>>();
// ---- the hits frame FACES: about half the shots are close-ups. These shots are framed on the heads alone (everyone whose
// head the wide framing shows stays in); in the others a prop, a sign or a whole body has to read, so they only come closer.
const TIGHT = new Set("world shake rule weird nobodyasks gus notgood teachers doorface walkin gusays birthday nocake tableforone nosoup didnt no imkid prove yelled nothing understood iwashis honked honk2 honk3 stopped girl looked nobodylooks late backtowork midnight school who hands gusvisits tea fteach madeup gus10 gustalks retires lonely crying closet curtain".split(" "));
const OUT = new Set(["street", "night", "mom", "road", "house"]); // everywhere else the lens has walls around it
const FULL = new Set("sign full onekid drove tinyhouse thatswho ninefeet name fplate honk1 twocups doors fdoors".split(" "));
/** wide shots that sit lower in the frame: town and sky behind them, not bare ground under them */
const LOW = new Set("sister fourmen ninefeet full drove alone tea stuck sofa".split(" "));
const lens = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.05, 500), hv = new THREE.Vector3();
const headBox = (x: Item): V3[] => { const p = x.pose, s = x.s; return box([p.x - 0.27 * s, p.y + 0.6 * s, p.z - 0.2 * s], [p.x + 0.27 * s, p.y + topOf(x) * s, p.z + 0.2 * s]); };
const proj = (c: Cam, p: V3) => { lens.fov = c.fov; lens.position.set(...c.pos); lens.lookAt(...c.look); lens.updateProjectionMatrix(); lens.updateMatrixWorld(); return hv.set(...p).project(lens); };
const mid = (P: V3[]): V3 => [0, 1, 2].map((k) => (Math.min(...P.map((q) => q[k])) + Math.max(...P.map((q) => q[k]))) / 2) as V3;
const tightMemo = new Map<string, { d: number; keys: Set<string>; c0: V3; still: boolean } | null>();
const tightFor = (i: number, base: (t: number) => Cam) => {
  const s = SHOTS[i], hit = tightMemo.get(s.id);
  if (hit !== undefined) return hit;
  const ts = [0.02, 0.35, 0.7, 0.97].map((u) => s.t + u * (s.end - s.t)), c = base(ts[2]);
  const keys = new Set(at(i, ts[2]).st.act.filter((x) => { const h = proj(c, mid(headBox(x))); return h.z < 1 && Math.abs(h.x) < 0.95 && Math.abs(h.y) < 0.95; }).map((x) => x.key));
  if (!keys.size) { tightMemo.set(s.id, null); return null; }
  const sets = ts.map((t) => at(i, t).st.act.filter((x) => keys.has(x.key)).flatMap(headBox)).filter((p) => p.length);
  const cs = sets.map(mid), still = Math.max(...cs.map((q) => Math.hypot(q[0] - cs[0][0], q[2] - cs[0][2]))) < 0.35;
  const c0 = [0, 1, 2].map((k) => cs.reduce((a, q) => a + q[k], 0) / cs.length) as V3;
  const L0 = Math.hypot(...c.pos.map((x, k) => x - c.look[k])), dir = c.pos.map((x, k) => (x - c.look[k]) / L0) as V3, pad = ["understood", "honk3", "looked", "nobodylooks", "gus10", "weird", "no"].includes(s.id) ? 0.8 : keys.size === 1 ? 0.55 : 0.98;
  const ok = (d: number) => sets.every((P, n) => { const m = still ? c0 : cs[n], a = aim([m[0] + dir[0] * d, m[1] + dir[1] * d, m[2] + dir[2] * d], m, c.fov, keys.size === 1 ? 0.31 : 0.45); return P.every((q) => { const h = proj(a, q); return h.z < 1 && Math.abs(h.x) < pad && h.y < 0.94 && h.y > -0.34; }); });
  let lo = 0.6, hi = 30;
  for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; }
  const r = { d: OUT.has(s.place) ? hi : Math.min(hi, Math.max(L0, 2.6)), keys, c0, still }; tightMemo.set(s.id, r); return r;
};
/** punch in on the cut, then push ~9 % a second while the lens circles a little: it never rests */
const move = (tau: number, d: number) => (1 + 0.2 * Math.exp(-tau * 10)) * (1 - 0.09 * tau) / (1 - 0.09 * d);
export const camFor = (i: number, t: number): Cam => {
  const s = SHOTS[i], sp = SPECS[s.id], tau = t - s.t, d = s.end - s.t;
  let f = memo.get(s.id);
  if (!f) { f = Fit(...sp.lens, (tt) => { const q = at(i, tt); return sp.pts(q.m, q.c); }, { ...sp.o, push: 0 }); memo.set(s.id, f); }
  let c = f(t, tau, s.t, s.end);
  const T = TIGHT.has(s.id) ? tightFor(i, (tt) => f!(tt, tt - s.t, s.t, s.end)) : null;
  const k = Math.min(1.35, move(tau, d)), turn = (i % 2 ? 1 : -1) * D(FULL.has(s.id) ? 1.5 : 3.2) * (tau - d / 2);
  const L = Math.hypot(...c.pos.map((x, j) => x - c.look[j]));
  const room = OUT.has(s.place) ? 99 : Math.max(L * 1.02, 2.7);
  let v = c.pos.map((x, j) => (x - c.look[j]) / L) as V3;
  { const y = v[1] * (FULL.has(s.id) ? 1 : OUT.has(s.place) ? 0.3 : 0.65), h = Math.sqrt((1 - y * y) / Math.max(1e-6, 1 - v[1] * v[1])); v = [v[0] * h, y, v[2] * h]; } // the hits shoot from low down
  v = [v[0] * Math.cos(turn) + v[2] * Math.sin(turn), v[1], -v[0] * Math.sin(turn) + v[2] * Math.cos(turn)];
  if (T) {
    const P = T.still ? null : at(i, t).st.act.filter((x) => T.keys.has(x.key)).flatMap(headBox), m = P && P.length ? mid(P) : T.c0;
    const dd = Math.min(room, T.d * k);
    c = aim([m[0] + v[0] * dd, room < 99 ? Math.min(2.5, m[1] + v[1] * dd) : m[1] + v[1] * dd, m[2] + v[2] * dd], m, c.fov, T.keys.size === 1 ? 0.31 : 0.45);
  } else {
    const dd = Math.min(room, L * k * (s.id === "sign" ? 0.8 : FULL.has(s.id) ? 0.93 : 0.76));
    c = { ...c, pos: [c.look[0] + v[0] * dd, c.look[1] + v[1] * dd, c.look[2] + v[2] * dd] };
  }
  if (LOW.has(s.id)) c = { ...c, look: [c.look[0], c.look[1] + (["alone", "tea", "ninefeet"].includes(s.id) ? 0.05 : 0.13) * L, c.look[2]] };
  // a hand holds it
  const w = 0.011 * Math.min(3, L);
  c = { ...c, look: [c.look[0] + w * Math.sin(t * 5.3 + i), c.look[1] + w * Math.sin(t * 6.7 + 2 * i), c.look[2]] };
  if (s.place === "bus" && c.pos[2] > 4.9 && c.look[2] < 4) { const k = (4.9 - c.look[2]) / (c.pos[2] - c.look[2]); c.pos = [0, 1, 2].map((j) => c.look[j] + k * (c.pos[j] - c.look[j])) as V3; } // stay behind the windshield
  if (s.place === "bus" || s.place === "road") c.pos = [c.pos[0], c.pos[1] + 0.008 * Math.sin(t * 23) + 0.006 * Math.sin(t * 37), c.pos[2]];
  if (s.id.startsWith("honk") && s.id !== "honked") { const k = 0.035 * Math.exp(-(t - s.t) * 4); c.pos = [c.pos[0] + k * Math.sin(t * 90), c.pos[1] + k * Math.cos(t * 77), c.pos[2]]; }
  return c.pos[1] < 0.16 ? { ...c, pos: [c.pos[0], 0.16, c.pos[2]] } : c;
};
/** the caption's height for a shot (fraction of the frame): 0.68, or lower when a face is there. Fixed for the whole shot. */
const capMemo = new Map<string, number>();
const capY = (i: number) => {
  const s = SHOTS[i], hit = capMemo.get(s.id);
  if (hit !== undefined) return hit;
  const spans = [0.05, 0.35, 0.65, 0.95].flatMap((u) => {
    const t = s.t + u * (s.end - s.t), c = camFor(i, t);
    return at(i, t).st.act.flatMap((x) => {
      const f = facePoint(x.pose, x.s), r = 0.24 * x.s, a = [-1, 1].flatMap((k) => [-1, 1].map((j) => { const h = proj(c, [f[0] + k * r, f[1] + j * r, f[2]]); return [h.x, (1 - h.y) / 2, h.z]; }));
      const xs = a.map((q) => q[0]), ys = a.map((q) => q[1]);
      return a[0][2] > 1 || Math.min(...xs) > 0.42 || Math.max(...xs) < -0.42 || Math.max(...ys) - Math.min(...ys) < 0.045 ? [] : [[Math.min(...ys), Math.max(...ys)]];
    });
  });
  const over = (y: number) => Math.max(0, ...spans.map(([lo, hi]) => Math.min(hi, y + 0.032) - Math.max(lo, y - 0.032)));
  const opts = [0.68, 0.71, 0.74, 0.77, 0.79], y = opts.find((q) => over(q) <= 0) ?? opts.reduce((b, q) => (over(q) < over(b) - 1e-4 ? q : b));
  capMemo.set(s.id, y); return y;
};
export { capY };
const Place: React.FC<{ place: string; t: number; o: SetOpts; children: React.ReactNode }> = ({ place, t, o, children }) => {
  if (place === "street") return <Street t={t}>{children}</Street>;
  if (place === "door") return <Street t={t}><AutoDoor z={-2.2} />{children}</Street>;
  if (place === "night") return <NightStreet t={t} car={false}>{o.bus === null ? null : <BusOutside x={o.bus?.x ?? BX} t={t} door={o.bus?.door ?? 0} riders={o.bus?.riders ?? Array(9).fill(null)} />}<LawnBits />{children}</NightStreet>;
  if (place === "mom") return <NightStreet t={t} car={false} skip={[1]}><MomHouse curtain={o.curtain ?? 0} />{children}</NightStreet>;
  if (place === "home") return <Home t={t} night={o.night} couch={o.couch ?? true}>{o.dining ? <Dining chairs /> : null}{o.night ? <Lanterns top={HOME.h} e={0.5} at={o.near ? HOMELAMPS2 : HOMELAMPS} /> : null}{children}</Home>;
  if (place === "class") return <Classroom board={o.board ?? ""} desks={o.desks ?? true}>{children}</Classroom>;
  if (place === "hall") return <><Hallway t={t} />{children}</>;
  if (place === "cafe") return <Cafeteria t={t}>{children}</Cafeteria>;
  if (place === "bus") return <BusInside t={t} look="night" hide={new Set(o.hide ?? [])}>{children}</BusInside>;
  if (place === "road" || place === "house") return <NightRoad house={place === "house"}>{children}</NightRoad>;
  if (place === "canada") return <Canada>{children}</Canada>;
  return <GirlRoom t={t} tea={o.tea ?? true} hole={o.hole} chairs={o.chairs}>{children}</GirlRoom>;
};
export const Film: React.FC<{ sub?: boolean; captions?: boolean }> = ({ sub = false, captions = true }) => {
  const ready = useFonts();
  const g = useCurrentFrame();
  const n0 = sub ? Math.floor(g / SUB) : g;
  const i = shotIndexAt(n0), shot = SHOTS[i];
  const { fp } = sub ? subFrame(g, SUB, 0.35) : { fp: g };
  const t = fp / FPS;
  const y = capY(i);
  const { spec, st } = at(i, t);
  const cam: Cam = { ...camFor(i, t), roll: (i % 2 ? 1 : -1) * (0.5 + 0.8 * Math.min(1, (t - shot.t) / Math.max(0.5, shot.end - shot.t))) };
  const mood = moodOf(shot.mood, shot.id, camFor(i, shot.t));
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View mood={mood} cam={cam} t={t} blur={spec.o.dof ?? 1.1}>
        <Place place={shot.place} t={t} o={st.set ?? {}}>
          {st.props}
          {(st.fx ?? []).map((f, k) => <FxNode key={k} fx={f} cam={cam.pos as V3} t={t} />)}
          {st.act.map((x) => (
            <React.Fragment key={`${shot.id}${x.key}`}>
              <Blocky pose={x.pose} look={x.look} emotion={x.emo} blink={autoBlink(t, x.seed)} scale={x.s} held={x.held} ghost={x.ghost} />
              {x.sit ? null : <Blob p={[x.pose.x, x.gy + 0.012, x.pose.z]} sx={0.95 * x.s} sz={0.7 * x.s} op={x.ghost ? 0.15 : 0.5} />}
            </React.Fragment>
          ))}
        </Place>
      </View>
      {captions ? <PopCaptions chunks={CHUNKS} t={n0 / FPS} until={CAP_UNTIL} y={y} /> : null}
    </AbsoluteFill>
  );
};
export { HOME, STREET, D };
