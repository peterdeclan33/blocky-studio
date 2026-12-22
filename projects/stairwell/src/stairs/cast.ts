// The cast of "Don't Take The Back Stairs" (our own designs, in the library's blocky family).
import type { Look } from "../blocky/Blocky";
import { CAST } from "../library/characters";

/** Theo, the narrator: neat hair, glasses, navy top, and the orange hall-monitor sash that pops in the teal stairwell */
export const THEO: Look = {
  skin: "#c88a5a", shirt: "#2b3f8c", pants: "#c8a878", shoes: "#f4f4f2", sole: "#ff8a1f", hair: "#1e1410", hairStyle: "shaggy",
  accent: "#2b3f8c", print: "ring", cheeks: "none", eyeScale: 1.24, belt: "#3a2a1a", cuffs: "#e8ecff", acc: { sash: "#ff8a1f", glasses: "#1a1a22" },
};
/** Benji, the best friend who never listens: red top, backwards green cap, freckles */
export const BENJI: Look = {
  skin: "#f6d0a8", shirt: "#e0303a", pants: "#2f63c9", shoes: "#ffd23a", sole: "#ffffff", hair: "#e07020", hairStyle: "none",
  accent: "#ffd23a", print: "star", cheeks: "freckles", eyeScale: 1.24, cuffs: "#ffd23a", acc: { cap: ["#3fae4a", "#2a7a34"], capBack: true, crop: "#e07020" },
};
/** Roxy, the girl from 1985: pink and turquoise, big puffs, striped cuffs. Skates and lunchbox are props */
export const ROXY: Look = {
  skin: "#8a5432", shirt: "#ff5aa8", pants: "#28c8c0", shoes: "#ffffff", sole: "#ff5aa8", hair: "#1a0e0a", hairStyle: "puffs",
  accent: "#ffe14a", print: "bolt", cheeks: "blush", eyeScale: 1.28, belt: "#ffe14a", cuffs: "#ffe14a", acc: { headphones: ["#ffe14a", "#8a4fd8"] },
};
export const KIDS: Look[] = [CAST.NOVA, CAST.COCO, CAST.BLOSSOM, CAST.FLINT, CAST.MOSS, CAST.SUNNY].map((l) => ({ ...l, eyeScale: 1.15 }));
