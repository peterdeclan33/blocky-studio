// Shared by parts 3 and 4: the player (cuts, captions, sub-frames), landings, the fishing rod, the yoink.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View } from "../engine/core/View";
import type { MoodPreset } from "../engine/core/moods";
import type { Look } from "../blocky/Blocky";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { clamp, lerp, ss } from "../blocky/motion";
import { PopCaptions } from "../library/PopCaptions";
import { moodOf } from "./moods";
import * as K from "./kit";
import { A, at, FLAIL, Fly, G } from "./Board";
import { mix3, ring, Sq, u01 } from "./Hook";
import type { Out } from "./Hook";
import { CAPS } from "./caps.gen";

const { Bx, Ball, Cyl, Tube } = K;
/** a part of the film: f0 = its first film frame, cut = cut times in film seconds, shot(n, t, a, b) */
export const makePart = (f0: number, cut: number[], shot: (n: number, t: number, a: number, b: number) => Out): React.FC<{ sub?: number }> => {
  const chunks = CAPS.filter((x) => x[1] > cut[0] && x[0] < cut[cut.length - 1]).map(([a, b, w]) => ({ a, b, words: [w] })), moods = new Map<number, MoodPreset>();
  return ({ sub = 1 }) => {
    const f = useCurrentFrame(), tb = (f0 + Math.floor(f / sub)) / 30 + 1e-6, t = tb + (f % sub) / (sub * 120);
    let n = 0; while (n < cut.length - 2 && tb >= cut[n + 1]) n++;
    const s = shot(n, t, cut[n], cut[n + 1]);
    // the light is hung for the first frame of the shot, so it never moves with the camera
    if (!moods.has(n)) { const s0 = shot(n, cut[n] + 1e-4, cut[n], cut[n + 1]); moods.set(n, moodOf(s0.mood, `${f0}_${n}`, s0.cam)); }
    const s1 = shot(n, t, cut[n], cut[n + 1]);
    K.cur.cam = s1.cam; K.cur.dy = 0;
    return (<AbsoluteFill style={{ background: "#000" }}><View mood={moods.get(n) as MoodPreset} cam={s.cam} t={1.3 + tb} blur={0}>{s1.node}</View>{s1.over}<PopCaptions chunks={chunks as never} t={tb} until={999} /></AbsoluteFill>);
  };
};
/** out of the well, over in an arc, down on the plaza: [position, air 0..1, landing ring] */
export const flight = (t: number, t0: number, t1: number, end: V3, h = 3.4): { p: V3; u: number; v: number } => { const u = u01(t, t0, t1), p = mix3([0, 0.5, 3], end, u); return { p: [p[0], p[1] + h * 4 * u * (1 - u), p[2]], u, v: ring(t - t1, 22, 6) }; };
/** a character that is shot out, turns over and lands on its feet. look(v) may bend with the landing */
export const Lander: React.FC<{ t: number; t0: number; t1: number; end: V3; l: Look; e: [Emotion, Emotion]; o?: Partial<Pose>; blink?: boolean; turns?: number }> = ({ t, t0, t1, end, l, e, o = {}, blink, turns = 1 }) => {
  const { p, u, v } = flight(t, t0, t1, end);
  if (t < t0) return null;
  if (u < 1) return <Fly at={[p[0], p[1] + 0.45, p[2]]} r={[-0.3 * (1 - u), 0.4 * (1 - u), -turns * Math.PI * 2 * (1 - ss(0, 1, u))]} sq={1 + 0.3 * Math.abs(1 - 2 * u) ** 2} l={l} e={e[0]} o={{ ...FLAIL, armL: 2.2 + 0.6 * Math.sin(t * 24), armR: 2.2 - 0.6 * Math.sin(t * 24), legL: 0.5 * Math.sin(t * 20), legR: -0.5 * Math.sin(t * 20) }} />;
  return <Sq x={end[0]} z={end[2]} k={1 - 0.3 * v}><A p={at(end[0], G, end[2], 0, { ...o, armL: (o.armL ?? 0.2) + 1.1 * Math.max(0, v), armR: (o.armR ?? 0.2) + 1.1 * Math.max(0, v), outL: (o.outL ?? 0.2) + 0.5 * Math.max(0, v), outR: (o.outR ?? 0.2) + 0.5 * Math.max(0, v), headPitch: (o.headPitch ?? 0) + 0.15 * v })} l={l} e={e[1]} blink={blink || (t < t1 + 0.09)} ground={G + 0.01} /></Sq>;
};
/** water or dust thrown from a point: n bits, q seconds after the burst */
export const Burst: React.FC<{ p: V3; q: number; n?: number; c?: string; v?: number; k?: number; up?: number; box?: boolean; g?: number }> = ({ p, q, n = 24, c = "#6ad0ff", v = 1.6, k = 0.06, up = 4, box, g = 6 }) => (q <= 0 || q > 1.4 ? null : <>{Array.from({ length: n }, (_, i) => { const h = i * 2.399, s = v * (0.5 + (i % 5) * 0.2), y = p[1] + (up * (0.5 + (i % 4) * 0.2)) * q - g * q * q; if (y < 0.02) return null; const q3: V3 = [p[0] + Math.sin(h) * s * q, y, p[2] + Math.cos(h) * s * q]; return box ? <Bx key={i} s={[k * 2, k * 1.2, k * 0.4]} p={q3} r={[q * 9 + i, i, q * 7]} c={c} /> : <Ball key={i} r={k * (0.7 + (i % 3) * 0.3)} p={q3} c={c} e={0.2} />; })}</>);
/** puffs rolling outward on the ground */
export const Dust: React.FC<{ p: V3; q: number; c?: string; s?: number }> = ({ p, q, c = "#e8d8bc", s = 1 }) => (q <= 0 || q > 0.6 ? null : <>{Array.from({ length: 10 }, (_, i) => { const h = q / 0.6; return <Ball key={i} r={(0.08 + 0.12 * h) * s} p={[p[0] + Math.sin(i * 0.63) * (0.35 + 0.8 * h) * s, p[1] + (0.05 + 0.18 * h) * s, p[2] + Math.cos(i * 0.63) * (0.3 + 0.6 * h) * s]} c={c} op={0.8 * (1 - h)} />; })}</>);
/** water shooting from the well: k = height */
export const Spout: React.FC<{ k: number; t: number; h?: number }> = ({ k, t, h = 2.4 }) => (k <= 0.01 ? null : <><group position={[0, 0.6, 3]} scale={[1, k, 1]}><Cyl r={0.55} r2={0.75} h={h} p={[0, h / 2, 0]} c="#7ad8ff" e={0.2} op={0.85} /></group><group position={[0, 0.6 + h * k, 3]} scale={(0.4 + 0.7 * k) * (1 + 0.05 * Math.sin(t * 22))}><K.Puff p={[0, 0, 0]} c="#e8f8ff" n={11} op={1} /></group></>);
/** the rod out of the well (g = how far it has grown) with its line to the hook at `to` */
export const Rod: React.FC<{ g: number; to: V3; h?: number; bend?: number }> = ({ g, to, h = 5.6, bend = 0 }) => { if (g <= 0.02) return null; const tip: V3 = [to[0] * 0.9, (h - 0.15 - bend) * g, 3 + (to[2] - 3) * 0.9]; return (<><Tube r={0.09} c="#c8452a" pts={[[-0.4, 0.2, 2.7], [-0.5, h * 0.6 * g, 2.7], [tip[0] - 0.45 * g, (h - bend * 0.5) * g, tip[2]], tip]} /><Tube r={0.018} c="#ffffff" pts={[tip, mix3(tip, to, 0.5), to]} /></>); };
/** YOINK: straight up, over, and down the well. returns where, how stretched and how big */
export const yoink = (q: number, from: V3, top = 4.6): { p: V3; k: number; s: number; r: number } => {
  if (q <= 0) return { p: from, k: 1 - 0.18 * ss(-0.12, 0, q), s: 1, r: 0 };
  const a = u01(q, 0, 0.13), b = u01(q, 0.17, 0.36), p = b > 0 ? mix3([from[0] * 0.3, top, lerp(from[2], 3, 0.7)], [0, -1.8, 3], b * b) : mix3(from, [from[0] * 0.3, top, lerp(from[2], 3, 0.7)], 1 - (1 - a) * (1 - a));
  return { p, k: 1 + 0.5 * Math.sin(clamp(q / 0.13) * Math.PI) + 0.45 * b, s: 1 - 0.35 * b, r: 0.5 * a + 2.6 * b };
};
export const Moved: React.FC<{ y: ReturnType<typeof yoink>; children: React.ReactNode }> = ({ y, children }) => (y.p[1] < -1.2 ? null : <group position={y.p} rotation={[0, 0, y.r]} scale={[y.s / Math.sqrt(y.k), y.s * y.k, y.s / Math.sqrt(y.k)]}>{children}</group>);
export const Speed: React.FC<{ q: number; x?: number; z?: number }> = ({ q, x = 0, z = 3.6 }) => (q < 0 || q > 0.4 ? null : <>{Array.from({ length: 14 }, (_, i) => <Bx key={i} s={[0.03, 0.9 + (i % 3) * 0.5, 0.03]} p={[x - 1.2 + ((i * 5) % 14) * 0.18, 1.4 + (i % 5) * 0.8 + 6 * q, z]} c="#ffffff" e={0.8} op={0.7 * (1 - q / 0.4)} />)}</>);
export const HatProp: React.FC<{ p: V3; r?: V3; k?: number }> = ({ p, r, k = 1 }) => (<group position={p} rotation={r} scale={k}><Cyl r={0.3} h={0.04} p={[0, 0, 0]} c="#3a1160" /><Cyl r={0.21} r2={0.18} h={0.42} p={[0, 0.22, 0]} c="#3a1160" /><Cyl r={0.2} h={0.09} p={[0, 0.07, 0]} c="#ffc81a" /></group>);
/** big words slammed on the picture, one per time */
export const Slam: React.FC<{ t: number; w: [number, string][]; top?: number; px?: number; c?: string }> = ({ t, w, top = 200, px = 190, c = "#ff3a3a" }) => (<div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center" }}>{w.map(([a, s], i) => { const q = t - a; return q < 0 ? <div key={i} style={{ height: px }} /> : <div key={i} style={{ fontFamily: "Poppins", fontWeight: 800, fontSize: px, lineHeight: 1, color: c, WebkitTextStroke: "16px #fff4e4", paintOrder: "stroke fill", transform: `scale(${1 + 0.7 * Math.max(0, 1 - q / 0.09) + 0.05 * ring(q - 0.09, 30, 9)}) rotate(${i % 2 ? 3 : -3}deg)` }}>{s}</div>; })}</div>);
