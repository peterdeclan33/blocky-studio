// well: the cold teal stairwell, one lamp a floor, black above and below. wellWarm: the door is open, hallway light
// comes in. hall: a bright school morning. hallLate: the same hallway after school, low and orange.
import type { MoodPreset } from "../engine/core/moods";
import type { Cam } from "../engine/core/View";
import { blockyDay } from "../blocky/mood";
import { build } from "../library/mood";
import type { Opts } from "../library/mood";

const sky = { ...blockyDay.sky };
export type MoodName = "well" | "wellWarm" | "hall" | "hallLate";
const O: Record<MoodName, Opts> = {
  well: { hemi: ["#9ad0c8", "#142624", 0.85], key: ["#d8fff0", 2.5, 48], fill: ["#4a90a0", 0.6], rim: ["#a8f8e8", 4.4], exposure: 0.5, sat: 1.0, vignette: [0.46, "#020a0a"], bloom: [0.72, 0.55, 44], sky, camFill: 0.3 },
  wellWarm: { hemi: ["#d8c8a0", "#1a2826", 0.9], key: ["#ffd8a0", 3.0, 30], fill: ["#5aa0a8", 0.6], rim: ["#ffd890", 4.6], exposure: 0.52, sat: 1.06, vignette: [0.4, "#0a0a06"], bloom: [0.72, 0.55, 44], sky, camFill: 0.3 },
  hall: { hemi: ["#f4f8ff", "#7a6a5a", 1.05], key: ["#fff4e0", 3.3, 46], fill: ["#b8d0ff", 0.55], rim: ["#ffffff", 3.2], exposure: 0.52, sat: 1.1, hi: "#fff8ec", vignette: [0.24, "#1a1410"], bloom: [0.84, 0.42, 40], sky, camFill: 0.25 },
  hallLate: { hemi: ["#e8b890", "#3a3048", 0.85], key: ["#ffb878", 3.0, 28], fill: ["#8a90e0", 0.6], rim: ["#ffd8a0", 4.0], exposure: 0.48, sat: 1.08, vignette: [0.38, "#140a10"], bloom: [0.76, 0.5, 42], sky, camFill: 0.25 },
};
const cache = new Map<string, MoodPreset>();
export const moodOf = (scene: MoodName, id: string, cam: Cam): MoodPreset => {
  const k = `${scene}|${id}`;
  let m = cache.get(k);
  if (!m) {
    m = { ...build(O[scene], cam), fog: scene.startsWith("well") ? { color: "#04100f", density: 0.05 } : { color: "#000000", density: 0 } };
    cache.set(k, m);
  }
  return m;
};
