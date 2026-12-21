// Moods of "Not Today, Mother": the house on a warm afternoon (window light, warm key, soft rim), the "evil" fridge
// look (darker, a cold rim), and the bedroom at 3 a.m. (blue moonlight key, the warm door spill as fill).
import type { MoodPreset } from "../engine/core/moods";
import type { Cam } from "../engine/core/View";
import { blockyDay } from "../blocky/mood";
import { build } from "../library/mood";
import type { Opts } from "../library/mood";

const O: Record<string, Opts> = {
  home: { hemi: ["#fff0dc", "#8a6a4a", 1.0], key: ["#ffe2b8", 3.3, 42], fill: ["#b8c8ff", 0.5], rim: ["#fff0d0", 3.4], exposure: 0.52, sat: 1.12, hi: "#fff0d8", vignette: [0.24, "#2a1a10"], bloom: [0.82, 0.45, 40], sky: { ...blockyDay.sky }, camFill: 0.24 },
  shade: { hemi: ["#c8b8d8", "#4a3a3a", 0.75], key: ["#ffd8a8", 2.6, 30], fill: ["#8a9ae0", 0.55], rim: ["#a8d8ff", 4.6], exposure: 0.46, sat: 1.05, vignette: [0.42, "#100810"], bloom: [0.7, 0.55, 44], sky: { ...blockyDay.sky }, camFill: 0.2 },
  // Christmas Eve in the living room: the room dark blue, the tree lights the warm key from low down, moon rim
  tree: { hemi: ["#4a5ab8", "#2a1a2a", 0.85], key: ["#ffb868", 3.0, 22], fill: ["#7a8ae0", 0.6], rim: ["#b8d0ff", 4.4], exposure: 0.54, sat: 1.05, vignette: [0.4, "#06040e"], bloom: [0.6, 0.6, 44], sky: { ...blockyDay.sky }, camFill: 0.32 },
  night: { hemi: ["#5a6ac8", "#1a1a30", 0.75], key: ["#9ab0ff", 2.6, 38], fill: ["#ffb060", 0.7], rim: ["#b8d0ff", 4.6], exposure: 0.5, sat: 1.0, vignette: [0.42, "#04061a"], bloom: [0.62, 0.65, 46], sky: { ...blockyDay.sky }, camFill: 0.3 },
};
// the bathroom: the warm strip light over the mirror as key, a cold teal fill from the tiles, a hard cool rim
Object.assign(O, {
  bath: { hemi: ["#e8f4f0", "#4a5a58", 0.9], key: ["#ffe2b8", 3.0, 40], fill: ["#8ad0d0", 0.55], rim: ["#d0f0ff", 3.8], exposure: 0.52, sat: 1.06, vignette: [0.32, "#0a1414"], bloom: [0.8, 0.45, 40], sky: { ...blockyDay.sky }, camFill: 0.26 },
  // the bathroom once it goes wrong: dimmer, greener, heavier vignette
  bathWrong: { hemi: ["#a8c8c0", "#1a2422", 0.7], key: ["#ffd8a0", 2.4, 30], fill: ["#5ab0a8", 0.6], rim: ["#a0f0e0", 4.6], exposure: 0.48, sat: 0.92, vignette: [0.5, "#020806"], bloom: [0.7, 0.55, 44], sky: { ...blockyDay.sky }, camFill: 0.22 },
});
const cache = new Map<string, MoodPreset>();
export const moodOf = (scene: string, id: string, cam: Cam): MoodPreset => {
  const k = `${scene}|${id}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const m = build(O[scene] ?? O.home, cam);
  const out: MoodPreset = { ...m, fog: { color: "#000000", density: 0 } };
  cache.set(k, out);
  return out;
};
