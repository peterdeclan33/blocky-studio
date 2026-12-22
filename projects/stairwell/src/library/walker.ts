// A walker for story blocking: keys [t, x, z, yaw?] give where a character is when; between keys with different
// positions they walk (legs from the distance travelled, so feet never skate), between equal keys they stand. The body
// turns toward each new direction over 0.3 s; a 4th value pins the yaw while standing. Pure function of t.
import type { Pose } from "../blocky/motion";
import { L, legDrop } from "../blocky/motion";
import { SINK } from "../library/characters";

export type Key = [number, number, number, number?];
const STRIDE = 0.78; // m per full gait cycle (two steps) at scale 1
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const angLerp = (a: number, b: number, u: number) => {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return a + d * u;
};
const segYaw = (k0: Key, k1: Key) => Math.atan2(k1[1] - k0[1], k1[2] - k0[2]);

/** position, yaw, distance walked and how much the legs are walking (0..1) at t */
export const track = (keys: Key[], t: number) => {
  // cumulative distance at every key
  const cum: number[] = [0];
  for (let i = 1; i < keys.length; i++) cum.push(cum[i - 1] + Math.hypot(keys[i][1] - keys[i - 1][1], keys[i][2] - keys[i - 1][2]));
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const k0 = keys[i];
  const k1 = keys[Math.min(i + 1, keys.length - 1)];
  const u = k1[0] > k0[0] ? clamp((t - k0[0]) / (k1[0] - k0[0])) : 1;
  const moving = (a: Key, b: Key) => Math.hypot(b[1] - a[1], b[2] - a[2]) > 1e-3;
  const x = k0[1] + (k1[1] - k0[1]) * u;
  const z = k0[2] + (k1[2] - k0[2]) * u;
  const dist = cum[i] + (cum[Math.min(i + 1, keys.length - 1)] - cum[i]) * u;
  // yaw: each segment's heading (its direction, or a pinned yaw while standing); turn over 0.3 s at its start
  let prev = keys[0][3] ?? (keys.length > 1 && moving(keys[0], keys[1]) ? segYaw(keys[0], keys[1]) : 0);
  let from = prev, at = -1e9;
  for (let j = 0; j < keys.length - 1 && keys[j][0] <= t; j++) {
    const a = keys[j], b = keys[j + 1];
    const y = moving(a, b) ? segYaw(a, b) : b[3] ?? a[3] ?? prev;
    if (Math.abs(angLerp(prev, y, 1) - prev) > 1e-4) {
      const tw0 = clamp((a[0] - at) / 0.3);
      from = angLerp(from, prev, tw0 * tw0 * (3 - 2 * tw0));
      prev = y;
      at = a[0];
    }
  }
  const tw = clamp((t - at) / 0.3);
  const yawNow = angLerp(from, prev, tw * tw * (3 - 2 * tw));
  // legs: walking amount ramps 0.2 s in and out around moving segments
  let walkAmt = 0;
  for (let j = 0; j < keys.length - 1; j++) {
    const a = keys[j], b = keys[j + 1];
    if (!moving(a, b)) continue;
    const w = clamp(Math.min((t - a[0] + 0.12) / 0.2, (b[0] + 0.12 - t) / 0.2));
    walkAmt = Math.max(walkAmt, w);
  }
  return { x, z, yaw: yawNow, dist, walkAmt };
};

/** the walking pose at t (scale s, standing height h = ground height under the feet) */
export const walker = (keys: Key[], t: number, s = 1, h = 0, o: Partial<Pose> = {}): Pose => {
  const k = track(keys, t);
  const ph = (2 * Math.PI * k.dist) / (STRIDE * s);
  const psi = 0.42 * k.walkAmt * Math.sin(ph);
  return {
    x: k.x, y: h + (legDrop(Math.abs(psi)) - SINK) * s, z: k.z, yaw: k.yaw, pitch: 0.03 * k.walkAmt,
    legL: psi + 0.03 * k.walkAmt, legR: -psi + 0.03 * k.walkAmt, armL: 0.06 - 0.55 * psi, armR: 0.06 + 0.55 * psi, outL: 0.05, outR: 0.05,
    headPitch: 0.02 * Math.cos(2 * ph) * k.walkAmt, headYaw: 0,
    bob: -0.015 * k.walkAmt * (0.5 + 0.5 * Math.cos(2 * ph)), sway: 0.03 * k.walkAmt * Math.cos(ph),
    ...o,
  };
};
/** footstep times between t0 and t1 (every half gait cycle), for the sound cues */
export const footsteps = (keys: Key[], t0: number, t1: number, s = 1) => {
  const out: number[] = [];
  let last = Math.floor(track(keys, t0).dist / ((STRIDE * s) / 2));
  for (let t = t0; t <= t1; t += 1 / 60) {
    const n = Math.floor(track(keys, t).dist / ((STRIDE * s) / 2));
    if (n !== last) out.push(t);
    last = n;
  }
  return out;
};
export { L };
