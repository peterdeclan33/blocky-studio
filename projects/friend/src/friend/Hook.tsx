// 0 - 13.92 s: ten, the stamp, the suitcase, the handshake, the bus, the watch, the cake, the rule. Cut on the words.
import React from "react";
import type { Look } from "../blocky/Blocky";
import { handOf } from "../blocky/Blocky";
import type { Emotion, V3 } from "../blocky/motion";
import type { Cam } from "../engine/core/View";
import { lerp, ss } from "../blocky/motion";
import { alivePose, autoBlink } from "../library/acting";
import { World } from "../blocky/World";
import * as K from "../well/kit";
import { A, at, FLAIL, Fly, UP } from "../well/Board";
import { cam, jump, mix3, ring, shake, spring, Sq, u01 } from "../well/Hook";
import type { Out } from "../well/Hook";
import { Burst, Dust, makePart, Slam } from "../well/film";
import { BDAY, dragonLook, DRIVER, gusLook, kidLook, RETURN, robotLook, SISTER } from "./cast";
import { BusOutside } from "./bus";
import { Eyeball, Hand, Jelly } from "./monsters";

const { Bx, Ball, Cyl, Text } = K;
const Y = 0.05;
/** In / when you turn / your friend / retires / You see / they pack / suitcase / shake / and get / Some / One dragon / And there's / Nobody */
export const CUT = [0, 1.0, 2.06, 2.98, 3.8, 4.68, 5.5, 6.28, 7.0, 7.88, 9.48, 10.9, 12.2, 13.9];
export const HOOK_N = 417;

/** the square: the brick town with a round paved plaza */
export const Plaza: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<><World /><Cyl r={6.4} h={0.05} p={[0, 0.025, 3]} c="#c9bda6" seg={48} /><Cyl r={4.4} h={0.06} p={[0, 0.03, 3]} c="#b3a58c" seg={48} />{children}</>);
const CF = ["#ff4f7a", "#ffd23a", "#3ac8ff", "#6ae04a", "#ff8a1f", "#a566ff"];
export const Confetti: React.FC<{ q: number; p: V3; n?: number; v?: number; up?: number }> = ({ q, p, n = 70, v = 2.2, up = 6.5 }) => (q <= 0 || q > 2.2 ? null : <>{Array.from({ length: n }, (_, i) => { const h = i * 2.399, s = v * (0.3 + (i % 7) * 0.18), d = 1 - Math.exp(-2.6 * q); const y = p[1] + up * (0.4 + (i % 5) * 0.17) * d * 0.6 - 1.5 * q * q; return y < 0.06 ? null : <Bx key={i} s={[0.1, 0.06, 0.012]} p={[p[0] + Math.sin(h) * s * d, y, p[2] + Math.cos(h) * s * d]} r={[q * 8 + i, i, q * 6 + i]} c={CF[i % 6]} e={0.15} sh={false} />; })}</>);
/** the RETIRED stamp, as big as a car. p = middle of its rubber face */
export const BigStamp: React.FC<{ p: V3; r?: V3; w?: string; px?: number }> = ({ p, r, w = "RETIRED", px = 440 }) => (<group position={p} rotation={r}><Bx s={[2.7, 0.18, 1.7]} p={[0, 0.09, 0]} c="#d01020" round={0.05} /><Bx s={[2.9, 0.75, 1.9]} p={[0, 0.55, 0]} c="#a8622e" round={0.12} /><Text p={[0, 0.55, 0.96]} w={2.5} h={0.62} lines={[w]} fg="#ffffff" bg="#d01020" px={px} /><Cyl r={0.24} r2={0.4} h={1.0} p={[0, 1.35, 0]} c="#8a4a20" /><Ball r={0.55} p={[0, 2.1, 0]} c="#c87a3a" /></group>);
export const CakeTen: React.FC<{ p: V3; k?: number; t: number; out?: number }> = ({ p, k = 1, t, out = 0 }) => (<group position={p} scale={k}>
  <Cyl r={0.92} h={0.05} p={[0, 0.02, 0]} c="#ffffff" seg={40} /><Cyl r={0.8} h={0.42} p={[0, 0.25, 0]} c="#ff7ab8" seg={40} /><Cyl r={0.55} h={0.34} p={[0, 0.62, 0]} c="#fff4e0" seg={40} />
  {Array.from({ length: 16 }, (_, i) => <Ball key={i} r={0.09} p={[Math.sin(i * 0.393) * 0.8, 0.46, Math.cos(i * 0.393) * 0.8]} c="#ffffff" />)}{Array.from({ length: 9 }, (_, i) => <Ball key={i} r={0.08} p={[Math.sin(i * 0.7) * 0.5, 0.83, Math.cos(i * 0.7) * 0.5]} c="#ff2a4a" />)}
  {Array.from({ length: 10 }, (_, i) => { const a = -1.35 + i * 0.3, x = Math.sin(a) * 0.68, z = Math.cos(a) * 0.68; return <group key={i}><Cyl r={0.03} h={0.28} p={[x, 0.6, z]} c={CF[i % 6]} />{out < 1 ? <Ball r={0.06 * (1 - out)} s={[0.8, 1.7, 0.8]} p={[x, 0.82 + 0.01 * Math.sin(t * 30 + i), z - 0.12 * out]} c="#ffb020" e={2} /> : <Ball r={0.05} p={[x, 0.85, z]} c="#d8d8e0" op={0.5} />}</group>; })}
</group>);
/** a suitcase, w metres wide; open = 0..1; bulge puffs it */
export const Case: React.FC<{ p: V3; k?: number; open?: number; bulge?: number; r?: V3 }> = ({ p, k = 1, open = 0, bulge = 0, r }) => (<group position={p} scale={[k * (1 + bulge * 0.3), k * (1 + bulge * 0.5), k * (1 + bulge * 0.3)]} rotation={r}>
  <Bx s={[1, 0.3, 0.65]} p={[0, 0.15, 0]} c="#e8542a" round={0.07} /><Bx s={[1.02, 0.05, 0.67]} p={[0, 0.3, 0]} c="#ffd23a" round={0.02} />
  <group position={[0, 0.32, -0.32]} rotation={[-1.9 * open, 0, 0]}><Bx s={[1, 0.26, 0.65]} p={[0, 0.13, 0.32]} c="#e8542a" round={0.07} />{[-0.28, 0.28].map((x) => <Bx key={x} s={[0.12, 0.3, 0.68]} p={[x, 0.12, 0.32]} c="#a8321a" round={0.02} />)}</group>
  <Bx s={[0.3, 0.06, 0.08]} p={[0, 0.2, 0.36]} c="#5a2a1a" round={0.02} /></group>);
const JUNK: [string, V3, string][] = [["b", [0.5, 0.5, 0.5], "#ff4f7a"], ["o", [0.3, 0.3, 0.3], "#ffd23a"], ["b", [0.2, 0.9, 0.2], "#3ac8ff"], ["b", [0.7, 0.12, 0.5], "#6ae04a"], ["o", [0.22, 0.4, 0.22], "#ff8a1f"], ["b", [0.35, 0.5, 0.12], "#a566ff"], ["o", [0.35, 0.18, 0.35], "#ffffff"], ["b", [0.16, 1.1, 0.16], "#ff2a4a"], ["o", [0.26, 0.26, 0.26], "#3affc0"], ["b", [0.4, 0.4, 0.16], "#ffd23a"]];
const Junk: React.FC<{ i: number; p: V3; r: V3; k?: number }> = ({ i, p, r, k = 1 }) => { const [m, s, c] = JUNK[i % 10]; return <group position={p} rotation={r} scale={k}>{m === "b" ? <Bx s={s} p={[0, 0, 0]} c={c} round={0.06} /> : <Ball r={1} s={s} p={[0, 0, 0]} c={c} />}</group>; };
/** the tower clock. m = minutes to twelve; k = squash of the bong */
export const Clock: React.FC<{ p: V3; m: number; k?: number; s?: number }> = ({ p, m, k = 0, s = 1 }) => (<group position={p} rotation={[0, 0, 0.05 * k]} scale={[s * (1 + 0.12 * k), s * (1 - 0.12 * k), s]}>
  <Cyl r={1.75} h={0.4} p={[0, 0, -0.12]} rot={[Math.PI / 2, 0, 0]} c="#ffc81a" seg={48} /><Cyl r={1.55} h={0.1} p={[0, 0, 0.1]} rot={[Math.PI / 2, 0, 0]} c="#fff8e4" e={0.35} seg={48} />
  {Array.from({ length: 12 }, (_, i) => <group key={i} rotation={[0, 0, -i * Math.PI / 6]}><Bx s={[i % 3 ? 0.07 : 0.14, 0.28, 0.05]} p={[0, 1.28, 0.17]} c={i ? "#2a1a3a" : "#e8203a"} /></group>)}
  <group rotation={[0, 0, (m / 60) * Math.PI * 2]}><Bx s={[0.11, 1.2, 0.06]} p={[0, 0.5, 0.24]} c="#2a1a3a" /></group><group rotation={[0, 0, (m / 720) * Math.PI * 2]}><Bx s={[0.17, 0.85, 0.06]} p={[0, 0.34, 0.2]} c="#2a1a3a" /></group><Ball r={0.14} p={[0, 0, 0.27]} c="#e8203a" /></group>);
/** a red digital clock over the picture: the number that carries the story */
export const Hud: React.FC<{ s: string; red?: boolean; k?: number; top?: number }> = ({ s, red, k = 1, top = 170 }) => (<div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${k})` }}><div style={{ fontFamily: "Poppins", fontWeight: 800, fontSize: 170, lineHeight: 1, padding: "26px 54px 14px", borderRadius: 50, border: "12px solid #ffffff", background: red ? "#e8182a" : "#15131c", color: red ? "#ffffff" : "#ffd23a", letterSpacing: 4 }}>{s}</div></div>);
export const GoldWatch: React.FC<{ p: V3; k?: number; r?: V3; t: number }> = ({ p, k = 1, r, t }) => (<group position={p} rotation={r} scale={k}><Cyl r={0.72} r2={0.72} h={0.34} p={[0, 0, 0]} c="#ffb81a" open seg={36} /><Cyl r={0.52} h={0.2} p={[0, 0, 0.74]} rot={[Math.PI / 2, 0, 0]} c="#ffc81a" seg={36} /><Cyl r={0.43} h={0.05} p={[0, 0, 0.86]} rot={[Math.PI / 2, 0, 0]} c="#fffbe8" e={0.3} seg={36} /><group position={[0, 0, 0.9]} rotation={[0, 0, -t * 5]}><Bx s={[0.05, 0.34, 0.03]} p={[0, 0.13, 0]} c="#2a1a3a" /></group><group position={[0, 0, 0.9]} rotation={[0, 0, -t]}><Bx s={[0.07, 0.24, 0.03]} p={[0, 0.08, 0]} c="#e8203a" /></group></group>);

/** who stands round the edge of the plaza: everybody hops on their own beat */
type G = { x: number; z: number; w: "robot" | "dragon" | "gus" | "eye" | "jelly" | "hand" | "kid" | "sis" | "bday"; s?: number; e?: Emotion };
const gang: G[] = [{ x: -1.75, z: 1.7, w: "dragon", s: 1.5 }, { x: 1.55, z: 1.4, w: "gus", s: 1.75 }, { x: -2.7, z: 3.1, w: "eye", s: 1.25 }, { x: 2.65, z: 3.2, w: "jelly", s: 1.3 }, { x: 0.1, z: 0.4, w: "hand", s: 1.9 }];
export const Gang: React.FC<{ t: number; list?: G[]; amt?: number; e?: Emotion; up?: boolean; boo?: number }> = ({ t, list = gang, amt = 0.25, e = "joy", up = true, boo = 0 }) => (<>{list.map((g, i) => {
  const ph = t * (1.9 + 0.17 * (i % 3)) + i * 0.41, [h0, k0] = jump(ph), h = h0 * amt + 0.8 * boo, k = 1 + (k0 - 1) * Math.min(1, amt * 5) + 0.15 * boo, late = Math.sin((ph - 0.12) * Math.PI * 2), s = g.s ?? 1, m = e === "sad" || e === "shock" ? "sad" : "happy";
  if (g.w === "eye" || g.w === "jelly" || g.w === "hand") { const C = g.w === "eye" ? Eyeball : g.w === "jelly" ? Jelly : Hand; return <Sq key={i} x={g.x} z={g.z} y={Y + h} k={k}><C p={[g.x, Y + h, g.z]} yaw={-g.x * 0.12} s={s} t={t + i} mood={m} /></Sq>; }
  const l: Look = g.w === "robot" ? robotLook(t * 5) : g.w === "dragon" ? dragonLook({ x: 0.15 * late, y: 0.2 * h0, r: 0.2 * late, open: 0.5 + 0.4 * late }) : g.w === "gus" ? gusLook(0.55 + 0.4 * late) : g.w === "sis" ? SISTER(1 + 0.2 * late) : g.w === "bday" ? BDAY(1 + 0.2 * late) : kidLook(1 + 0.15 * late, 0.1 * late, 0.4 * h0);
  const p = alivePose(at(g.x, Y + h, g.z, -g.x * 0.12, { armL: up ? 2.6 + 0.4 * late : 0.2, armR: up ? 2.6 - 0.4 * late : 0.2, outL: 0.35, outR: 0.35, sway: 0.07 * late }, s), t, i);
  return <Sq key={i} x={g.x} z={g.z} y={Y + h} k={k}><A p={p} l={l} e={g.e ?? e} s={s} blink={autoBlink(t, i)} /></Sq>;
})}</>);
export const Lamps: React.FC = () => <><pointLight position={[-3, 3.4, 5]} color="#ffb060" intensity={11} distance={11} /><pointLight position={[3, 3.4, 5]} color="#ff9a5a" intensity={9} distance={11} />{Array.from({ length: 26 }, (_, i) => { const x = -6.5 + i * 0.52; return <Ball key={i} r={0.1} p={[x, 4.1 + 0.55 * Math.cos(x * 1.9) - 0.03 * x * x, -0.6]} c={CF[i % 6]} e={1.6} />; })}</>;
/** the camera, k times further from what it looks at */
export const far = (k: number, c: Cam): Cam => ({ ...c, pos: mix3(c.look as V3, c.pos as V3, k) });
const RS = 1.35;

const shot = (n: number, t: number, a: number, b: number): Out => {
  const q = t - a, u = u01(t, a, b);
  switch (n) {
    case 0: { // IN THIS WORLD: the ten-year-old on the table, five impossible friends going wild behind, a car-sized stamp hanging over them
      const [h, k] = jump(t * 2.1 + 0.55), late = Math.sin(t * 13);
      return { mood: "day", id: "f0", cam: cam([0.25, 0.75, 10.4], [0, 2.25, 3], 47, [0.1, 0.85, 9.1], [0, 2.2, 3], 46, ss(0, 1, u)), node: <Plaza><Gang t={t + 0.2} amt={0.45} /><CakeTen p={[0, Y, 4.9]} k={0.85} t={t} />
        <Sq x={0} z={3.7} y={0.75 + Y + 0.55 * h} k={k}><A p={at(0, 0.75 + Y + 0.55 * h, 3.7, 0, { armL: 2.6 + 0.4 * late, armR: 2.6 - 0.4 * late, outL: 0.5, outR: 0.5, legL: 0.5 * h, legR: -0.5 * h, headPitch: -0.1 })} l={BDAY(1 + 0.4 * h)} e="joy" s={1.15} /></Sq><Bx s={[1.6, 0.7, 0.9]} p={[0, 0.4, 3.7]} c="#ffffff" round={0.05} /><Bx s={[1.7, 0.14, 1]} p={[0, 0.74, 3.7]} c="#3ac8ff" round={0.04} />
        <BigStamp p={[0.05, 4.7 + 0.05 * Math.sin(t * 9), 2.6]} r={[0.35, 0, 0.06 * Math.sin(t * 5)]} /><Confetti q={0.35 + t * 0.7} p={[0, 1.6, 4]} n={90} v={3} /></Plaza> }; }
    case 1: { // WHEN YOU TURN 10: breathe in, swell up, blow so hard the friend behind goes flat against the air
      const inh = ss(0, 0.4, q), blow = u01(t, 1.42, 1.5), v = ring(t - 1.44, 26, 6), over = t >= 1.44;
      return { mood: "day", id: "f1", cam: far(1.2, cam([0.5, 1.35, 8.9], [0.1, 1.35, 3.4], 39, [0.3, 1.3, 7.8], [0.05, 1.3, 3.4], 39, ss(0, 1, u), shake(t, 0.05 * Math.max(0, v)))), node: <Plaza><Gang t={t} amt={0.2} list={[gang[0], gang[1]]} />
        <Fly at={[-1.0 - 0.7 * blow, 0.75 + 0.55 * blow, 3.3]} r={[0, 0.3, 0.7 * blow + 0.1 * v]} l={robotLook(t * 5 + 9 * blow, { hat: !over, ant: 1.1 * blow })} e={over ? "shock" : "joy"} s={RS * 0.95} o={over ? { ...FLAIL, legL: 1.1, legR: 0.8 } : UP} />
        <Sq x={0.45} z={4} k={1 + 0.1 * inh * (1 - blow) - 0.1 * v}><A p={at(0.45, Y, 4, -0.15, { pitch: -0.28 * inh * (1 - blow) + 0.42 * blow, headPitch: -0.25 * inh * (1 - blow) + 0.2 * blow, armL: 0.3 - 0.9 * blow, armR: 0.3 - 0.9 * blow, outL: 0.3 + 0.6 * inh, outR: 0.3 + 0.6 * inh })} l={BDAY(1 + 0.3 * inh - 0.4 * blow)} e={blow > 0 ? "curious" : "joy"} s={1.25 * (1 + 0.05 * inh * (1 - blow))} /></Sq>
        <CakeTen p={[0, Y + 0.02, 5.3]} k={0.8} t={t} out={u01(t, 1.44, 1.56)} /><Burst p={[0.2, 0.8, 5.5]} q={t - 1.46} c="#ffffff" n={22} v={3} up={3} /></Plaza>,
        over: over ? <Slam t={t} w={[[1.44, "10"]]} top={150} px={330} c="#ffd23a" /> : <Slam t={t} w={[[1.0, "9"]]} top={150} px={330} c="#ffffff" /> }; }
    case 2: { // YOUR IMAGINARY FRIEND: best friends, one giant hop into a hug; a shadow grows round them
      const [h, k] = jump(q * 2.17 + 0.3), sp = u01(q, 0.14, 0.5), hug = ss(0.5, 0.62, q), sh = u01(q, 0.35, 0.92);
      return { mood: "day", id: "f2", cam: far(1.3, cam([-0.3, 1.1, 8.8], [0, 1.45, 3.4], 40, [0, 1.0, 7.9], [0, 1.4, 3.4], 40, ss(0, 1, u))), node: <Plaza><Gang t={t} amt={0.15} list={[gang[2], gang[3]]} up={false} e="curious" />
        <Cyl r={0.4 + 1.6 * sh} h={0.02} p={[0, 0.075, 3.5]} c="#241a30" op={0.65 * sh} seg={40} />
        <Sq x={-0.75} z={3.4} y={Y + 0.6 * h} k={k}><A p={at(-0.75, Y + 0.6 * h, 3.4, 0.25 * hug + sp * Math.PI * 2, { armL: lerp(2.6, 1.3, hug), armR: lerp(2.4, 0.5, hug), outL: 0.4, outR: 0.4, legL: 0.5 * h, legR: -0.5 * h, headPitch: -0.45 * u01(q, 0.72, 0.8) })} l={robotLook(t * 8, { ant: 0.3 * Math.sin(t * 16) })} e={q > 0.76 ? "curious" : "joy"} s={RS} /></Sq>
        <Sq x={0.75} z={3.7} y={Y + 0.7 * h} k={k}><A p={at(lerp(1.0, 0.62, hug), Y + 0.7 * h, 3.7, -0.35 * hug - sp * Math.PI * 2, { armL: 2.5, armR: lerp(2.6, 1.5, hug), outL: 0.4, outR: 0.3, legL: -0.5 * h, legR: 0.5 * h, headPitch: -0.4 * u01(q, 0.8, 0.88) })} l={BDAY(1 + 0.4 * h)} e={q > 0.82 ? "curious" : "joy"} s={1.05} /></Sq></Plaza> }; }
    case 3: { // RETIRES: the stamp lands on him. He is a pancake. He pops back up, stamped
      const hit = q - 0.07, v = ring(hit, 28, 8), up = ss(0.3, 0.45, q), y = lerp(q < 0.07 ? lerp(5.5, 0.42, u01(q, 0, 0.07)) : 0.42 + 0.05 * v, 5.5, up * up), pop = spring(q - 0.34, 17, 6), k = q < 0.34 ? (q > 0.05 ? 0.16 : 1) : lerp(0.16, 1, pop);
      const f = u01(q, 0.07, 0.5);
      return { mood: "day", id: "f3", cam: far(1.25, cam([0, 1.1, 8.6], [0, 1.4, 3.4], 40, [0, 1.25, 7.4], [-0.1, 1.38, 3.4], 39, ss(0.3, 1, u), shake(t, 0.15 * Math.max(0, v)))), node: <Plaza><Gang t={t} amt={0.05} list={[{ ...gang[2], x: -2.5 }, gang[3]]} up={false} e="shock" boo={Math.sin(u01(q, 0.08, 0.4) * Math.PI)} />
        <Sq x={0} z={3.4} k={k}><A p={at(0, Y, 3.4, 0, { armL: 0.3 + 1.2 * Math.max(0, 1 - pop), armR: 0.3 + 1.2 * Math.max(0, 1 - pop), outL: 0.35, outR: 0.35, headYaw: 0.12 * Math.sin(t * 14) * u01(q, 0.5, 0.6) })} l={robotLook(t * 3, { stamp: hit > 0, ant: 0.5 * ring(q - 0.4, 20, 4) })} e={q < 0.07 ? "curious" : q > 0.6 ? "sad" : "shock"} s={RS} blink={q > 0.52 && q < 0.6} /></Sq>
        <Fly at={[1.0 + 1.1 * f, 0.7 + 3.0 * f * (1 - f), 3.9]} r={[0, 0, -1.7 * f]} l={BDAY(1.5)} e="shock" s={1.05} o={FLAIL} /><BigStamp p={[0, y, 3.4]} r={[0, 0, 0.06 * v]} /><Dust p={[0, 0.1, 3.8]} q={hit} s={2.2} /><Confetti q={q - 0.34} p={[0, 1.8, 3.6]} v={2.6} /></Plaza> }; }
    case 4: { // YOU SEE, AT MIDNIGHT: the hands race to twelve. BONG: everyone is off the ground
      const m = lerp(170, 0, 1 - Math.pow(1 - u01(t, 3.8, 4.44), 1.6)), v = ring(t - 4.44, 34, 6), boo = Math.sin(u01(t, 4.45, 4.68 + 0.1) * Math.PI);
      return { mood: "night", id: "f4", cam: cam([0.2, 0.9, 11.6], [0, 2.7, 2], 44, [0, 0.8, 10.2], [0, 2.8, 2], 43, ss(0, 1, u), shake(t, 0.13 * Math.max(0, v))), node: <Plaza><Lamps /><Bx s={[1.5, 3.4, 1]} p={[0, 1.6, 0.3]} c="#a8482a" round={0.06} /><Clock p={[0, 4.5, 0.9]} m={m} k={v} s={1.12} />
        <Gang t={t} amt={0.04} up={boo > 0} e={boo > 0 ? "shock" : "curious"} boo={0.9 * Math.max(0, boo)} list={[{ x: -1.25, z: 3.9, w: "robot", s: 1.1 }, { x: 1.35, z: 3.7, w: "dragon", s: 1.05 }, { x: 0.1, z: 4.3, w: "jelly", s: 0.95 }]} /></Plaza>, over: t > 4.44 ? <Slam t={t} w={[[4.44, "BONG!"]]} top={150} px={210} c="#ffd23a" /> : null }; }
    case 5: { // THEY PACK A TINY: the dragon jumps up and down on a case the size of a lunch box
      const w = q / 0.41, [h, k0] = jump(w + 0.3), v = Math.max(0, 1 - (((w + 0.3) % 1) / 0.22)), x = -0.1;
      return { mood: "night", id: "f5", cam: far(1.13, cam([0.7, 0.9, 8.6], [0.05, 1.45, 3.2], 41, [0.5, 0.9, 7.6], [0.05, 1.4, 3.2], 41, ss(0, 1, u), shake(t, 0.04 * v))), node: <Plaza><Lamps />
        <Case p={[x, Y, 3.6]} k={0.95} open={0.12 * h} bulge={0.35 - 0.5 * v} />{[0, 1, 2, 3, 4, 5].map((i) => <Junk key={i} i={i} p={[x - 0.5 + i * 0.2, 0.42 + 0.12 * h, 3.85]} r={[0.4, i, (i - 2.5) * -0.35 + 0.1 * Math.sin(t * 20 + i)]} k={0.55} />)}
        <Sq x={x} z={3.3} y={0.5 + 0.9 * h} k={k0 - 0.16 * v}><A p={at(x, 0.5 + 0.9 * h, 3.3, -0.1, { armL: 1.2 + 1.5 * h, armR: 1.2 + 1.5 * h, outL: 0.7, outR: 0.7, legL: 0.5 * h, legR: 0.5 * h, headPitch: 0.25 })} l={dragonLook({ y: -0.35 * v + 0.2 * h, x: 0.2, open: 0.2 + 0.7 * h, r: 0.2 * Math.sin(t * 9) }, 0, { stamp: true })} e="sly" s={1.35} /></Sq><Dust p={[x, 0.1, 3.7]} q={((w + 0.3) % 1) * 0.41} s={1.2} /></Plaza> }; }
    case 6: { // SUITCASE: it has had enough
      const v = ring(q - 0.03, 24, 6), f = u01(q, 0.02, 0.75), p: V3 = [-0.1 - 0.5 * f, 1.0 + 8.2 * f * (1 - f) + 0.5 * f, 3.2];
      return { mood: "night", id: "f6", cam: far(1.06, cam([0.3, 0.75, 9.4], [0, 1.9, 3.2], 46, [0.2, 0.8, 9.0], [-0.1, 2.35, 3.2], 46, ss(0, 0.6, u), shake(t, 0.12 * Math.max(0, v)))), node: <Plaza><Lamps /><Case p={[-0.1, Y, 3.6]} k={0.95} open={1} bulge={0.4 * v} />
        {Array.from({ length: 34 }, (_, i) => { const h = i * 2.399, s = 0.7 + (i % 6) * 0.55, vy = 5 + (i % 6) * 1.1; const y = 0.5 + vy * q - 5.5 * q * q; return <Junk key={i} i={i} k={0.6 + (i % 3) * 0.25} p={[-0.1 + Math.sin(h) * s * q * 2.2, Math.max(0.15, y), 3.6 + Math.cos(h) * s * q * 2.4 + 1.6 * q * (i % 3)]} r={[q * 9 + i, i, q * 7]} />; })}
        <Fly at={p} r={[-0.2 - 0.4 * f, 0.3, 0.5 * Math.sin(f * 5)]} sq={1 + 0.25 * (1 - f) * (1 - f)} l={dragonLook({ x: 0.4, y: 0.2, r: -0.5, open: 1 }, 0, { stamp: true })} e="shock" s={1.35} o={{ ...FLAIL, armL: 2.4 + 0.5 * Math.sin(t * 30), armR: 2.4 - 0.5 * Math.sin(t * 30), legL: 0.9 * Math.sin(t * 24), legR: -0.9 * Math.sin(t * 24) }} /></Plaza>, over: <Slam t={t} w={[[5.52, "POP!"]]} top={150} px={250} c="#ff8a1f" /> }; }
    case 7: { // SHAKE YOUR HAND: a washing machine shakes hands. The kid is a flag
      const w = q * Math.PI * 2 / 0.24, s = Math.sin(w), s2 = Math.sin(w - 1.0), s3 = Math.sin(w - 1.9), rp = at(-1.0, Y, 3.4, 0.55, { armL: 1.55 + 0.75 * s, armR: 0.2, outL: 0.05, outR: 0.4, pitch: 0.06 * s, headYaw: -0.3 });
      const hd = handOf(rp, robotLook(), "L", RS), kh = handOf({ ...at(0, 0, 0, 0, { armR: 3.0, outR: 0.05 }), y: 0 }, BDAY(), "R");
      return { mood: "night", id: "f7", cam: far(1.32, cam([0.3, 1.0, 8.7], [0.25, 1.25, 3.4], 41, [0.35, 1.0, 8.0], [0.27, 1.25, 3.4], 41, ss(0, 1, u), [0, 0.035 * s, 0])), node: <Plaza><Lamps /><Gang t={t} amt={0.03} up={false} e="curious" list={[{ ...gang[2], z: 1.5 }, { ...gang[3], z: 1.4 }]} />
        <Sq x={-1.0} z={3.4} k={1 + 0.05 * s}><A p={rp} l={robotLook(t * 14, { stamp: true, ant: 0.5 * s2 })} e="joy" s={RS} /></Sq>
        <group position={hd} rotation={[0, -0.12, Math.PI / 2 + 0.35 * s2]}><group position={[-kh[0], -kh[1], -kh[2]]}><Fly at={[0, 0, 0]} r={[0.15 * s3, 0.35, 0.22 * s3]} sq={1.05 + 0.1 * s2} l={BDAY(1.3 + 0.4 * s3)} e="shock" s={1} o={{ armR: 3.0, armL: 1.6 + 1.2 * s3, outL: 0.9, outR: 0.05, legL: 0.8 * s3, legR: -0.6 * s2, headPitch: -0.15 }} /></group></group></Plaza> }; }
    case 8: { // AND GET ON A BUS: it skids in, the door sneezes open and inhales him
      const inn = 1 - Math.pow(1 - u01(q, 0, 0.3), 2.6), brake = ring(q - 0.24, 20, 6), x = lerp(-13, -3.15, inn), door = ss(0.22, 0.32, q), suck = u01(q, 0.36, 0.56), su = suck * suck, bu = ring(q - 0.58, 20, 5), bt = q - 0.62, p = mix3([1.0, 0.75, 4.6], [0.95, 1.35, 1.9], su);
      return { mood: "night", id: "f8", cam: far(1.14, cam([1.0, 1.3, 11.8], [0.5, 1.75, 2], 43, [0.9, 1.3, 10.3], [0.6, 1.7, 2], 42, ss(0, 1, u), shake(t, 0.07 * Math.max(0, brake) + 0.05 * suck))), node: <Plaza><Lamps /><group position={[x, 0, 1.25]} rotation={[0, 0, -0.05 * brake]} scale={[1 - 0.06 * bu, 1 + 0.16 * bu, 1 + 0.1 * bu]}><BusOutside x={0} z={0} t={t} door={door * (1 - ss(0.56, 0.64, q))} riders={[null, null, null, null, null, null, null, null, null]} /></group><pointLight position={[1, 1.6, 2.8]} color="#ffe0a0" intensity={4 * door} distance={5} />
        {suck < 1 ? <Fly at={p} r={[-1.3 * su, 0.2, 0.7 * su]} sq={1 + 0.7 * su} s={RS * (1 - 0.45 * su)} l={robotLook(t * 10, { stamp: true, ant: -1.2 * suck })} e="shock" o={{ armL: 1.6 + 1.2 * suck, armR: 1.6 + 1.2 * suck, outL: 0.6, outR: 0.6, legL: 1.2 * suck, legR: 1.0 * suck }} /> : null}<Case p={mix3([1.9, Y, 4.8], [1, 1.2, 1.9], u01(q, 0.44, 0.62) ** 2)} k={0.6 * (1 - 0.8 * u01(q, 0.5, 0.62))} r={[0, 0.3, 3 * u01(q, 0.44, 0.62)]} />
        {suck > 0 && q < 0.66 ? Array.from({ length: 22 }, (_, i) => { const h = i * 2.4, f = ((q * 5 + i * 0.13) % 1); return <Bx key={i} s={[0.03, 0.03, 0.7]} p={[1 + Math.sin(h) * 1.6 * (1 - f), 1.4 + Math.cos(h) * 1.3 * (1 - f), 5.5 - 3.4 * f]} c="#ffffff" e={0.8} op={0.7} />; }) : null}{bt > 0 ? <Bx s={[0.26, 0.2, 0.42]} p={[1 + 0.6 * bt, Math.max(0.15, 1.5 + 2.2 * bt - 14 * bt * bt), 2.8 + 4 * bt]} r={[bt * 14, 0.5, 0]} c="#ff4a3a" round={0.06} /> : null}<Dust p={[-0.2, 0.1, 3]} q={q - 0.16} s={2.2} /></Plaza>, over: q > 0.56 ? <Slam t={t} w={[[7.56, "GULP"]]} top={170} px={230} c="#ffffff" /> : null }; }
    case 9: { // SOME OF THEM GET A GOLD WATCH: for a hand, of course. It weighs a ton
      const d = u01(t, 8.36, 8.5), v = ring(t - 8.5, 22, 5), tip = u01(t, 8.98, 9.2), tp = tip * tip, th = ring(t - 9.2, 28, 7), [h] = jump(t * 2.4), walk = u01(q, 0, 0.35), x = lerp(-3, 0, 1 - (1 - walk) ** 2);
      return { mood: "night", id: "f9", cam: far(1.36, cam([0.4, 1.2, 9.2], [0, 1.7, 3.4], 40, [-0.2, 1.15, 7.6], [0, 1.65, 3.4], 39, ss(0, 1, u), shake(t, 0.07 * Math.max(0, v) + 0.12 * Math.max(0, th)))), node: <Plaza><Lamps /><Gang t={t} amt={t > 8.5 && t < 9 ? 0.35 : 0.05} up={t > 8.5} e={t > 9.2 ? "shock" : "joy"} list={[{ x: -2.1, z: 1.4, w: "eye", s: 1.2 }, { x: 2.1, z: 1.3, w: "jelly", s: 1.2 }]} />
        <group position={[x, Y, 3.4]} rotation={[-1.5 * tp + 0.05 * th, 0, walk < 1 ? 0.12 * Math.sin(t * 28) : 0]}><group scale={[1 + 0.14 * v, 1 - 0.2 * v, 1 + 0.14 * v]}><Hand p={[0, 0.12 * (d < 1 ? h : 0), 0]} s={1.75} t={t} mood={t > 9 ? "sad" : "happy"} /></group>
          <GoldWatch p={[0, lerp(6, 0.5, d * d) + 0.08 * v, 0.02]} k={1.02} t={t} r={[0, 0, 0.12 * v]} /></group><Dust p={[0, 0.1, 3.6]} q={t - 8.5} s={1.8} /><Dust p={[0, 0.1, 2.4]} q={t - 9.18} s={3} />
        {t > 8.5 && t < 9.1 ? [[-0.9, 2.5], [1.0, 2.2], [-0.8, 0.9], [0.9, 0.8]].map(([sx, sy], i) => <K.Spark key={i} p={[sx, sy, 4.4]} k={0.13 * Math.abs(Math.sin((t - 8.5) * 9 + i * 1.4))} />) : null}</Plaza> }; }
    case 10: { // ONE DRAGON GOT A CAKE: his head wants a slice. The other head wants the cake
      const lunge = u01(t, 10.38, 10.5), back = ss(10.52, 10.64, t), v = ring(t - 10.5, 24, 6), gone = t >= 10.5, fat = spring(t - 10.62, 14, 5), x2 = lerp(0.1, 0.55, lunge) * (1 - back) + 0.1 * back, y2 = lerp(0.25 + 0.1 * Math.sin(t * 8), -1.25, lunge) * (1 - back) + 0.1 * back;
      const p = at(-0.25, Y, 3.2, 0.05, { armL: gone ? 0.9 : 0.95, armR: gone ? 0.9 : 0.95, outL: gone ? 0.6 : 0.02, outR: gone ? 0.6 : 0.02, headYaw: gone ? 0.5 : 0.05, headPitch: gone ? 0 : 0.25 });
      return { mood: "night", id: "f10", cam: far(1.3, cam([0.7, 1.2, 8.3], [0.1, 1.15, 3.2], 41, [0.5, 1.2, 7.1], [0.12, 1.15, 3.2], 41, ss(0, 1, u), shake(t, 0.08 * Math.max(0, v)))), node: <Plaza><Lamps /><Gang t={t} amt={0.05} up={false} e="curious" list={[{ x: -2.5, z: 1.3, w: "eye", s: 1.1 }]} />
        <Sq x={-0.25} z={3.2} k={1 - 0.12 * v + 0.05 * Math.sin(u01(t, 10.6, 10.9) * Math.PI)}><A p={p} l={dragonLook({ x: x2, y: y2, r: -0.5 * lunge * (1 - back) + 0.15 * Math.sin(t * 6), open: gone ? (back < 1 ? 0.5 : 0.05) : 0.25 + 0.75 * u01(t, 10.12, 10.36) }, 0.95 * fat)} e={gone ? (t > 10.7 ? "sad" : "shock") : "love"} s={1.5} blink={t > 10.0 && t < 10.07} /></Sq>
        {gone ? null : <CakeTen p={[-0.2, 0.55 + 0.03 * Math.sin(t * 9), 4.3]} k={0.72} t={t} />}<Burst p={[0.1, 0.75, 4.3]} q={t - 10.5} c="#ff7ab8" n={34} v={1.8} up={3.4} k={0.06} /></Plaza>, over: gone ? <Slam t={t} w={[[10.5, "CHOMP!"]]} top={160} px={170} c="#ff4f9a" /> : null }; }
    case 11: { // AND THERE'S ONLY ONE RULE: the driver plants it
      const d = u01(t, 11.42, 11.56), v = ring(t - 11.56, 26, 6), boo = Math.sin(u01(t, 11.58, 11.95) * Math.PI), lift = ss(10.95, 11.3, t), arm = lerp(1.2, 2.9, lift) - 1.4 * d;
      return { mood: "night", id: "f11", cam: far(1.22, cam([-0.3, 0.9, 11.2], [0, 2.3, 3], 43, [0.1, 0.95, 9.3], [0.15, 2.25, 3], 43, ss(0, 1, u), shake(t, 0.17 * Math.max(0, v)))), node: <Plaza><Lamps />
        <Sq x={-1.35} z={3.0} k={1 + 0.08 * lift * (1 - d) - 0.12 * v}><A p={at(-1.35, Y, 3.0, 0.3, { armL: arm, armR: arm * 0.95, outL: 0.05, outR: 0.05, pitch: -0.18 * lift * (1 - d) + 0.2 * d * (1 - ss(11.7, 11.9, t)), headPitch: 0.05 })} l={DRIVER} e="sly" s={1.65} /></Sq>
        <group position={[0.42, lerp(lerp(0.2, 2.0, lift), Y, d * d) + 0.05 * v, 3.5]} rotation={[0, -0.08, (1 - d) * -0.08 + 0.12 * v]}><Bx s={[0.16, 3, 0.16]} p={[0, 1.4, 0]} c="#8a5a30" /><Bx s={[2.45, 1.75, 0.14]} p={[0, 2.75, 0.1]} c="#ffffff" round={0.05} /><Text p={[0, 2.75, 0.18]} w={2.3} h={1.6} lines={["NOBODY", "STAYS PAST", "MIDNIGHT"]} fg="#ffffff" bg="#e0142a" px={165} /></group>
        <Gang t={t} amt={0.03} up={boo > 0} e={d >= 1 ? "shock" : "curious"} boo={0.9 * boo} list={[{ x: -0.15, z: 5.1, w: "bday", s: 0.8 }, { x: 1.35, z: 4.9, w: "eye", s: 0.75 }]} /><Dust p={[0.75, 0.1, 3.7]} q={t - 11.56} s={2.4} /></Plaza> }; }
    default: { // NOBODY STAYS PAST MIDNIGHT: a jelly tiptoes off. 11:59 ... 12:00. A long arm shoots out of the bus and takes it back
      const tip = u01(q, 0, 0.62), m = t >= 13.0, g = u01(t, 12.86, 13.0), y = u01(t, 13.1, 13.36), yy = y * y, v = ring(t - 13.0, 26, 7), st = Math.abs(Math.sin(q * 15)) * (tip < 1 ? 1 : 0), in_ = y >= 1, bu = ring(t - 13.36, 20, 4.5);
      const D: V3 = [-0.62, 1.45, 2.3], J: V3 = [lerp(-0.4, 0.5, tip), Y + 0.16 * st, lerp(3.4, 4.7, tip)], j = mix3(J, [D[0], 0.75, 2.0], yy), jy = j[1] + 0.8 * Math.sin(yy * Math.PI), k = 1 - 0.6 * yy, hand: V3 = in_ ? D : y > 0 ? [j[0] - 0.4 * k, jy + 0.85 * k, j[2]] : mix3(D, [J[0] - 0.55, J[1] + 0.85, J[2]], g);
      return { mood: "night", id: "f12", cam: far(1.12, cam([0.5, 1.1, 10.2], [0.2, 1.8, 3], 42, [0.1, 1.15, 9.0], [0.05, 1.75, 3], 42, ss(0, 1, u), shake(t, 0.09 * Math.max(0, v) + 0.09 * Math.max(0, bu)))), node: <Plaza><Lamps /><group position={[-4.7, 0, 1.0]} rotation={[0, 0, 0.03 * bu]} scale={[1 - 0.03 * bu, 1 + 0.16 * bu, 1 + 0.12 * bu]}><BusOutside x={0} z={0} t={t} door={1 - ss(13.34, 13.42, t)} riders={[null, null, null, null, null, null, null, null, null]} /></group>
        <A p={at(1.3, Y, 2.7, -0.5, { armL: 0.2 + 2.2 * ss(13.4, 13.5, t), armR: 1.9 * u01(t, 12.6, 12.8) * (1 - u01(t, 13.4, 13.5)), headPitch: 0.1, headYaw: -0.4 * tip })} l={DRIVER} e={t > 13.45 ? "joy" : "sly"} s={1.4} />
        {in_ ? null : <group position={[j[0], jy, j[2]]} rotation={[0, 0, 0.7 * yy + 0.1 * Math.sin(q * 15)]} scale={[k * (1 + 0.8 * Math.sin(y * Math.PI) - 0.2 * v), k * (1 - 0.35 * Math.sin(y * Math.PI) + 0.15 * v), k]}><Jelly p={[0, 0, 0]} s={1.25} t={t} mood={t > 12.9 ? "sad" : "happy"} /></group>}
        {t > 12.86 && !in_ ? <group><K.Tube r={0.09} c="#c0c8d8" pts={[D, [(D[0] + hand[0]) / 2, Math.max(D[1], hand[1]) + 0.45, (D[2] + hand[2]) / 2], hand]} /><Ball r={0.26} s={[0.6, 1, 1]} p={hand} c="#ffffff" />{[-0.2, 0, 0.2].map((f) => <Bx key={f} s={[0.4, 0.13, 0.14]} p={[hand[0] + 0.22, hand[1] + f, hand[2] + 0.3]} c="#ffffff" round={0.05} />)}</group> : null}<Burst p={[D[0], 1.4, 2.6]} q={t - 13.36} c="#ff6ac8" n={20} v={2.2} up={3} /></Plaza>, over: <Hud s={m ? "12:00" : "11:59"} red={m} k={1 + 0.35 * Math.max(0, ring(t - 13.0, 22, 7)) + (m ? 0 : 0.03 * Math.sin(t * 13))} /> }; }
  }
};
export const HookFilm = makePart(0, CUT, shot);

const SHEET: [Look, number, Emotion][] = [[kidLook(), 1, "happy"], [gusLook(0.8), 1.86, "joy"], [robotLook(0.4), 1.35, "happy"], [dragonLook(), 1.5, "sly"], [BDAY(), 1, "joy"], [SISTER(), 0.95, "joy"], [DRIVER, 1.5, "sly"], [RETURN, 1, "curious"]];
export const Sheet = makePart(0, [0, 1, 2], (n) => ({ mood: "day", id: `sheet${n}`, cam: cam([0, 1.5, 11], [0, 1.6, 3], 44, [0, 1.5, 11], [0, 1.6, 3], 44, 0), node: <Plaza>{SHEET.slice(n * 4, n * 4 + 4).map(([l, s, e], i) => <A key={i} p={at([-1.0, 1.0, -1.3, 1.2][i], Y, [5.3, 4.6, 2.4, 1.6][i] - (i > 1 ? 0.3 : 0), 0, { armL: 0.4, armR: 0.4, outL: 0.3, outR: 0.3 })} l={l} e={e} s={s} />)}</Plaza> }));
