// Overlap check for "Presents Make You Older": for every shot (start, middle, end) does anybody pass through anybody,
// through the present pile, the tree, the couch, the coffee table or the fridge? Footprints are oriented rectangles on
// the floor (standing, sitting on the floor with the legs out, lying flat), tested with the separating-axis rule.
// Prints one line per bad shot. Build + run: bash tools/overlap_check.sh [regex]
import { SHOTS } from "../src/plan.gen";
import { stageAt, PILES, TREE_P } from "../src/presents/Film";
import { pileLayout } from "../src/presents/xmas";
import { HOME } from "../src/presents/sets";

type R = { name: string; cx: number; cz: number; hw: number; hd: number; yaw: number; y0: number; y1: number };
const GAP = 0.03; // allowed touch (m)
const corners = (r: R) => {
  const c = Math.cos(r.yaw), s = Math.sin(r.yaw);
  // local x = side, local z = facing (yaw 0 faces +z)
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [r.cx + a * r.hw * c + b * r.hd * s, r.cz - a * r.hw * s + b * r.hd * c]);
};
const overlap = (A: R, B: R) => {
  if (A.y1 < B.y0 || B.y1 < A.y0) return 0;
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
const actorRect = (a: { key: string; pose: any; s: number; closed?: boolean }): R => {
  const p = a.pose, s = a.s;
  const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  if (Math.abs((p.pitch ?? 0) + Math.PI / 2) < 0.3) {
    // lying on the back: the feet 0.54 s toward the facing, the head 0.86 s the other way
    const off = (0.54 - 0.86) / 2 * s;
    return { name: a.key, cx: p.x + fx * off, cz: p.z + fz * off, hw: 0.3 * s, hd: 0.7 * s, yaw: p.yaw, y0: 0, y1: 0.4 * s };
  }
  const seatedFloor = (p.legL ?? 0) > 1.2 && p.y < 0.3;
  if (seatedFloor) {
    // hips at the pose point, the legs out 0.62 s in front, the back 0.16 s behind
    const off = ((0.62 - 0.16) / 2) * s;
    return { name: a.key, cx: p.x + fx * off, cz: p.z + fz * off, hw: 0.3 * s, hd: 0.39 * s, yaw: p.yaw, y0: 0, y1: 1.1 * s };
  }
  return { name: a.key, cx: p.x, cz: p.z, hw: 0.3 * s, hd: 0.17 * s, yaw: p.yaw, y0: Math.max(0, p.y - 0.54 * s), y1: p.y + 0.86 * s };
};
const box = (name: string, x: number, z: number, w: number, d: number, h: number, yaw = 0, y0 = 0): R => ({ name, cx: x, cz: z, hw: w / 2, hd: d / 2, yaw, y0, y1: y0 + h });

const roomThings = (place: string, pile?: string): R[] => {
  if (place !== "home" && place !== "eve") return [];
  const out: R[] = [
    box("tree", TREE_P[0], TREE_P[2], 0.6, 0.6, 2.1),
    box("couch", HOME.couch.p[0], HOME.couch.p[2], HOME.couch.w, 0.9, 0.45),
    box("table", HOME.table.p[0], HOME.table.p[2], HOME.table.s[0], HOME.table.s[2], HOME.table.s[1]),
    box("fridge", HOME.fridge.p[0], HOME.fridge.p[2], HOME.fridge.s[0], HOME.fridge.s[2], HOME.fridge.s[1]),
  ];
  const P = pile === "taped" ? PILES.taped : pile === "open" ? PILES.open : null;
  if (P) pileLayout(P.n, P.seed, P.spread).forEach((b, i) => out.push(box(`present${i}`, P.p[0] + b.x, P.p[2] + b.z, b.s[0], b.s[2], b.s[1], b.yaw)));
  return out;
};

const only = process.argv[2];
let bad = 0;
SHOTS.forEach((s, i) => {
  if (only && !new RegExp(only).test(s.id)) return;
  const hits = new Map<string, number>();
  for (const u of [0.05, 0.5, 0.95]) {
    const t = s.t + u * (s.end - s.t);
    const stg = stageAt(s.id, i, t);
    const rs = stg.actors.map(actorRect);
    const things = roomThings(stg.place, stg.pile);
    for (let a = 0; a < rs.length; a++) {
      for (let b = a + 1; b < rs.length; b++) {
        const o = overlap(rs[a], rs[b]);
        if (o > GAP) hits.set(`${rs[a].name}x${rs[b].name}`, Math.max(hits.get(`${rs[a].name}x${rs[b].name}`) ?? 0, o));
      }
      for (const th of things) {
        // sitting on the couch is meant to touch it
        if (th.name === "couch" && stg.actors[a].pose.y > 0.3) continue;
        const o = overlap(rs[a], th);
        if (o > GAP) hits.set(`${rs[a].name}x${th.name}`, Math.max(hits.get(`${rs[a].name}x${th.name}`) ?? 0, o));
      }
    }
  }
  if (hits.size) {
    bad++;
    console.log(`BAD ${s.id} ${[...hits].map(([k, v]) => `${k} ${(v * 100).toFixed(0)}cm`).join(", ")}`);
  }
});
console.log(`${bad} shot(s) with overlaps`);
process.exit(bad ? 1 : 0);
