// Sets and props of "Your Imaginary Friend Retires" that the studio did not have yet: the classroom, the automatic
// door, Mom's lit window, the girl's room, the night road, Canada; the suitcase, the sofa friend, soup, cake, signs.
import { Blades } from "../blocky/Blades";
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Tree } from "../blocky/World";
import { NightHouse, NightStreet } from "../library/places";
import { textTex } from "../library/props";
import { Ball, Bx, Card, Cyl, planks, wallpaper, Window } from "./home";

const Floor: React.FC<{ w: number; d: number; z: number }> = ({ w, d, z }) => (
  <mesh geometry={geoOf(`fl${w}|${d}`, () => new THREE.PlaneGeometry(w, d))} material={plastic("#ffffff", { map: planks(), rough: 0.55 })} position={[0, 0, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
);
const Glow: React.FC<{ p: V3; s: number; c: string; op?: number }> = ({ p, s, c, op = 0.35 }) => (
  <mesh geometry={geoOf("glowBall", () => new THREE.SphereGeometry(1, 14, 10))} material={plastic(c, { transparent: true, opacity: op, rough: 1, emissive: c, ei: 0.3 })} position={p} scale={s} />
);
// ------------------------------------------------------------------ props
export const Suitcase: React.FC<{ p: V3; yaw?: number; tag?: string; c?: string; s?: number; tilt?: number }> = ({ p, yaw = 0, tag, c = "#b8682e", s = 1, tilt = 0 }) => (
  <group position={p} rotation={[tilt, yaw, 0]} scale={s}>
    <Bx s={[0.56, 0.38, 0.17]} p={[0, -0.24, 0]} c={c} round={0.045} rough={0.5} />
    {[-0.17, 0.17].map((x) => <Bx key={x} s={[0.05, 0.4, 0.185]} p={[x, -0.24, 0]} c="#6a3414" round={0.01} />)}
    {[-0.17, 0.17].map((x) => <Bx key={`b${x}`} s={[0.06, 0.05, 0.02]} p={[x, -0.13, 0.095]} c="#ffd23a" rough={0.25} />)}
    <Bx s={[0.2, 0.035, 0.04]} p={[0, 0, 0]} c="#6a3414" round={0.015} />
    {[-0.09, 0.09].map((x) => <Bx key={`h${x}`} s={[0.03, 0.06, 0.04]} p={[x, -0.03, 0]} c="#6a3414" />)}
    {tag ? <Card tex={textTex(`tag${tag}`, [tag], { w: 320, h: 170, bg: "#fff8e4", fg: "#1a1420", px: 112, border: "#d8c49a" })} w={0.27} h={0.143} p={[0, -0.25, 0.098]} /> : null}
  </group>
);
/** an open suitcase on a table: lid up, things inside */
export const OpenCase: React.FC<{ p: V3; c?: string; children?: React.ReactNode }> = ({ p, c = "#b8682e", children }) => (
  <group position={p}>
    <Bx s={[0.86, 0.14, 0.48]} p={[0, 0.07, 0]} c={c} round={0.03} />
    <Bx s={[0.8, 0.02, 0.42]} p={[0, 0.142, 0]} c="#ffe0c0" round={0.005} />
    <Bx s={[0.86, 0.48, 0.09]} p={[0, 0.36, -0.29]} r={[-0.22, 0, 0]} c={c} round={0.03} />
    <Bx s={[0.78, 0.4, 0.02]} p={[0, 0.36, -0.238]} r={[-0.22, 0, 0]} c="#ffe0c0" round={0.005} />
    {children}
  </group>
);
export const Soup: React.FC<{ p: V3; t: number; s?: number; steam?: boolean }> = ({ p, t, s = 1, steam = true }) => (
  <group position={p} scale={s}>
    <Cyl r={0.15} r2={0.09} h={0.1} p={[0, 0.05, 0]} c="#f8f4ec" seg={28} rough={0.3} />
    <Cyl r={0.135} h={0.012} p={[0, 0.099, 0]} c="#ff7a1a" seg={28} rough={0.2} e={0.25} />
    {[0, 1, 2].map((i) => <Ball key={i} r={0.02} p={[0.06 * Math.cos(i * 2.1), 0.108, 0.06 * Math.sin(i * 2.1)]} c={["#4aa03a", "#ffd23a", "#4aa03a"][i]} />)}
    {(steam ? [0, 1, 2, 3] : []).map((i) => { const u = (t * 0.5 + i * 0.25) % 1; return <Glow key={i} p={[0.05 * Math.sin(u * 6 + i), 0.16 + 0.34 * u, 0]} s={0.03 + 0.05 * u} c="#ffffff" op={0.4} />; })}
  </group>
);
export const Plate: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl r={0.17} r2={0.12} h={0.025} p={[0, 0.012, 0]} c="#ffffff" seg={28} rough={0.3} />
    <Ball r={0.07} p={[-0.03, 0.05, 0]} s={[1.2, 0.7, 1]} c="#c8742e" />
    {[0, 1, 2, 3].map((i) => <Ball key={i} r={0.02} p={[0.08 + 0.02 * (i % 2), 0.035, -0.04 + i * 0.028]} c="#4ab03a" />)}
    <Bx s={[0.02, 0.012, 0.2]} p={[0.23, 0.006, 0]} c="#c8ccd4" rough={0.25} /><Bx s={[0.02, 0.012, 0.2]} p={[-0.23, 0.006, 0]} c="#c8ccd4" rough={0.25} />
  </group>
);
export const Cake: React.FC<{ p: V3; t: number; s?: number; n?: number }> = ({ p, t, s = 1, n = 3 }) => (
  <group position={p} scale={s}>
    <Cyl r={0.24} h={0.02} p={[0, 0.01, 0]} c="#ffffff" seg={32} rough={0.3} />
    <Cyl r={0.2} h={0.13} p={[0, 0.085, 0]} c="#ff7ab0" seg={32} rough={0.4} />
    <Cyl r={0.205} h={0.03} p={[0, 0.155, 0]} c="#ffffff" seg={32} rough={0.3} />
    {Array.from({ length: 10 }, (_, i) => <Ball key={i} r={0.022} p={[0.18 * Math.cos(i * 0.628), 0.175, 0.18 * Math.sin(i * 0.628)]} c="#ff3a6a" />)}
    {Array.from({ length: n }, (_, i) => { const x = (i - (n - 1) / 2) * 0.09; return <group key={i}><Cyl r={0.012} h={0.1} p={[x, 0.22, 0]} c={["#2a8ae8", "#ffd23a", "#3fbf5a"][i % 3]} seg={8} /><Ball r={0.018} p={[x, 0.29 + 0.004 * Math.sin(t * 19 + i), 0]} s={[0.9, 1.6, 0.9]} c="#ffb020" e={2.4} /></group>; })}
  </group>
);
export const Sandwich: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s} rotation={[0.15, 0.3, 0]}>
    {[["#e8b878", 0, 0.05, 0.3], ["#5ac04a", 0.04, 0.025, 0.34], ["#ffd04a", 0.065, 0.02, 0.32], ["#ff6a5a", 0.09, 0.025, 0.3], ["#e8b878", 0.13, 0.06, 0.3]].map(([c, y, h, w], i) => <Bx key={i} s={[w as number, h as number, w as number]} p={[0, y as number, 0]} c={c as string} round={0.02} />)}
  </group>
);
const sofaFace = (f: "happy" | "sad" | "smug") => canvasTexture(`sofaFace|${f}`, 512, 256, (g, W, H) => {
  g.clearRect(0, 0, W, H); g.lineCap = "round";
  for (const [k, x, y, q] of [[-1, W / 2 - 104, 108, 1], [1, W / 2 + 104, 108, 1], [0, W / 2, 62, 0.8]]) {
    g.save(); g.translate(x, y); g.scale(q, q); g.translate(-x, -y);
    g.fillStyle = "#17161c"; g.beginPath(); g.ellipse(x, y, 36, 52, 0, 0, 7); g.fill();
    g.fillStyle = "#fff"; g.beginPath(); g.arc(x + 13, y - 20, 14, 0, 7); g.fill(); g.beginPath(); g.arc(x - 12, y + 20, 6, 0, 7); g.fill();
    if (f === "smug") { g.fillStyle = "#c83a34"; g.fillRect(x - 45, y - 60, 90, 52); g.strokeStyle = "#17161c"; g.lineWidth = 14; g.beginPath(); g.moveTo(x - 40, y - 8); g.lineTo(x + 40, y - 8); g.stroke(); }
    g.strokeStyle = "#17161c"; g.lineWidth = 14; g.beginPath(); const d = f === "sad" ? 14 : -6; if (k) { g.moveTo(x - k * 34, 34 - d); g.lineTo(x + k * 34, 34 + d); g.stroke(); }
    if (f === "sad" && k) { g.fillStyle = "#6cc8ff"; g.beginPath(); g.ellipse(x + k * 14, y + 88, 17, 26, 0, 0, 7); g.fill(); }
    g.restore();
  }
  g.strokeStyle = "#17161c"; g.lineWidth = 14; g.beginPath();
  if (f === "sad") g.arc(W / 2, 232, 44, 3.6, 5.8); else if (f === "smug") { g.moveTo(W / 2 - 40, 176); g.quadraticCurveTo(W / 2 + 20, 202, W / 2 + 52, 160); }
  if (f === "happy") { g.arc(W / 2, 158, 48, 0, Math.PI); g.closePath(); g.fillStyle = "#8a1424"; g.fill(); }
  g.stroke();
});
/** the sister's friend: a sofa with a face (origin on the floor, faces +z) */
export const SofaGuy: React.FC<{ p: V3; yaw?: number; s?: number; face?: "happy" | "sad" | "smug"; roll?: number; t?: number }> = ({ p, yaw = 0, s = 1, face = "happy", roll = 0, t = 0 }) => {
  const q = 0.022 * Math.sin(t * 6.5); // it breathes
  const c = "#e8463e", d = "#c83a34";
  return (
    <group position={p} rotation={[0, yaw, roll]} scale={s}><group position={[0, 0.2, 0]} scale={[1 - q * 0.5, 1 + q, 1]}>
      <Bx s={[1.3, 0.05, 0.3]} p={[0, 0.41, 0.47]} c="#4a0c1c" /><Bx s={[0.5, 0.06, 0.62]} p={[0.18, 0.385, 0.62]} r={[0.35, 0, 0]} c="#ff7a9a" round={0.03} />
      {[-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72].map((x, i) => <mesh key={`t${i}`} geometry={geoOf("sofaTooth", () => new THREE.ConeGeometry(0.075, 0.2, 4))} material={plastic("#fffdf0", { rough: 0.35 })} position={[x, 0.33, 0.47]} rotation={[Math.PI, 0.785, 0]} scale={[1, i % 2 ? 1.25 : 0.85, 0.7]} />)}
      <Bx s={[2.0, 0.32, 0.9]} p={[0, 0.26, 0]} c={d} round={0.07} />
      {[-0.42, 0.42].map((x) => <Bx key={x} s={[0.82, 0.17, 0.72]} p={[x, 0.48, 0.06]} c={c} round={0.07} />)}
      <Bx s={[2.0, 0.82, 0.26]} p={[0, 0.8, -0.34]} c={c} round={0.11} />
      {[-1, 1].map((k) => <Bx key={k} s={[0.26, 0.5, 0.92]} p={[k * 0.98, 0.5, 0]} c={c} round={0.1} />)}
      {[-1, 1].map((k) => [-0.34, 0.34].map((z) => <Cyl key={`${k}${z}`} r={0.045} r2={0.03} h={0.12} p={[k * 0.9, 0.06, z]} c="#ff9a2a" />))}
      {[-1, 1].map((k) => [-0.34, 0.34].map((z) => <group key={`c${k}${z}`} position={[k * 0.8, -0.2, z]}><Cyl r={0.035} h={0.3} p={[0, 0.16, 0]} c="#ff9a2a" />{[-0.45, 0, 0.45].map((a) => <Bx key={a} s={[0.045, 0.04, 0.22]} p={[0.09 * Math.sin(a), 0.02, 0.09 * Math.cos(a)]} r={[0, a, 0]} c="#ff9a2a" round={0.015} />)}</group>))}
      <Card tex={sofaFace(face)} w={1.12} h={0.56} p={[0, 0.85, -0.2]} />
    </group></group>
  );
};
export const RuleSign: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    {[-0.75, 0.75].map((x) => <Cyl key={x} r={0.045} h={2.9} p={[x, 1.45, -0.09]} c="#8a929c" />)}
    <Bx s={[2.1, 1.16, 0.07]} p={[0, 2.3, 0]} c="#ffffff" round={0.03} />
    <Card tex={textTex("rule12", ["NOBODY STAYS", "PAST MIDNIGHT"], { w: 768, h: 400, bg: "#c01810", fg: "#ffffff", px: 84 })} w={2.0} h={1.05} p={[0, 2.3, 0.042]} e={0} />
  </group>
);
export const Ruler: React.FC<{ p: V3; h: number }> = ({ p, h }) => (
  <group position={p}>
    <Bx s={[0.26, h, 0.04]} p={[0, h / 2, 0]} c="#ffd23a" />
    {Array.from({ length: 9 }, (_, i) => <Bx key={i} s={[0.13, 0.025, 0.05]} p={[0.055, ((i + 1) * h) / 9, 0.003]} c="#2a2430" cast={false} />)}
    <Card tex={textTex("nineft", ["9 FT"], { w: 256, h: 128, bg: "#17161c", fg: "#ffd23a", px: 86 })} w={0.62} h={0.31} p={[0, h + 0.2, 0.02]} />
  </group>
);
// ------------------------------------------------------------------ dining table (in the kitchen)
export const DINE: V3 = [-1.0, 0, -1.2];
export const Dining: React.FC<{ chairs?: boolean }> = ({ chairs = true }) => (
  <group position={DINE}>
    <Bx s={[1.5, 0.06, 0.85]} p={[0, 0.72, 0]} c="#c8854a" round={0.02} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Bx key={i} s={[0.07, 0.7, 0.07]} p={[a * 0.66, 0.35, b * 0.34]} c="#8a5428" />)}
    {chairs ? <Chair p={[0, 0, -0.72]} c="#8a5428" h={0.46} /> : null}
    <Blob p={[0, 0.004, 0]} sx={1.9} sz={1.3} op={0.4} />
  </group>
);
export const Chair: React.FC<{ p: V3; yaw?: number; c?: string; h?: number; s?: number }> = ({ p, yaw = 0, c = "#ffc93a", h = 0.34, s = 1 }) => (
  <group position={p} rotation={[0, yaw, 0]} scale={s}>
    <Bx s={[0.46, 0.05, 0.42]} p={[0, h - 0.025, 0]} c={c} round={0.02} />
    <Bx s={[0.46, 0.5, 0.05]} p={[0, h + 0.27, -0.21]} c={c} round={0.02} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Bx key={i} s={[0.05, h - 0.04, 0.05]} p={[a * 0.19, (h - 0.04) / 2, b * 0.17]} c={c} />)}
  </group>
);
// ------------------------------------------------------------------ the classroom
export const Classroom: React.FC<{ board: string; desks?: boolean; children?: React.ReactNode }> = ({ board, desks = true, children }) => {
  const wp = wallpaper("class", "#bfe4d2", "#a8d6c0");
  return (
    <group>
      <Floor w={9} d={10} z={1.5} />
      <Bx s={[9, 3.2, 0.1]} p={[0, 1.6, -3.05]} c="#ffffff" map={wp} tex="panel" round={0} />
      <Bx s={[9, 0.12, 0.05]} p={[0, 0.06, -2.98]} c="#ffffff" />
      {[-1, 1].map((k) => <Bx key={k} s={[0.1, 3.2, 10]} p={[k * 4.5, 1.6, 1.5]} c="#ffffff" map={wp} tex="panel" round={0} />)}
      <mesh geometry={geoOf("clsCeil", () => new THREE.PlaneGeometry(9.2, 18))} material={plastic("#fbf6ea", { rough: 0.9, tex: "ceil", emissive: "#fbf6ea", ei: 0.35 })} position={[0, 3.2, 5.5]} rotation={[Math.PI / 2, 0, 0]} />
      <Bx s={[4.0, 1.5, 0.07]} p={[0, 1.95, -2.97]} c="#c8854a" round={0.03} />
      <Card tex={textTex(`board|${board}`, [board], { w: 1024, h: 368, bg: "#23604a", fg: "#fff8e4", px: 150 })} w={3.8} h={1.32} p={[0, 1.95, -2.93]} />
      <Bx s={[4.0, 0.05, 0.14]} p={[0, 1.17, -2.9]} c="#a86a34" />
      {[["#ff5a7a", -3.0, "A"], ["#ffc93a", -3.62, "B"], ["#3a9af0", 3.0, "C"], ["#5ac04a", 3.62, "D"]].map(([c, x, l]) => <Card key={l as string} tex={textTex(`abc${l}`, [l as string], { w: 200, h: 256, bg: c as string, fg: "#ffffff", px: 170 })} w={0.48} h={0.62} p={[x as number, 2.2, -2.96]} />)}
      <Lanterns top={3.2} e={0.15} at={[...lanternRow(6, -3.2, 3.2, -2.1, 2.94, 0.16), ...lanternRow(5, -2.6, 2.6, -1.0, 2.96, 0.16), ...lanternRow(5, -2.2, 2.2, 1.4, 3.0, 0.15), ...lanternRow(4, -1.5, 1.6, 2.4, 3.02, 0.15)]} />
      {desks ? [[-1.35, 0.2], [0, 0.2], [1.35, 0.2]].map(([x, z], i) => <Desk key={i} p={[x, 0, z]} />) : null}
      {children}
    </group>
  );
};
export const Desk: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Bx s={[0.95, 0.05, 0.5]} p={[0, 0.66, 0.36]} c="#e8a85a" round={0.02} />
    {[-0.42, 0.42].map((x) => <Bx key={x} s={[0.05, 0.64, 0.42]} p={[x, 0.32, 0.36]} c="#5a6478" />)}
    <Chair p={[0, 0, -0.22]} c="#3a7ad8" h={0.42} />
  </group>
);
// ------------------------------------------------------------------ the automatic door, seen from inside the shop
export const AutoDoor: React.FC<{ z: number }> = ({ z }) => (
  <group position={[0, 0, z]}>
    {[-1, 1].map((k) => <Bx key={k} s={[3, 4, 0.16]} p={[k * 2.55, 2, 0]} c="#ff8a4a" round={0.02} />)}
    <Bx s={[8, 1.6, 0.16]} p={[0, 3.1, 0]} c="#ff8a4a" round={0.02} />
    {[-1.05, 0, 1.05].map((x) => <Bx key={x} s={[0.07, 2.3, 0.1]} p={[x, 1.15, 0]} c="#e8edf2" rough={0.25} />)}
    <Bx s={[2.17, 0.07, 0.1]} p={[0, 2.27, 0]} c="#e8edf2" rough={0.25} /><Bx s={[2.17, 0.06, 0.1]} p={[0, 0.03, 0]} c="#e8edf2" rough={0.25} />
    {[-0.525, 0.525].map((x) => (
      <group key={x}>
        <mesh geometry={geoOf("adGlass", () => new THREE.PlaneGeometry(0.98, 2.2))} material={plastic("#c8ecff", { transparent: true, opacity: 0.16, rough: 0.05 })} position={[x, 1.15, 0]} />
        <mesh geometry={geoOf("adShine", () => new THREE.PlaneGeometry(0.1, 1.5))} material={plastic("#ffffff", { transparent: true, opacity: 0.3, rough: 0.05, emissive: "#ffffff", ei: 0.4 })} position={[x + 0.25, 1.35, 0.01]} rotation={[0, 0, -0.35]} />
      </group>
    ))}
    <Card tex={textTex("autodoor", ["AUTOMATIC DOOR"], { w: 768, h: 128, bg: "#2aa05a", fg: "#ffffff", px: 80 })} w={1.7} h={0.28} p={[0, 2.62, 0.09]} />
    <Bx s={[0.34, 0.13, 0.14]} p={[0, 2.4, 0.1]} c="#22242c" /><Ball r={0.03} p={[0, 2.4, 0.18]} c="#ff3020" e={2.4} />
  </group>
);
// ------------------------------------------------------------------ Mom's house front at night (house 1 of the street)
export const MH = { x: -2.6, win: [-1.75, 1.55] as [number, number], w: 1.7, h: 1.3, z: -5.6, door: -3.95, bell: [-3.2, 1.12, -5.56] as V3 };
export const MomHouse: React.FC<{ curtain?: number; children?: React.ReactNode }> = ({ curtain = 0, children }) => {
  const [wx, wy] = MH.win, { w, h, z } = MH, x0 = MH.x - 2.5, x1 = MH.x + 2.5, H = 3.0, c = "#a98ad0";
  const cw = 0.24 + (w / 2 - 0.24) * curtain;
  return (
    <group>
      <Bx s={[wx - w / 2 - x0, H, 0.2]} p={[(x0 + wx - w / 2) / 2, H / 2, z - 0.1]} c={c} round={0.01} />
      <Bx s={[x1 - wx - w / 2, H, 0.2]} p={[(x1 + wx + w / 2) / 2, H / 2, z - 0.1]} c={c} round={0.01} />
      <Bx s={[w, wy - h / 2, 0.2]} p={[wx, (wy - h / 2) / 2, z - 0.1]} c={c} round={0.01} />
      <Bx s={[w, H - wy - h / 2, 0.2]} p={[wx, (H + wy + h / 2) / 2, z - 0.1]} c={c} round={0.01} />
      <Bx s={[5.4, 0.2, 1.0]} p={[MH.x, H + 0.08, z + 0.05]} c="#4a3a7a" /><Bx s={[5.4, 1.1, 0.2]} p={[MH.x, H + 0.6, z - 0.4]} r={[-0.7, 0, 0]} c="#4a3a7a" />
      <Bx s={[3, 2.8, 0.1]} p={[wx, 1.4, z - 1.9]} c="#ffd99a" e={0.55} cast={false} />
      <Bx s={[0.7, 0.55, 0.05]} p={[wx + 0.45, 1.95, z - 1.83]} c="#c8762e" cast={false} />
      <pointLight position={[wx, 2.3, z - 0.5]} color="#ffc878" intensity={5} distance={5} decay={2} />
      {[[0, h / 2 + 0.04, w + 0.2, 0.09], [0, -h / 2 - 0.05, w + 0.3, 0.1]].map(([dx, dy, ww, hh], i) => <Bx key={i} s={[ww, hh, 0.14]} p={[wx + dx, wy + dy, z + 0.03]} c="#fff8ec" />)}
      {[-1, 1].map((k) => <Bx key={k} s={[0.09, h, 0.12]} p={[wx + k * (w / 2 + 0.03), wy, z + 0.02]} c="#fff8ec" />)}
      {[-1, 1].map((k) => <Bx key={`c${k}`} s={[cw, h, 0.05]} p={[wx + k * (w / 2 - cw / 2), wy, z - 0.13]} c="#e0423a" round={0.02} />)}
      {[-1, 1].map((k) => [0.25, 0.5, 0.75].map((u) => <Bx key={`${k}${u}`} s={[0.02, h, 0.06]} p={[wx + k * (w / 2 - cw * u), wy, z - 0.125]} c="#b02a28" round={0.008} />))}
      <Bx s={[1.0, 2.05, 0.08]} p={[MH.door, 1.02, z + 0.02]} c="#fff8ec" /><Bx s={[0.84, 1.95, 0.1]} p={[MH.door, 0.98, z + 0.03]} c="#e0702a" /><Ball r={0.04} p={[MH.door + 0.32, 0.98, z + 0.1]} c="#ffd23a" />
      <Bx s={[0.17, 0.3, 0.05]} p={MH.bell} c="#2a2c38" round={0.03} /><Ball r={0.05} p={[MH.bell[0], MH.bell[1], MH.bell[2] + 0.03]} s={[1, 1, 0.5]} c="#7af0ff" e={1.2} />
      {children}
    </group>
  );
};
// ------------------------------------------------------------------ the girl's room
export const GR = { back: -3.2, table: [0, 0, -1.0] as V3, th: 0.48 };
/** a hole in the shape of Gus, arms up, night sky outside */
const holeTex = () => canvasTexture("gusHole", 700, 760, (g, W, H) => {
  g.clearRect(0, 0, W, H);
  const path = () => {
    g.beginPath(); g.roundRect(250, 150, 200, 190, 30); // head
    g.moveTo(262, 165); g.lineTo(238, 70); g.lineTo(165, 30); g.lineTo(290, 40); g.lineTo(320, 155); g.moveTo(385, 155); g.lineTo(405, 105); g.lineTo(460, 120); g.lineTo(438, 175); g.moveTo(200, 600); g.lineTo(110, 610); g.lineTo(85, 540); g.lineTo(45, 555); g.lineTo(75, 680); g.lineTo(200, 670); g.moveTo(108, 520); g.arc(62, 520, 46, 0, 7);
    g.roundRect(175, 325, 350, 270, 20); g.roundRect(178, 560, 165, 200, 14); g.roundRect(357, 560, 165, 200, 14);
  };
  const arm = (s: number) => { g.save(); g.translate(350 + s * 185, 385); g.rotate(s * 0.72); g.beginPath(); g.roundRect(-70, -285, 140, 330, 24); g.restore(); };
  g.lineWidth = 34; g.strokeStyle = "#8a3a52"; g.lineJoin = "round";
  path(); g.stroke(); for (const s of [-1, 1]) { arm(s); g.stroke(); }
  g.fillStyle = "#18245c"; path(); g.fill(); for (const s of [-1, 1]) { arm(s); g.fill(); }
  g.globalCompositeOperation = "source-atop"; g.fillStyle = "#ffffff";
  for (let i = 0; i < 70; i++) { const x = (i * 197) % W, y = (i * 131) % 700; g.fillRect(x, y, i % 4 ? 4 : 8, i % 4 ? 4 : 8); }
  g.fillStyle = "#1f4a48"; g.fillRect(0, 700, W, 60); g.globalCompositeOperation = "source-over";
});
export const GirlRoom: React.FC<{ t: number; tea?: boolean; empty?: boolean; hole?: boolean; chairs?: [boolean, boolean]; pic?: string; children?: React.ReactNode }> = ({ t, tea = true, hole = false, chairs = [true, true], pic = "ME + ?", children }) => {
  const wp = wallpaper("girl", "#ffc4d4", "#ff9fbc"), [tx, , tz] = GR.table;
  return (
    <group>
      <Floor w={7.4} d={10} z={1.8} />
      <Bx s={[7.4, 3.0, 0.1]} p={[0, 1.5, GR.back - 0.05]} c="#ffffff" map={wp} tex="panel" round={0} />
      <Bx s={[7.4, 0.12, 0.05]} p={[0, 0.06, GR.back + 0.02]} c="#ffffff" />
      {[-1, 1].map((k) => <Bx key={k} s={[0.1, 3.0, 10]} p={[k * 3.7, 1.5, 1.8]} c="#ffffff" map={wp} tex="panel" round={0} />)}
      <mesh geometry={geoOf("grCeil", () => new THREE.PlaneGeometry(7.6, 10))} material={plastic("#fff0ea", { rough: 0.9, tex: "ceil", emissive: "#fff0ea", ei: 0.3 })} position={[0, 3.0, 1.8]} rotation={[Math.PI / 2, 0, 0]} />
      {hole ? (
        <>
          <Card tex={holeTex()} w={2.75} h={2.98} p={[0, 1.49, GR.back + 0.012]} />
          {Array.from({ length: 9 }, (_, i) => <Bx key={i} s={[0.2 + 0.05 * (i % 3), 0.14, 0.18]} p={[-1.1 + i * 0.28, 0.07 + 0.1 * (i % 4 === 1 ? 1 : 0), GR.back + 0.35 + 0.17 * (i % 3)]} r={[0, i * 0.9, 0.1]} c={i % 2 ? "#ffb0c4" : "#c8566e"} />)}
        </>
      ) : (
        <>
          <Window x={-1.55} y={1.65} z={GR.back + 0.01} w={1.1} h={1.15} night />
          {[-1, 1].map((k) => <Bx key={k} s={[0.26, 1.5, 0.07]} p={[-1.55 + k * 0.72, 1.62, GR.back + 0.11]} c="#8a5ad8" round={0.03} />)}
          <Card tex={textTex(`pic|${pic}`, [pic], { w: 420, h: 300, bg: "#fffdf2", fg: "#e0423a", px: 104, border: "#ffc93a" })} w={0.84} h={0.6} p={[0.05, 1.85, GR.back + 0.012]} r={[0, 0, -0.05]} />
        </>
      )}
      <Closet p={[2.55, 0, GR.back + 0.36]} />
      <Lanterns top={3.0} e={0.6} at={[...lanternRow(6, -3.0, 3.0, -1.9, 2.72, 0.15), ...lanternRow(5, -2.5, 2.5, -0.9, 2.76, 0.15)]} />
      {/* bunting, a toy shelf, a teddy */}
      {Array.from({ length: 13 }, (_, i) => <mesh key={i} geometry={geoOf("flag", () => { const s = new THREE.Shape(); s.moveTo(-0.11, 0); s.lineTo(0.11, 0); s.lineTo(0, -0.24); s.lineTo(-0.11, 0); return new THREE.ShapeGeometry(s); })} material={plastic(["#ff5f6e", "#ffc93a", "#3aa0f0", "#5ac04a"][i % 4], { side: THREE.DoubleSide })} position={[-3.3 + i * 0.4, 2.72 - 0.12 * Math.sin((((i % 4) + 0.5) / 4) * Math.PI), GR.back + 0.06]} />)}
      <Bx s={[0.9, 0.5, 0.4]} p={[-3.1, 0.25, GR.back + 0.24]} c="#ffffff" round={0.03} />
      {["#ff5f6e", "#3aa0f0", "#ffc93a"].map((c, i) => <Bx key={c} s={[0.2, 0.2, 0.2]} p={[-3.35 + i * 0.23, 0.6 + (i === 1 ? 0.0 : 0), GR.back + 0.24]} r={[0, i * 0.3, 0]} c={c} round={0.03} />)}
      <mesh geometry={geoOf("rugG", () => new THREE.CircleGeometry(1.75, 48))} material={plastic("#7ad8c4", { rough: 0.95 })} position={[0, 0.006, tz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      <mesh geometry={geoOf("rugG2", () => new THREE.RingGeometry(1.4, 1.52, 48))} material={plastic("#ffffff", { rough: 0.95 })} position={[0, 0.009, tz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      {tea ? (
        <group position={[tx, 0, tz]}>
          <Cyl r={0.5} h={0.05} p={[0, GR.th - 0.025, 0]} c="#ffffff" seg={36} rough={0.35} /><Cyl r={0.06} h={GR.th} p={[0, GR.th / 2, 0]} c="#ffffff" /><Cyl r={0.26} h={0.03} p={[0, 0.02, 0]} c="#ffffff" seg={28} />
          {[-1, 1].map((k) => <group key={k} position={[k * 0.27, GR.th, 0.12]}><Cyl r={0.085} h={0.012} p={[0, 0.006, 0]} c="#ffc93a" seg={20} /><Cyl r={0.055} r2={0.038} h={0.08} p={[0, 0.05, 0]} c={k < 0 ? "#ff5f6e" : "#3aa0f0"} seg={20} rough={0.3} /><Cyl r={0.045} h={0.006} p={[0, 0.088, 0]} c="#8a4a1a" seg={18} /></group>)}
          <Ball r={0.13} p={[0, GR.th + 0.12, -0.12]} s={[1, 0.9, 1]} c="#8a5ad8" rough={0.3} seg={22} /><Ball r={0.025} p={[0, GR.th + 0.25, -0.12]} c="#ffc93a" /><Cyl r={0.018} r2={0.03} h={0.15} p={[0.16, GR.th + 0.14, -0.12]} rot={[0, 0, -0.9]} c="#8a5ad8" />
        </group>
      ) : null}
      {chairs.map((on, i) => on ? <Chair key={i} p={[(i ? 1 : -1) * 0.9, 0, tz - 0.05]} yaw={(i ? -1 : 1) * 1.0} h={0.32} c="#ffc93a" s={1.05} /> : null)}
      {children}
    </group>
  );
};
export const CLOSET: V3 = [2.55, 0, GR.back + 0.36];
const Closet: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Bx s={[1.36, 2.3, 0.05]} p={[0, 1.15, -0.32]} c="#6a4aa8" />
    {[-1, 1].map((k) => <Bx key={k} s={[0.07, 2.3, 0.7]} p={[k * 0.68, 1.15, 0]} c="#ffffff" />)}
    <Bx s={[1.43, 0.08, 0.72]} p={[0, 2.3, 0]} c="#ffffff" /><Bx s={[1.36, 0.06, 0.7]} p={[0, 0.03, 0]} c="#ffffff" />
    <Cyl r={0.02} h={1.3} p={[0, 2.02, 0]} rot={[0, 0, Math.PI / 2]} c="#c8ccd4" />
    {[["#ff5f6e", -0.52], ["#3aa0f0", -0.4], ["#ffc93a", 0.42], ["#5ac04a", 0.54]].map(([c, x]) => <Bx key={c as string} s={[0.07, 0.7, 0.42]} p={[x as number, 1.64, -0.04]} c={c as string} round={0.03} />)}
    {[-1, 1].map((k) => <Bx key={`d${k}`} s={[0.05, 2.2, 0.62]} p={[k * 0.86, 1.13, 0.56]} r={[0, k * 0.55, 0]} c="#fff4e4" />)}
  </group>
);
/** paper lanterns on strings: a ceiling in a tall frame is never a blank plate. [x, y, z, radius, colour] */
export const Lanterns: React.FC<{ at: [number, number, number, number, string][]; top: number; e?: number }> = ({ at, top, e = 0.35 }) => (
  <>{at.map(([x, y, z, r, c], i) => (
    <group key={i} position={[x, y, z]}>
      <Cyl r={0.008} h={top - y} p={[0, (top - y) / 2, 0]} c="#fff4e4" cast={false} />
      <Ball r={r} p={[0, 0, 0]} s={[1, 0.88, 1]} c={c} e={e} seg={22} cast={false} />
      <Cyl r={r * 0.36} h={0.03} p={[0, r * 0.88, 0]} c="#ffffff" cast={false} /><Cyl r={r * 0.36} h={0.03} p={[0, -r * 0.88, 0]} c="#ffffff" cast={false} />
    </group>
  ))}</>
);
const PARTY = ["#ff7a9a", "#ffc93a", "#5fc8ff", "#8ae07a", "#b48cf0"];
export const lanternRow = (n: number, x0: number, x1: number, z: number, y: number, r = 0.17): [number, number, number, number, string][] => Array.from({ length: n }, (_, i) => [x0 + ((x1 - x0) * i) / (n - 1), y + 0.13 * Math.sin(i * 2.3 + z), z + 0.2 * Math.sin(i * 4.1), r * (0.85 + 0.3 * ((i * 7) % 3) / 2), PARTY[(i * 2 + Math.round(Math.abs(z))) % 5]]);
// ------------------------------------------------------------------ the night road out of town, the smallest house
const Hill: React.FC<{ p: V3; r: number; c: string }> = ({ p, r, c }) => <mesh geometry={geoOf("hillG", () => new THREE.SphereGeometry(1, 32, 16))} material={plastic(c, { rough: 0.95 })} position={p} scale={[r * 1.7, r, r]} receiveShadow />;
export const NightRoad: React.FC<{ house?: boolean; children?: React.ReactNode }> = ({ house = false, children }) => (
  <>
    <mesh geometry={geoOf("nrGround", () => new THREE.CircleGeometry(80, 48))} material={plastic("#2c5a4a", { rough: 0.95, tex: "grass" })} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    <Blades tint="#5f6e50" strips={house ? [[-8, 0.24, -5, -1.4, 260], [0.86, 8, -5, -1.4, 260], [-7, 7, 3.8, 6.5, 420]] : [[-8, 8, -5, -1.4, 260], [-7, 7, 3.8, 6.5, 420]]} />
    <mesh geometry={geoOf("nrRoad", () => new THREE.PlaneGeometry(120, 5))} material={plastic("#3a3e52", { rough: 0.9, tex: "asphalt" })} position={[0, 0.006, 1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    {Array.from({ length: 24 }, (_, i) => <Bx key={i} s={[1.3, 0.01, 0.13]} p={[-36 + i * 3, 0.012, 1.2]} c="#ffe08a" cast={false} />)}
    <Hill p={[-16, -5, -34]} r={13} c="#24505a" /><Hill p={[18, -6, -40]} r={16} c="#1f4454" /><Hill p={[2, -4, -46]} r={14} c="#1c3c50" />
    {[[-7, -7, 1.3], [6.8, -6, 1.2], [-11, -4, 1.1], [11, -9, 1.5], [3.6, -13, 1.4], [-3.8, -12, 1.3]].map(([x, z, s], i) => <Tree key={i} p={[x, 0, z]} s={s} kind={i % 2 ? "pine" : undefined} seed={i * 1.7} />)}
    <mesh geometry={geoOf("nrMoon", () => new THREE.SphereGeometry(3, 32, 16))} material={plastic("#fff6dc", { rough: 0.9, emissive: "#fff0d0", ei: 1.3 })} position={[house ? 8 : -7, 17, -46]} />
    {house ? (
      <>
        <group scale={0.62} position={[0, 0, -4]}><NightHouse p={[0, 0, 0]} wall="#ff9ab8" roof="#7a4ac8" door="#ffc93a" lit={[true, false, true]} porch={1} /></group>
        {Array.from({ length: 11 }, (_, i) => Math.abs(i - 6) < 1 ? null : <Bx key={i} s={[0.09, 0.42, 0.05]} p={[-2.2 + i * 0.42, 0.21, -2.4]} c="#ffffff" />)}
        <Bx s={[0.5, 0.02, 2.2]} p={[0.55, 0.012, -2.5]} c="#d8d0c0" cast={false} />
      </>
    ) : null}
    {children}
  </>
);
export const Canada: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <mesh geometry={geoOf("caGround", () => new THREE.CircleGeometry(80, 48))} material={plastic("#f4f8ff", { rough: 0.95 })} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    {[[-14, -34, 12], [2, -42, 17], [18, -36, 13]].map(([x, z, h], i) => <group key={i} position={[x, 0, z]}><mesh geometry={geoOf("mtn", () => new THREE.ConeGeometry(1, 1, 7))} material={plastic("#6a84b8", { rough: 0.9, flat: true })} position={[0, h / 2, 0]} scale={[h * 0.85, h, h * 0.85]} /><mesh geometry={geoOf("mtn", () => new THREE.ConeGeometry(1, 1, 7))} material={plastic("#ffffff", { rough: 0.9, flat: true })} position={[0, h * 0.8 + 0.1, 0]} scale={[h * 0.36, h * 0.42, h * 0.36]} /></group>)}
    {[[-3.4, -5, 1.5], [-5.5, -8, 2.0], [4.6, -6, 1.7], [6.8, -10, 2.2], [1.6, -11, 1.9], [-1.6, -13, 2.2]].map(([x, z, s], i) => (
      <group key={i} position={[x, 0, z]} scale={s}>
        <Cyl r={0.1} h={0.4} p={[0, 0.2, 0]} c="#6a4224" />
        {[[0.75, 0.62, 0.8], [0.6, 1.1, 0.7], [0.42, 1.55, 0.6]].map(([r, y, h], k) => <group key={k}><mesh geometry={geoOf(`pin${k}`, () => new THREE.ConeGeometry(r, h, 9))} material={plastic("#2a8a5a", { rough: 0.8, flat: true })} position={[0, y, 0]} castShadow /><mesh geometry={geoOf(`pis${k}`, () => new THREE.ConeGeometry(r * 0.72, h * 0.62, 9))} material={plastic("#ffffff", { rough: 0.9, flat: true })} position={[0, y + h * 0.21, 0]} castShadow /></group>)}
      </group>
    ))}
    <group position={[1.75, 0, -0.5]} rotation={[0, -0.12, 0]}>
      <Bx s={[0.12, 2.0, 0.12]} p={[0, 1.0, 0]} c="#8a5428" />
      <Bx s={[1.5, 0.62, 0.1]} p={[0, 1.75, 0.06]} c="#ffffff" round={0.04} /><Card tex={textTex("canada", ["CANADA"], { w: 640, h: 240, bg: "#e0302a", fg: "#ffffff", px: 142 })} w={1.4} h={0.525} p={[0, 1.75, 0.12]} />
      <Bx s={[1.56, 0.1, 0.18]} p={[0, 2.1, 0.06]} c="#ffffff" round={0.05} />
    </group>
    {children}
  </>
);
export const Puffs: React.FC<{ p: V3; t: number; n?: number; r?: number }> = ({ p, t, n = 12, r = 0.7 }) => (
  <group position={p}>{Array.from({ length: n }, (_, i) => { const a = i * 2.4 + t * 0.6; return <Ball key={i} r={0.035} p={[r * Math.cos(a), 0.3 + ((i * 0.37 + t * 0.4) % 1) * 1.5, r * 0.6 * Math.sin(a)]} c="#ffe070" e={2.2} />; })}</group>
);
export { NightStreet };
