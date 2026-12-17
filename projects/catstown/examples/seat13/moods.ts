// One mood per scene of "Never Sit in Seat 13" (key + fill + strong rim, bloom on emissives). Daylight story: bright
// cool morning, a hushed desaturated beat, warm lunch, faded memories, a grey goodbye, a pink dawn, warm days, snow,
// and the golden last day of school.
import type { MoodPreset } from "../engine/core/moods";
import type { Cam } from "../engine/core/View";
import { blockyDay } from "../blocky/mood";
import { build } from "../library/mood";
import type { Opts } from "../library/mood";

const DAY_SKY = { ...blockyDay.sky };
const GREY_SKY = { ...blockyDay.sky, top: "#6a7890", mid: "#8a98b0", bottom: "#b8c4d4", clouds: 0.9, cloudColor: "#8a94a8", cloudLit: "#c8d0dc", sunOn: 0 };
const DAWN_SKY = { ...blockyDay.sky, top: "#3a4a90", mid: "#a87ab0", bottom: "#ffb890", clouds: 0.4, cloudColor: "#c88aa0", cloudLit: "#ffd0b0", sunOn: 0.3 };
const GOLD_SKY = { ...blockyDay.sky, top: "#4a5ab0", mid: "#e88a6a", bottom: "#ffd090", clouds: 0.5, cloudColor: "#e09080", cloudLit: "#fff0c0", sunOn: 0.9 };
const SNOW_SKY = { ...blockyDay.sky, top: "#8a9ab8", mid: "#b0bcd0", bottom: "#e0e8f4", clouds: 0.9, cloudColor: "#c0c8d8", cloudLit: "#ffffff", sunOn: 0 };

const O: Record<string, Opts> = {
  bus: { hemi: ["#d8e8ff", "#8a7a5a", 0.9], key: ["#fff4dc", 3.4, 40], fill: ["#a8c0ff", 0.55], rim: ["#fff0d0", 3.2], exposure: 0.5, sat: 1.08, vignette: [0.22, "#1a1a2a"], bloom: [0.82, 0.4, 36], sky: DAY_SKY, camFill: 0.22 },
  hush: { hemi: ["#c8d4e8", "#6a6a6a", 0.8], key: ["#e8f0ff", 3.0, 35], fill: ["#8aa0d0", 0.45], rim: ["#e0ecff", 3.6], exposure: 0.48, sat: 0.62, vignette: [0.42, "#0a0e18"], bloom: [0.8, 0.45, 40], sky: DAY_SKY, camFill: 0.2 },
  street: { hemi: ["#c8dcff", "#5a6a3a", 0.75], key: ["#fff0d2", 3.9, 48], fill: ["#b8c8ff", 0.35], rim: ["#ffffff", 2.6], exposure: 0.5, sat: 1.1, vignette: [0.2, "#1a2030"], bloom: [0.85, 0.35, 34], sky: DAY_SKY, camFill: 0.2 },
  cafe: { hemi: ["#fff4e0", "#8a7a6a", 0.95], key: ["#fff8e8", 3.2, 55], fill: ["#c0d8ff", 0.5], rim: ["#ffe8c0", 3.0], exposure: 0.5, sat: 1.1, vignette: [0.2, "#2a1a10"], bloom: [0.82, 0.4, 36], sky: DAY_SKY, camFill: 0.22 },
  memory: { hemi: ["#ffe8c8", "#8a6a4a", 0.95], key: ["#ffe0b0", 3.2, 35], fill: ["#d0b0a0", 0.5], rim: ["#fff0d0", 4.0], exposure: 0.54, sat: 0.55, hi: "#ffe0b0", vignette: [0.55, "#3a2010"], bloom: [0.7, 0.6, 48], sky: { ...DAY_SKY, top: "#c8a888", mid: "#e8d0b0", bottom: "#fff0d8", sunOn: 0.3 }, camFill: 0.22 },
  memory_cold: { hemi: ["#b0c0d8", "#4a5058", 0.85], key: ["#d8e4f4", 2.6, 30], fill: ["#7a8ab0", 0.45], rim: ["#c8d8f0", 3.4], exposure: 0.48, sat: 0.42, vignette: [0.55, "#0a1020"], bloom: [0.75, 0.5, 44], sky: GREY_SKY, camFill: 0.22 },
  dawn: { hemi: ["#c8a8d8", "#4a3a4a", 0.8], key: ["#ffc8a0", 3.0, 14], fill: ["#7a8ad8", 0.55], rim: ["#ffd8b0", 4.2], exposure: 0.5, sat: 1.0, hi: "#ffd8c0", vignette: [0.38, "#1a0a20"], bloom: [0.72, 0.55, 44], sky: DAWN_SKY, camFill: 0.22 },
  warm: { hemi: ["#ffecd0", "#8a7a5a", 0.95], key: ["#fff0d0", 3.5, 40], fill: ["#b0c4ff", 0.5], rim: ["#ffe0b0", 3.6], exposure: 0.52, sat: 1.12, hi: "#fff0d8", vignette: [0.22, "#2a1a10"], bloom: [0.78, 0.45, 40], sky: DAY_SKY, camFill: 0.22 },
  snow: { hemi: ["#e0ecff", "#a0a8b8", 0.95], key: ["#f0f4ff", 3.0, 40], fill: ["#a8b8e0", 0.5], rim: ["#ffffff", 3.0], exposure: 0.46, sat: 0.95, vignette: [0.25, "#2a3040"], bloom: [0.85, 0.4, 36], sky: SNOW_SKY, camFill: 0.2 },
  golden: { hemi: ["#ffd8b0", "#6a4a3a", 0.85], key: ["#ffc880", 3.8, 16], fill: ["#8a9ae0", 0.55], rim: ["#ffd890", 5.0], exposure: 0.5, sat: 1.12, hi: "#ffe0b0", vignette: [0.3, "#2a0e08"], bloom: [0.7, 0.6, 46], sky: GOLD_SKY, camFill: 0.22 },
  golden_bus: { hemi: ["#ffe0c0", "#7a5a3a", 0.92], key: ["#ffc880", 3.6, 22], fill: ["#a0b0f0", 0.55], rim: ["#ffd890", 4.6], exposure: 0.52, sat: 1.12, hi: "#ffe0b0", vignette: [0.28, "#2a0e08"], bloom: [0.7, 0.6, 46], sky: GOLD_SKY, camFill: 0.22 },
};
const FOG: Record<string, [string, number]> = {
  bus: ["#d8ecff", 0.004], hush: ["#c8d4e4", 0.006], street: ["#b9d2f0", 0.004], cafe: ["#f0e4d0", 0.0], memory: ["#f0dcc0", 0.02],
  memory_cold: ["#9aa8bc", 0.03], dawn: ["#b8a0c0", 0.012], warm: ["#f0e4d0", 0.004], snow: ["#e0e8f4", 0.03], golden: ["#ffc890", 0.008], golden_bus: ["#ffc890", 0.004],
};
const cache = new Map<string, MoodPreset>();
export const moodOf = (scene: string, id: string, cam: Cam): MoodPreset => {
  const k = `${scene}|${id}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const m = build(O[scene] ?? O.bus, cam);
  const f = FOG[scene] ?? FOG.bus;
  const out: MoodPreset = { ...m, fog: { color: f[0], density: f[1] } };
  cache.set(k, out);
  return out;
};
/** which set a scene mood is shot in, when a shot does not say */
export const MOODS = Object.keys(O);
