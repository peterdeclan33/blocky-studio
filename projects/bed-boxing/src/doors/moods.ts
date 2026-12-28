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

const CITY_SKY = { ...blockyDay.sky, top: "#0a1030", mid: "#1c4a58", bottom: "#7fa890", clouds: 0, cloudColor: "#c89ac0", cloudLit: "#ffe0c8", sunOn: 0 };
const CAVE_SKY = { ...blockyDay.sky, top: "#0a3038", mid: "#06242c", bottom: "#0c3c42", clouds: 0, sunOn: 0 };
const PIT_SKY = { ...NIGHT_SKY, top: "#0a0614", mid: "#140a24", bottom: "#1c0e30", clouds: 0 };
const O: Record<string, Opts> = {
  day: { hemi: ["#c8dcff", "#5a6a3a", 0.85], key: ["#fff0d2", 3.9, 48], fill: ["#b8c8ff", 0.4], rim: ["#ffffff", 2.8], exposure: 0.5, sat: 1.12, vignette: [0.18, "#1a2030"], bloom: [0.85, 0.35, 34], sky: DAY_SKY, camFill: 0.22 },
  autumn: { hemi: ["#ffe0c0", "#6a4a2a", 0.85], key: ["#ffd8a0", 3.6, 30], fill: ["#a8b8f0", 0.45], rim: ["#ffd0a0", 3.6], exposure: 0.5, sat: 1.15, hi: "#ffe8c8", vignette: [0.22, "#2a1408"], bloom: [0.78, 0.45, 40], sky: AUTUMN_SKY, camFill: 0.22 },
  city: { hemi: ["#7ab0b8", "#2a2438", 0.8], key: ["#c8e8e0", 2.6, 38], fill: ["#7a5ae0", 0.7], rim: ["#a8ffe0", 3.4], exposure: 0.47, sat: 1.05, vignette: [0.42, "#04080e"], bloom: [0.7, 0.6, 46], sky: CITY_SKY, camFill: 0.36 },
  hush: { hemi: ["#6a90a8", "#1c1030", 0.7], key: ["#c8f0e0", 2.4, 58], fill: ["#8a4ae0", 0.7], rim: ["#a0ffe0", 3.2], exposure: 0.47, sat: 1.05, vignette: [0.48, "#04060c"], bloom: [0.72, 0.55, 44], sky: PIT_SKY, camFill: 0.34 },
  arena: { hemi: ["#8a70c8", "#2a1830", 0.7], key: ["#fff0c8", 3.4, 62], fill: ["#6a50f0", 0.6], rim: ["#ff9ad8", 3.4], exposure: 0.46, sat: 1.12, vignette: [0.4, "#08040e"], bloom: [0.72, 0.6, 46], sky: PIT_SKY, camFill: 0.3 },
  eerie: { hemi: ["#7aa8a0", "#2a1a30", 0.75], key: ["#d0f0d0", 2.3, 40], fill: ["#8a4ae0", 0.7], rim: ["#a0ffd0", 3.2], exposure: 0.48, sat: 1.05, vignette: [0.46, "#04080a"], bloom: [0.7, 0.55, 44], sky: NIGHT_SKY, camFill: 0.34 },
  noon: { hemi: ["#fff8e0", "#6a7a3a", 1.0], key: ["#fffbe8", 4.4, 72], fill: ["#c0d4ff", 0.45], rim: ["#fff8d8", 3.2], exposure: 0.56, sat: 1.12, hi: "#fff8e0", vignette: [0.16, "#2a2010"], bloom: [0.72, 0.6, 46], sky: DAY_SKY, camFill: 0.22 },
  dusk: { hemi: ["#d8a8c0", "#3a2a3a", 0.75], key: ["#ffb080", 3.2, 12], fill: ["#6a7ad8", 0.6], rim: ["#ffc090", 4.4], exposure: 0.6, sat: 1.05, hi: "#ffd0b0", vignette: [0.36, "#1a0a20"], bloom: [0.72, 0.55, 44], sky: DUSK_SKY, camFill: 0.55 },
  night: { hemi: ["#5a6aa8", "#1a1a2a", 0.7], key: ["#a8b8ff", 2.4, 45], fill: ["#3a4a9a", 0.6], rim: ["#c8d8ff", 4.2], exposure: 0.46, sat: 0.9, vignette: [0.45, "#04060e"], bloom: [0.7, 0.6, 46], sky: NIGHT_SKY, camFill: 0.26 },
  dawn: { hemi: ["#c8a8d8", "#4a3a4a", 0.8], key: ["#ffc8a0", 3.0, 14], fill: ["#7a8ad8", 0.55], rim: ["#ffd8b0", 4.2], exposure: 0.5, sat: 1.0, hi: "#ffd8c0", vignette: [0.34, "#1a0a20"], bloom: [0.72, 0.55, 44], sky: DAWN_SKY, camFill: 0.45 },
  warm: { hemi: ["#ffecd0", "#8a7a5a", 0.95], key: ["#fff0d0", 3.0, 40], fill: ["#b0c4ff", 0.5], rim: ["#ffe0b0", 2.4], exposure: 0.45, sat: 1.12, hi: "#fff0d8", vignette: [0.22, "#2a1a10"], bloom: [0.78, 0.45, 40], sky: DAY_SKY, camFill: 0.26 },
  storm: { hemi: ["#4a5a8a", "#101018", 0.6], key: ["#c8d8ff", 2.6, 55], fill: ["#2a3a7a", 0.6], rim: ["#d8e4ff", 5.0], exposure: 0.48, sat: 0.7, vignette: [0.55, "#020408"], bloom: [0.65, 0.7, 50], sky: STORM_SKY, camFill: 0.26 },
  memory: { hemi: ["#ffe8c8", "#8a6a4a", 0.95], key: ["#ffe0b0", 3.2, 35], fill: ["#d0b0a0", 0.5], rim: ["#fff0d0", 4.0], exposure: 0.54, sat: 0.6, hi: "#ffe0b0", vignette: [0.55, "#3a2010"], bloom: [0.7, 0.6, 48], sky: { ...DAY_SKY, top: "#c8a888", mid: "#e8d0b0", bottom: "#fff0d8", sunOn: 0.3 }, camFill: 0.22 },
  hall: { hemi: ["#f0f4ff", "#8a8a7a", 0.95], key: ["#f4f8ff", 2.8, 70], fill: ["#ffd8a8", 0.55], rim: ["#ffffff", 3.2], exposure: 0.5, sat: 1.1, vignette: [0.24, "#1a2030"], bloom: [0.85, 0.4, 36], sky: DAY_SKY, camFill: 0.24 },
  golden: { hemi: ["#ffd8b0", "#6a4a3a", 0.85], key: ["#ffc880", 3.2, 30], fill: ["#8a9ae0", 0.55], rim: ["#ffd890", 3.0], exposure: 0.44, sat: 1.12, hi: "#ffe0b0", vignette: [0.28, "#2a0e08"], bloom: [0.7, 0.6, 46], sky: GOLD_SKY, camFill: 0.3 },
  lake: { hemi: ["#5ad0c8", "#0a2030", 0.75], key: ["#d8fff0", 3.0, 62], fill: ["#ff9a50", 0.9], rim: ["#7fffe8", 5.0], exposure: 0.5, sat: 1.12, vignette: [0.42, "#021018"], bloom: [0.7, 0.55, 46], sky: CAVE_SKY, camFill: 0.32 },
  room: { hemi: ["#fff0dc", "#8a7a6a", 0.95], key: ["#fff0d8", 2.9, 52], fill: ["#a8c0ff", 0.5], rim: ["#ffe8c0", 3.0], exposure: 0.42, sat: 1.12, vignette: [0.24, "#201008"], bloom: [0.85, 0.35, 36], sky: DAY_SKY, camFill: 0.24 },
  bedroom: { hemi: ["#7a88e0", "#241a3a", 0.75], key: ["#b0c0ff", 2.2, 45], fill: ["#ffb060", 0.9], rim: ["#8fd0ff", 4.0], exposure: 0.52, sat: 1.08, vignette: [0.36, "#06081a"], bloom: [0.68, 0.55, 42], sky: NIGHT_SKY, camFill: 0.26 },
};
const FOG: Record<string, [string, number]> = {
  city: ["#4a7a78", 0.017], eerie: ["#142028", 0], arena: ["#1a0e2c", 0.03], hush: ["#101828", 0.03], day: ["#b9d2f0", 0.006], autumn: ["#f0d8b8", 0.008], noon: ["#e8f0ff", 0.005], dusk: ["#b890a8", 0.012], night: ["#141c38", 0.02],
  dawn: ["#b8a0c0", 0.012], warm: ["#f0e4d0", 0.006], storm: ["#1a2030", 0.04], memory: ["#f0dcc0", 0.02], golden: ["#ffc890", 0.008], hall: ["#e8ecf0", 0.0], lake: ["#0c3c42", 0.012], room: ["#fff0e0", 0], bedroom: ["#141c38", 0],
};
const cache = new Map<string, MoodPreset>();
export const moodOf = (scene: string, id: string, cam: Cam): MoodPreset => {
  const k = `${scene}|${id}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const m = scene === "hall" ? build(O.hall, cam, [0.05, 0.97, -0.2]) : build(O[scene] ?? O.day, cam);
  const f = FOG[scene] ?? FOG.day;
  const out: MoodPreset = { ...m, fog: { color: f[0], density: f[1] } };
  cache.set(k, out);
  return out;
};
/** which set a scene mood is shot in, when a shot does not say */
export const MOODS = Object.keys(O);
