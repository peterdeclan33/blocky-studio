// Types and helpers for staging a shot: actors at a spot on any floor, props, a lens.
import React from "react";
import type { Held, Look } from "../blocky/Blocky";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { alivePose } from "../library/acting";
import { base, facePoint, sit } from "../library/characters";
import { Fit } from "../library/fit";
import { ChestWhistle } from "./parts";
import { BENJI, ROXY, THEO } from "./cast";
import type { IconOn } from "./icons";
import type { MoodName } from "./moods";

export type Item = { key: string; look: Look; pose: Pose; emo: Emotion; s: number; held?: Held; seed: number; chest?: React.ReactNode; closed?: boolean };
type More = Partial<Pick<Item, "held" | "chest" | "closed" | "s">>;
let n = 0;
export const st = (key: string, look: Look, p: V3, yaw: number, o: Partial<Pose> = {}, emo: Emotion = "happy", m: More = {}): Item => {
  const s = m.s ?? 1, b = base(p[0], p[2], yaw, s, o);
  return { key, look, pose: alivePose({ ...b, y: b.y + p[1] }, 1.3, ++n % 17, 0.6), emo, s, seed: 1, ...m };
};
export const theo = (p: V3, yaw: number, o: Partial<Pose> = {}, emo: Emotion = "happy", m: More = {}) => st("theo", THEO, p, yaw, o, emo, { chest: <ChestWhistle />, ...m });
export const benji = (p: V3, yaw: number, o: Partial<Pose> = {}, emo: Emotion = "happy", m: More = {}) => st("benji", BENJI, p, yaw, o, emo, m);
export const roxy = (p: V3, yaw: number, o: Partial<Pose> = {}, emo: Emotion = "sad", m: More = {}) => st("roxy", ROXY, p, yaw, o, emo, m);
/** sitting on the floor (or a step) at p */
export const seat = (a: Item, p: V3, yaw: number, o: Partial<Pose> = {}): Item => {
  const q = sit(p[0], p[2], yaw, o);
  return { ...a, pose: { ...q, y: q.y + p[1] } };
};
/** mid-stride: legs apart by a (rad), arms countering */
export const stride = (a = 0.45, o: Partial<Pose> = {}): Partial<Pose> => ({ legL: a, legR: -a, armL: -a, armR: a, ...o });

const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
const headPts = (a: Item) => { const f = facePoint(a.pose, a.s), r = 0.17 * a.s; return box([f[0] - r, f[1] - r * 1.1, f[2] - r], [f[0] + r, f[1] + r * 1.2, f[2] + r]); };
const upperPts = (a: Item) => { const p = a.pose, s = a.s; return box([p.x - 0.32 * s, p.y + 0.1 * s, p.z - 0.25 * s], [p.x + 0.32 * s, p.y + 0.86 * s, p.z + 0.25 * s]); };
const bodyPts = (a: Item) => { const p = a.pose, s = a.s; return box([p.x - 0.32 * s, p.y - 0.54 * s, p.z - 0.3 * s], [p.x + 0.32 * s, p.y + 0.86 * s, p.z + 0.3 * s]); };
export type LensF = (items: Item[]) => Cam;
const fit = (get: (a: Item) => V3[]) => (keys: string[], az: number, el = 2, fov = 42, pad = 0.75, face = 0.42): LensF => (items) => {
  const pts = keys.flatMap((k) => get(items.find((a) => a.key === k)!));
  return Fit(az, el, fov, () => pts, { pad, face, push: 0 })(0, 0, Math.random(), 1);
};
/** az: degrees round the subject; 0 = lens on the +z side */
export const face = fit(headPts), upper = fit(upperPts), body = fit(bodyPts);
export const at = (pos: V3, look: V3, fov: number, roll = 0): LensF => () => ({ ...aim(pos, look, fov, 0.46), roll });

export type Shot = {
  /** the words spoken over the shot; cap = the caption word shown on the board */
  say: string; cap: string;
  /** what we see, in plain words, and how the camera moves */
  note: string; move: string;
  mood: MoodName; world: React.ReactNode; actors?: Item[]; props?: React.ReactNode; lens: LensF; icons?: IconOn[]; dof?: number; /** caption height, when 0.68 would cover something */ capY?: number; over?: React.ReactNode;
};
