// The cast of "Never Sit in Seat 13" (our own designs, in the series' blocky family): one silhouette and one main colour each.
import type { Look } from "../blocky/Blocky";
import { CAST } from "../library/characters";

/** the new kid (narrator): green hoodie, an orange backpack far too big for him */
export const HERO: Look = { skin: "#e8b48a", shirt: "#3fbf5a", pants: "#2f4a8a", shoes: "#ffffff", sole: "#ff8a1f", hair: "#4a2a16", hairStyle: "shaggy", accent: "#ffffff", print: "star", cheeks: "freckles", eyeScale: 1.25, cuffs: "#2a8a40", acc: { backpack: ["#ff8a1f", "#ffd23a"] } };
/** the hero without the backpack (seated shots, the cafeteria) */
export const HERO_SIT: Look = { ...HERO, acc: undefined };
/** Mr. Hal: the big bus driver; navy cap, mustard cardigan, grey mustache */
export const HAL: Look = { skin: "#c88a5a", shirt: "#d8a030", pants: "#2a3050", shoes: "#2a2020", sole: "#1a1a1a", hair: "#9a9aa0", hairStyle: "none", accent: "#2a3a6a", print: "ring", cheeks: "none", eyeScale: 1.0, cuffs: "#a87a20", acc: { cap: ["#24306a", "#1a1a2a"], mustache: "#a0a0a8" } };
/** Leo: skinny, the red knit beanie; pale in the memories, healthy at the end */
export const LEO: Look = { skin: "#f0c8a0", shirt: "#3a8ae0", pants: "#3a3a4a", shoes: "#ffffff", sole: "#e8302a", hair: "#7a4a2a", hairStyle: "none", accent: "#ffd23a", print: "bolt", cheeks: "blush", eyeScale: 1.3, acc: { beanie: ["#d8303a", "#f4f0e8"] } };
export const LEO_PALE: Look = { ...LEO, skin: "#e8dcd0", cheeks: "none", shirt: "#7a9ac8" };
/** Mia: braids (puffs), round glasses, purple sweater */
export const MIA: Look = { skin: "#8a5432", shirt: "#8a4fd8", pants: "#2a2244", shoes: "#ffffff", sole: "#ff6ab4", hair: "#1a0e0a", hairStyle: "puffs", accent: "#ffd23a", print: "heart", cheeks: "blush", eyeScale: 1.2, acc: { glasses: "#ffd23a" } };
/** the bully: spiky look from FLINT's palette without the hard hat, a red bow-less vest */
export const BULLY: Look = { skin: "#d89a6a", shirt: "#c8282a", pants: "#2a2a3a", shoes: "#1a1a22", sole: "#ffd23a", hair: "#2b1912", hairStyle: "antennae", accent: "#1a1a1a", print: "bolt", cheeks: "none", eyeScale: 0.95 };
export const BIG1: Look = { ...CAST.SUNNY };
export const BIG2: Look = { ...CAST.COCO };
export const EXTRAS: Look[] = [CAST.NOVA, CAST.MOSS, CAST.BLOSSOM, CAST.TIDE, CAST.PLUM, CAST.RUBY];
