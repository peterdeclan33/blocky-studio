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
  // dinner: evening, the pendant lamp is the key, a blue window fill, warm rim
  dinner: { hemi: ["#ffd8b0", "#3a2a2a", 0.8], key: ["#ffc888", 3.0, 34], fill: ["#7a8ad8", 0.55], rim: ["#ffe0b0", 3.8], exposure: 0.5, sat: 1.08, vignette: [0.38, "#100806"], bloom: [0.72, 0.55, 42], sky: { ...blockyDay.sky }, camFill: 0.26 },
  // inside the mirror: cold, dark, the warm room glowing through the glass
  void: { hemi: ["#4a6a7a", "#06090c", 0.55], key: ["#ffc888", 2.4, 22], fill: ["#3a6a8a", 0.6], rim: ["#8ad0f0", 4.2], exposure: 0.46, sat: 0.9, vignette: [0.55, "#000204"], bloom: [0.66, 0.6, 46], sky: { ...blockyDay.sky }, camFill: 0.2 },
  // school: bright window daylight; the gym: overhead lights, a touch cooler
  school: { hemi: ["#f4f8ff", "#7a6a5a", 1.05], key: ["#fff4e0", 3.4, 46], fill: ["#b8d0ff", 0.55], rim: ["#ffffff", 3.2], exposure: 0.53, sat: 1.1, hi: "#fff8ec", vignette: [0.22, "#1a1410"], bloom: [0.84, 0.42, 40], sky: { ...blockyDay.sky }, camFill: 0.25 },
  // the neighbourhood: a low golden autumn sun, warm haze, cool sky fill
  autumn: { hemi: ["#ffe8c8", "#5a4a2a", 1.0], key: ["#ffc888", 3.6, 24], fill: ["#a8c0f0", 0.55], rim: ["#ffd8a0", 3.8], exposure: 0.52, sat: 1.14, hi: "#fff0d8", vignette: [0.26, "#2a1408"], bloom: [0.8, 0.45, 40], camFill: 0.24,
    // a golden late afternoon: deep blue overhead, peach at the horizon, big warm sunlit clouds, the low sun with rays
    sky: { ...blockyDay.sky, top: "#2f58b0", mid: "#e8a070", bottom: "#ffd8a8", cloudColor: "#b88aa0", cloudLit: "#ffc888", clouds: 0.75, rays: 0.35, horizon: 0.14, brush: 0.06, sun: { dir: [-0.55, 0.16, -1], color: "#ffd890", size: 7 }, sunOn: 0.95 } },
  gym: { hemi: ["#f0f4ff", "#6a5a4a", 1.0], key: ["#fff0d8", 3.4, 60], fill: ["#a8c0ff", 0.55], rim: ["#ffffff", 3.4], exposure: 0.52, sat: 1.08, vignette: [0.26, "#100c08"], bloom: [0.8, 0.45, 40], sky: { ...blockyDay.sky }, camFill: 0.25 },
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
