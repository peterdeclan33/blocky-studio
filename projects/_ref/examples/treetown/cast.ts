// The cast of "In This Town, Everyone Grew on a Tree" (our own designs, in the series' blocky family): one silhouette
// and one main colour each. Everyone in town has leaves sprouting from their head; the hero (Max) has none.
import type { Look } from "../blocky/Blocky";

const LEAF = "#4fb83a";
const AUTUMN = "#ff8a1f";
/** Max (narrator): the shortest kid, a red cap, a yellow hoodie, no leaves */
export const HERO: Look = { skin: "#f0c090", shirt: "#ffc61a", pants: "#2f4a8a", shoes: "#ffffff", sole: "#e8302a", hair: "#6a3a1a", hairStyle: "none", accent: "#e8302a", print: "star", cheeks: "freckles", eyeScale: 1.28, cuffs: "#e8a010", acc: { cap: ["#e0302a", "#b82020"] } };
/** Mom: green cardigan, leafy bun */
export const MOM: Look = { skin: "#d8a070", shirt: "#3aa86a", pants: "#4a3a5a", shoes: "#f4f0e8", sole: "#e86aa0", hair: "#3a2414", hairStyle: "none", accent: "#ffffff", print: "heart", cheeks: "blush", eyeScale: 1.08, cuffs: "#2a8a54", acc: { leaves: [LEAF, 5] } };
/** Dad: plaid-red flannel, a bushy mustache, big leafy top */
export const DAD: Look = { skin: "#d8a070", shirt: "#c83a2a", pants: "#2a3a5a", shoes: "#3a2a20", sole: "#1a1a1a", hair: "#3a2414", hairStyle: "none", accent: "#f4e0b0", print: "ring", cheeks: "none", eyeScale: 1.0, cuffs: "#8a2a1a", acc: { leaves: ["#3f9a30", 7], mustache: "#3a2414" } };
/** Pip, the best friend: blue overalls look, lots of leaves (sheds every November) */
export const PIP: Look = { skin: "#a8683c", shirt: "#2f8ae8", pants: "#24306a", shoes: "#ffffff", sole: "#ffd23a", hair: "#1a0e0a", hairStyle: "none", accent: "#ffd23a", print: "bolt", cheeks: "blush", eyeScale: 1.22, acc: { leaves: [LEAF, 7] } };
export const PIP_FALL: Look = { ...PIP, acc: { leaves: [AUTUMN, 7] } };
export const PIP_BALD: Look = { ...PIP, acc: { leaves: [AUTUMN, 1] } };
/** Kevin: tall, deadpan, a brown vest, stands like a tree */
export const KEVIN: Look = { skin: "#f0c8a0", shirt: "#8a5a2a", pants: "#3a3a2a", shoes: "#2a2a2a", sole: "#5a3a1a", hair: "#c87a2a", hairStyle: "none", accent: "#f4e0b0", print: "ring", cheeks: "none", eyeScale: 0.92, acc: { leaves: ["#3f9a30", 6], glasses: "#2a2a2a" } };
/** Ivy, the classmate who tucks a leaf behind her ear / sighs in the sun */
export const IVY: Look = { skin: "#8a5432", shirt: "#e84a9a", pants: "#3a2a5a", shoes: "#ffffff", sole: "#2fd0bd", hair: "#1a0e0a", hairStyle: "none", accent: "#ffd23a", print: "heart", cheeks: "blush", eyeScale: 1.25, acc: { leaves: [LEAF, 6] } };
export const IVY_FALL: Look = { ...IVY, acc: { leaves: [AUTUMN, 6] } };
/** classmates and neighbours (all leafy) */
const kid = (skin: string, shirt: string, pants: string, sole: string, print: Look["print"], n: number): Look => ({ skin, shirt, pants, shoes: "#ffffff", sole, hair: "#2b1912", hairStyle: "none", accent: "#ffffff", print, cheeks: "blush", eyeScale: 1.18, acc: { leaves: [LEAF, n] } });
export const KIDS: Look[] = [
  kid("#f1c393", "#7a4fd8", "#2a2244", "#ff6ab4", "star", 5),
  kid("#c88a5a", "#2fb7a8", "#24306a", "#ffd23a", "bolt", 6),
  kid("#f0d0b0", "#ff8a1f", "#3a3a4a", "#2f8ae8", "heart", 4),
  kid("#8a5432", "#e8402a", "#2a3050", "#ffffff", "ring", 6),
  kid("#e8b48a", "#3fbf5a", "#4a3a2a", "#ff8a1f", "star", 5),
  kid("#a7663c", "#ffd23a", "#2f63c9", "#e8402a", "bow", 5),
];
export const fall = (l: Look): Look => ({ ...l, acc: { ...l.acc, leaves: [AUTUMN, l.acc?.leaves?.[1] ?? 5] } });
export const ADULTS: Look[] = [
  { ...DAD, shirt: "#2a6ae0", acc: { leaves: [LEAF, 6] } },
  { ...MOM, shirt: "#e8a030", acc: { leaves: [LEAF, 5] } },
  { ...MOM, skin: "#8a5432", shirt: "#8a4fd8", acc: { leaves: ["#3f9a30", 6] } },
];
export const BABY: Look = { ...HERO, acc: undefined, shirt: "#f4f0e8", pants: "#f4f0e8", cuffs: undefined, print: "star" };
