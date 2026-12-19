// Screen-space helpers shared by the Film (caption placement, reaction marks) and tools/hoops_check.ts: project
// world points through a shot's lens to screen fractions (x, y from the top-left, 0..1) exactly as View sets its
// camera up (vertical fov, roll about the view axis).
import * as THREE from "three";
import type { Cam } from "../engine/core/View";
import type { V3 } from "../blocky/motion";
import type { OBB } from "./body";

export const ASPECT = 1080 / 1920;
export type Rect = { x0: number; y0: number; x1: number; y1: number };
export const projector = (cam: Cam) => {
  const c = new THREE.PerspectiveCamera(cam.fov, ASPECT, 0.05, 500);
  c.position.set(...cam.pos);
  const dir = new THREE.Vector3(...cam.look).sub(c.position).normalize();
  c.up.copy(new THREE.Vector3(0, 1, 0).applyAxisAngle(dir, ((cam.roll ?? 0) * Math.PI) / 180));
  c.lookAt(...cam.look);
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  return (p: V3 | THREE.Vector3): [number, number, number] => {
    const v = (Array.isArray(p) ? new THREE.Vector3(...p) : p.clone()).project(c);
    // behind the lens: push far off screen
    const behind = new THREE.Vector3(...(Array.isArray(p) ? p : [p.x, p.y, p.z])).sub(c.position).dot(dir) <= 0;
    return behind ? [9, 9, 2] : [(v.x + 1) / 2, (1 - v.y) / 2, v.z];
  };
};
/** the screen rectangle of a box's 8 corners (null if any corner is behind the lens) */
export const rectOf = (pr: ReturnType<typeof projector>, o: OBB): Rect | null => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (const l of [-1, 1]) {
    const q = o.c.clone().addScaledVector(o.ax[0], a * o.h[0]).addScaledVector(o.ax[1], b * o.h[1]).addScaledVector(o.ax[2], l * o.h[2]);
    const [x, y, z] = pr(q);
    if (z > 1) return null;
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  return { x0, y0, x1, y1 };
};
export const area = (a: Rect, b: Rect) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
/** the caption block (PopCaptions: centred at cy, 2 lines max, the text width estimated from the longest chunk) */
export const CAP_H = 0.13;
export const capRect = (cy: number, w = 0.6): Rect => ({ x0: 0.5 - w / 2, x1: 0.5 + w / 2, y0: cy - CAP_H / 2, y1: cy + CAP_H / 2 });
