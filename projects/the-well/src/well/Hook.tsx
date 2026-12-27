// The first 9.26 s of The Well, animated and cut on the words of the voice-over (vo/timings.json, line 1).
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import type { Look } from "../blocky/Blocky";
import { handOf } from "../blocky/Blocky";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { clamp, lerp, ss } from "../blocky/motion";
import { alivePose, autoBlink, popCurve } from "../library/acting";
import { PopCaptions } from "../library/PopCaptions";
import { moodOf } from "./moods";
import * as K from "./kit";
import { A, at, c, FLAIL, Fly, G, Square, UP } from "./Board";
import { CHIEF, FOLK, KID, KID0, KIDS, KID_HAIRCUT, KID_PJ, KID_WET, MAYOR, MAYOR_BALD, MOM, TEACHER } from "./cast";

const { Bx, Ball, Cyl, HP } = K;
export const HOOK_END = 9.26;
/** cut times: the words In / every / the kid / health / thrown / down / I've / It / throwing */
export const CUT = [0, 1.0, 2.22, 3.06, 3.84, 4.4, 5.36, 7.72, 8.26, HOOK_END];
const u01 = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const mix3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const shake = (t: number, amt: number): V3 => [amt * Math.sin(t * 71), amt * Math.sin(t * 93 + 1), 0];
const cam = (a: V3, la: V3, fa: number, b: V3, lb: V3, fb: number, u: number, sh: V3 = [0, 0, 0]): Cam => { const p = mix3(a, b, u), l = mix3(la, lb, u); return c([p[0] + sh[0], p[1] + sh[1], p[2]], [l[0] + sh[0], l[1] + sh[1], l[2]], lerp(fa, fb, u)); };

/** the crowd, jumping (amt = height) */
const SPOTS: [number, number][] = [[-2.5, 0.6], [-1.6, 0.1], [-0.75, 0.7], [0.75, 0.6], [1.6, 0.1], [2.5, 0.7], [0, -0.3]];
const Crowd: React.FC<{ t: number; e: Emotion[]; amt?: number; o?: Partial<Pose>; fling?: number; from?: number }> = ({ t, e, amt = 0.16, o = {}, fling = 0, from = 0 }) => (<>{SPOTS.slice(from).map(([x, z], i) => {
  const j = Math.abs(Math.sin(t * 8.5 + i * 1.9)) * amt, d = Math.hypot(x, z - 3) || 1;
  const p = alivePose(at(x + (fling * 1.1 * x) / d, G + j + Math.sin(Math.min(1, fling) * Math.PI) * 0.7, z + (fling * 0.9 * (z - 3)) / d, -x * 0.12, { ...o, pitch: (o.pitch ?? 0) - fling * 0.7 }), t, i + 3);
  return <A key={i} p={p} l={FOLK[(i + from) % 7]} e={e[i % e.length]} blink={autoBlink(t, i + 3)} />;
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
/** the mayor with the kid over his head: w = wind-back 0..1, go = thrown 0..1 */
const Heave: React.FC<{ t: number; w: number; go: number; l?: Look; e?: Emotion }> = ({ t, w, go, l = KID, e = "shock" }) => {
  const m = at(-1.75, G + 0.05 * Math.abs(Math.sin(t * 9)) * (1 - go), 3.75, 1.0, { armL: 2.95 + 0.35 * w - 1.5 * go, armR: 2.95 + 0.35 * w - 1.5 * go, pitch: -0.16 * w + 0.32 * go, headYaw: -0.4, headPitch: -0.12 });
  const a = handOf(m, MAYOR, "L"), b = handOf(m, MAYOR, "R");
  const hold: V3 = [(a[0] + b[0]) / 2 - 0.12, (a[1] + b[1]) / 2 + 0.2, (a[2] + b[2]) / 2 + 0.1];
  const wig = Math.sin(t * 15);
  return (<><A p={m} l={MAYOR} e="joy" ground={G + 0.01} />
    {go <= 0 ? <Fly at={hold} r={[0.15 + 0.08 * wig, 0.35, -1.42 + 0.07 * wig]} l={l} e={e} o={{ armL: 1.2 + 0.7 * wig, armR: 1.2 - 0.7 * wig, outL: 0.8, outR: 0.8, legL: 0.7 * wig, legR: -0.7 * wig, headYaw: 0.1 }} /> : null}</>);
};
const arc = (u: number, h = 1.7): V3 => [lerp(-1.45, 0, u), lerp(2.35, 0.75, u) + h * 4 * u * (1 - u), lerp(3.9, 3.05, u)];

type Out = { mood: string; id: string; cam: Cam; node: React.ReactNode; over?: React.ReactNode };
const FRIDAYS: { l: Look; m: string; e: Emotion }[] = [
  { l: KID0, m: "day", e: "shock" }, { l: KID_WET, m: "storm", e: "sad" }, { l: KIDS, m: "golden", e: "shock" }, { l: KID_HAIRCUT, m: "noon", e: "curious" }, { l: KID_PJ, m: "night", e: "shock" }, { l: KIDS, m: "autumn", e: "sad" },
  { l: KID_HAIRCUT, m: "dusk", e: "sly" }, { l: KID_WET, m: "day", e: "sad" }, { l: KID, m: "storm", e: "curious" }, { l: KID, m: "golden", e: "happy" }, { l: KID, m: "day", e: "sly" }];
const BEAT = 0.13; // s a Friday; the 11th holds from "11"
const fridayAt = (t: number) => Math.min(10, Math.floor((t - CUT[6]) / BEAT));

const shotAt = (t: number): Out => {
  const n = CUT.findIndex((x, i) => t >= x && t < (CUT[i + 1] ?? 99)), a = CUT[n], b = CUT[n + 1], u = u01(t, a, b), q = t - a;
  switch (n) {
    case 0: { // IN THIS TOWN: from the bottom of the well, he dangles right over you
      const s = Math.sin(t * 13);
      return { mood: "day", id: "h0", cam: cam([0, -5.2, 0.4], [0.05, 1, 0], 60, [0, -4.5, 0.3], [0, 1, 0], 58, ss(0, 1, u)), node: (<><Shaft t={t} e="joy" /><pointLight position={[0.5, -4.2, 1.2]} color="#fff4e4" intensity={9} distance={7} />
        <Fly at={[0.05 + 0.07 * s, -2.45 - 0.25 * u + 0.08 * Math.sin(t * 9), -0.5]} r={[1.42 + 0.06 * s, 0, 0.1 + 0.1 * s]} l={KID} e="shock" o={{ armL: 1.5 + 0.9 * s, armR: 1.5 - 0.9 * s, outL: 1.0, outR: 1.0, legL: 0.6 * s, legR: -0.6 * s, headPitch: -0.12 }} /></>) }; }
    case 1: // EVERY FRIDAY: the whole town is having a great time
      return { mood: "day", id: "h1", cam: cam([-0.4, 1.0, 11.4], [-0.75, 1.72, 3], 37, [-0.7, 1.15, 9.4], [-0.95, 1.8, 3], 37, u), node: <Square><Crowd t={t} e={["joy", "happy"]} o={UP} /><Heave t={t} w={0.3 + 0.3 * Math.sin(t * 6)} go={0} /></Square> };
    case 2: { // THE KID WITH THE LOWEST: past everybody's bar, down to him
      const x = lerp(-2.7, 2.5, ss(0, 0.92, u));
      const row: [Look, string, number, K.Tier][] = [[CHIEF, "2,000", 0.8, "gold"], [TEACHER, "500", 0.5, "green"], [FOLK[4], "320", 0.42, "green"], [FOLK[2], "40", 0.22, "red"], [KID, "1", 0.03, "red"]];
      return { mood: "day", id: "h2", cam: c([x + 0.25, 1.5, 9.6], [x, 1.52, 4.6], 38), node: <Square well={false}><Crowd t={t} e={["happy"]} amt={0.03} />{row.map(([l, s, f, k], i) => <A key={i} p={alivePose(at(-2.7 + i * 1.32, G, 4.6, 0, { headYaw: i < 4 ? 0.45 : 0, armL: 0.1, armR: 0.1 }), t, i)} l={l} e={i < 4 ? "sly" : "sad"} ground={G + 0.01} bar={[s, f, k]} bw={i < 4 ? 1.05 : 0.95} />)}</Square> }; }
    case 3: { // HEALTH BAR: 1. He looks up at it; the mayor rises behind him
      const k = popCurve(q / 0.3), rise = popCurve(u01(t, 3.3, 3.62));
      return { mood: "day", id: "h3", cam: cam([0.15, 1.3, 9.0], [0, 1.18, 4.9], 38, [0.05, 1.35, 8.1], [0, 1.18, 4.9], 38, ss(0, 1, u), shake(t, 0.03 * (1 - u01(q, 0, 0.25)))), node: <Square well={false}><Crowd t={t} e={["curious", "happy"]} amt={0.03} />
        <A p={at(0, G - 1.6 + 1.6 * rise, 4.05, 0, { armL: 1.9 + 0.5 * rise, armR: 1.9 + 0.5 * rise, outL: 0.25, outR: 0.25 })} l={MAYOR} e="joy" s={1.12} />
        <A p={at(0, G, 5.0, 0, { headPitch: t < 3.45 ? -0.3 * k : 0.05, headYaw: 0.05, armL: 0.2, armR: 0.2 })} l={KID} e={t < 3.45 ? "curious" : "shock"} ground={G + 0.01} />
        <HP p={[0, 2.0, 5.2]} n="1" fill={0.03} tier="red" w={0.5 + 0.5 * k} /></Square> }; }
    case 4: { // THROWN
      const go = u01(q, 0.08, 0.2), f = u01(q, 0.1, 0.56);
      return { mood: "day", id: "h4", cam: cam([1.1, 0.9, 10.6], [-0.7, 2.0, 3.4], 40, [0.5, 1.2, 10.0], [-0.1, 2.0, 3.2], 40, ss(0, 1, u), shake(t, 0.03 * u01(q, 0.1, 0.12) * (1 - u01(q, 0.15, 0.4)))), node: <Square><Crowd t={t} e={["joy"]} o={UP} amt={0.3} /><Heave t={t} w={1 - go} go={go} />
        {f > 0 ? <Fly at={arc(f)} r={[0.2, 0.4, -1.4 - 7.4 * f]} l={KID} e="shock" o={{ ...FLAIL, legL: Math.sin(t * 30), legR: -Math.sin(t * 30) }} /> : null}</Square> }; }
    case 5: { // DOWN THE WELL: he falls at you until his face fills the frame
      const f = Math.pow(u01(q, 0, 0.86), 1.7), s = Math.sin(t * 24);
      return { mood: "day", id: "h5", cam: cam([0, -5.2, 0.4], [0, 1, 0], 60, [0, -5.2, 0.3], [0, 1, 0], 66, u, shake(t, 0.04 * f)), node: (<><Shaft t={t} e="joy" />
        <pointLight position={[0.5, -4.4, 1.2]} color="#fff4e4" intensity={7} distance={6} /><Fly at={[0.02, lerp(2.7, -3.55, f), lerp(0, -0.68, f)]} r={[1.45, 0, lerp(-2.6, 0.06, ss(0, 0.85, f))]} l={KID} e="shock" o={{ armL: 2.0 + 0.8 * s, armR: 2.0 - 0.8 * s, outL: 0.9, outR: 0.9, legL: 0.7 * s, legR: -0.7 * s }} />
        {Array.from({ length: 16 }, (_, i) => { const g = i * 2.4; return <Bx key={i} s={[0.03, 1.4, 0.03]} p={[Math.sin(g) * 1.75, -4 + ((i * 1.7 + t * 14) % 8), Math.cos(g) * 1.75]} c="#ffffff" e={0.6} op={0.5} />; })}</>) }; }
    case 6: { // 11 TIMES: eleven Fridays in two seconds; the last one he is used to it
      const i = fridayAt(t), F = FRIDAYS[i], last = i === 10, q2 = q - i * BEAT;
      const f = last ? lerp(0.2, 0.66, u01(q2, 0, b - a - 10 * BEAT)) : lerp(0.12, 0.85, q2 / BEAT), p = arc(f, 1.6), z = i % 2 ? 0.35 : -0.35;
      return { mood: F.m, id: `h6${F.m}`, cam: last ? cam([p[0] + 0.9, 2.3, 9.6], [p[0] + 0.22, p[1] + 0.42, 3.6], 34, [p[0] + 0.6, 2.8, 8.2], [p[0] + 0.25, p[1] + 0.36, 3.6], 32, ss(0, 1, q2 / 1.06)) : c([0.2 + z, 1.6, 11.0], [-0.55, 3.0, 3.3], 40),
        node: <Square><Crowd t={t} e={last ? ["happy"] : ["joy", "happy"]} o={UP} amt={last ? 0.08 : 0.25} /><Heave t={t} w={0} go={1} />{F.m === "storm" ? <K.Drops p={[0, 0.5, 6]} n={60} r={1.6} h={4.5} k={0.025} /> : null}
          <Fly at={p} r={last ? [-0.1, 0.25, -1.25 - 0.25 * f] : [0.2, 0.4, -1.2 - i * 0.9 - 2.2 * f]} l={F.l} e={F.e} o={last ? { armL: 2.75, armR: 2.75, outL: -0.25, outR: -0.25, legL: 0.25, legR: -0.1, headYaw: 0.1 } : FLAIL} /></Square>,
        over: <Counter n={i + 1} u={q2} /> }; }
    case 7: { // IT KEEPS: everyone listens at the edge. The well rumbles.
      const r = u01(q, 0.12, 0.54), sh = shake(t, 0.028 * r);
      return { mood: "day", id: "h7", cam: cam([0.7, 2.1, 12.2], [0, 1.0, 3], 41, [0.5, 1.95, 11.0], [0, 1.02, 3], 41, u, sh), node: <Square>{([[MAYOR, -1.5, 3.5, 1.35], [FOLK[1], -0.95, 1.35, 0.5], [FOLK[3], 0.05, 1.2, 0], [FOLK[2], 1.0, 1.4, -0.55], [MOM, 1.42, 3.4, -1.4]] as [Look, number, number, number][]).map(([l, x, z, y], i) => <A key={i} p={at(x, G, z, y, { pitch: 0.26, legL: 0.26, legR: 0.26, headPitch: 0.2, armL: 0.4, armR: 0.4 })} l={l} e={r > 0.3 ? "shock" : "curious"} ground={G + 0.01} />)}
        <K.Puff p={[0, 0.35 + 0.35 * r, 3]} s={0.4 + 0.35 * r} c="#bfefff" n={9} op={0.9} seed={Math.floor(t * 12)} /></Square> }; }
    default: { // THROWING ME BACK: into the lens
      const f = 1 - Math.pow(1 - u01(q, 0.02, 0.36), 2.2), hang = u01(q, 0.36, 1), g = u01(q, 0, 0.16), s = Math.sin(t * 22);
      const L: V3 = [0.25, 4.3, 9.4], T: V3 = [0, 2.6, 3], end: V3 = [0.2, 3.62, 7.35], p = mix3([0, 0.4, 3], end, f);
      const hat: V3 = [-1.7 - 0.9 * q, 2 + 5 * q - 4 * q * q, 3.6];
      return { mood: "day", id: "h8", cam: cam(L, T, 52, [0.25, 4.3, 9.25], [0, 2.75, 3], 50, u, shake(t, 0.07 * (1 - u01(q, 0, 0.55)))), node: <Square><Crowd t={t} e={["shock"]} o={UP} fling={ss(0.03, 0.75, q)} amt={0.02} />
        <A p={at(-1.9 - 0.8 * ss(0, 0.6, q), G, 3.6, 1.0, { ...UP, pitch: -0.5 * ss(0, 0.4, q) })} l={MAYOR_BALD} e="shock" />
        <group position={hat} rotation={[q * 5, 0, q * 7]}><Cyl r={0.3} h={0.04} p={[0, 0, 0]} c="#3a1160" /><Cyl r={0.19} h={0.36} p={[0, 0.19, 0]} c="#3a1160" /><Cyl r={0.195} h={0.08} p={[0, 0.07, 0]} c="#ffc81a" /></group>
        <group position={[0, 0.6, 3]} scale={[1, g, 1]}><Cyl r={0.62} r2={0.8} h={3} p={[0, 1.5, 0]} c="#7ad8ff" e={0.2} op={0.85} /></group><K.Puff p={[0, 0.6 + 3 * g, 3]} s={0.6 + 1.1 * g + 0.2 * s * 0.2} c="#e8f8ff" n={14} op={0.92} />
        {Array.from({ length: 46 }, (_, i) => { const h = i * 2.399, sp = 1.4 + (i % 5) * 0.7, vy = 5 + (i % 7); return <Ball key={i} r={0.05 + (i % 3) * 0.03} s={[1, 1.4, 1]} p={[Math.sin(h) * sp * q * 2, 1.2 + vy * q - 5 * q * q, 3 + Math.cos(h) * sp * q * 2 + 2 * q]} c="#6ad0ff" e={0.25} />; })}
        <Fly at={[p[0] + 0.02 * s * hang, p[1] - 0.05 * hang, p[2]]} r={[lerp(-0.9, -0.2, f), 0.05, lerp(-6.6, 0.1 + 0.05 * s * (1 - hang), f)]} l={KID} e={f < 0.9 ? "shock" : t > 8.8 ? "sly" : "curious"} o={{ armL: 1.6 + 0.35 * s, armR: 1.6 - 0.35 * s, outL: 0.95, outR: 0.95, legL: 0.4 * s, legR: -0.4 * s, headPitch: 0.1 }} /></Square> }; }
  }
};
/** the big FRIDAY counter */
const Counter: React.FC<{ n: number; u: number }> = ({ n, u }) => {
  const s = 1 + 0.35 * Math.max(0, 1 - u / 0.1), big = n === 11;
  const st: React.CSSProperties = { fontFamily: "Poppins", fontWeight: 800, color: big ? "#ffd23a" : "#ffffff", WebkitTextStroke: "14px #140c1c", paintOrder: "stroke fill", lineHeight: 0.95 };
  return <div style={{ position: "absolute", top: 190, left: 0, right: 0, textAlign: "center", transform: `scale(${s * (big ? 1.12 : 1)}) rotate(${n % 2 ? -3 : 3}deg)` }}><div style={{ ...st, fontSize: 92 }}>FRIDAY</div><div style={{ ...st, fontSize: 250 }}>#{n}</div></div>;
};
const W: [number, string][] = [[0, "IN THIS TOWN"], [1.0, "EVERY FRIDAY"], [2.22, "THE KID WITH"], [2.62, "THE LOWEST"], [3.06, "HEALTH BAR"], [3.64, "GETS THROWN"], [4.12, "DOWN THE WELL"], [5.36, "I'VE BEEN"], [5.98, "THROWN IN"], [6.44, "11 TIMES"], [7.72, "IT KEEPS"], [7.96, "THROWING ME"], [8.52, "BACK"]];
const STOP: Record<number, number> = { 1: 2.1, 6: 5.2, 9: 7.55 };
const CH = W.map(([a, w], i) => ({ a: Math.max(0, a - 2 / 30) - (i ? 0 : 0.2), b: STOP[i] ?? Math.max(0, (W[i + 1]?.[0] ?? HOOK_END + 1) - 2 / 30), words: [w] }));

export const HookFilm: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps + 1e-6;
  const s = shotAt(Math.min(t, HOOK_END - 0.001));
  K.cur.cam = s.cam; K.cur.dy = 0;
  return (<AbsoluteFill style={{ background: "#000" }}><View mood={moodOf(s.mood, s.id, s.cam)} cam={s.cam} t={1.3 + t} blur={0}>{s.node}</View>{s.over}<PopCaptions chunks={CH as never} t={t} until={HOOK_END + 1} /></AbsoluteFill>);
};
