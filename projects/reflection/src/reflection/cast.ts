// The cast of "The Reflection" (our own designs, in the blocky family of the skill's library).
// Mira (the narrator, 10): teal top, a side ponytail (one-sided, like the bolt), a red school bag on one shoulder, a white lightning bolt on her chest. The
// bolt and the bag are deliberately one-sided, so her reflection is visibly FLIPPED: the bolt points the other
// way and the bag hangs from the other shoulder. That is how you tell which one is which.
import type { Look } from "../blocky/Blocky";
import { CAST } from "../library/characters";

export const MIRA: Look = {
  skin: "#f1c393", shirt: "#1fb5a0", pants: "#2a3050", shoes: "#ffffff", sole: "#ffb020", hair: "#5a3018", hairStyle: "sidetail",
  accent: "#ffb020", print: "bolt", cheeks: "freckles", eyeScale: 1.24, belt: "#2a2a3a", cuffs: "#ffb020",
  acc: { bag: "#e0303a" },
};
/** the reflection: the same girl, a shade colder and paler (you only notice when they stand side by side) */
export const REFLECTION: Look = { ...MIRA, skin: "#e8c0a0", shirt: "#1aa8a8", cuffs: "#e8a828", sole: "#e8a828", acc: { bag: "#c82838" } };

const adult = (skin: string, shirt: string, pants: string, hair: string, hs: Look["hairStyle"], print: Look["print"], extra: Partial<Look> = {}): Look => ({
  skin, shirt, pants, shoes: "#2a2a30", sole: "#f4f0e8", hair, hairStyle: hs, accent: "#ffffff", print, cheeks: "none", eyeScale: 1.05, belt: "#2a2a3a", ...extra,
});
/** Mom: warm coral, puffs, an apron (she cooks the dinner Mira has to watch) */
export const MOM: Look = adult("#f1c393", "#ff6a5a", "#3a3a4a", "#3a2416", "puffs", "heart", { cuffs: "#ffc0b0", acc: { apron: "#f4f0e8" } });
/** Dad: navy, glasses, a mustache */
export const DAD: Look = adult("#f1c393", "#2f4a9a", "#3a3328", "#3a2416", "shaggy", "ring", { cuffs: "#9fb8ff", acc: { glasses: "#1a1a22", mustache: "#3a2416" } });
/** the teacher (grades) and the photographer (picture day) */
export const TEACHER: Look = adult("#8a5432", "#8a4fd8", "#2a2244", "#1a0e0a", "puffs", "star", { cuffs: "#c8a0ff", acc: { glasses: "#c8a040" } });
export const PHOTOGRAPHER: Look = adult("#c88a5a", "#3a3a44", "#2a2a30", "#1a0e0a", "none", "ring", { accent: "#ffd23a", acc: { cap: ["#e0303a", "#ffd23a"] } });
/** classmates */
export const KIDS: Look[] = [CAST.NOVA, CAST.COCO, CAST.BLOSSOM, CAST.FLINT, CAST.SUNNY].map((l) => ({ ...l, eyeScale: 1.15 }));
export const SCALE = { kid: 1.0, adult: 1.18 };

/** Mira at home in pyjamas (sky-blue, stars, no bag): the lazy half of the deal */
export const MIRA_PJ: Look = { ...MIRA, shirt: "#9ac8f0", pants: "#7ab0e0", print: "star", accent: "#ffffff", shoes: "#f4f0e6", sole: "#e8d8c8", cuffs: "#ffffff", belt: "#7ab0e0", acc: {} };
const mixHex = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
};
/** a kid's reflection out in the world: paler, a little colder */
export const paler = (l: Look): Look => ({ ...l, skin: mixHex(l.skin, "#e8e4ec", 0.35), shirt: mixHex(l.shirt, "#c8d8e0", 0.18) });
export const REFL_KIDS: Look[] = KIDS.map(paler);
