// Small building blocks for "Don't Notice Him": boxes, balls, tubes, signs, rooms, puffs.
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { CLK } from "./clock";


export const Bx: React.FC<{ s: V3; p: V3; c: string; r?: V3; e?: number; round?: number; op?: number; rough?: number }> = ({ s, p, c, r, e = 0, round, op, rough = 0.6 }) => (
  <mesh geometry={rbox(s[0], s[1], s[2], round ?? Math.min(0.03, Math.min(...s) * 0.3))} material={plastic(c, { rough, emissive: e ? c : undefined, ei: e, transparent: op !== undefined, opacity: op })} position={p} rotation={r} castShadow={op === undefined} receiveShadow />
);
export const Cyl: React.FC<{ r: number; r2?: number; h: number; p: V3; c: string; rot?: V3; seg?: number; e?: number; open?: boolean; op?: number }> = ({ r, r2, h, p, c, rot, seg = 28, e = 0, open = false, op }) => (
  <mesh geometry={geoOf(`cy${r}|${r2 ?? r}|${h}|${seg}|${open}`, () => new THREE.CylinderGeometry(r, r2 ?? r, h, seg, 1, open))} material={plastic(c, { emissive: e ? c : undefined, ei: e, side: open ? THREE.DoubleSide : undefined, transparent: op !== undefined, opacity: op })} position={p} rotation={rot} castShadow={op === undefined} receiveShadow />
);
export const Ball: React.FC<{ r: number; p: V3; c: string; s?: V3; e?: number; op?: number }> = ({ r, p, c, s, e = 0, op }) => (
  <mesh geometry={geoOf("ball", () => new THREE.SphereGeometry(1, 24, 16))} material={plastic(c, { emissive: e ? c : undefined, ei: e, transparent: op !== undefined, opacity: op })} position={p} scale={s ? [s[0] * r, s[1] * r, s[2] * r] : r} castShadow={op === undefined} receiveShadow />
);
export const Tube: React.FC<{ pts: V3[]; r: number; c: string; e?: number }> = ({ pts, r, c, e = 0 }) => (
  <mesh geometry={geoOf(`tube${r}|${pts.flat().map((n) => n.toFixed(2)).join()}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 48, r, 10))} material={plastic(c, { emissive: e ? c : undefined, ei: e })} castShadow receiveShadow />
);

const textTex = (key: string, lines: string[], fg: string, bg: string | null, border: string | null, W: number, H: number, px: number) =>
  canvasTexture(`tx|${key}|${lines.join("/")}|${fg}|${bg}|${W}|${H}|${px}`, W, H, (g) => {
    g.clearRect(0, 0, W, H);
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }
    if (border) { g.strokeStyle = border; g.lineWidth = px * 0.14; g.beginPath(); g.roundRect(px * 0.12, px * 0.12, W - px * 0.24, H - px * 0.24, px * 0.25); g.stroke(); }
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 ${px}px Poppins, Arial, sans-serif`;
    lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * px * 1.05 + px * 0.06, W - px * 0.6));
  });
export const Text: React.FC<{ p: V3; r?: V3; w: number; h: number; lines: string[]; fg?: string; bg?: string | null; border?: string | null; px?: number }> = ({ p, r, w, h, lines, fg = "#2a1a10", bg = null, border = null, px = 120 }) => (
  <mesh position={p} rotation={r} material={plastic("#ffffff", { decal: true, rough: 0.8, map: textTex("t", lines, fg, bg, border, Math.round((600 * w) / h), 600, px) })}>
    <planeGeometry args={[w, h]} />
  </mesh>
);
export const Puff: React.FC<{ p: V3; s?: number; c?: string; n?: number; op?: number; seed?: number; fat?: number }> = ({ p, s = 1, c = "#ffffff", n = 8, op = 0.85, seed = 1, fat = 1 }) => (
  <>{Array.from({ length: n }, (_, i) => { const a = i * 2.4 + seed, d = 0.25 + ((i * 7) % 5) * 0.13; return <Ball key={i} r={(0.2 + ((i * 3) % 4) * 0.06) * s * fat} p={[p[0] + Math.sin(a) * d * s, p[1] + (((i * 5) % 7) / 7) * 0.7 * s, p[2] + Math.cos(a) * d * s * 0.6]} c={c} op={op} />; })}</>
);
export const Drops: React.FC<{ p: V3; n?: number; r?: number; h?: number; c?: string; k?: number }> = ({ p, n = 14, r = 0.45, h = 1.3, c = "#6ad0ff", k = 0.035 }) => (
  <>{Array.from({ length: n }, (_, i) => { const a = i * 2.4; return <Ball key={i} r={k * (0.7 + (i % 3) * 0.35)} s={[1, 1.5, 1]} p={[p[0] + Math.sin(a) * r * (0.7 + (i % 4) * 0.15), p[1] + ((((((i * 7) % n) / n - CLK.T * 0.9) % 1) + 1) % 1) * h, p[2] + Math.cos(a) * r * (0.7 + (i % 4) * 0.15)]} c={c} e={0.2} />; })}</>
);
/** a room open toward the lens */
export const Room: React.FC<{ wall: string; floor: string; trim?: string; w?: number; d?: number; h?: number; win?: string; children?: React.ReactNode }> = ({ wall, floor, trim = "#ffffff", w = 6, d = 5, h = 3.6, win, children }) => (
  <>
    <Bx s={[w, 0.1, d + 4]} p={[0, -0.05, 2]} c={floor} rough={0.8} />
    {Array.from({ length: 9 }, (_, i) => <Bx key={i} s={[0.02, 0.012, d + 4]} p={[-w / 2 + (i + 0.5) * (w / 9), 0.003, 2]} c="#5a3a22" />)}
    <Bx s={[w, h, 0.1]} p={[0, h / 2, -d / 2]} c={wall} rough={0.9} />
    {[-1, 1].map((s) => <Bx key={s} s={[0.1, h, d + 4]} p={[(s * w) / 2, h / 2, 2]} c={wall} rough={0.9} />)}
    <Bx s={[w, 0.18, 0.06]} p={[0, 0.09, -d / 2 + 0.08]} c={trim} />
    {win ? (<group position={[w * 0.27, 2.1, -d / 2 + 0.06]}>
      <Bx s={[1.3, 1.2, 0.06]} p={[0, 0, 0]} c={trim} /><Bx s={[1.12, 1.02, 0.06]} p={[0, 0, 0.02]} c={win} e={0.5} /><Bx s={[0.06, 1.02, 0.08]} p={[0, 0, 0.03]} c={trim} /><Bx s={[1.12, 0.06, 0.08]} p={[0, 0, 0.03]} c={trim} />
    </group>) : null}
    {children}
  </>
);
/** a four-point sparkle */
export const Spark: React.FC<{ p: V3; k?: number }> = ({ p, k = 0.05 }) => (
  <group position={p} scale={k * 2.6}>{[[0.22, 1, 0.12], [1, 0.22, 0.12]].map((q, i) => <mesh key={i} scale={q as V3} geometry={geoOf("octa", () => new THREE.OctahedronGeometry(1, 0))} material={plastic("#fff4a0", { emissive: "#fff4a0", ei: 1.6 })} />)}</group>
);
