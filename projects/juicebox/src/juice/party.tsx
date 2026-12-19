// Props of "The Juice Box" (our own designs): LeBron's house on the night street (an open doorway, a hinged door, a
// window the cat sits in, a porch deck, party lights, balloons and a birthday banner), the apple juice box, the cake,
// the mayor's gold key, the gold invite and the NOT YOU card. Pure functions of their props.
import React from "react";
import type { V3 } from "../blocky/motion";
import { textTex } from "../library/props";
import { Pool } from "../library/places";
import { Card } from "./home";
import { Ball, Bx, Cyl } from "./parts";

// ------------------------------------------------------------------ LeBron's house
export const LBH = {
  x: -2.8, z: -6.3, // door centre on the front wall (wall face)
  door: { w: 1.5, h: 2.25 },
  win: { x: -1.2, y0: 0.95, y1: 1.75, w: 0.8 },
  x0: -5.3, x1: -0.3, h: 3.2, depth: 3.0,
  deck: { h: 0.16, z1: -4.9 }, // the porch deck: y = 0.16 from the wall out to z1
};
export const DECK = LBH.deck.h;
/** the cat on the window sill, inside */
export const SILL: V3 = [LBH.win.x, LBH.win.y0 + DECK, LBH.z - 0.28];
const WALL = "#9a7a5a", TRIM = "#f4ecd8", ROOF = "#3a2a24", DOOR = "#c8302a";

export const LeBronHouse: React.FC<{ t: number; open?: number; porch?: number; party?: number }> = ({ t, open = 0, porch = 1, party = 1 }) => {
  const { x0, x1, h, depth } = LBH;
  const z = LBH.z - 0.05; // wall centre
  const dx0 = LBH.x - LBH.door.w / 2, dx1 = LBH.x + LBH.door.w / 2;
  const wx0 = LBH.win.x - LBH.win.w / 2, wx1 = LBH.win.x + LBH.win.w / 2;
  const y0 = DECK; // the wall stands on the deck level
  const piece = (a: number, b: number, lo: number, hi: number, k: string) => <Bx key={k} s={[b - a, hi - lo, 0.1]} p={[(a + b) / 2, y0 + (lo + hi) / 2, z]} c={WALL} rough={0.8} />;
  const bulbs = Array.from({ length: 14 }, (_, i) => i);
  return (
    <group>
      {/* the foundation under the wall line and the deck */}
      <Bx s={[x1 - x0 + 0.2, DECK, depth + 0.1]} p={[(x0 + x1) / 2, DECK / 2, LBH.z - depth / 2]} c="#8a8478" cast={false} />
      <Bx s={[2.2, DECK, LBH.z - LBH.deck.z1 === 0 ? 0.1 : LBH.deck.z1 - LBH.z]} p={[LBH.x, DECK / 2, (LBH.z + LBH.deck.z1) / 2]} c="#b8956a" round={0.01} />
      {[0, 1, 2, 3, 4].map((i) => <Bx key={i} s={[2.2, 0.006, 0.02]} p={[LBH.x, DECK + 0.002, LBH.z + 0.25 + i * 0.28]} c="#8a6a48" cast={false} />)}
      {/* front wall around the doorway and the window */}
      {piece(x0, dx0, 0, h, "a")}
      {piece(dx0, dx1, LBH.door.h, h, "b")}
      {piece(dx1, wx0, 0, h, "c")}
      {piece(wx0, wx1, 0, LBH.win.y0, "d")}
      {piece(wx0, wx1, LBH.win.y1, h, "e")}
      {piece(wx1, x1, 0, h, "f")}
      {/* trims */}
      <Bx s={[LBH.door.w + 0.16, 0.08, 0.14]} p={[LBH.x, y0 + LBH.door.h + 0.04, z + 0.03]} c={TRIM} />
      {[dx0 - 0.04, dx1 + 0.04].map((x) => <Bx key={x} s={[0.08, LBH.door.h, 0.14]} p={[x, y0 + LBH.door.h / 2, z + 0.03]} c={TRIM} />)}
      <Bx s={[LBH.win.w + 0.14, 0.06, 0.2]} p={[LBH.win.x, y0 + LBH.win.y0 - 0.03, z + 0.03]} c={TRIM} />
      <Bx s={[LBH.win.w + 0.14, 0.06, 0.14]} p={[LBH.win.x, y0 + LBH.win.y1 + 0.03, z + 0.03]} c={TRIM} />
      {[wx0 - 0.035, wx1 + 0.035].map((x) => <Bx key={x} s={[0.07, LBH.win.y1 - LBH.win.y0, 0.14]} p={[x, y0 + (LBH.win.y0 + LBH.win.y1) / 2, z + 0.03]} c={TRIM} />)}
      {/* side walls, the inside (warm, lit), the ceiling */}
      {[x0, x1].map((x) => <Bx key={x} s={[0.1, h, depth]} p={[x, y0 + h / 2, LBH.z - depth / 2]} c={WALL} rough={0.8} />)}
      <Bx s={[x1 - x0, h, 0.1]} p={[(x0 + x1) / 2, y0 + h / 2, LBH.z - depth]} c="#f2c890" e={0.55} rough={0.9} />
      <Bx s={[x1 - x0, 0.1, depth]} p={[(x0 + x1) / 2, y0 + h, LBH.z - depth / 2]} c="#f4e4c8" e={0.25} />
      <Bx s={[x1 - x0 - 0.2, 0.02, depth - 0.2]} p={[(x0 + x1) / 2, y0 + 0.01, LBH.z - depth / 2]} c="#a8703a" cast={false} />
      {/* inside: a lamp glow, a picture, a red couch back */}
      <Bx s={[1.6, 0.5, 0.3]} p={[LBH.x - 0.9, y0 + 0.45, LBH.z - depth + 0.3]} c="#c8302a" />
      <Bx s={[0.7, 0.5, 0.04]} p={[LBH.x + 0.2, y0 + 1.7, LBH.z - depth + 0.07]} c="#ffd23a" e={0.4} />
      <pointLight position={[LBH.x, y0 + 2.4, LBH.z - 1.2]} color="#ffc070" intensity={6} distance={6} decay={2} />
      {/* roof: two slabs over the front */}
      {[-1, 1].map((sd) => <Bx key={sd} s={[(x1 - x0) / 2 + 0.5, 0.14, depth + 0.6]} p={[(x0 + x1) / 2 + sd * ((x1 - x0) / 4 + 0.1), y0 + h + 0.55, LBH.z - depth / 2 + 0.2]} r={[0, 0, -sd * 0.42]} c={ROOF} />)}
      {/* the door: hinged on its left edge, swinging in */}
      <group position={[dx0, y0, LBH.z - 0.04]} rotation={[0, 1.45 * open, 0]}>
        <Bx s={[LBH.door.w, LBH.door.h - 0.02, 0.06]} p={[LBH.door.w / 2, LBH.door.h / 2, 0]} c={DOOR} />
        {[0.55, 1.45].map((y) => <Bx key={y} s={[LBH.door.w - 0.3, 0.6, 0.02]} p={[LBH.door.w / 2, y, 0.035]} c="#a8241f" />)}
        <Ball r={0.045} p={[LBH.door.w - 0.13, 1.0, 0.05]} c="#ffd23a" />
      </group>
      {/* the porch lamp and its pool */}
      <Bx s={[0.16, 0.24, 0.14]} p={[dx0 - 0.35, y0 + 1.85, LBH.z + 0.07]} c="#fff0c0" e={0.25 + 2.6 * porch} />
      {porch > 0 ? <Pool p={[LBH.x - 0.2, DECK + 0.004, LBH.z + 0.9]} r={1.4} c="#ffb050" op={0.4 * porch} /> : null}
      {porch > 0 ? <pointLight position={[dx0 - 0.35, y0 + 1.8, LBH.z + 0.5]} color="#ffb860" intensity={3.2 * porch} distance={5} decay={2} /> : null}
      {/* party: lights along the eave, balloons, the banner */}
      {party > 0 ? (
        <group>
          {bulbs.map((i) => {
            const x = x0 + 0.2 + (i * (x1 - x0 - 0.4)) / (bulbs.length - 1);
            const c = ["#ff3a4a", "#ffd23a", "#3ad06a", "#3a8aff", "#ff7ad0"][i % 5];
            const on = 0.6 + 0.4 * Math.sin(t * 5 + i * 1.7);
            return <Ball key={i} r={0.06} p={[x, y0 + h - 0.08 - 0.08 * Math.sin((i / (bulbs.length - 1)) * Math.PI * 3) ** 2, LBH.z + 0.08]} c={c} e={1.6 * on} />;
          })}
          {[[dx0 - 0.55, 0], [dx1 + 0.25, 1]].map(([bx, k]) => (
            <group key={k}>
              {[0, 1, 2].map((j) => {
                const c = ["#e0302a", "#ffd23a", "#3a8aff", "#ffffff", "#e0302a", "#8fd13a"][k * 3 + j];
                const sw = 0.04 * Math.sin(t * 1.8 + j + k);
                const by = y0 + 1.9 + j * 0.22 + (j === 1 ? 0.12 : 0);
                const bxx = bx + (j - 1) * 0.2 + sw;
                return (
                  <group key={j}>
                    <Ball r={0.17} p={[bxx, by, LBH.z + 0.28]} s={[1, 1.18, 1]} c={c} rough={0.25} />
                    <Cyl r={0.004} h={by - 1.0 - y0} p={[bxx, y0 + 1.0 + (by - 1.0 - y0) / 2 - 0.17, LBH.z + 0.28]} c="#f4f4f0" seg={4} />
                  </group>
                );
              })}
            </group>
          ))}
          <Card tex={textTex("bdayBanner", ["HAPPY BIRTHDAY"], { w: 1024, h: 200, bg: "#ffd23a", fg: "#c8302a", border: "#c8302a" })} w={1.9} h={0.37} p={[LBH.x, y0 + 2.62, LBH.z + 0.06]} e={0.08} />
        </group>
      ) : null}
    </group>
  );
};

// ------------------------------------------------------------------ small props
/** the apple juice box: green with an apple, a bendy straw; squash (0..1) crumples it */
export const JuiceBox: React.FC<{ p?: V3; r?: V3; s?: number; squash?: number }> = ({ p = [0, 0, 0], r, s = 1, squash = 0 }) => (
  <group position={p} rotation={r} scale={[s * (1 + 0.15 * squash), s * (1 - 0.35 * squash), s * (1 - 0.6 * squash)]}>
    <Bx s={[0.1, 0.15, 0.065]} p={[0, 0.075, 0]} c="#3fbf4a" round={0.008} />
    <Bx s={[0.102, 0.05, 0.067]} p={[0, 0.03, 0]} c="#f4f4f0" round={0.004} />
    <Ball r={0.026} p={[0, 0.095, 0.034]} s={[1, 1, 0.3]} c="#e0302a" e={0.15} />
    <Bx s={[0.006, 0.02, 0.006]} p={[0, 0.124, 0.034]} c="#5a3a1a" />
    <Cyl r={0.006} h={0.09} p={[0.025, 0.19, 0]} c="#f4f4f0" seg={6} />
    <Cyl r={0.006} h={0.04} p={[0.038, 0.24, 0]} rot={[0, 0, 0.9]} c="#f4f4f0" seg={6} />
  </group>
);
/** a lopsided pink birthday-style cake with a candle */
export const Cake: React.FC<{ p?: V3; s?: number; eaten?: number }> = ({ p = [0, 0, 0], s = 1, eaten = 0 }) => (
  <group position={p} scale={s}>
    <Cyl r={0.2} h={0.02} p={[0, 0.01, 0]} c="#f4f4f0" seg={20} />
    <Cyl r={0.15} h={0.1 * (1 - 0.6 * eaten)} p={[0, 0.07 * (1 - 0.3 * eaten), 0]} c="#ff9ac0" seg={16} />
    {eaten < 0.6 ? <Cyl r={0.12} h={0.07} p={[0.015, 0.155, 0]} rot={[0, 0, 0.12]} c="#ffc8dc" seg={16} /> : null}
    {eaten < 0.6 ? <Cyl r={0.008} h={0.07} p={[0.02, 0.225, 0]} c="#3a8aff" seg={6} /> : null}
    {eaten < 0.6 ? <Ball r={0.014} p={[0.02, 0.27, 0]} s={[1, 1.6, 1]} c="#ffb020" e={2} /> : null}
    {[0, 1, 2, 3, 4, 5].map((i) => <Ball key={i} r={0.016} p={[Math.cos(i) * 0.13, 0.12 * (1 - 0.6 * eaten), Math.sin(i) * 0.13]} c={["#ffd23a", "#3ad06a", "#3a8aff"][i % 3]} />)}
  </group>
);
/** the mayor's giant gold key to the town */
export const GoldKey: React.FC<{ p?: V3; s?: number }> = ({ p = [0, 0, 0], s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl r={0.12} h={0.04} p={[0, 0.5, 0]} rot={[Math.PI / 2, 0, 0]} c="#ffcc30" rough={0.25} />
    <Cyl r={0.06} h={0.05} p={[0, 0.5, 0]} rot={[Math.PI / 2, 0, 0]} c="#8a6010" />
    <Bx s={[0.05, 0.4, 0.04]} p={[0, 0.2, 0]} c="#ffcc30" rough={0.25} />
    <Bx s={[0.1, 0.04, 0.04]} p={[0.05, 0.04, 0]} c="#ffcc30" rough={0.25} />
    <Bx s={[0.08, 0.04, 0.04]} p={[0.04, 0.11, 0]} c="#ffcc30" rough={0.25} />
  </group>
);
/** a card held up: gold invite or the NOT YOU card */
export const InviteCard: React.FC<{ p?: V3; kind: "invite" | "notyou"; s?: number; r?: V3 }> = ({ p = [0, 0, 0], kind, s = 1, r }) => (
  <group position={p} rotation={r} scale={s}>
    <Bx s={[0.3, 0.2, 0.01]} p={[0, 0, -0.006]} c={kind === "invite" ? "#d8a020" : "#f4f4f0"} />
    <Card
      tex={kind === "invite"
        ? textTex("invite", ["YOU'RE", "INVITED!"], { w: 512, h: 340, bg: "#ffd23a", fg: "#7a3a00", border: "#c88a10" })
        : textTex("notyou", ["NOT", "YOU"], { w: 512, h: 340, bg: "#fffaf0", fg: "#e0201a", border: "#e0201a" })}
      w={0.29} h={0.19} p={[0, 0, 0.001]} e={0.12}
    />
  </group>
);
/** a leaf, blowing */
export const Leaf: React.FC<{ p: V3; a: number }> = ({ p, a }) => <Bx s={[0.09, 0.01, 0.06]} p={p} r={[a, a * 1.7, a * 0.6]} c="#e08a2a" cast={false} />;
