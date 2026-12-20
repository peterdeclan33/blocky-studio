// Moods of "I Got the Moon": the plaza and park by day, the plaza / backyard at night (moonlit), the bathroom and the
// living room (warm indoor), the bedroom at night (lit by the moon outside), the hallway, the sky, the giant's room.
import type { MoodPreset } from "../engine/core/moods";
import type { Cam } from "../engine/core/View";
import { blockyDay } from "../blocky/mood";
import { build, moodFor, NIGHT_SKY } from "../library/mood";
import type { Opts } from "../library/mood";

const O: Record<string, Opts> = {
  indoor: { hemi: ["#fff0dc", "#8a6a4a", 1.0], key: ["#ffe2b8", 3.3, 42], fill: ["#b8c8ff", 0.5], rim: ["#fff0d0", 3.4], exposure: 0.5, sat: 1.12, hi: "#fff0d8", vignette: [0.24, "#2a1a10"], bloom: [0.82, 0.45, 40], sky: { ...blockyDay.sky }, camFill: 0.26 },
  moonroom: { hemi: ["#8a9ad8", "#2a2a40", 0.8], key: ["#fff2c8", 3.0, 30], fill: ["#6a7ad8", 0.45], rim: ["#fff2c8", 4.4], exposure: 0.55, sat: 1.08, vignette: [0.38, "#06081a"], bloom: [0.6, 0.65, 46], sky: NIGHT_SKY, camFill: 0.3 },
  giant: { hemi: ["#fff0f4", "#a87a5a", 1.1], key: ["#fff0d8", 3.4, 40], fill: ["#d8c8ff", 0.6], rim: ["#ffe0f0", 3.0], exposure: 0.52, sat: 1.15, hi: "#fff0e8", vignette: [0.22, "#3a1a20"], bloom: [0.82, 0.45, 40], sky: { ...blockyDay.sky }, camFill: 0.28 },
};
const cache = new Map<string, MoodPreset>();
export type Place = "plaza" | "plazaNight" | "parkDay" | "yard" | "bath" | "homeDay" | "bedNight" | "hall" | "sky" | "giant";
export const moodOf = (place: Place, id: string, cam: Cam): MoodPreset => {
  const k = `${place}|${id}`;
  const hit = cache.get(k);
  if (hit) return hit;
  let m: MoodPreset;
  if (place === "plaza" || place === "parkDay" || place === "sky") m = moodFor("park", id, cam);
  else if (place === "plazaNight") m = moodFor("park", id, cam, true);
  else if (place === "yard") m = moodFor("street", id, cam);
  else if (place === "hall") m = moodFor("hall", id, cam);
  else m = { ...build(O[place === "bedNight" ? "moonroom" : place === "giant" ? "giant" : "indoor"], cam), fog: { color: "#000000", density: 0 } };
  cache.set(k, m);
  return m;
};
