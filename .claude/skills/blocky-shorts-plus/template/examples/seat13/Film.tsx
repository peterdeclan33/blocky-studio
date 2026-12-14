// "Never Sit in Seat 13": 72 shots, hard cuts on the words, a push-in inside every shot. The blocking lives in
// story.ts (pure functions of t); this file picks the set, the light and the lens per shot, and draws.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SUB, subFrame, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { makeChunks } from "../engine/core/captions";
import { PopCaptions } from "../library/PopCaptions";
import { Blocky } from "../blocky/Blocky";
import type { Held, Look } from "../blocky/Blocky";
import type { Pose, V3 } from "../blocky/motion";
import { geoOf, plastic, rbox } from "../blocky/mat";
import { facePoint } from "../library/characters";
import { DURATION, SHOTS, WORDS } from "../plan.gen";
import { HERO, HERO_SIT, HAL, LEO, LEO_PALE, MIA, BULLY, BIG1, BIG2, EXTRAS } from "./cast";
import { moodOf } from "./moods";
import { BUS, BusInside, BusOutside, Cafeteria, DayStreet, FamilyCar, Snowfall, Suitcase, Tray, LEO_HOUSE } from "./bus";
import { BUS_LOOK, busXAt, cafeExtrasAt, carAt, CAR_X, doorAt, E, foamAt, halAt, heroAt, kidsAt, leoAt, leoBusAt, lunchFlyAt, miaAt, papersAt, SET_OF, snowballsAt, snowKidsAt, ss, stoppedAt, T, wt, STOP_HAL } from "./story";
import type { Item, SetName } from "./story";
import { Fit } from "./fit";
import type { FitOpts } from "./fit";
import { cullable, cullFor, lensIssues, obstacles } from "./clear";

export const FILM_FRAMES = DURATION;
const LOOKS: Record<string, Look> = { HERO, HERO_SIT, HAL, LEO, LEO_PALE, MIA, BULLY, BIG1, BIG2, X0: EXTRAS[0], X1: EXTRAS[1], X2: EXTRAS[2], X3: EXTRAS[3], X4: EXTRAS[4], X5: EXTRAS[5] };

// ------------------------------------------------------------------ lenses
type Fn<X> = X | ((t: number) => X);
const val = <X,>(f: Fn<X>, t: number): X => (typeof f === "function" ? (f as (t: number) => X)(t) : f);
type Spec = { cam: (t: number, tau: number, a: number, b: number) => Cam; pts?: (t: number) => V3[]; hide?: string[]; dof?: number; shutter?: number; mirror?: boolean; roof?: boolean };
/** a lens at pos aimed so subj sits at `face` from the top, pushing in by `push` of the distance per second */
const C = (pos: Fn<V3>, subj: Fn<V3>, fov: number, face = 0.46, push = 0.085) => (t: number, tau: number): Cam => {
  const p = val(pos, t), s = val(subj, t);
  const k = 1 - push * tau;
  return aim([s[0] + (p[0] - s[0]) * k, s[1] + (p[1] - s[1]) * k, s[2] + (p[2] - s[2]) * k], s, fov, face);
};
const S = (cam: Spec["cam"], o: Partial<Spec> = {}): Spec => ({ cam, ...o });

// ---- the Auto lens: Fit at the asked angle if that lens is clear (not inside a seat, a wall or a person, nothing
// between it and the subjects); otherwise the nearest clear angle (turn, then raise, then widen). One choice per shot.
type AutoOpts = FitOpts & { maxTurn?: number; roof?: boolean; dof?: number };
const groupCentres = (p: V3[]): V3[] => {
  if (!p.length) return [];
  const n = p.length % 8 === 0 ? 8 : p.length;
  const out: V3[] = [];
  for (let i = 0; i < p.length; i += n) {
    const g = p.slice(i, i + n);
    const lo = [0, 1, 2].map((k) => Math.min(...g.map((q) => q[k]))), hi = [0, 1, 2].map((k) => Math.max(...g.map((q) => q[k])));
    out.push([(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2]);
  }
  return out;
};
export const AUTO_LOG: Record<string, string> = {};
const autoMemo = new Map<string, Spec["cam"]>();
const lensClear = (cam: Spec["cam"], pts: (t: number) => V3[], a: number, b: number, scene: string, roof: boolean) => {
  const set = SET_OF[scene];
  for (const u of [0.02, 0.35, 0.65, 0.98]) {
    const t = a + u * (b - a);
    const c = cam(t, t - a, a, b);
    const boxes = obstacles(set, castAt(t, scene), set === "street" && scene !== "memory_cold" ? busXAt(t) : null).filter((b) => !cullable(b.name));
    if (lensIssues(c.pos as V3, [...groupCentres(pts(t)), c.look as V3], boxes, set, roof).length) return false;
  }
  return true;
};
/** keep a bus lens inside the bus: slide it toward what it looks at (one factor for the whole shot) */
const clampIn = (cam: Spec["cam"]): Spec["cam"] => {
  let k: number | null = null;
  const fit = (c: Cam) => {
    const L = c.look, P = c.pos;
    let s = 1;
    const lim = [[-(BUS.halfW - 0.1), BUS.halfW - 0.1], [0.3, BUS.h - 0.12], [BUS.back + 0.15, BUS.front - 0.25]];
    for (let i = 0; i < 3; i++) {
      const d = P[i] - L[i];
      if (P[i] > lim[i][1] && d > 0) s = Math.min(s, (lim[i][1] - L[i]) / d);
      if (P[i] < lim[i][0] && d < 0) s = Math.min(s, (lim[i][0] - L[i]) / d);
    }
    return Math.max(0.05, s);
  };
  return (t, tau, a, b) => {
    if (k === null) k = Math.min(...[0, 0.5, 1].map((u) => fit(cam(a + u * (b - a), u * (b - a), a, b))));
    const c = cam(t, tau, a, b);
    if (k >= 1) return c;
    const L = c.look, P = c.pos;
    return { ...c, pos: [L[0] + (P[0] - L[0]) * k, L[1] + (P[1] - L[1]) * k, L[2] + (P[2] - L[2]) * k] };
  };
};
const A = (az: number, el: number, fov: number, pts: (t: number) => V3[], o: AutoOpts = {}): Spec => {
  const { maxTurn = 120, roof = true, dof, ...fo } = o;
  return S((t, tau, a, b) => {
    const key = `${a}|${az}|${el}|${fov}`;
    let cam = autoMemo.get(key);
    if (!cam) {
      const shot = SHOTS.find((s) => Math.abs(s.t - a) < 1e-6);
      const scene = shot ? shot.mood : "bus";
      const cands: [number, number, number, number][] = [];
      for (const da of [0, 12, -12, 25, -25, 40, -40, 60, -60, 80, -80, 105, -105, 135, -135, 180]) {
        if (Math.abs(da) > maxTurn) continue;
        for (const de of [0, 10, 20, 32, 45, -8]) {
          const e = el + de;
          if (e > 75 || e < -10) continue;
          for (const df of [0, 10, 20]) cands.push([az + da, e, fov + df, Math.abs(da) / 25 + Math.abs(de) / 18 + (df / 10) * 0.8]);
          if (SET_OF[scene] === "bus") for (const df of [10, 22]) cands.push([az + da, e, -(fov + df), 1.2 + Math.abs(da) / 25 + Math.abs(de) / 18 + (df / 10) * 0.8]);
        }
      }
      cands.sort((p, q) => p[3] - q[3]);
      // fov < 0: the same angle, but the lens clamped inside the bus (closer than the fit, so wider)
      const make = (c: [number, number, number, number]) => (c[2] < 0 ? clampIn(Fit(c[0], c[1], -c[2], pts, fo)) : Fit(c[0], c[1], c[2], pts, fo));
      let pick = cands[0];
      for (const c of cands) {
        if (lensClear(make(c), pts, a, b, scene, roof)) { pick = c; break; }
      }
      AUTO_LOG[shot?.id ?? key] = pick === cands[0] ? "as asked" : `az ${pick[0]} el ${pick[1]} fov ${pick[2] < 0 ? -pick[2] + " clamped" : pick[2]}`;
      cam = make(pick);
      autoMemo.set(key, cam);
    }
    return cam(t, tau, a, b);
  }, { roof, dof, pts });
};

// ---- what must be in frame
const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const bodyOf = (p: Pose, s = 1): V3[] => box([p.x - 0.3 * s, p.y - 0.5 * s, p.z - 0.3 * s], [p.x + 0.3 * s, p.y + 0.92 * s, p.z + 0.3 * s]);
const upperOf = (p: Pose, s = 1): V3[] => box([p.x - 0.3 * s, p.y - 0.05 * s, p.z - 0.25 * s], [p.x + 0.3 * s, p.y + 0.92 * s, p.z + 0.25 * s]);
const headOf = (p: Pose, s = 1): V3[] => {
  const f = facePoint(p, s);
  const r = 0.17 * s;
  return box([f[0] - r, f[1] - r * 1.05, f[2] - r], [f[0] + r, f[1] + r * 1.15, f[2] + r]);
};
const NONE: V3[] = [];
const heroP = (t: number) => heroAt(t)?.pose;
const hero = (t: number) => (heroP(t) ? bodyOf(heroP(t)!) : NONE);
const heroUp = (t: number) => (heroP(t) ? upperOf(heroP(t)!) : NONE);
const heroFace = (t: number) => (heroP(t) ? headOf(heroP(t)!) : NONE);
const hal = (scene: string) => (t: number) => { const h = halAt(t, scene); return h ? bodyOf(h.pose, h.s) : NONE; };
const halUp = (scene: string) => (t: number) => { const h = halAt(t, scene); return h ? upperOf(h.pose, h.s) : NONE; };
const halFace = (scene: string) => (t: number) => { const h = halAt(t, scene); return h ? headOf(h.pose, h.s) : NONE; };
const leo = (scene: string) => (t: number) => { const h = leoAt(t, scene); return h ? bodyOf(h.pose, h.s) : NONE; };
const leoUp = (scene: string) => (t: number) => { const h = leoAt(t, scene); return h ? upperOf(h.pose, h.s) : NONE; };
const leoFace = (scene: string) => (t: number) => { const h = leoAt(t, scene); return h ? headOf(h.pose, h.s) : NONE; };
const mia = (t: number) => { const h = miaAt(t, "cafe"); return h ? bodyOf(h.pose, h.s) : NONE; };
const miaFace = (t: number) => { const h = miaAt(t, "cafe"); return h ? headOf(h.pose, h.s) : NONE; };
const kid = (key: string, scene = "bus") => (t: number) => { const k = kidsAt(t, scene).find((x) => x.key === key); return k ? upperOf(k.pose, k.s) : NONE; };
const pts = (...p: V3[]) => () => p;
const all = (...fs: ((t: number) => V3[])[]) => (t: number) => fs.flatMap((f) => f(t));
const S13 = BUS.seat13;
const SEAT13: V3[] = box([S13[0] - BUS.benchW / 2 + 0.05, BUS.seatTop - 0.1, S13[2] - 0.32], [S13[0] + BUS.benchW / 2 - 0.05, BUS.seatTop + 0.66, S13[2] + 0.2]);
/** the seat-number plate of seat 13 (aisle end of its seatback) */
const PLATE13: V3[] = box([S13[0] - BUS.benchW / 2 - 0.05, BUS.seatTop + 0.3, S13[2] - 0.34], [S13[0] - BUS.benchW / 2 + 0.05, BUS.seatTop + 0.54, S13[2] - 0.2]);
const halHead = (scene: string) => (t: number): V3 => { const h = halAt(t, scene)!; return facePoint(h.pose, h.s); };
/** the mirror's view of Mr. Hal: a lens at the mirror looking back at his face (drawn mirrored, in a mirror frame) */
const MIRROR = (scene: string, fov = 30) => S((t, tau) => {
  const f = halHead(scene)(t);
  const m: V3 = [BUS.mirror[0], BUS.mirror[1] - 0.02, BUS.mirror[2] - 0.08];
  const k = 1 - 0.06 * tau;
  return aim([f[0] + (m[0] - f[0]) * k, f[1] + (m[1] - f[1]) * k, f[2] + (m[2] - f[2]) * k], [f[0], f[1] - 0.02, f[2]], fov, 0.5);
}, { mirror: true });

export const SPECS: Record<string, Spec> = {
  // ---- the rule
  S001: A(8, 14, 46, all(heroUp, () => PLATE13), { pad: 0.82, face: 0.44, push: 0.12 }),
  S002: A(-25, 12, 40, all(heroFace, () => PLATE13), { pad: 0.84, face: 0.46 }),
  S003: S(C([-0.35, 2.0, 4.5], [0.15, 0.8, -1.6], 56, 0.42, 0.06)),
  S004: A(-70, 28, 38, () => [...SEAT13, ...PLATE13], { pad: 0.8, face: 0.46 }),
  S005: A(170, 26, 48, all(() => SEAT13, kid("kid52")), { pad: 0.8, face: 0.46 }),
  S005b: A(-55, 30, 46, () => SEAT13, { pad: 0.7, face: 0.46, push: 0.12 }),
  S006: A(-38, 10, 42, all(kid("kid49"), kid("big2")), { pad: 0.8, face: 0.44 }),
  S007: A(180, 8, 46, all(kid("kid53"), pts([S13[0], 1.0, S13[2]])), { pad: 0.8 }),
  S008: S(C([0.0, 8.6, -0.5], [0.0, 0.0, -0.55], 50, 0.5, 0.04), { roof: false }),
  // ---- first day
  S009: S(C([1.6, 1.25, 5.6], [-2.4, 1.05, 2.75], 46, 0.5, 0.07)),
  S010: A(194, 4, 40, heroFace, { maxTurn: 50, pad: 0.86, face: 0.42 }),
  S011: A(-155, 12, 48, all(heroUp, halUp("bus")), { pad: 0.8, face: 0.46 }),
  S012: A(-30, 16, 48, all(heroUp, () => SEAT13), { pad: 0.82, face: 0.46, maxTurn: 40 }),
  S013: A(-58, 12, 38, all(heroFace, pts([1.13, 1.92, S13[2]], [1.13, 1.8, S13[2]])), { pad: 0.84, face: 0.44 }),
  // ---- the hush
  S014: S(C([0.0, 1.9, 0.4], (t) => [-1.27, 1.15, -0.1 - 1.6 * (t - T("S014"))], 44, 0.46, 0.04)),
  S015: S(C([0.0, 1.9, 4.3], [0.0, 0.9, -2.0], 58, 0.42, 0.05)),
  S016: A(-45, 6, 34, heroFace, { maxTurn: 50, pad: 0.86, face: 0.44 }),
  S017: MIRROR("hush", 46),
  S018: A(-32, 3, 32, halFace("hush"), { maxTurn: 50, pad: 0.86, face: 0.44 }),
  S019: A(-50, 2, 34, halFace("hush"), { pad: 0.8, face: 0.44, maxTurn: 30 }),
  S020: A(-50, 12, 40, heroUp, { pad: 0.82, face: 0.44 }),
  S021: A(-40, 5, 46, halUp("hush"), { pad: 0.8, face: 0.44, maxTurn: 25 }),
  S022: S(C([5.0, 2.6, 10.5], (t) => [busXAt(t) + 1.0, 1.4, 1.25], 46, 0.5, 0.05)),
  // ---- lunch: the truth
  S023: S(C([-0.6, 2.1, -2.7], [-2.6, 0.9, 0.5], 52, 0.46, 0.07)),
  S024: A(180, 25, 46, all(hero, mia), { pad: 0.8, face: 0.45, maxTurn: 30 }),
  S025: A(190, 4, 34, miaFace, { maxTurn: 50, pad: 0.86, face: 0.43 }),
  S025b: A(150, 10, 46, all(mia, heroUp), { pad: 0.82, face: 0.45 }),
  S026: A(-35, 22, 44, all(leoUp("memory"), () => PLATE13), { pad: 0.82, face: 0.45, dof: 2.2 }),
  S027: A(8, 8, 44, all(leo("memory_cold"), hal("memory_cold")), { pad: 0.78, face: 0.46 }),
  S028: A(6, 3, 32, leoFace("memory_cold"), { maxTurn: 50, pad: 0.86, face: 0.43 }),
  S029: A(130, 12, 46, all(hal("memory_cold"), pts([CAR_X - 1.5, 1.0, -1.25])), { pad: 0.8, face: 0.46 }),
  S030: S(C([CAR_X - 3.0, 1.6, -4.6], (t) => [(CAR_X - 1.2 + carAt(t)) / 2, 1.0, -2.0], 46, 0.48, 0.05)),
  S030b: S(C([CAR_X - 4.0, 1.2, -0.3], (t) => [Math.min(carAt(t), CAR_X + 9), 0.7, -1.25], 32, 0.5, 0.06)),
  S031: S(C([S13[0] + 0.36, 0.72, S13[2] + 0.15], [0.4, 1.5, S13[2] + 0.1], 56, 0.42, 0.06)),
  S031b: S(C([-0.25, 1.5, S13[2] + 1.3], [S13[0] - 0.5, 0.75, S13[2] - 0.15], 44, 0.46, 0.1), { hide: ["hal"] }), // time passing: the empty seat alone
  S032: S(C([S13[0] + 0.24, 1.6, S13[2] - 1.45], [0.45, 1.2, S13[2] + 0.1], 46, 0.46, 0.08)),
  // ---- the next day
  S033: A(195, 6, 34, heroFace, { maxTurn: 50, pad: 0.86, face: 0.43 }),
  S034: A(38, 12, 42, heroUp, { pad: 0.8, face: 0.45 }),
  S035: A(-60, 35, 40, () => SEAT13, { pad: 0.75, face: 0.46, push: 0.1 }),
  S036: S(C([0.0, 1.7, 3.9], [0.0, 0.9, -1.5], 56, 0.42, 0.04)),
  S037: S(C([8.2, 1.6, 6.2], [0.4, 1.5, 1.25], 44, 0.48, 0.06)),
  S038: A(200, 5, 40, halUp("bus"), { pad: 0.8, face: 0.45 }),
  S039: A(-10, 10, 24, heroFace, { pad: 0.86, face: 0.44, maxTurn: 40 }),
  S040: A(205, 3, 32, halFace("warm"), { maxTurn: 50, pad: 0.86, face: 0.43 }),
  S041: A(175, 6, 40, halUp("warm"), { pad: 0.8, face: 0.45 }),
  S042: A(0, 12, 46, hero, { pad: 0.78, face: 0.45 }),
  S043: A(-45, 8, 34, heroFace, { maxTurn: 50, pad: 0.86, face: 0.44 }),
  S044: A(-60, 10, 42, heroUp, { pad: 0.8, face: 0.45 }),
  S044b: MIRROR("warm", 46),
  S045: S(C([-0.2, 1.72, 4.25], [0.28, 1.62, 5.05], 34, 0.48, 0.08)),
  // ---- the montage
  S046: S(C([-0.5, 1.3, 7.6], [-0.6, 1.2, 3.1], 48, 0.47, 0.07)),
  S047: A(180, 12, 46, all(hero, mia, pts([-4.6, 0.8, 2.6], [-4.6, 2.4, 2.6])), { pad: 0.8, face: 0.45 }),
  S048: A(0, 10, 46, hero, { pad: 0.76, face: 0.46 }),
  S049: A(30, 18, 50, (t) => { const f = lunchFlyAt(t).tray ?? ([-0.6, 1.2, -3.6] as V3); return box([f[0] - 0.3, f[1] - 0.3, f[2] - 0.3], [f[0] + 0.3, f[1] + 0.3, f[2] + 0.3]); }, { pad: 0.6, face: 0.46, follow: false }),
  S050: A(25, 58, 44, hero, { pad: 0.8, face: 0.5 }),
  S051: MIRROR("warm", 46),
  // ---- the last day
  S052: S(C([-6.0, 0.9, 6.5], (t) => [busXAt(t) + 1.5, 1.7, 1.25], 48, 0.5, 0.05)),
  S053: S(C([0.0, 1.88, 3.9], [0.2, 1.3, -2.0], 58, 0.42, 0.04)),
  S054: S(C([14.0, 1.4, 7.0], (t) => [busXAt(t) + 1.0, 1.4, 2.5], 46, 0.48, 0.06)),
  S055: S(C([9.6, 1.5, -1.6], [8.1, 1.5, -6.2], 44, 0.46, 0.08)),
  S057: S(C([0.25, 1.45, 3.15], [BUS.door + 0.3, 1.2, 4.5], 46, 0.46, 0.09)),
  S058: S(C((t) => [busXAt(t) + 4.1 + 1.3, 0.42, 4.0], (t) => [busXAt(t) + 4.1, 0.7, 2.7], 44, 0.4, 0.05)),
  S059: A(165, 8, 40, leo("golden_bus"), { pad: 0.8, face: 0.45 }),
  S060: A(-55, 4, 32, halFace("golden_bus"), { maxTurn: 50, pad: 0.86, face: 0.44 }),
  S061: A(180, 10, 48, leo("golden_bus"), { pad: 0.78, face: 0.45 }),
  S061b: A(160, 14, 50, leo("golden_bus"), { pad: 0.6, face: 0.45 }),
  S062: A(-30, 25, 50, all(leoUp("golden_bus"), heroUp), { pad: 0.82, face: 0.45, maxTurn: 40 }),
  S063: A(62, 6, 32, leoFace("golden_bus"), { maxTurn: 50, pad: 0.86, face: 0.43 }),
  S064: A(-45, 6, 34, heroFace, { maxTurn: 50, pad: 0.86, face: 0.44 }),
  S065: A(-30, 12, 42, all(heroUp, leo("golden_bus")), { pad: 0.8, face: 0.45 }),
  S066: MIRROR("golden_bus", 46),
  S067: S(C((t) => [-1.5 - 1.4 * (t - T("S067")), 2.4, 3.2], (t) => [busXAt(t) - 1.0, 1.6, 1.25], 42, 0.5, 0.0)),
};

// ------------------------------------------------------------------ props in hands
const Cloth: React.FC = () => <mesh geometry={rbox(0.18, 0.04, 0.14, 0.015)} material={plastic("#5ab0e8", { rough: 0.9 })} position={[0, 0.0, 0.05]} castShadow />;
const heldNode = (h: string | undefined): Held | undefined => {
  if (h === "trayHold") return { side: "R", node: <group position={[-0.12, 0.02, 0.14]}><Tray /></group> };
  if (h === "cloth") return { side: "R", node: <Cloth /> };
  if (h === "suitcase") return { side: "L", node: <group position={[0, -0.5, 0]}><Suitcase /></group> };
  if (h === "suitcaseLow") return { side: "R", node: <group position={[0.1, -0.2, 0.12]} rotation={[0, 0, Math.PI / 2]}><Suitcase /></group> };
  return undefined;
};
const Actor: React.FC<{ a: Item }> = ({ a }) => (
  <Blocky pose={a.pose} look={LOOKS[a.look]} emotion={a.emo} blink={a.blink} scale={a.s} held={heldNode(a.held)} />
);
/** spaghetti on his head after the slip */
const SpagHat: React.FC<{ p: Pose }> = ({ p }) => {
  const f = facePoint(p, 1);
  return (
    <group position={[f[0], f[1] + 0.2, f[2]]}>
      <mesh geometry={geoOf("spagHat", () => new THREE.SphereGeometry(0.13, 12, 8))} material={plastic("#e8b040", { rough: 0.7 })} scale={[1, 0.45, 1]} />
      <mesh geometry={geoOf("sauceHat", () => new THREE.SphereGeometry(0.06, 10, 6))} material={plastic("#c8302a", { rough: 0.5 })} position={[0.02, 0.04, 0]} scale={[1, 0.5, 1]} />
    </group>
  );
};
const Bits: React.FC<{ list: V3[]; c: string; r: number; k: string; e?: number }> = ({ list, c, r, k, e = 0 }) => (
  <>
    {list.map((p, i) => (
      <mesh key={i} geometry={geoOf(`bit${k}`, () => new THREE.SphereGeometry(r, 8, 6))} material={plastic(c, { rough: 0.6, emissive: e ? c : undefined, ei: e })} position={p} />
    ))}
  </>
);
const Papers: React.FC<{ list: V3[]; t: number }> = ({ list, t }) => (
  <>
    {list.map((p, i) => (
      <mesh key={i} geometry={geoOf("paper", () => new THREE.PlaneGeometry(0.18, 0.24))} material={plastic("#fbf8f0", { rough: 0.8, side: THREE.DoubleSide })} position={p} rotation={[t * 3 + i, t * 2 + i * 0.7, i]} />
    ))}
  </>
);
/** the mirror's frame, drawn over the picture for the mirror shots */
const MirrorFrame: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", inset: "17% 5% 30% 5%", borderRadius: 90, boxShadow: "0 0 0 2000px #14141c, inset 0 0 0 26px #22222c, inset 0 0 60px 30px rgba(0,0,0,0.55)" }} />
    <div style={{ position: "absolute", inset: "17% 5% 30% 5%", borderRadius: 90, background: "linear-gradient(125deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 32%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.08) 100%)" }} />
  </AbsoluteFill>
);

// ------------------------------------------------------------------ the sets, as the story needs them at t
const SetAt: React.FC<{ set: SetName; scene: string; t: number; spec: Spec; hidden: Set<string> }> = ({ set, scene, t, spec, hidden }) => {
  if (set === "bus") {
    const beanie13 = t > T("S032") + 0.5 && t < T("S042") + 0.3 && scene !== "memory";
    const glow = 0.4 + 0.4 * Math.sin(t * 3) ** 2;
    return <BusInside t={t} look={BUS_LOOK[scene]} door={doorAt(t)} glow13={t < T("S026") ? glow : 0.2} hazard={t > STOP_HAL[0] && t < STOP_HAL[1]} beanie13={beanie13} beanieMirror={t > T("S045") - 0.3 && scene !== "memory"} roof={spec.roof ?? true} hide={new Set([...hidden].filter((n) => /^(seat|back)\d/.test(n)).map((n) => +n.replace(/\D/g, "")))} />;
  }
  if (set === "cafe") return <Cafeteria t={t} />;
  // the street: the bus (most scenes), Leo's house, the family car in the memory
  const snow = scene === "snow";
  const golden = scene === "golden";
  const memory = scene === "memory_cold";
  return (
    <DayStreet t={t} balloons={golden} snow={snow}>
      {memory ? <FamilyCar x={carAt(t)} z={-1.25} trunk={t > T("S029") - 0.2 && t < T("S030") ? 1 : 0} /> : <BusOutside x={busXAt(t)} t={t} door={doorAt(t)} hazard={stoppedAt(t) && t > T("S036")} stopArm={stoppedAt(t) ? 1 : 0} snow={snow} pair={t > T("S067")} />}
      {snow ? <Snowfall t={t} c={[-1, 0, 3]} /> : null}
    </DayStreet>
  );
};

// ------------------------------------------------------------------ the composition
const FPS = 30;
const shotIndexAt = (n: number) => {
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (n >= Math.round(SHOTS[k].t * FPS)) i = k;
  return i;
};
const CHUNKS = makeChunks(WORDS as [string, number, number][], DURATION / FPS);
const CAP_UNTIL = WORDS[WORDS.length - 1][2] + 0.6;
/** everyone in a scene at t */
/** per shot: what the edit takes out (extras / seats in the lens, between it and the subjects, or against the lens) */
const HIDE = new Map<string, Set<string>>();
export const hiddenFor = (shot: { id: string; t: number; end: number; mood: string }, spec: Spec): Set<string> => {
  let h = HIDE.get(shot.id);
  if (h) return h;
  h = new Set(spec.hide ?? []);
  const set = SET_OF[shot.mood];
  if (!spec.mirror && spec.roof !== false && set !== "street")
    for (const u of [0.02, 0.25, 0.5, 0.75, 0.98]) {
      const t = shot.t + u * (shot.end - shot.t);
      const c = spec.cam(t, t - shot.t, shot.t, shot.end);
      const targets = [...(spec.pts ? groupCentres(spec.pts(t)) : []), c.look as V3];
      for (const n of cullFor(c.pos as V3, targets, obstacles(set, castAt(t, shot.mood), null))) h.add(n);
    }
  HIDE.set(shot.id, h);
  return h;
};
export const castAt = (t: number, scene: string): Item[] => {
  const set = SET_OF[scene];
  const out: Item[] = [];
  const h = heroAt(t);
  if (h && h.set === set && scene !== "memory" && scene !== "memory_cold" && scene !== "dawn") out.push({ key: "hero", look: h.look, pose: h.pose, emo: h.emo, blink: h.blink, s: 1, held: h.held, seed: 3 });
  const hl = halAt(t, scene);
  if (hl) out.push(hl);
  const l = leoAt(t, scene);
  if (l) out.push(l);
  const m = miaAt(t, scene);
  if (m) out.push(m);
  out.push(...kidsAt(t, scene));
  if (set === "cafe") out.push(...cafeExtrasAt(t));
  if (scene === "snow") out.push(...snowKidsAt(t));
  return out;
};

export const Film: React.FC<{ sub?: boolean; captions?: boolean }> = ({ sub = false, captions = true }) => {
  const ready = useFonts();
  const g = useCurrentFrame();
  const n0 = sub ? Math.floor(g / SUB) : g;
  const i = shotIndexAt(n0);
  const shot = SHOTS[i];
  const spec = SPECS[shot.id];
  const { fp } = sub ? subFrame(g, SUB, spec.shutter ?? 0.35) : { fp: g };
  const t = fp / FPS;
  const tau = t - shot.t;
  const scene = shot.mood;
  const set = SET_OF[scene];
  const c0 = spec.cam(t, tau, shot.t, shot.end);
  const roll = spec.mirror ? 0 : (i % 2 ? 1 : -1) * (0.6 + 0.9 * Math.min(1, tau / Math.max(0.5, shot.end - shot.t)));
  const cam: Cam = { ...c0, roll };
  const mood = moodOf(scene, shot.id, spec.cam(shot.t, 0, shot.t, shot.end));
  const hidden = hiddenFor(shot, spec);
  const people = castAt(t, scene).filter((p) => !hidden.has(p.key));
  const hero = people.find((p) => p.key === "hero");
  const fly = set === "cafe" ? lunchFlyAt(t) : { tray: null, peas: [] };
  const tc = n0 / FPS; // captions on the output frame (sharp)
  // a tray on the table in front of the hero / Mia at lunch
  const trays: V3[] = set === "cafe" && t < T("S026") ? [[-3.05, 0.77, 0.12], ...(t > T("S024") + 0.85 ? [[-1.95, 0.77, 0.12] as V3] : [])] : set === "cafe" && t < T("S034") && t > T("S033") ? [[-3.05 + 0.25 * ss(T("S033") + 0.3, T("S033") + 0.8, t), 0.77, 0.12 - 0.15 * ss(T("S033") + 0.3, T("S033") + 0.8, t)]] : [];
  const scene3d = (
    <View mood={mood} cam={cam} t={t} blur={spec.dof ?? 1.2}>
      <SetAt set={set} scene={scene} t={t} spec={spec} hidden={hidden} />
      {people.map((a) => <Actor key={a.key} a={a} />)}
      {hero && hero.held === "spaghettiHead" ? <SpagHat p={hero.pose} /> : null}
      {trays.map((p, k) => <group key={k} position={p}><Tray /></group>)}
      {fly.tray ? <group position={fly.tray} rotation={[t * 7, 0, t * 5]}><Tray spill={1} /></group> : null}
      <Bits list={fly.peas} c="#5ab04a" r={0.025} k="pea" />
      {set === "cafe" ? <Bits list={foamAt(t)} c="#fff4f8" r={0.09} k="foam" e={0.25} /> : null}
      {scene === "snow" ? <Bits list={snowballsAt(t)} c="#ffffff" r={0.08} k="snowball" e={0.2} /> : null}
      {set === "bus" ? <Papers list={papersAt(t)} t={t} /> : null}
    </View>
  );
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      {spec.mirror ? <AbsoluteFill style={{ transform: "scaleX(-1)" }}>{scene3d}</AbsoluteFill> : scene3d}
      {spec.mirror ? <MirrorFrame /> : null}
      {captions && ready ? <PopCaptions chunks={CHUNKS} t={tc} until={CAP_UNTIL} /> : null}
    </AbsoluteFill>
  );
};
export { E, wt, leoBusAt, LEO_HOUSE };
