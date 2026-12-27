// Raccoons, dogs, and stacks of them in coats. Metres; a critter stands on y = 0, faces +z, is 0.75 m tall at s = 1.
import React from "react";
import * as THREE from "three";
import { geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Ball, Bx, Cyl, Text, Tube } from "./kit";
import { COATS } from "./cast";
import { CLK } from "./clock";
import { autoBlink } from "../library/acting";
import { Coat, OpenCoat, Sleeve, spine } from "./cloth";

export type Mood = "happy" | "shock" | "sly" | "sad" | "joy";
export type Kind = "rac" | "gold" | "spot" | "black" | "poodle" | "tan";
const COL: Record<Kind, [string, string, string]> = { // fur, muzzle and belly, ears
  rac: ["#8d929e", "#f1efe9", "#5b606c"], gold: ["#e8a23c", "#ffe2ac", "#c47a22"], spot: ["#f6f1e6", "#ffffff", "#7a4524"],
  black: ["#2f3038", "#d99a5a", "#1c1d23"], poodle: ["#f3b6d2", "#ffe0ee", "#e88fba"], tan: ["#b8703c", "#f0c090", "#7a4220"],
};
export const SP = 0.62; // one critter standing on the head of the next
const arc = (up: boolean, R: number, t: number, p: V3, c: string, k: string) => <mesh key={k} geometry={geoOf(`arc${R}|${t}`, () => new THREE.TorusGeometry(R, t, 8, 20, Math.PI))} material={plastic(c)} position={p} rotation={[0, 0, up ? 0 : Math.PI]} />;

export const Cr: React.FC<{ p?: V3; yaw?: number; r?: V3; s?: number; k?: Kind; e?: Mood; arms?: [number, number]; iris?: string; head?: V3; tail?: boolean; children?: React.ReactNode; legs?: number; bare?: boolean; sd?: number }> =
  ({ p = [0, 0, 0], yaw = 0, r, s = 1, k = "rac", e = "happy", arms: arms0 = [0.3, 0.3], iris = "#3a2a1c", head: hd = [0, 0, 0], tail = true, children, legs = 0, bare, sd }) => {
    // idle: the head drifts, the arms breathe, the tail sways, the eyes blink (all zero at T = 0, the storyboard)
    const T = CLK.T, q0 = sd ?? p[0] * 7 + p[2] * 3 + k.length, on = T > 0 ? 1 : 0, W = (f: number, a: number, o = 0) => on * a * Math.sin(T * f + q0 + o);
    const head: V3 = [hd[0] + W(2.3, 0.05), hd[1] + W(1.3, 0.09, 1), hd[2] + W(1.7, 0.05, 2)], arms: [number, number] = [arms0[0] + W(3.1, 0.07), arms0[1] + W(2.8, 0.07, 1)], shut = on > 0 && e !== "joy" && e !== "shock" && autoBlink(T, 3 + Math.abs(q0));
    const say = CLK.mouth && CLK.cr.some((n) => Math.abs(n - q0) < 0.01) ? CLK.mouth : 0; const [fur, light, ear] = COL[k], rac = k === "rac", big = e === "shock" ? 1.22 : 1;
    return (
      <group position={p} rotation={r ?? [0, yaw, 0]} scale={s}>
        {bare ? null : (<>
        {[-1, 1].map((q) => <group key={q} position={[q * 0.1, 0.16, 0]} rotation={[q * legs, 0, 0]}><Bx s={[0.13, 0.17, 0.16]} p={[0, -0.075, 0.01]} c={rac ? "#3a3d47" : fur} round={0.04} /></group>)}
        <Bx s={[0.38, 0.3, 0.28]} p={[0, 0.28, 0]} c={fur} round={0.08} /><Ball r={0.12} s={[1.0, 1.12, 0.42]} p={[0, 0.27, 0.112]} c={light} />
        {[-1, 1].map((q, i) => <group key={`a${q}`} position={[q * 0.2, 0.38, 0.02]} rotation={[-arms[i], 0, q * 0.22]}><Bx s={[0.1, 0.24, 0.11]} p={[q * 0.02, -0.1, 0]} c={fur} round={0.04} /><Ball r={0.065} p={[q * 0.02, -0.23, 0.01]} c={rac ? "#2c2e37" : light} /></group>)}
        {tail ? (rac ? [0, 1, 2, 3, 4].map((i) => <Ball key={`t${i}`} r={0.1 - Math.abs(i - 2) * 0.006} s={[1, 0.8, 1]} p={[0.16 + i * 0.045 + W(5, 0.012 * i), 0.2 + i * 0.1, -0.2 - Math.sin(i * 0.7) * 0.07]} c={i % 2 ? "#23252d" : "#9ca1ad"} />)
          : <Tube r={0.035} c={k === "spot" ? "#7a4524" : fur} pts={[[0, 0.22, -0.13], [0.12, 0.34, -0.24], [0.2, 0.52, -0.2]]} />) : null}
        </>)}
        <group position={[0, 0.57, 0.02]} rotation={head}>
          <Bx s={[0.5, 0.34, 0.36]} p={[0, 0, 0]} c={fur} round={0.09} />
          {rac ? (<><Bx s={[0.515, 0.13, 0.36]} p={[0, 0.02, 0.012]} c="#20222a" round={0.05} />{[-1, 1].map((q) => <Bx key={q} s={[0.17, 0.05, 0.03]} p={[q * 0.13, 0.115, 0.178]} r={[0, 0, e === "sad" || e === "shock" ? -q * 0.3 : e === "sly" ? q * 0.3 : q * -0.08]} c="#f6f4ee" round={0.012} />)}<Bx s={[0.07, 0.15, 0.02]} p={[0, 0.09, 0.178]} c="#5b606c" round={0.008} />
            {[-1, 1].map((q) => <React.Fragment key={`e${q}`}><Ball r={0.09} s={[1, 1, 0.5]} p={[q * 0.19, 0.18, -0.02]} c={ear} /><Ball r={0.055} s={[1, 1, 0.5]} p={[q * 0.19, 0.18, 0.012]} c="#f3c9cf" /></React.Fragment>)}</>)
            : k === "black" ? [-1, 1].map((q) => <mesh key={q} geometry={geoOf("dogear", () => new THREE.ConeGeometry(0.09, 0.24, 4))} material={plastic(ear)} position={[q * 0.17, 0.24, 0]} rotation={[0, 0.78, 0]} castShadow />)
            : k === "poodle" ? [[-0.29, 0.02], [0.29, 0.02], [-0.13, 0.2], [0.13, 0.2], [0, 0.26]].map(([x, y], i) => <Ball key={i} r={0.125} p={[x, y, -0.02]} c={ear} />)
            : [-1, 1].map((q) => <Bx key={q} s={[0.09, k === "tan" ? 0.36 : 0.27, 0.17]} p={[q * 0.285, -0.02, 0]} r={[0, 0, q * 0.12]} c={ear} round={0.04} />)}
          {k === "spot" ? <Bx s={[0.2, 0.2, 0.02]} p={[0.13, 0.05, 0.176]} c="#7a4524" round={0.01} /> : null}
          <Bx s={[0.24, 0.14, rac ? 0.12 : 0.17]} p={[0, -0.09, 0.2]} c={light} round={0.05} /><Ball r={0.042} s={[1.2, 0.85, 0.9]} p={[0, -0.03, rac ? 0.265 : 0.29]} c="#14141a" />
          {[-1, 1].map((q) => e === "joy" ? arc(true, 0.045, 0.013, [q * 0.13, 0.01, 0.2], rac ? "#ffffff" : "#17161c", `j${q}`) : shut ? <Bx key={`b${q}`} s={[0.11, 0.016, 0.02]} p={[q * 0.13, 0.015, 0.2]} c={rac ? "#ffffff" : "#17161c"} round={0.006} /> : (
            <React.Fragment key={`y${q}`}><Ball r={0.062 * big} s={[1, e === "sly" ? 0.62 : 1, 0.35]} p={[q * 0.13, 0.02, 0.188]} c="#ffffff" /><Ball r={0.04 * (e === "shock" ? 0.75 : 1)} s={[1, e === "sly" ? 0.8 : 1, 0.35]} p={[q * 0.125, 0.018, 0.206]} c={iris} /><Ball r={0.022} s={[1, 1, 0.35]} p={[q * 0.125, 0.018, 0.218]} c="#0c0c10" /><Ball r={0.011} p={[q * 0.125 + 0.017, 0.036, 0.222]} c="#ffffff" /></React.Fragment>))}
          {say ? <Ball r={0.052} s={[1.1, 0.25 + say * 0.33, 0.5]} p={[0, -0.12, rac ? 0.255 : 0.28]} c="#a01830" /> : e === "shock" || e === "joy" ? <Ball r={0.05} s={[1, e === "shock" ? 1.1 : 0.75, 0.5]} p={[0, -0.12, rac ? 0.255 : 0.28]} c="#b8203a" /> : arc(e === "sad", 0.035, 0.009, [0, e === "sad" ? -0.135 : -0.1, rac ? 0.262 : 0.287], "#17161c", "m")}
          {!rac && e !== "sad" && e !== "shock" ? <Bx s={[0.07, 0.1, 0.03]} p={[0.03, -0.18, 0.275]} c="#ff7a94" round={0.012} /> : null}
          {children}
        </group>
      </group>);
  };

/** the mayor's hat and mustache, in a critter head's frame */
const qz = (x: number, d = 0.006) => Math.round(x / d) * d;
export const MayorWear: React.FC<{ hat?: boolean }> = ({ hat = true }) => (<>
  {hat ? <group position={[0.03, 0.17, 0]} rotation={[0, 0, -0.1]}><Cyl r={0.27} h={0.035} p={[0, 0, 0]} c="#17543f" /><Cyl r={0.19} r2={0.165} h={0.3} p={[0, 0.16, 0]} c="#17543f" /><Cyl r={0.172} r2={0.17} h={0.07} p={[0, 0.05, 0]} c="#ffc81a" /></group> : null}
  {[-1, 1].map((q) => <Ball key={q} r={0.07} s={[1.5, 0.55, 0.6]} p={[q * 0.085, -0.085, 0.275]} c="#fff6e4" />)}</>);
/** the mayor: one long coat on three raccoons, bent at two joints. gap = the middle one is out: the top one hangs in
 * the air in half a coat and the bottom one stares out of the other half */
const MK = 0.4, MC = COATS.mayor;
export const Mayor: React.FC<{ p: V3; yaw?: number; bend?: [number, number]; e?: Mood; arms?: [number, number]; s?: number; peek?: Mood; gap?: number; hat?: boolean; head?: V3; peekK?: number }> = ({ p, yaw = 0, bend: b0 = [0.05, -0.06], e = "happy", arms = [0.3, 0.3], s = 1, peek, gap: g0 = 0, hat, head, peekK = 1 }) => {
  const w0 = CLK.T > 0 ? 1 : 0, bend: [number, number] = [qz(b0[0] + w0 * 0.025 * Math.sin(CLK.T * 1.9)), qz(b0[1] + w0 * 0.03 * Math.sin(CLK.T * 1.5 + 1))], gap = qz(g0, 0.01);
  const S = spine(0.68, 1.22, bend[0], bend[1]), T = S.at(1.7), id = `my${bend}${gap}`;
  const up = gap ? 0.56 + gap - 0.54 : 0, lift = (q: number) => (gap ? up : 0) + q;
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={s}>
      {[-1, 1].map((q) => <Bx key={q} s={[0.17, 0.14, 0.24]} p={[q * 0.16, 0.07, 0.05]} c="#2c2e37" round={0.05} />)}
      {[0, 1, 2, 3, 4].map((i) => <Ball key={i} r={0.115 - Math.abs(i - 2) * 0.008} s={[1, 0.85, 1]} p={[0.4 + i * 0.085, 0.16 + w0 * 0.02 * i * Math.sin(CLK.T * 5) + i * i * 0.022 + i * 0.03, -0.2]} c={i % 2 ? "#23252d" : "#9ca1ad"} />)}
      {gap ? (<>
        <Coat {...MC} k={MK} id={id} lapel={false} collar={false} n={2} rows={[[1.42, 0.96, 0.6], [1.3, 1.0, 0.64], [0.8, 1.08, 0.72], [0.28, 1.2, 0.86]]} pockets={false} />
        <Ball r={0.36} s={[1.02, 0.12, 0.64]} p={[0, 0.56, 0]} c="#241810" /><Cr p={[0, 0.22, 0.04]} s={1.05} e="shock" arms={gap < 0.3 ? [2.9, 2.9] : [0.2, 0.2]} tail={false} />
        <group position={[0, lift(0), 0]} rotation={[0, 0, bend[1]]}><Coat {...MC} k={MK} id={`${id}u`} n={2} sash pockets={false} rows={[[4.42, 0.72, 0.42], [4.2, 0.98, 0.58], [3.5, 1.02, 0.68], [2.9, 1.24, 0.86]]} />
          {[-1, 1].map((q) => <Bx key={q} s={[0.13, 0.17, 0.16]} p={[q * 0.11, 1.09, 0.02]} c="#3a3d47" round={0.04} />)}</group></>)
        : <Coat {...MC} k={MK} id={id} warp={S.warp} n={6} sash rows={[[4.42, 0.72, 0.42], [4.2, 0.98, 0.58], [3.6, 1.07, 0.72], [3.05, 0.92, 0.62], [2.4, 1.1, 0.76], [1.7, 0.95, 0.66], [1.0, 1.13, 0.8], [0.26, 1.28, 0.92]]} />}
      {peek && !gap ? (<group position={[S.at(0.94).x, 0.95, 0.2]} scale={[1, peekK, 1]}><Ball r={0.27} s={[1, 0.86, 0.35]} p={[0, 0, 0.03]} c="#1a120c" /><Cr p={[0, -0.57, 0.0]} s={0.98} e={peek} bare tail={false} /></group>) : null}
      <group position={gap ? [0, lift(1.7), 0] : [T.x, T.y, 0]} rotation={[0, 0, gap ? bend[1] : T.a]}>
        {[-1, 1].map((q, i) => <group key={q} position={[q * 0.42, -0.13, 0]} rotation={[-arms[i] + w0 * 0.05 * Math.sin(CLK.T * 2.2 + i), 0, q * 0.25]}><Sleeve c={MC.c} d={MC.d} bt={MC.bt} k={0.255} hand="#2c2e37" len={1.7} /></group>)}
        <Text p={[-0.06, -0.25, 0.4]} r={[-0.05, 0.02, -0.78]} w={0.52} h={0.13} lines={["MAYOR"]} fg="#ffe9a0" px={430} />
        <Cr p={[0, -0.34, 0.02]} sd={5} s={1.05} e={e} arms={[0, 0]} tail={false} head={head} bare><MayorWear hat={hat} /></Cr>
      </group>
    </group>);
};
/** a coat thrown open on a stack: critters bottom to top, each with its own mood; wear goes on the top head */
export const Open: React.FC<{ p: V3; yaw?: number; s?: number; k: Kind[]; e: Mood[]; coat: string; dark: string; wear?: React.ReactNode; irises?: string; arms?: [number, number][]; sway?: number; lining?: [string, string]; inside?: React.ReactNode; heads?: V3[] }> = ({ p, yaw = 0, s = 1, k, e, coat, dark, wear, irises, arms = [], sway = 0.03, lining = ["#ffe6b8", "#ffd08a"], inside, heads }) => {
  const H = (k.length - 1) * SP + 0.47;
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={s}>
      <OpenCoat H={H} c={coat} d={dark} lining={lining} bt="#ffe9a0" hand={k[k.length - 1] === "rac" ? "#2c2e37" : COL[k[k.length - 1]][0]} />{inside}
      {k.map((n, i) => <Cr key={i} sd={i * 2.1 + 1} head={heads?.[i]} p={[Math.sin(i * 2 + 1) * sway + (CLK.T > 0 ? 0.02 * i * Math.sin(CLK.T * 2.1 + i) : 0), i * SP, 0.03]} k={n} e={e[i]} iris={irises} arms={arms[i] ?? [0.4, 0.4]} tail={false}>{i === k.length - 1 ? wear : null}</Cr>)}
    </group>);
};
/** a rope net bulging round what is in it, hung from a pole */
export const Net: React.FC<{ p: V3; r?: number; sy?: number; children?: React.ReactNode }> = ({ p, r = 1, sy = 1, children }) => (
  <group position={p}>{Array.from({ length: 7 }, (_, i) => <mesh key={i} geometry={geoOf("netr", () => new THREE.TorusGeometry(1, 0.014, 6, 48))} material={plastic("#f4e6c0", { rough: 0.9 })} rotation={[0, (i / 7) * Math.PI, 0]} scale={[r, r * sy, r]} />)}
    {[-0.75, -0.45, -0.1, 0.25, 0.58, 0.84].map((y, i) => <mesh key={`h${i}`} geometry={geoOf("netr", () => new THREE.TorusGeometry(1, 0.014, 6, 48))} material={plastic("#f4e6c0", { rough: 0.9 })} position={[0, y * r * sy, 0]} rotation={[Math.PI / 2, 0, 0]} scale={r * Math.sqrt(1 - y * y)} />)}{children}</group>
);
