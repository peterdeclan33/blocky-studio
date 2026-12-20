// "Baby Bron" overlap check, EVERY frame of EVERY shot (30 fps). People are oriented boxes with the same forward
// kinematics as Blocky.tsx (src/hoops/body.ts); the lens is the shot's own camFor.
//   CLASH    a body part of one person inside another person's (unless the stage marks the contact as meant)
//   SET      a body part inside the set (hoop pole, backboard, bleacher tiers, couch, TV, bed, lockers ...)
//   CAPTION  the caption (where it is placed for this shot) over a face that must read, or over any big face
//   BLOCKED  something between the lens and a face that must read; ARM: their own arm covers it
//   FACING   a face that must read turned away (dot < 0.25); OUT / CUT: out of frame / the head cut by the edge
//   BANNER   the backboard (or the hoop) in front of the 23 on the banner; LENS_IN: the lens inside a body or the set
// Build + run: bash tools/hoops_check.sh [shot regex]
import * as THREE from "three";
import { SHOTS } from "../src/plan.gen";
import { camFor, capWidthAt, capYOf, stageAt, subjOf } from "../src/juice/Film";
import type { Stage } from "../src/juice/Film";
import { aabbObb, face, inBox, overlap, parts, segHit } from "../src/hoops/body";
import type { OBB } from "../src/hoops/body";
import { area, capRect, projector, rectOf } from "../src/hoops/screen";
import { COURT } from "../src/hoops/court";
import { BED, HOME } from "../src/hoops/home";
import { HALL, PARK } from "../src/library/places";
import { DECK, LBH } from "../src/juice/party";

type V = [number, number, number];
const only = process.argv[2];
const tally: Record<string, number> = {};
let badShots = 0;
const B = (c: V, s: V, name: string): OBB => aabbObb([c[0] - s[0] / 2, c[1] - s[1] / 2, c[2] - s[2] / 2], [c[0] + s[0] / 2, c[1] + s[1] / 2, c[2] + s[2] / 2], name);

const setOf = (st: Stage): OBB[] => {
  const p = st.place;
  if (p === "court" || p === "courtNight" || p === "tv") {
    const b = COURT.board, x = COURT.bleach;
    const out = [
      B([0, (b.y + 0.2) / 2, b.z - 0.55], [0.16, b.y + 0.2, 0.16], "pole"),
      B([0, b.y, b.z], [b.w, b.h, 0.05], "backboard"),
    ];
    for (const side of [-1, 1]) for (let r = 0; r < x.rows; r++) out.push(B([side * (x.x + 0.25 + r * x.step), ((r + 1) * x.rise) / 2, -1], [x.step, (r + 1) * x.rise, 8], `tier${side < 0 ? "L" : "R"}${r}`));
    return out;
  }
  if (p === "living") {
    const cp = HOME.couch.p, tb = HOME.table;
    return [
      B([cp[0], HOME.seat / 2, cp[2]], [HOME.couch.w, HOME.seat, 0.92], "couchSeat"),
      B([cp[0], HOME.seat + 0.2, cp[2] - 0.34], [HOME.couch.w, 0.5, 0.24], "couchBack"),
      B([tb.p[0], tb.s[1] - 0.025, tb.p[2]], [tb.s[0], 0.05, tb.s[2]], "tableTop"),
      B([2.6, 0.55, 0.35], [0.9, 1.1, 0.6], "oldTV"),
      B([0, HOME.h / 2, HOME.back - 0.05], [HOME.w, HOME.h, 0.1], "backWall"),
    ];
  }
  if (p === "bed") {
    const { p: bp, w, l, top } = BED.bed;
    return [B([bp[0], top / 2, bp[2]], [w, top, l], "bed"), B([BED.stand[0], 0.275, BED.stand[2]], [0.5, 0.55, 0.42], "nightstand"), B([BED.o[0], 1.45, -4.05], [7, 2.9, 0.1], "backWall")];
  }
  if (p === "hall") return [B([HALL.lockersL - 0.25, 0.95, -6], [0.5, 1.9, 18], "lockersL"), B([HALL.lockersR + 0.25, 0.95, -6], [0.5, 1.9, 18], "lockersR")];
  if (p === "house") {
    const z = LBH.z - 0.05, dx0 = LBH.x - LBH.door.w / 2, dx1 = LBH.x + LBH.door.w / 2, H = LBH.h;
    const w = (a: number, b: number, lo: number, hi: number, n: string) => B([(a + b) / 2, DECK + (lo + hi) / 2, z], [b - a, hi - lo, 0.1], n);
    return [w(LBH.x0, dx0, 0, H, "wallL"), w(dx0, dx1, LBH.door.h, H, "lintel"), w(dx1, LBH.win.x - LBH.win.w / 2, 0, H, "wallM"), w(LBH.win.x + LBH.win.w / 2, LBH.x1, 0, H, "wallR"), w(LBH.win.x - LBH.win.w / 2, LBH.win.x + LBH.win.w / 2, 0, LBH.win.y0, "sill")];
  }
  if (p === "park" || p === "parkDay" || p === "flash") return [B([0, PARK.barY, PARK.swing[2]], [2.6, 0.08, 0.08], "bar")];
  return [];
};
const softHit = (soft: string[], a: string, b: string) =>
  soft.some((s) => { const [x, y] = s.split("|"); return (a.startsWith(x) && b.startsWith(y)) || (a.startsWith(y) && b.startsWith(x)); });

for (let i = 0; i < SHOTS.length; i++) {
  const s = SHOTS[i];
  if (only && !new RegExp(only).test(s.id)) continue;
  const issues = new Map<string, { n: number; first: number; worst: number }>();
  const note = (k: string, t: number, v = 0) => {
    const e = issues.get(k);
    if (e) { e.n++; e.worst = Math.max(e.worst, v); } else issues.set(k, { n: 1, first: t, worst: v });
    tally[k.split(" ")[0]] = (tally[k.split(" ")[0]] ?? 0) + 1;
  };
  const capY = capYOf(i);
  const f0 = Math.round(s.t * 30), f1 = Math.round(s.end * 30);
  for (let f = f0; f < f1; f++) {
    const t = f / 30;
    const st = stageAt(i, t);
    const cam = camFor(i, t);
    const pr = projector(cam);
    const soft = st.soft ?? [];
    const statics = setOf(st);
    const A = st.people.map((a) => ({ key: a.key, ps: parts(a.pose, a.s), fc: face(a.pose, a.s), at: new THREE.Vector3(a.pose.x, a.pose.y, a.pose.z), s: a.s }));
    // people vs people (a 2 m bounding-sphere prefilter)
    for (let x = 0; x < A.length; x++)
      for (let y = x + 1; y < A.length; y++) {
        if (A[x].at.distanceTo(A[y].at) > 1.6 * Math.max(A[x].s, A[y].s)) continue;
        for (const p of A[x].ps) for (const q of A[y].ps) {
          const a = `${A[x].key}.${p.part}`, b = `${A[y].key}.${q.part}`;
          if (softHit(soft, a, b)) continue;
          const d = overlap(p, q);
          if (d > 0.01) note(process.env.RAW ? `CLASH ${A[x].key}.${p.part} / ${A[y].key}.${q.part}` : `CLASH ${A[x].key.replace(/\d+$/, "#")}.${p.part} / ${A[y].key.replace(/\d+$/, "#")}.${q.part}`, t, d);
        }
      }
    for (const ac of A) for (const p of ac.ps) for (const b of statics) {
      if (softHit(soft, `${ac.key}.${p.part}`, b.part)) continue;
      const d = overlap(p, b);
      if (d > 0.015) note(`SET ${ac.key.replace(/\d+$/, "#")}.${p.part} in ${b.part}`, t, d);
    }
    const C = cam.pos as V;
    for (const b of statics) if (inBox(C, b, 0.06)) note(`LENS_IN ${b.part}`, t);
    for (const ac of A) for (const p of ac.ps) if (inBox(C, p, 0.06)) note(`LENS_IN ${ac.key}.${p.part}`, t);
    // the caption over faces
    const cw = capWidthAt(t);
    const subj = subjOf(st);
    if (cw > 0) {
      const cap = capRect(capY, cw);
      for (const ac of A) {
        const head = ac.ps.find((q) => q.part === "head")!;
        const r = rectOf(pr, head);
        if (!r || r.x1 < 0 || r.x0 > 1 || r.y1 < 0 || r.y0 > 1) continue;
        const ha = (r.x1 - r.x0) * (r.y1 - r.y0);
        const cov = area(cap, r) / ha;
        const must = subj.includes(ac.key) || r.y1 - r.y0 > 0.06;
        if (must && cov > 0.12) note(`CAPTION over ${ac.key.replace(/\d+$/, "#")}`, t, cov);
      }
    }
    // faces that must read
    for (const k of subj) {
      const me = A.find((q) => q.key === k);
      if (!me) { note(`MISSING ${k}`, t); continue; }
      const fc = me.fc;
      const toC = new THREE.Vector3(C[0] - fc.c[0], C[1] - fc.c[1], C[2] - fc.c[2]);
      const D = toC.length();
      const dot = toC.normalize().dot(new THREE.Vector3(...fc.n));
      if (dot < 0.25) note(`FACING ${k}`, t, 0.25 - dot);
      const [px, py, pz] = pr(fc.c);
      if (px < 0.04 || px > 0.96 || py < 0.04 || py > 0.96 || pz > 1) note(`OUT ${k}`, t);
      const head = me.ps.find((q) => q.part === "head")!;
      const r = rectOf(pr, head);
      if (r && (r.x0 < -0.005 || r.x1 > 1.005 || r.y0 < -0.005 || r.y1 > 1.005)) note(`CUT ${k}.head`, t);
      const blockers = [...statics.map((o) => ({ o, who: o.part })), ...A.filter((q) => q !== me).flatMap((q) => q.ps.map((o) => ({ o, who: `${q.key.replace(/\d+$/, "#")}.${o.part}` })))];
      for (const b of blockers) {
        const h = segHit(C, fc.c, b.o);
        if (h < 1 && h * D < D - 0.04) { note(`BLOCKED ${k} by ${b.who}`, t); break; }
      }
      for (const o of me.ps.filter((q) => q.part.startsWith("arm"))) {
        const h = segHit(C, fc.c, o);
        if (h < 1 && h * D < D - 0.05) note(`ARM ${k}.${o.part} covers the face`, t);
      }
    }
    // the backboard in front of the banner's 23
    if ((st.place === "court" || st.place === "courtNight") && (st.banner ?? 1) >= 0) {
      const bn = COURT.banner, b = COURT.board;
      const text = rectOf(pr, B([0, bn.y - 0.2, bn.z + 0.06], [bn.w * 0.42, bn.h * 0.62, 0.01], "23"));
      const board = rectOf(pr, B([0, b.y, b.z], [b.w, b.h, 0.05], "board"));
      if (text && board && text.y1 > 0 && text.y0 < 1) {
        const cov = area(text, board) / Math.max(1e-6, (text.x1 - text.x0) * (text.y1 - text.y0));
        if (cov > 0.03) note("BANNER 23 behind the backboard", t, cov);
      }
    }
  }
  const n = f1 - f0;
  if (issues.size) badShots++;
  const list = [...issues.entries()].map(([k, e]) => `${k} (${e.n}/${n} frames from ${e.first.toFixed(2)} s${e.worst ? `, worst ${e.worst.toFixed(3)}` : ""})`);
  console.log(`${s.id} ${issues.size ? "BAD" : "ok "} cap@${capY} ${n} frames${list.length ? "\n    " + list.join("\n    ") : ""}`);
}
console.log(`\n${badShots} shots with issues; frames flagged by kind: ${JSON.stringify(tally)}`);
process.exit(badShots ? 1 : 0);
