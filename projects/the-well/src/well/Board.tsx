// The Well Keeps Throwing Me Back: the storyboard. One frame per shot (frame number = shot index).
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import type { Held, Look } from "../blocky/Blocky";
import { Blob } from "../blocky/Contact";
import { World } from "../blocky/World";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { base, facePoint, heldWorld, sit } from "../library/characters";
import { moodOf } from "./moods";
import * as K from "./kit";
import type { Tier } from "./kit";

const { Bx, Cyl, Ball, Tube, HP, Stamp, WELL } = K;

const fontReady = (() => {
  if (typeof document === "undefined") return;
  const h = delayRender("fonts");
  const f = new FontFace("Poppins", `url(${staticFile("fonts/Poppins-ExtraBold.ttf")})`, { weight: "800" });
  f.load().then((x) => { document.fonts.add(x); continueRender(h); });
})();
void fontReady;

// ------------------------------------------------------------------ cast
export const KID: Look = { skin: "#f1c393", shirt: "#16b8ae", pants: "#2c3560", shoes: "#ffffff", sole: "#ff7a1a", hair: "#5a2f18", hairStyle: "shaggy", accent: "#ffe04a", print: "bolt", cheeks: "freckles", eyeScale: 1.18 };
const MAYOR: Look = { skin: "#f0b48c", shirt: "#6a2fb8", pants: "#2a1a4a", shoes: "#ffd23a", sole: "#2a1a4a", hair: "#d8d8e0", hairStyle: "none", accent: "#ffd23a", print: "ring", cheeks: "blush", belt: "#ffd23a", cuffs: "#ffd23a", acc: { hat: ["#4a1f8a", "#ffd23a"], mustache: "#f4f4f8" } };
const MAYOR_BALD: Look = { ...MAYOR, acc: { mustache: "#f4f4f8" } };
const TEACHER: Look = { skin: "#8a5a3a", shirt: "#ff8a2a", pants: "#4a3a2a", shoes: "#2a1a12", sole: "#1a1008", hair: "#1a0e0a", hairStyle: "puffs", accent: "#ffffff", print: "star", cheeks: "none", acc: { glasses: "#ffffff" } };
const CHIEF: Look = { skin: "#c88a5a", shirt: "#1f4fb8", pants: "#16224a", shoes: "#101018", sole: "#101018", hair: "#2b1912", hairStyle: "none", accent: "#ffd23a", print: "star", cheeks: "none", belt: "#101018", acc: { cap: ["#1f4fb8", "#101018"], mustache: "#3a2214" } };
const MOM: Look = { skin: "#eebd90", shirt: "#ff6a8a", pants: "#4a5aa8", shoes: "#ffffff", sole: "#ff6a8a", hair: "#5a2f18", hairStyle: "puffs", accent: "#ffffff", print: "heart", cheeks: "blush", acc: { apron: "#fff0c8" } };
const GUY: Look = { skin: "#d89a6a", shirt: "#3a3f4a", pants: "#22262e", shoes: "#101018", sole: "#101018", hair: "#101018", hairStyle: "none", accent: "#ffffff", print: "ring", cheeks: "none", acc: { helmet: "#ffd23a" } };
const GARY: Look = { skin: "#f2b890", shirt: "#ffc61a", pants: "#3a6a4a", shoes: "#2a5a3a", sole: "#1a3a24", hair: "#ffffff", hairStyle: "none", accent: "#e84a2a", print: "heart", cheeks: "blush", eyeScale: 1.1, belt: "#8a4a20", acc: { mustache: "#ffffff" } };
const LAW: Look[] = (["#f1c393", "#7a4a2e", "#d89a6a", "#f6d0a8", "#5a3420", "#c88a5a"] as string[]).map((skin, i) => ({ skin, shirt: ["#5a6070", "#3a3f52"][i % 2], pants: "#262a36", shoes: "#101018", sole: "#101018", hair: ["#2b1912", "#101018", "#c86a2a", "#ffd060", "#1a0e0a", "#8a8a92"][i], hairStyle: (["shaggy", "puffs", "shaggy", "puffs", "none", "shaggy"] as const)[i], accent: "#ffffff", print: "bow" as const, cheeks: "none" as const, acc: { bowtie: "#e8302a", ...(i === 4 ? { glasses: "#ffd23a" } : {}) } }));
const FOLK: Look[] = ([["#f6d0a8", "#ff6ab4", "#5a3fc8", "#ffd060", "puffs"], ["#7a4a2e", "#3fae4a", "#3a3324", "#1a0e0a", "shaggy"], ["#e8b07a", "#ffc61a", "#2f63c9", "#2b1912", "shaggy"], ["#c88a5a", "#e84a3a", "#2a2a3a", "#4a2a18", "puffs"], ["#f1c393", "#4a8ae8", "#6a4a2a", "#d8d8e0", "shaggy"], ["#5a3420", "#ff9a3a", "#2a3a5a", "#101018", "puffs"], ["#ffb48c", "#9a5ae0", "#2a2a3a", "#c84a1a", "shaggy"]] as string[][]).map(([skin, shirt, pants, hair, hs], i) => ({ skin, shirt, pants, hair, hairStyle: hs as "puffs", shoes: "#f4f4f2", sole: "#8a8a92", accent: "#ffffff", print: (["heart", "star", "bolt", "ring"] as const)[i % 4], cheeks: i % 2 ? "none" as const : "blush" as const }));

// ------------------------------------------------------------------ helpers
const G = 0.05; // the plaza's height
const at = (x: number, y: number, z: number, yaw = 0, o: Partial<Pose> = {}, s = 1): Pose => { const b = base(x, z, yaw, s, o); return { ...b, y: b.y + y }; };
/** an actor; bar = [label, fill, tier] floats over the head */
const A: React.FC<{ p: Pose; l: Look; e: Emotion; s?: number; held?: Held; blink?: boolean; ground?: number; bar?: [string, number, Tier]; bw?: number; bdy?: number }> = ({ p, l, e, s = 1, held, blink, ground, bar, bw, bdy = 0.42 }) => {
  const f = facePoint(p, s);
  return (<>
    <Blocky pose={p} look={l} emotion={e} scale={s} held={held} blink={blink} />
    {ground !== undefined ? <Blob p={[p.x, ground, p.z]} sx={0.75 * s} sz={0.5 * s} yaw={p.yaw} op={0.55} /> : null}
    {bar ? <HP p={[f[0], f[1] + (bdy + (l.acc?.hat ? 0.2 : 0)) * s, f[2]]} n={bar[0]} fill={bar[1]} tier={bar[2]} w={(bw ?? 0.8) * s} /> : null}
  </>);
};
/** an actor turned any way in the air */
const Fly: React.FC<{ at: V3; r: V3; l: Look; e: Emotion; o?: Partial<Pose>; s?: number; kids?: React.ReactNode }> = ({ at: q, r, l, e, o = {}, s = 1, kids }) => (
  <group position={q} rotation={r} scale={s}><Blocky pose={{ ...base(0, 0, 0, 1, o), y: 0 }} look={l} emotion={e} />{kids}</group>
);
const UP: Partial<Pose> = { armL: 2.7, armR: 2.7, outL: 0.35, outR: 0.35 };
const FLAIL: Partial<Pose> = { armL: 2.2, armR: 1.1, outL: 0.9, outR: 1.1, legL: 0.5, legR: -0.5 };
const SHRUG: Partial<Pose> = { armL: 0.55, armR: 0.55, outL: 0.75, outR: 0.75 };
const c = (pos: V3, look: V3, fov = 40): Cam => ({ pos, look, fov, roll: 0 }) as Cam;
const ONE: [string, number, Tier] = ["1", 0.03, "red"];
const crowd = (list: [number, number][], e: Emotion[], o: Partial<Pose> = {}, k0 = 0) => list.map(([x, z], i) => <A key={i} p={at(x, G, z, Math.atan2(WELL[0] - x, 9 - z) * 0.6, { ...o, headYaw: 0.1 * ((i % 3) - 1) })} l={FOLK[(i + k0) % FOLK.length]} e={e[i % e.length]} ground={G + 0.01} />);
const BACK: [number, number][] = [[-2.5, 0.6], [-1.6, 0.1], [-0.75, 0.7], [0.75, 0.6], [1.6, 0.1], [2.5, 0.7], [0, -0.3], [-3.3, 0], [3.3, 0]];
const Square: React.FC<{ children?: React.ReactNode; well?: boolean }> = ({ children, well = true }) => (<><World />{well ? <K.Well /> : null}{children}</>);

// Gary stands in the boat, 8 x a person
const GS = 8, DECK = 1.82;
const garyPose = (o: Partial<Pose> = {}, x = -1, z = -0.6, yaw = 0) => at(x, DECK, z, yaw, o, GS);
const Gary: React.FC<{ p: Pose; e: Emotion }> = ({ p, e }) => {
  const f = facePoint(p, GS), top = f[1] + 0.56 * 0.27 * GS;
  return (<><Blocky pose={p} look={GARY} emotion={e} scale={GS} />
    <group position={[f[0] + 0.25, top, f[2]]} rotation={[0, 0, -0.14]}><Cyl r={0.62} h={0.07} p={[0, 0.03, 0]} c="#d8322a" /><Cyl r={0.36} r2={0.4} h={0.5} p={[0, 0.3, 0]} c="#d8322a" /><Cyl r={0.41} h={0.12} p={[0, 0.13, 0]} c="#ffffff" /></group></>);
};
const Pan: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (<group position={p} scale={k}><Cyl r={1.25} r2={1.05} h={0.3} p={[0, 0, 0]} c="#22242c" /><Cyl r={1.12} h={0.04} p={[0, 0.15, 0]} c="#3a3e4a" /><Bx s={[0.3, 0.16, 1.6]} p={[0, 0.02, -1.9]} c="#6a3a1a" /><Bx s={[0.6, 0.24, 0.42]} p={[0.2, 0.28, 0.1]} r={[0, 0.5, 0]} c="#ffe04a" round={0.06} rough={0.3} /><Cyl r={0.62} h={0.03} p={[0.2, 0.18, 0.1]} c="#ffd23a" /></group>);
const Ruler: React.FC<{ p: V3; r?: V3; k?: number }> = ({ p, r, k = 1 }) => (<group position={p} rotation={r} scale={k}><Bx s={[0.55, 4.6, 0.08]} p={[0, 0, 0]} c="#ffd84a" />{Array.from({ length: 19 }, (_, i) => <Bx key={i} s={[i % 3 ? 0.16 : 0.3, 0.035, 0.02]} p={[-0.2 + (i % 3 ? 0 : 0.07), -2.15 + i * 0.24, 0.05]} c="#2a1a10" />)}<K.Text p={[0.08, 1.75, 0.055]} w={0.5} h={0.4} lines={["KEEP"]} fg="#1a8a3a" px={230} /><K.Text p={[0.08, -0.7, 0.055]} w={0.5} h={0.4} lines={["NOPE"]} fg="#d01020" px={230} /></group>);
const Shaft: React.FC<{ p?: V3; h?: number; r?: number }> = ({ p = [6, 0, 5], h = 40, r = 1.6 }) => <Cyl r={r * 0.6} r2={r * 1.7} h={h} p={[p[0], h / 2, p[2]]} c="#d8fff0" e={0.5} op={0.08} />;
const BucketIn: React.FC<{ cut?: boolean; children?: React.ReactNode }> = ({ cut, children }) => { K.cur.dy = 9; return (<>
  <K.Lake boat={false} /><group position={[0, 9, 0]}><mesh position={[0, 0.8, 0]}><cylinderGeometry args={[2.7, 2.4, 2.6, 40, 1, true, cut ? Math.PI / 2 : 0, cut ? Math.PI : Math.PI * 2]} /><meshStandardMaterial color="#a8b8c8" roughness={0.45} side={2} /></mesh><Cyl r={2.5} h={0.06} p={[0, -0.03, 0]} c="#6a7a8a" seg={40} />
    <group position={[0, 2.1, 0]} rotation={[Math.PI / 2, 0, Math.PI]}><mesh><torusGeometry args={[2.7, 0.09, 12, 60, cut ? Math.PI : Math.PI * 2]} /><meshStandardMaterial color="#dde8f0" roughness={0.25} /></mesh></group>{children}</group></>); };

type Shot = { cam: Cam; mood: string; node: () => React.ReactNode; over?: React.ReactNode };
const night = "night";
const kidAt = (x: number, z: number, yaw = 0, o: Partial<Pose> = {}) => at(x, G, z, yaw, o);

export const SHOTS: Shot[] = [
  // 1 thrown toward the well
  { cam: c([0.6, 2.3, 14.2], [-0.35, 2.05, 3], 40), mood: "day", node: () => (<Square>{crowd(BACK, ["happy", "joy", "sly"], {})}
    <A p={at(-1.75, G, 4.4, 1.15, { armL: 2.0, armR: 2.0, pitch: 0.12, headYaw: -0.3 })} l={MAYOR} e="joy" ground={G + 0.01} />
    <Fly at={[0.2, 2.75, 3.3]} r={[0.2, 0.45, -1.15]} l={KID} e="curious" o={{ armL: 0.4, armR: 0.4, outL: 0.3, outR: 0.3 }} /><HP p={[0.9, 3.75, 3.4]} n="1" fill={0.03} tier="red" w={1.05} /></Square>) },
  // 2 falling, bored, seen from below
  { cam: c([0, -5.2, 0.5], [0.1, 1, 0], 58), mood: "lake", node: () => (<>
    {Array.from({ length: 11 }, (_, r) => Array.from({ length: 14 }, (_, i) => { const a = ((i + (r % 2) * 0.5) / 14) * Math.PI * 2; return <Bx key={`${r}${i}`} s={[0.98, 0.9, 0.4]} p={[Math.sin(a) * 2.3, -5 + r * 0.95, Math.cos(a) * 2.3]} r={[0, a, 0]} c={["#5a7a80", "#4a666c", "#6a8a8e"][(i + r * 2) % 3]} round={0.08} />; }))}
    <Ball r={3} s={[1, 0.05, 1]} p={[0, 6, 0]} c="#dff4ff" e={1.4} />
    <Fly at={[0, 0.2, 0]} r={[1.35, 0, 0.35]} l={KID} e="sly" o={{ armL: 0.9, armR: 0.9, outL: 0.9, outR: 0.9, legL: 0.3, legR: -0.2, headPitch: -0.2 }} /></>) },
  // 3 fired back out
  { cam: c([1.6, 0.7, 10.4], [0.1, 3.3, 3], 50), mood: "day", node: () => (<Square>{crowd(BACK.slice(0, 7), ["shock", "curious"], { headPitch: -0.3 })}
    <Cyl r={0.5} r2={0.75} h={3.2} p={[0, 2.2, 3]} c="#7ad8ff" e={0.15} op={0.75} /><K.Puff p={[0, 3.5, 3]} s={1.3} c="#e8f8ff" n={14} op={0.9} /><K.Drops p={[0, 1.4, 3]} n={40} r={1.5} h={4.2} k={0.06} />
    <Fly at={[0.1, 5.1, 3.2]} r={[-0.25, 0.3, 0.35]} l={KID} e="curious" o={{ ...FLAIL }} /></Square>) },
  // 4 the bar appears
  { cam: c([0, 1.5, 4.9], [0, 1.36, 0], 38), mood: "room", node: () => (<K.Room wall="#ffd08a" floor="#b87a4a" win="#8ad0ff">
    {[[-1.05, 2.65, "#ff5a8a"], [-0.7, 2.95, "#3ab8ff"], [1.05, 2.7, "#7ae05a"], [0.7, 3.0, "#ffd23a"]].map(([x, y, q], i) => <React.Fragment key={i}><Ball r={0.26} s={[1, 1.2, 1]} p={[x as number, y as number, -1.6]} c={q as string} /><Tube r={0.008} c="#ffffff" pts={[[x as number, (y as number) - 0.3, -1.6], [(x as number) + 0.05, 1.8, -1.6], [x as number, 1, -1.6]]} /></React.Fragment>)}
    <A p={at(0, 0, 0, 0, { armL: 0.5, armR: 0.5, outL: 0.5, outR: 0.5, headPitch: -0.12 })} l={KID} e="curious" bar={ONE} bw={1.05} bdy={0.5} />
    <Bx s={[1.7, 0.08, 0.7]} p={[0, 0.62, 0.85]} c="#ffffff" /><Cyl r={0.34} h={0.26} p={[0, 0.79, 0.9]} c="#ff9ac0" /><Cyl r={0.35} h={0.06} p={[0, 0.93, 0.9]} c="#ffffff" /><K.Text p={[0, 0.79, 1.245]} w={0.4} h={0.22} lines={["10"]} fg="#ffffff" px={480} />
    {[-0.18, -0.06, 0.06, 0.18].map((x) => <React.Fragment key={x}><Cyl r={0.014} h={0.13} p={[x, 1.02, 0.9]} c="#3ab8ff" /><Ball r={0.022} s={[1, 1.6, 1]} p={[x, 1.11, 0.9]} c="#ffb020" e={2} /></React.Fragment>)}</K.Room>) },
  // 5 the mayor
  { cam: c([0.9, 1.0, 9.6], [0, 1.85, 3.2], 42), mood: "day", node: () => (<Square well={false}><Cyl r={5.2} h={0.05} p={[0, 0.025, 3]} c="#b9b2a4" />{crowd([[-2.3, 1], [2.3, 1], [-1.4, 0.4], [1.5, 0.3]], ["love", "joy"], UP)}
    <Bx s={[1.7, 0.03, 6]} p={[0, 0.07, 4.2]} c="#c81a3a" /><K.Throne p={[0, 0.07, 3]} /><A p={{ ...sit(0, 3.1, 0, { armL: 0.7, armR: 0.7, outL: 0.35, outR: 0.35 }), y: 0.9 }} l={MAYOR} e="sly" /><HP p={[0, 3.35, 3.1]} n="9,000" fill={1} tier="gold" w={2.5} asp={5} /></Square>) },
  // 6 the classroom ranking
  { cam: c([0.3, 1.6, 7.6], [0.05, 1.25, 0], 40), mood: "room", node: () => (<K.Room wall="#a8d8c0" floor="#b88a5a" win="#8ad0ff"><Bx s={[2.9, 1.3, 0.08]} p={[-0.9, 2.05, -2.4]} c="#a86a3a" /><Bx s={[2.7, 1.12, 0.08]} p={[-0.9, 2.05, -2.37]} c="#1f5a44" /><K.Text p={[-0.9, 2.05, -2.32]} w={2.0} h={0.9} lines={["1 HP", "= FLOOR"]} fg="#f4fff8" px={230} />
    <group position={[0.75, 0, -0.6]}><Bx s={[0.75, 0.1, 0.65]} p={[0, 0.5, 0]} c="#e8503a" /><Bx s={[0.75, 0.85, 0.09]} p={[0, 0.98, -0.32]} c="#e8503a" />{[-0.3, 0.3].map((x) => [-0.25, 0.25].map((z) => <Bx key={`${x}${z}`} s={[0.07, 0.5, 0.07]} p={[x, 0.25, z]} c="#8a8a92" />))}</group>
    <A p={{ ...sit(0.75, -0.45, -0.25, { armL: 0.5, armR: 1.3 }), y: 0.69 }} l={TEACHER} e="happy" /><HP p={[0.75, 2.05, -0.4]} n="500" fill={0.5} tier="green" w={1.15} />
    <A p={sit(-0.6, 1.1, 0.25, { armL: 0.35, armR: 0.35, headPitch: 0.1 })} l={KID} e="sad" /><HP p={[-0.6, 1.35, 1.1]} n="1" fill={0.03} tier="red" w={0.95} /><Blob p={[-0.6, 0.01, 1.2]} sx={0.9} sz={1.0} op={0.6} /></K.Room>) },
  // 7 checking under the bed
  { cam: c([-1.5, 1.7, 7.0], [0.05, 1.05, 0.2], 40), mood: "bedroom", node: () => (<K.Room wall="#4a3a8a" floor="#5a3a2a" trim="#ffd23a" win="#bcd0ff"><Bx s={[3.2, 0.03, 2.6]} p={[0, 0.02, 1.2]} c="#8a1a4a" />
    <Bx s={[2.1, 1.9, 0.16]} p={[0.2, 0.95, -1.5]} c="#ffb81a" rough={0.3} /><Bx s={[2.0, 0.22, 2.7]} p={[0.2, 0.75, -0.1]} c="#ffb81a" rough={0.3} /><Bx s={[1.9, 0.3, 2.6]} p={[0.2, 0.98, -0.1]} c="#fff4ff" round={0.1} /><Bx s={[1.96, 0.34, 1.7]} p={[0.2, 1.06, 0.36]} c="#c81a5a" round={0.12} />
    {[-0.75, 1.15].map((x) => [1.15, -1.4].map((z) => <Cyl key={`${x}${z}`} r={0.08} h={0.66} p={[x, 0.33, z]} c="#ffb81a" />))}<Bx s={[0.95, 0.3, 0.45]} p={[0.2, 1.3, -1.15]} r={[-0.35, 0, 0]} c="#ffffff" round={0.12} />
    <group position={[0.2, 1.12, -0.75]} rotation={[-0.3, 0, 0]}><Blocky pose={{ ...base(0, 0, 0, 1, { armL: 1.7, armR: 1.7, outL: -0.2, outR: -0.2, legL: 1.3, legR: 1.3 }), y: 0 }} look={MAYOR_BALD} emotion="shock" /></group><HP p={[0.2, 2.75, -0.7]} n="8,999" fill={0.98} tier="gold" w={1.9} asp={5} />
    <group position={[-0.95, 0.2, 2.0]} rotation={[0, 2.0, 0]}><group rotation={[1.42, 0, 0]}><Blocky pose={{ ...base(0, 0, 0, 1, { armL: 2.7, armR: 0.3, headPitch: -0.75, legL: 0.1, legR: -0.1 }), y: 0 }} look={{ ...GUY, acc: { helmet: "#ffd23a" } }} emotion="shock" /></group></group>
    <group position={[-0.12, 0.2, 1.62]} rotation={[0, 2.35, 0]}><Cyl r={0.07} h={0.3} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c="#e8402a" /><Cyl r={0.42} r2={0.06} h={1.1} p={[0, 0.02, 0.7]} rot={[Math.PI / 2, 0, 0]} c="#fff0a0" e={0.9} op={0.4} /></group>
    <Ball r={0.07} p={[0.68, 0.36, 1.12]} c="#7affb0" e={2.5} /><Ball r={0.07} p={[0.9, 0.36, 1.12]} c="#7affb0" e={2.5} /></K.Room>) },
  // 8 soaked
  { cam: c([-0.7, 1.35, 8.4], [0.25, 1.05, 4.7], 38), mood: "day", node: () => (<Square>{crowd(BACK.slice(0, 6), ["curious", "happy"])}<Cyl r={0.95} h={0.015} p={[0.3, 0.09, 4.9]} c="#6ad0f0" /><A p={kidAt(0.3, 4.9, -0.1, { armL: 0.2, armR: 0.2, outL: 0.45, outR: 0.45 })} l={{ ...KID, hairStyle: "none", acc: { leaves: ["#3fae4a", 3] }, shirt: "#0f8a84" }} e="sad" bar={ONE} bdy={0.62} /><K.Drops p={[0.3, 0.2, 4.95]} n={26} r={0.62} h={1.5} k={0.045} /></Square>) },
  // 9 a sandwich
  { cam: c([0.6, 1.35, 8.3], [0.1, 1.08, 4.7], 36), mood: "day", node: () => { const p = kidAt(0.1, 4.9, 0.05, { armR: 1.25, armL: 1.25, outL: -0.15, outR: -0.15, headPitch: 0.15 }); const h = heldWorld(p, "R", 1), q = heldWorld(p, "L", 1); return (<Square>{crowd(BACK.slice(0, 6), ["curious", "shock"])}<A p={p} l={KID} e="curious" /><K.Sandwich p={[(h[0] + q[0]) / 2, h[1] + 0.0, h[2] - 0.02]} k={0.72} r={[0.25, 0.2, 0]} /><K.Drops p={[0.1, 0.2, 4.95]} n={10} r={0.6} h={1.3} /></Square>); } },
  // 10 a haircut
  { cam: c([-0.7, 1.4, 7.9], [0.1, 1.3, 4.9], 36), mood: "day", node: () => { const p = kidAt(0.1, 4.9, -0.15, { armR: 2.25, outR: 0.5, armL: 0.2 }); const f = facePoint(p, 1); return (<Square>{crowd(BACK.slice(0, 6), ["love", "joy"])}<A p={p} l={{ ...KID, hairStyle: "none" }} e="sly" />
    <group position={[f[0], f[1], f[2]]} rotation={[0, -0.15, 0]}><Bx s={[0.29, 0.07, 0.28]} p={[0, 0.165, -0.01]} c="#5a2f18" round={0.03} />{[0, 1, 2, 3, 4].map((i) => <Ball key={i} r={0.115 - i * 0.012} s={[1.25, 0.9, 1.05]} p={[0.012 * i, 0.22 + i * 0.075, 0.06 - i * 0.012]} c="#6a3a1e" />)}<Bx s={[0.02, 0.2, 0.2]} p={[0.145, 0.06, -0.03]} c="#5a2f18" /><Bx s={[0.02, 0.2, 0.2]} p={[-0.145, 0.06, -0.03]} c="#5a2f18" /></group>
    {[[-0.45, 1.75], [0.55, 1.85], [0.62, 1.4]].map(([x, y], i) => <K.Spark key={i} p={[x, y, 5]} k={0.045} />)}</Square>); } },
  // 11 the stamp
  { cam: c([0.12, 1.42, 6.15], [0, 1.3, 4.9], 32), mood: "day", node: () => { const p = kidAt(0, 4.9, 0, {}); return (<Square>{crowd(BACK.slice(0, 6), ["curious"])}<A p={p} l={{ ...KID, hairStyle: "none", acc: { capBack: true } }} e="curious" /><Hairline p={p} /><Stamp pose={p} k={1.05} dy={0.33} /></Square>); } },
  // 12 who is Gary
  { cam: c([0, 1.55, 10.2], [0, 1.2, 3.4], 38), mood: "day", node: () => (<Square well={false}><Cyl r={5.2} h={0.05} p={[0, 0.025, 3]} c="#b9b2a4" />{[[-0.92, 3.3, 1], [0, 4.1, 4], [0.92, 3.3, 5]].map(([x, z, k], i) => <A key={i} p={at(x, G, z, -x * 0.15, { ...SHRUG, headYaw: (i - 1) * -0.5, sway: 0.08 * (i - 1) })} l={FOLK[k]} e={(["curious", "sad", "curious"] as const)[i]} ground={0.06} bw={0.66} bar={[["40", 0.25, "red"], ["320", 0.45, "green"], ["90", 0.3, "red"]][i] as [string, number, Tier]} />)}{crowd([[-1.9, 1.6], [1.9, 1.6], [0.5, 1.6], [-0.6, 1.5]], ["curious"], SHRUG, 2)}</Square>) },
  // 13 mom's towel
  { cam: c([-0.4, 1.5, 6.3], [0, 1.05, 0.2], 38), mood: "warm", node: () => { const m = at(0.62, 0, -0.1, -0.75, { armR: 1.4, armL: 0.2, headYaw: 0.35 }); const h = heldWorld(m, "R", 1); return (<K.Room wall="#ffe0b0" floor="#a86a40" win="#8ad0ff"><Bx s={[1.5, 2.5, 0.08]} p={[-1.4, 1.25, -2.42]} c="#ffffff" /><Bx s={[1.3, 2.35, 0.08]} p={[-1.4, 1.2, -2.39]} c="#3a8ae0" /><Bx s={[2.2, 0.9, 0.6]} p={[1.4, 0.45, -2.0]} c="#e86a4a" /><Bx s={[2.3, 0.08, 0.68]} p={[1.4, 0.94, -2.0]} c="#fff4e0" />
    <A p={m} l={MOM} e="sly" ground={0.01} /><Bx s={[0.5, 0.68, 0.07]} p={[h[0], h[1] - 0.28, h[2]]} r={[0, -0.5, 0.05]} c="#ffffff" round={0.03} rough={1} /><Bx s={[0.51, 0.09, 0.08]} p={[h[0], h[1] - 0.48, h[2]]} r={[0, -0.5, 0.05]} c="#3ab8ff" />
    <A p={at(-0.65, 0, 0.35, 0.6, { armL: 0.9, headYaw: 0.1, outR: 0.3 })} l={KID} e="curious" ground={0.01} /><K.Drops p={[-0.65, 0.1, 0.4]} n={16} r={0.5} h={1.4} /><Cyl r={0.7} h={0.012} p={[-0.65, 0.012, 0.4]} c="#7ad0ee" /></K.Room>); } },
  // 14 the burp
  { cam: c([0.9, 1.7, 13.0], [-0.35, 1.95, 3.1], 40), mood: "autumn", node: () => (<Square>{crowd(BACK, ["shock", "curious"])}<A p={at(-1.65, G, 4.1, 1.25, { armL: 1.8, armR: 1.8, headYaw: -0.4 })} l={MAYOR} e="shock" ground={G + 0.01} /><Fly at={[-0.5, 1.75, 3.9]} r={[0, 0.5, 0]} l={KID} e="curious" o={{ outL: 0.3, outR: 0.3 }} /><HP p={[-0.5, 2.95, 3.9]} n="1" fill={0.03} tier="red" w={0.9} />
    <K.Puff p={[0.6, 1.0, 2.7]} s={1.4} c="#8ae04a" n={16} op={0.75} seed={2} /><K.Puff p={[0.8, 2.6, 2.9]} s={1.1} c="#a8f06a" n={9} op={0.6} seed={4} /></Square>) },
  // 15 the hook and the massage chair
  { cam: c([1.2, 1.5, 14.6], [0.15, 2.75, 3], 43), mood: "autumn", node: () => (<Square>{crowd(BACK.slice(0, 7), ["shock", "curious"], { headPitch: -0.25 })}<K.RodTip to={[1.55, 3.6, 3.7]} h={5.6} /><K.Hook p={[1.55, 3.6, 3.7]} k={1.35} yaw={0.3} /><K.MassageChair p={[1.75, 1.0, 3.75]} yaw={-0.35} />{[[0.8, 2.2], [2.7, 2.4], [2.6, 1.2]].map(([x, y], i) => <K.Spark key={i} p={[x, y, 4.3]} k={0.06} />)}
    <A p={at(-1.25, G, 5.0, 1.35, { armL: 0.5, armR: 0.5, headPitch: -0.3 })} l={MAYOR} e="love" ground={G + 0.01} /></Square>) },
  // 16 finally
  { cam: c([0.5, 1.6, 10.0], [0.05, 1.45, 4.6], 38), mood: "autumn", node: () => (<Square><K.MassageChair p={[0, 0.06, 4.4]} /><A p={{ ...sit(0, 4.55, 0, { armL: 0.75, armR: 0.75, outL: 0.3, outR: 0.3, pitch: -0.12 }), y: 0.82 }} l={MAYOR} e="joy" blink /><HP p={[0, 2.62, 4.5]} n="9,000" fill={1} tier="gold" w={1.6} asp={5} /><K.Hook p={[0.92, 2.5, 4.0]} k={1.4} yaw={0.2} /><Tube r={0.02} c="#ffffff" pts={[[0.92, 2.5, 4.0], [0.93, 4, 4.0], [0.95, 6, 4.0]]} />{crowd([[-2.2, 1.2], [2.2, 1.0], [-1.3, 0.4]], ["curious"])}</Square>) },
  // 17 yoink
  { cam: c([1.4, 2.3, 11.8], [0.05, 2.1, 3], 42), mood: "autumn", node: () => (<Square>{crowd(BACK.slice(0, 7), ["shock"], UP)}<Tube r={0.03} c="#ffffff" pts={[[0, 0.7, 3], [0.1, 1.2, 3.05], [0.35, 1.9, 3.1]]} /><group position={[0.1, 1.0, 3.35]} rotation={[-0.35, 0.1, -0.5]}><K.MassageChair p={[0, 0, 0]} /><Blocky pose={{ ...sit(0, 0.15, 0, { armL: 2.6, armR: 2.6, outL: 0.5, outR: 0.6 }), y: 0.76 }} look={MAYOR_BALD} emotion="shock" /></group>
    <group position={[-0.5, 3.75, 3.4]} rotation={[0.3, 0, 0.45]}><Cyl r={0.3} h={0.04} p={[0, 0, 0]} c="#4a1f8a" /><Cyl r={0.19} h={0.32} p={[0, 0.17, 0]} c="#4a1f8a" /><Cyl r={0.195} h={0.07} p={[0, 0.06, 0]} c="#ffd23a" /></group>
    {Array.from({ length: 12 }, (_, i) => <Bx key={i} s={[0.03, 0.9 + (i % 3) * 0.4, 0.03]} p={[-1 + ((i * 5) % 12) * 0.19, 3.2 + (i % 4) * 0.45, 3.4]} c="#ffffff" e={0.8} op={0.65} />)}<K.Puff p={[0, 0.65, 3.4]} s={1.35} c="#fff4e0" n={12} /></Square>) },
  // 18 the hot tub
  { cam: c([0.8, 2.6, 12.0], [0.05, 2.35, 3], 44), mood: "autumn", node: () => (<Square>{crowd(BACK.slice(0, 7), ["shock", "curious"], { headPitch: -0.2 })}<K.RodTip to={[0.1, 4.75, 3.2]} h={6} /><K.Hook p={[0.1, 4.75, 3.2]} k={1.2} /><Tube r={0.03} c="#e8d8b0" pts={[[0.4, 3.6, 3.2], [-0.7, 2.9, 3.6], [-1.35, 2.2, 3.6]]} /><Tube r={0.03} c="#e8d8b0" pts={[[0.4, 3.6, 3.2], [1.0, 2.9, 3.6], [1.45, 2.2, 3.6]]} /><K.HotTub p={[0.05, 1.3, 3.6]} />
    {LAW.map((l, i) => { const back = i > 2; const x = back ? (i - 4) * 0.8 : (i - 1) * 0.72; return <Blocky key={i} pose={at(x + 0.05, 1.72 - 0.54, back ? 3.1 : 4.1, -x * 0.2, i % 2 ? UP : { armL: 0.9, armR: 0.9, outL: 0.6, outR: 0.6 })} look={l} emotion={(["joy", "happy", "love"] as const)[i % 3]} />; })}</Square>) },
  // 19 the donut
  { cam: c([-0.4, 1.4, 12.2], [0.3, 1.5, 4.6], 38), mood: "autumn", node: () => (<Square>{crowd(BACK.slice(1, 6), ["shock"])}<A p={at(-0.6, G, 4.6, 0.75, { legL: 0.5, legR: -0.5, armL: 1.5, armR: 1.2, pitch: 0.12, headPitch: -0.2 })} l={CHIEF} e="love" bar={["2,000", 0.8, "gold"]} bw={1.1} ground={G + 0.01} bdy={0.5} /><Tube r={0.015} c="#ffffff" pts={[[0.85, 2.45, 5.0], [0.86, 4, 5.0], [0.88, 6, 5.0]]} /><K.Hook p={[0.85, 2.45, 5.0]} k={1.1} yaw={0.2} /><K.Donut p={[1.2, 1.55, 5.05]} k={1.15} />{[[0.5, 1.8], [1.75, 1.9], [1.7, 1.2]].map(([x, y], i) => <K.Spark key={i} p={[x, y, 5.2]} k={0.045} />)}</Square>) },
  // 20 everyone gold is gone
  { cam: c([0, 6.2, 13.6], [0, 0.5, 3.1], 42), mood: "dusk", node: () => (<Square><A p={kidAt(1.45, 5.0, -0.35, { headPitch: 0.05 })} l={KID} e="curious" ground={G + 0.01} bar={ONE} /><K.Throne p={[-1.5, 0.05, 1.3]} yaw={0.45} />
    {[[-0.7, 5.0, 0.3], [0.4, 5.8, -0.4], [-1.9, 4.6, 1.2], [2.6, 5.4, 0.7]].map(([x, z, r], i) => <group key={i} position={[x, 0.09, z]} rotation={[0, r, i % 2 ? 0.12 : -0.1]}>{i === 0 ? (<><Cyl r={0.3} h={0.04} p={[0, 0, 0]} c="#4a1f8a" /><Cyl r={0.19} h={0.32} p={[0, 0.17, 0]} c="#4a1f8a" /><Cyl r={0.195} h={0.07} p={[0, 0.06, 0]} c="#ffd23a" /></>) : i === 1 ? <Bx s={[0.5, 0.34, 0.14]} p={[0, 0.17, 0]} c="#6a3a1a" /> : (<><Bx s={[0.22, 0.14, 0.42]} p={[0, 0.07, 0]} c="#ffd23a" /></>)}</group>)}</Square>) },
  // 21 he gets it
  { cam: c([0.5, 1.5, 8.1], [0.2, 1.25, 4.9], 36), mood: "dusk", node: () => { const p = kidAt(-0.05, 4.8, 0.3, { armL: 1.6, outL: 0.05, headYaw: -0.1 }); const h = heldWorld(p, "L", 1); return (<Square><A p={p} l={{ ...KID, hairStyle: "none" }} e="shock" /><Hairline p={p} /><Stamp pose={p} k={1.0} dy={0.33} /><Tube r={0.012} c="#ffffff" pts={[[h[0], 5, h[2]], [h[0], 2.6, h[2]], [h[0], h[1] + 0.3, h[2]]]} /><K.Hook p={[h[0], h[1] + 0.34, h[2]]} k={0.62} yaw={0.1} /></Square>); } },
  // 22 jumps in
  { cam: c([0.5, 7.2, 5.6], [0, 0.6, 3.0], 42), mood: "dusk", node: () => (<Square><Cyl r={0.98} h={0.02} p={[0, 0.66, 3]} c="#0c4a54" e={0.4} /><Fly at={[0.05, 2.6, 3.1]} r={[-0.9, 0.2, 0.15]} l={KID} e="joy" o={{ ...UP, legL: 0.3, legR: -0.3, headPitch: -0.35 }} /></Square>) },
  // 23 the lake
  { cam: c([1.5, 4.2, 37], [0, 8.2, 0], 42), mood: "lake", node: () => (<K.Lake><Shaft p={[4.2, 0, 14]} /><Gary p={garyPose({ armL: 0.9, armR: 0.9, headYaw: 0.2 })} e="happy" /><K.Bucket p={[5.2, DECK, 1.3]} /><Fly at={[3.5, 6.4, 20]} r={[-0.3, 3.5, 0.3]} l={KID} e="shock" s={1.15} o={UP} /></K.Lake>) },
  // 24 the tiny hat
  { cam: c([1.6, 12.6, 13.6], [-0.9, 11.9, 0], 42), mood: "lake", node: () => (<K.Lake><Gary p={garyPose({ headPitch: 0.12, headYaw: 0.15 })} e="happy" /></K.Lake>) },
  // 25 the bucket
  { cam: c([0.4, 16.2, 7.4], [0, 9.9, 0], 42), mood: "lake", node: () => (<BucketIn>{[MAYOR_BALD, ...LAW, CHIEF].map((l, i) => { const a = i * 0.95, r = i === 0 ? 0 : 1.4 + (i % 2) * 0.35; return <Blocky key={i} pose={at(i === 0 ? 0 : Math.sin(a) * r, 0, i === 0 ? 0.4 : Math.cos(a) * r - 0.2, 0.2 * Math.sin(i), { ...UP, outL: 0.3 + (i % 3) * 0.2, outR: 0.5, headPitch: -0.45 })} look={l} emotion="shock" />; })}</BucketIn>) },
  // 26 the pan
  { cam: c([3.2, 9.2, 21], [-0.9, 8.6, 0], 42), mood: "lake", node: () => { const p = garyPose({ armL: 1.25, armR: 1.55, outR: -0.1, headPitch: 0.25 }); const h = heldWorld(p, "L", GS), q = heldWorld(p, "R", GS); return (<K.Lake><Gary p={p} e="joy" /><K.Bucket p={[5.4, DECK, 1.0]} /><Pan p={[h[0] - 0.7, h[1] + 0.35, h[2] + 1.4]} k={1.35} /><group position={[q[0] + 0.5, q[1] + 0.3, q[2] + 0.4]} rotation={[0.2, 0, -0.95]}><Bx s={[0.35, 1.2, 0.2]} p={[0, 0, 0]} c="#6a3a1a" /><Bx s={[0.5, 1.9, 0.08]} p={[0, 1.5, 0]} c="#e8f0f8" /><Bx s={[0.5, 0.5, 0.3]} p={[0, 2.1, 0.1]} c="#ffe04a" round={0.1} /></group></K.Lake>); } },
  // 27 everybody get scared
  { cam: c([0.4, 10.9, 7.6], [0, 10.2, 0], 40), mood: "lake", node: () => (<BucketIn cut><Bx s={[0.6, 0.35, 0.5]} p={[-0.7, 0.17, 0.75]} c="#6a3a1a" /><A p={at(-0.66, 0.35, 0.75, 0.35, { armL: 2.4, armR: 2.4, outL: 0.6, outR: 0.6 })} l={KID} e="shock" bar={ONE} bdy={0.55} /><A p={at(0.7, 0, 0.5, -0.4, { ...SHRUG })} l={MAYOR_BALD} e="shock" bar={["8,000", 0.88, "gold"]} bw={1.05} />{[1, 3, 4, 0].map((k, i) => <Blocky key={i} pose={at(-1.5 + i * 1.0, 0, -0.9, 0, UP)} look={LAW[k]} emotion="shock" />)}</BucketIn>) },
  // 28 the recipe
  { cam: c([-0.3, 10.7, 6.3], [0.05, 10.0, 0.4], 36), mood: "lake", node: () => { const p = at(0, 0, 0.8, 0.05, { armL: 1.15, armR: 1.15, outL: 0.05, outR: 0.05, headPitch: 0.1 }); const h = heldWorld(p, "R", 1), q = heldWorld(p, "L", 1); return (<BucketIn cut><A p={p} l={KID} e="sly" /><Bx s={[0.82, 1.0, 0.03]} p={[(h[0] + q[0]) / 2, h[1] - 0.2, h[2] + 0.12]} c="#fff4d8" /><K.Text p={[(h[0] + q[0]) / 2, h[1] - 0.2, h[2] + 0.142]} w={0.78} h={0.9} lines={["RICH PEOPLE", "SOUP", "", "1. PEEL", "THE MAYOR"]} fg="#7a1a10" px={96} />{[[-0.95, -0.5, 0], [0.95, -0.4, 2], [0, -1.2, 5]].map(([x, z, k]) => <Blocky key={k} pose={at(x, 0, z, -x * 0.3, SHRUG)} look={LAW[k]} emotion="shock" />)}</BucketIn>); } },
  // 29 the bars drop
  { cam: c([0.35, 10.7, 4.6], [0, 10.45, 0.3], 38), mood: "lake", node: () => (<BucketIn cut><A p={at(0, 0, 0.5, 0.05, { armL: 2.35, armR: 2.35, outL: -0.12, outR: -0.12 })} l={MAYOR_BALD} e="shock" />{[["8,000", 0.88, "gold", 2.2], ["600", 0.4, "green", 1.93], ["1", 0.03, "red", 1.66]].map(([n, f, t, y], i) => <HP key={i} p={[0, (y as number) + 0.0, 0.7]} n={n as string} fill={f as number} tier={t as Tier} w={1.05 - i * 0.03} />)}<K.Drops p={[0, 1.0, 0.7]} n={12} r={0.36} h={0.6} k={0.03} />{[2, 3].map((k, i) => <Blocky key={k} pose={at(i ? 1.0 : -1.0, 0, -0.7, 0, UP)} look={LAW[k]} emotion="shock" />)}</BucketIn>) },
  // 30 measured
  { cam: c([0.6, 10.4, 25], [-0.9, 10.7, 0], 40), mood: "lake", node: () => { const p = garyPose({ armR: 1.95, armL: 0.2, headYaw: -0.4 }, 0.6, -0.6, 0.36); const h = heldWorld(p, "R", GS); return (<K.Lake><Gary p={p} e="sad" /><Fly at={[h[0], h[1] + 0.35, h[2] + 0.6]} r={[0, 0.15, 0.1]} s={1.5} l={MAYOR_BALD} e="shock" o={FLAIL} /><HP p={[h[0], h[1] + 2.95, h[2] + 0.6]} n="1" fill={0.03} tier="red" w={1.6} /><Ruler p={[h[0] - 1.75, h[1] + 1.2, h[2] + 0.7]} /></K.Lake>); } },
  // 31 too small
  { cam: c([0.1, 10.5, 2.5], [0, 10.27, 0.4], 34), mood: "lake", node: () => { const p = at(0, 0, 0.4, 0, { ...FLAIL, legL: 0, legR: 0 }); return (<BucketIn cut><A p={p} l={MAYOR_BALD} e="sad" /><Stamp pose={p} k={1.1} dy={0.35} off={0.008} />{[0, 4].map((k, i) => <Blocky key={k} pose={at(i ? 0.95 : -0.95, 0, -0.8, 0, UP)} look={LAW[k]} emotion="shock" />)}</BucketIn>); } },
  // 32 raining lawyers
  { cam: c([0.6, 1.1, 13], [0, 4.0, 0], 52), mood: "warm", node: () => (<Square well={false}>{[[-1.7, 6.6, 1, 0.6], [0.5, 7.7, 0, -0.9], [1.9, 5.6, 2, 2.4], [-0.5, 5.0, 3, -2.6], [1.0, 3.7, 4, 1.2], [-2.1, 3.7, 3, 2.9]].map(([x, y, z, r], i) => <Fly key={i} at={[x, y, z]} r={[0.3 * i, 0.4, r]} l={LAW[i]} e="shock" o={FLAIL} />)}{[[-1.4, 5.8, 3], [1.6, 6.8, 2], [0.3, 6.2, 3]].map(([x, y, z], i) => <Bx key={i} s={[0.42, 0.3, 0.12]} p={[x, y, z]} r={[0.4, i, 0.5]} c="#6a3a1a" />)}<K.Umb p={[0.25, G, 6.1]} />{<A p={at(0.1, 0, 6.0, 0.1, { armL: 1.7, outL: 0.15 })} l={MOM} e="curious" ground={0.01} />}</Square>) },
  // 33 my bar is gold
  { cam: c([0.6, 10.4, 25], [-0.9, 10.7, 0], 40), mood: "lake", node: () => { const p = garyPose({ armR: 1.95, armL: 0.5, headYaw: -0.4 }, 0.6, -0.6, 0.36); const h = heldWorld(p, "R", GS); return (<K.Lake><Gary p={p} e="love" /><Fly at={[h[0], h[1] + 0.45, h[2] + 0.6]} r={[0, 0.1, 0]} s={1.5} l={KID} e="shock" o={{ outL: 0.5, outR: 0.5 }} /><HP p={[-0.9, h[1] + 4.3, h[2] + 0.8]} n="10,000" fill={1} tier="gold" w={6.4} asp={5} /></K.Lake>); } },
  // 34 not scared
  { cam: c([0.35, 10.6, 5.0], [0.05, 10.2, 0], 36), mood: "lake", node: () => (<><K.Lake boat={false} /><group position={[0, 9, 0]}><Bx s={[3.2, 1.2, 2.6]} p={[0, -0.62, -0.4]} c="#f6c8a4" round={0.35} /><A p={{ ...sit(0, 0.1, 0.08, { armL: -0.35, armR: -0.35, outL: 0.35, outR: 0.35, pitch: -0.15 }), y: 0.14 }} l={KID} e="sly" /></group><HP p={[0, 11.0, 0.2]} n="10,000" fill={1} tier="gold" w={1.45} asp={5} /><Bx s={[0.42, 0.62, 0.42]} p={[0.78, 9.28, 0.4]} c="#ff5a7a" /><Cyl r={0.02} h={0.5} p={[0.85, 9.75, 0.4]} rot={[0, 0, -0.25]} c="#ffffff" /></>) },
  // 35 the camera
  { cam: c([-1.4, 8.6, 21], [-0.9, 9.6, 0], 40), mood: "lake", node: () => { const p = garyPose({ armL: 1.65, armR: 1.65, outL: -0.12, outR: -0.12, headPitch: 0.02 }); const h = heldWorld(p, "R", GS), q = heldWorld(p, "L", GS); const m: V3 = [(h[0] + q[0]) / 2, h[1] - 0.6, h[2] + 0.4]; return (<K.Lake><Gary p={p} e="joy" /><group position={m}><Bx s={[3.2, 1.9, 1.1]} p={[0, 0, 0]} c="#2a2e3a" round={0.2} /><Bx s={[3.22, 0.5, 1.12]} p={[0, 0.35, 0]} c="#ff5a4a" round={0.1} /><Cyl r={0.72} h={0.8} p={[0, -0.1, 0.8]} rot={[Math.PI / 2, 0, 0]} c="#15171e" /><Cyl r={0.52} h={0.1} p={[0, -0.1, 1.2]} rot={[Math.PI / 2, 0, 0]} c="#4a8ad8" e={0.4} /><Bx s={[0.8, 0.5, 0.6]} p={[1.0, 1.15, 0.1]} c="#f0f4ff" e={2.4} /></group></K.Lake>); } },
  // 36 the photo
  { cam: c([0.4, 9.8, 24], [-0.7, 10.0, 0], 42), mood: "lake", node: () => { const p = garyPose({ armR: 1.95, armL: 0.35, outL: 0.5, headYaw: -0.5 }, 0.8, -0.6, 0.36); const h = heldWorld(p, "R", GS); return (<K.Lake><Gary p={p} e="joy" /><Fly at={[h[0], h[1] + 0.5, h[2] + 0.6]} r={[0, 0.1, 0.06]} s={1.7} l={KID} e="joy" o={{ armL: 2.4, outL: 0.5, armR: 0.3, outR: 0.4 }} /></K.Lake>); },
    over: <Polaroid /> },
  // 37 the throne has wheels
  { cam: c([1.0, 1.5, 12.4], [-0.1, 1.7, 3.9], 40), mood: "golden", node: () => (<Square well={false}><Cyl r={5.2} h={0.05} p={[0, 0.025, 3]} c="#b9b2a4" /><group position={[0.45, 0.05, 3.7]} rotation={[-0.12, 0.35, 0]}><K.Throne p={[0, 0.03, 0]} /><Blocky pose={{ ...sit(0, 0.1, 0, { ...UP }), y: 0.84 }} look={KID} emotion="joy" /></group><HP p={[0.45, 3.45, 3.7]} n="10,000" fill={1} tier="gold" w={2.0} asp={5} />
    <A p={sit(-0.95, 5.0, 0.35, { armL: 0.35, armR: 0.35, headYaw: 0.4 })} l={MAYOR_BALD} e="sad" /><HP p={[-0.95, 1.42, 5.0]} n="1" fill={0.03} tier="red" w={0.85} /><Blob p={[-0.95, 0.06, 5.1]} sx={0.9} sz={1} op={0.6} />{crowd([[-2.2, 1.4], [2.4, 1.4], [-1.2, 0.8], [1.5, 0.7]], ["sad", "curious"])}<K.Puff p={[1.5, 0.15, 2.6]} s={0.8} c="#e8dcc8" n={7} /></Square>) },
  // 38 the hook in the yard
  { cam: c([-1.5, 1.3, 9.5], [0.2, 1.75, 2.6], 42), mood: night, node: () => (<Square well={false}><Tube r={0.014} c="#e8f4ff" pts={[[0.1, 2.35, 3.2], [0.1, 5, 3.2], [0.1, 9, 3.2]]} /><K.Hook p={[0.1, 2.35, 3.2]} k={1.3} yaw={0.15} /><K.Sandwich p={[0.5, 1.12, 3.25]} k={1.7} r={[0.35, -0.2, 0]} /><pointLight position={[0.5, 2.4, 4.4]} color="#ffd890" intensity={4} distance={6} /><Cyl r={0.12} r2={1.0} h={9} p={[0.3, 4.5, 2.3]} c="#ffe8a0" e={0.15} op={0.12} /></Square>) },
  // 39 it's a trap
  { cam: c([0.15, 1.35, 7.3], [0, 1.27, 5.6], 34), mood: night, node: () => { const p = at(0, 0, 5.6, 0.05, { headPitch: 0.03 }); return (<Square well={false}><A p={p} l={{ ...KID, shirt: "#4a6ad8", print: "star", pants: "#4a6ad8" }} e="sly" /><pointLight position={[0.3, 1.5, 7.0]} color="#ffd890" intensity={2.2} distance={4} /></Square>); } },
  // 40 a really good sandwich
  { cam: c([1.3, 1.3, 11.4], [0.35, 1.5, 4.2], 38), mood: night, node: () => (<Square well={false}><Tube r={0.014} c="#e8f4ff" pts={[[0.95, 2.35, 4.1], [0.95, 5, 4.1], [0.95, 9, 4.1]]} /><K.Hook p={[0.95, 2.35, 4.1]} k={1.15} yaw={0.1} /><K.Sandwich p={[1.05, 1.18, 4.15]} k={1.5} r={[0.3, -0.2, 0]} /><A p={at(-0.35, 0, 4.2, 1.15, { armL: 1.6, armR: 1.6, pitch: 0.14, legL: 0.4, legR: -0.3, headYaw: -0.35 })} l={{ ...KID, shirt: "#4a6ad8", print: "star", pants: "#4a6ad8" }} e="love" ground={0.01} bar={["10,000", 1, "gold"]} bw={1.2} /><pointLight position={[0.9, 2.1, 5.4]} color="#ffd890" intensity={8} distance={7} /></Square>) },
];
export const SHOT_COUNT = SHOTS.length;

/** short hair pushed back, so the stamp on the forehead can be read */
function Hairline({ p }: { p: Pose }) {
  const f = facePoint(p, 1);
  return (<group position={f} rotation={[0, p.yaw + p.headYaw, 0]}><Bx s={[0.3, 0.09, 0.29]} p={[0, 0.17, -0.02]} c="#5a2f18" round={0.03} /><Bx s={[0.3, 0.26, 0.1]} p={[0, 0.06, -0.11]} c="#5a2f18" round={0.03} />{[-0.1, 0, 0.1].map((x, i) => <Bx key={i} s={[0.09, 0.1, 0.18]} p={[x, 0.225, 0.0]} r={[0.35, 0, -x * 3]} c="#6a3a1e" round={0.03} />)}</group>);
}
function Polaroid() {
  return (<AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", left: 50, top: 150, right: 50, bottom: 190, border: "46px solid #fffdf6", borderBottomWidth: 270, boxShadow: "0 0 0 1200px #0d2a30, inset 0 0 40px rgba(0,0,0,.4)" }} />
    <div style={{ position: "absolute", left: 90, right: 90, bottom: 235, textAlign: "center", fontFamily: "Poppins", fontWeight: 800, color: "#d01020", transform: "rotate(-3deg)", lineHeight: 1.05 }}><div style={{ fontSize: 88 }}>BEST CATCH EVER</div><div style={{ fontSize: 62 }}>LOVE, GARY</div></div>
  </AbsoluteFill>);
}

export const Board: React.FC = () => {
  const f = useCurrentFrame();
  const s = SHOTS[f];
  K.cur.cam = s.cam; K.cur.dy = 0;
  return (<AbsoluteFill style={{ background: "#000" }}><View mood={moodOf(s.mood, `s${f}`, s.cam)} cam={s.cam} t={1.3 + f * 0.37} blur={0}>{s.node()}</View>{s.over}</AbsoluteFill>);
};
