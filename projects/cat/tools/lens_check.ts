// Lens check for Seat 13: for every shot (start, middle, end) is the lens inside a seat, a wall or a person, and is the
// line from the lens to what it looks at blocked? Prints one line per shot, "BAD" when something fails.
// Build + run: bash tools/lens_check.sh [regex]
import { SHOTS } from "../src/plan.gen";
import { SPECS, castAt, AUTO_LOG, hiddenFor } from "../src/film/Film";
import { lensIssues, obstacles } from "../src/film/clear";
import { SET_OF, busXAt } from "../src/film/story";

type V = [number, number, number];
const only = process.argv[2];
let bad = 0;
for (const s of SHOTS) {
  if (only && !new RegExp(only).test(s.id)) continue;
  const spec = SPECS[s.id];
  const scene = s.mood;
  const set = SET_OF[scene];
  const notes: string[] = [];
  let shotBad = false;
  for (const u of [0.02, 0.5, 0.98]) {
    const t = s.t + u * (s.end - s.t);
    const c = spec.cam(t, t - s.t, s.t, s.end);
    const P = c.pos as V, L = c.look as V;
    const hid = hiddenFor(s, spec);
    const boxes = obstacles(set, castAt(t, scene), set === "street" && scene !== "memory_cold" ? busXAt(t) : null).filter((b) => !hid.has(b.name));
    const D = Math.hypot(L[0] - P[0], L[1] - P[1], L[2] - P[2]);
    const why = lensIssues(P, [L], boxes, set, spec.roof ?? true);
    if (why.length) shotBad = true;
    notes.push(`${u < 0.1 ? "a" : u < 0.9 ? "m" : "b"} d=${D.toFixed(2)}${why.length ? " " + why.join("; ") : ""}`);
  }
  if (shotBad) bad++;
  console.log(`${s.id.padEnd(6)} ${scene.padEnd(11)} ${shotBad ? "BAD " : "ok  "} ${notes.join(" | ")}${hiddenFor(s, spec).size ? "  hide " + hiddenFor(s, spec).size : ""}${AUTO_LOG[s.id] && AUTO_LOG[s.id] !== "as asked" ? "   [auto: " + AUTO_LOG[s.id] + "]" : ""}`);
}
console.log(`LENS: ${bad} shots BAD`);
// people passing through people: body boxes (shoulder width, torso depth) overlapping at 12 moments per shot
let clash = 0;
for (const s of SHOTS) {
  const found = new Set<string>();
  for (let u = 0; u <= 1; u += 1 / 11) {
    const t = s.t + u * (s.end - s.t);
    const ppl = castAt(t, s.mood);
    for (let i = 0; i < ppl.length; i++)
      for (let j = i + 1; j < ppl.length; j++) {
        const a = ppl[i].pose, b = ppl[j].pose, ka = ppl[i].s, kb = ppl[j].s;
        // half widths along the body's own axes: 0.52 (shoulders + arms), 0.18 deep; rotate into world by yaw
        const ext = (yaw: number, k: number) => [k * (0.52 * Math.abs(Math.cos(yaw)) + 0.18 * Math.abs(Math.sin(yaw))), k * (0.52 * Math.abs(Math.sin(yaw)) + 0.18 * Math.abs(Math.cos(yaw)))];
        const ea = ext(a.yaw, ka), eb = ext(b.yaw, kb);
        const ox = ea[0] + eb[0] - Math.abs(a.x - b.x), oz = ea[1] + eb[1] - Math.abs(a.z - b.z), oy = Math.abs(a.y - b.y) < 0.8;
        if (ox > 0.04 && oz > 0.04 && oy) found.add(`${ppl[i].key}/${ppl[j].key}@${t.toFixed(1)}(dx ${(a.x - b.x).toFixed(2)})`);
      }
  }
  if (found.size) { clash++; console.log(`OVERLAP ${s.id}: ${[...found].join(" ")}`); }
}
console.log(`OVERLAP: ${clash} shots`);
