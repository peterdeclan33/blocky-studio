// An auto-framing lens: say what must be in frame (points), where the lens looks from (azimuth / elevation around
// those points) and the lens; it finds the distance at which everything fits inside `pad` of the frame (vertical
// 9:16), then pushes in during the shot. Pure: the same numbers in the render and in tools/film_frame.ts.
import * as THREE from "three";
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import type { V3 } from "../blocky/motion";

const cam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.05, 500);
const v = new THREE.Vector3();
const fits = (c: Cam, pts: V3[], pad: number) => {
  cam.fov = c.fov;
  cam.position.set(...c.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(...c.look);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  for (const p of pts) {
    v.set(...p).applyMatrix4(cam.matrixWorldInverse);
    if (v.z > -0.1) return false;
    v.set(...p).project(cam);
    if (Math.abs(v.x) > pad || Math.abs(v.y) > pad) return false;
  }
  return true;
};
export type FitOpts = { pad?: number; face?: number; push?: number; follow?: boolean; minD?: number; lift?: number };
const dirOf = (az: number, el: number): V3 => {
  const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
  return [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
};
const centre = (pts: V3[]): V3 => {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const p of pts) for (let i = 0; i < 3; i++) {
    lo[i] = Math.min(lo[i], p[i]);
    hi[i] = Math.max(hi[i], p[i]);
  }
  return [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
};
/** smallest distance at which the lens sees all pts (look at their centre, subject placed at `face`) */
const solve = (pts: V3[], dir: V3, fov: number, pad: number, face: number, minD: number) => {
  const c = centre(pts);
  let lo = minD, hi = 60;
  const at = (d: number) => aim([c[0] + dir[0] * d, c[1] + dir[1] * d, c[2] + dir[2] * d], c, fov, face);
  if (fits(at(lo), pts, pad)) return lo;
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2;
    if (fits(at(m), pts, pad)) hi = m;
    else lo = m;
  }
  return hi;
};
const memo = new Map<string, number>();
/** a = shot start, b = shot end; pts(t) = what must be in frame at t */
export const Fit = (az: number, el: number, fov: number, pts: (t: number) => V3[], o: FitOpts = {}) => {
  const { pad = 0.78, face = 0.5, push = 0.07, follow = true, minD = 0.4, lift = 0 } = o;
  const dir = dirOf(az, el);
  return (t: number, tau: number, a: number, b: number): Cam => {
    const key = `${az}|${el}|${fov}|${a}|${pad}|${face}`;
    let d = memo.get(key);
    // one distance for the whole shot: the largest any moment needs (start, 1/3, 2/3, end)
    if (d === undefined) {
      const us = [0, 0.33, 0.67, 1];
      d = follow ? Math.max(...us.map((u) => solve(pts(a + u * (b - a - 0.04)), dir, fov, pad, face, minD))) : solve(us.flatMap((u) => pts(a + u * (b - a - 0.04))), dir, fov, pad, face, minD);
      memo.set(key, d);
    }
    const c0 = centre(follow ? pts(t) : [0, 0.33, 0.67, 1].flatMap((u) => pts(a + u * (b - a - 0.04))));
    const c: V3 = [c0[0], c0[1] + lift, c0[2]];
    const k = 1 - push * tau;
    return aim([c[0] + dir[0] * d * k, c[1] + dir[1] * d * k, c[2] + dir[2] * d * k], c, fov, face);
  };
};
