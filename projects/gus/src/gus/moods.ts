// One mood per scene of "Float Higher" (key + fill + strong rim, bloom on emissives): the sunny street and park, the
// school hall (soft top light), warm after the twist, golden for the ending (from the Tree Town set of moods).
import type { MoodPreset } from "../engine/core/moods";
import type { Cam } from "../engine/core/View";
import { blockyDay } from "../blocky/mood";
import { build } from "../library/mood";
import type { Opts } from "../library/mood";

const DAY_SKY = { ...blockyDay.sky };
const DAWN_SKY = { ...blockyDay.sky, top: "#3a4a90", mid: "#a87ab0", bottom: "#ffb890", clouds: 0.4, cloudColor: "#c88aa0", cloudLit: "#ffd0b0", sunOn: 0.3 };
const GOLD_SKY = { ...blockyDay.sky, top: "#4a5ab0", mid: "#e88a6a", bottom: "#ffd090", clouds: 0.5, cloudColor: "#e09080", cloudLit: "#fff0c0", sunOn: 0.9 };

const NIGHT_SKY = { ...blockyDay.sky, top: "#0a1030", mid: "#1a2a5a", bottom: "#3a4a7a", clouds: 0.3, cloudColor: "#2a3050", cloudLit: "#5a6a9a", sunOn: 0 };
const DUSK_SKY = { ...blockyDay.sky, top: "#2a3a80", mid: "#c86a7a", bottom: "#ffa870", clouds: 0.5, cloudColor: "#b86a7a", cloudLit: "#ffc0a0", sunOn: 0.5 };
const STORM_SKY = { ...blockyDay.sky, top: "#101420", mid: "#202838", bottom: "#3a4458", clouds: 1, cloudColor: "#1a2030", cloudLit: "#4a5470", sunOn: 0 };
const AUTUMN_SKY = { ...blockyDay.sky, top: "#4a7ad0", mid: "#a8c8e8", bottom: "#f8e0b8", clouds: 0.5, sunOn: 0.6 };

const O: Record<string, Opts> = {
  home: { hemi: ["#fff0dc", "#8a6a4a", 1.0], key: ["#ffe2b8", 3.3, 42], fill: ["#b8c8ff", 0.5], rim: ["#fff0d0", 3.4], exposure: 0.52, sat: 1.12, hi: "#fff0d8", vignette: [0.24, "#2a1a10"], bloom: [0.82, 0.45, 40], sky: DAY_SKY, camFill: 0.24 },
  eve: { hemi: ["#ffd8b0", "#5a4060", 0.8], key: ["#ffc888", 2.9, 44], fill: ["#8a9aff", 0.7], rim: ["#a8b8ff", 4.4], exposure: 0.48, sat: 1.12, hi: "#ffe4c0", vignette: [0.36, "#140a1c"], bloom: [0.72, 0.5, 42], sky: NIGHT_SKY, camFill: 0.22 },
  room: { hemi: ["#ffd4b4", "#9a5a5a", 0.8], key: ["#ffd098", 2.9, 44], fill: ["#d8a0c0", 0.5], rim: ["#ffe0f0", 3.8], exposure: 0.48, sat: 1.12, hi: "#ffeede", vignette: [0.28, "#2a1020"], bloom: [0.82, 0.45, 40], sky: NIGHT_SKY, camFill: 0.22 },
  lamp: { hemi: ["#ffc890", "#8a4a4a", 0.7], key: ["#ffc070", 2.9, 38], fill: ["#ff9a70", 0.5], rim: ["#ffd8a0", 3.8], exposure: 0.42, sat: 1.14, hi: "#ffdcae", vignette: [0.36, "#240c10"], bloom: [0.76, 0.5, 42], sky: NIGHT_SKY, camFill: 0.2 },
  sunset: { hemi: ["#ffb890", "#4a2a2a", 0.7], key: ["#ff9a50", 3.4, 14], fill: ["#a07ac8", 0.5], rim: ["#ffc080", 4.8], exposure: 0.45, sat: 1.12, hi: "#ffd0a0", vignette: [0.36, "#200a10"], bloom: [0.72, 0.55, 44], sky: DUSK_SKY, camFill: 0.22 },
  busin: { hemi: ["#ffd8b0", "#5a4a5a", 0.8], key: ["#ffd090", 2.7, 52], fill: ["#ff9a68", 0.55], rim: ["#a8c4ff", 4.2], exposure: 0.48, sat: 1.08, vignette: [0.36, "#080a1e"], bloom: [0.78, 0.5, 40], sky: NIGHT_SKY, camFill: 0.24 },
  snow: { hemi: ["#e0ecff", "#c8d8f0", 0.8], key: ["#fff4e0", 3.2, 40], fill: ["#a8c8ff", 0.45], rim: ["#ffffff", 3.0], exposure: 0.36, sat: 1.15, vignette: [0.18, "#1a2a4a"], bloom: [0.95, 0.3, 34], sky: DAY_SKY, camFill: 0.18 },
  day: { hemi: ["#c8dcff", "#5a6a3a", 0.85], key: ["#fff0d2", 3.9, 48], fill: ["#b8c8ff", 0.4], rim: ["#ffffff", 2.8], exposure: 0.5, sat: 1.12, vignette: [0.18, "#1a2030"], bloom: [0.85, 0.35, 34], sky: DAY_SKY, camFill: 0.22 },
  autumn: { hemi: ["#ffe0c0", "#6a4a2a", 0.85], key: ["#ffd8a0", 3.6, 30], fill: ["#a8b8f0", 0.45], rim: ["#ffd0a0", 3.6], exposure: 0.5, sat: 1.15, hi: "#ffe8c8", vignette: [0.22, "#2a1408"], bloom: [0.78, 0.45, 40], sky: AUTUMN_SKY, camFill: 0.22 },
  noon: { hemi: ["#fff8e0", "#6a7a3a", 1.0], key: ["#fffbe8", 4.4, 72], fill: ["#c0d4ff", 0.45], rim: ["#fff8d8", 3.2], exposure: 0.56, sat: 1.12, hi: "#fff8e0", vignette: [0.16, "#2a2010"], bloom: [0.72, 0.6, 46], sky: DAY_SKY, camFill: 0.22 },
  dusk: { hemi: ["#d8a8c0", "#3a2a3a", 0.75], key: ["#ffb080", 3.2, 12], fill: ["#6a7ad8", 0.6], rim: ["#ffc090", 4.4], exposure: 0.5, sat: 1.05, hi: "#ffd0b0", vignette: [0.36, "#1a0a20"], bloom: [0.72, 0.55, 44], sky: DUSK_SKY, camFill: 0.24 },
  night: { hemi: ["#7a8ae0", "#24283e", 0.95], key: ["#c8d4ff", 2.9, 46], fill: ["#ffb468", 0.95], rim: ["#a8ccff", 5.0], exposure: 0.52, sat: 1.1, vignette: [0.34, "#04061a"], bloom: [0.66, 0.6, 44], sky: { ...NIGHT_SKY, stars: 1 }, camFill: 0.34 },
  dawn: { hemi: ["#c8a8d8", "#4a3a4a", 0.8], key: ["#ffc8a0", 3.0, 14], fill: ["#7a8ad8", 0.55], rim: ["#ffd8b0", 4.2], exposure: 0.5, sat: 1.0, hi: "#ffd8c0", vignette: [0.34, "#1a0a20"], bloom: [0.72, 0.55, 44], sky: DAWN_SKY, camFill: 0.22 },
  warm: { hemi: ["#ffecd0", "#8a7a5a", 0.95], key: ["#fff0d0", 3.5, 40], fill: ["#b0c4ff", 0.5], rim: ["#ffe0b0", 3.6], exposure: 0.52, sat: 1.12, hi: "#fff0d8", vignette: [0.22, "#2a1a10"], bloom: [0.78, 0.45, 40], sky: DAY_SKY, camFill: 0.22 },
  storm: { hemi: ["#4a5a8a", "#101018", 0.6], key: ["#c8d8ff", 2.6, 55], fill: ["#2a3a7a", 0.6], rim: ["#d8e4ff", 5.0], exposure: 0.48, sat: 0.7, vignette: [0.55, "#020408"], bloom: [0.65, 0.7, 50], sky: STORM_SKY, camFill: 0.26 },
  memory: { hemi: ["#ffe8c8", "#8a6a4a", 0.95], key: ["#ffe0b0", 3.2, 35], fill: ["#d0b0a0", 0.5], rim: ["#fff0d0", 4.0], exposure: 0.54, sat: 0.6, hi: "#ffe0b0", vignette: [0.55, "#3a2010"], bloom: [0.7, 0.6, 48], sky: { ...DAY_SKY, top: "#c8a888", mid: "#e8d0b0", bottom: "#fff0d8", sunOn: 0.3 }, camFill: 0.22 },
  hall: { hemi: ["#f0f4ff", "#8a8a7a", 0.95], key: ["#f4f8ff", 2.8, 70], fill: ["#ffd8a8", 0.55], rim: ["#ffffff", 3.2], exposure: 0.5, sat: 1.1, vignette: [0.24, "#1a2030"], bloom: [0.85, 0.4, 36], sky: DAY_SKY, camFill: 0.24 },
  golden: { hemi: ["#ffd8b0", "#6a4a3a", 0.85], key: ["#ffc880", 3.8, 16], fill: ["#8a9ae0", 0.55], rim: ["#ffd890", 5.0], exposure: 0.5, sat: 1.12, hi: "#ffe0b0", vignette: [0.28, "#2a0e08"], bloom: [0.7, 0.6, 46], sky: GOLD_SKY, camFill: 0.22 },
};
const FOG: Record<string, [string, number]> = {
  home: ["#000000", 0], eve: ["#000000", 0], room: ["#000000", 0], lamp: ["#000000", 0], sunset: ["#c88a80", 0.01], busin: ["#000000", 0], snow: ["#dce8ff", 0.008],
  day: ["#b9d2f0", 0.006], autumn: ["#f0d8b8", 0.008], noon: ["#e8f0ff", 0.005], dusk: ["#b890a8", 0.012], night: ["#1a2550", 0.012],
  dawn: ["#b8a0c0", 0.012], warm: ["#f0e4d0", 0.006], storm: ["#1a2030", 0.04], memory: ["#f0dcc0", 0.02], golden: ["#ffc890", 0.008], hall: ["#e8ecf0", 0.0],
};
const cache = new Map<string, MoodPreset>();
/** the last act is darker and warmer than the first (lamp light, a low sun), as in the hits */
const LATE: Record<string, string> = { thatswho: "sunset", backtowork: "sunset" };
const TEA = new Set(["closet", "tea", "gusvisits", "normal", "gulp"]);
export const moodOf = (scene0: string, id: string, cam: Cam): MoodPreset => {
  const scene = LATE[id] ?? (scene0 === "room" && TEA.has(id) ? "lamp" : scene0);
  const k = `${scene}|${id}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const m = scene === "hall" ? build(O.hall, cam, [0.05, 0.97, -0.2]) : build(O[scene] ?? O.day, cam);
  const f = FOG[scene] ?? FOG.day;
  const out: MoodPreset = { ...m, fog: { color: f[0], density: f[1] } };
  cache.set(k, out);
  return out;
};
