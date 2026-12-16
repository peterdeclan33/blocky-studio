// Props for the next cat episodes ("Dinner Is at Six", "The Cucumber"): a wall clock that reads any time, Mother's
// laptop (the screen types), a can of cat food, food in the CAT bowl, a sink basin on the kitchen counter, a cucumber
// (whole or half eaten). Our own designs, built from boxes and cylinders like the rest of the house.
import React from "react";
import { canvasTexture } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { textTex } from "../library/props";
import { Ball, Bx, Card, Cyl, HOME } from "../cat/sets";
import type { Box } from "../cat/sets";

// ------------------------------------------------------------------ the kitchen wall clock (between fridge and window)
export const CLOCK: V3 = [-0.95, 2.05, HOME.back + 0.03];
const clockTex = (time: string) =>
  canvasTexture(`wallclock|${time}`, 256, 256, (g, W, H) => {
    const [hh, mm] = time.split(":").map(Number);
    g.fillStyle = "#fffdf4"; g.beginPath(); g.arc(W / 2, H / 2, W * 0.47, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#2a2c34";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, r = W * 0.4, big = i % 3 === 0;
      g.beginPath(); g.arc(W / 2 + Math.sin(a) * r, H / 2 - Math.cos(a) * r, big ? 9 : 5, 0, Math.PI * 2); g.fill();
    }
    const hand = (a: number, len: number, w: number, c: string) => {
      g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round";
      g.beginPath(); g.moveTo(W / 2, H / 2); g.lineTo(W / 2 + Math.sin(a) * len, H / 2 - Math.cos(a) * len); g.stroke();
    };
    hand((((hh % 12) + mm / 60) / 12) * Math.PI * 2, W * 0.24, 16, "#16141a");
    hand((mm / 60) * Math.PI * 2, W * 0.36, 10, "#e8402a");
    g.fillStyle = "#16141a"; g.beginPath(); g.arc(W / 2, H / 2, 12, 0, Math.PI * 2); g.fill();
  });
export const WallClock: React.FC<{ time: string }> = ({ time }) => (
  <group position={CLOCK}>
    <Cyl r={0.21} h={0.05} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c="#e8402a" seg={32} rough={0.35} />
    <Card tex={clockTex(time)} w={0.36} h={0.36} p={[0, 0, 0.027]} e={0.15} />
  </group>
);
/** where the clock face is (aim lenses at it) */
export const CLOCK_FACE: V3 = [CLOCK[0], CLOCK[1], CLOCK[2] + 0.03];

// ------------------------------------------------------------------ the laptop on the coffee table
const TB = HOME.table;
export const LAPTOP = { p: [TB.p[0] - 0.05, TB.s[1], TB.p[2] - 0.02] as V3, w: 0.44, d: 0.3, t: 0.018 };
export const LAPTOP_TOP = TB.s[1] + LAPTOP.t;
const screenTex = (text: string) =>
  canvasTexture(`laptop|${text}`, 512, 320, (g, W, H) => {
    g.fillStyle = "#dfe6f0"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#2a7de1"; g.fillRect(0, 0, W, 36);
    g.fillStyle = "#ffffff"; g.font = "700 22px Poppins"; g.fillText("New message", W * 0.2, 25);
    g.fillStyle = "#9aa4ac"; g.font = "600 22px Poppins"; g.fillText("To: Mother", W * 0.2, 72);
    g.fillStyle = "#0c0c14"; g.font = "800 92px Poppins";
    g.font = "800 80px Poppins";
    const tw = Math.min(W * 0.62, g.measureText(text).width);
    g.fillText(text, W / 2 - W * 0.31, 210, W * 0.62);
    if (text.length < 8) { g.fillStyle = "#2a7de1"; g.fillRect(W / 2 - W * 0.31 + tw + 4, 140, 8, 84); }
  });
/** the laptop, open, the screen facing the couch (-z); `text` is what is typed on it */
export const Laptop: React.FC<{ text?: string; lit?: number }> = ({ text = "", lit = 1 }) => {
  const { p, w, d, t } = LAPTOP;
  const sh = 0.27;
  return (
    <group position={p}>
      <Bx s={[w, t, d]} p={[0, t / 2, 0]} c="#b8bec8" rough={0.3} round={0.008} />
      <Bx s={[w - 0.06, 0.003, d * 0.45]} p={[0, t + 0.001, 0.02]} c="#2a2c34" round={0.001} cast={false} />
      <group position={[0, t, d / 2]} rotation={[0.28, 0, 0]}>
        <Bx s={[w, sh, 0.014]} p={[0, sh / 2, 0]} c="#b8bec8" rough={0.3} round={0.008} />
        <Card tex={screenTex(text)} w={w - 0.04} h={sh - 0.04} p={[0, sh / 2, -0.008]} r={[0, Math.PI, 0]} e={0.18 * lit} />
      </group>
    </group>
  );
};
/** the centre of the laptop screen (for an insert lens) */
export const SCREEN_C: V3 = [LAPTOP.p[0], TB.s[1] + LAPTOP.t + 0.13, LAPTOP.p[2] + LAPTOP.d / 2 + 0.035];

// ------------------------------------------------------------------ cat food: the can and the full bowl
export const Can: React.FC<{ p: V3; r?: V3; open?: number }> = ({ p, r, open = 0 }) => (
  <group position={p} rotation={r}>
    <Cyl r={0.05} h={0.065} p={[0, 0, 0]} c="#c8ccd4" rough={0.25} seg={24} />
    <Cyl r={0.051} h={0.04} p={[0, 0, 0]} c="#2a7de1" seg={24} />
    <Card tex={textTex("canLabel", ["TUNA"], { w: 256, h: 96, fg: "#ffffff" })} w={0.08} h={0.03} p={[0, 0, 0.052]} />
    {open > 0 ? <Cyl r={0.045} h={0.006} p={[0, 0.033, 0]} c="#b0784a" seg={24} /> : null}
    <group position={[0, 0.033, -0.045]} rotation={[-1.9 * open, 0, 0]}>
      <Cyl r={0.048} h={0.004} p={[0, 0, 0.045]} c="#dfe3ea" rough={0.2} seg={24} />
      <Bx s={[0.02, 0.006, 0.03]} p={[0, 0.004, 0.08]} c="#9aa4ac" />
    </group>
  </group>
);
/** food in the CAT bowl (fill 0..1: 1 = a full heap, less after each bite) */
export const BOWL_CAT: V3 = [HOME.bowls[0][0], 0, HOME.bowls[0][1]];
export const BowlFood: React.FC<{ fill?: number }> = ({ fill = 1 }) =>
  fill <= 0 ? null : (
    <group position={BOWL_CAT}>
      <Ball r={0.085} p={[0, 0.05 + 0.01 * fill, 0]} s={[1, 0.45 * fill + 0.1, 1]} c="#9a5a32" rough={0.8} />
      <Ball r={0.03} p={[0.03, 0.08, 0.02]} c="#b8784a" />
    </group>
  );

// ------------------------------------------------------------------ the sink (a steel basin on the counter)
export const SINK = { p: [-3.95, HOME.counter.h, HOME.back + HOME.counter.d / 2] as V3, w: 0.62, d: 0.48, h: 0.16 };
export const Sink: React.FC = () => {
  const { p, w, d, h } = SINK;
  const wall = 0.03, c = "#c8d0d8";
  return (
    <group position={p}>
      <Bx s={[w, 0.01, d]} p={[0, 0.005, 0]} c="#9aa4ae" rough={0.25} round={0.004} />
      <Bx s={[w, h, wall]} p={[0, h / 2, d / 2 - wall / 2]} c={c} rough={0.25} round={0.01} />
      <Bx s={[w, h, wall]} p={[0, h / 2, -d / 2 + wall / 2]} c={c} rough={0.25} round={0.01} />
      <Bx s={[wall, h, d]} p={[w / 2 - wall / 2, h / 2, 0]} c={c} rough={0.25} round={0.01} />
      <Bx s={[wall, h, d]} p={[-w / 2 + wall / 2, h / 2, 0]} c={c} rough={0.25} round={0.01} />
      {/* the tap behind it */}
      <Cyl r={0.025} h={0.32} p={[0, 0.16, -d / 2 - 0.05]} c="#b8c2ca" rough={0.2} />
      <Bx s={[0.04, 0.04, 0.2]} p={[0, 0.31, -d / 2 + 0.04]} c="#b8c2ca" rough={0.2} round={0.015} />
    </group>
  );
};
/** the sink floor (the cat stands on it) */
export const SINK_FLOOR = HOME.counter.h + 0.01;

// ------------------------------------------------------------------ the cucumber
/** a cucumber lying on the floor along x; `eaten` 0..1 bites the +x end away; `roll` turns it on its long axis */
export const Cucumber: React.FC<{ p: V3; yaw?: number; eaten?: number; roll?: number; s?: number }> = ({ p, yaw = 0, eaten = 0, roll = 0, s = 1 }) => {
  const L = 0.36 * (1 - 0.5 * eaten), r = 0.045;
  return (
    <group position={[p[0], p[1] + r * s, p[2]]} rotation={[0, yaw, 0]} scale={[s, s, s]}>
      <group rotation={[roll, 0, 0]}>
        <Cyl r={r} h={L} p={[-(0.36 - L) / 2, 0, 0]} rot={[0, 0, Math.PI / 2]} c="#2f7a2a" rough={0.55} seg={14} />
        <Ball r={r} p={[-0.18, 0, 0]} s={[0.6, 1, 1]} c="#2a6a24" />
        {eaten > 0 ? <Cyl r={r * 0.92} h={0.004} p={[-(0.36 - L) / 2 + L / 2 + 0.001, 0, 0]} rot={[0, 0, Math.PI / 2]} c="#d8eca0" seg={14} /> : <Ball r={r} p={[0.18, 0, 0]} s={[0.6, 1, 1]} c="#2a6a24" />}
        {[-0.12, -0.04, 0.05, 0.12].filter((x) => x < -(0.36 - L) / 2 + L / 2 - 0.02).map((x, i) => <Ball key={i} r={0.008} p={[x, r * 0.95, (i % 2 ? 1 : -1) * 0.012]} c="#4a9a3a" />)}
      </group>
    </group>
  );
};

/** set pieces of these episodes that the clash check must know (the cat may stand in the sink, on the laptop) */
export const extraBoxes = (place: "home" | "bed", ep: "dinner" | "cucumber"): Box[] => {
  if (place !== "home") return [];
  if (ep === "dinner") {
    const { p, w, d, t } = LAPTOP;
    return [{ lo: [p[0] - w / 2, p[1], p[2] - d / 2], hi: [p[0] + w / 2, p[1] + t, p[2] + d / 2], name: "laptop" }];
  }
  const { p, w, d } = SINK;
  return [{ lo: [p[0] - w / 2, p[1], p[2] - d / 2], hi: [p[0] + w / 2, p[1] + 0.01, p[2] + d / 2], name: "sinkFloor" }];
};
