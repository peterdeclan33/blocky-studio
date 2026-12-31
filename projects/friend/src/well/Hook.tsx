// The first 9.26 s of The Well, animated and cut on the words of the voice-over (vo/timings.json, line 1).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import type { Look } from "../blocky/Blocky";
import { handOf } from "../blocky/Blocky";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { clamp, lerp, ss } from "../blocky/motion";
import { alivePose, autoBlink } from "../library/acting";
import { PopCaptions } from "../library/PopCaptions";
import { moodOf } from "./moods";
import * as K from "./kit";
import { A, at, c, FLAIL, Fly, G, Square, UP } from "./Board";
import { CHIEF, FOLK, kidLook, KID, KID0, KIDS, KID_HAIRCUT, KID_PJ, KID_WET, MAYOR, MAYOR_BALD, MOM, TEACHER } from "./cast";

const { Bx, Ball, Cyl, HP } = K;
export const HOOK_END = 9.26;
/** cut times: the words In / every / the kid / health / thrown / down / I've / It / throwing */
export const CUT = [0, 1.0, 2.22, 3.06, 3.84, 4.4, 5.36, 7.72, 8.26, HOOK_END];
export const u01 = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const mix3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
export const shake = (t: number, amt: number): V3 => [amt * Math.sin(t * 71), amt * Math.sin(t * 93 + 1), 0];
export const cam = (a: V3, la: V3, fa: number, b: V3, lb: V3, fb: number, u: number, sh: V3 = [0, 0, 0]): Cam => { const p = mix3(a, b, u), l = mix3(la, lb, u); return c([p[0] + sh[0], p[1] + sh[1], p[2]], [l[0] + sh[0], l[1] + sh[1], l[2]], lerp(fa, fb, u)); };

/** 0 -> 1 with a springy overshoot that rings out (x = seconds since the start) */
export const spring = (x: number, w = 17, d = 6.5) => (x <= 0 ? 0 : 1 - Math.exp(-d * x) * Math.cos(w * x));
/** a hit that rings: 0, a peak, then a few smaller swings back to 0 */
export const ring = (x: number, w = 26, d = 8) => (x <= 0 ? 0 : Math.exp(-d * x) * Math.sin(w * x));
/** squash (k < 1) or stretch (k > 1) something about a point on the ground */
export const Sq: React.FC<{ x: number; z: number; k: number; y?: number; r?: V3; children?: React.ReactNode }> = ({ x, z, k, y = G, r = [0, 0, 0], children }) => <group position={[x, y, z]} rotation={r} scale={[1 / Math.sqrt(k), k, 1 / Math.sqrt(k)]}><group position={[-x, -y, -z]}>{children}</group></group>;
/** one jump cycle: height 0..1 and squash; the body crouches, springs, hangs, lands */
export const jump = (ph: number): [number, number] => { const u = ((ph % 1) + 1) % 1; if (u < 0.3) return [0, 1 - 0.13 * Math.sin((u / 0.3) * Math.PI)]; const v = (u - 0.3) / 0.7; return [4 * v * (1 - v), 1 + 0.09 * Math.cos(v * Math.PI) ** 2]; };

/** the crowd: everybody jumps on their own beat, arms follow late; fling = blown away by the blast */
const SPOTS: [number, number][] = [[-2.5, 0.6], [-1.6, 0.1], [-0.75, 0.7], [0.75, 0.6], [1.6, 0.1], [2.5, 0.7], [0, -0.3]];
export const Crowd: React.FC<{ t: number; e: Emotion[]; amt?: number; o?: Partial<Pose>; fling?: number; from?: number; look?: number }> = ({ t, e, amt = 0.16, o = {}, fling = 0, from = 0, look = 0 }) => (<>{SPOTS.slice(from).map(([x, z], i) => {
  const ph = t * (1.75 + 0.13 * (i % 3)) + i * 0.37, [h, k0] = jump(ph), k = 1 + (k0 - 1) * Math.min(1, amt * 6), d = Math.hypot(x, z - 3) || 1, late = Math.sin((ph - 0.12) * Math.PI * 2), up = (o.armL ?? 0) > 1.5 ? 1 : 0;
  const f = clamp(fling * 1.5 - 0.06 * i), px = x + (fling * 1.5 * x) / d, pz = z + (fling * 1.0 * (z - 3)) / d, py = G + h * amt + Math.sin(f * Math.PI) * 1.1;
  const p = alivePose(at(px, py, pz, -x * 0.12, { ...o, armL: (o.armL ?? 0.1) + up * 0.45 * late, armR: (o.armR ?? 0.1) - up * 0.45 * Math.sin((ph - 0.3) * Math.PI * 2), sway: 0.07 * late * Math.min(1, amt * 5), headPitch: -0.12 * h - 0.1, headYaw: look, legL: f * 0.9, legR: -f * 0.6 }), t, i + 3);
  return <Sq key={i} x={px} z={pz} y={py} k={k} r={[-f * 1.5, 0, (x > 0 ? -1 : 1) * f * 0.8]}><A p={p} l={FOLK[(i + from) % 7]} e={e[i % e.length]} blink={autoBlink(t, i + 3)} /></Sq>;
})}</>);
/** the inside of the well, lens at the bottom looking up; the town leans over the edge */
const Shaft: React.FC<{ t: number; e: Emotion }> = ({ t, e }) => (<>
  {Array.from({ length: 9 }, (_, r) => Array.from({ length: 14 }, (_, i) => { const a = ((i + (r % 2) * 0.5) / 14) * Math.PI * 2; return <Bx key={`${r}${i}`} s={[0.98, 0.9, 0.4]} p={[Math.sin(a) * 2.3, -5 + r * 0.95, Math.cos(a) * 2.3]} r={[0, a, 0]} c={["#5a7a80", "#4a666c", "#6a8a8e"][(i + r * 2) % 3]} round={0.08} />; }))}
  <Ball r={9} s={[1, 0.05, 1]} p={[0, 9, 0]} c="#9fdcff" e={0.9} />
  <pointLight position={[0, 1.5, 1.2]} color="#fff0d8" intensity={16} distance={12} />
  {([[MAYOR, 0.35], [FOLK[1], 1.35], [FOLK[4], 2.2], [FOLK[2], 3.1], [FOLK[3], 3.95], [CHIEF, 4.8], [FOLK[0], 5.65]] as [Look, number][]).map(([l, a], i) => {
    const R = 2.45 - 0.14 * Math.sin(t * 7 + i * 2);
    return <Fly key={i} at={[Math.sin(a) * R, 3.9, Math.cos(a) * R]} r={[Math.PI / 2, 0, Math.PI - a + 0.08 * Math.sin(t * 6 + i)]} l={l} e={e} s={1.25} o={{ armL: 2.4 + 0.4 * Math.sin(t * 11 + i), armR: 2.4 + 0.4 * Math.sin(t * 12 + i * 2), outL: 0.5, outR: 0.5 }} />;
  })}
</>);
/** the mayor with the kid over his head. pump = -1 (crouch) .. 1 (arms at full stretch); back = the wind-up; go = the throw 0..1 and its follow-through */
export const Heave: React.FC<{ t: number; pump?: number; lag?: number; back?: number; go?: number; e?: Emotion; kid?: boolean }> = ({ t, pump = 0, lag = 0, back = 0, go = 0, e = "shock", kid = true }) => {
  const k = 1 + 0.09 * pump - 0.1 * back + 0.1 * Math.sin(go * Math.PI), arm = 2.95 + 0.12 * pump + 0.5 * back - 2.1 * go;
  const m = at(-1.75, G, 3.75, 1.0, { armL: arm, armR: arm, pitch: -0.3 * back + 0.5 * go, legL: -0.3 * back + 0.5 * go + 0.35 * go, legR: -0.3 * back + 0.5 * go - 0.35 * go, headYaw: -0.4 + 0.2 * go, headPitch: -0.14 + 0.1 * back });
  const a = handOf(m, MAYOR, "L"), b = handOf(m, MAYOR, "R"), wig = Math.sin(t * 17), wig2 = Math.sin(t * 17 - 0.9);
  const hold: V3 = [(a[0] + b[0]) / 2 - 0.12, ((a[1] + b[1]) / 2 - G) * k + G + 0.2 + 0.16 * Math.max(0, lag), (a[2] + b[2]) / 2 + 0.1];
  return (<><Sq x={-1.75} z={3.75} k={k}><A p={m} l={MAYOR} e="joy" /></Sq>
    {kid ? <Fly at={hold} sq={1 + 0.1 * lag} r={[0.15 + 0.1 * wig, 0.35, -1.42 + 0.1 * wig2 - 0.2 * lag]} l={kidLook(0.25 * lag, 0.12 * wig2, 1 + 0.25 * lag, 0.25 * wig2)} e={e} o={{ armL: 1.4 + 1.0 * wig, armR: 1.4 - 1.0 * wig, outL: 0.8 + 0.3 * wig2, outR: 0.8 - 0.3 * wig2, legL: 0.9 * wig2, legR: -0.9 * wig2, headYaw: 0.2 * wig2, headPitch: -0.15 * lag }} /> : null}</>);
};
const arc = (u: number, h = 1.7): V3 => [lerp(-1.45, 0, u), lerp(2.35, 0.75, u) + h * 4 * u * (1 - u), lerp(3.9, 3.05, u)];

export type Out = { mood: string; id: string; cam: Cam; node: React.ReactNode; over?: React.ReactNode };
const FRIDAYS: { l: Look; m: string; e: Emotion }[] = [
  { l: KID0, m: "day", e: "shock" }, { l: KID_WET, m: "storm", e: "sad" }, { l: KIDS, m: "golden", e: "shock" }, { l: KID_HAIRCUT, m: "noon", e: "curious" }, { l: KID_PJ, m: "night", e: "shock" }, { l: KIDS, m: "autumn", e: "sad" },
  { l: KID_HAIRCUT, m: "dusk", e: "sly" }, { l: KID_WET, m: "day", e: "sad" }, { l: KID, m: "storm", e: "curious" }, { l: KID, m: "golden", e: "happy" }, { l: KID, m: "day", e: "sly" }];
const BEAT = 0.13; // s a Friday; the 11th holds from "11"
const fridayAt = (t: number) => Math.min(10, Math.floor((t - CUT[6]) / BEAT));

/** t = the exact moment (sub-frames for motion blur), tb = the frame it belongs to (picks the shot) */
const shotAt = (t: number, tb: number): Out => {
  const n = CUT.findIndex((x, i) => tb >= x && tb < (CUT[i + 1] ?? 99)), a = CUT[n], b = CUT[n + 1], u = u01(t, a, b), q = t - a;
  switch (n) {
    case 0: { // IN THIS TOWN: he dangles over you, spots you, and slips
      const s = Math.sin(t * 11 + 0.8), s2 = Math.sin(t * 11 - 0.3), slip = spring(t - 0.52, 15, 6), v = ring(t - 0.52, 15, 6);
      return { mood: "day", id: "h0", cam: cam([0, -5.2, 0.4], [0.05, 1, 0], 60, [0, -4.75, 0.35], [0, 1, 0], 58, ss(0, 1, u), shake(t, 0.03 * Math.max(0, ring(t - 0.55, 30, 9)))), node: (<><Shaft t={t} e={t > 0.52 ? "joy" : "happy"} /><pointLight position={[0.5, -4.2, 1.2]} color="#fff4e4" intensity={9} distance={7} />
        <Fly at={[0.05 + 0.1 * s, -2.35 - 0.62 * slip + 0.05 * s2, -0.5]} sq={1 + 0.16 * v} r={[1.42 + 0.07 * s2, 0.05 * s, 0.05 + 0.13 * s]} l={kidLook(0.55 * v, 0.1 * s2, 1 + 0.35 * v, -0.2 * s2)} e={t > 0.3 && t < 0.52 ? "curious" : "shock"} blink={t > 0.24 && t < 0.31} o={{ armL: 1.5 + 1.0 * s + 0.6 * v, armR: 1.5 - 1.0 * s + 0.6 * v, outL: 1.0 + 0.3 * s2, outR: 1.0 - 0.3 * s2, legL: 0.75 * s2, legR: -0.75 * s2, headPitch: -0.12 - 0.2 * v, headYaw: 0.12 * s2 }} /></>) }; }
    case 1: { // EVERY FRIDAY: heave... ho... the third one is the wind-up
      const w = q * Math.PI * 2 / 0.44, pump = Math.sin(w - 1.2), lag = Math.sin(w - 2.3);
      return { mood: "day", id: "h1", cam: cam([-0.9, 1.0, 11.4], [-1.3, 1.72, 3], 38, [-1.1, 1.15, 9.7], [-1.4, 1.85, 3], 37, ss(0, 1, u), [0, 0.03 * pump, 0]), node: <Square><Crowd t={t} e={["joy", "happy"]} o={UP} amt={0.3} /><Heave t={t} pump={pump} lag={lag} /></Square> }; }
    case 2: { // THE KID WITH THE LOWEST: every bar pops as we pass; the camera brakes hard on him
      const k = u01(u, 0, 0.8), x = lerp(-2.9, 2.55, k * k * (3 - 2 * k)) + 0.22 * ring(q - 0.64, 20, 9), X = (i: number) => -2.7 + i * 1.32;
      const row: [Look, string, number, K.Tier][] = [[CHIEF, "2,000", 0.8, "gold"], [TEACHER, "500", 0.5, "green"], [FOLK[4], "320", 0.42, "green"], [FOLK[2], "40", 0.22, "red"], [KID, "1", 0.03, "red"]];
      const seen = (i: number) => clamp((x + 1.25 - X(i)) / 1.0);
      return { mood: "day", id: "h2", cam: c([x + 0.25, 1.5, 9.6], [x, 1.52, 4.6], 38), node: <Square well={false}><Crowd t={t} e={["happy"]} amt={0.05} />{row.map(([l, s, f, tier], i) => { const m = seen(i), hop = Math.sin(m * Math.PI), kid = i === 4; return <Sq key={i} x={X(i)} z={4.6} k={1 + (kid ? -0.06 : 0.09) * hop}><A p={alivePose(at(X(i), G + (kid ? 0 : 0.12 * hop), 4.6, 0, { headYaw: kid ? -0.5 * (1 - m) : lerp(-0.4, 0.6, m), headPitch: kid ? 0.12 : 0.1 * m, armL: 0.1 + 0.5 * hop, armR: 0.1 + 0.5 * hop, outL: 0.05 + 0.25 * hop, outR: 0.05 + 0.25 * hop, sway: kid ? 0 : 0.06 * hop }), t, i)} l={l} e={kid ? "sad" : m > 0.6 ? "sly" : "happy"} blink={autoBlink(t, i)} ground={G + 0.01} bar={[s, f, tier]} bw={(kid ? 0.95 : 1.05) * (0.45 + 0.55 * (m <= 0 ? 0 : 1 + 0.35 * Math.sin(m * Math.PI) - (1 - m)))} /></Sq>; })}</Square> }; }
    case 3: { // HEALTH BAR: the 1 drops on his head. Two hands rise behind him and grab
      const land = q - 0.1, drop = u01(q, 0, 0.1), v = ring(land, 24, 8), rise = spring(t - 3.36, 13, 7), grab = u01(t, 3.6, 3.68), lift = Math.pow(u01(t, 3.68, 3.86), 2), hy = 1.98 + 1.5 * (1 - drop * drop) + 0.1 * v + 0.06 * spring(land - 0.12, 12, 7);
      const look = t < 3.42 ? -0.34 * spring(land - 0.05, 14, 7) : 0.04;
      return { mood: "day", id: "h3", cam: cam([0.15, 1.3, 9.0], [0, 1.18, 4.9], 38, [0.05, 1.35, 7.9], [0, 1.24, 4.9], 38, ss(0, 1, u), shake(t, 0.05 * Math.max(0, ring(land, 30, 9)) + 0.02 * lift)), node: <Square well={false}><Crowd t={t} e={["curious", "happy"]} amt={0.05} />
        <A p={at(0, G - 1.6 + 1.6 * rise + 0.5 * lift, 4.1, 0, { armL: lerp(2.7, 1.95, grab), armR: lerp(2.7, 1.95, grab), outL: lerp(0.5, 0.02, grab), outR: lerp(0.5, 0.02, grab), headYaw: 0.1 * Math.sin(t * 9) })} l={MAYOR} e="joy" s={1.12} />
        <Sq x={0} z={5} k={1 - 0.3 * v - 0.08 * grab * (1 - lift) + 0.16 * lift}><A p={at(0, G + 1.1 * lift, 5.0, 0, { headPitch: look, headYaw: 0.05 + 0.05 * Math.sin(t * 5) - (t > 3.42 && t < 3.62 ? 0.25 * spring(t - 3.42, 14, 7) : 0), armL: 0.2 + 1.1 * grab + 0.4 * Math.max(0, v), armR: 0.2 + 1.1 * grab + 0.4 * Math.max(0, v), outL: 0.42 + 0.5 * grab, outR: 0.42 + 0.5 * grab, legL: 0.6 * lift * Math.sin(t * 40), legR: -0.6 * lift * Math.sin(t * 40) })} l={kidLook(-0.5 * v - 0.5 * lift, 0.1 * v, 1 - 0.7 * v, 0)} e={t < 3.42 ? "curious" : t < 3.6 ? "sad" : "shock"} blink={q > 0.08 && q < 0.16} ground={G + 0.01} /></Sq>
        <HP p={[0, hy + 0.15 * lift, 5.2]} n="1" fill={0.03} tier="red" w={0.86 * (1 + 0.16 * v)} /></Square> }; }
    case 4: { // THROWN: wind-up, launch, and the camera chases him over the top
      const back = Math.sin(u01(q, 0, 0.17) * Math.PI * 0.5) * (1 - u01(q, 0.13, 0.19)), go = u01(q, 0.13, 0.23), f = u01(q, 0.17, 0.57), p = arc(f, 1.5), fast = Math.abs(1 - 2 * f);
      return { mood: "day", id: "h4", cam: cam([0.3, 0.9, 10.8], [-1.0, 1.95, 3.4], 40, [0.4, 1.2, 9.6], [0.0, 1.75, 3.2], 38, ss(0, 1, u), [0.1 * p[0] * u, 0.2 * Math.sin(f * Math.PI) + 0.05 * ring(q - 0.18, 40, 9), 0]), node: <Square><Crowd t={t} e={["joy"]} o={UP} amt={0.42} look={lerp(-0.4, 0.2, f)} /><Heave t={t} back={back} lag={-back} go={go} kid={f <= 0} />
        {f > 0 ? <Fly at={p} sq={1 + 0.32 * fast * fast} r={[0.2, 0.4, -1.4 - 5.9 * Math.pow(f, 0.8)]} l={kidLook(0.5 * fast, 0.2, 1 + 0.5 * fast, 0.4)} e="shock" o={{ ...FLAIL, armL: 2.4 + 0.5 * Math.sin(t * 33), armR: 2.2 - 0.6 * Math.sin(t * 33), legL: 0.9 * Math.sin(t * 30), legR: -0.9 * Math.sin(t * 30 + 0.5) }} /> : null}</Square> }; }
    case 5: { // DOWN THE WELL: he bounces off the wall, falls at you, and splats on the lens
      const g = u01(q, 0, 0.8), f = Math.pow(g, 1.9), hit = q - 0.8, v = ring(hit, 30, 11), s = Math.sin(t * 26), s2 = Math.sin(t * 26 - 1), side = 0.95 * Math.sin(g * Math.PI * 2.1) * (1 - f);
      return { mood: "day", id: "h5", cam: cam([0, -5.2, 0.4], [0, 1, 0], 60, [0, -5.2, 0.3], [0, 1, 0], 68, f, shake(t, 0.03 * f + 0.09 * Math.max(0, v))), node: (<><Shaft t={t} e="joy" /><pointLight position={[0.5, -4.4, 1.2]} color="#fff4e4" intensity={7} distance={6} />
        <Fly at={[0.02 + side, lerp(2.7, -3.75, f) + 0.12 * v, lerp(0, -0.72, f)]} sq={1 - 0.3 * v} r={[1.45, 0.3 * side, lerp(-6.6, 0.06, ss(0, 0.95, g)) + 0.1 * v]} l={kidLook(0.75 * f * (hit > 0 ? 0.4 : 1) + 0.4 * v, 0.12 * s2, 1 + 0.5 * f - 0.7 * v, 0.15 * s2)} e="shock" o={{ armL: 2.2 + 0.8 * s, armR: 2.2 - 0.8 * s, outL: 0.9 + 0.25 * s2, outR: 0.9 - 0.25 * s2, legL: 0.85 * s2, legR: -0.85 * s2, headPitch: -0.1 }} />
        {Array.from({ length: 20 }, (_, i) => { const h = i * 2.4; return <Bx key={i} s={[0.03, 1.0 + 1.6 * g, 0.03]} p={[Math.sin(h) * 1.75, -4 + ((i * 1.7 + 4 * q + 16 * q * q) % 8), Math.cos(h) * 1.75]} c="#ffffff" e={0.6} op={0.5} />; })}</>) }; }
    case 6: { // 11 TIMES
      const i = fridayAt(tb), F = FRIDAYS[i], last = i === 10, q2 = q - i * BEAT;
      if (!last) {
        const f = lerp(0.06, 0.92, q2 / BEAT), z = i % 2 ? 0.35 : -0.35, fast = Math.abs(1 - 2 * f);
        return { mood: F.m, id: `h6${F.m}`, cam: c([0.2 + z, 1.6 + 0.1 * Math.sin(f * 3), 11.0 - 0.8 * f], [-0.55, 3.0, 3.3], 40), node: <Square><Crowd t={t} e={["joy", "happy"]} o={UP} amt={0.42} /><Heave t={t} go={1} kid={false} />{F.m === "storm" ? <K.Drops p={[0, 0.5 - 1.5 * q2, 6]} n={60} r={1.6} h={4.5} k={0.025} /> : null}
          <Fly at={arc(f, 1.6)} sq={1 + 0.25 * fast} r={[0.2, 0.4, -1.2 - i * 0.9 - 3.2 * f]} l={F.l === KID ? kidLook(0.4 * fast, 0.2, 1.3, 0.3) : F.l} e={F.e} o={{ ...FLAIL, legL: 0.8 * Math.sin(t * 34), legR: -0.8 * Math.sin(t * 34) }} /></Square>, over: <Counter n={i + 1} u={tb - a - i * BEAT} /> };
      }
      // the 11th: time slows down. He settles in, crosses a leg, yawns, and shuts his eyes
      const T = b - a - 10 * BEAT, w = q2 / T, f = lerp(0.24, 0.62, 1 - Math.pow(1 - w, 1.4)), p = arc(f, 1.6), set = spring(q2 - 0.1, 9, 6), foot = Math.sin(t * 7), breathe = Math.sin(t * 3.2), yawn = q2 > 0.5 && q2 < 0.78;
      return { mood: F.m, id: `h6${F.m}`, cam: cam([p[0] + 0.9, 2.3, 9.8], [p[0] + 0.22, p[1] + 0.42, 3.6], 34, [p[0] + 0.55, 2.9, 7.9], [p[0] + 0.25, p[1] + 0.34, 3.6], 31, ss(0, 1, w)), node: <Square><Crowd t={a + 10 * BEAT + q2 * 0.45} e={["happy", "joy"]} o={UP} amt={0.3} /><Heave t={t} go={1} kid={false} />
        <Fly at={p} sq={1 + 0.015 * breathe} r={[-0.1 + 0.05 * breathe, 0.25, lerp(-2.6, -1.35, set) - 0.05 * foot * 0.5]} l={kidLook(0.06 * breathe, 0.05 * foot, 1 + 0.05 * breathe, 0.08 * foot)} e={yawn ? "curious" : q2 > 0.86 ? "happy" : "sly"} blink={q2 > 0.92 || (q2 > 0.44 && q2 < 0.52)} o={{ armL: lerp(1.2, 2.8, set), armR: yawn ? 2.3 : lerp(1.2, 2.8, set), outL: lerp(0.8, -0.25, set), outR: lerp(0.8, -0.25, set), legL: 0.3 + 0.16 * foot, legR: -0.12, headYaw: 0.1, headPitch: yawn ? -0.22 : 0.05 * breathe }} /></Square>, over: <Counter n={11} u={tb - a - 10 * BEAT} /> };
    }
    case 7: { // IT KEEPS: everyone leans in to listen. The well swells up like it is about to sneeze
      const r = u01(q, 0.16, 0.54), sw = r * r, rec = spring(t - 7.96, 14, 6), tr = Math.sin(t * 95) * 0.03 * r;
      return { mood: "day", id: "h7", cam: cam([0.7, 2.1, 12.2], [0, 1.0, 3], 41, [0.5, 1.95, 11.5], [0, 1.02, 3], 41, u * u, shake(t, 0.03 * r)), node: <Square well={false}>
        <group position={[0, 0, 3]} scale={[1 + 0.14 * sw + tr, 1 - 0.1 * ss(0, 0.16, q) * (1 - r) + 0.24 * sw - tr, 1 + 0.14 * sw + tr]}><group position={[0, 0, -3]}><K.Well /></group></group>
        {([[MAYOR, -1.5, 3.5, 1.35], [FOLK[1], -0.95, 1.35, 0.5], [FOLK[3], 0.05, 1.2, 0], [FOLK[2], 1.0, 1.4, -0.55], [MOM, 1.42, 3.4, -1.4]] as [Look, number, number, number][]).map(([l, x, z, y], i) => { const lean = 0.34 * ss(-0.05 + i * 0.03, 0.16 + i * 0.03, q) - 0.62 * rec, dx = x * 0.05 * rec, dz = (z - 3) * 0.12 * rec, up = 0.22 * Math.max(0, Math.sin(u01(t, 7.96, 8.2) * Math.PI)); return <A key={i} p={at(x + dx, G + up, z + dz, y, { pitch: lean, legL: lean, legR: lean, headPitch: 0.22 - 0.4 * rec, headYaw: 0.14 * Math.sin(t * 6 + i * 2), armL: 0.4 + 1.5 * rec, armR: 0.4 + 1.5 * rec, outL: 0.1 + 0.6 * rec, outR: 0.1 + 0.6 * rec })} l={l} e={rec > 0.3 ? "shock" : "curious"} blink={rec <= 0 && q > 0.06 + i * 0.01 && q < 0.12} ground={G + 0.01} />; })}
        {[0, 1, 2, 3, 4, 5].map((i) => { const h = (t * 2.6 + i * 0.31) % 1; return <Ball key={i} r={(0.09 + 0.05 * (i % 3)) * (0.6 + r) * Math.sin(Math.min(1, h * 1.4) * Math.PI * 0.5)} p={[Math.sin(i * 2.4) * 0.5, 0.75 + (0.35 + 0.6 * r) * h, 3 + Math.cos(i * 2.4) * 0.5]} c="#c8f0ff" op={0.85} e={0.15} />; })}</Square> }; }
    default: { // THROWING ME BACK: the well sneezes him into the lens
      const f = 1 - Math.pow(1 - u01(q, 0.05, 0.36), 2.4), hit = q - 0.3, v = ring(hit, 21, 6), g = spring(q - 0.03, 12, 5) * (1 - 0.35 * ss(0.4, 1, q)), s = Math.sin(t * 20), calm = ss(0.35, 0.8, q), wk = 1 + 0.4 * ring(q, 24, 6), spd = 1 - u01(q, 0.05, 0.3);
      const L: V3 = [0.25, 4.3, 9.4], T: V3 = [0, 2.6, 3], end: V3 = [0.2, 3.62, 7.35], p = mix3([0, 0.4, 3], end, f), hat: V3 = [-1.7 - 1.0 * q, 2 + 6.5 * q - 5 * q * q, 3.6];
      return { mood: "day", id: "h8", cam: cam(L, T, 54, [0.25, 4.3, 9.2], [0, 2.75, 3], 50, spring(q, 8, 6), shake(t, 0.09 * (1 - u01(q, 0, 0.3)) + 0.07 * Math.max(0, v))), node: <Square well={false}><group position={[0, 0, 3]} scale={[1 / Math.sqrt(wk), wk, 1 / Math.sqrt(wk)]}><group position={[0, 0, -3]}><K.Well /></group></group>
        <Crowd t={t} e={["shock"]} o={UP} fling={ss(0.03, 0.8, q)} amt={0.02} />
        <Sq x={-1.9} z={3.6} k={1 - 0.2 * ring(q - 0.05, 18, 6)}><A p={at(-1.9 - 0.8 * ss(0, 0.6, q), G + 0.5 * Math.sin(u01(q, 0.03, 0.5) * Math.PI), 3.6, 1.0, { ...UP, pitch: -0.7 * ss(0, 0.4, q), legL: 0.7 * Math.sin(t * 24) * (1 - calm), legR: -0.7 * Math.sin(t * 24) * (1 - calm) })} l={MAYOR_BALD} e="shock" /></Sq>
        <group position={hat} rotation={[q * 6, 0, q * 9]}><Cyl r={0.3} h={0.04} p={[0, 0, 0]} c="#3a1160" /><Cyl r={0.19} h={0.36} p={[0, 0.19, 0]} c="#3a1160" /><Cyl r={0.195} h={0.08} p={[0, 0.07, 0]} c="#ffc81a" /></group>
        <group position={[0, 0.6, 3]} scale={[1 / Math.sqrt(Math.max(1, g)), Math.max(0.02, g), 1 / Math.sqrt(Math.max(1, g))]}><Cyl r={0.62} r2={0.8} h={3} p={[0, 1.5, 0]} c="#7ad8ff" e={0.2} op={0.85} /></group>
        <group position={[0, 0.6 + 3 * g, 3]} rotation={[0, q * 1.5, 0]} scale={(0.5 + 1.2 * Math.max(0, g)) * (1 + 0.04 * Math.sin(t * 9))}><K.Puff p={[0, 0, 0]} s={1} c="#e8f8ff" n={14} op={1} /></group>
        {Array.from({ length: 60 }, (_, i) => { const h = i * 2.399, sp = 1.4 + (i % 5) * 0.8, vy = 5.5 + (i % 7), dv = Math.max(-1, Math.min(1, (vy - 12 * q) / 6)); return <Ball key={i} r={0.05 + (i % 3) * 0.03} s={[1 - 0.2 * Math.abs(dv), 1 + 0.9 * Math.abs(dv), 1 - 0.2 * Math.abs(dv)]} p={[Math.sin(h) * sp * q * 2, 1.2 + vy * q - 6 * q * q, 3 + Math.cos(h) * sp * q * 2 + 2 * q]} c="#6ad0ff" e={0.25} />; })}
        <Fly at={[p[0] + 0.03 * s * calm, p[1] - 0.12 * v - 0.05 * calm + 0.025 * Math.sin(t * 6) * calm, p[2] + 0.3 * v]} sq={1 + 0.35 * spd * u01(q, 0.03, 0.08) - 0.24 * v} r={[lerp(-0.9, -0.2, f) + 0.12 * v, 0.05 + 0.06 * Math.sin(t * 5) * calm, lerp(-6.9, 0.1, f) + 0.22 * v]} l={kidLook(-0.5 * spd + 0.6 * v, 0.25 * v + 0.05 * s * calm, 1 - 0.35 * spd + 0.6 * v, 0.3 * v)} e={f < 0.97 ? "shock" : "curious"} blink={(t > 8.76 && t <= 8.84) || (t > 8.95 && t <= 9.02)} o={{ armL: 1.6 + 0.5 * s * (1 - 0.6 * calm) + 0.8 * v, armR: 1.6 - 0.5 * s * (1 - 0.6 * calm) + 0.8 * v, outL: 0.95 + 0.4 * v, outR: 0.95 + 0.4 * v, legL: 0.5 * s + 0.4 * v, legR: -0.5 * s + 0.4 * v, headPitch: 0.1 - 0.35 * v + 0.02 * Math.sin(t * 6) * calm, headYaw: 0.07 * Math.sin(t * 7) * calm }} /></Square> }; }
  }
};
/** the big FRIDAY counter */
export const Counter: React.FC<{ n: number; u: number }> = ({ n, u }) => {
  const s = 1 + 0.35 * Math.max(0, 1 - u / 0.1), big = n === 11;
  const st: React.CSSProperties = { fontFamily: "Poppins", fontWeight: 800, color: big ? "#ffd23a" : "#ffffff", WebkitTextStroke: "14px #140c1c", paintOrder: "stroke fill", lineHeight: 0.95 };
  return <div style={{ position: "absolute", top: 190, left: 0, right: 0, textAlign: "center", transform: `scale(${s * (big ? 1.12 : 1)}) rotate(${n % 2 ? -3 : 3}deg)` }}><div style={{ ...st, fontSize: 92 }}>FRIDAY</div><div style={{ ...st, fontSize: 250 }}>#{n}</div></div>;
};
const W: [number, string][] = [[0, "IN THIS TOWN"], [1.0, "EVERY FRIDAY"], [2.22, "THE KID WITH"], [2.62, "THE LOWEST"], [3.06, "HEALTH BAR"], [3.64, "GETS THROWN"], [4.12, "DOWN THE WELL"], [5.36, "I'VE BEEN"], [5.98, "THROWN IN"], [6.44, "11 TIMES"], [7.72, "IT KEEPS"], [7.96, "THROWING ME"], [8.52, "BACK"]];
const STOP: Record<number, number> = { 1: 2.1, 6: 5.2, 9: 7.55 };
const CH = W.map(([a, w], i) => ({ a: Math.max(0, a - (i === 7 || i === 10 ? 0 : 2 / 30)) - (i ? 0 : 0.2), b: STOP[i] ?? Math.max(0, (W[i + 1]?.[0] ?? HOOK_END + 1) - 2 / 30), words: [w] }));

/** sub = sub-frames per frame, averaged into motion blur (a quarter-open shutter: more smears the faces and numbers) */
export const HookFilm: React.FC<{ sub?: number }> = ({ sub = 1 }) => {
  const f = useCurrentFrame(), base = Math.floor(f / sub) / 30 + 1e-6, t = base + (f % sub) / (sub * 120);
  const s = shotAt(Math.min(t, HOOK_END - 0.001), Math.min(base, HOOK_END - 0.001));
  K.cur.cam = s.cam; K.cur.dy = 0;
  return (<AbsoluteFill style={{ background: "#000" }}><View mood={moodOf(s.mood, s.id, s.cam)} cam={s.cam} t={1.3 + base} blur={0}>{s.node}</View>{s.over}<PopCaptions chunks={CH as never} t={base} until={HOOK_END + 1} /></AbsoluteFill>);
};
