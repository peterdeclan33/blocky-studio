// The blocking of "Never Sit in Seat 13": where every character is and what they do, as pure functions of the film
// time t (seconds of the voice-over). Shots only choose cameras; continuity lives here.
//   bus    BusInside coordinates (forward +z, driver left at x +0.85, door right at x -1.55, seat 13 = left row 6)
//   street the library street (road along x at z 0; far houses at z -7; Leo's house door at x 8.4)
//   cafe   the cafeteria (tables along x at z 0 and 2.6; lunch line at z -3.9)
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { bigMove, emotionAt, autoBlink, react, alivePose, hop } from "../library/acting";
import type { React_ } from "../library/acting";
import { SHOTS, WORDS } from "../plan.gen";
import { walker } from "./walker";
import type { Key } from "./walker";
import { BUS, busDist, setBusStops, CAFE, LEO_HOUSE } from "./bus";
import { U } from "../blocky/motion";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ss = (a: number, b: number, t: number) => {
  const u = clamp((t - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const SH = Object.fromEntries(SHOTS.map((s) => [s.id, s]));
export const T = (id: string) => SH[id].t;
export const E = (id: string) => SH[id].end;
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9'-]/g, "");
/** onset of the first spoken `word` at or after time `after` */
export const wt = (word: string, after = 0) => {
  const w = WORDS.find((x) => x[1] >= after - 0.02 && norm(x[0]) === word.toLowerCase());
  if (!w) throw new Error(`word ${word} after ${after} not found`);
  return w[1];
};

export type SetName = "bus" | "street" | "cafe";
export const SET_OF: Record<string, SetName> = { bus: "bus", hush: "bus", memory: "bus", dawn: "bus", warm: "bus", golden_bus: "bus", street: "street", golden: "street", snow: "street", memory_cold: "street", cafe: "cafe" };
export const BUS_LOOK: Record<string, string> = { bus: "morning", hush: "hush", memory: "memory", dawn: "dawn", warm: "warm", golden_bus: "golden" };
export type Item = { key: string; look: string; pose: Pose; emo: Emotion; blink: boolean; s: number; held?: string; seed: number };

// ------------------------------------------------------------------ when the bus stands still
export const STOP_BOARD: [number, number] = [11.25, 15.4]; // the hero's stop, first day
export const STOP_HAL: [number, number] = [wt("stopped", T("S036")) + 0.15, T("S042") + 0.6]; // "Mr. Hal stopped the bus"
export const STOP_LEO: [number, number] = [T("S054") + 0.35, T("S066") + 0.6]; // outside Leo's house
const STOP_DAWN: [number, number] = [T("S031") - 1, T("S033")]; // parked at the depot
setBusStops([STOP_BOARD, STOP_DAWN, STOP_HAL, STOP_LEO]);
export const stoppedAt = (t: number) => [STOP_BOARD, STOP_HAL, STOP_LEO, STOP_DAWN].some(([a, b]) => t > a && t < b);
/** the bus door (0 shut .. 1 open) */
export const doorAt = (t: number) => {
  const o1 = ss(STOP_BOARD[0] + 0.2, STOP_BOARD[0] + 0.7, t) * (1 - ss(T("S012") + 0.2, T("S012") + 0.7, t));
  const opened = wt("opened");
  const o2 = ss(opened - 0.25, opened + 0.35, t) * (1 - ss(T("S061") + 0.6, T("S061") + 1.2, t));
  return Math.max(o1, o2);
};

// ------------------------------------------------------------------ poses
const yawTo = (x: number, z: number, tx: number, tz: number) => Math.atan2(tx - x, tz - z);
export const stand = (x: number, z: number, yaw: number, s = 1, h = 0, o: Partial<Pose> = {}): Pose => ({ ...walker([[0, x, z, yaw], [999, x, z, yaw]], 0, s, h), ...o });
/** seated on a bench whose top is at seatTop, facing yaw (legs forward and a little down) */
export const seated = (x: number, z: number, yaw: number, s = 1, seatTop = BUS.seatTop, o: Partial<Pose> = {}): Pose => ({
  x, y: seatTop + (U / 2) * s, z, yaw, pitch: 0.02, legL: 1.3, legR: 1.25, armL: 0.35, armR: 0.35, outL: 0.06, outR: 0.06, headPitch: 0.03, headYaw: 0, bob: 0, sway: 0, ...o,
});
/** head yaw (relative) to look at a point, clamped to what a neck can do */
const lookAt = (p: Pose, tx: number, tz: number, lim = 1.25) => {
  let d = yawTo(p.x, p.z, tx, tz) - p.yaw;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return clamp(d, -lim, lim);
};
const at = (look: string, key: string, pose: Pose, emo: Emotion, t: number, seed: number, s = 1, w = 1, held?: string, reacts: React_[] = []): Item => ({
  key, look, pose: alivePose(react(pose, t, reacts), t, seed, w), emo: emotionAt(t, emo, reacts), blink: autoBlink(t, seed, reacts), s, held, seed,
});
const S13 = BUS.seat13;
const rowZ = (r: number) => BUS.rowZ(r) - 0.08; // hip spot on a bench of row r
const seatX = (left: boolean) => (left ? 1 : -1) * BUS.seatX;

// ================================================================== THE HERO (the new kid)
const RH: React_[] = [
  { t: 0, emotion: "shock", amt: 0.5 },
  { t: T("S009"), emotion: "happy", amt: 0.5 },
  { t: T("S010") + 0.1, emotion: "curious" },
  { t: T("S012"), emotion: "happy" },
  { t: wt("silent"), emotion: "shock" },
  { t: wt("crying"), emotion: "sad" },
  { t: T("S020"), emotion: "shock", amt: 0.6 },
  { t: T("S023"), emotion: "sad", amt: 0.5 },
  { t: T("S025"), emotion: "curious" },
  { t: wt("terrible"), emotion: "sad" },
  { t: T("S034"), emotion: "sad", amt: 0.6 },
  { t: wt("stopped", T("S036")), emotion: "shock" },
  { t: T("S040") + 0.4, emotion: "curious", amt: 0.6 },
  { t: wt("sit", T("S041")), emotion: "happy" },
  { t: T("S044"), emotion: "joy", amt: 0.7 },
  { t: T("S047"), emotion: "joy" },
  { t: T("S048") + 0.3, emotion: "shock" },
  { t: wt("me", T("S050")), emotion: "joy" },
  { t: T("S053"), emotion: "joy" },
  { t: T("S055"), emotion: "curious" },
  { t: T("S059"), emotion: "shock", amt: 0.7 },
  { t: T("S062") + 0.3, emotion: "curious", amt: 0.6 },
  { t: wt("warm"), emotion: "joy" },
  { t: wt("two"), emotion: "happy" },
];
export const HERO_REACTS = RH;
/** where the hero is (set, pose, look) at t, or null when he is not in the story at that moment */
type HeroState = { set: SetName; pose: Pose; look: string; held?: string; alive?: number };
const HOOK_SPOT: V3 = [0.05, 0, S13[2] + 0.35];
const heroRaw = (t: number): HeroState | null => {
  // hook: frozen in the aisle beside the one empty seat, backpack on, every kid staring
  if (t < T("S003")) {
    const p = stand(HOOK_SPOT[0], HOOK_SPOT[2], 0, 1, 0, { armL: 0.25, armR: 0.25, outL: 0.12, outR: 0.12, headYaw: t > T("S002") ? 0.55 * ss(T("S002"), T("S002") + 0.5, t) : 0 });
    return { set: "bus", pose: p, look: "HERO", alive: 0.5 };
  }
  if (t < T("S009")) return null;
  // first day: at the stop as the bus pulls up; climbs on, walks up the aisle, plops into seat 13
  if (t < T("S011")) {
    const wave = t > T("S010") + 0.2 ? bigMove(t, T("S010") + 0.2, 0.5, 0, 1) : 0;
    const p = stand(-1.3, 3.15, Math.PI + 0.25, 1, 0.12, { armR: 2.4 * wave + 0.06, outR: 0.3 * wave, headYaw: 0.25 });
    return { set: "street", pose: { ...p, armR: p.armR + 0.25 * wave * Math.sin((t - T("S010")) * 12) }, look: "HERO" };
  }
  if (t < T("S023")) {
    const sat = wt("sat", T("S012"));
    if (t < sat) {
      const keys: Key[] = t < T("S012") ? [[T("S011"), -1.4, 4.55], [T("S011") + 0.5, -0.6, 4.1], [T("S011") + 1.0, -0.15, 3.3], [T("S012"), 0.05, 2.6]] : [[T("S012") - 0.1, 0.05, -1.3], [sat - 0.15, 0.05, S13[2] + 0.05, Math.PI / 2], [sat, 0.05, S13[2] + 0.05, Math.PI / 2]];
      const h = t < T("S011") + 0.35 ? 0.25 * (1 - ss(T("S011"), T("S011") + 0.35, t)) : 0;
      return { set: "bus", pose: walker(keys, t, 1, h), look: "HERO" };
    }
    // the plop: drops into the seat with a little bounce
    const u = ss(sat, sat + 0.22, t);
    const bounce = t > sat + 0.22 ? 0.025 * Math.exp(-(t - sat - 0.22) * 9) * Math.sin((t - sat - 0.22) * 30) : 0;
    const sit = seated(lerp(0.05, S13[0], u), rowZ(6), lerp(Math.PI / 2, 0, u), 1, BUS.seatTop, { bob: bounce });
    let p: Pose = sit;
    // hush: looks up at the mirror (slowly), then shrinks into the seat
    const up = ss(T("S016") + 0.1, T("S016") + 0.9, t) * (1 - ss(T("S020"), T("S020") + 0.4, t));
    p = { ...p, headPitch: p.headPitch - 0.32 * up, headYaw: -0.12 * up };
    const shrink = ss(T("S020") - 0.1, T("S020") + 0.35, t);
    p = { ...p, bob: (p.bob ?? 0) - 0.06 * shrink, armL: p.armL + 0.4 * shrink, armR: p.armR + 0.4 * shrink, outL: -0.05 * shrink, outR: -0.05 * shrink, headPitch: p.headPitch + 0.18 * shrink };
    return { set: "bus", pose: p, look: "HERO" };
  }
  // lunch: alone at the end of the table; Mia sits by him
  if (t < T("S026")) {
    const p = seated(-3.05, CAFE.tables[0][1] + CAFE.benchOff, Math.PI, 1, 0.47, { armL: 0.95, armR: 0.95, outL: -0.05, outR: -0.05, headPitch: 0.15, headYaw: t > T("S024") + 0.3 ? -0.5 * ss(T("S024") + 0.3, T("S024") + 0.7, t) : 0 });
    return { set: "cafe", pose: p, look: "HERO_SIT", held: "tray" };
  }
  if (t < T("S033")) return null;
  if (t < T("S034")) {
    const push = bigMove(t, T("S033") + 0.25, 0.6, 0, 1);
    const p = seated(-3.05, CAFE.tables[0][1] + CAFE.benchOff, Math.PI, 1, 0.47, { armL: 0.95 + 0.35 * push, armR: 0.95 + 0.35 * push, outL: -0.05, outR: -0.05, headPitch: 0.3, pitch: -0.08 * push });
    return { set: "cafe", pose: p, look: "HERO_SIT" };
  }
  // the next day: squeezed into a seat at the very back
  const back = [-BUS.seatX, rowZ(9)];
  const walkUp = T("S042") + 0.15, sitAgain = T("S043") - 0.25;
  if (t < walkUp) {
    let p = seated(back[0], back[1], 0, 1);
    const lurch = bigMove(t, wt("stopped", T("S036")) + 0.1, 0.45, 0, 1) * (1 - ss(wt("stopped", T("S036")) + 0.6, wt("stopped", T("S036")) + 1.1, t));
    p = { ...p, pitch: p.pitch + 0.35 * lurch, armL: p.armL + 0.6 * lurch, armR: p.armR + 0.6 * lurch, headPitch: p.headPitch + (t > T("S034") && t < T("S036") ? 0.2 : 0) };
    return { set: "bus", pose: p, look: "HERO" };
  }
  if (t < sitAgain) {
    const keys: Key[] = [[walkUp, -0.2, rowZ(9) + 0.3], [walkUp + 0.25, 0.0, rowZ(9) + 0.6], [sitAgain - 0.15, 0.05, S13[2] + 0.05, Math.PI / 2], [sitAgain, 0.05, S13[2] + 0.05, Math.PI / 2]];
    return { set: "bus", pose: walker(keys, t, 1, 0), look: "HERO" };
  }
  if (t < T("S046")) {
    const u = ss(sitAgain, sitAgain + 0.22, t);
    let p = seated(lerp(0.05, S13[0], u), rowZ(6), lerp(Math.PI / 2, 0, u), 1);
    // telling Mr. Hal the news: leans forward, hands going
    const talk = ss(T("S044") - 0.2, T("S044") + 0.3, t);
    p = { ...p, pitch: p.pitch + 0.22 * talk, armR: p.armR + talk * (0.7 + 0.35 * Math.sin(t * 7)), armL: p.armL + talk * (0.5 + 0.25 * Math.sin(t * 5 + 1)), headPitch: p.headPitch - 0.15 * talk };
    return { set: "bus", pose: p, look: "HERO" };
  }
  if (t < T("S047")) return null; // (the snow day: the other kids)
  if (t < T("S048")) {
    // science fair: proudly behind the volcano, then the foam
    const p = stand(-4.6, 3.35, Math.PI, 1, 0, { armL: 0.8, armR: 0.8, outL: 0.15, outR: 0.15 });
    const fl = bigMove(t, T("S047") + 0.35, 0.4, 0, 1);
    return { set: "cafe", pose: { ...p, armL: p.armL + 1.4 * fl, armR: p.armR + 1.4 * fl, outL: 0.5 * fl, outR: 0.5 * fl }, look: "HERO_SIT" };
  }
  if (t < T("S051")) {
    // the lunch line: walks with the tray, slips, flies, lands on his back; thumbs up
    const slip = T("S048") + 0.45;
    if (t < slip) {
      const keys: Key[] = [[T("S048") - 0.6, -2.6, -3.75], [slip, -1.4, -3.75]];
      return { set: "cafe", pose: walker(keys, t, 1, 0, { armL: 1.2, armR: 1.2, outL: -0.1, outR: -0.1 }), look: "HERO_SIT", held: "trayHold" };
    }
    const u = ss(slip, slip + 0.55, t);
    const [hy] = hop(t, slip, 0.5, 0.45);
    const x = lerp(-1.4, -0.9, u), y = lerp(0.54, 0.17, u) + hy;
    const legs = lerp(0, 1.4, u);
    let p: Pose = { ...stand(x, -3.6, Math.PI / 2, 1), y, pitch: lerp(0, -1.5, u), legL: legs + 0.3 * Math.sin(t * 20) * (1 - u), legR: legs - 0.2, armL: 2.6 * u, armR: 2.2 * u, outL: 0.6 * u, outR: 0.6 * u, headPitch: 0.3 * u };
    if (t > T("S050")) {
      const thumb = bigMove(t, wt("me", T("S050")) - 0.25, 0.45, 0, 1);
      p = { ...p, armR: lerp(p.armR, 3.0, thumb), outR: lerp(p.outR, 0.1, thumb), headPitch: 0.45, headYaw: 0.35 };
    }
    return { set: "cafe", pose: p, look: "HERO_SIT", held: t > T("S050") ? "spaghettiHead" : undefined, alive: 0.4 };
  }
  // golden days: in seat 13; scoots over for Leo
  const scoot = ss(wt("scooted") - 0.05, wt("scooted") + 0.35, t);
  let p = seated(S13[0] + 0.37 * scoot, rowZ(6), 0, 1);
  const cheer = ss(T("S053"), T("S053") + 0.3, t) * (1 - ss(T("S054"), T("S054") + 0.4, t));
  p = { ...p, armL: p.armL + 2.3 * cheer + 0.2 * cheer * Math.sin(t * 9), armR: p.armR + 2.5 * cheer + 0.2 * cheer * Math.sin(t * 8 + 1), outL: 0.4 * cheer, outR: 0.4 * cheer };
  if (t > T("S055") && t < T("S061")) p = { ...p, headYaw: -0.9 * ss(T("S055"), T("S055") + 0.4, t) * (1 - ss(T("S059"), T("S059") + 0.5, t)) };
  if (t > T("S061")) {
    const lp = leoBusAt(t);
    if (lp) p = { ...p, headYaw: lookAt(p, lp.x, lp.z, 1.3), headPitch: -0.12 };
  }
  if (t > T("S064")) {
    const laugh = 0.03 * Math.abs(Math.sin((t - T("S064")) * 10)) * (1 - ss(T("S065"), T("S065") + 0.3, t));
    p = { ...p, bob: -laugh, armR: p.armR + 0.9 * ss(T("S064"), T("S064") + 0.3, t) * (1 - ss(T("S065"), T("S065") + 0.3, t)) };
  }
  return { set: "bus", pose: p, look: "HERO" };
};
export const heroAt = (t: number) => {
  const s = heroRaw(t);
  if (!s) return null;
  const pose = alivePose(react(s.pose, t, RH), t, 3, s.alive ?? 1);
  return { set: s.set, pose, look: s.look, held: s.held, emo: emotionAt(t, "happy", RH), blink: autoBlink(t, 3, RH) };
};

// ================================================================== MR. HAL
const HAL_S = 1.25;
const RHAL: React_[] = [
  { t: 0, emotion: "happy", amt: 0.3 },
  { t: wt("hal", T("S018")) - 0.1, emotion: "sad" },
  { t: T("S026"), emotion: "joy" },
  { t: T("S027"), emotion: "sad", amt: 0.7 },
  { t: T("S031"), emotion: "sad", amt: 0.6 },
  { t: T("S034"), emotion: "sad", amt: 0.5 },
  { t: T("S040"), emotion: "love", amt: 0.6 },
  { t: wt("sit", T("S041")), emotion: "happy" },
  { t: T("S044"), emotion: "happy", amt: 0.7 },
  { t: wt("laughing"), emotion: "joy" },
  { t: T("S052"), emotion: "happy" },
  { t: T("S060"), emotion: "shock" },
  { t: T("S060") + 0.8, emotion: "sad" },
  { t: T("S062"), emotion: "love" },
  { t: wt("turns"), emotion: "joy" },
];
const halDrive = (o: Partial<Pose> = {}) => seated(BUS.driver[0], BUS.driver[2] - 0.04, 0, HAL_S, 0.56, { armL: 1.15, armR: 1.15, outL: -0.12, outR: -0.12, legL: 1.1, legR: 1.0, ...o });
export const halAt = (t: number, scene: string): Item | null => {
  const set = SET_OF[scene];
  if (set === "bus" && scene !== "dawn") {
    let p = halDrive();
    // the wheel turns a little as he drives
    const steer = stoppedAt(t) ? 0 : 0.08 * Math.sin(t * 0.8);
    p = { ...p, armL: p.armL + steer, armR: p.armR - steer };
    // crying: a tear, the jaw tight, eyes on the road
    // stopped the bus: swivels round, finds the hero, nods toward seat 13
    const turn = ss(T("S038") + 0.05, T("S038") + 0.75, t) * (1 - ss(T("S042") + 0.4, T("S042") + 1.0, t));
    if (turn > 0) p = { ...p, yaw: lerp(0, Math.PI * 0.72, turn), armL: lerp(p.armL, 0.3, turn), armR: lerp(p.armR, 0.9, turn), outR: lerp(p.outR, 0.1, turn), headYaw: 0.35 * turn };
    const nod = t > wt("sit", T("S041")) ? 0.22 * Math.sin(clamp((t - wt("sit", T("S041"))) / 0.5) * Math.PI) : 0;
    p = { ...p, headPitch: p.headPitch + nod };
    // laughing: the belly shakes
    if (t > wt("laughing") && t < T("S052")) p = { ...p, bob: -0.03 * Math.abs(Math.sin((t - wt("laughing")) * 11)), pitch: p.pitch - 0.08 };
    // Leo climbs on: hand over his mouth
    const mouth = ss(T("S060") - 0.1, T("S060") + 0.35, t) * (1 - ss(T("S062"), T("S062") + 0.5, t));
    if (mouth > 0) p = { ...p, armR: lerp(p.armR, 2.75, mouth), outR: lerp(p.outR, -0.42, mouth), yaw: lerp(p.yaw, -0.9, mouth), headYaw: lerp(p.headYaw, -0.5, mouth) };
    if (t > T("S065")) p = { ...p, headPitch: p.headPitch - 0.05 };
    return at("HAL", "hal", p, "happy", t, 11, HAL_S, 0.6, undefined, RHAL);
  }
  if (scene === "dawn") {
    // early, alone: wipes seat 13 with a cloth, sets Leo's beanie on it, pats it
    const x = BUS.seatX - BUS.benchW / 2 - 0.2, z = S13[2] + 0.1;
    const wipe = t < T("S032") ? 0.35 * Math.sin(t * 6) : 0;
    const place = bigMove(t, T("S032") + 0.2, 0.6, 0, 1);
    const p = stand(x, z, Math.PI / 2, HAL_S, 0, { pitch: 0.35, armL: 0.5, armR: 1.05 + 0.25 * place, outR: 0.12 + wipe * (1 - place), headPitch: 0.3, headYaw: 0.1 });
    return at("HAL", "hal", p, "sad", t, 11, HAL_S, 0.6, t < T("S032") ? "cloth" : undefined, RHAL);
  }
  if (scene === "memory_cold") {
    if (t < T("S029")) return at("HAL", "hal", stand(LEO_HOUSE.door[0] + 1.25, -5.15, -0.35, HAL_S, 0, { armR: 0.9, outR: -0.55, headYaw: 0.5, headPitch: 0.15 }), "sad", t, 11, HAL_S, 0.6, undefined, RHAL);
    if (t < T("S030")) {
      const lift = bigMove(t, T("S029") + 0.05, 0.55, 0, 1);
      return at("HAL", "hal", stand(CAR_X - 2.05, -1.3, Math.PI / 2, HAL_S, 0, { armL: 0.5 + 0.9 * lift, armR: 0.5 + 0.9 * lift, pitch: 0.25 - 0.15 * lift }), "sad", t, 11, HAL_S, 0.6, lift < 0.6 ? "suitcaseLow" : undefined, RHAL);
    }
    // alone on the curb as the car goes
    return at("HAL", "hal", stand(CAR_X - 1.2, -2.85, Math.PI / 2 + 0.25, HAL_S, 0.12, { armL: 0.05, armR: 0.35 + 0.6 * Math.max(0, Math.sin((t - T("S030")) * 5)) * (t < T("S030b") ? 1 : 0), outR: 0.15, headPitch: 0.1 }), "sad", t, 11, HAL_S, 0.6, undefined, RHAL);
  }
  return null;
};
export const CAR_X = 6.0; // the family car, parked in front of Leo's house (far lane)
export const carAt = (t: number) => (t < T("S030") ? CAR_X : CAR_X + 0.5 * 6 * Math.max(0, t - T("S030")) ** 2 * (t < T("S030") + 1.5 ? 1 : 1));

// ================================================================== LEO
const RLEO: React_[] = [
  { t: 0, emotion: "happy" },
  { t: T("S027"), emotion: "sad", amt: 0.6 },
  { t: T("S028") + 0.2, emotion: "happy", amt: 0.6 },
  { t: T("S059"), emotion: "happy" },
  { t: T("S061") + 0.3, emotion: "joy" },
  { t: T("S062") + 0.2, emotion: "curious", amt: 0.6 },
  { t: wt("so", T("S063")), emotion: "joy" },
  { t: wt("two"), emotion: "happy" },
];
/** Leo on the bus at the end: up the steps, down the aisle, stops at seat 13, sits */
const leoKeys = (): Key[] => {
  const a = T("S059"), b = T("S061"), c = T("S062") - 0.15;
  return [[a - 0.4, -1.4, 4.7], [a + 0.6, -0.8, 4.0], [b, -0.05, 3.2], [c, 0.02, S13[2] + 0.55, Math.PI / 2 - 0.4], [999, 0.02, S13[2] + 0.55, Math.PI / 2 - 0.4]];
};
export const leoBusAt = (t: number) => (t > T("S059") - 0.4 && t < wt("scooted") + 0.4 ? walker(leoKeys(), t, 0.92, t < T("S059") + 0.3 ? 0.22 * (1 - ss(T("S059") - 0.4, T("S059") + 0.3, t)) : 0) : null);
export const leoAt = (t: number, scene: string): Item | null => {
  const S = 0.92;
  if (scene === "memory") {
    // in seat 13, waving up at the mirror
    const p = seated(S13[0], rowZ(6), 0, S, BUS.seatTop, { armR: 2.4 + 0.3 * Math.sin(t * 11), outR: 0.3, headPitch: -0.15 });
    return at("LEO", "leo", p, "joy", t, 21, S, 0.8, undefined, RLEO);
  }
  if (scene === "memory_cold") {
    if (t < T("S030")) {
      const d = LEO_HOUSE.door;
      return at("LEO_PALE", "leo", stand(d[0], -5.25, 0.1, S, 0, { armL: 0.15, headPitch: 0.12, headYaw: t > T("S028") ? 0.3 : 0 }), "sad", t, 21, S, 0.6, t < T("S029") ? "suitcase" : undefined, RLEO);
    }
    return null; // (in the car)
  }
  if (scene === "golden" && t > T("S058") && t < T("S059")) {
    // climbing the steps of the bus (street side)
    const busX = busXAt(t);
    const keys: Key[] = [[T("S058") - 0.3, busX + 4.1, 3.2, Math.PI], [T("S059"), busX + 4.1, 2.35, Math.PI]];
    const p = walker(keys, t, S, 0.12 + 0.3 * ss(T("S058") + 0.3, T("S059"), t));
    return at("LEO", "leo", p, "happy", t, 21, S, 0.7, undefined, RLEO);
  }
  if (scene === "golden_bus") {
    const w = leoBusAt(t);
    if (w) {
      let p = w;
      if (t > T("S061b") && t < T("S062")) p = { ...p, armR: 2.6 * Math.sin(clamp((t - T("S061b")) / 0.5) * Math.PI) + 0.2, armL: 2.2 * Math.sin(clamp((t - T("S061b") - 0.35) / 0.5) * Math.PI) + 0.2 };
      if (t > T("S062")) {
        const hp = heroAt(t)?.pose;
        if (hp) p = { ...p, headYaw: lookAt(p, hp.x, hp.z, 1.0), headPitch: 0.15 };
      }
      return at("LEO", "leo", p, "happy", t, 21, S, 0.6, undefined, RLEO);
    }
    if (t > wt("scooted") + 0.4) {
      const p = seated(S13[0] - 0.71, rowZ(6), 0, S, BUS.seatTop, { headYaw: 0.4, armR: 0.6 });
      return at("LEO", "leo", p, "joy", t, 21, S, 0.8, undefined, RLEO);
    }
  }
  return null;
};
/** the bus on the street (x of its centre; it drives along +x in the near lane) */
export const busXAt = (t: number) => {
  if (t < T("S011")) return -5.6 + busDist(t) - busDist(STOP_BOARD[0]);
  if (t < T("S023")) return -14 + busDist(t) - busDist(T("S022"));
  if (t < T("S046")) return 0 + busDist(t) - busDist(STOP_HAL[0]);
  if (t < T("S047")) return -4.5;
  if (t < T("S054")) return -16 + busDist(t) - busDist(T("S052"));
  if (t < T("S066")) return 4.3 + busDist(t) - busDist(STOP_LEO[0]);
  return 4.3 + busDist(t) - busDist(STOP_LEO[1]);
};

// ================================================================== MIA
const RMIA: React_[] = [{ t: 0, emotion: "curious" }, { t: T("S025"), emotion: "sad", amt: 0.6 }, { t: T("S047") + 0.35, emotion: "shock" }, { t: T("S050"), emotion: "joy" }];
export const miaAt = (t: number, scene: string): Item | null => {
  if (scene !== "cafe") return null;
  if (t < T("S026")) {
    const sit = T("S024") + 0.55;
    const z = CAFE.tables[0][1] + CAFE.benchOff;
    if (t < sit) {
      const keys: Key[] = [[T("S024") - 0.6, -0.3, 1.3], [sit - 0.1, -1.95, z + 0.35, Math.PI], [sit, -1.95, z + 0.35, Math.PI]];
      return at("MIA", "mia", walker(keys, t, 0.95, 0, { armL: 1.2, armR: 1.2, outL: -0.1, outR: -0.1 }), "curious", t, 31, 0.95, 0.7, "trayHold", RMIA);
    }
    let p = seated(-1.95, z, Math.PI, 0.95, 0.47, { armL: 0.9, armR: 0.9, outL: -0.05, outR: -0.05, headYaw: 0.55, pitch: 0.12, headPitch: 0.08 });
    // she points out the window at the bus ("Leo's seat")
    if (t > T("S025b")) {
      const pt = bigMove(t, T("S025b") + 0.05, 0.45, 0, 1);
      p = { ...p, armR: lerp(p.armR, 1.6, pt), outR: lerp(p.outR, -0.7, pt), headYaw: lerp(p.headYaw, -0.6, pt) };
    }
    return at("MIA", "mia", p, "curious", t, 31, 0.95, 0.7, t < sit + 0.3 ? "tray" : undefined, RMIA);
  }
  if (t > T("S047") && t < T("S048")) {
    const duck = bigMove(t, T("S047") + 0.35, 0.4, 0, 1);
    return at("MIA", "mia", stand(-3.45, 3.35, Math.PI - 0.5, 0.95, 0, { pitch: 0.3 * duck, armL: 2.4 * duck, armR: 2.4 * duck, outL: 0.2, outR: 0.2, bob: -0.08 * duck }), "curious", t, 31, 0.95, 0.6, undefined, RMIA);
  }
  if (t > T("S049") && t < T("S051")) {
    const laugh = 0.03 * Math.abs(Math.sin(t * 10));
    return at("MIA", "mia", stand(-0.1, -2.6, -Math.PI / 2 - 0.4, 0.95, 0, { armL: 0.9, armR: 0.9, outL: -0.2, outR: -0.2, bob: -laugh, pitch: 0.1 }), "joy", t, 31, 0.95, 0.6, undefined, RMIA);
  }
  return null;
};

// ================================================================== THE BUS KIDS
// [row, left, look, seed]: every seat but 13 (and the back-right seat the hero takes on day two) has somebody
const KIDS: [number, boolean, string, number][] = [
  [0, false, "X0", 40], [1, true, "X1", 41], [1, false, "X2", 42], [2, true, "X3", 43], [2, false, "X4", 44],
  [3, true, "X5", 45], [3, false, "X0", 46], [4, true, "X2", 47], [4, false, "X3", 48], [5, true, "BIG1", 49], [5, false, "X4", 50],
  [6, false, "X1", 51], [7, true, "X5", 52], [7, false, "BULLY", 53], [8, true, "X0", 54], [8, false, "X2", 55], [9, true, "X3", 56],
];
const KID_S = 0.95;
export const kidsAt = (t: number, scene: string): Item[] => {
  if (SET_OF[scene] !== "bus" || scene === "dawn" || scene === "memory") return scene === "memory" ? kidsMemory(t) : [];
  const out: Item[] = [];
  const lurch = bigMove(t, wt("stopped", T("S036")) + 0.1, 0.45, 0, 1) * (1 - ss(wt("stopped", T("S036")) + 0.6, wt("stopped", T("S036")) + 1.1, t));
  const hero = heroAt(t);
  const leo = leoBusAt(t);
  KIDS.forEach(([r, left, look, seed]) => {
    // the bully stands in the aisle in S007 (walks past 13 giving it a wide berth); the big kids squeeze in S006
    if (look === "BULLY" && t > T("S007") - 0.3 && t < T("S008")) {
      const keys: Key[] = [[T("S007") - 0.3, -0.05, rowZ(5) - 0.5], [T("S008"), -0.1, rowZ(8) - 0.5]];
      const p = walker(keys, t, 1.0, 0, { headYaw: 0.7 });
      out.push(at("BULLY", "kid53", p, "curious", t, seed, 1.0, 0.8, undefined, [{ t: T("S007"), emotion: "shock", amt: 0.5 }]));
      return;
    }
    let x = seatX(left), z = rowZ(r);
    if (look === "BIG1" && t < T("S009")) x = (left ? 1 : -1) * (BUS.seatX + 0.38);
    let p = seated(x, z, 0, look === "BIG1" ? 1.02 : KID_S);
    // everyone looks at seat 13 / the hero / Leo when it matters
    let tgt: [number, number] | null = null;
    if (t < T("S009")) tgt = [S13[0], S13[2]];
    else if (t > T("S012") && t < T("S022")) tgt = hero && hero.set === "bus" ? [hero.pose.x, hero.pose.z] : [S13[0], S13[2]];
    else if (t > T("S039") && t < T("S043")) tgt = hero && hero.set === "bus" ? [hero.pose.x, hero.pose.z] : null;
    else if (leo && t > T("S060")) tgt = [leo.x, leo.z];
    else if (t > T("S062") && t < T("S067")) tgt = [S13[0], S13[2]];
    if (tgt) {
      const back = tgt[1] < z - 0.3; // looking behind: turn the body a little too
      const yy = back ? (tgt[0] > x ? -0.5 : 0.5) : 0;
      p = { ...p, yaw: back ? Math.PI * 0 + (left ? -0.45 : 0.45) : yy };
      p = { ...p, headYaw: lookAt(p, tgt[0], tgt[1], 1.25) };
    }
    p = { ...p, pitch: p.pitch + 0.35 * lurch, armL: p.armL + 0.6 * lurch, armR: p.armR + 0.6 * lurch };
    // golden: cheering on the last day; high fives as Leo passes
    const cheer = ss(T("S053"), T("S053") + 0.3, t) * (1 - ss(T("S054"), T("S054") + 0.4, t));
    p = { ...p, armL: p.armL + 2.2 * cheer + 0.25 * cheer * Math.sin(t * 9 + seed), armR: p.armR + 2.4 * cheer + 0.25 * cheer * Math.sin(t * 8 + seed) };
    if (leo && t > T("S061") - 0.2 && t < T("S062")) {
      const near = Math.abs(leo.z - z) < 0.7 ? 1 - Math.abs(leo.z - z) / 0.7 : 0;
      p = { ...p, armR: left ? p.armR : p.armR + 2.2 * near, armL: left ? p.armL + 2.2 * near : p.armL, outL: left ? -0.25 * near : p.outL, outR: left ? p.outR : -0.25 * near };
    }
    const reacts: React_[] = [
      { t: wt("silent") - 0.2, emotion: "shock", amt: 0.6 },
      { t: T("S023"), emotion: "happy", amt: 0.4 },
      { t: T("S040") + 0.2, emotion: "curious", amt: 0.5 },
      { t: T("S053"), emotion: "joy" },
      { t: T("S060") + 0.2, emotion: "shock", amt: 0.7 },
      { t: T("S061") + 0.4, emotion: "joy" },
    ];
    const hush = t > T("S014") && t < T("S022");
    out.push(at(look, `kid${seed}`, p, t < T("S009") ? "curious" : "happy", t, seed, look === "BIG1" ? 1.02 : KID_S, hush ? 0.35 : 0.8, undefined, reacts));
  });
  // the third big kid crammed onto the bench in the hook
  if (t < T("S009")) out.push(at("BIG2", "big2", seated(BUS.seatX - 0.74, rowZ(5), 0, 1.02, BUS.seatTop + 0.03, { headYaw: -0.6 }), "curious", t, 60, 1.02, 0.8));
  return out;
};
const kidsMemory = (t: number): Item[] => [
  at("X2", "m1", seated(seatX(false), rowZ(6), 0, KID_S, BUS.seatTop, { headYaw: 0.6 }), "joy", t, 70, KID_S, 0.8),
  at("X4", "m2", seated(seatX(true), rowZ(7), 0, KID_S, BUS.seatTop, { headYaw: -0.3 }), "happy", t, 71, KID_S, 0.8),
  at("X0", "m3", seated(seatX(true), rowZ(5), 0, KID_S), "happy", t, 72, KID_S, 0.8),
];

// ================================================================== THE CAFETERIA, THE STREET
export const cafeExtrasAt = (t: number): Item[] => {
  const spots: [number, number, number, string, number][] = [
    [2.0, CAFE.tables[1][1] - CAFE.benchOff, 0, "X1", 80], [3.0, CAFE.tables[1][1] + CAFE.benchOff, Math.PI, "X3", 81],
    [-1.4, CAFE.tables[2][1] - CAFE.benchOff, 0, "X5", 82], [-0.6, CAFE.tables[2][1] + CAFE.benchOff, Math.PI, "X0", 83],
    [2.6, CAFE.tables[3][1] - CAFE.benchOff, 0, "X2", 84], [1.6, CAFE.tables[3][1] + CAFE.benchOff, Math.PI, "X4", 85],
  ];
  return spots.map(([x, z, yaw, look, seed], i) => {
    const chat = 0.25 * Math.sin(t * (3 + i) + seed);
    let p = seated(x, z, yaw, KID_S, 0.47, { armL: 0.9 + chat, armR: 0.9 - chat, outL: -0.05, outR: -0.05, headYaw: 0.4 * Math.sin(t * 0.9 + i) });
    // they all look at the slip
    if (t > T("S048") + 0.4 && t < T("S051")) p = { ...p, headYaw: lookAt(p, -1.0, -3.6, 1.3) };
    return at(look, `cx${seed}`, p, "happy", t, seed, KID_S, 0.8, undefined, [{ t: T("S048") + 0.5, emotion: "shock", amt: 0.6 }, { t: T("S050"), emotion: "joy" }]);
  });
};
export const snowKidsAt = (t: number): Item[] => {
  // a snowball fight beside the bus: two teams on the near sidewalk
  const mk = (x: number, z: number, yaw: number, look: string, seed: number, ph: number) => {
    const th = bigMove(t, T("S046") + ph, 0.45, 0, 1);
    return at(look, `sn${seed}`, stand(x, z, yaw, KID_S, 0.12, { armR: 0.3 + 2.6 * th * (1 - ss(T("S046") + ph + 0.5, T("S046") + ph + 0.8, t)), outR: 0.1 }), "joy", t, seed, KID_S, 0.8);
  };
  return [mk(-3.2, 3.2, Math.PI / 2, "X0", 90, 0.1), mk(-2.3, 3.6, Math.PI / 2 + 0.3, "X3", 91, 0.5), mk(1.2, 3.4, -Math.PI / 2, "X5", 92, 0.3), mk(2.0, 3.1, -Math.PI / 2 - 0.2, "BULLY", 93, 0.7)];
};
/** snowballs in flight: [x, y, z] */
export const snowballsAt = (t: number): V3[] => {
  const out: V3[] = [];
  [[-3.2, 1.2, 0.1, 1], [1.2, -1.2, 0.3, -1], [-2.3, 1.2, 0.5, 1], [2.0, -1.2, 0.7, -1]].forEach(([x0, dx, ph, s]) => {
    const u = (t - (T("S046") + ph + 0.35)) / 0.9;
    if (u > 0 && u < 1) out.push([x0 + s * 3.6 * u + 0 * dx, 1.3 + 1.2 * u * (1 - u) * 2, 3.3]);
  });
  return out;
};
/** the volcano foam and the flying lunch, as simple particles */
export const foamAt = (t: number): V3[] => {
  const t0 = T("S047") + 0.35;
  if (t < t0 || t > T("S048")) return [];
  return Array.from({ length: 26 }, (_, i) => {
    const u = clamp((t - t0) * (1.2 + (i % 5) * 0.15));
    const a = i * 2.4;
    return [-4.6 + Math.cos(a) * 0.5 * u * (0.5 + (i % 3) * 0.3), 1.2 + 1.3 * u - 1.4 * u * u * (i % 2 ? 1 : 0.6), 2.6 + Math.sin(a) * 0.45 * u] as V3;
  });
};
export const lunchFlyAt = (t: number): { tray: V3 | null; peas: V3[] } => {
  const slip = T("S048") + 0.45;
  if (t < slip || t > T("S051")) return { tray: null, peas: [] };
  const u = clamp((t - slip) / 0.9);
  const tray: V3 = [-1.4 + 1.6 * u, 1.1 + 1.6 * u - 2.2 * u * u + (u >= 1 ? 0 : 0), -3.6];
  const peas = Array.from({ length: 12 }, (_, i) => [-1.4 + (0.8 + (i % 4) * 0.35) * u, 1.15 + (1.4 + (i % 3) * 0.4) * u - 2.4 * u * u, -3.6 + ((i % 5) - 2) * 0.12 * u] as V3);
  return { tray: u < 1 ? tray : null, peas: peas.filter((p) => p[1] > 0.02) };
};
/** golden: papers thrown in the air on the last day */
export const papersAt = (t: number): V3[] => {
  if (t < T("S053") || t > T("S054") + 0.6) return [];
  return Array.from({ length: 16 }, (_, i) => {
    const u = t - T("S053") - (i % 4) * 0.1;
    if (u < 0) return null;
    return [((i * 37) % 9) / 9 * 2.0 - 1.0, 1.2 + 1.6 * u - 1.2 * u * u + 0.1 * Math.sin(u * 6 + i), rowZ(2 + (i % 7))] as V3;
  }).filter(Boolean) as V3[];
};
