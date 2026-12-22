// The neighbourhood of "The Reflection": an autumn suburb, not one street but a grid. Two east-west roads (z = 0 and
// z = -26) cross three north-south roads (x = -26, 0, 26); houses face every road; orange and red trees, leaf piles,
// falling leaves, low golden light. The school closes the top of the main road (x = 0). Mira's house is on the
// first road, north side, the teal door. Everything sits at NB.o (far from the interiors).
//   local coords: x east, z south (+z toward the lens in most wides), roads 6 m wide, sidewalks 1.8 m
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { textTex } from "../library/props";
import { Ball, Bx, Card, Cyl } from "./sets";

const R = 6; // road width
const SW = 1.8; // sidewalk width
export const NB = {
  o: [200, 0, 0] as V3,
  ew: [0, -26], // z of the east-west roads
  ns: [-26, 0, 26], // x of the north-south roads
  ext: { x0: -48, x1: 48, z0: -52, z1: 22 },
  /** Mira's house: front door (world coords), and the spot on the sidewalk in front of it */
  mira: { house: [209, 0, -8.1] as V3, door: [209.9, 0, -7.9] as V3, walk: [209.9, 0, -3.9] as V3 },
  school: [200, 0, -44] as V3, // front steps (the doors face +z, down the main road)
  cross: [200, 0, 0] as V3, // the main crossroads
};
/** world <- local */
export const nb = (x: number, z: number, y = 0): V3 => [NB.o[0] + x, y, NB.o[2] + z];

// ------------------------------------------------------------------ textures
const lawnTex = () => {
  const t = canvasTexture("nbLawn", 256, 256, (g, W, H) => {
    g.fillStyle = "#7f9a3c"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {
      const x = (i * 97.3) % W, y = (i * 57.1 + (i % 11) * 13) % H;
      g.fillStyle = ["#8aa442", "#738c34", "#94a848", "#6a8530"][i % 4]; g.fillRect(x, y, 3, 5);
    }
    // fallen leaves
    for (let i = 0; i < 70; i++) {
      const x = (i * 131.7) % W, y = (i * 83.9) % H;
      g.fillStyle = ["#e8742a", "#d84a2a", "#f0b030", "#b8582a"][i % 4];
      g.beginPath(); g.ellipse(x, y, 4, 2.6, i, 0, Math.PI * 2); g.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24, 18);
  return t;
};
const roadTex = () => {
  const t = canvasTexture("nbRoad", 256, 256, (g, W, H) => {
    g.fillStyle = "#4a4a52"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 600; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.06)"; g.fillRect((i * 53.7) % W, (i * 91.3) % H, 2, 2); }
    for (let i = 0; i < 10; i++) { g.fillStyle = ["#d8642a", "#c8402a", "#e8a030"][i % 3]; g.beginPath(); g.ellipse((i * 77) % W, (i * 41) % H, 4, 2.5, i, 0, Math.PI * 2); g.fill(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 1);
  return t;
};
const winTex = () =>
  canvasTexture("nbWin", 64, 64, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#bfe0f4"); gr.addColorStop(1, "#5a7a9a");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(8, 0); g.lineTo(22, 0); g.lineTo(4, 30); g.lineTo(0, 30); g.fill();
    g.fillStyle = "#f4ecd8"; g.fillRect(W / 2 - 2, 0, 4, H); g.fillRect(0, H / 2 - 2, W, 4);
  });

// ------------------------------------------------------------------ pieces
const Win: React.FC<{ p: V3; w?: number; h?: number; ry?: number }> = ({ p, w = 0.62, h = 0.72, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Bx s={[w + 0.12, h + 0.12, 0.05]} p={[0, 0, -0.01]} c="#f4ecd8" cast={false} />
    <mesh geometry={geoOf(`nbwin${w}|${h}`, () => new THREE.PlaneGeometry(w, h))} material={plastic("#ffffff", { rough: 0.15, map: winTex() })} position={[0, 0, 0.02]} />
    <Bx s={[w + 0.2, 0.06, 0.12]} p={[0, -h / 2 - 0.07, 0.04]} c="#f4ecd8" cast={false} />
  </group>
);
const gable = (W: number, D: number, rise: number) =>
  geoOf(`nbGable|${W}|${D}|${rise}`, () => {
    const sh = new THREE.Shape();
    sh.moveTo(-W / 2 - 0.35, 0); sh.lineTo(0, rise); sh.lineTo(W / 2 + 0.35, 0); sh.lineTo(-W / 2 - 0.35, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: D + 0.5, bevelEnabled: false });
    g.translate(0, 0, -(D + 0.5) / 2);
    return g;
  });
export type HouseLook = { wall: string; roof: string; door: string; trim?: string; style: 0 | 1 | 2 };
/** a house facing +z, its front wall at local z = 0. style 0 bungalow, 1 two storeys, 2 flat-roofed box + garage */
export const House: React.FC<{ p: V3; yaw?: number; look: HouseLook; flip?: boolean }> = ({ p, yaw = 0, look, flip = false }) => {
  const { wall, roof, door, style } = look;
  const W = style === 2 ? 4.6 : 4.2, H = style === 1 ? 4.9 : 2.8, D = 3.6;
  const dx = flip ? -1 : 1; // door side
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Bx s={[W, H, D]} p={[0, H / 2, -D / 2]} c={wall} rough={0.85} round={0.04} />
      {style === 2 ? (
        <>
          <Bx s={[W + 0.3, 0.18, D + 0.3]} p={[0, H + 0.09, -D / 2]} c={roof} />
          {/* the garage on the other side */}
          <Bx s={[2.6, 2.4, D]} p={[-dx * (W / 2 + 1.3), 1.2, -D / 2]} c={wall} rough={0.85} round={0.03} />
          <Bx s={[2.2, 1.9, 0.05]} p={[-dx * (W / 2 + 1.3), 0.95, 0.02]} c="#e8e4dc" />
          {[0.4, 0.8, 1.2, 1.6].map((y) => <Bx key={y} s={[2.2, 0.025, 0.03]} p={[-dx * (W / 2 + 1.3), y, 0.05]} c="#c8c4bc" cast={false} />)}
          <Bx s={[2.9, 0.14, D + 0.2]} p={[-dx * (W / 2 + 1.3), 2.47, -D / 2]} c={roof} />
        </>
      ) : (
        <mesh geometry={gable(W, D, style === 1 ? 1.7 : 1.5)} material={plastic(roof, { rough: 0.7, flat: true })} position={[0, H, -D / 2]} castShadow receiveShadow />
      )}
      {style !== 2 ? <Bx s={[0.4, 0.9, 0.4]} p={[-dx * 1.2, H + 0.9, -D / 2 - 0.4]} c="#8a4a3a" /> : null}
      {/* door, step, porch light */}
      <Bx s={[0.85, 1.7, 0.08]} p={[dx * 0.9, 0.95, 0.03]} c={door} />
      <Bx s={[0.85 + 0.16, 0.08, 0.1]} p={[dx * 0.9, 1.84, 0.04]} c="#f4ecd8" />
      <Ball r={0.04} p={[dx * 0.9 + 0.3 * dx, 0.95, 0.1]} c="#e8c040" rough={0.2} seg={8} />
      <Bx s={[1.3, 0.14, 0.6]} p={[dx * 0.9, 0.07, 0.3]} c="#c8bca8" />
      <Win p={[-dx * 0.95, 1.4, 0.03]} w={0.9} />
      {style === 1 ? (
        <>
          <Win p={[-dx * 0.95, 3.5, 0.03]} />
          <Win p={[dx * 0.95, 3.5, 0.03]} />
        </>
      ) : null}
      {style === 2 ? <Win p={[dx * 0.2 - dx * 1.4, 2.1, 0.03]} w={1.3} h={0.42} /> : null}
      <Blob p={[0, 0, 0.05]} sx={W + 0.8} sz={0.8} op={0.45} />
    </group>
  );
};
/** an autumn tree: trunk + three chunky canopy blocks (orange, red, gold, or a late green) */
const LEAF = ["#e8742a", "#d8442a", "#f0b030", "#c8582a", "#9aa83a"];
export const AutumnTree: React.FC<{ p: V3; s?: number; c?: number; seed?: number }> = ({ p, s = 1, c = 0, seed = 0 }) => {
  const col = LEAF[c % LEAF.length], col2 = LEAF[(c + 2) % LEAF.length];
  const r = (k: number) => Math.sin(seed * 12.9 + k * 78.2) * 0.5;
  return (
    <group position={p} scale={s}>
      <Bx s={[0.28, 2.0, 0.28]} p={[0, 1.0, 0]} c="#6a4a32" />
      <Bx s={[0.12, 0.7, 0.12]} p={[0.25, 1.75, 0]} r={[0, 0, -0.7]} c="#6a4a32" />
      <Bx s={[2.1, 1.4, 2.0]} p={[r(1) * 0.3, 2.6, r(2) * 0.3]} r={[0, r(3), 0]} c={col} round={0.3} rough={0.85} />
      <Bx s={[1.5, 1.1, 1.5]} p={[0.5 + r(4) * 0.3, 3.35, r(5) * 0.4]} r={[0, r(6) + 0.6, 0]} c={col2} round={0.28} rough={0.85} />
      <Bx s={[1.3, 1.0, 1.3]} p={[-0.55, 3.2, 0.3 + r(7) * 0.3]} r={[0, r(8) - 0.4, 0]} c={col} round={0.26} rough={0.85} />
      <Blob p={[0, 0, 0]} sx={2.6} sz={2.4} op={0.4} />
    </group>
  );
};
const LeafPile: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    {[[0, 0, 0.5, "#e8742a"], [0.3, 0.1, 0.36, "#d8442a"], [-0.28, -0.08, 0.34, "#f0b030"], [0.05, -0.25, 0.3, "#c8582a"]].map(([x, z, r, c], i) => (
      <Ball key={i} r={r as number} p={[x as number, (r as number) * 0.35, z as number]} s={[1, 0.5, 1]} c={c as string} rough={0.9} seg={10} />
    ))}
  </group>
);
const Mailbox: React.FC<{ p: V3; c: string; yaw?: number }> = ({ p, c, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Bx s={[0.1, 1.0, 0.1]} p={[0, 0.5, 0]} c="#6a4a32" />
    <Bx s={[0.28, 0.24, 0.46]} p={[0, 1.1, 0]} c={c} round={0.08} />
    <Bx s={[0.03, 0.18, 0.06]} p={[0.15, 1.24, -0.1]} c="#e8302a" />
  </group>
);
const Fence: React.FC<{ p: V3; len: number; yaw?: number; c?: string }> = ({ p, len, yaw = 0, c = "#f4f0e6" }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {Array.from({ length: Math.floor(len / 0.3) }, (_, i) => <Bx key={i} s={[0.1, 0.8, 0.04]} p={[-len / 2 + 0.15 + i * 0.3, 0.4, 0]} c={c} cast={false} />)}
    <Bx s={[len, 0.06, 0.05]} p={[0, 0.55, -0.03]} c={c} cast={false} />
  </group>
);
// (no stop signs: the corners read as a town, not a test track)
export const StopSign: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Cyl r={0.04} h={2.3} p={[0, 1.15, 0]} c="#9aa0a8" />
    <Cyl r={0.34} h={0.04} p={[0, 2.25, 0.03]} rot={[Math.PI / 2, 0, 0]} seg={8} c="#d8282a" rough={0.4} />
    <Card tex={textTex("stop", ["STOP"], { w: 256, h: 128, fg: "#ffffff" })} w={0.5} h={0.25} p={[0, 2.25, 0.055]} />
  </group>
);
const Lamp: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Cyl r={0.06} h={4.2} p={[0, 2.1, 0]} c="#2f3a44" />
    <Bx s={[0.08, 0.08, 1.0]} p={[0, 4.15, 0.45]} c="#2f3a44" />
    <Bx s={[0.3, 0.12, 0.42]} p={[0, 4.08, 0.95]} c="#f4ecd0" e={0.15} />
  </group>
);
const Car: React.FC<{ p: V3; c: string; yaw?: number }> = ({ p, c, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Bx s={[1.2, 0.6, 2.6]} p={[0, 0.55, 0]} c={c} rough={0.3} round={0.1} />
    <Bx s={[1.1, 0.5, 1.5]} p={[0, 1.08, -0.15]} c={c} rough={0.3} round={0.12} />
    <Bx s={[1.12, 0.36, 1.36]} p={[0, 1.1, -0.15]} c="#22304a" rough={0.1} round={0.06} />
    {[-0.6, 0.6].map((x) => [-0.85, 0.85].map((z) => <Cyl key={`${x}${z}`} r={0.26} h={0.2} p={[x, 0.26, z]} c="#1a1a22" rot={[0, 0, Math.PI / 2]} seg={18} />))}
    <Blob p={[0, 0, 0]} sx={1.6} sz={3.0} op={0.55} />
  </group>
);

/** a traffic light on a corner: pole, an arm over the road, a three-lamp head (green) */
const TrafficLight: React.FC<{ p: V3; yaw?: number; t: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Cyl r={0.07} h={4.6} p={[0, 2.3, 0]} c="#3a4048" />
    <Bx s={[0.08, 0.08, 2.6]} p={[0, 4.5, -1.25]} c="#3a4048" />
    <Bx s={[0.34, 0.95, 0.3]} p={[0, 4.0, -2.4]} c="#2a2e34" round={0.04} />
    {[["#ff3a2a", 0.3, 0.15], ["#ffc020", 0.0, 0.15], ["#3aff7a", -0.3, 1.6]].map(([c, y, e], i) => (
      <Ball key={i} r={0.09} p={[0, 4.0 + (y as number), -2.24]} c={c as string} e={e as number} seg={10} />
    ))}
  </group>
);

// ------------------------------------------------------------------ downtown
const awningTex = (a: string, b: string) => {
  const t = canvasTexture(`awn|${a}|${b}`, 128, 32, (g, W, H) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect((i * W) / 8, 0, W / 8, H); } });
  return t;
};
const shopWinTex = (k: number) =>
  canvasTexture(`shopWin|${k}`, 128, 96, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#ffe8b8"); gr.addColorStop(1, "#e8a868");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // shelves and things on them
    g.fillStyle = "#8a5a3a"; [H * 0.38, H * 0.7].forEach((y) => g.fillRect(6, y, W - 12, 4));
    const cols = ["#e8402a", "#2a7de1", "#3fae4a", "#ffd23a", "#ff6ab4", "#8a4fd8"];
    for (let i = 0; i < 14; i++) { g.fillStyle = cols[(i + k) % 6]; const x = 10 + (i % 7) * 16, y = i < 7 ? H * 0.38 : H * 0.7; g.fillRect(x, y - 10 - ((i * 7 + k) % 6), 11, 10 + ((i * 7 + k) % 6)); }
    g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(14, 0); g.lineTo(34, 0); g.lineTo(6, H); g.lineTo(0, H); g.fill();
  });
const brickTex = (c: string) => {
  const t = canvasTexture(`brick|${c}`, 128, 128, (g, W, H) => {
    g.fillStyle = c; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(0,0,0,0.14)";
    for (let r = 0; r < 16; r++) { g.fillRect(0, r * 8, W, 1.5); for (let k = 0; k < 8; k++) g.fillRect(k * 16 + (r % 2) * 8, r * 8, 1.5, 8); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  return t;
};
export type ShopLook = { name: string; wall: string; awning: [string, string]; trim: string; brick?: boolean; tall?: boolean };
const SHOPS: ShopLook[] = [
  { name: "BAKERY", wall: "#e8c8a0", awning: ["#e0303a", "#f4f0e6"], trim: "#f4f0e6" },
  { name: "DINER", wall: "#a8d8d0", awning: ["#2a8a8a", "#f4f0e6"], trim: "#e0303a" },
  { name: "BARBER", wall: "#b8583a", awning: ["#2a4a9a", "#f4f0e6"], trim: "#f4f0e6", brick: true },
  { name: "BOOKS", wall: "#5a7a5a", awning: ["#3a5a3a", "#e8d8a8"], trim: "#e8d8a8" },
  { name: "TOYS", wall: "#f0d060", awning: ["#e8402a", "#ffd23a"], trim: "#2a5ae0" },
  { name: "CINEMA", wall: "#8a3a3a", awning: ["#1a1a22", "#ffd23a"], trim: "#ffd23a", brick: true, tall: true },
  { name: "ICE CREAM", wall: "#ffb8d0", awning: ["#ff6ab4", "#f4f0e6"], trim: "#f4f0e6" },
  { name: "HARDWARE", wall: "#a86a3a", awning: ["#3a7a3a", "#f4f0e6"], trim: "#f4f0e6", brick: true },
  { name: "FLOWERS", wall: "#d8c0e0", awning: ["#8a4fd8", "#f4f0e6"], trim: "#f4f0e6" },
  { name: "PIZZA", wall: "#c84a2a", awning: ["#3fae4a", "#f4f0e6"], trim: "#f4f0e6", brick: true },
  { name: "POST OFFICE", wall: "#d8d4c8", awning: ["#2a4a8a", "#f4f0e6"], trim: "#2a4a8a" },
  { name: "PHOTO", wall: "#4a5a7a", awning: ["#e8b030", "#1a1a22"], trim: "#e8b030" },
];
/** a two-storey shopfront facing +z, its front at local z = 0, 8 m wide */
export const Shop: React.FC<{ p: V3; yaw?: number; look: ShopLook; k: number }> = ({ p, yaw = 0, look, k }) => {
  const W = 7.9, H = look.tall ? 7.4 : 6.2, D = 7;
  const map = look.brick ? brickTex(look.wall) : undefined;
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Bx s={[W, H, D]} p={[0, H / 2, -D / 2]} c={look.brick ? "#ffffff" : look.wall} map={map} rough={0.9} round={0.02} />
      <Bx s={[W + 0.2, 0.35, 0.3]} p={[0, H + 0.05, 0.05]} c={look.trim} />
      {/* the shop: a big lit window either side of the door */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <Bx s={[2.9, 2.2, 0.06]} p={[sd * 2.05, 1.55, 0.02]} c={look.trim} />
          <mesh geometry={geoOf("shopWin", () => new THREE.PlaneGeometry(2.7, 2.0))} material={plastic("#ffffff", { rough: 0.2, map: shopWinTex(k * 2 + (sd > 0 ? 1 : 0)), emissive: "#ffd8a0", ei: 0.35 })} position={[sd * 2.05, 1.55, 0.06]} />
        </group>
      ))}
      <Bx s={[1.1, 2.3, 0.08]} p={[0, 1.15, 0.03]} c="#3a2a24" />
      <Bx s={[0.8, 1.2, 0.02]} p={[0, 1.45, 0.08]} c="#ffd8a0" e={0.4} />
      <Bx s={[W - 0.4, 0.2, 0.25]} p={[0, 0.1, 0.12]} c="#8a8478" />
      {/* the awning (striped, sloping out over the sidewalk) and the sign */}
      <mesh geometry={geoOf("awning", () => new THREE.PlaneGeometry(W - 0.4, 1.3))} material={plastic("#ffffff", { map: awningTex(look.awning[0], look.awning[1]), rough: 0.7, side: THREE.DoubleSide })} position={[0, 2.95, 0.55]} rotation={[-1.05, 0, 0]} castShadow />
      <Card tex={textTex(`shop|${look.name}`, [look.name], { w: 512, h: 128, bg: look.awning[0], fg: "#ffffff" })} w={4.2} h={1.05} p={[0, 3.95, 0.04]} />
      {/* upstairs: three windows with sills, one with a plant */}
      {[-2.6, 0, 2.6].map((x) => <Win key={x} p={[x, H - 1.55, 0.03]} w={1.0} h={1.25} />)}
      <Bx s={[0.8, 0.22, 0.25]} p={[2.6, H - 2.2, 0.18]} c="#8a4a2a" />
      <Ball r={0.22} p={[2.6, H - 1.98, 0.18]} s={[1.6, 0.8, 0.8]} c="#e8742a" />
    </group>
  );
};
const Bench: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Bx s={[1.6, 0.06, 0.45]} p={[0, 0.45, 0]} c="#8a5a32" />
    <Bx s={[1.6, 0.4, 0.06]} p={[0, 0.72, -0.2]} c="#8a5a32" />
    {[-0.7, 0.7].map((x) => <Bx key={x} s={[0.06, 0.45, 0.45]} p={[x, 0.22, 0]} c="#2a2e34" />)}
  </group>
);
const Planter: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Bx s={[0.8, 0.5, 0.8]} p={[0, 0.25, 0]} c="#8a7a6a" />
    {[[0, 0, "#e8742a"], [0.2, 0.15, "#f0b030"], [-0.18, -0.12, "#d8442a"]].map(([x, z, c], i) => <Ball key={i} r={0.22} p={[x as number, 0.62, z as number]} c={c as string} seg={10} />)}
  </group>
);
export const Pumpkin: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Ball r={0.2} p={[0, 0.16, 0]} s={[1.2, 0.8, 1.2]} c="#f07a1a" rough={0.6} seg={12} />
    <Bx s={[0.04, 0.1, 0.04]} p={[0, 0.34, 0]} c="#4a6a2a" />
  </group>
);
/** the town square in front of the school: lawn, paths, a gazebo, the clock tower (3:00), benches, a big tree */
const Square: React.FC = () => {
  const z0 = NB.ew[1] - (R / 2 + SW), z1 = NB.school[2] - NB.o[2] + 3.5, cz = (z0 + z1) / 2, L = z0 - z1;
  return (
    <group>
      <Bx s={[20, 0.04, L]} p={[0, 0.02, cz]} c="#8aa848" round={0} cast={false} />
      <Bx s={[2.4, 0.06, L]} p={[0, 0.03, cz]} c="#d8ccb0" round={0} cast={false} />
      <Bx s={[20, 0.06, 2.0]} p={[0, 0.031, cz]} c="#d8ccb0" round={0} cast={false} />
      {/* the gazebo */}
      <group position={[-6, 0, cz]}>
        <Cyl r={2.1} h={0.3} p={[0, 0.15, 0]} seg={8} c="#f4f0e6" />
        {Array.from({ length: 8 }, (_, i) => <Bx key={i} s={[0.14, 2.4, 0.14]} p={[Math.cos((i * Math.PI) / 4) * 1.85, 1.5, Math.sin((i * Math.PI) / 4) * 1.85]} c="#f4f0e6" />)}
        <mesh geometry={geoOf("gazRoof", () => new THREE.ConeGeometry(2.5, 1.3, 8))} material={plastic("#3a6a5a", { rough: 0.6, flat: true })} position={[0, 3.35, 0]} castShadow />
        <Ball r={0.14} p={[0, 4.05, 0]} c="#e8c040" rough={0.2} />
      </group>
      {/* the clock tower */}
      <group position={[6, 0, cz]}>
        <Bx s={[2.0, 9, 2.0]} p={[0, 4.5, 0]} c="#ffffff" map={brickTex("#a85a3a")} />
        <Bx s={[2.4, 0.3, 2.4]} p={[0, 9.1, 0]} c="#e8dcc8" />
        <mesh geometry={geoOf("towerRoof", () => new THREE.ConeGeometry(1.7, 2.4, 4))} material={plastic("#2a4a4a", { rough: 0.6, flat: true })} position={[0, 10.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow />
        {[0, 1, 2, 3].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI) / 2, 0]}>
            <group position={[0, 7.6, 1.02]}>
              <Cyl r={0.7} h={0.06} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c="#f4f0e0" />
              <Bx s={[0.07, 0.5, 0.02]} p={[0, 0.22, 0.05]} c="#1a1a22" />
              <Bx s={[0.38, 0.07, 0.02]} p={[0.18, 0, 0.05]} c="#1a1a22" />
            </group>
          </group>
        ))}
      </group>
      {[-1, 1].map((sd) => <Bench key={sd} p={[sd * 2.6, 0, z0 - 3]} yaw={sd * Math.PI / 2} />)}
      {[-1, 1].map((sd) => <Planter key={`pl${sd}`} p={[sd * 1.8, 0, z0 - 0.8]} />)}
      <AutumnTree p={[-8.5, 0, z0 - 2.5]} s={1.5} c={1} seed={77} />
      <AutumnTree p={[9, 0, z1 + 2.5]} s={1.4} c={2} seed={78} />
    </group>
  );
};
/** skyline beyond the woods: a water tower and a church steeple */
const Skyline: React.FC = () => (
  <group>
    <group position={[-58, 0, -66]}>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Bx key={i} s={[0.3, 14, 0.3]} p={[a * 2.2, 7, b * 2.2]} r={[b * 0.06, 0, -a * 0.06]} c="#7a8a9a" />)}
      <Cyl r={4.2} h={5} p={[0, 16.4, 0]} c="#c8d8e0" rough={0.4} seg={24} />
      <mesh geometry={geoOf("wtRoof", () => new THREE.ConeGeometry(4.4, 1.8, 24))} material={plastic("#9ab0c0", { rough: 0.4 })} position={[0, 19.8, 0]} />
      <Card tex={textTex("wtName", ["MAPLE ROW"], { w: 512, h: 128, fg: "#2a4a6a" })} w={6} h={1.5} p={[0, 16.5, 4.25]} />
    </group>
    <group position={[52, 0, -70]}>
      <Bx s={[7, 6, 12]} p={[0, 3, 0]} c="#f4f0e6" />
      <mesh geometry={gable(7, 12, 3)} material={plastic("#5a3a3a", { rough: 0.7, flat: true })} position={[0, 6, 0]} />
      <Bx s={[2.4, 11, 2.4]} p={[0, 5.5, 6.5]} c="#f4f0e6" />
      <mesh geometry={geoOf("steeple", () => new THREE.ConeGeometry(1.7, 7, 4))} material={plastic("#5a3a3a", { rough: 0.7, flat: true })} position={[0, 14.5, 6.5]} rotation={[0, Math.PI / 4, 0]} />
    </group>
  </group>
);
/** power poles with sagging wires along the south side of the first road */
const PowerLine: React.FC = () => {
  const z = NB.ew[0] + R / 2 + SW + 0.4, xs = Array.from({ length: 9 }, (_, i) => -44 + i * 11);
  return (
    <group>
      {xs.map((x) => (
        <group key={x} position={[x, 0, z]}>
          <Cyl r={0.12} h={7.5} p={[0, 3.75, 0]} c="#6a4a32" />
          <Bx s={[1.8, 0.12, 0.12]} p={[0, 7.0, 0]} c="#6a4a32" />
        </group>
      ))}
      {xs.slice(0, -1).flatMap((x, i) => [-0.7, 0.7].map((dx) => {
        const len = 11, g = new THREE.CatmullRomCurve3([new THREE.Vector3(x + dx, 7.05, z), new THREE.Vector3(x + dx + len / 2, 6.6, z), new THREE.Vector3(x + dx + len, 7.05, z)]);
        return <mesh key={`${i}${dx}`} geometry={geoOf(`wire|${x}|${dx}`, () => new THREE.TubeGeometry(g, 12, 0.015, 4))} material={plastic("#1a1a22")} />;
      }))}
    </group>
  );
};

/** the school: a brick block with a clock (it reads 3:00), steps, a flag, a yellow bus */
const School: React.FC = () => {
  const x = NB.school[0] - NB.o[0], z = NB.school[2] - NB.o[2];
  return (
    <group position={[x, 0, z]}>
      <Bx s={[16, 6, 7]} p={[0, 3, -3.5]} c="#b8583a" rough={0.9} round={0.05} />
      <Bx s={[16.4, 0.4, 7.4]} p={[0, 6.2, -3.5]} c="#e8dcc8" />
      <Bx s={[5, 7.6, 7.2]} p={[0, 3.8, -3.6]} c="#c8683a" rough={0.9} round={0.05} />
      <Bx s={[5.4, 0.4, 7.6]} p={[0, 7.7, -3.6]} c="#e8dcc8" />
      <Card tex={textTex("schoolSign", ["MAPLE ROW SCHOOL"], { w: 1024, h: 160, fg: "#f4ecd8" })} w={4.4} h={0.7} p={[0, 5.0, 0.02]} />
      <group position={[0, 6.55, 0.03]}>
        <Cyl r={0.55} h={0.08} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c="#f4f4ee" />
        <Bx s={[0.05, 0.36, 0.02]} p={[0, 0.16, 0.05]} c="#1a1a22" />
        <Bx s={[0.28, 0.05, 0.02]} p={[0.13, 0, 0.05]} c="#1a1a22" />
      </group>
      <Bx s={[2.4, 2.6, 0.08]} p={[0, 1.6, 0.03]} c="#2a4a6a" />
      <Bx s={[0.06, 2.6, 0.1]} p={[0, 1.6, 0.06]} c="#e8dcc8" />
      {[0, 1, 2].map((i) => <Bx key={i} s={[4 - i * 0.4, 0.15, 0.5]} p={[0, 0.075 + i * 0.15, 1.3 - i * 0.4]} c="#c8c4bc" />)}
      {[-6, -4, 4, 6].flatMap((wx) => [1.6, 4.2].map((wy) => <Win key={`${wx}${wy}`} p={[wx, wy, 0.03]} w={1.2} h={1.0} />))}
      <Cyl r={0.05} h={8} p={[-4.2, 4, 3.6]} c="#c8c8d0" />
      <Bx s={[1.2, 0.75, 0.02]} p={[-3.55, 7.4, 3.6]} c="#2a6ad8" />
      {/* the bus */}
      <group position={[5.8, 0, 3.2]}>
        <Bx s={[7, 2.2, 2.3]} p={[0, 1.4, 0]} c="#f0b81a" rough={0.4} round={0.15} />
        <Bx s={[7.02, 0.6, 2.32]} p={[0, 1.95, 0]} c="#2a3448" rough={0.1} />
        <Bx s={[7.04, 0.1, 2.34]} p={[0, 1.1, 0]} c="#1a1a22" />
        {[-2.4, 2.2].map((bx) => [-1.1, 1.1].map((bz) => <Cyl key={`${bx}${bz}`} r={0.45} h={0.3} p={[bx, 0.45, bz]} rot={[Math.PI / 2, 0, 0]} c="#1a1a22" seg={18} />))}
        <Blob p={[0, 0, 0]} sx={7.6} sz={2.8} op={0.55} />
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ the layout (deterministic)
const PAL: HouseLook[] = [
  { wall: "#f0d8a8", roof: "#7a3a2a", door: "#2a5a8a", style: 0 },
  { wall: "#a8c8d8", roof: "#3a3a4a", door: "#e8402a", style: 1 },
  { wall: "#f4f0e6", roof: "#4a5a3a", door: "#d89a2a", style: 2 },
  { wall: "#e8a888", roof: "#5a3a3a", door: "#f4f0e6", style: 1 },
  { wall: "#c8d8a8", roof: "#6a4a2a", door: "#8a3a6a", style: 0 },
  { wall: "#d8c0e0", roof: "#3a3448", door: "#2a8a5a", style: 0 },
  { wall: "#f0e0b0", roof: "#2a3a5a", door: "#c83a2a", style: 2 },
  { wall: "#b8a088", roof: "#3a2a24", door: "#f0c040", style: 1 },
];
export const MIRA_HOUSE: HouseLook = { wall: "#f4e8d0", roof: "#2a5a5a", door: "#1fb5a0", style: 1 };
type Lot = { x: number; z: number; yaw: number; look: HouseLook; flip: boolean; mira?: boolean };
const near = (v: number, list: number[], d: number) => list.some((r) => Math.abs(v - r) < d);
const LOTS: Lot[] = (() => {
  const lots: Lot[] = [];
  let k = 0;
  // along the east-west roads: north side faces +z (yaw 0), south side faces -z (yaw PI)
  for (const rz of [NB.ew[0]])
    for (let x = -42; x <= 42; x += 8.5) {
      if (near(x, NB.ns, 7.5)) continue;
      for (const side of [-1, 1]) {
        if (rz === NB.ew[1] && side === -1 && Math.abs(x) < 10) continue; // the school's front yard
        const z = rz + side * (R / 2 + SW + 3.3);
        const mira = rz === 0 && side === -1 && Math.abs(x - 9) < 0.1;
        lots.push({ x, z, yaw: side === -1 ? 0 : Math.PI, look: mira ? MIRA_HOUSE : PAL[k++ % PAL.length], flip: mira ? false : (k % 3) === 0, mira });
      }
    }
  return lots;
})();

/** falling leaves round a point (world coords): pure functions of t */
export const FallingLeaves: React.FC<{ t: number; c: V3; r?: number; n?: number }> = ({ t, c, r = 4, n = 36 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const h = (k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return s - Math.floor(s); };
      const fall = 0.55 + 0.4 * h(1), T = 4.2 / fall;
      const u = ((t + h(2) * T) % T) / T;
      const y = 4.2 * (1 - u);
      const x = c[0] + (h(3) - 0.5) * 2 * r + 0.35 * Math.sin(t * 2.1 + i);
      const z = c[2] + (h(4) - 0.5) * 2 * r + 0.25 * Math.cos(t * 1.7 + i);
      return (
        <mesh key={i} geometry={geoOf("fallLeaf", () => new THREE.PlaneGeometry(0.09, 0.06))} material={plastic(LEAF[i % 4], { rough: 0.8, side: THREE.DoubleSide })} position={[x, y, z]} rotation={[t * 3 + i, t * 2.3 + i * 0.7, t * 1.3]} />
      );
    })}
  </>
);

export const Neighbourhood: React.FC<{ t: number; leaves?: V3; children?: React.ReactNode }> = ({ t, leaves, children }) => {
  const { ext } = NB;
  const W = ext.x1 - ext.x0, D = ext.z1 - ext.z0;
  return (
    <group>
      <group position={NB.o}>
        {/* lawns everywhere, then the roads, sidewalks and kerbs on top */}
        <mesh geometry={geoOf(`nbLawn|${W}|${D}`, () => new THREE.PlaneGeometry(W + 80, D + 80))} material={plastic("#ffffff", { map: lawnTex(), rough: 0.95 })} position={[(ext.x0 + ext.x1) / 2, 0, (ext.z0 + ext.z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
        {NB.ew.map((z) => (
          <group key={`ew${z}`}>
            <mesh geometry={geoOf(`nbRoadEW|${W}`, () => new THREE.PlaneGeometry(W, R))} material={plastic("#ffffff", { map: roadTex(), rough: 0.85 })} position={[0, 0.006, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
            {[-1, 1].map((s) => <Bx key={s} s={[W, 0.12, SW]} p={[0, 0.06, z + s * (R / 2 + SW / 2)]} c="#a8a49c" rough={0.9} round={0.02} cast={false} />)}
            {Array.from({ length: 24 }, (_, i) => -46 + i * 4).filter((x) => !near(x, NB.ns, 4.5)).map((x) => (
              <Bx key={x} s={[1.4, 0.01, 0.14]} p={[x, 0.012, z]} c="#f0d070" round={0} cast={false} />
            ))}
          </group>
        ))}
        {NB.ns.map((x) => (
          <group key={`ns${x}`}>
            <mesh geometry={geoOf(`nbRoadNS|${D}`, () => new THREE.PlaneGeometry(R, D))} material={plastic("#ffffff", { map: roadTex(), rough: 0.85 })} position={[x, 0.007, (ext.z0 + ext.z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
            {[-1, 1].map((s) => <Bx key={s} s={[SW, 0.121, D]} p={[x + s * (R / 2 + SW / 2), 0.06, (ext.z0 + ext.z1) / 2]} c="#a8a49c" rough={0.9} round={0.02} cast={false} />)}
            {Array.from({ length: 18 }, (_, i) => ext.z0 + 2 + i * 4).filter((z) => !near(z, NB.ew, 4.5)).map((z) => (
              <Bx key={z} s={[0.14, 0.01, 1.4]} p={[x, 0.013, z]} c="#f0d070" round={0} cast={false} />
            ))}
          </group>
        ))}
        {/* crossings: zebra stripes on all four arms, a stop sign on two corners, an asphalt patch over the sidewalks */}
        {NB.ns.flatMap((x) => NB.ew.map((z) => (
          <group key={`x${x}${z}`}>
            <mesh geometry={geoOf("nbX", () => new THREE.PlaneGeometry(R + 2 * SW, R + 2 * SW))} material={plastic("#ffffff", { map: roadTex(), rough: 0.85 })} position={[x, 0.125, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
            {[-1, 1].map((s) => Array.from({ length: 6 }, (_, i) => (
              <group key={`${s}${i}`}>
                <Bx s={[0.45, 0.01, 1.3]} p={[x - R / 2 + 0.5 + i * 1.0, 0.132, z + s * (R / 2 + 0.9)]} c="#f4f4ee" round={0} cast={false} />
                <Bx s={[1.3, 0.01, 0.45]} p={[x + s * (R / 2 + 0.9), 0.133, z - R / 2 + 0.5 + i * 1.0]} c="#f4f4ee" round={0} cast={false} />
              </group>
            )))}
            {z === NB.ew[1] ? (
              <>
                <TrafficLight p={[x + R / 2 + 0.5, 0.12, z + R / 2 + 0.5]} yaw={Math.PI / 4} t={0} />
                <TrafficLight p={[x - R / 2 - 0.5, 0.12, z - R / 2 - 0.5]} yaw={(-3 * Math.PI) / 4} t={0} />
              </>
            ) : null}
          </group>
        )))}
        {/* houses with a path, a mailbox, sometimes a fence, a car in the drive */}
        {LOTS.map((l, i) => {
          const fwd: [number, number] = [Math.sin(l.yaw), Math.cos(l.yaw)];
          const side: [number, number] = [Math.cos(l.yaw), -Math.sin(l.yaw)];
          const at = (f: number, s: number): V3 => [l.x + fwd[0] * f + side[0] * s, 0, l.z + fwd[1] * f + side[1] * s];
          const d = l.flip ? -0.9 : 0.9;
          return (
            <group key={i}>
              <House p={[l.x, 0, l.z]} yaw={l.yaw} look={l.look} flip={l.flip} />
              <Bx s={[0.9, 0.03, 2.6]} p={at(1.4, d)} r={[0, l.yaw, 0]} c="#c8c0b0" round={0} cast={false} />
              <Mailbox p={at(2.9, d + 0.9)} yaw={l.yaw} c={["#2a5ae0", "#e0402a", "#2aa060", "#e0b02a", "#8a4fd8"][i % 5]} />
              {i % 3 === 1 ? <Fence p={at(2.5, -d * 2.2)} len={2.6} yaw={l.yaw} c={i % 2 ? "#f4f0e6" : "#8a5a3a"} /> : null}
              {i % 4 === 2 ? <Car p={at(1.6, -d * 3.3)} yaw={l.yaw} c={["#3a7ad8", "#d84a3a", "#e8e4dc", "#3a8a5a"][i % 4]} /> : null}
              {i % 2 === 0 ? <LeafPile p={at(1.8, -d * 1.6)} s={0.8 + (i % 3) * 0.2} /> : null}
              <Pumpkin p={at(0.45, d + 0.55)} s={0.9 + (i % 3) * 0.15} />
              {i % 2 === 1 ? <Pumpkin p={at(0.5, d - 0.6)} s={0.7} /> : null}
              {i % 3 === 0 ? <Bx s={[3.2, 0.7, 0.6]} p={at(2.6, -d * 2.4)} r={[0, l.yaw, 0]} c="#4a6a2a" round={0.25} rough={0.95} /> : null}
            </group>
          );
        })}
        {/* street trees between the lots and along the main road */}
        {[NB.ew[0]].flatMap((z) => Array.from({ length: 12 }, (_, i) => -45 + i * 8.5 + 4.25).filter((x) => !near(x, NB.ns, 6.5)).flatMap((x, i) =>
          [-1, 1].map((s) => <AutumnTree key={`t${z}${x}${s}`} p={[x, 0, z + s * (R / 2 + SW + 0.9)]} s={0.95 + ((i + s) % 3) * 0.12} c={(i * 2 + s + 4) % 5} seed={i * 7 + s} />)))}
        {NB.ns.flatMap((x) => [-19, -12, -6].flatMap((z, i) => [-1, 1].map((sd) => <AutumnTree key={`m${x}${z}${sd}`} p={[x + sd * (R / 2 + SW + 0.9), 0, z]} s={1.1} c={(i + (sd > 0 ? 1 : 3) + x) % 5} seed={20 + i * 3 + sd + x} />)))}
        {NB.ns.flatMap((x) => [-19, -12, -6].flatMap((z, i) => [-1, 1].map((sd) => <Fence key={`f${x}${z}${sd}`} p={[x + sd * (R / 2 + SW + 2.6), 0, z + 3.2]} len={5} yaw={Math.PI / 2} c={(i + sd) % 2 ? "#f4f0e6" : "#8a5a3a"} />)))}
        {/* lamps on every corner */}
        {NB.ns.flatMap((x) => NB.ew.map((z) => <Lamp key={`l${x}${z}`} p={[x - R / 2 - 0.5, 0.12, z + R / 2 + 0.5]} yaw={Math.PI / 4} />))}
        <School />
        <Square />
        <Skyline />
        <PowerLine />
        {/* Main Street (the second east-west road): shopfronts both sides, parked cars and benches at the kerb */}
        {(() => {
          const z = NB.ew[1], out: React.ReactNode[] = [];
          let k = 0;
          for (let x = -44; x <= 44; x += 8.5) {
            if (near(x, NB.ns, 6)) continue;
            for (const sd of [-1, 1]) {
              if (sd === -1 && Math.abs(x) < 11) continue; // the square
              const zf = z + sd * (R / 2 + SW);
              out.push(<Shop key={`s${x}${sd}`} p={[x, 0, zf]} yaw={sd === -1 ? 0 : Math.PI} look={SHOPS[k % SHOPS.length]} k={k} />);
              if (k % 2 === 0) out.push(<Car key={`c${x}${sd}`} p={[x + 2.2, 0, z + sd * (R / 2 - 0.8)]} yaw={Math.PI / 2} c={["#3a7ad8", "#d84a3a", "#e8e4dc", "#3a8a5a", "#ffc020"][k % 5]} />);
              if (k % 3 === 1) out.push(<Bench key={`b${x}${sd}`} p={[x - 1.5, 0.12, z + sd * (R / 2 + 0.6)]} yaw={sd === -1 ? Math.PI : 0} />);
              if (k % 3 === 2) out.push(<Planter key={`p${x}${sd}`} p={[x - 3.6, 0.12, z + sd * (R / 2 + 0.5)]} />);
              k++;
            }
          }
          return out;
        })()}
        {/* hills and far trees close the edges */}
        {[[-95, -95, 26, "#7a8a4a"], [-20, -120, 30, "#8a8448"], [60, -110, 28, "#7a8a4a"], [110, -40, 24, "#8a8448"], [-110, -10, 22, "#7a8a4a"]].map(([x, z, r, c], i) => (
          <Ball key={i} r={r as number} p={[x as number, -(r as number) * 0.7, z as number]} s={[1.8, 1, 1]} c={c as string} rough={1} seg={20} />
        ))}
        {/* a far ring of autumn woods behind the last houses */}
        {Array.from({ length: 34 }, (_, i) => {
          const a = (i / 34) * Math.PI * 2, rr = 60 + (i % 3) * 4;
          return <AutumnTree key={`w${i}`} p={[Math.cos(a) * rr, 0, -15 + Math.sin(a) * rr * 0.75]} s={2.2 + (i % 4) * 0.3} c={i % 5} seed={i + 50} />;
        })}
      </group>
      {leaves ? <FallingLeaves t={t} c={leaves} /> : null}
      {children}
    </group>
  );
};
