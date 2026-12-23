// Checks on the film's motion, without rendering: bodies through bodies, walls, the rail and the open door; feet under the
// floor; who is on screen; nobody frozen; jumps; the loop. usage: bash tools/check.sh
import * as THREE from "three";
import { FRAMES, stageAt } from "../src/stairs/Film";
import { TIMES } from "../src/stairs/timing";
import { legDrop } from "../src/blocky/motion";
import { facePoint } from "../src/library/characters";
import type { Item } from "../src/stairs/staging";

type Box = { cx: number; cz: number; hw: number; hd: number; yaw: number; y0: number; y1: number };
const corners = (r: Box) => { const c = Math.cos(r.yaw), s = Math.sin(r.yaw); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [r.cx + a * r.hw * c + b * r.hd * s, r.cz - a * r.hw * s + b * r.hd * c]); };
const over = (A: Box, B: Box) => {
  if (A.y1 <= B.y0 + 0.03 || B.y1 <= A.y0 + 0.03) return 0;
  const a = corners(A), b = corners(B); let best = 9;
  for (const P of [a, b]) for (let i = 0; i < 4; i++) {
    const [x1, z1] = P[i], [x2, z2] = P[(i + 1) % 4], nx = z2 - z1, nz = x1 - x2, L = Math.hypot(nx, nz), pa = a.map(([x, z]) => (x * nx + z * nz) / L), pb = b.map(([x, z]) => (x * nx + z * nz) / L);
    const o = Math.min(Math.max(...pa), Math.max(...pb)) - Math.max(Math.min(...pa), Math.min(...pb));
    if (o <= 0) return 0; best = Math.min(best, o);
  }
  return best;
};
const boxOf = (a: Item): Box => ({ cx: a.pose.x, cz: a.pose.z, hw: 0.5 * a.s, hd: 0.15 * a.s, yaw: a.pose.yaw, y0: a.pose.y - 0.45 * a.s, y1: a.pose.y + 0.86 * a.s });
const cam = new THREE.PerspectiveCamera(45, 9 / 16, 0.05, 500), v = new THREE.Vector3();
const onScreen = (c: any, p: number[]) => { cam.fov = c.fov; cam.position.set(...(c.pos as [number, number, number])); cam.up.set(0, 1, 0); cam.lookAt(...(c.look as [number, number, number])); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); v.set(p[0], p[1], p[2]).applyMatrix4(cam.matrixWorldInverse); if (v.z > -0.1) return [9, 9]; v.set(p[0], p[1], p[2]).project(cam); return [v.x, v.y]; };
const notes = new Map<string, { m: number; f: number; n: number }>();
const note = (k: string, m: number, f: number) => { const h = notes.get(k); if (!h) notes.set(k, { m, f, n: 1 }); else { h.n++; if (m > h.m) { h.m = m; h.f = f; } } };
let prev: ReturnType<typeof stageAt> | null = null;
const seen = new Map<string, number>(), moving = new Map<number, number>();
for (let f = 0; f < FRAMES; f++) {
  const g = stageAt(f), n = g.i + 1, S = `shot ${n}`;
  const w: any = (g.world as any)?.props ?? {}, inWell = g.s.mood.startsWith("well"), stairs = !inWell && !("t" in w);
  if (!inWell && !stairs && (g.cam.pos[0] > 1.8 || g.cam.pos[0] < -1.95)) note(`${S} camera inside the hall wall or lockers`, Math.abs(g.cam.pos[0]), f);
  if (inWell && (Math.abs(g.cam.pos[0]) > 2.1 || g.cam.pos[2] > 2.1)) note(`${S} camera inside a stairwell wall`, 1, f);
  g.actors.forEach((a, i) => {
    const b = boxOf(a), p = a.pose, sitting = (p.legL + p.legR) / 2 > 0.7;
    if (Object.values(p).some((q) => typeof q === "number" && !Number.isFinite(q))) note(`${S} ${a.key}: broken number`, 9, f);
    for (const c of g.actors.slice(i + 1)) { const o = over(b, boxOf(c)); if (o > 0.06) note(`${S} ${a.key} through ${c.key}`, o, f); }
    const cs = corners({ ...b, hw: 0.29 * a.s });
    if (inWell) {
      for (const [x, z] of corners(b)) { if (Math.abs(x) > 2.2) note(`${S} ${a.key} through a side wall`, Math.abs(x) - 2.2, f); if (z > 2.2) note(`${S} ${a.key} through the front wall`, z - 2.2, f); }
      for (const [x, z] of cs) if (z < -2.2 && z > -2.32 && Math.abs(x) > 0.53) note(`${S} ${a.key} body through the door wall`, Math.abs(x) - 0.53, f);
      const o = w.open?.[0] ?? 0;
      if (p.z < -1.7 && p.y < 1) { const leaf: Box = { cx: -0.525 + 0.525 * Math.cos(o), cz: -2.24 - 0.525 * Math.sin(o), hw: 0.51, hd: 0.035, yaw: o, y0: 0, y1: 2 }; const q = over({ ...b, hw: 0.4 * a.s }, leaf); if (q > 0.05) note(`${S} ${a.key} through the door leaf`, q, f); }
      if (Math.abs(p.x) < 1 && p.y < 1 && p.y > 0) { const q = over(b, { cx: 0, cz: -1.03, hw: 1.05, hd: 0.035, yaw: 0, y0: 0, y1: 0.8 }); if (q > 0.05) note(`${S} ${a.key} through the rail`, q, f); }
    } else if (!stairs) {
      for (const [x, z] of cs) if (x < -2.1) note(`${S} ${a.key} through the hall wall`, -2.1 - x, f);
      const o = w.open ?? 0; if (o > 0) { const leaf: Box = { cx: -2.03 + 0.525 * Math.sin(o), cz: -5.5 + 0.525 - 0.525 * Math.cos(o), hw: 0.5, hd: 0.035, yaw: Math.PI / 2 - o, y0: 0, y1: 2 }; const q = over(b, leaf); if (q > 0.05) note(`${S} ${a.key} through the door leaf`, q, f); }
    }
    if (!stairs && !sitting && p.y < 1.0) { const lo = Math.min(p.y - legDrop(p.legL - p.pitch) * a.s, p.y - legDrop(p.legR - p.pitch) * a.s); if (lo < -0.05) note(`${S} ${a.key} feet under the floor`, -lo, f); }
    const q = onScreen(g.cam, facePoint(p, a.s)), k = `${n}|${a.key}`; if (Math.abs(q[0]) < 1.02 && Math.abs(q[1]) < 1.02) seen.set(k, (seen.get(k) ?? 0) + 1); else if (!seen.has(k)) seen.set(k, 0);
    const o = prev && prev.i === g.i && prev.cut === g.cut ? prev.actors.find((c) => c.key === a.key) : undefined;
    if (o) { const d = Math.hypot(o.pose.x - p.x, o.pose.y - p.y, o.pose.z - p.z); if (d > 0.22) note(`${S} ${a.key} jumps`, d, f); for (const m of ["armL", "armR", "yaw", "headYaw", "headPitch", "pitch"] as const) if (Math.abs(o.pose[m] - p[m]) > 0.55) note(`${S} ${a.key} ${m} snaps`, Math.abs(o.pose[m] - p[m]), f); }
  });
  if (prev && prev.i === g.i && prev.cut === g.cut && !g.L.shake && !prev.L.shake) { const d = Math.hypot(...g.cam.pos.map((p, j) => p - prev!.cam.pos[j])); if (d > 0.25) note(`${S} camera jumps`, d, f); moving.set(n, Math.max(moving.get(n) ?? 0, d)); }
  prev = g;
}
for (const [k, c] of seen) { const [n, a] = k.split("|"), T = TIMES[+n - 1].n; if (c < T * 0.5) console.log(`  face off screen most of the shot: shot ${n} ${a} (${Math.round((100 * c) / T)}% visible)`); }
for (const [n, d] of moving) if (d < 0.0005 && ![27].includes(n)) console.log(`  still camera: shot ${n}`);
[...notes].forEach(([k, h]) => console.log(`  ${k}: ${h.m.toFixed(2)} at frame ${h.f} (${h.n} frames)`));
const A = stageAt(0), Z = stageAt(FRAMES - 1), gap = Math.max(...A.cam.pos.map((p, i) => Math.abs(p - Z.cam.pos[i])), Math.abs(A.actors[0].pose.armR - Z.actors[0].pose.armR));
console.log(`loop: last frame vs first differs by ${gap.toFixed(3)}`);
console.log(`${notes.size} problem(s) in ${FRAMES} frames`);
