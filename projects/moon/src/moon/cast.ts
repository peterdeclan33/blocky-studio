// The cast of "I Got the Moon" (our own designs in the blocky family): the kid (lime 1, backwards cap), Dad (a towel
// round his neck), the sister (pink hoodie, two puffs), Grandma Rose and the mayor from the town shorts, the townsfolk,
// and the giant girl in the sky (a party hat).
import type { Look } from "../blocky/Blocky";
import { GRANDMA, MAYOR, ME } from "../juice/cast";

export const KID: Look = ME;
export const DAD: Look = { skin: "#c98a5e", shirt: "#3a8a5a", pants: "#3a4a6a", shoes: "#3a2a1a", sole: "#1a1a1a", hair: "#2a1a10", hairStyle: "shaggy", accent: "#ffffff", print: "none", cheeks: "none", belt: "#1a1a22", acc: { scarf: "#ffffff", mustache: "#2a1a10" } };
export const SIS: Look = { skin: "#c98a5e", shirt: "#ff6ab0", pants: "#4a5aa8", shoes: "#ffffff", sole: "#ff6ab0", hair: "#2a1a10", hairStyle: "puffs", accent: "#ffd23a", print: "heart", cheeks: "freckles", eyeScale: 1.2 };
export { GRANDMA, MAYOR };
/** the giant girl up there: a party hat (a crown in party colours), purple hoodie */
export const GIRL: Look = { skin: "#e6ad7e", shirt: "#8a5ad8", pants: "#3a3a6a", shoes: "#ffffff", sole: "#8a5ad8", hair: "#c84a1a", hairStyle: "puffs", accent: "#ffd23a", print: "heart", cheeks: "blush", eyeScale: 1.25, acc: { crown: "#ffd23a" } };
const T = (skin: string, shirt: string, hair: string, hairStyle: Look["hairStyle"], pants = "#3a4a6a"): Look => ({ skin, shirt, pants, shoes: "#f4f4f2", sole: "#2a2a3a", hair, hairStyle, accent: "#ffffff", print: "none", cheeks: "none" });
export const TOWN: Look[] = [
  T("#f1c393", "#3a8aff", "#2b1912", "shaggy"), T("#8a5a3a", "#ffd23a", "#1a0e0a", "puffs"), T("#e6ad7e", "#e8402a", "#c84a1a", "shaggy", "#2a2a3a"),
  T("#5a3420", "#3fae4a", "#1a0e0a", "none"), T("#f6d0a8", "#ff8ab0", "#ffd060", "puffs", "#5a4a3a"), T("#c88a5a", "#6ad0c0", "#4a2a18", "shaggy"),
];
export const S = { kid: 0.8, sis: 0.9, adult: 1.18, gr: 0.95 };
