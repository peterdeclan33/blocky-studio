// Strict overlap check: every drawn piece (each arm, leg, head, hair, prop, door, wall, rail, step, poster) as an oriented
// box, taken from the real scene tree, tested against every character piece, every STEP frames.
// usage: bash tools/overlap.sh [step] [shots, e.g. 4,8]
import React from "react";
import * as THREE from "three";
const ctx: any = new Proxy({ measureText: () => ({ width: 100 }) }, { get: (o: any, k) => (k in o ? o[k] : k === "createLinearGradient" || k === "createRadialGradient" ? () => ({ addColorStop() {} }) : k === "getImageData" || k === "createImageData" ? (a: number, b: number, c: number, d: number) => ({ data: new Uint8ClampedArray(4 * (c || a) * (d || b)) }) : () => undefined), set: (o, k, v) => ((o[k] = v), true) });
(globalThis as any).document ??= { createElement: () => ({ width: 1, height: 1, getContext: () => ctx, style: {} }), createElementNS: () => ({ style: {} }) };
const ctxVal = new Map<any, any[]>(), R: any = React;
R.useContext = (c: any) => { const s = ctxVal.get(c); return s?.length ? s[s.length - 1] : c._currentValue; };
R.useMemo = (f: any) => f(); R.useRef = (v: any) => ({ current: v }); R.useState = (v: any) => [typeof v === "function" ? v() : v, () => {}]; R.useEffect = R.useLayoutEffect = () => {}; R.useCallback = (f: any) => f;

export type P = { n: string; c: THREE.Vector3; ax: THREE.Vector3[]; h: number[]; r: number; own?: string; round: boolean };
const V = (x: any): [number, number, number] => (x === undefined ? [0, 0, 0] : Array.isArray(x) ? [x[0], x[1], x[2]] : x.isVector3 ? [x.x, x.y, x.z] : [x, x, x]);
const mat = (p: any) => { const e = new THREE.Euler(...V(p.rotation), Array.isArray(p.rotation) && p.rotation[3] ? p.rotation[3] : "XYZ"); return new THREE.Matrix4().compose(new THREE.Vector3(...V(p.position)), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(...(p.scale === undefined ? [1, 1, 1] : V(p.scale)) as [number, number, number])); };
const piece = (n: string, g: THREE.BufferGeometry, M: THREE.Matrix4): P | null => {
  if (!g.boundingBox) g.computeBoundingBox();
  const b = g.boundingBox!, s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()).applyMatrix4(M);
  const ax = [0, 1, 2].map((i) => new THREE.Vector3().setFromMatrixColumn(M, i)), h = ax.map((a, i) => (a.length() * s.getComponent(i)) / 2); ax.forEach((a) => a.normalize());
  if (Math.min(...h) < 0.002) return null;
  return { n, c, ax, h, r: Math.hypot(...h), round: !/Box|Rounded/.test(g.type) && !(g as any).parameters?.width };
};
const walk = (e: any, M: THREE.Matrix4, name: string, out: P[]): void => {
  if (e === null || e === undefined || typeof e === "boolean" || typeof e === "string" || typeof e === "number") return;
  if (Array.isArray(e)) { e.forEach((x) => walk(x, M, name, out)); return; }
  const t = e.type, p = e.props ?? {};
  if (typeof t === "string") {
    if (t === "group" || t === "mesh") { const N = M.clone().multiply(mat(p)); if (t === "mesh" && p.geometry) { const q = piece(name, p.geometry, N); if (q) out.push(q); } walk(p.children, N, name, out); }
    return;
  }
  const c = t?._context ?? (t?.$$typeof && t._currentValue !== undefined ? t : null);
  if (c && "value" in p) { const s = ctxVal.get(c) ?? []; ctxVal.set(c, s); s.push(p.value); walk(p.children, M, name, out); s.pop(); return; }
  if (typeof t === "function") { walk(t(p), M, t.name && t.name !== "Bx" ? `${name}/${t.name}` : name, out); return; }
  if (t?.type || t?.render) { walk((t.type ?? t.render)(p), M, name, out); return; }
  walk(p.children, M, name, out);
};
const depth = (A: P, B: P): number => {
  const d = B.c.clone().sub(A.c); if (d.length() > A.r + B.r) return 0;
  let best = 9; const test = (L: THREE.Vector3) => { const l = L.length(); if (l < 1e-4) return true; L.multiplyScalar(1 / l); const ra = A.ax.reduce((s, a, i) => s + A.h[i] * Math.abs(a.dot(L)), 0), rb = B.ax.reduce((s, a, i) => s + B.h[i] * Math.abs(a.dot(L)), 0), o = ra + rb - Math.abs(d.dot(L)); if (o <= 0) return false; best = Math.min(best, o); return true; };
  for (const a of A.ax) if (!test(a.clone())) return 0;
  for (const b of B.ax) if (!test(b.clone())) return 0;
  for (const a of A.ax) for (const b of B.ax) if (!test(a.clone().cross(b))) return 0;
  return best;
};
import { FRAMES, stageAt } from "../src/stairs/Film";
import { Blocky } from "../src/blocky/Blocky";
import { TIMES, WORDS } from "../src/stairs/timing";
import { IconLayer } from "../src/stairs/icons";
import { makeChunks } from "../src/engine/core/captions";
import { readFileSync } from "fs";
// ---- on-screen text and icons as rectangles in the 1080x1920 frame
type Q = { n: string; k: string; x0: number; y0: number; x1: number; y1: number };
const CW: Record<string, number> = JSON.parse(readFileSync("out/ov/w.json", "utf8")), wide = (t: string, px: number) => [...t].reduce((q, c) => q + (CW[c] ?? 0.65), 0) * px;
const CH = makeChunks(WORDS, FRAMES / 30);
const rect = (n: string, k: string, x: number, y: number, w: number, h: number, deg = 0): Q => { const r = Math.abs((deg * Math.PI) / 180), W = w * Math.cos(r) + h * Math.sin(r), H = h * Math.cos(r) + w * Math.sin(r); return { n, k, x0: x - W / 2, x1: x + W / 2, y0: y - H / 2, y1: y + H / 2 }; };
const flat = (e: any, out: Q[], hid = 1): void => {
  if (!e || typeof e !== "object") return; if (Array.isArray(e)) { e.forEach((x) => flat(x, out)); return; }
  const t = e.type, p = e.props ?? {};
  if (typeof t === "function") {
    if (t.name === "Sfx") { const s = p.s ?? 150; out.push(rect(`word ${p.children}`, "sfx", p.x, p.y, wide(p.children, s), s * 0.75, p.r ?? -8)); return; }
    if (t.name === "Notes") { p.at.forEach(([x, y, s]: number[], i: number) => out.push(rect(`music note ${i + 1}`, "note", x + s * 0.32, y + s * 0.5, s * 0.6, s * 0.8))); return; }
    flat(t(p), out); return;
  }
  flat(p.children, out);
};
const iconRects = (g: any): Q[] => { const el: any = (IconLayer as any)({ icons: g.L.icons ?? g.s.icons, stg: { actors: g.actors }, cam: g.cam, tau: g.tau, d: g.d, t: g.t }); const ls = g.L.icons ?? g.s.icons ?? []; return el ? el.props.children.flatMap((c: any, i: number) => { if (!c || !c.props.style.width) return []; const { left, top, width: w } = c.props.style, k = ls[i][1]; if (k === "tear" || k === "sweat") return []; const q = rect(`icon ${k}`, "icon", left + w / 2, top + w / 2, w * (k === "heart" ? 0.6 : 0.5), w * (k === "heart" ? 0.6 : 0.8)); return [q]; }) : []; };
const STEP = +(process.argv[2] ?? 2), ONLY = process.argv[3]?.split(",").map(Number), PART = (process.argv[4] ?? "0/1").split("/").map(Number);
const I = new THREE.Matrix4(), worlds = new Map<any, P[]>(), notes = new Map<string, { m: number; f: number; n: number; seen: number }>();
const cam = new THREE.PerspectiveCamera(45, 9 / 16, 0.05, 500), v = new THREE.Vector3();
const NAMES = ["legL pants", "legL shoe", "legL sole", "legR pants", "legR shoe", "legR sole", "torso"];
const bodyOf = (a: any): P[] => {
  // walk Blocky's own tree; the order of its first pieces is fixed: legs, torso, then the arms
  const out: P[] = []; walk(React.createElement(Blocky as any, { pose: a.pose, look: a.look, emotion: a.emo, scale: a.s, chest: null }), I, a.key, out);
  const ex = a.look.cuffs ? 4 : 3;
  out.forEach((p, i) => { const k = i < 7 ? NAMES[i] : i < 7 + ex ? "armL" : i < 7 + 2 * ex ? "armR" : p.n.includes("/") ? p.n.split("/").pop()!.replace(/^Blocky$/, "head") : "head"; p.own = k; p.n = `${a.key} ${k}`; });
  if (a.held) { const o2: P[] = []; walk(React.createElement(Blocky as any, { pose: a.pose, look: a.look, emotion: a.emo, scale: a.s, held: a.held }), I, a.key, o2); o2.filter((p) => /HalfSandwich|Whistle|Lunchbox/.test(p.n)).forEach((p) => { p.own = "held"; p.n = `${a.key} held ${p.n.split("/").pop()}`; out.push(p); }); }
  return out;
};
for (let f = 0; f < FRAMES; f += STEP) {
  const n = (() => { let i = TIMES.length - 1; while (i > 0 && f < TIMES[i].f) i--; return i + 1; })(); if (ONLY && !ONLY.includes(n)) continue; if (n % PART[1] !== PART[0]) continue;
  const g = stageAt(f); let W = worlds.get(g.world);
  if (!W) { W = []; walk(g.world, I, "", W); if (worlds.size > 60) worlds.clear(); worlds.set(g.world, W); }
  const props: P[] = []; walk(g.props, I, "prop", props);
  cam.fov = g.cam.fov; cam.position.set(...g.cam.pos); cam.up.set(0, 1, 0); cam.lookAt(...g.cam.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const note = (A: P, B: P, d: number) => { v.copy(A.r < B.r ? A.c : B.c).project(cam); const vis = Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 && v.z < 1; const k = `shot ${n}: ${A.n} in ${B.n.replace(/^\//, "")}${A.round || B.round ? " (round)" : ""}`, h = notes.get(k) ?? { m: 0, f, n: 0, seen: 0 }; h.n++; if (vis) h.seen++; if (d > h.m) { h.m = d; h.f = f; } notes.set(k, h); };
  const B = g.actors.map(bodyOf);
  {
    const T: Q[] = []; flat(g.L.over !== undefined ? g.L.over : g.s.over, T); T.push(...iconRects(g));
    const t = f / 30, c = CH.find((q) => t >= q.a && t < q.b);
    if (c && t <= WORDS[WORDS.length - 1][2] + 0.2) T.push(rect("caption", "cap", 540, (g.s.capY ?? 0.68) * 1920, wide(c.words.join(" "), 100), 80));
    const dir = cam.getWorldDirection(new THREE.Vector3()); cam.up.set(0, 1, 0).applyAxisAngle(dir, ((g.cam.roll ?? 0) * Math.PI) / 180); cam.lookAt(...g.cam.look); cam.updateMatrixWorld();
    const box = (p: P, n: string, k: string): Q | null => { const q: Q = { n, k, x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; for (let m = 0; m < 8; m++) { v.copy(p.c); p.ax.forEach((a, i) => v.addScaledVector(a, (m >> i) & 1 ? p.h[i] : -p.h[i])); if (v.clone().applyMatrix4(cam.matrixWorldInverse).z > -0.1) return null; v.project(cam); const x = (v.x + 1) * 540, y = (1 - v.y) * 960; q.x0 = Math.min(q.x0, x); q.x1 = Math.max(q.x1, x); q.y0 = Math.min(q.y0, y); q.y1 = Math.max(q.y1, y); } q.x0 = Math.max(0, q.x0); q.x1 = Math.min(1080, q.x1); q.y0 = Math.max(0, q.y0); q.y1 = Math.min(1920, q.y1); return q.x1 > q.x0 && q.y1 > q.y0 ? q : null; };
    const S: Q[] = [];
    for (const b of B) for (const p of b) if ((p.own === "head" && p.h[0] > 0.1) && p.ax[2].dot(cam.position.clone().sub(p.c)) > 0) { const q = box(p, `${p.n.split(" ")[0]}'s face`, "face"); if (q) S.push(q); }
    for (const p of [...W!, ...props]) if (/Poster/.test(p.n)) { const q = box(p, "a poster", "poster"); if (q && q.x1 - q.x0 > 120) S.push(q); }
    const put = (A: Q, C: Q) => { const w = Math.min(A.x1, C.x1) - Math.max(A.x0, C.x0), h = Math.min(A.y1, C.y1) - Math.max(A.y0, C.y0), m = Math.min(w, h); if (m < 12) return; const k = `shot ${n}: TEXT ${A.n} over ${C.n}`, o = notes.get(k) ?? { m: 0, f, n: 0, seen: 1 }; o.n++; if (m / 100 > o.m) { o.m = m / 100; o.f = f; } notes.set(k, o); };
    T.forEach((A, i) => { for (const C of T.slice(i + 1)) if (!(A.k === "note" && C.k === "note")) put(A, C); for (const C of S) put(A, C); if (A.x0 < 0 || A.x1 > 1080 || A.y0 < 0) put(A, { ...A, n: "the edge of the frame" }); });
  }
  B.forEach((b, i) => {
    for (const p of b) {
      for (const c of B.slice(i + 1)) for (const q of c) { const d = depth(p, q); if (d > 0.012) note(p, q, d); }
      for (const q of W!) { const d = depth(p, q); if (d > 0.02) note(p, q, d); }
      for (const q of props) if (!/Skates/.test(q.n)) { const d = depth(p, q); if (d > 0.02) note(p, q, d); }
      if (p.own === "held") for (const q of b) if (!["held", "armL", "armR"].includes(q.own!)) { const d = depth(p, q); if (d > 0.015) note(p, q, d); }
      if (p.own === "armL" || p.own === "armR") for (const q of b) { const other = p.own === "armL" ? "armR" : "armL"; if (["head", "Hair", "HeadAcc"].includes(q.own!) || q.own === other || q.own === "torso" || /leg/.test(q.own!)) { const d = depth(p, q); if (d > (q.own === "torso" ? 0.06 : 0.02)) note(p, q, d); } }
    }
  });
}
const L = [...notes].filter(([, h]) => h.seen > 0).sort((a, b) => parseInt(a[0].slice(5)) - parseInt(b[0].slice(5)) || b[1].m - a[1].m);
L.forEach(([k, h]) => console.log(`${k}: ${(h.m * 100).toFixed(1)} ${/TEXT/.test(k) ? "px" : "cm"} at frame ${h.f} (${h.n * STEP} frames)`));
console.log(`${L.length} overlaps`);
