// Moods: the court by day (the library park look), the court / park at night (moonlit), the hallway, the street at
// night, the narrator's bedroom by day, Grandpa's living room at night lit by the TV.
import type { MoodPreset } from "../engine/core/moods";
import type { Cam } from "../engine/core/View";
import { blockyDay } from "../blocky/mood";
import { build, moodFor, NIGHT_SKY } from "../library/mood";
import type { Opts } from "../library/mood";

const O: Record<string, Opts> = {
  bed: { hemi: ["#fff0dc", "#8a6a4a", 1.0], key: ["#ffe2b8", 3.3, 42], fill: ["#b8c8ff", 0.5], rim: ["#fff0d0", 3.4], exposure: 0.5, sat: 1.12, hi: "#fff0d8", vignette: [0.24, "#2a1a10"], bloom: [0.82, 0.45, 40], sky: { ...blockyDay.sky }, camFill: 0.26 },
  tvroom: { hemi: ["#4a5ac0", "#1a1a30", 0.7], key: ["#9ac8ff", 2.4, 30], fill: ["#ffb060", 0.45], rim: ["#a8d8ff", 4.4], exposure: 0.5, sat: 1.05, vignette: [0.42, "#04061a"], bloom: [0.6, 0.65, 46], sky: NIGHT_SKY, camFill: 0.3 },
};
const cache = new Map<string, MoodPreset>();
export type Place = "court" | "courtNight" | "tv" | "park" | "parkDay" | "flash" | "house" | "street" | "hall" | "bed" | "homeDay" | "living";
export const moodOf = (place: Place, id: string, cam: Cam): MoodPreset => {
  const k = `${place}|${id}`;
  const hit = cache.get(k);
  if (hit) return hit;
  let m: MoodPreset;
  if (place === "court" || place === "parkDay" || place === "flash") m = moodFor("park", id, cam);
  else if (place === "house") m = moodFor("street", id, cam);
  else if (place === "courtNight" || place === "tv" || place === "park") m = moodFor("park", id, cam, true);
  else if (place === "street") m = moodFor("street", id, cam);
  else if (place === "hall") m = moodFor("hall", id, cam);
  else m = { ...build(O[place === "bed" || place === "homeDay" ? "bed" : "tvroom"], cam), fog: { color: "#000000", density: 0 } };
  cache.set(k, m);
  return m;
};
