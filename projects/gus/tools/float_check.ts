// "Float Higher" numeric check, EVERY frame of EVERY shot (30 fps):
//   CLASH   a body part of one actor inside another actor (oriented boxes, same FK as Blocky.tsx)
//   SET     a body part inside the set (houses, hedges, lockers, table, poles, the dog ...)
//   SINK    soles more than 2 cm under the ground; HOVER: a standing (not floating) actor's soles > 1.5 cm above it
//   LENS_IN the lens inside a body or a set piece (8 cm margin), or under 5 cm from the ground
//   BLOCKED something between the lens and a face that must read; ARM: the actor's own arm covers the face
//   FACING  a face that must read turned away from the lens (dot < 0.3)
//   OUT     a face that must read outside the frame (> 88 % of the half-frame)
// Build + run: bash tools/float_check.sh [shot regex]
import * as THREE from "three";
import { SHOTS } from "../src/plan.gen";
import { camFor, stageAt } from "../src/float/Film";
import { boxesOf } from "../src/float/sets";
import { aabbObb, face, inBox, overlap, parts, segHit, soleMin } from "../src/float/body";
import type { OBB } from "../src/float/body";

type V = [number, number, number];
const only = process.argv[2];
const camera = new THREE.PerspectiveCamera(50, 1080 / 1920, 0.05, 500);
const tally: Record<string, number> = {};
let badShots = 0;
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
    const soft = new Set(st.soft ?? []);
    const statics: OBB[] = [...boxesOf(st.place), ...(st.solids ?? [])].map((b) => aabbObb(b.lo, b.hi, b.name));
    const P = st.actors.map((a) => ({ a, ps: parts(a.pose, a.s) }));
    // people vs people
    for (let x = 0; x < P.length; x++)
      for (let y = x + 1; y < P.length; y++)
        for (const p of P[x].ps) for (const q of P[y].ps) {
          const d = overlap(p, q);
          if (d > 0.01) note(`CLASH ${P[x].a.key}.${p.part} / ${P[y].a.key}.${q.part}`, t, d);
        }
    // people vs set, ground
    for (const { a, ps } of P) {
      for (const p of ps) for (const b of statics.filter((o) => !soft.has(o.part))) {
        const d = overlap(p, b);
        if (d > 0.01) note(`SET ${a.key}.${p.part} in ${b.part}`, t, d);
      }
      const sm = soleMin(a.pose, a.s) - a.gy;
      if (sm < -0.02) note(`SINK ${a.key}`, t, -sm);
      if (a.lift <= 0.003 && sm > 0.015) note(`HOVER ${a.key}`, t, sm);
    }
    // the lens
    const C = cam.pos as V;
    if (C[1] < 0.05) note("LENS_IN ground", t);
    for (const b of statics) if (inBox(C, b, 0.08)) note(`LENS_IN ${b.part}`, t);
    for (const { a, ps } of P) for (const p of ps) if (inBox(C, p, 0.08)) note(`LENS_IN ${a.key}.${p.part}`, t);
    camera.fov = cam.fov;
    camera.position.set(...C);
    camera.up.set(0, 1, 0);
    camera.lookAt(...(cam.look as V));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    for (const k of st.shoes ?? []) {
      const me = P.find((q) => q.a.key === k)!;
      for (const o of me.ps.filter((q) => q.part.startsWith("leg"))) {
        const q = o.c.clone().addScaledVector(o.ax[1], -o.h[1] * 0.85).project(camera);
        if (Math.abs(q.x) > 0.95 || Math.abs(q.y) > 0.95) note(`SHOES_OUT ${k}.${o.part}`, t, Math.max(Math.abs(q.x), Math.abs(q.y)));
      }
    }
    for (const k of st.subj) {
      const me = P.find((q) => q.a.key === k);
      if (!me) { note(`MISSING ${k}`, t); continue; }
      const fc = face(me.a.pose, me.a.s);
      const toC = new THREE.Vector3(C[0] - fc.c[0], C[1] - fc.c[1], C[2] - fc.c[2]);
      const D = toC.length();
      const dot = toC.normalize().dot(new THREE.Vector3(...fc.n));
      if (dot < 0.3) note(`FACING ${k}`, t, 0.3 - dot);
      const pr = new THREE.Vector3(...fc.c).project(camera);
      if (Math.abs(pr.x) > 0.88 || Math.abs(pr.y) > 0.88 || pr.z > 1) note(`OUT ${k}`, t, Math.max(Math.abs(pr.x), Math.abs(pr.y)));
      // CUT: the head or the torso of a face that must read crosses the frame edge (arms and legs may)
      for (const o of me.ps.filter((q) => q.part === "head" || q.part === "torso")) {
        let worst = 0;
        for (const i of [-1, 1]) for (const j of [-1, 1]) for (const l of [-1, 1]) {
          const q = o.c.clone().addScaledVector(o.ax[0], i * o.h[0]).addScaledVector(o.ax[1], j * o.h[1]).addScaledVector(o.ax[2], l * o.h[2]).project(camera);
          worst = Math.max(worst, Math.abs(q.x) - 0.985);
        }
        if (worst > 0 && !(o.part === "torso" && st.closeUp)) note(`CUT ${k}.${o.part}`, t, worst);
      }
      // blocked: anything between the lens and the face (2 cm short of the face)
      const blockers: { o: OBB; who: string }[] = [...statics.map((o) => ({ o, who: o.part })), ...P.filter((q) => q !== me).flatMap((q) => q.ps.map((o) => ({ o, who: `${q.a.key}.${o.part}` })))];
      for (const b of blockers) {
        const h = segHit(C, fc.c, b.o);
        if (h < 1 && h * D < D - 0.05) { note(`BLOCKED ${k} by ${b.who}`, t); break; }
      }
      for (const o of me.ps.filter((q) => q.part.startsWith("arm"))) {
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
