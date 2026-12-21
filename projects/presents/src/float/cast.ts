// The cast of "Float Higher" (our own designs, in the blocky family of the skill's library): one main colour and one
// item you remember each. June (the narrator) is the only yellow; Ollie the only green.
import type { Look } from "../blocky/Blocky";
import { CAST } from "../library/characters";

/** June, the narrator: sunny yellow, a red cap with a blue brim, freckles */
export const JUNE: Look = { ...CAST.SUNNY, eyeScale: 1.26, cuffs: "#e8a010", acc: { cap: ["#e0302a", "#2a6ae0"] } };
/** Ollie, the best friend: leaf green, a long orange scarf, puffs */
export const OLLIE: Look = { ...CAST.MOSS, eyeScale: 1.24 };
/** Olivia-Grace, the most popular girl: purple, a gold crown */
export const PLUM: Look = { ...CAST.PLUM, eyeScale: 1.18, cuffs: "#ffc832" };
/** the mean kid in the insult gag: red cape */
export const RUBY: Look = { ...CAST.RUBY };
/** classmates (each one main colour) */
export const KIDS: Look[] = [CAST.NOVA, CAST.TIDE, CAST.BLOSSOM, CAST.COCO, CAST.FLINT].map((l) => ({ ...l, eyeScale: 1.15 }));
/** grown-ups on the street */
const adult = (skin: string, shirt: string, pants: string, hair: string, hs: Look["hairStyle"], print: Look["print"], extra: Partial<Look> = {}): Look => ({
  skin, shirt, pants, shoes: "#2a2a30", sole: "#f4f0e8", hair, hairStyle: hs, accent: "#ffffff", print, cheeks: "none", eyeScale: 1.0, ...extra,
});
export const LADY = adult("#d8a070", "#e8a030", "#4a3a5a", "#3a2414", "puffs", "heart", { cuffs: "#c8801a" });
export const MAN = adult("#f0c8a0", "#2a6ae0", "#2a3050", "#5a3a1a", "shaggy", "ring", { acc: { mustache: "#5a3a1a" } });
export const OWNER = adult("#8a5432", "#e8402a", "#2a3a5a", "#1a0e0a", "none", "bolt", { acc: { cap: ["#2a2a3a", "#e8402a"] } });
export const PAPER = adult("#c88a5a", "#7a4fd8", "#3a3324", "#2b1912", "shaggy", "star", { acc: { glasses: "#1a1a22" } });
export const SCALE = { kid: 1.0, adult: 1.18 };
