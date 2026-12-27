// One mood per scene of "Float Higher" (key + fill + strong rim, bloom on emissives): the sunny street and park, the
// school hall (soft top light), warm after the twist, golden for the ending (from the Tree Town set of moods).
import type { MoodPreset } from "../engine/core/moods";
import type { Cam } from "../engine/core/View";
import { blockyDay } from "../blocky/mood";
import { build } from "../library/mood";
import type { Opts } from "../library/mood";

const DAY_SKY = { ...blockyDay.sky, top: "#2f7df0", mid: "#69b4ff", bottom: "#cdeaff", clouds: 0 };
const DAWN_SKY = { ...blockyDay.sky, top: "#4a62b8", mid: "#e89ab0", bottom: "#ffd0a0", clouds: 0, sunOn: 0.4, horizon: 0.16 };
const GOLD_SKY = { ...blockyDay.sky, top: "#3f7fd8", mid: "#8ec2f2", bottom: "#ffdf9a", clouds: 0, sunOn: 0.8, horizon: 0.12 };

const NIGHT_SKY = { ...blockyDay.sky, top: "#0a1244", mid: "#1f3480", bottom: "#4a62b0", clouds: 0, stars: 1, sunOn: 0 };
const DUSK_SKY = { ...blockyDay.sky, top: "#28307e", mid: "#8a55b4", bottom: "#ff9f6a", clouds: 0, sunOn: 0.4, horizon: 0.16 };
const STORM_SKY = { ...blockyDay.sky, top: "#101420", mid: "#202838", bottom: "#3a4458", clouds: 1, cloudColor: "#1a2030", cloudLit: "#4a5470", sunOn: 0 };
const AUTUMN_SKY = { ...blockyDay.sky, top: "#4a7ad0", mid: "#a8c8e8", bottom: "#f8e0b8", clouds: 0.5, sunOn: 0.6 };

const CAVE_SKY = { ...blockyDay.sky, top: "#0a3038", mid: "#06242c", bottom: "#0c3c42", clouds: 0, sunOn: 0 };
const O: Record<string, Opts> = {
  day: { hemi: ["#cfe4ff", "#b89a78", 0.95], key: ["#ffeec8", 3.9, 46], fill: ["#a8c8ff", 0.5], rim: ["#fff4d8", 3.2], exposure: 0.34, sat: 1.12, hi: "#fff2d8", vignette: [0.2, "#24305a"], bloom: [0.9, 0.35, 40], sky: DAY_SKY, camFill: 0.25 },
  autumn: { hemi: ["#ffe0c0", "#6a4a2a", 0.85], key: ["#ffd8a0", 3.6, 30], fill: ["#a8b8f0", 0.45], rim: ["#ffd0a0", 3.6], exposure: 0.5, sat: 1.15, hi: "#ffe8c8", vignette: [0.22, "#2a1408"], bloom: [0.78, 0.45, 40], sky: AUTUMN_SKY, camFill: 0.22 },
  noon: { hemi: ["#fff4d8", "#c8a070", 1.0], key: ["#ffe8a8", 4.6, 62], fill: ["#ffc890", 0.5], rim: ["#fff0b8", 3.8], exposure: 0.42, sat: 1.15, hi: "#ffeab8", vignette: [0.22, "#4a2408"], bloom: [0.8, 0.55, 50], sky: { ...DAY_SKY, bottom: "#fff0c0" }, camFill: 0.25 },
  dusk: { hemi: ["#a8a0f0", "#7a4a5a", 0.8], key: ["#ffb070", 3.4, 28], fill: ["#7a88ff", 0.75], rim: ["#ffb060", 4.6], exposure: 0.24, sat: 1.16, hi: "#ffd8a8", vignette: [0.36, "#140a30"], bloom: [0.86, 0.5, 48], sky: DUSK_SKY, camFill: 0.35 },
  night: { hemi: ["#7a8cf0", "#4a3a5a", 0.8], key: ["#b8c8ff", 2.3, 42], fill: ["#ffb060", 0.8], rim: ["#a8d0ff", 5.0], exposure: 0.42, sat: 1.08, vignette: [0.42, "#04082a"], bloom: [0.7, 0.65, 50], sky: NIGHT_SKY, camFill: 0.35 },
  dawn: { hemi: ["#d8c8f8", "#8a5a5a", 0.8], key: ["#ffc890", 3.4, 24], fill: ["#8a98f0", 0.6], rim: ["#ffd8a0", 4.4], exposure: 0.3, sat: 1.14, hi: "#ffe0c0", vignette: [0.28, "#1a0a30"], bloom: [0.84, 0.5, 46], sky: DAWN_SKY, camFill: 0.3 },
  warm: { hemi: ["#fff0dc", "#a87a5a", 0.85], key: ["#ffe4b8", 3.4, 40], fill: ["#a0b8ff", 0.5], rim: ["#ffdca0", 3.6], exposure: 0.3, sat: 1.16, hi: "#fff0d8", vignette: [0.24, "#2a1a10"], bloom: [0.86, 0.45, 40], sky: DAY_SKY, camFill: 0.3 },
  cosy: { hemi: ["#fff4e4", "#c08a60", 1.15], key: ["#ffe8c4", 3.4, 40], fill: ["#a0b8ff", 0.6], rim: ["#ffdca0", 3.8], exposure: 0.62, sat: 1.16, hi: "#fff0d8", vignette: [0.22, "#2a1a10"], bloom: [0.88, 0.4, 40], sky: DAY_SKY, camFill: 0.6 },
  storm: { hemi: ["#4a5a8a", "#101018", 0.6], key: ["#c8d8ff", 2.6, 55], fill: ["#2a3a7a", 0.6], rim: ["#d8e4ff", 5.0], exposure: 0.48, sat: 0.7, vignette: [0.55, "#020408"], bloom: [0.65, 0.7, 50], sky: STORM_SKY, camFill: 0.26 },
  memory: { hemi: ["#ffe8c8", "#8a6a4a", 0.95], key: ["#ffe0b0", 3.2, 35], fill: ["#d0b0a0", 0.5], rim: ["#fff0d0", 4.0], exposure: 0.54, sat: 0.6, hi: "#ffe0b0", vignette: [0.55, "#3a2010"], bloom: [0.7, 0.6, 48], sky: { ...DAY_SKY, top: "#c8a888", mid: "#e8d0b0", bottom: "#fff0d8", sunOn: 0.3 }, camFill: 0.22 },
  hall: { hemi: ["#f0f4ff", "#8a8a7a", 0.95], key: ["#f4f8ff", 2.8, 70], fill: ["#ffd8a8", 0.55], rim: ["#ffffff", 3.2], exposure: 0.5, sat: 1.1, vignette: [0.24, "#1a2030"], bloom: [0.85, 0.4, 36], sky: DAY_SKY, camFill: 0.24 },
  golden: { hemi: ["#e8dcff", "#a86a48", 0.8], key: ["#ffc878", 3.9, 30], fill: ["#8aa4ff", 0.6], rim: ["#ffd880", 4.6], exposure: 0.16, sat: 1.2, hi: "#ffe4b0", vignette: [0.26, "#3a1408"], bloom: [0.88, 0.45, 48], sky: GOLD_SKY, camFill: 0.3 },
  lake: { hemi: ["#5ad0c8", "#0a2030", 0.75], key: ["#d8fff0", 3.0, 62], fill: ["#ff9a50", 0.9], rim: ["#7fffe8", 5.0], exposure: 0.5, sat: 1.12, vignette: [0.42, "#021018"], bloom: [0.7, 0.55, 46], sky: CAVE_SKY, camFill: 0.32 },
  room: { hemi: ["#fff0dc", "#8a7a6a", 0.95], key: ["#fff0d8", 2.9, 52], fill: ["#a8c0ff", 0.5], rim: ["#ffe8c0", 3.0], exposure: 0.42, sat: 1.12, vignette: [0.24, "#201008"], bloom: [0.85, 0.35, 36], sky: DAY_SKY, camFill: 0.24 },
  bedroom: { hemi: ["#7a88e0", "#241a3a", 0.75], key: ["#b0c0ff", 2.2, 45], fill: ["#ffb060", 0.9], rim: ["#8fd0ff", 4.0], exposure: 0.52, sat: 1.08, vignette: [0.36, "#06081a"], bloom: [0.68, 0.55, 42], sky: NIGHT_SKY, camFill: 0.26 },
};
const FOG: Record<string, [string, number]> = {
  day: ["#cfe6ff", 0.0045], autumn: ["#f0d8b8", 0.008], noon: ["#e8f0ff", 0.005], dusk: ["#c88aa8", 0.007], night: ["#2a3a80", 0.008],
  dawn: ["#b8a0c0", 0.012], warm: ["#f0e4d0", 0.006], cosy: ["#f0e4d0", 0.0], storm: ["#1a2030", 0.04], memory: ["#f0dcc0", 0.02], golden: ["#ffd8a8", 0.006], hall: ["#e8ecf0", 0.0], lake: ["#0c3c42", 0.012], room: ["#fff0e0", 0], bedroom: ["#141c38", 0],
};
const cache = new Map<string, MoodPreset>();
export const moodOf = (scene: string, id: string, cam: Cam): MoodPreset => {
  const k = `${scene}|${id}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const m = scene === "hall" ? build(O.hall, cam, [0.05, 0.97, -0.2]) : build(O[scene] ?? O.day, cam);
  const f = FOG[scene] ?? FOG.day;
  const out: MoodPreset = { ...m, post: { ...m.post, outline: { ...m.post.outline, supersample: 1 } }, fog: { color: f[0], density: f[1] } };
  cache.set(k, out);
  return out;
};
/** which set a scene mood is shot in, when a shot does not say */
export const MOODS = Object.keys(O);
/** how lit the town is, and the colour of its clouds, per mood */
export const GLOW: Record<string, [number, string]> = { day: [0, "#ffffff"], noon: [0, "#fff6e0"], dusk: [0.8, "#ff9a90"], golden: [0.4, "#fff0d8"], night: [1, "#40508e"], warm: [0.15, "#fff0e0"], cosy: [0.15, "#fff0e0"], dawn: [0.4, "#ffc0b0"] };
