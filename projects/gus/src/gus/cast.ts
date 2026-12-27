// The cast of "Your Imaginary Friend Retires". One main colour and one silhouette each. The quiet clue: Mom and the
// sister have Gus's purple skin, and the narrator (sky blue, a "?" on his shirt) looks like nobody else in the house.
import type { Look } from "../blocky/Blocky";
import { CAST } from "../library/characters";
/** the narrator: the kid nobody remembers */
export const KID: Look = { skin: "#f0c090", shirt: "#3f9cf0", pants: "#c89a5a", shoes: "#ffffff", sole: "#3f9cf0", hair: "#6a3a1c", hairStyle: "shaggy", accent: "#ffffff", print: "who", cheeks: "freckles", eyeScale: 1.28, cuffs: "#ffffff" };
export const KID_HAT: Look = { ...KID, hairStyle: "none", acc: { party: ["#ff4f7a", "#ffd23a"] } };
/** Gus: nine feet of purple, cream horns, a school satchel (he is the one who goes to school) */
export const GUS: Look = { skin: "#9a5cf0", shirt: "#8444e0", pants: "#7238c8", shoes: "#5a2aa8", sole: "#4a2090", hair: "#8444e0", hairStyle: "none", accent: "#ffffff", print: "none", cheeks: "blush", eyeScale: 1.36, eyes: [[-0.24, -0.02, 0.88], [0.24, -0.02, 0.88], [0, 0.225, 0.68]], fangs: 1, acc: { oddHorns: "#ffe9b8", belly: "#d4b0ff", bellyMouth: true, tinyArms: "#b07cf4", tail: ["#8444e0", "#ff8a1f"], satchel: "#ff8a1f" } };
export const GUS_HAT: Look = { ...GUS, acc: { ...GUS.acc, party: ["#ff4f7a", "#ffd23a"] } };
export const MOM: Look = { skin: "#c9a2f2", shirt: "#1f9e86", pants: "#34406a", shoes: "#f4f0e8", sole: "#8a6a52", hair: "#5c2f9c", hairStyle: "puffs", accent: "#ffd23a", print: "heart", cheeks: "blush", eyeScale: 1.1, cuffs: "#a8e8d8" };
export const SISTER: Look = { skin: "#c9a2f2", shirt: "#ffb52a", pants: "#5a3fc8", shoes: "#ffffff", sole: "#ff7a1a", hair: "#7a48c8", hairStyle: "puffs", accent: "#ffffff", print: "star", cheeks: "freckles", eyeScale: 1.25, cuffs: "#ffffff" };
export const GIRL: Look = { skin: "#8a5432", shirt: "#ff5f6e", pants: "#ffffff", shoes: "#ffd23a", sole: "#ff5f6e", hair: "#22120c", hairStyle: "puffs", accent: "#ffd23a", print: "heart", cheeks: "blush", eyeScale: 1.4, cuffs: "#ffffff", gap: true };
export const DRIVER: Look = { skin: "#d8a070", shirt: "#24407a", pants: "#1c2440", shoes: "#1a1a22", sole: "#0f0f16", hair: "#8a8a92", hairStyle: "none", accent: "#ffd23a", print: "none", cheeks: "none", eyeScale: 1.0, belt: "#1a1a22", cuffs: "#ffd23a", acc: { cap: ["#24407a", "#12203f"], mustache: "#b8b8c0" } };
export const DRAGON: Look = { skin: "#4fc46a", shirt: "#37a856", pants: "#2c8c46", shoes: "#237a3a", sole: "#ffd23a", hair: "#37a856", hairStyle: "none", accent: "#ffd23a", print: "none", cheeks: "blush", eyeScale: 1.25, fangs: 2, acc: { horns: "#fff0c8", belly: "#d8f4a0", spikes: "#ff9a2a", wings: "#ff9a2a", head2: { skin: "#ffb03a", shirt: "", pants: "", shoes: "", sole: "", hair: "", hairStyle: "none", accent: "", print: "none", cheeks: "none", eyeScale: 1.25, eyes: [[0, 0.07, 1.3]], fangs: 1, acc: { horns: "#4fc46a", hornS: 0.7 } } } };
export const ROBOT: Look = { skin: "#b8c4d4", shirt: "#8796ac", pants: "#5c687c", shoes: "#3a4454", sole: "#ff4a3a", hair: "#5c687c", hairStyle: "antenna1", accent: "#ff4a3a", print: "none", cheeks: "none", eyeScale: 1.3, eyes: [[0, 0.1, 1.35]], acc: { fishbowl: "#5fd8ff" } };
export const TEACHER: Look = { skin: "#f0c8a0", shirt: "#e0503a", pants: "#4a3a5a", shoes: "#2a2a30", sole: "#f4f0e8", hair: "#a83a1a", hairStyle: "puffs", accent: "#ffffff", print: "bow", cheeks: "blush", eyeScale: 1.05, acc: { glasses: "#1a1a22" } };
export const MOVER: Look = { ...CAST.FLINT, print: "none", eyeScale: 1.1 };
export const NEIGHBOR: Look = { skin: "#f0c8a0", shirt: "#3aa060", pants: "#3a3324", shoes: "#2a2a30", sole: "#f4f0e8", hair: "#5a3a1a", hairStyle: "none", accent: "#ffffff", print: "none", cheeks: "none", eyeScale: 1.0, acc: { hat: ["#8a5a32", "#ffd23a"], mustache: "#5a3a1a" } };
export const LADY: Look = { skin: "#8a5432", shirt: "#e8a030", pants: "#4a3a5a", shoes: "#2a2a30", sole: "#f4f0e8", hair: "#2a1610", hairStyle: "puffs", accent: "#ffffff", print: "heart", cheeks: "none", eyeScale: 1.05 };
export const C1: Look = { ...CAST.RUBY, eyeScale: 1.2 };
export const C2: Look = { ...CAST.TIDE, eyeScale: 1.2 };
export const C3: Look = { ...CAST.COCO, eyeScale: 1.2 };
export const NEWKID: Look = { ...CAST.SUNNY, shirt: "#9ad04a", acc: { cap: ["#9ad04a", "#3a7a2a"] }, eyeScale: 1.25 };
export const S = { kid: 1, gus: 1.86, adult: 1.18, girl: 0.8 };
