// Part 2 (9.27 - 24.3 s): the bars, the throne with wheels, the floor, the guy under the bed. Cut on the words of lines 2 and 3.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View } from "../engine/core/View";
import type { Look } from "../blocky/Blocky";
import { Blocky } from "../blocky/Blocky";
import type { Emotion, V3 } from "../blocky/motion";
import { clamp, lerp, ss } from "../blocky/motion";
import { alivePose, autoBlink } from "../library/acting";
import { base, sit } from "../library/characters";
import { PopCaptions } from "../library/PopCaptions";
import { moodOf } from "./moods";
import * as K from "./kit";
import { A, at, G, Square, UP } from "./Board";
import { cam, Crowd, ring, shake, spring, Sq, u01 } from "./Hook";
import type { Out } from "./Hook";
import { CAPS } from "./caps.gen";
import { FOLK, GUY, kidLook, MAYOR, MAYOR_PJ, MOM, TEACHER } from "./cast";

const { Bx, Ball, Cyl, Tube, HP } = K;
export const P2_F0 = 278, P2_N = 451;
/** You / health / The mayor / 9,000 / a throne / My teacher / and a chair / I have / I sit / Being / so rich / to check / under */
const CUT = [9.26, 10.16, 11.94, 12.48, 13.94, 15.44, 16.46, 17.78, 18.68, 19.96, 21.84, 23.04, 23.52, 24.31];
const kid0 = (hair = 1, lean = 0) => kidLook(0, 0, hair, lean, { float: false, stamp: false });
const kidS = (hair = 1, lean = 0) => kidLook(0, 0, hair, lean, { float: false });
/** a bar that lands from above on the word at t0: [height above rest, squash ring, width factor] */
export const dropIn = (t: number, t0: number): [number, number, number] => { const f = u01(t, t0 - 0.12, t0), v = ring(t - t0, 24, 7); return [1.6 * (1 - f * f) + 0.06 * v, v, f <= 0 ? 0.001 : 1 + 0.16 * v]; };

// ------------------------------------------------------------------ the birthday
export const Balloon: React.FC<{ x: number; y: number; k: string; t: number; i: number }> = ({ x, y, k, t, i }) => { const dx = 0.05 * Math.sin(t * 1.7 + i * 2), dy = 0.04 * Math.sin(t * 2.3 + i); return (<><Ball r={0.26} s={[1, 1.2, 1]} p={[x + dx, y + dy, -1.6]} c={k} /><Tube r={0.008} c="#ffffff" pts={[[x + dx, y + dy - 0.3, -1.6], [x + dx * 0.4 + 0.05, 1.8, -1.6], [x, 1, -1.6]]} /></>); };
const BAL: [number, number, string][] = [[-1.05, 2.65, "#ff5a8a"], [-0.7, 2.95, "#3ab8ff"], [1.05, 2.7, "#7ae05a"], [0.7, 3.0, "#ffd23a"]];
const ROLL: [number, string, number, K.Tier][] = [[10.34, "40", 0.1, "red"], [10.42, "500", 0.35, "green"], [10.5, "2,000", 0.6, "gold"], [10.58, "6,000", 0.8, "gold"], [10.66, "9,999", 1, "gold"], [10.86, "9,000", 0.92, "gold"], [10.92, "4,000", 0.7, "gold"], [10.98, "900", 0.45, "green"], [11.04, "210", 0.25, "red"], [11.1, "40", 0.1, "red"], [11.16, "9", 0.06, "red"], [11.22, "1", 0.03, "red"]];
const Party: React.FC<{ t: number }> = ({ t }) => {
  const inh = ss(9.5, 9.9, t) * (1 - ss(9.93, 10.0, t)), blow = ss(9.93, 10.0, t) * (1 - ss(10.2, 10.34, t)), sad = spring(t - 11.36, 10, 6), land = ring(t - 11.22, 24, 7), up = spring(t - 10.36, 13, 6) * (1 - sad), [dy, , w] = dropIn(t, 10.3);
  const clap = Math.abs(Math.sin(t * 13)) * (1 - ss(11.2, 11.3, t)), r = ROLL.filter((q) => t >= q[0]).pop() ?? [0, "?", 0.5, "green"] as const, popped = t > 11.24;
  const e: Emotion = t < 10.34 ? (blow > 0.3 ? "curious" : "happy") : t < 10.86 ? "joy" : t < 11.4 ? "shock" : "sad";
  return (<K.Room wall="#ffd08a" floor="#b87a4a" win="#8ad0ff" h={7}>
    {BAL.map(([x, y, q], i) => (popped && i === 3 ? null : <Balloon key={i} x={x} y={y - (popped ? 0.5 * ss(11.3 + i * 0.1, 12.2, t) : 0)} k={q} t={t} i={i} />))}
    {popped && t < 11.5 ? Array.from({ length: 9 }, (_, i) => <Bx key={i} s={[0.1, 0.06, 0.02]} p={[0.7 + Math.sin(i * 2.4) * 2.2 * (t - 11.24), 3 + Math.cos(i * 2.4) * 2 * (t - 11.24) - 5 * (t - 11.24) ** 2, -1.5]} r={[i, t * 9, i]} c="#ffd23a" />) : null}
    <Sq x={-0.95} z={-0.55} y={0} k={1 + 0.05 * clap - 0.08 * ring(t - 11.3, 18, 6)}><A p={alivePose(at(-0.95, 0.06 * clap, -0.55, 0.3, { armL: 1.5, armR: 1.5, outL: -0.35 + 0.3 * clap, outR: -0.35 + 0.3 * clap, headYaw: 0.25, headPitch: t > 10.3 ? -0.12 : 0.05 }), t, 3)} l={MOM} e={t < 11.26 ? "joy" : "shock"} blink={autoBlink(t, 5)} /></Sq>
    <Sq x={0} z={0} y={0} k={1 + 0.07 * inh - 0.07 * blow + 0.05 * up - 0.16 * land - 0.05 * sad}><A p={at(0, 0, 0, 0, { armL: 0.5 + 0.5 * inh + 2.2 * up, armR: 0.5 + 0.5 * inh + 2.2 * up, outL: 0.45 + 0.4 * up, outR: 0.45 + 0.4 * up, pitch: -0.13 * inh + 0.14 * blow, legL: -0.13 * inh + 0.14 * blow, legR: -0.13 * inh + 0.14 * blow, headPitch: -0.14 * inh + 0.12 * blow - 0.3 * ss(10.24, 10.36, t) * (1 - ss(11.4, 11.6, t)) + 0.16 * sad, headYaw: 0.04 * Math.sin(t * 5) })} l={kid0(1 + 0.25 * inh - 0.6 * land, 0.12 * Math.sin(t * 9) * up)} e={e} blink={(t > 11.72 && t < 11.8) || (t > 9.93 && t < 10.02)} /></Sq>
    <HP p={[0, 1.93 + dy + 0.1 * land, 0.3]} n={r[1]} fill={r[2]} tier={r[3]} w={w * (1.05 + 0.18 * u01(t, 10.4, 10.7) * (1 - u01(t, 10.9, 11.2))) * (1 + 0.14 * land)} />
    <Bx s={[1.7, 0.08, 0.7]} p={[0, 0.5, 0.85]} c="#ffffff" />{[-0.75, 0.75].map((x) => <Bx key={x} s={[0.08, 0.5, 0.08]} p={[x, 0.25, 0.85]} c="#e8d8c0" />)}<Cyl r={0.34} h={0.26} p={[0, 0.67, 0.9]} c="#ff9ac0" /><Cyl r={0.35} h={0.06} p={[0, 0.81, 0.9]} c="#ffffff" />
    {[-0.2, -0.07, 0.07, 0.2].map((x, i) => { const out = 9.98 + i * 0.035, k = t < out ? 1 + 0.25 * Math.sin(t * 40 + i * 2) : 0; return <React.Fragment key={x}><Cyl r={0.014} h={0.13} p={[x, 0.9, 0.9]} c="#3ab8ff" />{k > 0 ? <Ball r={0.024} s={[1, 1.6 * k, 1]} p={[x + 0.01 * Math.sin(t * 30 + i), 1.0, 0.9 + 0.03 * blow]} c="#ffb020" e={2.4} /> : t < out + 0.9 ? [0, 1, 2].map((j) => { const h = t - out - j * 0.09; return h > 0 ? <Ball key={j} r={0.018 + 0.03 * h} p={[x + 0.03 * Math.sin(h * 9 + i), 1.0 + 0.55 * h, 0.9]} c="#f4f0ee" op={Math.max(0, 0.6 - 0.8 * h)} /> : null; }) : null}</React.Fragment>; })}
    {t > 10.3 ? Array.from({ length: 34 }, (_, i) => { const h = t - 10.3 - (i % 6) * 0.03, y = 3.1 - 0.95 * h - (i % 7) * 0.12; return h > 0 && y > 0.02 ? <Bx key={i} s={[0.06, 0.035, 0.008]} p={[-1.5 + ((i * 0.618) % 1) * 3 + 0.08 * Math.sin(h * 5 + i), y, -0.5 + ((i * 0.37) % 1) * 1.4]} r={[h * 6 + i, h * 4, i]} c={["#ff5a8a", "#3ab8ff", "#7ae05a", "#ffd23a"][i % 4]} /> : null; }) : null}
  </K.Room>);
};

// ------------------------------------------------------------------ the mayor on his throne
const Riding: React.FC<{ p: V3; yaw?: number; tip?: number; lean?: number; k?: number; e: Emotion; arms?: number; blink?: boolean }> = ({ p, yaw = 0, tip = 0, lean = 0, k = 1, e, arms = 0, blink }) => (
  <group position={p} rotation={[lean, yaw, tip]} scale={[1 / Math.sqrt(k), k, 1 / Math.sqrt(k)]}><K.Throne p={[0, 0, 0]} /><Blocky pose={{ ...sit(0, 0.1, 0, { armL: 0.7 + 2.0 * arms, armR: 0.7 + 2.0 * arms, outL: 0.35 + 0.1 * arms, outR: 0.35 + 0.1 * arms, headPitch: -0.6 * lean, sway: -0.6 * tip }), y: 0.83 + 0.05 * Math.max(0, k - 1) * 4 }} look={MAYOR} emotion={e} blink={blink} /></group>
);
const Bow: React.FC<{ t: number; b: number; hop?: number }> = ({ t, b, hop = 0 }) => (<>{([[-2.3, 2.2, 0], [-1.75, 1.2, 1], [1.75, 1.2, 3], [2.3, 2.2, 5], [-1.0, 0.4, 2], [1.0, 0.4, 6]] as const).map(([x, z, k], i) => { const q = clamp(b * 1.2 - i * 0.03) * (0.94 + 0.06 * Math.sin(t * 5 + i)); return <A key={i} p={at(x, G + hop * (0.25 + 0.05 * (i % 3)), z, -x * 0.35, { pitch: 0.75 * q, legL: 0.75 * q, legR: 0.75 * q, armL: 2.6 * q, armR: 2.6 * q, headPitch: 0.25 * q })} l={FOLK[k]} e={hop > 0.05 ? "shock" : "happy"} ground={G + 0.01} />; })}</>);

// ------------------------------------------------------------------ the classroom
const Class: React.FC<{ tx?: V3; children?: React.ReactNode }> = ({ tx = [0, 3.12, -2.32], children }) => (<K.Room wall="#a8d8c0" floor="#b88a5a" h={7}><Bx s={[4.4, 2.4, 0.08]} p={[0, 2.5, -2.4]} c="#a86a3a" /><Bx s={[4.2, 2.22, 0.08]} p={[0, 2.5, -2.37]} c="#1f5a44" /><K.Text p={tx} w={1.55} h={0.9} lines={["MORE HP", "= MORE CHAIR"]} fg="#f4fff8" px={150} />{children}</K.Room>);
const Chair: React.FC<{ p: V3; k?: number; col?: string; yaw?: number }> = ({ p, k = 1, col = "#e8503a", yaw = 0 }) => (<group position={p} rotation={[0, yaw, 0]} scale={[1 / Math.sqrt(k), k, 1 / Math.sqrt(k)]}><Bx s={[0.75, 0.1, 0.65]} p={[0, 0.5, 0]} c={col} /><Bx s={[0.75, 0.85, 0.09]} p={[0, 0.98, -0.32]} c={col} />{[-0.3, 0.3].map((x) => [-0.25, 0.25].map((z) => <Bx key={`${x}${z}`} s={[0.07, 0.5, 0.07]} p={[x, 0.25, z]} c="#8a8a92" />))}</group>);

// ------------------------------------------------------------------ the mayor's bedroom
const Bedroom: React.FC<{ children?: React.ReactNode }> = ({ children }) => (<K.Room wall="#4a3a8a" floor="#5a3a2a" trim="#ffd23a" win="#bcd0ff" h={7}><Bx s={[3.2, 0.03, 2.6]} p={[0, 0.02, 1.2]} c="#8a1a4a" />
  <Bx s={[2.1, 1.9, 0.16]} p={[0.2, 0.95, -1.5]} c="#ffb81a" rough={0.3} /><Bx s={[2.0, 0.22, 2.7]} p={[0.2, 0.75, -0.1]} c="#ffb81a" rough={0.3} /><Bx s={[1.9, 0.3, 2.6]} p={[0.2, 0.98, -0.1]} c="#fff4ff" round={0.1} /><Bx s={[1.96, 0.34, 1.7]} p={[0.2, 1.06, 0.36]} c="#c81a5a" round={0.12} />
  {[-0.75, 1.15].map((x) => [1.15, -1.4].map((z) => <Cyl key={`${x}${z}`} r={0.08} h={0.66} p={[x, 0.33, z]} c="#ffb81a" />))}<Bx s={[0.95, 0.3, 0.45]} p={[0.2, 1.3, -1.15]} r={[-0.35, 0, 0]} c="#ffffff" round={0.12} />{children}</K.Room>);
const InBed: React.FC<{ t: number; e: Emotion; fear: number; yaw?: number; arm?: number; blink?: boolean }> = ({ t, e, fear, yaw = 0, arm = 0, blink }) => { const tr = Math.sin(t * 60) * 0.02 * fear; return (<group position={[0.2 + tr, 1.12 - 0.1 * fear, -0.75]} rotation={[-0.3 + 0.12 * fear, 0, 0]}><Blocky pose={{ ...base(0, 0, 0, 1, { armL: 1.35 + 0.5 * fear, armR: 1.35 + 0.5 * fear + 0.6 * arm, outL: -0.2, outR: -0.2 + 0.7 * arm, headYaw: yaw, headPitch: 0.12 * fear, legL: 1.3, legR: 1.3 }), y: 0 }} look={MAYOR_PJ} emotion={e} blink={blink} /></group>); };
const Eyes: React.FC<{ p: V3; k: number; r?: number }> = ({ p, k, r = 0.07 }) => (<>{[-1, 1].map((s) => <React.Fragment key={s}><Ball r={r} s={[1, Math.max(0.04, k), 1]} p={[p[0] + s * r * 1.6, p[1], p[2]]} c="#5af08a" e={1.5} />{[-1, 1].map((z) => <Ball key={z} r={r * 0.5} s={[0.5, Math.max(0.04, k) * 1.3, 0.5]} p={[p[0] + s * r * 1.6, p[1], p[2] + z * r * 0.85]} c="#0a0a12" />)}</React.Fragment>)}</>);

const shotAt = (t: number, tb: number): Out => {
  const n = CUT.findIndex((x, i) => tb >= x && tb < (CUT[i + 1] ?? 99)), a = CUT[n], b = CUT[n + 1], u = u01(t, a, b), q = t - a, id = `p2_${n}`;
  switch (n) {
    case 0: return { mood: "room", id, cam: cam([0.5, 1.35, 4.2], [0, 1.0, 0.2], 38, [0.25, 1.25, 3.4], [0, 1.02, 0.2], 38, ss(0, 1, u)), node: <Party t={t} /> };
    case 1: { const s = Math.max(0, ring(t - 11.22, 28, 8)), z = ss(11.3, 11.9, t); return { mood: "room", id, cam: cam([0, 1.45, 6.0], [0, 1.42, 0], 38, [0, 1.35, 4.5], [0, 1.42, 0], 36, 0.35 * u + 0.65 * z, shake(t, 0.05 * s)), node: <Party t={t} /> }; }
    case 2: { const f = 1 - Math.pow(1 - u01(q, 0, 0.46), 2), br = ring(q - 0.4, 20, 7); return { mood: "day", id, cam: cam([0.9, 0.75, 9.4], [0, 1.6, 3], 42, [0.7, 0.8, 8.8], [0, 1.7, 3], 42, u), node: <Square well={false}><Cyl r={5.2} h={0.05} p={[0, 0.025, 3]} c="#b9b2a4" /><Bx s={[1.7, 0.03, 9]} p={[0, 0.07, 3.4]} c="#c81a3a" /><Bow t={t} b={ss(0.05, 0.4, q)} /><Riding p={[0, 0.07, lerp(-1.6, 3.6, f)]} lean={0.16 * br - 0.06 * (1 - f)} e="happy" arms={0.1} /></Square> }; }
    case 3: { const [dy, v, w] = dropIn(t, 12.62), hop = Math.sin(u01(t, 12.62, 12.98) * Math.PI), g = spring(t - 12.62, 11, 5), wave = ss(13.0, 13.2, t); return { mood: "day", id, cam: cam([0.6, 1.0, 11.2], [0, 1.95, 3], 42, [0.35, 1.05, 10.4], [0, 1.95, 3], 41, ss(0, 1, u), shake(t, 0.09 * Math.max(0, v))), node: <Square well={false}><Cyl r={5.2} h={0.05} p={[0, 0.025, 3]} c="#b9b2a4" /><Bx s={[1.7, 0.03, 9]} p={[0, 0.07, 3.4]} c="#c81a3a" /><Bow t={t} b={1} hop={hop} />
        <Riding p={[0, 0.07 + 0.16 * hop, 3.6]} k={1 - 0.16 * v} tip={0.05 * Math.sin(t * 7) * wave} e={t < 12.6 ? "happy" : "joy"} arms={wave * (0.75 + 0.25 * Math.sin(t * 11))} /><HP p={[0, 3.28 + dy, 3.7]} n="9,000" fill={1} tier="gold" w={w * lerp(1.3, 2.75, g)} asp={5} />
        {[0, 1, 2, 3, 4].map((i) => <K.Spark key={i} p={[-1.5 + i * 0.75, 3.15 + 0.35 * Math.sin(i * 2.2), 3.85]} k={0.07 * Math.max(0, Math.sin(t * 8 + i * 1.7)) * (t > 12.7 ? 1 : 0)} />)}</Square> }; }
    case 4: { // the throne rolls across the square, somebody jumps clear, and it spins
      const f = u01(q, 0.05, 1.05), x = lerp(-3.6, 1.0, 1 - Math.pow(1 - f, 1.7)), sp = ss(0.55, 1.3, q), yaw = 1.2 * (1 - sp) + sp * (Math.PI * 4 + 0.15), bmp = Math.abs(Math.sin(t * 17)) * 0.05 * (1 - sp), v = (1 - f);
      const dive = u01(q, 0.2, 0.62), dv = Math.sin(dive * Math.PI);
      return { mood: "day", id, cam: cam([x * 0.85 + 0.2, 1.1, 11.6], [x * 0.9 + 0.2, 1.55, 4.4], 40, [0.9, 1.15, 10.2], [0.85, 1.6, 4.4], 40, ss(0.2, 1, u), [0, 0.02 * Math.sin(t * 30) * v, 0]), node: <Square well={false}><Cyl r={5.2} h={0.05} p={[0, 0.025, 3]} c="#b9b2a4" /><Crowd t={t} e={["shock", "joy"]} o={UP} amt={0.22} look={clamp(x * 0.2, -0.5, 0.5)} />
        <Riding p={[x, 0.06 + bmp, 4.4]} yaw={yaw} tip={-0.07 * v * Math.sin(t * 12)} lean={-0.1 * v} e="joy" arms={0.85 + 0.15 * Math.sin(t * 13)} />
        <A p={at(lerp(-0.7, 1.9, dive), G + 1.0 * dv, lerp(4.5, 2.6, dive), -0.4, { ...UP, pitch: 0.9 * ss(0.1, 0.8, dive), legL: 0.5 * dv, legR: -0.5 * dv })} l={FOLK[1]} e="shock" ground={0.06} />
        {[0, 1, 2, 3, 4].map((i) => { const h = (q * 1.6 + i * 0.2) % 1; return v > 0.05 ? <Ball key={i} r={0.1 + 0.16 * h} p={[x - 0.9 - 1.1 * h, 0.2 + 0.25 * h, 4.4 + 0.3 * Math.sin(i * 3)]} c="#efe6d6" op={0.75 * (1 - h)} /> : null; })}
        <HP p={[x - 0.35 * v + 0.12 * ring(q - 1.05, 14, 5), 3.32 + bmp, 4.5]} n="9,000" fill={1} tier="gold" w={1.9} asp={5} /></Square> }; }
    case 5: { const [dy, v, w] = dropIn(t, 16.12), tap = Math.max(0, Math.sin((t - 15.5) * 15)) * (t < 15.95 ? 1 : 0); return { mood: "room", id, cam: cam([-0.3, 1.5, 6.4], [0.1, 1.5, 0], 38, [-0.2, 1.55, 5.7], [0.15, 1.58, 0], 38, ss(0, 1, u), shake(t, 0.025 * Math.max(0, v))), node: <Class tx={[-0.55, 2.35, -2.32]}><Chair p={[1.3, 0, -0.9]} yaw={-0.3} /><Sq x={0.4} z={-0.2} y={0} k={1 - 0.08 * v}><A p={alivePose(at(0.4, 0, -0.2, -0.12, { armR: 2.0 + 0.3 * tap, outR: 0.55, armL: 0.15, headYaw: -0.2, headPitch: t > 16 ? -0.15 : 0 }), t, 2)} l={TEACHER} e={t > 16.12 ? "joy" : "happy"} blink={autoBlink(t, 2)} ground={0.01} /></Sq><HP p={[0.4, 2.78 + dy, -0.1]} n="500" fill={0.5} tier="green" w={w * 1.15} /></Class> }; }
    case 6: { // she backs up, hops, and lands on the chair
      const h = u01(t, 16.68, 17.06), v = ring(t - 17.06, 22, 6), air = Math.sin(h * Math.PI), on = ss(0.45, 1, h), pat = Math.max(0, Math.sin((t - 17.35) * 16)) * (t > 17.35 ? 1 : 0);
      const stand = at(0.2, 0, 0.3, 0, {}), y = lerp(stand.y, 0.69, on) + 0.45 * air * (1 - 0.4 * on);
      return { mood: "room", id, cam: cam([2.7, 2.15, 5.5], [0.2, 1.25, -0.2], 38, [2.5, 2.1, 4.5], [0.2, 1.3, -0.2], 37, ss(0, 1, u), shake(t, 0.02 * Math.max(0, v))), node: <Class tx={[-0.75, 3.0, -2.32]}><Chair p={[0.2, 0, -0.5]} k={1 - 0.16 * v} /><Blocky pose={{ ...sit(0.2, lerp(0.35, -0.38, on), 0, { armL: lerp(0.3, 0.5, on) + 1.6 * air, armR: lerp(0.3, 0.5, on) + 1.6 * air + 0.3 * pat, outL: 0.2 + 0.5 * air, outR: 0.2 + 0.5 * air, headPitch: -0.06 + 0.12 * v }), legL: 1.55 * on, legR: 1.55 * on - 0.25 * Math.sin(t * 6) * ss(17.2, 17.4, t), y: y - 0.05 * v }} look={TEACHER} emotion={t < 17.05 ? "curious" : "joy"} blink={autoBlink(t, 7)} /><HP p={[0.2, y + 1.63 + 0.05 * v, -0.2]} n="500" fill={0.5} tier="green" w={1.05} /></Class> }; }
    case 7: { const [dy, v, w] = dropIn(t, 18.16), d = spring(t - 18.3, 9, 4), sw = 0.05 * Math.sin(t * 6); return { mood: "room", id, cam: cam([0.2, 1.25, 4.9], [0, 1.2, 0], 38, [0.1, 1.2, 4.2], [0, 1.22, 0], 37, ss(0, 1, u), shake(t, 0.02 * Math.max(0, v))), node: <Class><Chair p={[-1.45, 0, -1.2]} col="#3a8ae0" yaw={0.3} /><Sq x={0} z={0} y={0} k={1 - 0.22 * v}><A p={at(0, 0, 0, 0, { armL: 0.15, armR: 0.15, headPitch: -0.28 * ss(18.0, 18.12, t) * (1 - ss(18.34, 18.5, t)) + 0.1 * d, headYaw: sw })} l={kidS(1 - 0.6 * v, sw)} e={t < 18.16 ? "happy" : t < 18.4 ? "curious" : "sad"} blink={t > 18.14 && t < 18.22} ground={0.01} /></Sq><HP p={[0, 1.95 + dy, 0.2]} n="1" fill={0.03} tier="red" w={w * 0.92} /></Class> }; }
    case 8: { // everybody gets a chair. He gets the floor
      const f = u01(t, 18.8, 19.14), dn = f * f, v = ring(t - 19.14, 22, 6), st = at(0, 0, 1.0, 0), y = lerp(st.y, sit(0, 1, 0).y, dn);
      return { mood: "room", id, cam: cam([1.5, 2.3, 7.0], [0, 1.4, 0], 40, [1.7, 2.6, 6.0], [0, 0.95, 0.3], 40, ss(0.05, 0.42, u), shake(t, 0.05 * Math.max(0, v))), node: <Class tx={[-0.75, 2.7, -2.32]}>{([[-1.6, FOLK[4], "#3a8ae0"], [1.1, FOLK[2], "#ffb81a"]] as [number, Look, string][]).map(([x, l, k], i) => (<React.Fragment key={i}><Chair p={[x, 0, -0.6]} col={k} yaw={-x * 0.15} k={1 + 0.05 * Math.max(0, v)} /><Blocky pose={{ ...sit(x, -0.45, -x * 0.25, { armL: 0.5, armR: 0.5, headYaw: -x * 0.35 * ss(18.95, 19.15, t), headPitch: 0.3 * ss(19.0, 19.2, t) }), y: 0.67 + 0.05 * Math.max(0, v), legL: 1.5 + 0.12 * Math.sin(t * 7 + i), legR: 1.5 - 0.12 * Math.sin(t * 7 + i) }} look={l} emotion={t > 19.14 ? "curious" : "happy"} blink={autoBlink(t, i + 9)} /></React.Fragment>))}
        <Sq x={0} z={1} y={0} k={1 - 0.24 * v}><Blocky pose={{ ...sit(0, 1.0, 0, { armL: 0.35 + 1.2 * f * (1 - dn), armR: 0.35 + 1.2 * f * (1 - dn), outL: 0.15 + 0.4 * f * (1 - dn), outR: 0.15 + 0.4 * f * (1 - dn), headPitch: 0.1 + 0.15 * v - 0.12 * ss(19.4, 19.6, t), headYaw: 0.35 * ss(19.4, 19.55, t) - 0.7 * ss(19.65, 19.85, t) }), y, legL: 1.57 * dn, legR: 1.57 * dn }} look={kidS(1 - 0.6 * v + 0.35 * f * (1 - dn), 0)} emotion={t < 19.14 ? "curious" : "sad"} blink={(t > 19.12 && t < 19.2) || (t > 19.58 && t < 19.66)} /></Sq><HP p={[0, y + 1.33 + 0.05 * v, 1.0]} n="1" fill={0.03} tier="red" w={0.85} />
        {t > 19.14 && t < 19.7 ? Array.from({ length: 10 }, (_, i) => { const h = (t - 19.14) / 0.55; return <Ball key={i} r={0.07 + 0.09 * h} p={[Math.sin(i * 0.63) * (0.5 + 0.7 * h), 0.08 + 0.12 * h, 1.1 + Math.cos(i * 0.63) * (0.4 + 0.5 * h)]} c="#e8d4b0" op={0.8 * (1 - h)} />; }) : null}</Class> }; }
    case 9: { // BEING SCARED DRAINS YOUR BAR: a creak, and the number starts to run out
      const fear = spring(t - 20.1, 14, 7), dr = u01(t, 20.42, 21.55), num = Math.round(9000 - 760 * dr), jit = dr > 0 && dr < 1 ? Math.sin(t * 70) * 0.02 : 0, L = Math.floor(num / 1000) + "," + String(num % 1000).padStart(3, "0");
      return { mood: "bedroom", id, cam: cam([0.5, 1.9, 4.5], [0.2, 1.95, -0.8], 40, [0.25, 2.0, 3.5], [0.2, 2.02, -0.8], 40, ss(0, 1, u), shake(t, 0.02 * Math.max(0, ring(t - 20.1, 26, 7)))), node: <Bedroom><InBed t={t} fear={clamp(fear, 0, 1.3)} e={t < 20.1 ? "happy" : "shock"} blink={t < 20.08} yaw={t < 20.7 ? 0 : 0.55 * spring(t - 20.7, 13, 7) - 1.1 * spring(t - 21.2, 13, 7)} /><HP p={[0.2 + jit, 2.8, -0.5]} n={L} fill={Math.round((1 - 0.35 * dr) * 50) / 50} tier="gold" w={1.55 * (1 + 0.1 * ring(t - 20.42, 24, 6))} asp={5} />
        {t > 20.42 ? Array.from({ length: 14 }, (_, i) => { const h = ((t - 20.42) * 1.5 + i * 0.137) % 1, xe = 0.2 + 0.7 - 0.5 * dr; return <Bx key={i} s={[0.05, 0.05, 0.02]} p={[xe + 0.25 * Math.sin(i * 5) * h, 2.75 - 0.9 * h * h, -0.35]} r={[0, 0, i + h * 5]} c="#ffd23a" e={0.9} op={1 - h} />; }) : null}</Bedroom> }; }
    case 10: { // SO RICH PEOPLE PAY A GUY: cash flies over; the lamp clicks on
      const ent = spring(t - 21.92, 10, 7), on = t > 22.92 ? 1 : 0, sal = spring(t - 22.88, 15, 7), got = ring(t - 22.62, 20, 6);
      return { mood: "bedroom", id, cam: cam([-0.9, 1.5, 6.8], [-0.35, 1.35, 0.3], 40, [-0.7, 1.5, 6.0], [-0.4, 1.4, 0.4], 40, ss(0, 1, u)), node: <Bedroom><InBed t={t} fear={0.6} e={t < 22.6 ? "shock" : "curious"} yaw={-0.5} arm={Math.sin(u01(t, 22.1, 22.5) * Math.PI)} />
        <Sq x={-1.15} z={1.5} y={0} k={1 - 0.1 * got}><A p={at(lerp(-3.4, -1.15, ent), 0.05 * Math.abs(Math.sin(t * 16)) * (1 - u01(t, 22.1, 22.3)), 1.5, lerp(1.2, 0.25, u01(t, 22.1, 22.35)), { armL: 1.3 * u01(t, 22.25, 22.45), armR: 2.45 * sal, outR: 0.45 * sal, legL: 0.6 * Math.sin(t * 18) * (1 - u01(t, 22.0, 22.25)), legR: -0.6 * Math.sin(t * 18) * (1 - u01(t, 22.0, 22.25)), headPitch: -0.06 * sal, headYaw: 0.3 * (1 - sal) })} l={GUY} e={t > 22.88 ? "joy" : "happy"} blink={autoBlink(t, 4)} ground={0.04} /></Sq>
        {on ? <><Ball r={0.085} p={[-1.1, 1.61 + 0.02 * sal, 1.88]} c="#fff6c0" e={3} /><pointLight position={[-0.9, 1.75, 2.6]} color="#fff0b0" intensity={1.6} distance={5} /></> : null}
        {Array.from({ length: 6 }, (_, i) => { const h = u01(t, 22.22 + i * 0.05, 22.56 + i * 0.05), S: V3 = [-0.1, 1.95, -0.2], E: V3 = [-0.88, 1.0 + i * 0.045, 1.98]; return h > 0 ? <Bx key={i} s={[0.34, 0.035, 0.18]} p={[lerp(S[0], E[0], h), lerp(S[1], E[1], h) + 0.9 * h * (1 - h) * 2, lerp(S[2], E[2], h)]} r={[(1 - h) * 7 + 0.05, 0.3 + (1 - h) * 4, 0]} c="#5ad86a" /> : null; })}</Bedroom> }; }
    case 11: { // TO CHECK: he dives and slides under
      const f = u01(q, 0.04, 0.26), sl = 1 - Math.pow(1 - u01(q, 0.22, 0.48), 2), tilt = ss(0, 1, f) * 1.5, z = lerp(2.9, 2.35, f) - 0.95 * sl, y = lerp(at(0, 0, 0).y, 0.26, ss(0.3, 1, f)) + 0.45 * Math.sin(f * Math.PI);
      return { mood: "bedroom", id, cam: cam([-1.9, 1.3, 6.8], [0.0, 0.9, 0.9], 42, [-1.7, 1.0, 6.0], [0.05, 0.75, 0.8], 40, u, shake(t, 0.03 * Math.max(0, ring(q - 0.26, 30, 9)))), node: <Bedroom><InBed t={t} fear={0.8} e="shock" yaw={-0.2} /><group position={[0.15, y, z]} rotation={[0, Math.PI, 0]}><group rotation={[tilt, 0, 0]}><Blocky pose={{ ...base(0, 0, 0, 1, { armL: 2.9, armR: 2.9, headPitch: -0.9 * f, legL: 0.25 * Math.sin(t * 30), legR: -0.25 * Math.sin(t * 30) }), y: 0 }} look={GUY} emotion="happy" /></group></group>
        <Eyes p={[0.75, 0.33, 0.7]} k={q > 0.3 ? 1 : 0.05} r={0.06} /></Bedroom> }; }
    default: { // UNDER THE BED: from where IT is. He shines the light in, and the eyes open
      const sl = spring(q - 0.02, 12, 7), see = t > 23.92, v = ring(t - 23.92, 24, 6), open = spring(t - 23.74, 16, 7);
      return { mood: "bedroom", id, cam: cam([0.3, 0.3, -1.3], [0.1, 0.33, 1], 60, [0.25, 0.3, -1.05], [0.08, 0.35, 1], 57, ss(0, 1, u), shake(t, 0.03 * Math.max(0, v))), node: <Bedroom><Bx s={[8, 5, 0.1]} p={[0, 2.5, 4.4]} c="#3a2c70" /><pointLight position={[0.12, 0.3, -0.7]} color="#fff0b0" intensity={0.75} distance={4} /><Bx s={[2.0, 0.02, 2.7]} p={[0.2, 0.628, -0.1]} c="#5a3a2a" />
        <group position={[0.06, 0.26 + 0.03 * Math.max(0, v), 1.82 - 0.35 * sl + 0.3 * spring(t - 23.96, 12, 6)]} rotation={[0, Math.PI, 0]}><group rotation={[1.5, 0, 0]} scale={[1, 1 + 0.1 * v, 1]}><Blocky pose={{ ...base(0, 0, 0, 1, { armL: 2.75, armR: 2.6, outL: 0.45, outR: 0.4 + 0.3 * Math.max(0, v), headPitch: -1.35, headYaw: see ? 0 : 0.35 * Math.sin((t - 23.5) * 11) }), y: 0 }} look={GUY} emotion={see ? "shock" : "curious"} /></group></group>
        <Eyes p={[0.47, 0.5, 0.6]} k={open * (t > 24.1 && t < 24.17 ? 0.05 : 1)} r={0.055} /><Eyes p={[-0.2, 0.1, 0.5]} k={spring(t - 23.84, 16, 7) * (t > 24.02 && t < 24.08 ? 0.05 : 1)} r={0.032} /></Bedroom> }; }
  }
};
const CH = CAPS.filter((x) => x[0] > 9 && x[0] < 24.2).map(([a, b, w]) => ({ a, b, words: [w] }));
export const Part2: React.FC<{ sub?: number }> = ({ sub = 1 }) => {
  const f = useCurrentFrame(), tb = (P2_F0 + Math.floor(f / sub)) / 30 + 1e-6, t = tb + (f % sub) / (sub * 120), s = shotAt(t, tb);
  K.cur.cam = s.cam; K.cur.dy = 0;
  return (<AbsoluteFill style={{ background: "#000" }}><View mood={moodOf(s.mood, s.id, s.cam)} cam={s.cam} t={1.3 + tb} blur={0}>{s.node}</View>{s.over}<PopCaptions chunks={CH as never} t={tb} until={99} /></AbsoluteFill>);
};
