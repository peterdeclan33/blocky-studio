// The cast of "Presents Make You Older" (our own designs, in the blocky family of the skill's library): one saturated
// main colour and one item you remember each. Wren (the narrator) is the only red; Grandpa the only mustard, and he
// keeps his mustard cardigan through all four ages so he reads as the same man while his beard and hair change.
import type { Look } from "../blocky/Blocky";
import { CAST } from "../library/characters";

/** Wren, the narrator (10): Christmas red, a green knit beanie with a red pompom, freckles */
export const WREN: Look = {
  skin: "#f1c393", shirt: "#e0303a", pants: "#2a3050", shoes: "#ffffff", sole: "#3fae4a", hair: "#7a3a1a", hairStyle: "none",
  accent: "#ffffff", print: "star", cheeks: "freckles", eyeScale: 1.26, belt: "#2a2a3a", cuffs: "#ffffff", acc: { beanie: ["#2f9a4a", "#e0303a"] },
};

/** Grandpa at four ages. Mustard cardigan with a red ribbon bow, brown belt, tiny round glasses; the beard is the age gauge. */
export const grandpaAt = (hair: string, beardLen: number, extra: Partial<Look> = {}): Look => ({
  skin: "#e6ad7e", shirt: "#e0a020", pants: "#4a4038", shoes: "#5a3a22", sole: "#2a1a10", hair, hairStyle: "none",
  accent: "#e0303a", print: "bow", cheeks: "none", eyeScale: 1.0, belt: "#5a3a1a", cuffs: "#b87a10",
  acc: { glasses: "#2a2a30", mustache: hair, beard: [hair, beardLen] }, ...extra,
});
/** about 150: white, beard to his chest (most of the film) */
export const GRANDPA: Look = grandpaAt("#f2f0ea", 1.3);
/** after "Rip. Rip. Rip.": white, beard to his knees */
export const GRANDPA_KNEES: Look = grandpaAt("#f2f0ea", 3.0);
/** after the mug: grey */
export const GRANDPA_GREY: Look = grandpaAt("#9a9a9e", 1.6);
/** after the birdhouse, "about 80": brown, short beard */
export const GRANDPA_80: Look = grandpaAt("#6a4428", 0.5, { hairStyle: "shaggy" });

const adult = (skin: string, shirt: string, pants: string, hair: string, hs: Look["hairStyle"], print: Look["print"], extra: Partial<Look> = {}): Look => ({
  skin, shirt, pants, shoes: "#2a2a30", sole: "#f4f0e8", hair, hairStyle: hs, accent: "#ffffff", print, cheeks: "none", eyeScale: 1.05, belt: "#2a2a3a", ...extra,
});
/** Mom: blue, heart */
export const MOM: Look = adult("#e6ad7e", "#2f7de8", "#3a3a4a", "#4a2614", "puffs", "heart", { cuffs: "#9fd0ff" });
/** Dad: leaf green, a hat with a band, a shoulder bag (he runs to the shop) */
export const DAD: Look = adult("#e6ad7e", "#3fae4a", "#2a3050", "#3a2416", "shaggy", "bolt", { cuffs: "#a8e0a0", acc: { hat: ["#3a3f58", "#e0303a"], bag: "#c87a3a" } });
/** the doctor: white coat, teal cuffs, glasses, a black doctor's bag */
export const DOCTOR: Look = adult("#8a5432", "#f4f4f2", "#2a3a5a", "#1a0e0a", "none", "ring", { accent: "#18b0a8", cuffs: "#18b0a8", acc: { glasses: "#1a1a22", bag: "#1a1a22" } });
/** Mrs. Pell, the neighbour who knits: purple, white puffs, gold glasses, a long pink scarf */
export const MRS_PELL: Look = adult("#f0c8a0", "#8a4fd8", "#3a2a4a", "#f2f0ea", "puffs", "heart", { cuffs: "#c8a0ff", acc: { glasses: "#c8a040", scarf: "#ff6ab4" } });
/** Ruby, the neighbour girl who bakes: pink, a flower */
export const RUBY: Look = { ...CAST.BLOSSOM, skin: "#a7663c", hair: "#2b1912", eyeScale: 1.2, acc: { flower: ["#ffffff", "#ffc61a"] } };
/** schoolkids who call her Lumpy */
export const KIDS: Look[] = [CAST.NOVA, CAST.TIDE, CAST.COCO, CAST.FLINT].map((l) => ({ ...l, eyeScale: 1.15 }));
export const SCALE = { kid: 1.0, adult: 1.18 };
export const WHITE = "#f2f0ea", GREY = "#9a9a9e", BROWN = "#6a4428";
/** the neighbour on the street in the opening (his beard grows when he opens a present) */
export const NEIGHBOUR = (beard: number, hair: string): Look => ({
  skin: "#c88a5a", shirt: "#18b0a8", pants: "#2a3a48", shoes: "#2a2a30", sole: "#f4f0e8", hair, hairStyle: "shaggy", accent: "#ffffff",
  print: "ring", cheeks: "none", eyeScale: 1.05, belt: "#2a2a3a", cuffs: "#ff7a1a", acc: beard > 0.05 ? { beard: [hair, beard], mustache: hair } : { mustache: hair },
});
/** the baby: tiny, yellow, a bow */
export const BABY: Look = { ...CAST.SUNNY, acc: { bowtie: "#ff6ab4" }, eyeScale: 1.4 };
