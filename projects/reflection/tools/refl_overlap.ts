// Overlap / phasing check for "The Reflection". For every shot, every 2nd frame:
//   - anybody through anybody (real actors among themselves, mirror copies among themselves)
//   - anybody through the furniture of the place (sink + the mirrored sink, couch, fridge, counter, dinner table and
//     chairs, desks and chairs, the teacher's desk, the stool and camera, the dog)
//   - anybody inside a wall, or crossing the glass anywhere but through the mirror hole above the sink
//   - feet under the floor (or floating, when standing)
// Footprints are oriented rectangles on the floor with a height range, tested with the separating-axis rule.
// Build + run: bash tools/refl_overlap.sh [shot regex]
import { SHOTS } from "../src/plan.gen";
import { stageAt } from "../src/reflection/Film";
import { boxesOf, HOME, DINNER, HALLMIRROR } from "../src/reflection/sets";
import { CLASS, GYM } from "../src/reflection/school";
import { BATH, mirrorZ } from "../src/reflection/bathroom";

type R = { name: string; cx: number; cz: number; hw: number; hd: number; yaw: number; y0: number; y1: number };
const GAP = 0.03;
const corners = (r: R) => {
  const c = Math.cos(r.yaw), s = Math.sin(r.yaw);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [r.cx + a * r.hw * c + b * r.hd * s, r.cz - a * r.hw * s + b * r.hd * c]);
};
const overlap = (A: R, B: R) => {
  if (A.y1 <= B.y0 + GAP || B.y1 <= A.y0 + GAP) return 0;
  const ca = corners(A), cb = corners(B);
  let best = Infinity;
  for (const poly of [ca, cb])
    for (let i = 0; i < 4; i++) {
      const [x1, z1] = poly[i], [x2, z2] = poly[(i + 1) % 4];
      const nx = z2 - z1, nz = -(x2 - x1), L = Math.hypot(nx, nz);
      const pa = ca.map(([x, z]) => (x * nx + z * nz) / L), pb = cb.map(([x, z]) => (x * nx + z * nz) / L);
      const o = Math.min(Math.max(...pa), Math.max(...pb)) - Math.max(Math.min(...pa), Math.min(...pb));
      if (o <= 0) return 0;
      best = Math.min(best, o);
    }
  return best;
};
const box = (name: string, x: number, z: number, w: number, d: number, h: number, yaw = 0, y0 = 0): R => ({ name, cx: x, cz: z, hw: w / 2, hd: d / 2, yaw, y0, y1: y0 + h });

const HIP = 0.54; // hips above the soles, per unit of scale
const seatedOf = (p: any) => ((p.legL ?? 0) + (p.legR ?? 0)) / 2 > 0.9;
/** a seated actor: the torso + head upright over the hips, and each pair of legs as 3 short slanted pieces
 *  (legs are 0.54 s long and 0.27 s thick; legL is the angle from straight down) */
const actorRects = (a: { key: string; pose: any; s: number }): R[] => {
  const p = a.pose, s = a.s;
  const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  const top = p.y + 0.86 * s * Math.cos(p.pitch ?? 0);
  if (seatedOf(p)) {
    const out: R[] = [{ name: a.key, cx: p.x, cz: p.z, hw: 0.28 * s, hd: 0.15 * s, yaw: p.yaw, y0: p.y - 0.1 * s, y1: top }];
    const ang = ((p.legL ?? 0) + (p.legR ?? 0)) / 2 - (p.pitch ?? 0), sa = Math.sin(ang), ca = Math.cos(ang);
    for (const k of [0.25, 0.55, 0.85]) {
      const f = 0.54 * s * k * sa, dn = 0.54 * s * k * ca;
      const hh = 0.135 * s * Math.abs(sa) + 0.09 * s * Math.abs(ca), hz = 0.09 * s * Math.abs(sa) + 0.135 * s * Math.abs(ca);
      out.push({ name: a.key, cx: p.x + fx * f, cz: p.z + fz * f, hw: 0.27 * s, hd: hz, yaw: p.yaw, y0: p.y - dn - hh, y1: p.y - dn + hh });
    }
    return out;
  }
  return [{ name: a.key, cx: p.x, cz: p.z, hw: 0.29 * s, hd: 0.16 * s, yaw: p.yaw, y0: p.y - HIP * s, y1: top }];
};

const thingsOf = (place: string, stg: any): R[] => {
  const out: R[] = [];
  if (place === "bath") {
    const k = BATH.sink;
    out.push(box("sink", k.x, k.z, k.w, k.d, k.top));
    out.push(box("mirrorSink", k.x, mirrorZ(k.z), k.w, k.d, k.top));
  }
  if (place === "home" || place === "dinner") {
    for (const b of boxesOf("home") as any[]) {
      if (/Wall|ceiling|floor/.test(b.name)) continue;
      const [lx, ly, lz] = b.lo, [hx, hy, hz] = b.hi;
      out.push(box(b.name, (lx + hx) / 2, (lz + hz) / 2, hx - lx, hz - lz, hy - ly, 0, ly));
    }
  }
  if (place === "dinner") {
    out.push(box("dinnerTable", DINNER.p[0], DINNER.p[2], DINNER.s[0], DINNER.s[2], 0.06, 0, DINNER.s[1] - 0.06));
    for (const [nm, [x, z, yaw]] of Object.entries(DINNER.seats)) {
      out.push(box(`chairSeat_${nm}`, x, z, 0.44, 0.42, 0.05, yaw, 0.35));
      const bx = x - Math.sin(yaw) * 0.2, bz = z - Math.cos(yaw) * 0.2;
      out.push(box(`chairBack_${nm}`, bx, bz, 0.44, 0.05, 0.5, yaw, 0.405));
    }
  }
  if (place === "class") {
    CLASS.desks.forEach(([x, z], i) => {
      out.push(box(`desk${i}`, x, z, 0.7, 0.5, 0.04, 0, 0.78));
      out.push(box(`chair${i}`, x, z + 0.5, 0.4, 0.38, 0.04, 0, 0.40));
      out.push(box(`chairBack${i}`, x, z + 0.7, 0.4, 0.04, 0.36, 0, 0.48));
    });
    out.push(box("teacherDesk", CLASS.teacher[0], CLASS.teacher[2], 1.3, 0.66, 0.76));
  }
  if (place === "gym") {
    out.push(box("stool", GYM.stool[0], GYM.stool[2], 0.42, 0.42, 0.5));
    out.push(box("camera", GYM.camera[0], GYM.camera[2], 0.45, 0.45, 1.5));
  }
  if (stg.dog) out.push(box("dog", stg.dog.p[0], stg.dog.p[2], 0.32, 0.72, 0.62, stg.dog.yaw));
  return out;
};

// walls: [xmin, xmax, zmin, zmax] the actor's rectangle must stay inside (per place)
const wallsOf = (place: string, r: R): string | null => {
  const cs = corners(r), xs = cs.map((c) => c[0]), zs = cs.map((c) => c[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  if (place === "bath") {
    if (x0 < BATH.x0 - 0.01 || x1 > BATH.x1 + 0.01) return `side wall (x ${x0.toFixed(2)}..${x1.toFixed(2)})`;
    if (z1 > BATH.front + 0.01) return "front wall";
    if (z0 < BATH.glassZ && z1 > BATH.glassZ) {
      // crossing the glass: only through the hole (sink top .. top of the mirror, its width)
      const m = BATH.mirror;
      if (r.y0 < BATH.sink.top - 0.08) return `through the wall under the mirror (soles at ${r.y0.toFixed(2)})`;
      if (x0 < m.x - m.w / 2 - 0.02 || x1 > m.x + m.w / 2 + 0.02) return "through the wall beside the mirror";
      if (r.y1 > m.y + m.h / 2 + 0.02) return `head through the wall above the mirror (top ${r.y1.toFixed(2)})`;
    }
    if (z0 < mirrorZ(BATH.front) - 0.01) return "back wall of the mirror room";
  }
  if (place === "home" || place === "dinner") {
    const inMirror = x0 > 6.05;
    if (!inMirror && (x0 < -HOME.w / 2 || x1 > HOME.w / 2 + 0.01)) {
      const m = HALLMIRROR;
      const thruHole = Math.abs(r.cz - m.z) < m.w / 2 && r.y0 > m.y - m.h / 2 - 0.05;
      if (!thruHole) return `side wall (x ${x0.toFixed(2)}..${x1.toFixed(2)})`;
    }
    if (!inMirror && (z0 < HOME.back || z1 > HOME.front)) return "back/front wall";
    if (inMirror && (Math.abs(r.cz - HALLMIRROR.z) > 0.9 || x1 > 6.05 + HALLMIRROR.depth + 0.4)) return "outside the hall mirror box";
  }
  if (place === "class") {
    if (x0 < CLASS.o - CLASS.w / 2 || x1 > CLASS.o + CLASS.w / 2 || z0 < CLASS.back || z1 > CLASS.front) return "classroom wall";
  }
  return null;
};

const only = process.argv[2];
let bad = 0;
SHOTS.forEach((s, i) => {
  if (only && !new RegExp(only).test(s.id)) return;
  const hits = new Map<string, { o: number; t: number }>();
  const note = (k: string, o: number, t: number) => { const h = hits.get(k); if (!h || o > h.o) hits.set(k, { o, t }); };
  const n = Math.max(2, Math.round((s.end - s.t) * 15));
  for (let q = 0; q <= n; q++) {
    const t = s.t + (q / n) * (s.end - s.t) * 0.999;
    const stg: any = stageAt(s.id, i, t);
    for (const group of [stg.actors ?? [], stg.mirror ?? []]) {
      const rs: R[] = [], own: number[] = [];
      group.forEach((g: any, gi: number) => actorRects(g).forEach((r) => { rs.push(r); own.push(gi); }));
      const things = thingsOf(stg.place, stg);
      for (let a = 0; a < rs.length; a++) {
        for (let b = a + 1; b < rs.length; b++) {
          if (own[a] === own[b]) continue;
          const o = overlap(rs[a], rs[b]);
          if (o > GAP) note(`${rs[a].name} x ${rs[b].name}`, o, t);
        }
        const p = group[own[a]].pose;
        for (const th of things) {
          if (/sink/i.test(th.name) && rs[a].y0 > BATH.sink.top - 0.08) continue; // standing on the sink to climb
          const o = overlap(rs[a], th);
          if (o > GAP) note(`${rs[a].name} x ${th.name}`, o, t);
        }
        const w = wallsOf(stg.place, rs[a]);
        if (w) note(`${rs[a].name} in ${w}`, 0.1, t);
        if (!seatedOf(p) && rs[a].y0 < -0.03) note(`${rs[a].name} feet under the floor (${rs[a].y0.toFixed(2)} m)`, -rs[a].y0, t);
      }
    }
  }
  if (hits.size) {
    bad++;
    console.log(`${s.id} (${s.t.toFixed(2)}-${s.end.toFixed(2)} s):`);
    for (const [k, v] of hits) console.log(`   ${k}: ${v.o.toFixed(2)} m at ${v.t.toFixed(2)} s`);
  }
});
console.log(bad ? `OVERLAP: ${bad} shot(s) with problems` : "OVERLAP: all shots clean");
process.exit(bad ? 1 : 0);
