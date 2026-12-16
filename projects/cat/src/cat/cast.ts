// The cast of "Not Today, Mother" (our own designs): Mother (a pink sweater by day, starry pyjamas at night), the
// cat (kitty.tsx: a grey tabby, the narrator) and the dog (dog.tsx: golden, delighted by everything).
import type { Look } from "../blocky/Blocky";

const mother = (shirt: string, pants: string, print: Look["print"], extra: Partial<Look> = {}): Look => ({
  skin: "#e6ad7e", shirt, pants, shoes: "#f4f0e8", sole: "#e86a8a", hair: "#5a2e1a", hairStyle: "puffs", accent: "#ffd23a",
  print, cheeks: "blush", eyeScale: 1.12, ...extra,
});
/** Mother by day: a soft pink sweater with a heart, blue jeans, slippers */
export const MOTHER: Look = mother("#f07a9a", "#3a5a9a", "heart", { cuffs: "#ffd0dc" });
/** Mother at night: blue pyjamas with a star */
export const MOTHER_PJ: Look = mother("#6a8ae0", "#6a8ae0", "star", { cuffs: "#c8d8ff", shoes: "#6a8ae0", sole: "#6a8ae0" });
export const ADULT = 1.18;
