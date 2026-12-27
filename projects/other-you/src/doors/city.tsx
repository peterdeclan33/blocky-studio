// The city neighbourhood: brick row houses with stoops, balconies, windows, cornices, sidewalks, a road, parked cars,
// street trees, lamps and hydrants. Metres. A house front is the plane z = 0 and faces +z.
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic } from "../blocky/mat";
import { mulberry } from "../engine/mat/paint";
import type { V3 } from "../blocky/motion";
import { Bare, Watcher, WeirdC } from "./weird";
import { Ball, Bx, Cyl, Text, Tube } from "./kit";

// ------------------------------------------------------------------ textures (near white, tinted by the material)
type TexKind = "brick" | "stone" | "slab" | "asphalt" | "plank" | "paper" | "tile" | "check" | "board" | "shingle";
const tone = (r: () => number, lo: number, hi: number) => { const v = Math.round(lo + r() * (hi - lo)); return `rgb(${v},${v},${v})`; };
const TEX: Record<TexKind, (g: CanvasRenderingContext2D, W: number) => void> = {
  brick: (g, W) => { const r = mulberry(5), n = 12, bh = W / n, bw = W / 4; g.fillStyle = "#8f8a86"; g.fillRect(0, 0, W, W); for (let j = 0; j < n; j++) for (let i = -1; i < 5; i++) { const x = i * bw + (j % 2 ? bw / 2 : 0); g.fillStyle = tone(r, 196, 255); g.fillRect(x + 4, j * bh + 4, bw - 8, bh - 8); g.fillStyle = "rgba(0,0,0,0.13)"; g.fillRect(x + 4, (j + 1) * bh - 9, bw - 8, 5); } },
  stone: (g, W) => { const r = mulberry(6), n = 3; g.fillStyle = "#9a9690"; g.fillRect(0, 0, W, W); for (let j = 0; j < n; j++) for (let i = -1; i < 3; i++) { g.fillStyle = tone(r, 222, 252); g.fillRect(i * W / 2 + (j % 2 ? W / 4 : 0) + 4, j * W / n + 4, W / 2 - 8, W / n - 8); } },
  slab: (g, W) => { const r = mulberry(7); g.fillStyle = "#8a8680"; g.fillRect(0, 0, W, W); g.fillStyle = "#f0ece6"; g.fillRect(4, 4, W - 8, W - 8); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(60,50,40,${r() * 0.16})`; g.fillRect(r() * W, r() * W, 2 + r() * 3, 2 + r() * 3); } },
  asphalt: (g, W) => { const r = mulberry(8); g.fillStyle = "#e0e0e0"; g.fillRect(0, 0, W, W); for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.16)" : "rgba(255,255,255,0.4)"; g.fillRect(r() * W, r() * W, 2, 2); } },
  plank: (g, W) => { const r = mulberry(9), n = 6, w = W / n; for (let i = 0; i < n; i++) { let y = -r() * W * 0.5; while (y < W) { const l = W * (0.45 + r() * 0.3); g.fillStyle = tone(r, 196, 252); g.fillRect(i * w, y, w, l); for (let k = 0; k < 7; k++) { g.fillStyle = `rgba(70,35,10,${0.05 + r() * 0.1})`; g.fillRect(i * w + r() * w, y + r() * l * 0.3, 1.5, l * (0.4 + r() * 0.4)); } g.fillStyle = "rgba(40,20,10,0.5)"; g.fillRect(i * w, y + l - 2, w, 3); y += l; } g.fillStyle = "rgba(40,20,10,0.55)"; g.fillRect(i * w, 0, 3, W); } },
  paper: (g, W) => { g.fillStyle = "#f4f4f4"; g.fillRect(0, 0, W, W); g.fillStyle = "#e4e4e4"; for (let i = 0; i < 2; i++) g.fillRect(i * W / 2, 0, W / 4, W); g.fillStyle = "#ffffff"; for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const x = i * W / 2 + W / 8, y = (j + 0.5) * W / 4, k = W / 34; g.beginPath(); g.moveTo(x, y - k * 1.6); g.lineTo(x + k, y); g.lineTo(x, y + k * 1.6); g.lineTo(x - k, y); g.fill(); } },
  tile: (g, W) => { const r = mulberry(10), n = 8, a = W / n; g.fillStyle = "#b8bcc0"; g.fillRect(0, 0, W, W); for (let j = 0; j < n; j++) for (let i = -1; i < n / 2 + 1; i++) { g.fillStyle = tone(r, 236, 255); g.fillRect(i * a * 2 + (j % 2 ? a : 0) + 3, j * a + 3, a * 2 - 6, a - 6); } },
  check: (g, W) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? "#ffffff" : "#8fa6b8"; g.fillRect(i * W / 2, j * W / 2, W / 2, W / 2); } g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 3; g.strokeRect(0, 0, W / 2, W / 2); g.strokeRect(W / 2, W / 2, W / 2, W / 2); },
  board: (g, W) => { const n = 5, h = W / n; for (let j = 0; j < n; j++) { const q = g.createLinearGradient(0, j * h, 0, (j + 1) * h); q.addColorStop(0, "#ffffff"); q.addColorStop(0.86, "#ececec"); q.addColorStop(0.88, "#8c8c8c"); q.addColorStop(1, "#c8c8c8"); g.fillStyle = q; g.fillRect(0, j * h, W, h); } },
  shingle: (g, W) => { const r = mulberry(11), n = 6, h = W / n; for (let j = 0; j < n; j++) for (let i = -1; i < 7; i++) { g.fillStyle = tone(r, 190, 250); g.fillRect(i * W / 6 + (j % 2 ? W / 12 : 0), j * h, W / 6 - 3, h - 4); } },
};
const SIZE: Record<TexKind, number> = { brick: 1, stone: 1.2, slab: 1.1, asphalt: 2, plank: 1.1, paper: 0.8, tile: 0.8, check: 0.9, board: 1, shingle: 1 };
const texOf = (k: TexKind) => { const t = canvasTexture(`city-${k}`, 512, 512, TEX[k]); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
/** a textured box: the pattern keeps its real size on every face */
export const Tx: React.FC<{ s: V3; p: V3; c: string; t: TexKind; r?: V3; cast?: boolean; rough?: number; e?: number }> = ({ s, p, c, t, r, cast = true, rough = 0.85, e = 0 }) => {
  const g = geoOf(`tx${s.map((v) => v.toFixed(3)).join("|")}${t}`, () => { const b = new THREE.BoxGeometry(...s), uv = b.attributes.uv as THREE.BufferAttribute, [w, h, d] = s, q = SIZE[t]; [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]].forEach(([a, f], i) => { for (let k = 0; k < 4; k++) uv.setXY(i * 4 + k, (uv.getX(i * 4 + k) * a) / q, (uv.getY(i * 4 + k) * f) / q); }); return b; });
  return <mesh geometry={g} material={plastic(c, { rough, map: texOf(t), emissive: e ? c : undefined, ei: e })} position={p} rotation={r} castShadow={cast} receiveShadow />;
};

// ------------------------------------------------------------------ doors and windows
export const DW = 1.3, DH = 2.15;
export const DCOL = ["#e8482f", "#2a7fe0", "#2f9a55", "#f0b01a", "#7a48c8", "#e8709a", "#18a098", "#f07a1f"];
/** a front door: frame, leaf (open = angle toward the lens). Hinge on the right. back = null: see through */
export const Door: React.FC<{ p?: V3; yaw?: number; open?: number; col?: string; back?: string | null; glow?: number; k?: number; plate?: string; lite?: boolean }> = ({ p = [0, 0, 0], yaw = 0, open = 0, col = "#e8482f", back = "#bfe4ff", glow = 0.7, k = 1, plate, lite }) => (
  <group position={p} rotation={[0, yaw, 0]} scale={k}>
    {[-1, 1].map((q) => <Bx key={q} s={[0.14, DH + 0.1, 0.2]} p={[q * (DW / 2 + 0.05), (DH + 0.1) / 2, 0]} c="#fbf7ee" />)}<Bx s={[DW + 0.36, 0.18, 0.26]} p={[0, DH + 0.08, 0]} c="#fbf7ee" />
    {open && back ? <Bx s={[DW, DH, 0.02]} p={[0, DH / 2, -0.12]} c={back} e={glow} round={0.001} /> : null}
    <group position={[DW / 2 - 0.02, 0, 0.05]} rotation={[0, open, 0]}><group position={[-DW / 2 + 0.02, 0, 0]}>
      <Bx s={[DW - 0.06, DH - 0.04, 0.09]} p={[0, DH / 2, 0]} c={col} round={0.015} />
      {(lite ? [1] : [-1, 1]).map((f) => <React.Fragment key={f}>
        {[-0.28, 0.28].map((x) => <React.Fragment key={x}><Bx s={[0.42, 0.62, 0.03]} p={[x, 0.5, f * 0.045]} c={col} round={0.012} />{lite ? null : <Bx s={[0.42, 0.42, 0.03]} p={[x, 1.17, f * 0.045]} c={col} round={0.012} />}<Bx s={[0.42, 0.36, 0.03]} p={[x, 1.72, f * 0.045]} c={lite ? "#ffe0a0" : col} round={0.012} /></React.Fragment>)}
        <Ball r={0.06} p={[-0.52, 1.0, f * 0.1]} c="#ffc81a" />{lite ? null : <><Bx s={[0.24, 0.06, 0.02]} p={[0, 0.88, f * 0.055]} c="#d8a830" round={0.01} /><Bx s={[1.1, 0.14, 0.02]} p={[0, 0.12, f * 0.05]} c="#d8a830" round={0.006} /></>}
      </React.Fragment>)}
      {plate ? <Text p={[0, 1.46, 0.07]} w={0.3} h={0.16} lines={[plate]} fg="#ffe9a0" px={420} /> : null}
    </group></group>
  </group>);
type WinP = { p: V3; w?: number; h?: number; lit?: boolean; shutter?: string; box?: boolean; lite?: boolean; trim?: string; i?: number };
export const Win: React.FC<WinP> = ({ p, w = 0.95, h = 1.35, lit, shutter, box, lite, trim = "#fbf4e6", i = 0 }) => { const { night } = React.useContext(WeirdC), who = night ? i % 3 !== 1 : i % 3 === 0; return (<group position={p}>
  {who ? <Watcher p={[0, lite ? 0 : -0.12, 0.092]} k={Math.min(1, w * 1.05)} lite={lite} /> : null}
  <Bx s={[w + 0.2, h + 0.18, 0.1]} p={[0, 0, 0.02]} c={trim} /><Bx s={[w, h, 0.06]} p={[0, 0, 0.055]} c={lit ? "#ffd890" : "#6fa4cc"} e={lit ? 0.55 : 0} round={0.01} rough={0.12} />
  <Bx s={[w, 0.05, 0.05]} p={[0, 0, 0.09]} c={trim} />{lite ? null : <Bx s={[0.045, h, 0.05]} p={[0, 0, 0.09]} c={trim} />}
  <Bx s={[w + 0.36, 0.1, 0.24]} p={[0, -h / 2 - 0.12, 0.1]} c={trim} /><Bx s={[w + 0.36, 0.14, 0.18]} p={[0, h / 2 + 0.15, 0.08]} c={trim} />
  {lite ? null : [-1, 1].map((q) => <Bx key={q} s={[w * 0.2, h * 0.96, 0.03]} p={[q * w * 0.4, 0, 0.088]} c={lit ? "#fff0d0" : "#e8eef4"} round={0.01} />)}
  {shutter ? [-1, 1].map((q) => <group key={q} position={[q * (w / 2 + 0.29), 0, 0.03]}><Bx s={[0.34, h + 0.06, 0.07]} p={[0, 0, 0]} c={shutter} />{lite ? null : [-0.45, -0.27, -0.09, 0.09, 0.27, 0.45].map((y) => <Bx key={y} s={[0.25, 0.09, 0.03]} p={[0, y * h, 0.04]} c={shutter} />)}</group>) : null}
  {box ? <><Bx s={[w + 0.1, 0.2, 0.24]} p={[0, -h / 2 - 0.02, 0.24]} c="#7a4a2a" />{Array.from({ length: 9 }, (_, k) => <Ball key={k} r={0.085} p={[(k / 8 - 0.5) * w, -h / 2 + 0.13 + (k % 2) * 0.06, 0.26]} c={k % 2 ? "#3f8c3a" : ["#ff5a8a", "#ffc83a", "#ff7a3a", "#ffffff"][(i + k) % 4]} />)}</> : null}
</group>); };
/** a black iron rail with posts, from x0 to x1 */
const Rail: React.FC<{ x0: number; x1: number; z: number; y?: number; n?: number }> = ({ x0, x1, z, y = 0, n = 9 }) => (<>{[0.08, 0.85].map((h) => <Bx key={h} s={[x1 - x0, 0.05, 0.05]} p={[(x0 + x1) / 2, y + h, z]} c="#23242c" />)}{Array.from({ length: n }, (_, k) => <Bx key={k} s={[0.03, 0.8, 0.03]} p={[x0 + (k / (n - 1)) * (x1 - x0), y + 0.45, z]} c="#23242c" round={0.005} />)}</>);
const Lantern: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Bx s={[0.1, 0.2, 0.05]} p={[0, 0, 0.02]} c="#23242c" /><Bx s={[0.17, 0.26, 0.17]} p={[0, 0, 0.16]} c="#ffb84a" e={0.9} round={0.02} /><Bx s={[0.22, 0.05, 0.22]} p={[0, 0.16, 0.16]} c="#23242c" /><Bx s={[0.2, 0.04, 0.2]} p={[0, -0.14, 0.16]} c="#23242c" /></group>);
export const Planter: React.FC<{ p: V3; i?: number; k?: number }> = ({ p, i = 0, k = 1 }) => (<group position={p} scale={k}><Cyl r={0.2} r2={0.15} h={0.32} p={[0, 0.16, 0]} c="#b8603a" /><Cyl r={0.22} h={0.06} p={[0, 0.31, 0]} c="#c87048" />{[[0, 0.52, 0, 0.21], [0.13, 0.42, 0.06, 0.14], [-0.13, 0.43, 0.04, 0.14]].map(([x, y, z, r], j) => <Ball key={j} r={r} p={[x, y, z]} c={j ? "#4a9a3e" : "#3a8434"} />)}{[0, 1, 2, 3, 4, 5].map((j) => <Ball key={j} r={0.045} p={[Math.sin(j * 1.1 - 1.6) * 0.18, 0.5 + (j % 3) * 0.08, 0.17]} c={["#ff5a8a", "#ffd23a", "#ffffff"][(i + j) % 3]} />)}</group>);

// ------------------------------------------------------------------ a row house
export const WALLS: [string, TexKind, string][] = [["#b04a34", "brick", "#efe2c8"], ["#d8b078", "stone", "#fbf4e6"], ["#7a4432", "brick", "#e8d8b8"], ["#5f86a8", "board", "#fbf4e6"], ["#c86a48", "brick", "#fbf4e6"], ["#7f9a72", "board", "#fbf4e6"], ["#96584a", "stone", "#efe2c8"], ["#e0a850", "board", "#fff8ea"]];
const FH = 3.0;
export type RowP = { i: number; w?: number; dx?: number; st?: number; floors?: number; open?: number; col?: string; balcony?: boolean; lite?: boolean; plate?: string; shop?: string; wall?: number; pots?: boolean; bare?: boolean; land?: number; on?: (floor: number, x: number, y: number) => React.ReactNode };
export const RowHouse: React.FC<RowP> = ({ i, w = 3.6, dx = -0.72, st = 0.6, floors = 3, open = 0, col, balcony, lite, plate, shop, wall, pots = true, bare, land = 0.95, on }) => {
  const [c, t, trim] = WALLS[(wall ?? i) % WALLS.length], H = st + 0.3 + floors * FH, l = -w / 2, hw = DW + 0.1, top = st + DH + 0.05, wx = dx < -0.2 ? dx + 1.62 : 0, n = Math.max(1, Math.round(st / 0.2)), sh = i % 3 === 1 ? ["#2f4a6a", "#3a6a4a", "#7a3040"][i % 3] : undefined;
  const g = (x0: number, x1: number, y0: number, y1: number, k: string) => <Tx key={k} s={[x1 - x0, y1 - y0, 0.3]} p={[(x0 + x1) / 2, (y0 + y1) / 2, -0.15]} c={c} t={t} />;
  return (<>
    {g(l, dx - hw / 2, 0, top, "a")}{g(dx + hw / 2, w / 2, 0, top, "b")}{g(l, w / 2, top, H, "c")}
    {[-1, 1].map((q) => <Tx key={q} s={[0.2, H, 5]} p={[q * (w / 2 - 0.1), H / 2, -2.75]} c={c} t={t} />)}<Bx s={[w, 0.12, 5]} p={[0, H - 0.1, -2.7]} c="#4a4650" />
    <Tx s={[w + 0.02, st + 0.05, 0.12]} p={[0, (st + 0.05) / 2, 0.03]} c="#a89c90" t="stone" />
    {/* band courses and the cornice */}
    {Array.from({ length: floors - 1 }, (_, f) => <Bx key={f} s={[w, 0.12, 0.12]} p={[0, st + 0.12 + (f + 1) * FH - 0.24, 0.04]} c={trim} />)}
    <Bx s={[w + 0.04, 0.34, 0.24]} p={[0, H - 0.3, 0.08]} c={trim} /><Bx s={[w + 0.06, 0.14, 0.5]} p={[0, H - 0.06, 0.16]} c={trim} />{lite ? null : Array.from({ length: 7 }, (_, k) => <Bx key={k} s={[0.12, 0.24, 0.26]} p={[l + 0.25 + (k * (w - 0.5)) / 6, H - 0.26, 0.24]} c={trim} />)}
    {i % 2 ? <Tx s={[0.6, 1.0, 0.6]} p={[w * 0.28, H + 0.45, -1.6]} c="#a85a40" t="brick" /> : null}
    {i % 5 === 2 ? <group position={[0, H, -2.2]}><Cyl r={0.62} h={1.1} p={[0, 1.25, 0]} c="#8a5a38" /><mesh position={[0, 2.05, 0]} castShadow><coneGeometry args={[0.76, 0.55, 20]} /><meshStandardMaterial color="#4a4048" /></mesh>{[-1, 1].map((q) => <Bx key={q} s={[0.09, 0.8, 0.09]} p={[q * 0.42, 0.35, 0.2]} c="#3a3038" />)}</group> : null}
    {/* front door, light above it, steps */}
    <Door p={[dx, st, 0.1]} col={col ?? DCOL[(i * 3) % 8]} open={open} back={null} lite={lite} plate={plate ?? `${12 + i * 7}`} />
    <Bx s={[DW + 0.5, 0.16, 0.42]} p={[dx, st + DH + 0.32, 0.18]} c={trim} /><Bx s={[DW + 0.24, 0.2, 0.2]} p={[dx, st + DH + 0.2, 0.1]} c={trim} />
    {lite ? <Ball r={0.11} p={[dx - 0.95, st + 1.75, 0.16]} c="#ffd98a" e={1.6} /> : <Lantern p={[dx - 0.92, st + 1.7, 0.03]} />}
    {open ? <group position={[dx, st, 0]}><Tx s={[2.6, 0.06, 2.4]} p={[0, -0.03, -1.3]} c="#c07a48" t="plank" /><Tx s={[2.6, 2.9, 0.06]} p={[0, 1.4, -2.3]} c="#ffcf8a" t="paper" e={0.35} />{[-1, 1].map((q) => <Bx key={q} s={[0.06, 2.9, 2.2]} p={[q * 1.2, 1.4, -1.25]} c="#ffcf8a" e={0.25} />)}<Bx s={[0.6, 0.7, 0.05]} p={[-0.3, 1.6, -2.25]} c="#8a5a2a" /><Bx s={[0.48, 0.58, 0.05]} p={[-0.3, 1.6, -2.23]} c="#8ad0ff" /><Cyl r={0.13} r2={0.22} h={0.28} p={[0.42, 1.35, -2.0]} c="#fff0c0" e={1.2} /><Cyl r={0.02} h={1.2} p={[0.42, 0.6, -2.0]} c="#4a2a14" /><pointLight position={[0, 1.7, -0.9]} color="#ffc070" intensity={6} distance={5} /></group> : null}
    {bare ? null : <>{Array.from({ length: n }, (_, k) => <Tx key={k} s={[DW + 0.75 , st - (k * st) / n, land + 0.28 * k]} p={[dx, (st - (k * st) / n) / 2, (land + 0.28 * k) / 2 + 0.05 - 0.002 * k]} c="#c0b4a6" t="slab" />)}{st > 0.35 ? [-1, 1].map((q) => { const x = dx + q * (DW / 2 + 0.42), z1 = land + 0.28 * n; return <React.Fragment key={q}><Tube r={0.03} c="#23242c" pts={[[x, st + 0.8, 0.15], [x, st + 0.8, land * 0.6], [x, st + 0.76, land], [x, 0.86, z1]]} />{[0.3, land * 0.65, land].map((z) => <Bx key={z} s={[0.035, 0.8, 0.035]} p={[x, st + 0.4, z]} c="#23242c" />)}<Bx s={[0.07, 0.9, 0.07]} p={[x, 0.45, z1]} c="#23242c" /><Ball r={0.06} p={[x, 0.93, z1]} c="#23242c" /></React.Fragment>; }) : null}</>}
    {on ? on(0, dx, st) : null}
    {/* the ground floor beside the door: a window, or a shop */}
    {shop ? <group position={[wx + 0.1, 0, 0]}><Bx s={[1.6, 1.7, 0.1]} p={[0, 1.35, 0.02]} c={trim} /><Bx s={[1.44, 1.5, 0.06]} p={[0, 1.35, 0.06]} c="#ffe0a0" e={0.5} />{Array.from({ length: 8 }, (_, k) => <Bx key={k} s={[0.21, 0.06, 0.8]} p={[-0.74 + k * 0.21, 2.48, 0.4]} r={[0.5, 0, 0]} c={k % 2 ? "#ffffff" : "#e2483a"} round={0.01} />)}<Bx s={[1.6, 0.34, 0.08]} p={[0, 2.92, 0.06]} c="#2a4a5a" /><Text p={[0, 2.92, 0.11]} w={1.5} h={0.3} lines={[shop]} fg="#ffe9a0" px={430} /></group>
      : dx > -0.2 ? null : <Win p={[wx, st + 1.35, 0]} w={w > 3.3 ? 1.05 : 0.7} h={1.5} lit={i % 3 !== 0} shutter={w > 3.9 ? sh : undefined} box={!lite || i % 2 === 0} lite={lite} trim={trim} i={i} />}
    {dx > -0.2 && w > 4 ? [-1, 1].map((q) => <Win key={q} p={[q * 1.62, st + 1.35, 0]} w={0.85} h={1.5} lit={q > 0} box lite={lite} trim={trim} i={i + q + 1} />) : null}
    {pots && !lite ? [-1, 1].map((q) => <Planter key={q} p={[dx + q * 0.83, st, 0.32]} i={i} k={0.9} />) : null}
    {/* upstairs: windows, and on balcony houses a front door on every floor */}
    {Array.from({ length: floors - 1 }, (_, f) => { const y = st + 0.12 + (f + 1) * FH, b = balcony || (i + f) % 3 === 0; return <React.Fragment key={f}>
      {b ? <><Door p={[dx, y, 0.06]} lite={lite} col={DCOL[(i * 3 + f * 2 + 1) % 8]} plate={`${20 + i * 3 + f}`} /><Bx s={[DW + 0.7, 0.14, 0.95]} p={[dx, y - 0.07, 0.48]} c={trim} />{[-1, 1].map((q) => <Bx key={q} s={[0.12, 0.3, 0.6]} p={[dx + q * 0.7, y - 0.26, 0.3]} c={trim} />)}<Rail x0={dx - DW / 2 - 0.33} x1={dx + DW / 2 + 0.33} z={0.92} y={y} n={lite ? 6 : 9} />{on ? on(f + 1, dx, y) : null}</>
        : <Win p={[dx, y + 1.25, 0]} lit={(i + f) % 2 === 0} shutter={sh} box={(i + f) % 2 === 1} lite={lite} trim={trim} i={i + f} />}
      <Win p={[dx < -0.2 ? wx : 1.35, y + 1.25, 0]} w={w > 3.3 ? 0.95 : 0.7} lit={(i * 2 + f) % 3 !== 0} shutter={w > 3.9 ? sh : undefined} box={(i + f) % 2 === 0} lite={lite} trim={trim} i={i + f + 2} />{dx > -0.2 && w > 3.6 ? <Win p={[-1.35, y + 1.25, 0]} lit={f % 2 === 0} lite={lite} trim={trim} i={i} /> : null}
    </React.Fragment>; })}
  </>);
};

// ------------------------------------------------------------------ street furniture
export const CityTree: React.FC<{ p: V3; s?: number; i?: number }> = ({ p, s = 1, i = 0 }) => React.useContext(WeirdC).night ? <Bare p={p} s={s * 1.1} i={i} /> : (<group position={p} scale={s} rotation={[0, i * 1.3, 0]}>
  <Bx s={[0.95, 0.03, 0.95]} p={[0, 0.02, 0]} c="#4a3020" /><Cyl r={0.09} r2={0.14} h={2.3} p={[0, 1.15, 0]} c="#6a4428" />{[-1, 1].map((q) => <Tube key={q} r={0.045} c="#6a4428" pts={[[0, 1.7, 0], [q * 0.25, 2.1, 0.05], [q * 0.5, 2.4, 0.1]]} />)}
  {([[0, 3.2, 0, 0.85, 0], [0.62, 2.8, 0.2, 0.6, 1], [-0.62, 2.75, 0.1, 0.62, 2], [0.1, 2.65, 0.55, 0.55, 1], [0, 2.7, -0.55, 0.6, 2], [0.4, 3.45, 0.25, 0.5, 3], [-0.38, 3.4, 0.3, 0.52, 3], [0.05, 3.85, 0, 0.48, 3], [-0.3, 2.45, 0.4, 0.38, 0], [0.75, 3.2, -0.2, 0.42, 3]] as number[][]).map(([x, y, z, r, k], j) => <mesh key={j} geometry={geoOf("leaf", () => new THREE.IcosahedronGeometry(1, 2))} material={plastic(["#3f8a34", "#357a2e", "#2f6e2c", "#5aa544"][k], { rough: 0.85, flat: true })} position={[x, y, z]} scale={r} rotation={[j, j * 2, 0]} castShadow receiveShadow />)}
</group>);
export const StreetLamp: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (<group position={p} rotation={[0, yaw, 0]}><Cyl r={0.13} r2={0.17} h={0.4} p={[0, 0.2, 0]} c="#22302c" /><Cyl r={0.045} r2={0.06} h={2.9} p={[0, 1.75, 0]} c="#22302c" /><Bx s={[0.5, 0.05, 0.05]} p={[0, 2.85, 0]} c="#22302c" /><Cyl r={0.19} r2={0.12} h={0.42} p={[0, 3.4, 0]} c="#ffc460" e={1.0} seg={6} /><mesh position={[0, 3.74, 0]}><coneGeometry args={[0.27, 0.26, 6]} /><meshStandardMaterial color="#22302c" /></mesh><Cyl r={0.15} h={0.06} p={[0, 3.18, 0]} c="#22302c" seg={6} /></group>);
export const Hydrant: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Cyl r={0.17} h={0.06} p={[0, 0.03, 0]} c="#c8281e" /><Cyl r={0.12} h={0.5} p={[0, 0.28, 0]} c="#e2382a" /><Ball r={0.13} p={[0, 0.54, 0]} c="#e2382a" /><Cyl r={0.05} h={0.36} p={[0, 0.38, 0]} rot={[0, 0, Math.PI / 2]} c="#f0c040" /><Cyl r={0.06} h={0.1} p={[0, 0.36, 0.14]} rot={[Math.PI / 2, 0, 0]} c="#f0c040" /></group>);
export const Bin: React.FC<{ p: V3 }> = ({ p }) => (<group position={p}><Cyl r={0.23} r2={0.19} h={0.62} p={[0, 0.31, 0]} c="#6a7480" /><Cyl r={0.26} r2={0.26} h={0.06} p={[0, 0.64, 0]} c="#838e9a" /><Bx s={[0.14, 0.05, 0.04]} p={[0, 0.7, 0]} c="#4a525c" />{[0.18, 0.36, 0.5].map((y) => <Cyl key={y} r={0.235} h={0.025} p={[0, y, 0]} c="#838e9a" />)}</group>);
/** a small rounded car, nose toward +z. open = both front doors open; police = light bar and stripe */
export const Car: React.FC<{ p: V3; yaw?: number; c?: string; open?: boolean; police?: boolean; children?: React.ReactNode }> = ({ p, yaw = 0, c = "#ffb81a", open, police, children }) => (<group position={p} rotation={[0, yaw, 0]}>
  <Bx s={[1.72, 0.44, 3.5]} p={[0, 0.52, 0]} c={c} round={0.14} rough={0.25} /><Bx s={[1.66, 0.2, 1.05]} p={[0, 0.77, 1.12]} c={c} round={0.09} rough={0.25} /><Bx s={[1.66, 0.2, 0.7]} p={[0, 0.77, -1.35]} c={c} round={0.09} rough={0.25} /><Bx s={[1.76, 0.1, 3.4]} p={[0, 0.33, 0]} c="#2a2c34" />
  <Bx s={[1.5, 0.12, 1.65]} p={[0, 1.58, -0.22]} c={c} round={0.06} rough={0.25} />{[-1, 1].flatMap((x) => [[0.68, -0.32], [-1.02, 0.2]].map(([z, r], j) => <Bx key={`${x}${j}`} s={[0.09, 0.86, 0.1]} p={[x * 0.72, 1.2, z]} r={[r, 0, 0]} c={c} />))}<Bx s={[0.08, 0.8, 0.1]} p={[0.73, 1.18, -0.3]} c={c} /><Bx s={[0.08, 0.8, 0.1]} p={[-0.73, 1.18, -0.3]} c={c} />
  {open ? null : <><Bx s={[1.38, 0.66, 1.5]} p={[0, 1.18, -0.2]} c="#3a5468" round={0.05} rough={0.1} /></>}
  {[-0.38, 0.38].map((x) => <Bx key={x} s={[0.55, 0.62, 0.16]} p={[x, 1.0, -0.62]} c="#7a4a34" round={0.06} />)}
  {[-1, 1].flatMap((q) => [1.08, -1.08].map((z) => <group key={`${q}${z}`} position={[q * 0.8, 0.34, z]} rotation={[0, 0, Math.PI / 2]}><Cyl r={0.35} h={0.24} p={[0, 0, 0]} c="#1c1d24" /><Cyl r={0.2} h={0.26} p={[0, 0, 0]} c="#d8dee8" /><Cyl r={0.07} h={0.28} p={[0, 0, 0]} c="#7a8494" /></group>))}
  {[-0.58, 0.58].map((x) => <React.Fragment key={x}><Cyl r={0.17} h={0.06} p={[x, 0.66, 1.74]} rot={[Math.PI / 2, 0, 0]} c="#e8ecf4" /><Ball r={0.135} s={[1, 1, 0.4]} p={[x, 0.66, 1.77]} c="#fff4c0" e={0.9} /><Bx s={[0.26, 0.14, 0.04]} p={[x, 0.68, -1.75]} c="#e2281e" e={0.5} /></React.Fragment>)}
  <Bx s={[0.72, 0.2, 0.05]} p={[0, 0.62, 1.75]} c="#2a2c34" />{[-0.05, 0.04].map((y) => <Bx key={y} s={[0.68, 0.025, 0.03]} p={[0, 0.62 + y, 1.785]} c="#c8d0dc" />)}{[1.8, -1.8].map((z) => <Bx key={z} s={[1.66, 0.13, 0.12]} p={[0, 0.4, z]} c="#d8dee8" round={0.05} rough={0.2} />)}{open ? <Text p={[0, 0.41, 1.87]} w={0.4} h={0.13} lines={["DRAFTY"]} bg="#fff8e0" fg="#2a3a8a" px={420} /> : null}
  {[-1, 1].map((q) => <Bx key={q} s={[0.16, 0.11, 0.08]} p={[q * 0.92, 0.98, 0.72]} c={c} />)}
  {[-1, 1].map((q) => open ? <group key={q} position={[q * 0.86, 0, 0.72]} rotation={[0, -q * 1.1, 0]}><Bx s={[0.08, 0.52, 1.0]} p={[0, 0.62, -0.5]} c={c} round={0.03} /><Bx s={[0.03, 0.42, 0.8]} p={[-q * 0.04, 0.6, -0.5]} c="#7a4a34" /><Bx s={[0.14, 0.04, 0.05]} p={[q * 0.05, 0.75, -0.82]} c="#e8ecf4" /></group> : <React.Fragment key={q}><Bx s={[0.02, 0.4, 0.02]} p={[q * 0.863, 0.62, 0.62]} c="#1a1a22" /><Bx s={[0.02, 0.4, 0.02]} p={[q * 0.863, 0.62, -0.34]} c="#1a1a22" /><Bx s={[0.03, 0.04, 0.16]} p={[q * 0.87, 0.72, -0.18]} c="#e8ecf4" /></React.Fragment>)}
  {police ? <><Bx s={[1.0, 0.08, 0.26]} p={[0, 1.68, -0.2]} c="#2a2c34" /><Bx s={[0.42, 0.17, 0.24]} p={[-0.27, 1.79, -0.2]} c="#e00818" e={0.6} /><Bx s={[0.42, 0.17, 0.24]} p={[0.27, 1.79, -0.2]} c="#0838f0" e={0.8} />{[-1, 1].map((q) => <React.Fragment key={q}><Bx s={[0.02, 0.3, 2.0]} p={[q * 0.866, 0.58, -0.1]} c="#ffffff" /><Text p={[q * 0.885, 0.58, -0.1]} r={[0, (q * Math.PI) / 2, 0]} w={1.0} h={0.26} lines={["POLICE"]} fg="#1a2a6a" px={480} /></React.Fragment>)}</> : null}
  {children}
</group>);

// ------------------------------------------------------------------ whole places
const Ground: React.FC<{ c?: string }> = ({ c = "#5c5f6c" }) => <Tx s={[80, 0.1, 90]} p={[0, -0.21, -20]} c={c} t="asphalt" cast={false} rough={0.95} />;
/** one side of a city block, facing the lens: houses at z = 0, sidewalk to z = sw, then the road */
export const Block: React.FC<{ z?: number; sw?: number; first?: number; x0?: number; n?: number; st?: number; tree?: number[]; lamp?: number[]; children?: React.ReactNode }> = ({ z = 0, sw = 6, first = 0, x0 = 0, n = 5, st = 0.6, tree = [], lamp = [], children }) => (<>
  <Ground /><group position={[0, 0, z]}><Tx s={[50, 0.16, sw]} p={[0, -0.08, sw / 2]} c="#a69b8e" t="slab" cast={false} /><Bx s={[50, 0.18, 0.2]} p={[0, -0.085, sw + 0.1]} c="#d8d0c4" /><Bx s={[30, 0.02, 0.16]} p={[0, -0.15, sw + 2.6]} c="#f0c83a" />
    {Array.from({ length: n }, (_, k) => { const j = k - (n - 1) / 2; return <group key={k} position={[x0 + j * 3.62, 0, 0]}><RowHouse i={first + k} st={st} floors={3 + ((first + k) % 2)} shop={(first + k) % 7 === 5 ? "BAKERY" : undefined} /></group>; })}
    {tree.map((x, k) => <CityTree key={k} p={[x, 0, 2.3]} i={k + 1} s={0.95} />)}{lamp.map((x) => <StreetLamp key={x} p={[x, 0, 2.6]} />)}
  </group>{children}</>);
/** looking down the street of doors: row houses on both sides, and terraces of front doors climbing the hill at the end */
export const CityStreet: React.FC<{ n?: number; road?: number; from?: number; z0?: number; hill?: number; cars?: boolean; trees?: boolean; lean?: number; sky?: boolean; on?: (k: number, x: number, y: number) => React.ReactNode }> = ({ n = 6, road = 1.9, from = 0, z0 = 2, hill = 4, cars = true, trees = true, lean = 0, sky, on }) => {
  const X = road + 2.3, end = z0 - n * 3.62 - 3;
  return (<>{sky ? null : <Ground />}
    {Array.from({ length: 14 }, (_, k) => <Bx key={k} s={[0.13, 0.02, 1.0]} p={[0, -0.15, 6 - k * 2.2]} c="#f0c83a" />)}
    {[-1, 1].map((q) => <React.Fragment key={q}><Tx s={[2.3, 0.16, 60]} p={[q * (road + 1.15), -0.08, end + 32]} c="#a69b8e" t="slab" cast={false} /><Bx s={[0.18, 0.18, 60]} p={[q * road, -0.075, end + 32]} c="#d8d0c4" />
      {Array.from({ length: n - from }, (_, j) => { const k = j + from, i = k * 2 + (q > 0 ? 1 : 0); return <group key={k} position={[q * X, 0, z0 - k * 3.62]} rotation={[((k % 3) - 1) * lean * 0.35, 0, q * lean]}><group rotation={[0, (-q * Math.PI) / 2, 0]}><RowHouse i={i + 2} lite={k > 2} balcony={k % 2 === 0} land={0.6} shop={i === 5 ? "BAKERY" : i === 8 ? "TOYS" : undefined} on={on ? (f, x, y) => on(i * 3 + f, x, y) : undefined} /></group></group>; })}
      {trees ? [1, 3, 5].map((k) => <CityTree key={k} p={[q * (road + 0.45), 0, z0 - k * 3.62 - (q > 0 ? 1.8 : 0)]} s={0.85} i={k + q} />) : null}
      {[0, 2, 4].map((k) => <StreetLamp key={k} p={[q * (road + 0.35), 0, z0 - k * 3.62 - (q > 0 ? 0 : 1.8)]} />)}</React.Fragment>)}
    {cars ? <><Car p={[-road + 0.72, -0.15, z0 - 9]} c="#3a8ad0" /><Car p={[road - 0.72, -0.15, z0 - 13.5]} yaw={Math.PI} c="#e2503a" /></> : null}
    <Tx s={[40, 0.16, 3.2]} p={[0, -0.08, end + 0.2]} c="#a69b8e" t="slab" cast={false} />
    {Array.from({ length: hill }, (_, r) => <group key={r} position={[(r % 2) * 1.6, r * 6.2, end - 1.4 - r * 6]}>{r ? <><Tx s={[44, 6.2, 0.4]} p={[0, -3.1, 2.6]} c="#a09488" t="stone" /><Tx s={[44, 0.2, 3]} p={[0, -0.1, 1.2]} c="#a69b8e" t="slab" /><Rail x0={-12} x1={12} z={2.7} n={60} /></> : null}{Array.from({ length: 7 }, (_, k) => <group key={k} position={[(k - 3) * 3.62, 0, 0]}><RowHouse i={k * 3 + r * 5 + 1} lite balcony floors={3} /></group>)}{[-5.4, 1.8, 9].map((x) => <StreetLamp key={x} p={[x, 0, 2.2]} />)}</group>)}
  </>);
};
/** a facade straight on, close: one centred front door with a low step */
export const Front: React.FC<{ p?: V3; i: number; open?: number; col?: string; plate?: string; pots?: boolean }> = ({ p = [0, 0, 0], i, open, col, plate, pots }) => (<><Ground /><group position={p}><Tx s={[40, 0.16, 5]} p={[0, -0.08, 2.5]} c="#a69b8e" t="slab" cast={false} /><RowHouse i={i} w={5} dx={0} st={0.2} open={open} col={col} plate={plate} pots={pots} />{[-1, 1].map((q) => <group key={q} position={[q * 4.32, 0, 0]}><RowHouse i={i + 3 + q} /></group>)}</group></>);
