// Raccoons, dogs, and stacks of them in coats. Metres; a critter stands on y = 0, faces +z, is 0.75 m tall at s = 1.
import React from "react";
import * as THREE from "three";
import { geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Ball, Bx, Cyl, Text, Tube } from "./kit";

export type Mood = "happy" | "shock" | "sly" | "sad" | "joy";
export type Kind = "rac" | "gold" | "spot" | "black" | "poodle" | "tan";
const COL: Record<Kind, [string, string, string]> = { // fur, muzzle and belly, ears
  rac: ["#8d929e", "#f1efe9", "#5b606c"], gold: ["#e8a23c", "#ffe2ac", "#c47a22"], spot: ["#f6f1e6", "#ffffff", "#7a4524"],
  black: ["#2f3038", "#d99a5a", "#1c1d23"], poodle: ["#f3b6d2", "#ffe0ee", "#e88fba"], tan: ["#b8703c", "#f0c090", "#7a4220"],
};
export const SP = 0.62; // one critter standing on the head of the next
const arc = (up: boolean, R: number, t: number, p: V3, c: string, k: string) => <mesh key={k} geometry={geoOf(`arc${R}|${t}`, () => new THREE.TorusGeometry(R, t, 8, 20, Math.PI))} material={plastic(c)} position={p} rotation={[0, 0, up ? 0 : Math.PI]} />;

export const Cr: React.FC<{ p?: V3; yaw?: number; r?: V3; s?: number; k?: Kind; e?: Mood; arms?: [number, number]; iris?: string; head?: V3; tail?: boolean; children?: React.ReactNode; legs?: number }> =
  ({ p = [0, 0, 0], yaw = 0, r, s = 1, k = "rac", e = "happy", arms = [0.3, 0.3], iris = "#3a2a1c", head = [0, 0, 0], tail = true, children, legs = 0 }) => {
    const [fur, light, ear] = COL[k], rac = k === "rac", big = e === "shock" ? 1.22 : 1;
    return (
      <group position={p} rotation={r ?? [0, yaw, 0]} scale={s}>
        {[-1, 1].map((q) => <group key={q} position={[q * 0.1, 0.16, 0]} rotation={[q * legs, 0, 0]}><Bx s={[0.13, 0.17, 0.16]} p={[0, -0.075, 0.01]} c={rac ? "#3a3d47" : fur} round={0.04} /></group>)}
        <Bx s={[0.38, 0.3, 0.28]} p={[0, 0.28, 0]} c={fur} round={0.08} /><Bx s={[0.24, 0.24, 0.03]} p={[0, 0.27, 0.135]} c={light} round={0.015} />
        {[-1, 1].map((q, i) => <group key={`a${q}`} position={[q * 0.2, 0.38, 0.02]} rotation={[-arms[i], 0, q * 0.22]}><Bx s={[0.1, 0.24, 0.11]} p={[q * 0.02, -0.1, 0]} c={fur} round={0.04} /><Ball r={0.065} p={[q * 0.02, -0.23, 0.01]} c={rac ? "#2c2e37" : light} /></group>)}
        {tail ? (rac ? [0, 1, 2, 3, 4].map((i) => <Ball key={`t${i}`} r={0.1 - Math.abs(i - 2) * 0.006} s={[1, 0.8, 1]} p={[0.16 + i * 0.045, 0.2 + i * 0.1, -0.2 - Math.sin(i * 0.7) * 0.07]} c={i % 2 ? "#23252d" : "#9ca1ad"} />)
          : <Tube r={0.035} c={k === "spot" ? "#7a4524" : fur} pts={[[0, 0.22, -0.13], [0.12, 0.34, -0.24], [0.2, 0.52, -0.2]]} />) : null}
        <group position={[0, 0.57, 0.02]} rotation={head}>
          <Bx s={[0.5, 0.34, 0.36]} p={[0, 0, 0]} c={fur} round={0.09} />
          {rac ? (<><Bx s={[0.515, 0.13, 0.36]} p={[0, 0.02, 0.012]} c="#20222a" round={0.05} />{[-1, 1].map((q) => <Bx key={q} s={[0.17, 0.05, 0.03]} p={[q * 0.13, 0.115, 0.178]} r={[0, 0, e === "sad" || e === "shock" ? -q * 0.3 : e === "sly" ? q * 0.3 : q * -0.08]} c="#f6f4ee" round={0.012} />)}<Bx s={[0.07, 0.15, 0.02]} p={[0, 0.09, 0.178]} c="#5b606c" round={0.008} />
            {[-1, 1].map((q) => <React.Fragment key={`e${q}`}><Ball r={0.09} s={[1, 1, 0.5]} p={[q * 0.19, 0.18, -0.02]} c={ear} /><Ball r={0.055} s={[1, 1, 0.5]} p={[q * 0.19, 0.18, 0.012]} c="#f3c9cf" /></React.Fragment>)}</>)
            : k === "black" ? [-1, 1].map((q) => <mesh key={q} geometry={geoOf("dogear", () => new THREE.ConeGeometry(0.09, 0.24, 4))} material={plastic(ear)} position={[q * 0.17, 0.24, 0]} rotation={[0, 0.78, 0]} castShadow />)
            : k === "poodle" ? [[-0.29, 0.02], [0.29, 0.02], [-0.13, 0.2], [0.13, 0.2], [0, 0.26]].map(([x, y], i) => <Ball key={i} r={0.125} p={[x, y, -0.02]} c={ear} />)
            : [-1, 1].map((q) => <Bx key={q} s={[0.09, k === "tan" ? 0.36 : 0.27, 0.17]} p={[q * 0.285, -0.02, 0]} r={[0, 0, q * 0.12]} c={ear} round={0.04} />)}
          {k === "spot" ? <Bx s={[0.2, 0.2, 0.02]} p={[0.13, 0.05, 0.176]} c="#7a4524" round={0.01} /> : null}
          <Bx s={[0.24, 0.14, rac ? 0.12 : 0.17]} p={[0, -0.09, 0.2]} c={light} round={0.05} /><Ball r={0.042} s={[1.2, 0.85, 0.9]} p={[0, -0.03, rac ? 0.265 : 0.29]} c="#14141a" />
          {[-1, 1].map((q) => e === "joy" ? arc(true, 0.045, 0.013, [q * 0.13, 0.01, 0.2], rac ? "#ffffff" : "#17161c", `j${q}`) : (
            <React.Fragment key={`y${q}`}><Ball r={0.062 * big} s={[1, e === "sly" ? 0.62 : 1, 0.35]} p={[q * 0.13, 0.02, 0.188]} c="#ffffff" /><Ball r={0.04 * (e === "shock" ? 0.75 : 1)} s={[1, e === "sly" ? 0.8 : 1, 0.35]} p={[q * 0.125, 0.018, 0.206]} c={iris} /><Ball r={0.022} s={[1, 1, 0.35]} p={[q * 0.125, 0.018, 0.218]} c="#0c0c10" /><Ball r={0.011} p={[q * 0.125 + 0.017, 0.036, 0.222]} c="#ffffff" /></React.Fragment>))}
          {e === "shock" || e === "joy" ? <Ball r={0.05} s={[1, e === "shock" ? 1.1 : 0.75, 0.5]} p={[0, -0.12, rac ? 0.255 : 0.28]} c="#b8203a" /> : arc(e === "sad", 0.035, 0.009, [0, e === "sad" ? -0.135 : -0.1, rac ? 0.262 : 0.287], "#17161c", "m")}
          {!rac && e !== "sad" && e !== "shock" ? <Bx s={[0.07, 0.1, 0.03]} p={[0.03, -0.18, 0.275]} c="#ff7a94" round={0.012} /> : null}
          {children}
        </group>
      </group>);
  };

/** the mayor's hat and mustache, in a critter head's frame */
export const MayorWear: React.FC<{ hat?: boolean }> = ({ hat = true }) => (<>
  {hat ? <group position={[0.03, 0.17, 0]} rotation={[0, 0, -0.1]}><Cyl r={0.27} h={0.035} p={[0, 0, 0]} c="#17543f" /><Cyl r={0.19} r2={0.165} h={0.3} p={[0, 0.16, 0]} c="#17543f" /><Cyl r={0.172} r2={0.17} h={0.07} p={[0, 0.05, 0]} c="#ffc81a" /></group> : null}
  {[-1, 1].map((q) => <Ball key={q} r={0.07} s={[1.5, 0.55, 0.6]} p={[q * 0.085, -0.085, 0.275]} c="#fff6e4" />)}</>);
const CAMEL = "#c98d4a", CAMEL2 = "#a86f33";
/** the mayor: three coat parts, one per raccoon, so he bends in two places. gap = the middle one is out */
export const Mayor: React.FC<{ p: V3; yaw?: number; bend?: [number, number]; e?: Mood; arms?: [number, number]; s?: number; peek?: Mood; gap?: number; hat?: boolean; head?: V3 }> = ({ p, yaw = 0, bend = [0.05, -0.06], e = "happy", arms = [0.3, 0.3], s = 1, peek, gap = 0, hat, head }) => {
  const seg = (w: number, h: number, b: boolean) => (<><Bx s={[w, h, 0.52]} p={[0, h / 2, 0]} c={CAMEL} round={0.09} /><Bx s={[0.025, h * 0.94, 0.02]} p={[0, h / 2, 0.262]} c={CAMEL2} round={0.005} />{[0.28, 0.72].map((q) => <Ball key={q} r={0.04} s={[1, 1, 0.5]} p={[0.11, h * q, 0.268]} c="#3a2412" />)}{b ? <Bx s={[w + 0.03, 0.1, 0.55]} p={[0, 0.03, 0]} c={CAMEL2} round={0.03} /> : null}</>);
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={s}>
      {[-1, 1].map((q) => <Bx key={q} s={[0.17, 0.14, 0.24]} p={[q * 0.16, 0.07, 0.05]} c="#2c2e37" round={0.05} />)}
      {[0, 1, 2, 3].map((i) => <Ball key={i} r={0.1} s={[1, 0.8, 1]} p={[0.36 + i * 0.09, 0.14 + i * 0.09, -0.16]} c={i % 2 ? "#23252d" : "#9ca1ad"} />)}
      <group position={[0, 0.12, 0]}>{seg(0.86, 0.58, false)}
        <group position={[0, 0.56 + gap, 0]} rotation={[0, 0, bend[0]]}>
          {gap ? null : seg(0.8, 0.56, true)}
          {peek && !gap ? (<group position={[0, 0.27, 0.13]}><Ball r={0.3} s={[1, 0.84, 0.2]} p={[0, 0, 0.1]} c="#1a120c" /><Cr p={[0, -0.36, 0.14]} s={0.72} e={peek} arms={[0.2, 0.2]} tail={false} /></group>) : null}
          <group position={[0, gap ? 0 : 0.54, 0]} rotation={[0, 0, bend[1]]}>{seg(0.76, 0.52, true)}
            <Bx s={[0.13, 0.78, 0.03]} p={[0, 0.25, 0.275]} r={[0, 0, 0.75]} c="#d8233f" round={0.01} /><Text p={[0, 0.25, 0.293]} r={[0, 0, -0.82]} w={0.5} h={0.12} lines={["MAYOR"]} fg="#ffe9a0" px={430} />
            {[-1, 1].map((q, i) => <group key={q} position={[q * 0.42, 0.44, 0]} rotation={[-arms[i], 0, q * 0.25]}><Bx s={[0.22, 0.52, 0.26]} p={[q * 0.04, -0.2, 0]} c={CAMEL} round={0.07} /><Bx s={[0.235, 0.08, 0.275]} p={[q * 0.04, -0.42, 0]} c={CAMEL2} round={0.03} /><Ball r={0.09} p={[q * 0.04, -0.52, 0]} c="#2c2e37" /></group>)}
            {[-1, 1].map((q) => <Bx key={`c${q}`} s={[0.32, 0.13, 0.5]} p={[q * 0.2, 0.52, 0.03]} r={[0, 0, q * 0.3]} c={CAMEL2} round={0.04} />)}
            <Cr p={[0, 0.16, 0.02]} s={1.05} e={e} arms={[0, 0]} tail={false} head={head}><MayorWear hat={hat} /></Cr>
          </group></group></group>
    </group>);
};
/** a coat thrown open on a stack: critters bottom to top, each with its own mood; wear goes on the top head */
export const Open: React.FC<{ p: V3; yaw?: number; s?: number; k: Kind[]; e: Mood[]; coat: string; dark: string; wear?: React.ReactNode; irises?: string; arms?: [number, number][]; sway?: number }> = ({ p, yaw = 0, s = 1, k, e, coat, dark, wear, irises, arms = [], sway = 0.05 }) => {
  const H = k.length * SP + 0.02;
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={s}>
      <Bx s={[0.8, H - 0.12, 0.05]} p={[0, H / 2 + 0.02, -0.34]} c={dark} round={0.02} />
      {[-1, 1].map((q) => <group key={q} position={[q * 0.4, 0, -0.32]} rotation={[0, -q * 1.02, 0]}><Bx s={[0.52, H - 0.12, 0.05]} p={[q * 0.26, H / 2 + 0.02, 0]} c={coat} round={0.02} />{Array.from({ length: k.length + 1 }, (_, i) => <Ball key={i} r={0.035} s={[1, 1, 0.5]} p={[q * 0.45, 0.25 + (i * (H - 0.5)) / k.length, 0.035]} c="#ffe9a0" />)}</group>)}
      {k.map((n, i) => <Cr key={i} p={[Math.sin(i * 2 + 1) * sway, i * SP, 0]} k={n} e={e[i]} iris={irises} arms={arms[i] ?? [0.4, 0.4]} tail={false}>{i === k.length - 1 ? wear : null}</Cr>)}
    </group>);
};
/** a rope net bulging round what is in it, hung from a pole */
export const Net: React.FC<{ p: V3; r?: number; sy?: number; children?: React.ReactNode }> = ({ p, r = 1, sy = 1, children }) => (
  <group position={p}>{Array.from({ length: 7 }, (_, i) => <mesh key={i} geometry={geoOf("netr", () => new THREE.TorusGeometry(1, 0.014, 6, 48))} material={plastic("#f4e6c0", { rough: 0.9 })} rotation={[0, (i / 7) * Math.PI, 0]} scale={[r, r * sy, r]} />)}
    {[-0.75, -0.45, -0.1, 0.25, 0.58, 0.84].map((y, i) => <mesh key={`h${i}`} geometry={geoOf("netr", () => new THREE.TorusGeometry(1, 0.014, 6, 48))} material={plastic("#f4e6c0", { rough: 0.9 })} position={[0, y * r * sy, 0]} rotation={[Math.PI / 2, 0, 0]} scale={r * Math.sqrt(1 - y * y)} />)}{children}</group>
);
