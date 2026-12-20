// The cast of the LeBron town short (our own designs, the blocky family of the cat short): one saturated main colour
// and one signature item each. The town team plays in red, every kid wears 23; the narrator wears lime number 1 and is
// the smallest kid in school; Riverside plays in teal.
import type { Look } from "../blocky/Blocky";

const kit = (o: Partial<Look>): Look => ({
  skin: "#e2b48c", shirt: "#e0302a", pants: "#e0302a", shoes: "#ffffff", sole: "#1a1a22", hair: "#2b1912", hairStyle: "shaggy",
  accent: "#ffffff", print: "num:23", numEdge: "#7a1010", cheeks: "none", sleeveless: true, shorts: true, ...o,
});
/** the narrator: lime number 1 (it was on sale), a backwards cap, the smallest kid in school */
export const ME: Look = kit({ skin: "#c98a5e", shirt: "#8fd13a", pants: "#2a3050", print: "num:1", numEdge: "#2a5a10", sole: "#8fd13a", hairStyle: "none", cheeks: "freckles", eyeScale: 1.3, acc: { cap: ["#2a3050", "#8fd13a"], capBack: true } });
/** Jax: the best dunk in town; tall, a blond mop, gold shoes */
export const JAX: Look = kit({ skin: "#e8bc94", hair: "#f2c63a", hairStyle: "shaggy", shoes: "#ffc832", sole: "#e0302a", eyeScale: 1.05 });
/** Theo: the long shot; headphones */
export const THEO: Look = kit({ skin: "#8a5a3a", hair: "#1a0e0a", hairStyle: "puffs", acc: { headphones: ["#1a1a22", "#e0302a"] } });
/** Mo: the dunk that landed on the coach; a white beanie */
export const MO: Look = kit({ skin: "#f0d0b0", hairStyle: "none", cheeks: "blush", acc: { beanie: ["#f4f4f2", "#e0302a"] } });
/** Grandpa: a brown cardigan, round glasses, a white mustache */
export const GRANDPA: Look = { skin: "#b98562", shirt: "#9a6a3a", pants: "#4a4440", shoes: "#3a2a1a", sole: "#1a1a1a", hair: "#e4e4e0", hairStyle: "shaggy", accent: "#f2d8a8", print: "none", cheeks: "none", belt: "#3a2a1a", cuffs: "#f2d8a8", acc: { glasses: "#2a2a2a", mustache: "#f4f4f2" } };
/** Coach: navy, a cap and a whistle */
export const COACH: Look = { skin: "#d9a27a", shirt: "#2a3a7a", pants: "#5a5a64", shoes: "#f4f4f2", sole: "#2a3a7a", hair: "#3a2a20", hairStyle: "none", accent: "#ffffff", print: "bolt", cheeks: "none", belt: "#1a1a22", acc: { cap: ["#2a3a7a", "#ffffff"] } };
/** a mum with a baby who says "LeBron" first */
export const MUM: Look = { skin: "#f0d0b0", shirt: "#e0302a", pants: "#3a5a9a", shoes: "#ffffff", sole: "#e0302a", hair: "#5a2e1a", hairStyle: "puffs", accent: "#ffffff", print: "num:23", numEdge: "#7a1010", cheeks: "blush", acc: { flower: ["#ffffff", "#ffd23a"] } };
export const BABY: Look = { skin: "#f6d6b8", shirt: "#e0302a", pants: "#e0302a", shoes: "#ffffff", sole: "#ffffff", hair: "#5a2e1a", hairStyle: "none", accent: "#ffffff", print: "num:23", numEdge: "#7a1010", cheeks: "blush", eyeScale: 1.45 };
/** Riverside: teal, white numbers */
const riv = (o: Partial<Look>): Look => kit({ shirt: "#18b0a8", pants: "#18b0a8", numEdge: "#0a4a46", sole: "#18b0a8", ...o });
export const RIV_A: Look = riv({ skin: "#b98562", print: "num:7", hairStyle: "puffs", hair: "#1a0e0a", acc: { goggles: ["#1a1a22", "#9fe8ff"] } });
export const RIV_B: Look = riv({ skin: "#6a3e24", print: "num:12", hairStyle: "none", shoes: "#1a1a22" });
export const RIV_C: Look = riv({ skin: "#f1c393", print: "num:4", hair: "#c84a1a", hairStyle: "shaggy" });
/** the old stone statue in the square: one stone colour, eyes closed */
const STONE = "#cfc9bd";
export const STATUE: Look = { skin: STONE, shirt: "#c8c2b6", pants: "#c4beb2", shoes: "#bab4a8", sole: "#b0aa9e", hair: "#c2bcb0", hairStyle: "shaggy", accent: "#c8c2b6", print: "none", cheeks: "none", sleeveless: true, shorts: true };
/** town fans: red 23s, mixed skin and hair */
export const FANS: Look[] = ([
  ["#f1c393", "#2b1912", "shaggy"], ["#8a5a3a", "#1a0e0a", "puffs"], ["#e6ad7e", "#c84a1a", "shaggy"],
  ["#5a3420", "#1a0e0a", "none"], ["#f6d0a8", "#ffd060", "puffs"], ["#c88a5a", "#4a2a18", "shaggy"],
] as const).map(([skin, hair, hairStyle], i) => kit({ skin, hair, hairStyle, sleeveless: i % 2 === 0, shorts: false, pants: ["#3a5a9a", "#2a2a3a", "#5a4a3a"][i % 3] }));

/** heights (the family is one size; scale sets who is tall) */
export const SIZE = { me: 0.8, kid: 1.0, jax: 1.1, mo: 1.05, adult: 1.18, baby: 0.42, statue: 1.15 };
/** the narrator after the video: the full red 23 kit (the backwards cap stays) */
export const ME_JERSEY: Look = { ...ME, shirt: "#e0302a", print: "num:23", numEdge: "#7a1010" };
export const ME_BAND: Look = { ...ME_JERSEY, headband: "#ffffff" };
export const ME_BANDS: Look = { ...ME_BAND, bands: "#ffffff" };
export const ME23: Look = { ...ME_BANDS, pants: "#e0302a", socks: "#ffffff" };
/** on the TV: a pro in red 23 (only ever seen from behind or far), his teammate, and the defenders */
export const PRO: Look = kit({ skin: "#7a4a2e", hairStyle: "none", headband: "#ffffff", bands: "#ffffff", socks: "#ffffff" });
export const MATE: Look = kit({ skin: "#e6ad7e", hair: "#3a2a1a", print: "num:8" });
export const DEF: Look = riv({ skin: "#c88a5a", print: "num:5", hairStyle: "shaggy", hair: "#1a0e0a" });

// ------------------------------------------------------------------ The Juice Box (our own designs in the same family)
/** LeBron in this town: tall, the red 23 kit, white headband and wristbands, a short dark beard line (mustache) */
export const LEBRON: Look = kit({ skin: "#7a4a2e", hairStyle: "none", headband: "#ffffff", bands: "#ffffff", socks: "#ffffff", eyeScale: 1.0 });
/** LeBron in second grade: the same kit, no headband yet, big eyes */
export const LIL_BRON: Look = kit({ skin: "#7a4a2e", hairStyle: "none", eyeScale: 1.4, cheeks: "blush" });
/** me in second grade: the lime 1 (it was always on sale), the backwards cap */
export const LIL_ME: Look = { ...ME, eyeScale: 1.45 };
/** the mailman: a blue shirt, a blue cap, a mail bag */
export const MAILMAN: Look = { skin: "#d9a27a", shirt: "#3a6ad0", pants: "#2a3050", shoes: "#1a1a22", sole: "#3a3a44", hair: "#3a2a20", hairStyle: "none", accent: "#ffd23a", print: "none", cheeks: "none", belt: "#1a1a22", acc: { cap: ["#3a6ad0", "#1a2a6a"], bag: "#8a5a2a", mustache: "#3a2a20" } };
/** the mayor: a black top hat with a red band, a purple suit, a bow tie */
export const MAYOR: Look = { skin: "#f0c8a0", shirt: "#6a3ab0", pants: "#2a1a4a", shoes: "#1a1a22", sole: "#1a1a22", hair: "#d8d8d0", hairStyle: "none", accent: "#ffd23a", print: "none", cheeks: "blush", cuffs: "#ffffff", acc: { hat: ["#1a1a22", "#e0302a"], bowtie: "#ffd23a" } };
/** Grandma Rose: grey puffs, round glasses, a rose-pink cardigan, a flower */
export const GRANDMA: Look = { skin: "#e6b896", shirt: "#f07aa0", pants: "#6a5a8a", shoes: "#f4f0e8", sole: "#8a6a52", hair: "#d8d6d2", hairStyle: "puffs", accent: "#ffffff", print: "heart", cheeks: "blush", cuffs: "#ffd0dc", acc: { glasses: "#2a2a2a", flower: ["#ff3a6a", "#ffd23a"] } };
/** Mother (the cat videos): a pink sweater with a heart */
export const MOTHER: Look = { skin: "#e6ad7e", shirt: "#f07a9a", pants: "#3a5a9a", shoes: "#f4f0e8", sole: "#8a6a52", hair: "#5a2e1a", hairStyle: "puffs", accent: "#ffd23a", print: "heart", cheeks: "blush", eyeScale: 1.12, cuffs: "#ffd0dc" };
export const S_LB = 1.32, S_LIL_LB = 0.62, S_LIL_ME = 0.52;
