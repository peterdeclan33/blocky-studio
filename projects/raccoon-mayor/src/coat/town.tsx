// Button Square: a whole town in a ring round the plaza (centre 0, 0, 3), so turning the ring gives every shot its own
// backdrop. Every building is one merged mesh with painted-in shade; its glass is a second one (sky by day, lamplight
// after sunset). `turn` picks what is straight behind the actors; buildings behind the lens are not drawn.
import React from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { CLK } from "./clock";

type Part = { g: THREE.BufferGeometry; c: string; p: V3; r?: V3; s?: V3 };
const col = new THREE.Color(), m4 = new THREE.Matrix4(), eu = new THREE.Euler(), qu = new THREE.Quaternion();
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** one mesh from many parts; colours go darker toward the ground (soft fake occlusion) and vary a little per part */
const weld = (parts: Part[], shade = true) => {
  const out = parts.map((q, k) => {
    const g = (q.g.index ? q.g.toNonIndexed() : q.g.clone()) as THREE.BufferGeometry;
    for (const n of Object.keys(g.attributes)) if (n !== "position" && n !== "normal") g.deleteAttribute(n);
    m4.compose(new THREE.Vector3(...q.p), qu.setFromEuler(eu.set(...(q.r ?? [0, 0, 0]))), new THREE.Vector3(...(q.s ?? [1, 1, 1]))); g.applyMatrix4(m4);
    const P = g.attributes.position, C = new Float32Array(P.count * 3), v = 0.97 + 0.06 * hash(k * 3.7);
    col.set(q.c);
    for (let i = 0; i < P.count; i++) { const f = shade ? v * (0.68 + 0.32 * Math.min(1, Math.max(0, P.getY(i) / 1.6))) : v; C[i * 3] = col.r * f; C[i * 3 + 1] = col.g * f; C[i * 3 + 2] = col.b * f; }
    g.setAttribute("color", new THREE.BufferAttribute(C, 3)); return g;
  });
  return mergeGeometries(out);
};
const paint = (() => { let m: THREE.MeshStandardMaterial | null = null; return () => (m ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0 })); })();
const leafM = (() => { let m: THREE.MeshStandardMaterial | null = null; return () => (m ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 })); })();
const B = (w: number, h: number, d: number, p: V3, c: string, r?: V3, round = 0.03): Part => ({ g: Math.min(w, h, d) > 0.12 ? rbox(w, h, d, round) : geoOf(`tb${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`, () => new THREE.BoxGeometry(w, h, d)), c, p, r });
const Cy = (r1: number, r2: number, h: number, p: V3, c: string, r?: V3, seg = 18): Part => ({ g: geoOf(`tc${r1}|${r2}|${h}|${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg)), c, p, r });
const O = (r: number, p: V3, c: string, s: V3 = [1, 1, 1], det = 2): Part => ({ g: geoOf(`to${det}`, () => new THREE.IcosahedronGeometry(1, det)), c, p, s: [s[0] * r, s[1] * r, s[2] * r] });

/** how lit the town is: 0 day, 1 night */
export type Glow = { k: number };
const signTex = (t: string, fg: string, bg: string, w: number, h: number) => canvasTexture(`sg|${t}|${fg}|${bg}`, Math.round((256 * w) / h), 256, (g, W, H) => {
  g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = 10; g.beginPath(); g.roundRect(14, 14, W - 28, H - 28, 26); g.stroke();
  g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "800 150px Poppins, Arial, sans-serif"; g.fillText(t, W / 2, H / 2 + 10, W - 80);
});
const Sign: React.FC<{ t: string; fg: string; bg: string; w: number; h: number; p: V3; k: number }> = ({ t, fg, bg, w, h, p, k }) => { const map = signTex(t, fg, bg, w, h); return (<group position={p}><mesh geometry={rbox(w + 0.14, h + 0.14, 0.12, 0.04)} material={plastic("#5a3a24", { rough: 0.6 })} castShadow /><mesh position={[0, 0, 0.066]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={map} roughness={0.7} emissive="#ffffff" emissiveMap={map} emissiveIntensity={0.55 * k} /></mesh></group>); };

type Shop = { w: number; fl: number; wall: string; trim: string; roof: string; awn: [string, string]; sign: string; sc: [string, string]; top?: "gable" | "mansard" | "flat" | "round"; goods: "coats" | "buttons" | "cakes" | "hats" | "books" | "pasta" | "flowers" | "mail"; shutter?: string };
const FH = 2.7, GF = 3.3; // floor heights
const windowAt = (S: Shop, x: number, y: number, z: number, out: Part[], glass: Part[], seed: number) => {
  out.push(B(1.16, 1.5, 0.12, [x, y, z], S.trim), B(1.4, 0.1, 0.3, [x, y - 0.78, z + 0.08], S.trim), B(1.3, 0.12, 0.2, [x, y + 0.8, z + 0.04], S.trim));
  glass.push({ g: geoOf("tw", () => new THREE.BoxGeometry(0.92, 1.26, 0.06)), c: hash(seed) > 0.35 ? "#ffffff" : "#8a8a9a", p: [x, y, z + 0.05] });
  out.push(B(0.05, 1.26, 0.05, [x, y, z + 0.09], S.trim), B(0.92, 0.05, 0.05, [x, y + 0.12, z + 0.09], S.trim));
  if (S.shutter) for (const q of [-1, 1]) out.push(B(0.4, 1.4, 0.07, [x + q * 0.82, y, z + 0.04], S.shutter), ...[-0.4, -0.13, 0.13, 0.4].map((d) => B(0.3, 0.05, 0.04, [x + q * 0.82, y + d, z + 0.09], S.trim)));
  if (hash(seed + 5) > 0.45) { out.push(B(1.2, 0.24, 0.26, [x, y - 0.66, z + 0.24], "#8a4a2a")); for (let i = 0; i < 7; i++) out.push(O(0.13, [x - 0.5 + i * 0.165, y - 0.5 + 0.05 * hash(seed + i), z + 0.26], ["#4c9a3e", "#ff5a6a", "#4c9a3e", "#ffd23a"][i % 4], [1, 0.9, 1], 1)); }
};
const goods = (k: Shop["goods"], x: number, z: number, out: Part[]) => {
  const C = ["#ffc91f", "#e0342f", "#2f9fe0", "#3f9a45", "#a77be0", "#ff7fb0"];
  if (k === "coats") for (let i = 0; i < 3; i++) { const q = x - 0.62 + i * 0.62, c = C[(i * 2 + Math.round(x * 3) + 12) % 6]; out.push(B(0.42, 0.95, 0.2, [q, 1.42, z], c, undefined, 0.06), B(0.14, 0.62, 0.16, [q - 0.26, 1.55, z], c, [0, 0, -0.16], 0.05), B(0.14, 0.62, 0.16, [q + 0.26, 1.55, z], c, [0, 0, 0.16], 0.05), O(0.03, [q, 1.6, z + 0.11], "#ffffff"), O(0.03, [q, 1.4, z + 0.11], "#ffffff"), O(0.03, [q, 1.2, z + 0.11], "#ffffff")); }
  else if (k === "buttons") for (let i = 0; i < 6; i++) out.push(Cy(0.24, 0.24, 0.07, [x - 0.62 + (i % 3) * 0.62, 1.2 + Math.floor(i / 3) * 0.62, z], C[i], [Math.PI / 2, 0, 0]), ...[-1, 1].map((q) => O(0.035, [x - 0.62 + (i % 3) * 0.62 + q * 0.07, 1.2 + Math.floor(i / 3) * 0.62, z + 0.05], "#3a2412")));
  else if (k === "cakes") for (let i = 0; i < 3; i++) out.push(Cy(0.24, 0.26, 0.2, [x - 0.62 + i * 0.62, 1.1, z], C[5 - i]), Cy(0.17, 0.18, 0.18, [x - 0.62 + i * 0.62, 1.28, z], "#fff4e0"), O(0.06, [x - 0.62 + i * 0.62, 1.42, z], "#e0342f"));
  else if (k === "hats") for (let i = 0; i < 3; i++) out.push(Cy(0.04, 0.04, 0.4 + i * 0.12, [x - 0.62 + i * 0.62, 1.1, z], "#5a3a24"), Cy(0.27, 0.27, 0.04, [x - 0.62 + i * 0.62, 1.34 + i * 0.1, z], C[i + 1]), Cy(0.16, 0.18, 0.26, [x - 0.62 + i * 0.62, 1.48 + i * 0.1, z], C[i + 1]));
  else if (k === "books") for (let i = 0; i < 16; i++) out.push(B(0.1, 0.36 + 0.1 * hash(i), 0.2, [x - 0.75 + (i % 8) * 0.21, 1.2 + Math.floor(i / 8) * 0.6, z], C[(i * 5) % 6], undefined, 0.01));
  else if (k === "pasta") for (let i = 0; i < 3; i++) out.push(...[0, 1, 2, 3].map((j) => B(0.46, 0.09, 0.26, [x - 0.62 + i * 0.62, 1.06 + j * 0.09, z], ["#e8b04a", "#c8321f", "#ffe9a8", "#ffd84a"][j], undefined, 0.02)));
  else for (let i = 0; i < 8; i++) out.push(O(0.2, [x - 0.75 + (i % 4) * 0.5, 1.15 + Math.floor(i / 4) * 0.4, z], ["#4c9a3e", ...C][(i * 3) % 7], [1, 1, 1], 1));
};
const shopParts = (S: Shop, seed: number): { solid: Part[]; glass: Part[] } => {
  const o: Part[] = [], gl: Part[] = [], H = GF + S.fl * FH, w = S.w, d = 5;
  o.push(B(w, H, d, [0, H / 2, -d / 2], S.wall, undefined, 0.05), B(w + 0.12, 0.45, 0.2, [0, 0.22, 0.02], "#8a8078"), B(w + 0.16, 0.2, 0.3, [0, GF + 0.05, 0.04], S.trim));
  for (const q of [-1, 1]) for (let i = 0; i < Math.floor(H / 0.62); i++) o.push(B(i % 2 ? 0.46 : 0.3, 0.3, 0.1, [q * (w / 2 - (i % 2 ? 0.2 : 0.12)), 0.6 + i * 0.62, 0.02], S.trim)); // corner stones
  for (let i = 0; i < 16; i++) o.push(B(0.34, 0.13, 0.05, [(hash(seed + i) - 0.5) * (w - 1.2), GF + 0.4 + hash(seed + i * 3) * (H - GF - 0.8), 0.01], i % 2 ? S.trim : S.roof)); // loose bricks
  // shop front: door on one side, a lit display window on the other
  const dx = (seed % 2 ? 1 : -1) * (w / 2 - 1.0), wx = -Math.sign(dx) * 0.65, ww = w - 2.6;
  o.push(B(1.3, 2.5, 0.12, [dx, 1.25, 0.04], S.trim), B(1.06, 2.3, 0.14, [dx, 1.15, 0.06], S.awn[0]), O(0.07, [dx - 0.36, 1.1, 0.18], "#ffd45a"), B(1.5, 0.14, 0.6, [dx, 0.07, 0.35], "#a89c8a"));
  gl.push({ g: rbox(0.72, 0.9, 0.05, 0.02), c: "#ffffff", p: [dx, 1.65, 0.13] });
  o.push(B(ww + 0.24, 1.9, 0.12, [wx, 1.6, 0.03], S.trim), B(ww + 0.1, 0.12, 0.5, [wx, 0.72, 0.2], S.trim)); gl.push({ g: rbox(ww, 1.66, 0.04, 0.02), c: "#ffffff", p: [wx, 1.6, 0.08] });
  goods(S.goods, wx, 0.28, o); for (const q of [-1, 1]) o.push(B(0.07, 1.8, 0.4, [wx + (q * ww) / 2, 1.6, 0.24], S.trim));
  // striped awning with a scalloped edge
  const n = Math.round(w / 0.5), aw = (w - 0.3) / n;
  for (let i = 0; i < n; i++) { const x = -w / 2 + 0.15 + aw * (i + 0.5), c = S.awn[i % 2]; o.push(B(aw, 0.05, 1.35, [x, 2.86, 0.62], c, [0.42, 0, 0]), { g: geoOf(`sc${aw.toFixed(3)}`, () => new THREE.CylinderGeometry(aw / 2, aw / 2, 0.05, 14, 1, false, Math.PI / 2, Math.PI)), c, p: [x, 2.6, 1.24], r: [Math.PI / 2, 0, 0] }); }
  const nw = w > 5.4 ? 3 : 2;
  for (let f = 0; f < S.fl; f++) for (let i = 0; i < nw; i++) windowAt(S, (i - (nw - 1) / 2) * (w / nw), GF + 1.75 + f * FH, 0.02, o, gl, seed * 7 + f * 3 + i);
  const top = S.top ?? "gable";
  o.push(B(w + 0.5, 0.24, 0.5, [0, H, 0.08], S.trim)); for (let i = 0; i < Math.round(w / 0.45); i++) o.push(B(0.16, 0.2, 0.26, [-w / 2 + 0.2 + i * 0.45, H - 0.2, 0.1], S.trim));
  if (top === "gable") { const rh = w * 0.52, sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, rh); o.push({ g: new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }), c: S.wall, p: [0, H, -d] }); const L = Math.hypot(w / 2 + 0.35, rh + 0.35), a = Math.atan2(rh, w / 2);
    for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, r = 0.06 * (i % 2); o.push(B(L / 6 + 0.1, 0.16 + r * 0.3, d + 0.7, [q * (w / 2 + 0.3) * (1 - u), H + (rh + 0.1) * u + 0.02, -d / 2 + 0.05], S.roof, [0, 0, -q * a + q * 0.07], 0.03)); }
    windowAt({ ...S, shutter: undefined }, 0, H + rh * 0.4, 0.02, o, gl, seed + 99); }
  else if (top === "mansard") { for (let i = 0; i < 5; i++) o.push(B(w + 0.2 - i * 0.24, 0.4, d + 0.2 - i * 0.3, [0, H + 0.3 + i * 0.36, -d / 2], S.roof, undefined, 0.05)); for (const x of [-w / 4, w / 4]) { o.push(B(1.2, 1.4, 1.0, [x, H + 0.95, -0.3], S.trim, undefined, 0.05), B(1.4, 0.16, 1.2, [x, H + 1.7, -0.25], S.roof)); gl.push({ g: rbox(0.8, 0.95, 0.05, 0.02), c: "#ffffff", p: [x, H + 0.95, 0.22] }); } }
  else if (top === "round") { const g = geoOf(`rd${w}`, () => new THREE.CylinderGeometry(w * 0.34, w * 0.34, 0.5, 32, 1, false, -Math.PI / 2, Math.PI)); o.push({ g, c: S.wall, p: [0, H + 0.1, -0.2], r: [Math.PI / 2, Math.PI, 0] as V3 }, B(w * 0.98, 0.55, d, [0, H + 0.25, -d / 2 - 0.3], S.roof, undefined, 0.06), Cy(0.55, 0.55, 0.12, [0, H + 0.85, 0.1], S.trim, [Math.PI / 2, 0, 0]), Cy(0.42, 0.42, 0.12, [0, H + 0.85, 0.13], S.awn[0], [Math.PI / 2, 0, 0])); }
  else o.push(B(w + 0.1, 0.7, 0.3, [0, H + 0.35, 0], S.trim, undefined, 0.06), Cy(0.9, 0.9, 1.3, [w * 0.2, H + 1.6, -2.4], "#9a6a44"), Cy(0, 1.05, 0.7, [w * 0.2, H + 2.6, -2.4], S.roof), ...[-1, 1].map((q) => Cy(0.07, 0.07, 1.2, [w * 0.2 + q * 0.6, H + 0.6, -2], "#5a4030")));
  o.push(B(0.7, 1.6, 0.7, [w * 0.3, H + (top === "gable" ? 1.3 : 1.4), -3.2], "#a8584a", undefined, 0.04), B(0.86, 0.2, 0.86, [w * 0.3, H + (top === "gable" ? 2.1 : 2.2), -3.2], S.trim));
  return { solid: o, glass: gl };
};
const SHOPS: Shop[] = [
  { w: 6.0, fl: 2, wall: "#ffb84a", trim: "#fff4e0", roof: "#c8482f", awn: ["#e0342f", "#fff8ee"], sign: "COATS", sc: ["#ffffff", "#c8321f"], goods: "coats", shutter: "#2f8a7a" },
  { w: 5.2, fl: 1, wall: "#5cc4b4", trim: "#fff8ea", roof: "#345a86", awn: ["#ff8a3a", "#fff4e0"], sign: "BUTTONS", sc: ["#fff0c0", "#1f6a6a"], goods: "buttons", top: "round" },
  { w: 5.8, fl: 2, wall: "#ff8f8a", trim: "#fff6ee", roof: "#6a4a8a", awn: ["#2f8fd0", "#ffffff"], sign: "MORE COATS", sc: ["#ffffff", "#2a5a9a"], goods: "coats", top: "mansard", shutter: "#5a7ac0" },
  { w: 5.0, fl: 2, wall: "#8fcf72", trim: "#fffbe8", roof: "#b8502f", awn: ["#ffc81a", "#fff8e0"], sign: "BAKERY", sc: ["#7a3a1a", "#ffe6a8"], goods: "cakes", shutter: "#c8602f" },
  { w: 5.6, fl: 1, wall: "#f4e0b0", trim: "#8a5a3a", roof: "#3f7a5a", awn: ["#3f9a45", "#fff8e8"], sign: "LASAGNA", sc: ["#fff4d0", "#a8301f"], goods: "pasta", top: "gable" },
  { w: 5.4, fl: 2, wall: "#6aa8ea", trim: "#ffffff", roof: "#d0603a", awn: ["#ff6fa0", "#fff4f8"], sign: "BIG COATS", sc: ["#ffffff", "#b03a72"], goods: "coats", top: "flat", shutter: "#f6f0e0" },
  { w: 5.0, fl: 2, wall: "#c08ae0", trim: "#fff4ff", roof: "#4a4a86", awn: ["#6a3aa0", "#ffe6ff"], sign: "HATS", sc: ["#ffe04a", "#5a2a90"], goods: "hats", top: "gable", shutter: "#ffd45a" },
  { w: 6.0, fl: 1, wall: "#ffd75a", trim: "#ffffff", roof: "#2f7a8a", awn: ["#2f8a7a", "#f4fff8"], sign: "FLOWERS", sc: ["#ffffff", "#2f7a4a"], goods: "flowers", top: "mansard" },
  { w: 5.2, fl: 2, wall: "#f07a52", trim: "#fff0dc", roof: "#3f4a6a", awn: ["#1f3f94", "#e8f0ff"], sign: "BOOKS", sc: ["#ffe9b0", "#2a3a5a"], goods: "books", top: "round", shutter: "#2a4a7a" },
  { w: 5.6, fl: 2, wall: "#e8eef4", trim: "#5a8ac0", roof: "#c8402f", awn: ["#e0342f", "#ffffff"], sign: "TINY COATS", sc: ["#ffffff", "#e06a1a"], goods: "coats", top: "gable", shutter: "#e0542f" },
];
const hallParts = (): { solid: Part[]; glass: Part[] } => {
  const o: Part[] = [], g: Part[] = [], W = "#fff2da", T = "#e8cfa0", R = "#2f8a80", S: Shop = { ...SHOPS[0], trim: "#d8b878", shutter: undefined };
  o.push(B(12, 6.4, 6, [0, 3.2 + 0.9, -3], W, undefined, 0.06)); for (let i = 0; i < 5; i++) o.push(B(9 - i * 0.6, 0.18, 0.4, [0, 0.09 + i * 0.18, 2.2 - i * 0.36], i % 2 ? "#d8ccb8" : "#e4dac8")); o.push(B(12.4, 0.9, 3, [0, 0.45, -1.3], "#cbbda6", undefined, 0.04));
  o.push(B(7, 0.7, 2.0, [0, 6.35, 0.4], T, undefined, 0.05)); const sh = new THREE.Shape(); sh.moveTo(-3.8, 0); sh.lineTo(3.8, 0); sh.lineTo(0, 1.9); o.push({ g: new THREE.ExtrudeGeometry(sh, { depth: 1.9, bevelEnabled: false }), c: W, p: [0, 6.7, -0.5] }); for (const q of [-1, 1]) o.push(B(4.4, 0.22, 2.3, [q * 1.98, 7.7, 0.4], R, [0, 0, -q * 0.463]));
  for (let i = 0; i < 4; i++) { const x = -2.7 + i * 1.8; o.push(Cy(0.27, 0.32, 4.6, [x, 3.35, 1.0], "#fffaf0", undefined, 20), B(0.85, 0.26, 0.85, [x, 1.05, 1.0], T), B(0.85, 0.3, 0.85, [x, 5.85, 1.0], T)); }
  o.push(B(2.0, 3.4, 0.14, [0, 2.6, 0.05], T), B(1.7, 3.1, 0.16, [0, 2.45, 0.08], R), B(0.05, 3.1, 0.2, [0, 2.45, 0.1], T)); for (const q of [-1, 1]) o.push(O(0.09, [q * 0.2, 2.4, 0.22], "#ffd45a"));
  for (const x of [-4.9, -3.6, 3.6, 4.9]) for (const y of [2.5, 5.2]) windowAt(S, x * 0.98, y, 0.04, o, g, 11 + x * 3 + y);
  o.push(B(12.6, 0.3, 6.5, [0, 7.35, -3], T, undefined, 0.05)); for (let i = 0; i < 4; i++) o.push(B(11.6 - i * 1.1, 0.42, 5.6 - i * 0.7, [0, 7.7 + i * 0.38, -3], R, undefined, 0.05));
  // the clock tower
  o.push(B(3.2, 4.4, 3.2, [0, 10.6, -2.6], W, undefined, 0.06), B(3.6, 0.3, 3.6, [0, 12.9, -2.6], T), B(3.6, 0.3, 3.6, [0, 9.0, -2.6], T), Cy(1.22, 1.22, 0.14, [0, 11.0, -0.96], "#d8b878", [Math.PI / 2, 0, 0], 40)); for (let i = 0; i < 6; i++) o.push(Cy(1.75 - i * 0.29, 2.1 - i * 0.3, 0.6, [0, 13.3 + i * 0.56, -2.6], R, [0, Math.PI / 4, 0], 4)); o.push(Cy(0.03, 0.03, 1.4, [0, 17.2, -2.6], "#ffd45a"), O(0.2, [0, 16.7, -2.6], "#ffd45a"));
  g.push(Cy(1.04, 1.04, 0.14, [0, 11.0, -0.92], "#ffffff", [Math.PI / 2, 0, 0], 40)); for (let i = 0; i < 12; i++) o.push(B(0.07, i % 3 ? 0.14 : 0.24, 0.05, [Math.sin((i * Math.PI) / 6) * 0.84, 11.0 + Math.cos((i * Math.PI) / 6) * 0.84, -0.84], "#3a2412", [0, 0, (-i * Math.PI) / 6])); o.push(B(0.08, 0.6, 0.05, [0.17, 11.2, -0.83], "#3a2412", [0, 0, -0.7]), B(0.07, 0.78, 0.05, [-0.1, 11.36, -0.82], "#3a2412", [0, 0, 0.26]));
  return { solid: o, glass: g };
};
const treeParts = (seed: number, g: [string, string, string]): Part[] => { const o: Part[] = [Cy(0.12, 0.2, 2.0, [0, 1.0, 0], "#7a4a2a"), Cy(0.07, 0.1, 0.9, [0.28, 1.9, 0], "#7a4a2a", [0, 0, -0.7])]; for (let i = 0; i < 13; i++) { const a = i * 2.4 + seed, y = i / 12, r = Math.sin(0.35 + y * 2.5) * 0.95; o.push(O(0.72 - y * 0.18, [Math.sin(a) * r, 2.15 + y * 1.75, Math.cos(a) * r], g[(i + (y > 0.6 ? 1 : 0)) % 3], [1, 0.92, 1], 1)); } return o; };
const GREEN: [string, string, string] = ["#4f9e3a", "#6fb84a", "#3f8a36"], BLOSSOM: [string, string, string] = ["#ff9ac0", "#ffc0d8", "#f27fae"];
const Weld: React.FC<{ id: string; make: () => Part[]; leaf?: boolean; shade?: boolean }> = ({ id, make, leaf, shade = true }) => <mesh geometry={geoOf(`weld|${id}`, () => weld(make(), shade))} material={leaf ? leafM() : paint()} castShadow receiveShadow />;
const Glass: React.FC<{ id: string; make: () => Part[]; k: number }> = ({ id, make, k }) => <mesh geometry={geoOf(`glass|${id}`, () => weld(make(), false))} receiveShadow><meshStandardMaterial vertexColors color={k > 0.3 ? "#e8902a" : "#9fd4f4"} roughness={0.12} metalness={0.1} emissive={k > 0.3 ? "#ff8420" : "#7ab8e8"} emissiveIntensity={k > 0.3 ? 0.2 + 0.5 * k : 0.12} /></mesh>;

// ------------------------------------------------------------------ street furniture
const lampParts = (): Part[] => [Cy(0.2, 0.26, 0.3, [0, 0.15, 0], "#23463f"), Cy(0.06, 0.09, 3.4, [0, 1.8, 0], "#23463f"), Cy(0.13, 0.13, 0.1, [0, 2.4, 0], "#ffd45a"), B(1.1, 0.07, 0.07, [0, 3.4, 0], "#23463f"), ...[-1, 1].flatMap((q) => [Cy(0.02, 0.2, 0.16, [q * 0.5, 3.33, 0], "#23463f")])];
const Lamp: React.FC<{ p: V3; k: number }> = ({ p, k }) => (<group position={p}><Weld id="lamp" make={lampParts} />{[-1, 1].map((q) => <mesh key={q} position={[q * 0.5, 3.13, 0]} geometry={geoOf("lampb", () => new THREE.SphereGeometry(0.15, 18, 12))}><meshStandardMaterial color="#fff4d8" emissive="#ffc470" emissiveIntensity={0.25 + 3.2 * k} /></mesh>)}</group>);
const benchParts = (): Part[] => [...[-1, 1].flatMap((q) => [B(0.09, 0.45, 0.5, [q * 0.7, 0.22, 0], "#23463f"), B(0.09, 0.6, 0.09, [q * 0.7, 0.7, -0.22], "#23463f")]), ...[0, 1, 2].map((i) => B(1.7, 0.06, 0.14, [0, 0.47, -0.16 + i * 0.17], "#b8743a")), ...[0, 1].map((i) => B(1.7, 0.14, 0.06, [0, 0.68 + i * 0.2, -0.24], "#b8743a"))];
const planterParts = (s: number): Part[] => [B(1.3, 0.5, 0.6, [0, 0.27, 0], "#c86a42", undefined, 0.06), B(1.4, 0.1, 0.7, [0, 0.52, 0], "#e08a5a"), ...Array.from({ length: 16 }, (_, i) => O(0.15 + 0.05 * hash(i + s), [-0.55 + (i % 8) * 0.157, 0.66 + 0.16 * hash(i * 3 + s), -0.15 + Math.floor(i / 8) * 0.3], i % 3 ? "#4f9e3a" : ["#ff5a6a", "#ffd23a", "#c08aff", "#ffffff"][(i + s) % 4], [1, 1, 1], 1))];
const cafeParts = (c: string): Part[] => [Cy(0.5, 0.5, 0.06, [0, 0.75, 0], "#fff8ee", undefined, 24), Cy(0.04, 0.04, 2.5, [0, 1.25, 0], "#ffffff"), Cy(0.3, 0.32, 0.06, [0, 0.03, 0], "#5a5a62"), ...Array.from({ length: 8 }, (_, i): Part => ({ g: geoOf("umb", () => new THREE.ConeGeometry(1.25, 0.55, 3, 1, false, 0, Math.PI / 4).toNonIndexed()), c: i % 2 ? "#fff8ee" : c, p: [0, 2.5, 0], r: [0, (i * Math.PI) / 4, 0] })), ...[-1, 1].flatMap((q) => [B(0.4, 0.06, 0.4, [q * 0.85, 0.45, 0], c), B(0.06, 0.5, 0.4, [q * 1.04, 0.7, 0], c), Cy(0.04, 0.04, 0.45, [q * 0.85, 0.22, 0], "#5a5a62")]), Cy(0.07, 0.05, 0.1, [0.15, 0.84, 0.1], "#e0342f")];
const fountainParts = (): Part[] => [Cy(1.9, 2.0, 0.55, [0, 0.27, 0], "#d8ccb8", undefined, 40), Cy(2.02, 2.02, 0.1, [0, 0.57, 0], "#efe6d6", undefined, 40), Cy(0.3, 0.42, 1.2, [0, 1.0, 0], "#d8ccb8"), Cy(0.95, 0.5, 0.26, [0, 1.62, 0], "#efe6d6", undefined, 30), Cy(0.16, 0.22, 0.6, [0, 2.0, 0], "#d8ccb8")];
/** a stone raccoon in a coat: the founder */
const statueParts = (): Part[] => [B(1.5, 1.3, 1.5, [0, 0.65, 0], "#c8bba6", undefined, 0.05), B(1.75, 0.2, 1.75, [0, 1.35, 0], "#dcd0bc"), Cy(0.32, 0.55, 1.3, [0, 2.1, 0], "#b98a4a", undefined, 16), B(0.72, 0.5, 0.52, [0, 3.0, 0], "#c89a58", undefined, 0.1), ...[-1, 1].flatMap((q) => [O(0.14, [q * 0.27, 3.3, 0], "#c89a58"), B(0.16, 0.7, 0.18, [q * 0.42, 2.3, 0.1], "#b98a4a", [-0.2, 0, q * 0.3], 0.06)]), B(0.5, 0.2, 0.2, [0, 2.9, 0.3], "#d8ae6c", undefined, 0.07), Cy(0.42, 0.42, 0.05, [0, 3.3, 0], "#a87a3e"), Cy(0.26, 0.28, 0.45, [0, 3.54, 0], "#a87a3e")];

const ground = () => canvasTexture("tground", 2048, 2048, (g, W) => {
  // rings of warm paving round the centre, darker joints, a button in the middle (the town's badge)
  g.fillStyle = "#7d6850"; g.fillRect(0, 0, W, W); const C = W / 2, cs = ["#cdb48e", "#c2a67e", "#d6bf9b", "#c8ae87", "#b99c75"], rw = 23;
  for (let r = 1; r * rw < C; r++) { const n = Math.round((2 * Math.PI * r * rw) / 40), ring = r % 9 === 0; for (let i = 0; i < n; i++) { const a0 = ((i + (r % 2) * 0.5) / n) * Math.PI * 2, da = (Math.PI * 2) / n, pad = 2.2 / (r * rw); g.fillStyle = ring ? (i % 2 ? "#b8623f" : "#c87450") : cs[Math.floor(hash(r * 31 + i) * 5)]; g.beginPath(); g.arc(C, C, r * rw + rw - 3, a0 + pad, a0 + da - pad); g.arc(C, C, r * rw + 2, a0 + da - pad, a0 + pad, true); g.closePath(); g.fill(); } }
  g.fillStyle = "#d68a62"; g.beginPath(); g.arc(C, C, rw - 2, 0, 7); g.fill();
});
const R0 = 13.2; // the ring of house fronts
type Item = { a: number; w: number; id: string };
const RING: Item[] = (() => { const o: Item[] = [{ a: 0, w: 13.2, id: "hall" }]; let a = 6.9, i = 0; const T = Math.PI * 2 * R0; while (a < T - 9) { const s = SHOPS[i % SHOPS.length]; o.push({ a: a + s.w / 2 + 0.05, w: s.w, id: `s${i % SHOPS.length}` }); a += s.w + 0.15 + (i % 3 === 2 ? 1.6 : 0); i++; } return o.map((q) => ({ ...q, a: q.a / R0 })); })();
const PROPS: [number, number, string][] = [ // angle, radius, what
  ...Array.from({ length: 10 }, (_, i): [number, number, string] => [0.31 + (i * Math.PI) / 5, 9.0, "lamp"]),
  [0.62, 10.6, "tree"], [1.26, 10.4, "blossom"], [1.9, 10.6, "tree"], [2.5, 10.4, "blossom"], [3.14, 10.6, "tree"], [3.8, 10.4, "tree"], [4.4, 10.6, "blossom"], [5.02, 10.4, "tree"], [5.66, 10.6, "blossom"], [0.36, 11.0, "tree"], [-0.36, 11.0, "tree"],
  [0.8, 9.7, "cafe#e0342f"], [1.06, 10.0, "cafe#2f8fd0"], [2.15, 9.8, "bench"], [2.8, 9.8, "cafe#ffb81a"], [3.45, 9.6, "bench"], [4.1, 9.8, "cafe#3f9a45"], [4.7, 9.8, "bench"], [5.35, 9.8, "cafe#ff6fa0"], [0.5, 9.3, "planter1"], [1.6, 9.4, "planter2"], [2.35, 9.3, "planter3"], [3.0, 9.4, "planter4"], [3.62, 9.4, "planter1"], [4.25, 9.3, "planter2"], [4.9, 9.4, "planter3"], [5.5, 9.4, "planter4"], [6.0, 9.4, "planter1"], [0.17, 9.6, "planter2"], [-0.17, 9.6, "planter3"], [1.75, 9.0, "fountain"], [3.27, 9.0, "statue"],
];
const Clouds: React.FC<{ tint: string }> = ({ tint }) => (<>{[[-26, 30, -70, 1.5], [6, 41, -78, 1.7], [30, 31, -66, 1.2], [-52, 38, -74, 2.0], [58, 40, -80, 1.8], [-10, 54, -90, 1.6], [22, 58, -90, 1.4]].map(([x, y, z, s], i) => <mesh key={i} position={[x + ((CLK.T * 0.35 + i * 3) % 40) - 10, y, z]} scale={[s * 1.7, s * 1.5, s * 1.3]} geometry={geoOf(`cloud${i % 3}`, () => weld(Array.from({ length: 11 }, (_, j): Part => { const u = j / 10 - 0.5; return O(0.9 + 0.75 * Math.cos(u * 3) + 0.3 * hash(j + i * 9), [u * 6.4, 0.45 * hash(j * 3 + i) + 0.7 * Math.cos(u * 3), 0.6 * (hash(j * 7) - 0.5)], "#ffffff", [1, 0.86, 0.8], 3); }), false))}><meshStandardMaterial color={tint} emissive={tint} emissiveIntensity={0.42} roughness={1} fog={false} /></mesh>)}</>);
const hillParts = (): Part[] => Array.from({ length: 26 }, (_, i): Part => { const a = (i / 26) * Math.PI * 2 + 0.1 * hash(i), r = 58 + 26 * (i % 2); return O(1, [Math.sin(a) * r, -7, 3 - Math.cos(a) * r], ["#7ab860", "#8cc66e", "#6aa858"][i % 3], [17 + 6 * hash(i * 3), 13 + 9 * hash(i * 5) + 6 * (i % 2), 14], 3); });

/** turn: radians; which way the town is spun round the plaza. glow: 0 day .. 1 night. cam: the lens, so what is behind it is skipped */
export const Town: React.FC<{ turn?: number; glow?: number; cloud?: string; cam?: [number, number] }> = ({ turn = 0, glow = 0, cloud = "#ffffff", cam = [0, 12] }) => {
  // an item at angle a (0 = straight behind the actors, seen from +z) is drawn when it is on the far side of the lens
  const seen = (a: number, r: number) => { const z = 3 - Math.cos(a + turn) * r; return cam[0] < 0 ? z > cam[1] + 6 : z < 2.5 && z < cam[1] - 6; };
  const at = (a: number, r: number): { position: V3; rotation: V3 } => ({ position: [Math.sin(a + turn) * r, 0, 3 - Math.cos(a + turn) * r], rotation: [0, -(a + turn), 0] });
  return (<>
    <mesh geometry={geoOf("tg", () => new THREE.CircleGeometry(R0 + 1, 96))} material={plastic("#ffffff", { rough: 0.92, map: ground() })} rotation={[-Math.PI / 2, 0, turn]} position={[0, 0.052, 3]} receiveShadow />
    <mesh geometry={geoOf("tlawn", () => new THREE.CircleGeometry(140, 64))} material={plastic("#7fbf62", { rough: 1 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 3]} receiveShadow />
    <group rotation={[0, turn, 0]}><Weld id="hills" make={hillParts} leaf shade={false} /></group>
    <mesh geometry={geoOf("petals", () => weld(Array.from({ length: 150 }, (_, i): Part => { const a = hash(i) * 6.283, r = 2.2 + 9.5 * Math.sqrt(hash(i * 3.1)); return { g: geoOf("petal", () => new THREE.CircleGeometry(0.055, 5)), c: ["#ff9ac0", "#ffc8dc", "#8fc45a", "#ffd45a"][i % 4], p: [Math.sin(a) * r, 0.06, Math.cos(a) * r], r: [-Math.PI / 2, 0, i] }; }), false))} material={leafM()} position={[0, 0, 3]} rotation={[0, turn, 0]} />
    <Clouds tint={cloud} />
    {RING.filter((q) => seen(q.a, R0)).map((q, i) => { const id = q.id, k = +id.slice(1), mk = () => (id === "hall" ? hallParts() : shopParts(SHOPS[k], k + 1)); return (<group key={i} {...at(q.a, R0 + (id === "hall" ? 1.6 : 0))}><Weld id={id} make={() => mk().solid} /><Glass id={id} make={() => mk().glass} k={glow} />{id === "hall" ? <Sign t="TOWN HALL" fg="#8a5a1a" bg="#fff2da" w={3.8} h={0.5} p={[0, 6.35, 1.42]} k={glow} /> : <Sign t={SHOPS[k].sign} fg={SHOPS[k].sc[0]} bg={SHOPS[k].sc[1]} w={Math.min(SHOPS[k].w - 1.2, 0.6 + SHOPS[k].sign.length * 0.42)} h={0.62} p={[0, GF + 0.32, 0.24]} k={glow} />}</group>); })}
    {PROPS.filter(([a, r]) => seen(a, r)).map(([a, r, k], i) => (<group key={i} {...at(a, r)}>
      {k === "lamp" ? <group scale={0.86}><Lamp p={[0, 0.05, 0]} k={glow} /></group> : k === "tree" || k === "blossom" ? <group scale={1.15} rotation={[0, i, 0.02 * Math.sin(CLK.T * 1.1 + i)]}><Weld id={`${k}${i % 3}`} leaf make={() => treeParts(i % 3, k === "tree" ? GREEN : BLOSSOM)} /></group>
        : k === "bench" ? <Weld id="bench" make={benchParts} /> : k.startsWith("cafe") ? <Weld id={k} make={() => cafeParts(k.slice(4))} /> : k.startsWith("planter") ? <Weld id={k} make={() => planterParts(+k.slice(7))} />
        : k === "statue" ? <Weld id="statue" make={statueParts} /> : <><Weld id="fountain" make={fountainParts} /><mesh position={[0, 0.56, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={geoOf("fw", () => new THREE.CircleGeometry(1.75, 36))} material={plastic("#5ac4ee", { rough: 0.08, emissive: "#2a90c8", ei: 0.25 })} />{Array.from({ length: 24 }, (_, j) => { const u = (CLK.T * 1.3 + j * 0.37) % 1, q = (j / 8) * Math.PI * 2; return <mesh key={j} position={[Math.sin(q) * (0.2 + u * 1.2), 2.3 + 1.1 * u - 2.8 * u * u, Math.cos(q) * (0.2 + u * 1.2)]} scale={0.06} geometry={geoOf("to1", () => new THREE.IcosahedronGeometry(1, 1))} material={plastic("#c8f0ff", { emissive: "#8ad8ff", ei: 0.4 })} />; })}</>}
    </group>))}
    {/* light strings from lamp to lamp, over the shop fronts */}
    {Array.from({ length: 10 }, (_, i) => { const a = 0.31 + (i * Math.PI) / 5, b = a + Math.PI / 5; if (!seen((a + b) / 2, 9)) return null; const P = (q: number): V3 => [Math.sin(q + turn) * 9, 3.45, 3 - Math.cos(q + turn) * 9], p = P(a), r = P(b); return <React.Fragment key={`l${i}`}>{Array.from({ length: 13 }, (_, j) => { const u = (j + 0.5) / 13; return <mesh key={j} position={[p[0] + (r[0] - p[0]) * u, 2.93 - Math.sin(u * Math.PI) * 0.7 + 0.02 * Math.sin(CLK.T * 1.6 + j), p[2] + (r[2] - p[2]) * u]} scale={0.075} geometry={geoOf("lampb1", () => new THREE.SphereGeometry(1, 12, 8))}><meshStandardMaterial color={["#ffd45a", "#ff8a6a", "#8ae0ff", "#ffb0d0"][j % 4]} emissive={["#ffb83a", "#ff5a3a", "#3ab8ff", "#ff6aa8"][j % 4]} emissiveIntensity={0.35 + 2.4 * glow} /></mesh>; })}<mesh geometry={geoOf(`wire${i}|${turn.toFixed(3)}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, j) => { const u = j / 8; return new THREE.Vector3(p[0] + (r[0] - p[0]) * u, 3.0 - Math.sin(u * Math.PI) * 0.7, p[2] + (r[2] - p[2]) * u); })), 24, 0.013, 5))} material={plastic("#2a2a34")} /></React.Fragment>; })}
  </>);
};
