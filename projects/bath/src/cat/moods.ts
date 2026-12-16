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
  bath: { hemi: ["#f4fbff", "#7a8a9a", 1.05], key: ["#fff4e4", 3.2, 40], fill: ["#bfe0ff", 0.6], rim: ["#e8f6ff", 3.6], exposure: 0.54, sat: 1.12, hi: "#f4fbff", vignette: [0.22, "#0a1a24"], bloom: [0.8, 0.45, 40], sky: { ...blockyDay.sky }, camFill: 0.26 },
  bedday: { hemi: ["#fff0dc", "#6a5a6a", 1.0], key: ["#ffe2b8", 3.0, 40], fill: ["#b8c8ff", 0.55], rim: ["#fff0d0", 3.4], exposure: 0.52, sat: 1.1, hi: "#fff0d8", vignette: [0.26, "#1a1020"], bloom: [0.8, 0.45, 40], sky: { ...blockyDay.sky }, camFill: 0.26 },
  night: { hemi: ["#5a6ac8", "#1a1a30", 0.75], key: ["#9ab0ff", 2.6, 38], fill: ["#ffb060", 0.7], rim: ["#b8d0ff", 4.6], exposure: 0.5, sat: 1.0, vignette: [0.42, "#04061a"], bloom: [0.62, 0.65, 46], sky: { ...blockyDay.sky }, camFill: 0.3 },
};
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
