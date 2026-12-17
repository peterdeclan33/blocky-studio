// What a lens must not be inside of or look through: the bus seats and walls, the cafeteria tables, the bus outside,
// and every person in the scene. Shared by the render (Auto lenses pick a clear angle) and tools/lens_check.ts.
import type { V3 } from "../blocky/motion";
import { BUS, CAFE } from "./bus";
import type { Item, SetName } from "./story";

export type Box = { lo: V3; hi: V3; name: string };
const B = (c: V3, s: V3, name: string): Box => ({ lo: [c[0] - s[0] / 2, c[1] - s[1] / 2, c[2] - s[2] / 2], hi: [c[0] + s[0] / 2, c[1] + s[1] / 2, c[2] + s[2] / 2], name });

let BUS_BOXES: Box[] | null = null;
const busBoxes = (): Box[] => {
  if (BUS_BOXES) return BUS_BOXES;
  const out: Box[] = [];
  for (let r = 0; r < BUS.rows; r++)
    for (const sx of [1, -1]) {
      const z = BUS.rowZ(r), x = sx * BUS.seatX, n = BUS.num(r, sx > 0);
      out.push(B([x, BUS.seatTop / 2, z], [BUS.benchW, BUS.seatTop, 0.46], `seat${n}`));
      out.push(B([x, BUS.seatTop + 0.33, z - 0.27], [BUS.benchW + 0.02, 0.74, 0.14], `back${n}`));
    }
  out.push(B([BUS.driver[0], 0.6, BUS.driver[2] - 0.1], [0.5, 1.0, 0.6], "driverSeat"));
  return (BUS_BOXES = out);
};
let CAFE_BOXES: Box[] | null = null;
const cafeBoxes = (): Box[] => {
  if (CAFE_BOXES) return CAFE_BOXES;
  const out: Box[] = [];
  CAFE.tables.forEach(([x, z], i) => {
    out.push(B([x, 0.74, z], [3.2, 0.08, 0.9], `table${i}`));
    for (const s of [-1, 1]) out.push(B([x, 0.22, z + s * CAFE.benchOff], [3.2, 0.46, 0.32], `bench${i}`));
  });
  return (CAFE_BOXES = out);
};
export const obstacles = (set: SetName, people: Item[], busX: number | null): Box[] => {
  const out: Box[] = set === "bus" ? [...busBoxes()] : set === "cafe" ? [...cafeBoxes()] : [];
  if (set === "street" && busX !== null) out.push(B([busX + 0.3, 1.45, 1.25], [10.6, 2.9, 2.45], "BUS"));
  for (const a of people) {
    const p = a.pose, k = a.s;
    out.push({ lo: [p.x - 0.28 * k, p.y - 0.5 * k, p.z - 0.26 * k], hi: [p.x + 0.28 * k, p.y + 0.95 * k, p.z + 0.26 * k], name: a.key });
  }
  return out;
};
export const inside = (p: V3, b: Box, m = 0) => p[0] > b.lo[0] - m && p[0] < b.hi[0] + m && p[1] > b.lo[1] - m && p[1] < b.hi[1] + m && p[2] > b.lo[2] - m && p[2] < b.hi[2] + m;
/** where along a→b (0..1) the segment first enters the box, or Infinity */
export const hit = (a: V3, b: V3, bx: Box) => {
  let t0 = 0, t1 = 1;
  for (let i = 0; i < 3; i++) {
    const d = b[i] - a[i];
    if (Math.abs(d) < 1e-9) {
      if (a[i] < bx.lo[i] || a[i] > bx.hi[i]) return Infinity;
      continue;
    }
    let u = (bx.lo[i] - a[i]) / d, v = (bx.hi[i] - a[i]) / d;
    if (u > v) [u, v] = [v, u];
    t0 = Math.max(t0, u);
    t1 = Math.min(t1, v);
    if (t0 > t1) return Infinity;
  }
  return t0;
};
/** the lens is outside the bus body (in a wall, the roof, the windshield) */
export const outsideBus = (p: V3) => Math.abs(p[0]) > BUS.halfW - 0.05 || p[1] > BUS.h - 0.05 || p[1] < 0.15 || p[2] > BUS.front - 0.1 || p[2] < BUS.back + 0.05;
/** the cafeteria room: x -6..6, z -4.9..5.1, ceiling 3.15 */
export const outsideCafe = (p: V3) => Math.abs(p[0]) > 5.85 || p[2] < -4.8 || p[2] > 5.0 || p[1] > 3.0 || p[1] < 0.15;
/** what the edit may quietly take out of a shot (wild walls): extra kids, every seat but seat 13 */
const PRINCIPAL = new Set(["hero", "hal", "leo", "mia", "seat13", "back13", "driverSeat", "BUS"]);
export const cullable = (name: string) => !PRINCIPAL.has(name) && !name.startsWith("table") && !name.startsWith("bench");
const boxDist = (p: V3, b: Box) => Math.hypot(...[0, 1, 2].map((i) => Math.max(b.lo[i] - p[i], 0, p[i] - b.hi[i])));
/** the cullable things to hide for a lens at P: inside the lens, between the lens and a target, or a blob right against the lens */
export const cullFor = (P: V3, targets: V3[], boxes: Box[]): string[] => {
  const out: string[] = [];
  const D = Math.min(...targets.map((T) => Math.hypot(T[0] - P[0], T[1] - P[1], T[2] - P[2])));
  for (const b of boxes) {
    if (!cullable(b.name) || targets.some((q) => inside(q, b, 0.12))) continue;
    if (inside(P, b, 0.12) || boxDist(P, b) < Math.min(0.55, 0.3 * D)) { out.push(b.name); continue; }
    for (const T of targets) {
      const d = Math.hypot(T[0] - P[0], T[1] - P[1], T[2] - P[2]);
      const h = hit(P, T, b);
      if (h < 1 && h * d < d - 0.2) { out.push(b.name); break; }
    }
  }
  return out;
};
/** reasons a lens at P looking at the targets is bad ([] = clear). Boxes that hold a target are the subject. */
export const lensIssues = (P: V3, targets: V3[], boxes: Box[], set: SetName, roof = true): string[] => {
  const why: string[] = [];
  if (set === "bus" && roof && outsideBus(P)) why.push("lens outside bus");
  if (set === "cafe" && outsideCafe(P)) why.push("lens outside cafe");
  for (const b of boxes) if (inside(P, b, 0.06)) why.push(`lens in ${b.name}`);
  const block = new Set<string>();
  for (const T of targets) {
    const D = Math.hypot(T[0] - P[0], T[1] - P[1], T[2] - P[2]);
    for (const b of boxes) {
      if (targets.some((q) => inside(q, b, 0.12))) continue;
      const h = hit(P, T, b);
      if (h < 1 && h * D < D - 0.25 && h * D > 0.02) block.add(b.name);
    }
  }
  if (block.size) why.push(`blocked by ${[...block].slice(0, 4).join(",")}`);
  return why;
};
