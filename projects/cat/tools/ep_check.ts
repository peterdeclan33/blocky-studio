// "Not Today, Mother" numeric check, EVERY frame of EVERY shot (30 fps). Actors: Mother (oriented boxes, same FK as
// Blocky.tsx), the cat (body + head boxes from kitty.tsx's geometry) and the dog (body + head).
//   CLASH   a part of one actor inside another actor (unless the stage marks the contact as meant: holding, a lap)
//   SET     a part inside the set (fridge, counter, couch, table, walls, bed ...)
//   SINK / HOVER  Mother's soles under / over the floor (standing shots)
//   PAWS    the cat or the dog not resting on what is under it (floor, fridge top, seat, table) when not jumping
//   LENS_IN the lens inside a body or a set piece (6 cm margin), or under 5 cm from the floor
//   BLOCKED something between the lens and a face that must read; ARM: Mother's own arm covers her face
//   FACING  a face that must read turned away from the lens (dot < 0.3); OUT: the face out of frame; CUT: head cut
// Build + run: bash tools/ep_check.sh <dinner|cucumber> [shot regex]
import * as THREE from "three";
import { boxesOf } from "../src/cat/sets";
import type { Stage } from "../src/ep/film";
import { extraBoxes } from "../src/ep/props";
import { DINNER } from "../src/dinner/Film";
import { SHOTS as D_SHOTS } from "../src/dinner/plan.gen";
import { CUCUMBER } from "../src/cucumber/Film";
import { SHOTS as C_SHOTS } from "../src/cucumber/plan.gen";
const EP = process.argv[2] as "dinner" | "cucumber";
const FILM = EP === "dinner" ? DINNER : CUCUMBER;
const SHOTS = EP === "dinner" ? D_SHOTS : C_SHOTS;
const { camFor, stageAt } = FILM;
import { catPoints, CAT } from "../src/cat/kitty";
import type { CatPose } from "../src/cat/kitty";
import { aabbObb, face, inBox, overlap, parts, segHit, soleMin } from "../src/cat/body";
import type { OBB } from "../src/cat/body";

type V = [number, number, number];
const only = process.argv[3];
const camera = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.05, 500);
const tally: Record<string, number> = {};
let badShots = 0;

const obbOf = (m: THREE.Matrix4, c: V, size: V, part: string): OBB => {
  const e = m.elements;
  const ax = [0, 1, 2].map((i) => new THREE.Vector3(e[i * 4], e[i * 4 + 1], e[i * 4 + 2]).normalize()) as OBB["ax"];
  return { c: new THREE.Vector3(...c).applyMatrix4(m), ax, h: [size[0] / 2, size[1] / 2, size[2] / 2], part };
};
const catParts = (c: CatPose): { ps: OBB[]; face: { c: V; n: V } } => {
  const k = catPoints(c).k;
  const root = new THREE.Matrix4().makeTranslation(c.x, c.gy ?? 0, c.z).multiply(new THREE.Matrix4().makeRotationY(c.yaw));
  const body = root.clone().multiply(new THREE.Matrix4().makeTranslation(...k.bc)).multiply(new THREE.Matrix4().makeRotationX(k.a));
  const head = root.clone().multiply(new THREE.Matrix4().makeTranslation(...k.headC)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(c.headPitch ?? 0, c.headYaw ?? 0, c.headRoll ?? 0)));
  const ps = [obbOf(body, [0, 0, 0], [CAT.bw - 0.02, CAT.bh - 0.02, CAT.bl - 0.02], "body"), obbOf(head, [0, 0, 0.01], [CAT.hw - 0.02, CAT.hh - 0.02, CAT.hd + 0.04], "head")];
  const fc = new THREE.Vector3(0, 0, CAT.hd / 2 + 0.03).applyMatrix4(head);
  const n = new THREE.Vector3(0, 0, 1).transformDirection(head);
  return { ps, face: { c: [fc.x, fc.y, fc.z], n: [n.x, n.y, n.z] } };
};
const dogParts = (p: V, yaw: number): { ps: OBB[]; face: { c: V; n: V } } => {
  const root = new THREE.Matrix4().makeTranslation(...p).multiply(new THREE.Matrix4().makeRotationY(yaw));
  const ps = [obbOf(root, [0, 0.32, 0], [0.24, 0.2, 0.46], "body"), obbOf(root, [0, 0.5, 0.32], [0.22, 0.2, 0.3], "head")];
  const fc = new THREE.Vector3(0, 0.5, 0.48).applyMatrix4(root);
  return { ps, face: { c: [fc.x, fc.y, fc.z], n: [Math.sin(yaw), 0, Math.cos(yaw)] } };
};
type Actor = { key: string; ps: OBB[]; face: { c: V; n: V }; arms?: OBB[] };
const actorsOf = (st: Stage): Actor[] => {
  const out: Actor[] = st.people.map((a) => { const ps = parts(a.pose, a.s); return { key: a.key, ps, face: face(a.pose, a.s), arms: ps.filter((q) => q.part.startsWith("arm")) }; });
  if (st.cat) out.push({ key: "cat", ...catParts(st.cat.c) });
  if (st.dog) out.push({ key: "dog", ...dogParts(st.dog.p, st.dog.yaw) });
  return out;
};
const softHit = (soft: string[], a: string, b: string) =>
  soft.some((s) => { const [x, y] = s.split("|"); return (a.startsWith(x) && b.startsWith(y)) || (a.startsWith(y) && b.startsWith(x)); });
/** the top of whatever is under (x, z) at or below height y (the floor is 0) */
const surfaceAt = (boxes: { lo: V; hi: V }[], x: number, z: number, y: number) => {
  let top = 0;
  for (const b of boxes) if (x > b.lo[0] && x < b.hi[0] && z > b.lo[2] && z < b.hi[2] && b.hi[1] <= y + 0.03 && b.hi[1] > top) top = b.hi[1];
  return top;
};

for (let i = 0; i < SHOTS.length; i++) {
  const s = SHOTS[i];
  if (only && !new RegExp(only).test(s.id)) continue;
  const issues = new Map<string, { n: number; first: number; worst: number }>();
  const note = (k: string, t: number, v = 0) => {
    const e = issues.get(k);
    if (e) { e.n++; e.worst = Math.max(e.worst, v); } else issues.set(k, { n: 1, first: t, worst: v });
    tally[k.split(" ")[0]] = (tally[k.split(" ")[0]] ?? 0) + 1;
  };
  const f0 = Math.round(s.t * 30), f1 = Math.round(s.end * 30);
  for (let f = f0; f < f1; f++) {
    const t = f / 30;
    const st = stageAt(i, t);
    const cam = camFor(i, t);
    const soft = st.soft ?? [];
    const raw = [...boxesOf(st.place), ...extraBoxes(st.place, EP)];
    const statics: OBB[] = raw.map((b) => aabbObb(b.lo, b.hi, b.name));
    const A = actorsOf(st);
    // actors vs actors
    for (let x = 0; x < A.length; x++)
      for (let y = x + 1; y < A.length; y++)
        for (const p of A[x].ps) for (const q of A[y].ps) {
          const a = `${A[x].key}.${p.part}`, b = `${A[y].key}.${q.part}`;
          if (softHit(soft, a, b)) continue;
          const d = overlap(p, q);
          if (d > 0.01) note(`CLASH ${a} / ${b}`, t, d);
        }
    // actors vs set
    for (const ac of A) for (const p of ac.ps) for (const b of statics) {
      if (b.part === "floor" && ac.key !== "mother") continue;
      if (softHit(soft, `${ac.key}.${p.part}`, b.part)) continue;
      const d = overlap(p, b);
      if (d > 0.01) note(`SET ${ac.key}.${p.part} in ${b.part}`, t, d);
    }
    // feet
    for (const a of st.people) {
      if (st.place === "bed" || a.pose.legL > 1) continue; // lying / sitting: the clash test covers it
      const sm = soleMin(a.pose, a.s);
      if (sm < -0.02) note(`SINK ${a.key}`, t, -sm);
      if (sm > 0.015) note(`HOVER ${a.key}`, t, sm);
    }
    if (st.cat && !(st.cat.c.air ?? 0) && !soft.some((x) => x.includes("cat") && x.includes("mother"))) {
      const c = st.cat.c, gy = c.gy ?? 0;
      const top = surfaceAt(raw, c.x, c.z, gy);
      if (Math.abs(top - gy) > 0.02) note(`PAWS cat on ${top.toFixed(2)} but stands at ${gy.toFixed(2)}`, t, Math.abs(top - gy));
    }
    if (st.dog && !soft.some((x) => x.includes("dog") && x.includes("mother"))) {
      const d = st.dog.p;
      const top = surfaceAt(raw, d[0], d[2], d[1]);
      if (d[1] - top > 0.02) note(`PAWS dog over ${top.toFixed(2)} at ${d[1].toFixed(2)}`, t, d[1] - top);
      if (top - d[1] > 0.02) note(`PAWS dog in ${top.toFixed(2)} at ${d[1].toFixed(2)}`, t, top - d[1]);
    }
    // the lens
    const C = cam.pos as V;
    if (C[1] < 0.05) note("LENS_IN floor", t);
    { const x0 = st.place === "home" ? -5.95 : 16.5, x1 = st.place === "home" ? 5.95 : 23.5, ytop = st.place === "home" ? 3.05 : 2.85;
      if (C[0] < x0 || C[0] > x1 || C[2] < -3.95 || C[2] > 3.95 || C[1] > ytop) note("LENS_OUT of the room", t); }
    for (const b of statics) if (b.part !== "floor" && inBox(C, b, 0.06)) note(`LENS_IN ${b.part}`, t);
    for (const ac of A) for (const p of ac.ps) if (inBox(C, p, 0.06)) note(`LENS_IN ${ac.key}.${p.part}`, t);
    camera.fov = cam.fov;
    camera.position.set(...C);
    camera.up.set(0, 1, 0);
    camera.lookAt(...(cam.look as V));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    for (const k of st.subj) {
      const me = A.find((q) => q.key === k);
      if (!me) { note(`MISSING ${k}`, t); continue; }
      const fc = me.face;
      const toC = new THREE.Vector3(C[0] - fc.c[0], C[1] - fc.c[1], C[2] - fc.c[2]);
      const D = toC.length();
      const dot = toC.normalize().dot(new THREE.Vector3(...fc.n));
      if (dot < 0.3) note(`FACING ${k}`, t, 0.3 - dot);
      const pr = new THREE.Vector3(...fc.c).project(camera);
      if (Math.abs(pr.x) > 0.88 || Math.abs(pr.y) > 0.88 || pr.z > 1) note(`OUT ${k}`, t, Math.max(Math.abs(pr.x), Math.abs(pr.y)));
      for (const o of me.ps.filter((q) => q.part === "head" || (!st.closeUp && (q.part === "torso" || q.part === "body")))) {
        let worst = 0;
        for (const a of [-1, 1]) for (const b of [-1, 1]) for (const l of [-1, 1]) {
          const q = o.c.clone().addScaledVector(o.ax[0], a * o.h[0]).addScaledVector(o.ax[1], b * o.h[1]).addScaledVector(o.ax[2], l * o.h[2]).project(camera);
          worst = Math.max(worst, Math.abs(q.x) - 0.985, Math.abs(q.y) - 0.985);
        }
        if (worst > 0) note(`CUT ${k}.${o.part}`, t, worst);
      }
      const blockers: { o: OBB; who: string }[] = [...statics.map((o) => ({ o, who: o.part })), ...A.filter((q) => q !== me).flatMap((q) => q.ps.map((o) => ({ o, who: `${q.key}.${o.part}` })))];
      for (const b of blockers) {
        const h = segHit(C, fc.c, b.o);
        if (h < 1 && h * D < D - 0.04) { note(`BLOCKED ${k} by ${b.who}`, t); break; }
      }
      for (const o of me.arms ?? []) {
        const h = segHit(C, fc.c, o);
        if (h < 1 && h * D < D - 0.05) note(`ARM ${k}.${o.part} covers the face`, t);
      }
    }
  }
  const n = f1 - f0;
  if (issues.size) badShots++;
  const list = [...issues.entries()].map(([k, e]) => `${k} (${e.n}/${n} frames from ${e.first.toFixed(2)} s${e.worst ? `, worst ${e.worst.toFixed(3)}` : ""})`);
  console.log(`${s.id} ${issues.size ? "BAD" : "ok "} ${n} frames${list.length ? "\n    " + list.join("\n    ") : ""}`);
}
console.log(`\n${badShots} shots with issues; frames flagged by kind: ${JSON.stringify(tally)}`);
