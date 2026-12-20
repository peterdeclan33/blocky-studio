// Body-part boxes of a Blocky actor in the world, with the SAME forward kinematics as blocky/Blocky.tsx (root ->
// yaw -> scale -> pitch; legs at the hips; upper body bob / twist / sway; arms at shoulderXOf(out); head at the neck).
// Used by tools/hoops_check.ts: people through people, people through the set, the lens inside a body, blocked views.
import * as THREE from "three";
import { HAND, SHOULDER_Y, SPEC, U, shoulderXOf } from "../blocky/motion";
import type { Pose, V3 } from "../blocky/motion";

export type OBB = { c: THREE.Vector3; ax: [THREE.Vector3, THREE.Vector3, THREE.Vector3]; h: [number, number, number]; part: string };
const M4 = () => new THREE.Matrix4();
/** a box of size (w, h, d) whose local centre is (0, yc, 0) under matrix m */
const obb = (m: THREE.Matrix4, w: number, y0: number, y1: number, d: number, part: string): OBB => {
  const c = new THREE.Vector3(0, (y0 + y1) / 2, 0).applyMatrix4(m);
  const e = m.elements;
  const cols = [0, 1, 2].map((i) => new THREE.Vector3(e[i * 4], e[i * 4 + 1], e[i * 4 + 2]));
  const len = cols.map((v) => v.length());
  const ax = cols.map((v) => v.clone().normalize()) as OBB["ax"];
  return { c, ax, h: [(w / 2) * len[0], (Math.abs(y1 - y0) / 2) * len[1], (d / 2) * len[2]], part };
};
export const parts = (p: Pose, s: number): OBB[] => {
  const S = SPEC;
  const root = M4().makeTranslation(p.x, p.y, p.z).multiply(M4().makeRotationY(p.yaw)).multiply(M4().makeScale(s, s, s)).multiply(M4().makeRotationX(p.pitch));
  const out: OBB[] = [];
  for (const side of ["L", "R"] as const) {
    const sx = side === "L" ? 1 : -1;
    const sw = side === "L" ? p.legL : p.legR;
    const m = root.clone().multiply(M4().makeTranslation(sx * S.hipX * U, 0, 0)).multiply(M4().makeRotationX(-sw));
    out.push(obb(m, S.shoe.w * U, -S.leg.h * U, 0, S.shoe.d * U, `leg${side}`));
  }
  const up = root.clone().multiply(M4().makeTranslation(0, p.bob ?? 0, 0)).multiply(M4().makeRotationY(p.twist ?? 0)).multiply(M4().makeRotationZ(p.sway ?? 0));
  out.push(obb(up, S.torso.w * U, 0, S.torso.h * U, S.torso.d * U, "torso"));
  for (const side of ["L", "R"] as const) {
    const sx = side === "L" ? 1 : -1;
    const out_ = side === "L" ? p.outL : p.outR, raise = side === "L" ? p.armL : p.armR;
    const m = up.clone().multiply(M4().makeTranslation(sx * shoulderXOf(out_), SHOULDER_Y, 0)).multiply(M4().makeRotationZ(sx * out_)).multiply(M4().makeRotationX(-raise));
    out.push(obb(m, (S.arm.w + 0.06) * U, -HAND, S.arm.up * U, (S.arm.d + 0.06) * U, `arm${side}`));
  }
  const head = up.clone().multiply(M4().makeTranslation(0, (S.torso.h + S.head.gap) * U, 0)).multiply(M4().makeRotationY(p.headYaw)).multiply(M4().makeRotationX(p.headPitch));
  out.push(obb(head, S.head.w * U, 0, S.head.h * U, S.head.d * U, "head"));
  return out;
};
/** the face: centre of the head front and its outward normal */
export const face = (p: Pose, s: number): { c: V3; n: V3 } => {
  const S = SPEC;
  const m = M4().makeTranslation(p.x, p.y, p.z).multiply(M4().makeRotationY(p.yaw)).multiply(M4().makeScale(s, s, s)).multiply(M4().makeRotationX(p.pitch))
    .multiply(M4().makeTranslation(0, p.bob ?? 0, 0)).multiply(M4().makeRotationY(p.twist ?? 0)).multiply(M4().makeRotationZ(p.sway ?? 0))
    .multiply(M4().makeTranslation(0, (S.torso.h + S.head.gap) * U, 0)).multiply(M4().makeRotationY(p.headYaw)).multiply(M4().makeRotationX(p.headPitch));
  const c = new THREE.Vector3(0, (S.head.h * U) / 2, (S.head.d * U) / 2).applyMatrix4(m);
  const o = new THREE.Vector3(0, (S.head.h * U) / 2, 0).applyMatrix4(m);
  const n = c.clone().sub(o).normalize();
  return { c: [c.x, c.y, c.z], n: [n.x, n.y, n.z] };
};
/** lowest point of the soles */
export const soleMin = (p: Pose, s: number) => {
  let m = Infinity;
  for (const b of parts(p, s).filter((q) => q.part.startsWith("leg"))) {
    for (const i of [-1, 1]) for (const j of [-1, 1]) for (const k of [-1, 1]) {
      const y = b.c.y + i * b.ax[0].y * b.h[0] + j * b.ax[1].y * b.h[1] + k * b.ax[2].y * b.h[2];
      if (y < m) m = y;
    }
  }
  return m;
};
// ------------------------------------------------------------------ separating axis test
const proj = (b: OBB, a: THREE.Vector3) => b.h[0] * Math.abs(b.ax[0].dot(a)) + b.h[1] * Math.abs(b.ax[1].dot(a)) + b.h[2] * Math.abs(b.ax[2].dot(a));
/** penetration depth along the best separating axis (<= 0: apart) */
export const overlap = (a: OBB, b: OBB) => {
  const d = b.c.clone().sub(a.c);
  let best = Infinity;
  const axes: THREE.Vector3[] = [...a.ax, ...b.ax];
  for (const u of a.ax) for (const v of b.ax) {
    const x = u.clone().cross(v);
    if (x.lengthSq() > 1e-8) axes.push(x.normalize());
  }
  for (const ax of axes) {
    const pen = proj(a, ax) + proj(b, ax) - Math.abs(d.dot(ax));
    if (pen < best) best = pen;
    if (best <= 0) return best;
  }
  return best;
};
export const aabbObb = (lo: V3, hi: V3, name: string): OBB => ({
  c: new THREE.Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2),
  ax: [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)],
  h: [(hi[0] - lo[0]) / 2, (hi[1] - lo[1]) / 2, (hi[2] - lo[2]) / 2],
  part: name,
});
/** point inside a box, with a margin */
export const inBox = (q: V3, b: OBB, m = 0) => {
  const d = new THREE.Vector3(...q).sub(b.c);
  return [0, 1, 2].every((i) => Math.abs(d.dot(b.ax[i])) < b.h[i] + m);
};
/** where along a -> b (0..1) the segment first enters the box, or Infinity */
export const segHit = (a: V3, b: V3, bx: OBB) => {
  const A = new THREE.Vector3(...a).sub(bx.c), D = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  let t0 = 0, t1 = 1;
  for (let i = 0; i < 3; i++) {
    const o = A.dot(bx.ax[i]), d = D.dot(bx.ax[i]);
    if (Math.abs(d) < 1e-9) {
      if (Math.abs(o) > bx.h[i]) return Infinity;
      continue;
    }
    let u = (-bx.h[i] - o) / d, v = (bx.h[i] - o) / d;
    if (u > v) [u, v] = [v, u];
    t0 = Math.max(t0, u);
    t1 = Math.min(t1, v);
    if (t0 > t1) return Infinity;
  }
  return t0;
};
