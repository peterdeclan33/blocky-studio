// Every frame of every shot, on the numbers the renderer uses. JUMP a body or lens teleports inside a shot; CLASH two torsos or heads
// share space; LENS the lens is inside a head; NOFACE no head is in frame; NAN; STILL nothing moves for over 1 s.   bash tools/gus_check.sh [shot]
import * as THREE from "three";
import { SHOTS } from "../src/plan.gen";
import { at, camFor } from "../src/gus/Film";
import { upperMatrix } from "../src/blocky/motion";
const cam = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.05, 500), only = process.argv[2];
let bad = 0;
SHOTS.forEach((s, i) => {
  if (only && !new RegExp(only).test(s.id)) return;
  const n0 = Math.round(s.t * 30), n1 = Math.round(s.end * 30), hit = new Map<string, [number, number, number]>();
  const note = (k: string, f: number, v = 0) => { const e = hit.get(k); if (e) { e[0]++; e[2] = Math.max(e[2], v); } else hit.set(k, [1, f - n0, v]); };
  let prev: Record<string, number[]> = {}, pc: number[] | null = null, still = 0;
  for (let f = n0; f < n1; f++) {
    const t = f / 30, q = at(i, t), c = camFor(i, t), P = q.st.act;
    if (![...c.pos, ...c.look].every(Number.isFinite)) note("NAN lens", f);
    cam.fov = c.fov; cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const H = P.map((a) => new THREE.Vector3(0, 0.88, 0).applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(a.pose.x, a.pose.y, a.pose.z), new THREE.Quaternion(), new THREE.Vector3(a.s, a.s, a.s)).multiply(upperMatrix({ ...a.pose, x: 0, y: 0, z: 0 }))));
    let move = 0, seen = 0;
    P.forEach((a, k) => {
      const p = a.pose as any, v = [p.x, p.y, p.z, p.yaw, p.pitch, p.legL, p.legR, p.armL, p.armR, p.outL, p.outR, p.headPitch, p.headYaw];
      if (!v.every(Number.isFinite)) note(`NAN ${a.key}`, f);
      const o = prev[a.key];
      if (o) v.forEach((x, j) => { const d = Math.abs(x - o[j]); move = Math.max(move, d); if (d > (j < 3 ? 0.28 : 0.75)) note(`JUMP ${a.key}.${["x", "y", "z", "yaw", "pitch", "legL", "legR", "armL", "armR", "outL", "outR", "headPitch", "headYaw"][j]}`, f, d); });
      prev[a.key] = v;
      const r = 0.2 * a.s, h = H[k].clone().project(cam), dist = H[k].distanceTo(cam.position);
      if (h.z < 1 && Math.abs(h.x) < 0.95 && Math.abs(h.y) < 0.95) seen++;
      if (dist < r + 0.08) note(`LENS in ${a.key}`, f);
      for (let m = 0; m < k; m++) { const b = P[m]; if (b.s < 0.3 || a.s < 0.3) continue;
        const dh = H[k].distanceTo(H[m]) / (0.17 * (a.s + b.s)); if (dh < 1) note(`CLASH heads ${a.key}/${b.key}`, f, 1 - dh);
        const T = (z: typeof a) => new THREE.Vector3(z.pose.x, z.pose.y + 0.3 * z.s, z.pose.z), dt = T(a).distanceTo(T(b)) / (0.17 * (a.s + b.s)); if (dt < 1) note(`CLASH torsos ${a.key}/${b.key}`, f, 1 - dt); }
    });
    if (pc) { const d = Math.hypot(...c.pos.map((x, j) => x - pc![j])); if (d > 0.35 && f - n0 > 5 && s.id !== "drove") note("JUMP lens", f, d); move = Math.max(move, d); }
    pc = [...c.pos];
    still = f > n0 && move < 0.0008 ? still + 1 : 0; if (still > 30) note("STILL", f);
    if (P.length && !seen) note("NOFACE", f);
  }
  if (hit.size) { bad++; console.log(`${s.id} (${n1 - n0} frames)  ` + [...hit].map(([k, e]) => `${k} x${e[0]} from +${e[1]}${e[2] ? ` worst ${e[2].toFixed(2)}` : ""}`).join("; ")); }
});
console.log(`${SHOTS.length} shots checked, ${bad} with notes`);
