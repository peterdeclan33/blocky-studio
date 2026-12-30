// The look measured from public preview frames of twelve top "In this town" Shorts: round heads, small drawn faces,
// sculpted hair with separate locks. Shapes and faces here are our own. Units: U (half a torso width), head centre = origin.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { canvasTexture, geoOf } from "./mat";

export const HR = 0.6, HH = 1.16; // head radius, height
export const FACE_W = 1.0, FACE_H = 0.96;
export const headGeo = (u: number) => geoOf(`roundHead${u}`, () => {
  const p: THREE.Vector2[] = [new THREE.Vector2(0, -HH / 2)], c = 0.17;
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2); p.push(new THREE.Vector2(HR - c + c * Math.cos(a), -HH / 2 + c + c * Math.sin(a))); }
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); p.push(new THREE.Vector2(HR - c + c * Math.cos(a), HH / 2 - c + c * Math.sin(a))); }
  p.push(new THREE.Vector2(0, HH / 2));
  return new THREE.LatheGeometry(p, 48).scale(u, u, u);
});
/** the face is a decal wrapped round the front of the head */
export const faceGeo = (u: number) => geoOf(`roundFace${u}`, () => {
  const a = FACE_W / HR;
  return new THREE.CylinderGeometry(HR + 0.012, HR + 0.012, FACE_H, 32, 1, true, -a / 2, a).scale(u, u, u);
});

const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
/** a point on the hair surface: th = azimuth (0 = front), a = 0 crown .. 1 brow edge .. beyond = straight down */
const surf = (th: number, a: number, out: number): THREE.Vector3 => {
  const R = HR + out, T = HH / 2 + out, q = Math.min(a, 1) * (Math.PI / 2);
  const x = R * Math.pow(Math.sin(q), 0.72), y = a <= 1 ? 0.1 + (T - 0.1) * Math.pow(Math.max(0, Math.cos(q)), 0.6) : 0.1 - (a - 1) * 0.9;
  return new THREE.Vector3(x * Math.sin(th), y, x * Math.cos(th));
};
const lock = (th: number, a0: number, a1: number, w: number, thick: number, swirl: number, flick: number, tone: number) => {
  const N = 9, pos: number[] = [], col: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, a = a0 + (a1 - a0) * s, t = th + swirl * s * s, half = w * Math.pow(Math.sin(Math.PI * Math.min(1, 0.22 + s * 0.78)), 0.7) * (s === 1 ? 0 : 1);
    const lift = 0.03 + flick * s * s * s, r = Math.max(0.25, Math.sin(Math.min(a, 1) * Math.PI / 2)), h = thick * (1 - s * 0.75);
    [[-1, 0], [-0.55, 0.75], [0, 1], [0.55, 0.75], [1, 0]].forEach(([x, k]) => {
      const p = surf(t + (x * half) / (HR * r), a, lift + k * h); pos.push(p.x, p.y, p.z);
      const c = tone * (0.62 + 0.42 * k) * (0.86 + 0.24 * s); col.push(c, c, c);
    });
    if (i < N) for (let j = 0; j < 4; j++) { const b = i * 5 + j; idx.push(b, b + 5, b + 1, b + 1, b + 5, b + 6); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
export type Cut = "messy" | "bob" | "short";
export const hairGeo = (cut: Cut, u: number) => geoOf(`cut${cut}${u}`, () => {
  const gs: THREE.BufferGeometry[] = [];
  // how far down the hair reaches at each side of the head (a: 1 = brow height, more = lower)
  const hem = (th: number) => { const f = Math.abs(Math.atan2(Math.sin(th), Math.cos(th))) / Math.PI;
    return cut === "bob" ? (f < 0.24 ? 0.84 : 1.62) : cut === "short" ? (f < 0.26 ? 0.66 : f < 0.42 ? 1.05 : 1.35) : f < 0.25 ? 0.8 : f < 0.4 ? 1.2 : 1.45; };
  // scalp under the locks
  { const pos: number[] = [], col: number[] = [], idx: number[] = [], M = 40, N = 10;
    for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) { const th = (i / M) * Math.PI * 2, p = surf(th, (j / N) * hem(th) * 0.95, 0.025); pos.push(p.x, p.y, p.z); col.push(0.5, 0.5, 0.5); }
    for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const b = i * (N + 1) + j; idx.push(b, b + 1, b + N + 1, b + N + 1, b + 1, b + N + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); gs.push(g); }
  const n1 = cut === "bob" ? 34 : 30;
  for (let i = 0; i < n1; i++) { const th = (i / n1) * Math.PI * 2 + rnd(i, 1) * 0.12;
    gs.push(lock(th, 0.12, hem(th) * (0.94 + 0.16 * rnd(i, 2)), 0.135 + 0.04 * rnd(i, 3), 0.09, cut === "bob" ? 0.05 : 0.22 * (rnd(i, 4) - 0.4), cut === "messy" ? 0.035 * rnd(i, 5) : 0.01, 0.85 + 0.3 * rnd(i, 6))); }
  const n2 = cut === "messy" ? 22 : 16;
  for (let i = 0; i < n2; i++) { const th = (i / n2) * Math.PI * 2 + rnd(i, 11) * 0.3;
    gs.push(lock(th, 0.02, (cut === "messy" ? 0.55 : 0.6) + 0.3 * rnd(i, 12), 0.19, 0.19, 0.6 * (rnd(i, 13) - 0.25), cut === "messy" ? 0.06 + 0.1 * rnd(i, 14) : 0.02, 0.95 + 0.3 * rnd(i, 15))); }
  return mergeGeometries(gs)!.scale(u, u, u);
});
const hm = new Map<string, THREE.MeshStandardMaterial>();
export const hairMat = (c: string) => { let m = hm.get(c); if (!m) { m = new THREE.MeshStandardMaterial({ color: c, vertexColors: true, roughness: 0.7, side: THREE.DoubleSide }); hm.set(c, m); } return m; };

type G = CanvasRenderingContext2D;
/** small drawn faces: dots when calm, white eyes with a tiny pupil when it matters, mouths with teeth */
export const hitFace = (emo: string, blink: boolean, cheeks: string | undefined, es: number, gap: boolean, eyes: [number, number, number][] | undefined, fangs: number) =>
  canvasTexture(`hit|${emo}|${blink}|${cheeks}|${es}|${gap}|${JSON.stringify(eyes ?? 0)}|${fangs}`, 1024, Math.round((1024 * FACE_H) / FACE_W), (g: G, W, H) => {
    const S = W / FACE_W, X = (x: number) => (x / FACE_W + 0.5) * W, Y = (y: number) => (0.5 - y / FACE_H) * H, ink = "#120f12";
    g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = "round"; g.strokeStyle = g.fillStyle = ink;
    const el = (x: number, y: number, a: number, b: number, c: string, st = 0) => { g.beginPath(); g.ellipse(X(x), Y(y), a * S, b * S, 0, 0, 7); g.fillStyle = c; g.fill(); if (st) { g.lineWidth = st * S; g.strokeStyle = ink; g.stroke(); } };
    const line = (p: number[][], w: number, c = ink) => { g.lineWidth = w * S; g.strokeStyle = c; g.beginPath(); p.forEach((q, i) => (i ? (q.length > 2 ? g.quadraticCurveTo(X(q[2]), Y(q[3]), X(q[0]), Y(q[1])) : g.lineTo(X(q[0]), Y(q[1]))) : g.moveTo(X(q[0]), Y(q[1])))); g.stroke(); };
    if (cheeks === "blush") for (const s of [-1, 1]) el(s * 0.33, -0.1, 0.06, 0.032, "rgba(240,90,110,0.38)");
    if (cheeks === "freckles") for (const s of [-1, 1]) for (const [a, b] of [[0, 0], [0.045, 0.022], [0.06, -0.022]]) el(s * (0.27 + a), -0.09 + b, 0.009, 0.009, "rgba(120,60,30,0.6)");
    const wide = emo === "shock" || emo === "scared" || emo === "sad" || emo === "cry" || emo === "curious", k = 0.9 + (es - 1) * 0.45;
    const pair = eyes ?? ([[-0.175, 0.06, 1], [0.175, 0.06, 1]] as [number, number, number][]);
    pair.forEach(([x, y, z], i) => {
      const q = k * z * (eyes ? 1.45 : 1.12), s = Math.sign(x), hard = emo === "angry" || emo === "sly" || emo === "flat";
      if (blink) return line([[x - 0.07 * q, y], [x + 0.07 * q, y, x, y - 0.035]], 0.024);
      if (emo === "joy" || emo === "love" && !eyes) return line([[x - 0.075 * q, y - 0.02], [x + 0.075 * q, y - 0.02, x, y + 0.1]], 0.028);
      if (emo === "love") { const r = 0.085 * q * S, cx = X(x), cy = Y(y); g.fillStyle = "#e0203f"; g.beginPath(); g.moveTo(cx, cy + r); g.bezierCurveTo(cx - r * 1.6, cy - r * 0.1, cx - r * 0.7, cy - r * 1.3, cx, cy - r * 0.4); g.bezierCurveTo(cx + r * 0.7, cy - r * 1.3, cx + r * 1.6, cy - r * 0.1, cx, cy + r); return void g.fill(); }
      if (wide || eyes || hard) {
        const a = (wide ? 0.092 : 0.084) * q, b = (wide ? 0.115 : 0.084) * q, px = emo === "curious" ? 0.03 : emo === "sly" ? 0.035 : -s * 0.012;
        g.save(); if (hard) { g.beginPath(); g.rect(X(x - 0.2), Y(y + 0.022), 0.4 * S, 0.3 * S); g.clip(); }
        el(x, y, a, b, "#ffffff", 0.014); el(x + px * q, y + (emo === "sad" || emo === "cry" ? -0.02 : 0), (wide ? 0.036 : 0.044) * q, (wide ? 0.044 : 0.05) * q, ink); el(x + px * q + 0.012, y + 0.018, 0.01, 0.01, "#fff"); g.restore();
        if (hard) line([[x - a * 1.12, y + 0.022 + (emo === "angry" ? s * -0.03 : 0)], [x + a * 1.12, y + 0.022 + (emo === "angry" ? s * 0.03 : 0)]], 0.026);
        if (wide && i < 2) line([[x - a * 0.8, y - b - 0.022], [x + a * 0.8, y - b - 0.022, x, y - b - 0.05]], 0.009, "rgba(40,20,20,0.55)");
      } else { el(x, y, 0.047 * q, 0.082 * q, ink); el(x + 0.013, y + 0.035, 0.014, 0.017, "#fff"); }
    });
    const top = Math.max(...pair.map((q) => q[1])), by = (eyes ? top - 0.0 : 0.06) + 0.145 + (emo === "shock" ? 0.06 : emo === "angry" ? -0.055 : emo === "flat" || emo === "sly" ? -0.04 : 0.02);
    const tilt = emo === "sad" || emo === "cry" ? 0.05 : emo === "scared" ? 0.045 : emo === "angry" ? -0.055 : emo === "sly" ? -0.03 : 0.004;
    if (!eyes || emo === "angry") for (const s of [-1, 1]) line([[s * 0.09, by + tilt], [s * 0.255, by - tilt * 0.8, s * 0.18, by + 0.03]], 0.03);
    const m = -0.215, mouth = (w: number, h: number, up: number, teeth: boolean) => {
      const path = () => { g.beginPath(); g.moveTo(X(-w), Y(m + up)); g.quadraticCurveTo(X(0), Y(m + up + (up > 0 ? -0.03 : 0.1)), X(w), Y(m + up)); g.bezierCurveTo(X(w * 1.05), Y(m - h), X(-w * 1.05), Y(m - h), X(-w), Y(m + up)); g.closePath(); };
      g.save(); path(); g.fillStyle = "#3a0810"; g.fill(); g.clip(); el(0, m - h * 0.75, w * 0.62, h * 0.42, "#e0525e");
      if (teeth) { g.fillStyle = "#fff"; g.fillRect(X(-w), Y(m + up + 0.06), w * 2 * S, (0.06 + h * 0.18) * S); if (gap) { g.fillStyle = "#3a0810"; g.fillRect(X(-0.028), Y(m + up + 0.06), 0.056 * S, 0.2 * S); } }
      g.restore(); path(); g.lineWidth = 0.018 * S; g.strokeStyle = ink; g.stroke();
    };
    if (emo === "joy" || emo === "love") mouth(0.165, 0.2, 0.03, true);
    else if (emo === "shock") mouth(0.105, 0.22, 0.0, true);
    else if (emo === "scared") { g.beginPath(); g.roundRect(X(-0.14), Y(m + 0.04), 0.28 * S, 0.085 * S, 0.035 * S); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 0.018 * S; g.strokeStyle = ink; g.stroke(); line([[-0.14, m], [0.14, m]], 0.01); for (const x of [-0.07, 0, 0.07]) line([[x, m + 0.035], [x, m - 0.04]], 0.01); }
    else if (emo === "cry") { mouth(0.13, 0.11, -0.05, true); for (const x of pair.slice(0, 2).map((q) => q[0])) { g.fillStyle = "rgba(120,205,255,0.9)"; g.beginPath(); g.roundRect(X(x) - 0.026 * S, Y(-0.03), 0.052 * S, 0.36 * S, 0.026 * S); g.fill(); el(x - 0.008, -0.2, 0.008, 0.1, "rgba(255,255,255,0.8)"); } }
    else if (emo === "curious") el(0.02, m, 0.038, 0.048, "#3a0810", 0.016);
    else if (emo === "sly") { line([[-0.11, m], [0.16, m + 0.055, 0.06, m - 0.055]], 0.026); line([[0.165, m + 0.085], [0.18, m + 0.03]], 0.012); }
    else if (emo === "flat") line([[-0.09, m], [0.09, m]], 0.026);
    else if (emo === "sad" || emo === "angry") { line([[-0.11, m - 0.03], [0.11, m - 0.03, 0, m + 0.065]], 0.026); line([[-0.045, m - 0.085], [0.045, m - 0.085, 0, m - 0.07]], 0.01, "rgba(40,20,20,0.5)"); }
    else line([[-0.12, m + 0.02], [0.12, m + 0.02, 0, m - 0.09]], 0.026);
    if (fangs && !["joy", "love", "shock", "scared"].includes(emo)) { g.beginPath(); g.moveTo(X(0.04), Y(m + 0.005)); g.lineTo(X(0.11), Y(m + 0.005)); g.lineTo(X(0.08), Y(m + 0.085)); g.closePath(); g.fillStyle = "#fffdf0"; g.fill(); g.lineWidth = 0.01 * S; g.strokeStyle = ink; g.stroke(); }
  });
