// Coats made of cloth: every coat is a surface (t = angle, 0 at the front, + toward +x; v = 0 at the neck, 1 at the hem)
// and every detail (lapel, pocket, belt, button) is a patch of that same surface lifted off it, so nothing floats.
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import { U } from "../blocky/motion";
import type { V3 } from "../blocky/motion";

type Surf = (t: number, v: number) => THREE.Vector3;
type Bound = number | ((q: number) => number);
const B = (b: Bound, q: number) => (typeof b === "number" ? b : b(q));
const ss = (a: number, b: number, x: number) => { const q = Math.min(1, Math.max(0, (x - a) / (b - a))); return q * q * (3 - 2 * q); };
const PI = Math.PI;

const normalAt = (f: Surf, t: number, v: number) => { const e = 0.012, a = f(t + e, v).sub(f(t - e, v)), b = f(t, Math.min(1, v + e)).sub(f(t, Math.max(0, v - e))); return b.cross(a).normalize(); };
const patchGeo = (f: Surf, t0: Bound, t1: Bound, v0: number, v1: number, off: number, nu: number, nv: number, k: number) => {
  const pos: number[] = [], uv: number[] = [], ix: number[] = [];
  for (let j = 0; j <= nv; j++) {
    const v = v0 + ((v1 - v0) * j) / nv; let len = 0, prev: THREE.Vector3 | null = null;
    for (let i = 0; i <= nu; i++) {
      const a = B(t0, j / nv), t = a + ((B(t1, j / nv) - a) * i) / nu, p = f(t, v);
      if (off) p.addScaledVector(normalAt(f, t, v), off);
      if (prev) len += prev.distanceTo(p); prev = p.clone();
      pos.push(p.x, p.y, p.z); uv.push(len / (4 * k), -p.y / (4 * k));
      if (i < nu && j < nv) { const q = j * (nu + 1) + i, r = q + nu + 1; ix.push(q, r, q + 1, r, r + 1, q + 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};

export type Fab = "plain" | "plaid" | "cord" | "quilt" | "tweed" | "pin" | "satin";
const fabric = (c: string, d: string, k: Fab) => {
  const t = canvasTexture(`fab|${c}|${d}|${k}`, 512, 512, (g, W) => {
    g.fillStyle = c; g.fillRect(0, 0, W, W); g.strokeStyle = d; g.fillStyle = d;
    if (k === "plaid") { for (let i = 0; i < 4; i++) { g.globalAlpha = 0.42; g.fillRect(i * 128 + 20, 0, 44, W); g.fillRect(0, i * 128 + 20, W, 44); g.globalAlpha = 0.6; g.fillStyle = "#ffcf7a"; g.fillRect(i * 128 + 94, 0, 6, W); g.fillRect(0, i * 128 + 94, W, 6); g.fillStyle = d; } }
    if (k === "cord") { g.globalAlpha = 0.38; for (let i = 0; i < 32; i++) g.fillRect(i * 16, 0, 6, W); }
    if (k === "pin") { g.globalAlpha = 0.55; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 30, 0, 5, W); }
    if (k === "satin") { g.globalAlpha = 0.55; for (let i = 0; i < 8; i++) g.fillRect(i * 64, 0, 30, W); }
    if (k === "quilt") { g.globalAlpha = 0.65; g.lineWidth = 6; for (let i = -4; i < 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128 + W, W); g.moveTo(i * 128 + W, 0); g.lineTo(i * 128, W); g.stroke(); } }
    if (k === "tweed") { g.globalAlpha = 0.4; g.lineWidth = 6; for (let i = 0; i < 16; i++) for (let j = 0; j < 17; j++) { const s = i % 2 ? 1 : -1; g.beginPath(); g.moveTo(i * 32 + 2, j * 32 - s * 12); g.lineTo(i * 32 + 30, j * 32 + s * 12); g.stroke(); } }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
const cloth = (c: string, d: string, fab: Fab = "plain", rough = 0.82) => fab === "plain" ? plastic(c, { rough, side: THREE.DoubleSide }) : plastic("#ffffff", { rough, side: THREE.DoubleSide, map: fabric(c, d, fab) });

/** a surface through rows [y, half width, half depth], round-cornered, with folds that open toward the hem */
type Row = [number, number, number];
const loft = (rows: Row[], k: number, folds = 0.05, warp?: (p: THREE.Vector3) => THREE.Vector3, bulge?: (v: number) => number): Surf => (t, v) => {
  const y0 = rows[0][0], y1 = rows[rows.length - 1][0], y = y0 + (y1 - y0) * v;
  let i = 0; while (i < rows.length - 2 && y < rows[i + 1][0]) i++;
  const [a, b] = [rows[i], rows[i + 1]], q = ss(0, 1, (y - a[0]) / (b[0] - a[0] || 1)), w = a[1] + (b[1] - a[1]) * q, d = a[2] + (b[2] - a[2]) * q;
  const n = 4 - 1.2 * v, s = Math.sin(t), c = Math.cos(t);
  let r = Math.pow(Math.pow(Math.abs(s) / w, n) + Math.pow(Math.abs(c) / d, n), -1 / n);
  r *= 1 + folds * v * v * (0.35 + 0.65 * ss(0.3, 0.9, Math.abs(t))) * Math.sin(Math.abs(t) * 8.5 + 0.8) + (bulge ? bulge(v) : 0);
  const p = new THREE.Vector3(s * r * k, y * k, c * r * k); return warp ? warp(p) : p;
};
export type CoatO = { c: string; d: string; bt: string; hem?: number; flare?: number; belt?: boolean; style?: "single" | "double" | "toggle" | "zip"; fab?: Fab; puffer?: boolean; fur?: string; epaul?: boolean; storm?: boolean; hood?: boolean; vee?: string; lapel?: boolean; pockets?: boolean; n?: number; skip?: number; rough?: number; rows?: Row[]; k?: number; id?: string; warp?: (p: THREE.Vector3) => THREE.Vector3; sash?: boolean; w?: number; collar?: boolean; open?: boolean };
export const Coat: React.FC<CoatO> = (o) => {
  const { c, d, bt, hem = 1.3, flare = 1, belt = false, style = "single", fab = "plain", puffer, fur, epaul, storm, hood, vee = "#fff4e0", lapel = true, pockets = true, n = 4, skip = -1, rough, k = U, warp, sash, w = 1, collar = true } = o;
  const L = 2.06 + hem, F = 0.2 * flare;
  const rows: Row[] = o.rows ?? [[2.06, 0.72, 0.42], [1.86, 1.02, 0.55], [1.0, 1.07 * w, 0.62], [0.35, (belt ? 1.04 : 1.1) * w, belt ? 0.6 : 0.68], [-hem * 0.5, (1.14 + F * 0.6) * w, 0.74 + F * 0.5], [-hem, (1.16 + F) * w, 0.78 + F * 0.8]];
  const top = rows[0][0], bot = rows[rows.length - 1][0], V = (y: number) => (top - y) / (top - bot);
  const f = loft(rows, k, puffer ? 0 : 0.055 * flare, warp, puffer ? (v) => 0.05 * Math.abs(Math.sin(v * Math.round(L * 2.2) * PI)) : undefined);
  const id = `${o.id ?? ""}${rows.flat().map((x) => x.toFixed(2))}|${k}|${flare}|${puffer}`;
  const cm = cloth(c, d, fab, rough), dm = cloth(d, c, "plain", rough);
  const P = (key: string, t0: Bound, t1: Bound, v0: number, v1: number, off: number, m: THREE.Material, nu = 12, nv = 12) => <mesh key={key} geometry={geoOf(`p${id}|${key}`, () => patchGeo(f, t0, t1, v0, v1, off * k, nu, nv, k))} material={m} castShadow receiveShadow />;
  const X = (x: number) => Math.atan2(x, 0.66);
  const on = (key: string, x: number, y: number, off: number, node: React.ReactNode, t?: number) => { const a = t ?? X(x), v = V(y), nn = normalAt(f, a, v), p = f(a, v).addScaledVector(nn, off * k); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), nn); return <group key={key} position={p} quaternion={q}>{node}</group>; };
  const btn = (key: string, x: number, y: number) => on(key, x, y, 0.09, style === "toggle"
    ? <><mesh geometry={rbox(0.44 * k, 0.05 * k, 0.03 * k, 0.012 * k)} material={plastic("#f4e2b8", { rough: 0.8 })} position={[-0.04 * k, 0, 0]} /><mesh geometry={geoOf(`tog${k}`, () => new THREE.CapsuleGeometry(0.06 * k, 0.17 * k, 6, 12))} material={plastic(bt, { rough: 0.35 })} position={[0, 0, 0.04 * k]} rotation={[0, 0, PI / 2]} castShadow /></>
    : <><mesh geometry={geoOf(`btn${k}`, () => new THREE.CylinderGeometry(0.095 * k, 0.105 * k, 0.05 * k, 24))} material={plastic(bt, { rough: 0.3 })} rotation={[PI / 2, 0, 0]} castShadow /><mesh geometry={geoOf(`btr${k}`, () => new THREE.TorusGeometry(0.07 * k, 0.016 * k, 8, 24))} material={plastic(bt, { rough: 0.25 })} position={[0, 0, 0.026 * k]} />{[-1, 1].map((s) => <mesh key={s} geometry={geoOf(`bth${k}`, () => new THREE.SphereGeometry(0.015 * k, 8, 8))} material={plastic("#2a1a14")} position={[s * 0.025 * k, 0, 0.027 * k]} />)}</>);
  const chest = top - 0.98, ys = Array.from({ length: n }, (_, i) => (lapel ? chest - 0.02 : top - 0.42) - (i * ((lapel ? chest : top - 0.4) - bot - 0.42)) / Math.max(1, n - 1)), dbl = style === "double", ov = dbl ? 0.42 : 0.24;
  const lap = (s: number) => (q: number) => s * X(0.03 + 0.34 * (1 - q)), lapO = (s: number) => (q: number) => s * X(q < 0.42 ? 0.52 + 0.36 * (q / 0.42) : 0.1 + 0.72 * Math.pow((1 - q) / 0.58, 0.85));
  const cSurf = loft([[top + 0.16, 0.6, 0.5], [top - 0.02, 0.76, 0.62], [top - 0.32, 1.0, 0.8]], k, 0, warp);
  const balls = (key: string, y: number, r: number, off: number, a0 = 0, m = 26) => Array.from({ length: m }, (_, i) => { const t = a0 + ((2 * PI - 2 * a0) * i) / (m - (a0 ? 1 : 0)); return on(`${key}${i}`, 0, y, off, <mesh geometry={geoOf("ball", () => new THREE.SphereGeometry(1, 24, 16))} material={plastic(fur!, { rough: 0.95 })} scale={r * k * (1 + 0.14 * Math.sin(i * 2.3))} castShadow receiveShadow />, t > PI ? t - 2 * PI : t); });
  return (<>
    {P("shell", -PI, PI, 0, 1, 0, cm, 120, 56)}
    {vee && lapel ? P("vee", (q) => -X(0.42 * (1 - q)), (q) => X(0.42 * (1 - q)), 0, V(chest), 0.02, plastic(vee, { rough: 0.8, side: THREE.DoubleSide })) : null}
    {P("front", X(-ov), X(ov), lapel ? V(chest + 0.04) : 0.05, 1, 0.045, cm, 14, 40)}{P("edge", X(-ov - 0.045), X(-ov + 0.015), lapel ? V(chest + 0.04) : 0.05, 1, 0.055, dm, 3, 40)}
    {puffer ? null : P("hem", -PI, PI, 1 - 0.13 / L, 1, 0.018, dm, 120, 3)}
    {lapel ? [-1, 1].map((s) => <React.Fragment key={s}>{P(`lp${s}`, s > 0 ? lap(1) : lapO(-1), s > 0 ? lapO(1) : lap(-1), 0.02, V(chest - 0.02), 0.085, dm, 12, 36)}</React.Fragment>) : null}
    {collar && !fur ? <><mesh geometry={geoOf(`col${id}`, () => patchGeo(cSurf, lapel ? 0.5 : 0.16, 2 * PI - (lapel ? 0.5 : 0.16), 0, 1, 0, 80, 10, k))} material={dm} castShadow receiveShadow /></> : null}
    {hood ? <mesh geometry={geoOf("ball", () => new THREE.SphereGeometry(1, 24, 16))} material={cm} position={[0, (top - 0.16) * k, -0.55 * k]} scale={[0.86 * k, 0.5 * k, 0.55 * k]} castShadow receiveShadow /> : null}
    {pockets ? [-1, 1].map((s) => { const y = (belt ? -0.02 : 0.3) + (o.rows ? top - 2.06 - 1 : 0), a = s > 0 ? 0.68 : -1.06, b = s > 0 ? 1.06 : -0.68; return <React.Fragment key={s}>{P(`pk${s}`, a + 0.02, b - 0.02, V(y - 0.05), V(y - 0.62), 0.035, cm)}{P(`pe${s}`, a, b, V(y - 0.6), V(y - 0.66), 0.045, dm, 12, 2)}{P(`pf${s}`, a - 0.03, b + 0.03, V(y), V(y - 0.2), 0.075, dm, 12, 4)}</React.Fragment>; }) : null}
    {storm ? P("storm", 0.42, 1.12, V(1.72), V(1.12), 0.05, cm) : null}{storm ? P("storme", 0.4, 1.14, V(1.14), V(1.07), 0.06, dm, 12, 2) : null}
    {style === "zip" ? P("zip", X(-0.05), X(0.05), 0.05, 1, 0.07, plastic(bt, { rough: 0.3, side: THREE.DoubleSide }), 3, 40) : ys.map((y, i) => i === skip || (belt && !o.rows && Math.abs(y - 0.3) < 0.2) ? null : dbl ? <React.Fragment key={i}>{btn(`a${i}`, -0.24, y)}{btn(`b${i}`, 0.24, y)}</React.Fragment> : btn(`a${i}`, 0, y))}
    {belt ? <>{P("belt", -PI, PI, V(0.43), V(0.18), 0.05, dm, 100, 4)}{P("tail", X(0.2), X(0.4), V(0.24), V(-0.4), 0.09, dm, 4, 12)}{on("buckle", 0, 0.305, 0.1, <><mesh geometry={rbox(0.44 * k, 0.36 * k, 0.06 * k, 0.03 * k)} material={plastic(bt, { rough: 0.25 })} castShadow /><mesh geometry={rbox(0.26 * k, 0.18 * k, 0.07 * k, 0.02 * k)} material={plastic(d)} /></>)}</> : null}
    {epaul ? [-1, 1].map((s) => <group key={s} position={[s * 0.84 * k, 2.03 * k, 0]} rotation={[0, 0, -s * 0.2]}><mesh geometry={rbox(0.5 * k, 0.09 * k, 0.5 * k, 0.04 * k)} material={plastic(bt, { rough: 0.35 })} castShadow />{[-2, -1, 0, 1, 2].map((q) => <mesh key={q} geometry={rbox(0.07 * k, 0.22 * k, 0.07 * k, 0.03 * k)} material={plastic(bt, { rough: 0.35 })} position={[s * 0.24 * k, -0.12 * k, q * 0.1 * k]} />)}</group>) : null}
    {fur ? <>{balls("fc", top - 0.12, 0.25, 0.1, 0.16)}{balls("fh", bot + 0.1, 0.17, 0.03, 0, 38)}</> : null}
    {sash ? P("sash", (q) => -1.0 + q * 1.62, (q) => -0.62 + q * 1.72, V(top - 0.12), V(top - 1.42), 0.12, plastic("#ffffff", { rough: 0.6, side: THREE.DoubleSide, map: sashTex() }), 10, 40) : null}
  </>);
};
const sashTex = () => { const t = canvasTexture("sashred", 64, 64, (g) => { g.fillStyle = "#d8233f"; g.fillRect(0, 0, 64, 64); }); return t; };

/** a sleeve hanging from its shoulder at the origin, unit k: down to -1.3, a cuff, then the hand */
export const Sleeve: React.FC<{ c: string; d: string; bt?: string; fab?: Fab; k?: number; hand?: string; puffer?: boolean; fur?: string; rough?: number; len?: number }> = ({ c, d, bt, fab = "plain", k = U, hand, puffer, fur, rough, len = 1.28 }) => {
  const f = loft([[0.52, 0.12, 0.12], [0.46, 0.34, 0.34], [0.28, 0.47, 0.46], [-0.4, 0.45, 0.46], [-len + 0.2, 0.45, 0.46], [-len, 0.5, 0.51]], k, 0, undefined, puffer ? (v) => 0.09 * Math.abs(Math.sin(v * 5 * PI)) : (v) => 0.028 * Math.sin(v * 26) * ss(0.25, 0.5, v) * (1 - ss(0.75, 0.85, v)));
  const g = (key: string, v0: number, v1: number, off: number) => geoOf(`sl${key}${k}|${puffer}|${len}`, () => patchGeo(f, -PI, PI, v0, v1, off * k, 48, 30, k));
  return (<>
    <mesh geometry={g("a", 0, 1, 0)} material={cloth(c, d, fab, rough)} castShadow receiveShadow />
    {fur ? Array.from({ length: 12 }, (_, i) => <mesh key={i} geometry={geoOf("ball", () => new THREE.SphereGeometry(1, 24, 16))} material={plastic(fur, { rough: 0.95 })} position={[Math.sin(i * 0.524) * 0.44 * k, -(len - 0.1) * k, Math.cos(i * 0.524) * 0.44 * k]} scale={0.17 * k} castShadow />)
      : <mesh geometry={g("c", 0.83, 1, 0.045)} material={cloth(d, c, "plain", rough)} castShadow receiveShadow />}
    {bt ? [0, 1].map((i) => <mesh key={i} geometry={geoOf("ball", () => new THREE.SphereGeometry(1, 24, 16))} material={plastic(bt, { rough: 0.3 })} position={[(-0.12 + i * 0.24) * k, -(len - 0.15) * k, 0.55 * k]} scale={[0.065 * k, 0.065 * k, 0.03 * k]} />) : null}
    <mesh geometry={geoOf(`slin${k}`, () => new THREE.CircleGeometry(0.42 * k, 24))} material={plastic("#1c1418", { side: THREE.DoubleSide })} position={[0, -(len - 0.03) * k, 0]} rotation={[PI / 2, 0, 0]} />
    {hand ? <><mesh geometry={rbox(0.66 * k, 0.46 * k, 0.62 * k, 0.2 * k)} material={plastic(hand, { rough: 0.45 })} position={[0, -(len + 0.08) * k, 0]} castShadow receiveShadow /><mesh geometry={rbox(0.2 * k, 0.32 * k, 0.22 * k, 0.09 * k)} material={plastic(hand, { rough: 0.45 })} position={[0, -(len + 0.02) * k, 0.36 * k]} rotation={[-0.35, 0, 0]} castShadow /></> : null}
  </>);
};

/** a coat thrown open: the back hangs behind, both fronts swing out and curl; you see the striped lining */
export const OpenCoat: React.FC<{ H: number; c: string; d: string; lining: [string, string]; bt: string; w?: number; k?: number; swing?: number; hand?: string }> = ({ H, c, d, lining, bt, w = 0.33, k = 0.27, swing = 1, hand }) => {
  // u -1..1 across: |u| < 0.5 is the back, the rest is a front panel
  const f: Surf = (u, v) => { const a = Math.abs(u), s = Math.sign(u) || 1, W = w * (0.86 + 0.34 * ss(0, 0.5, v)), y = H * (1 - v) + 0.07 * v;
    if (a < 0.5) { const p = a * PI; return new THREE.Vector3(s * Math.sin(p) * W, y, -Math.cos(p) * 0.25 - 0.02 - 0.03 * v * Math.cos(u * 26)); }
    const q = (a - 0.5) * 2, F = (0.2 + 0.36 * ss(0, 0.45, v)) * swing;
    return new THREE.Vector3(s * (W + F * (0.25 * q + 0.75 * q * q)), y + 0.05 * q * v, 0.24 * Math.sin(q * 2.1) * (0.6 + 0.4 * v) - 0.05 + 0.035 * v * Math.sin(q * 10 + 1)); };
  const key = `op${H.toFixed(2)}|${w}|${swing}`, G = (n: string, a: number, b: number, v0: number, v1: number, off: number, nu: number, nv = 40) => geoOf(`${key}${n}`, () => patchGeo(f, a, b, v0, v1, off, nu, nv, k));
  const out2 = plastic(c, { rough: 0.8, side: THREE.DoubleSide }), inn = plastic("#ffffff", { rough: 0.5, side: THREE.DoubleSide, map: fabric(lining[0], lining[1], "satin") }), dm = plastic(d, { rough: 0.8, side: THREE.DoubleSide });
  const rim = (s: number) => geoOf(`${key}rim${s}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => f(s, i / 23))), 60, 0.014, 8));
  const hem = geoOf(`${key}hem`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 61 }, (_, i) => f(-1 + i / 30, 1))), 160, 0.016, 8));
  return (<>
    <mesh geometry={G("i", -1, 1, 0, 1, 0.008, 120)} material={inn} castShadow receiveShadow /><mesh geometry={G("o", -1, 1, 0, 1, -0.008, 120)} material={out2} castShadow receiveShadow />
    {[-1, 1].map((s) => <React.Fragment key={s}><mesh geometry={G(`fc${s}`, s * 0.86, s, 0, 1, 0.016, 8)} material={out2} receiveShadow /><mesh geometry={rim(s)} material={dm} castShadow />
      {Array.from({ length: Math.max(3, Math.round(H / 0.32)) }, (_, i, l = Math.max(3, Math.round(H / 0.32))) => { const p = f(s * 0.93, 0.14 + (0.74 * i) / (l - 1)); return <mesh key={i} geometry={geoOf("ball", () => new THREE.SphereGeometry(1, 24, 16))} material={plastic(bt, { rough: 0.3 })} position={[p.x, p.y, p.z + 0.02]} scale={[0.027, 0.027, 0.014]} castShadow />; })}
      <group position={[s * w * 0.72, H - 0.07, 0.02]} rotation={[-0.2, 0, s * 2.05]}><Sleeve c={c} d={d} k={k * 0.7} hand={hand} len={1.7} /></group></React.Fragment>)}
    <mesh geometry={hem} material={dm} castShadow />
    <mesh geometry={geoOf(`${key}col`, () => patchGeo(loft([[H / k + 0.2, 0.95, 0.68], [H / k - 0.26, 1.22, 0.82]], k, 0), 0.95, 2 * PI - 0.95, 0, 1, 0, 60, 8, k))} material={dm} castShadow receiveShadow />
  </>);
};
/** nobody in it: a coat in the air, sagging, sleeves flying */
export const EmptyCoat: React.FC<{ p: V3; r?: V3; s?: number; o: CoatO; bend?: number; arms?: [number, number] }> = ({ p, r, s = 1, o, bend = 0.25, arms = [1.9, 1.2] }) => (
  <group position={p} rotation={r} scale={s}><group position={[0, -0.6 * U, 0]}>
    <Coat {...o} id={`em${bend}`} warp={(q) => { const v = (2.06 * U - q.y) / (4 * U); return new THREE.Vector3(q.x * (1 - 0.18 * Math.sin(v * 3)) + bend * U * 2.6 * v * v, q.y, q.z * 0.62 + 0.12 * U * Math.sin(q.x * 14 + v * 5) * v); }} />
    <mesh geometry={geoOf("ball", () => new THREE.SphereGeometry(1, 24, 16))} material={plastic("#1c1418")} position={[0, 2.08 * U, 0]} scale={[0.6 * U, 0.1 * U, 0.34 * U]} />
    {[-1, 1].map((q, i) => <group key={q} position={[q * 1.0 * U, 1.62 * U, 0]} rotation={[0, 0, q * arms[i]]} scale={[0.86, 1, 0.7]}><Sleeve c={o.c} d={o.d} fab={o.fab} bt={o.bt} /></group>)}</group></group>);
/** a bent arm in a sleeve: shoulder, elbow, wrist (world) */
export const Bent: React.FC<{ a: V3; b: V3; h: V3; c: string; d: string; skin: string; r?: number }> = ({ a, b, h, c, d, skin, r = 0.092 }) => {
  const H = new THREE.Vector3(...h), Bv = new THREE.Vector3(...b), dir = H.clone().sub(Bv).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), w = H.clone().addScaledVector(dir, -0.05);
  return (<><mesh geometry={geoOf(`bent${[a, b, h].flat().map((x) => x.toFixed(3))}|${r}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(...a), Bv.clone().lerp(new THREE.Vector3(...a), 0.3), Bv, w]), 40, r, 16))} material={plastic(c, { rough: 0.8 })} castShadow receiveShadow />
    <mesh geometry={geoOf("ball", () => new THREE.SphereGeometry(1, 24, 16))} material={plastic(c, { rough: 0.8 })} position={a} scale={r * 1.12} castShadow />
    <mesh geometry={geoOf(`bcuf${r}`, () => new THREE.CylinderGeometry(r * 1.16, r * 1.16, 0.06, 24))} material={plastic(d, { rough: 0.8 })} position={w} quaternion={q} castShadow />
    <group position={H.clone().addScaledVector(dir, 0.025)} quaternion={q}><mesh geometry={rbox(r * 1.5, r * 1.5, r * 1.4, r * 0.5)} material={plastic(skin, { rough: 0.45 })} castShadow /></group></>);
};
/** the mayor's spine: one long coat bent smoothly at two joints (m) */
export const spine = (y1: number, y2: number, a: number, b: number, soft = 0.2) => {
  const ang = (y: number) => a * ss(y1 - soft, y1 + soft, y) + b * ss(y2 - soft, y2 + soft, y), N = 200, T = 2.4, X = [0], Y = [0];
  for (let i = 1; i <= N; i++) { const h = T / N, g = ang((i - 0.5) * h); X.push(X[i - 1] - Math.sin(g) * h); Y.push(Y[i - 1] + Math.cos(g) * h); }
  const at = (y: number) => { const q = Math.min(N - 1, Math.max(0, (y / T) * N)), i = Math.floor(q), f = q - i; return { x: X[i] + (X[i + 1] - X[i]) * f, y: Y[i] + (Y[i + 1] - Y[i]) * f, a: ang(y) }; };
  return { at, warp: (p: THREE.Vector3) => { const c = at(p.y); return new THREE.Vector3(c.x + Math.cos(c.a) * p.x, c.y + Math.sin(c.a) * p.x, p.z); } };
};
