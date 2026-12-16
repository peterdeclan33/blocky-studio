// The Christmas pieces of "The Christmas Tree": a blocky tree (stacked square tiers, alternately turned 45°) in a red
// pot, baubles, blinking lights, a gold star, the stepstool, the kitchen clock, the glass, the Christmas card, the
// turkey, and the string of lights the cat ends up wrapped in. All pure functions of t.
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { textTex } from "../library/props";
import { Ball, Bx, Card, Cyl, HOME } from "./sets";

export const TREE = { p: [0.8, 0, -2.85] as V3, h: 2.0, pot: 0.3 };
// tiers: centre height (along the trunk) and width
export const TIERS: [number, number][] = [[0.52, 1.3], [0.86, 1.06], [1.2, 0.82], [1.52, 0.58], [1.8, 0.36]];
export const TIER_H = 0.4;
/** half-width of the tree at height y (along the trunk) */
export const treeR = (y: number) => {
  for (const [c, w] of TIERS) if (y <= c + TIER_H / 2) return w / 2;
  return 0.18;
};
/** a point given in tree space (x right, y up the trunk, z out toward the room) to world space, with the tree tipped by
 *  `tip` (rad, top toward +z) about the base and the base lifted by `lift` */
export const treeW = (l: V3, tip = 0, lift = 0): V3 => {
  const [px, py, pz] = TREE.p;
  return [px + l[0], py + lift + l[1] * Math.cos(tip) - l[2] * Math.sin(tip), pz + l[1] * Math.sin(tip) + l[2] * Math.cos(tip)];
};
/** where the top of the tree is (the cat sits here) */
export const TOP_Y = TREE.h;

const GREEN = "#2f9a4e", GREEN2 = "#23803e";
const BCOL = ["#e8302a", "#ffc61a", "#2a7de1", "#e8302a", "#c04ae0", "#ffc61a"];
/** baubles in tree space: [x, y, z, colour index]; the first two hang at paw height in front */
export const BAUBLES: [number, number, number, number][] = [
  [-0.12, 0.36, 0.69, 0], [0.32, 0.38, 0.66, 1],
  [-0.48, 0.42, 0.5, 2], [0.5, 0.74, 0.5, 4], [-0.3, 0.72, 0.55, 5], [0.22, 1.06, 0.44, 2],
  [-0.32, 1.08, 0.38, 0], [0.12, 1.4, 0.32, 1], [-0.2, 1.38, 0.3, 4], [0.08, 1.7, 0.2, 0],
];
/** distance from the trunk to the tier's face in direction a (tiers are squares, every other one turned 45°) */
const surfR = (y: number, a: number) => {
  let k = TIERS.length - 1;
  for (let i = 0; i < TIERS.length; i++) if (y <= TIERS[i][0] + TIER_H / 2) { k = i; break; }
  const h = TIERS[k][1] / 2, rot = k % 2 ? Math.PI / 4 : 0;
  return h / Math.max(Math.abs(Math.cos(a - rot)), Math.abs(Math.sin(a - rot)));
};
const onSurf = (y: number, a: number, out = 0.02): V3 => { const r = surfR(y, a) + out; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
const LIGHTS: V3[] = (() => {
  const out: V3[] = [];
  const N = 96;
  for (let i = 0; i < N; i++) {
    const y = 0.36 + (i / N) * 1.6;
    out.push(onSurf(y, i * 0.62, 0.02));
  }
  return out;
})();
// ------------------------------------------------------------------ everything else on the tree (dressed only)
const hash = (n: number) => { const x = Math.sin(n * 91.7 + 17.3) * 43758.55; return x - Math.floor(x); };
/** more baubles all round every tier: [pos, colour, radius] (the front of the bottom tier is left to the two paw ones) */
const MORE_BAUBLES: [V3, string, number][] = (() => {
  const out: [V3, string, number][] = [];
  const cols = ["#e8302a", "#ffc61a", "#2a7de1", "#c04ae0", "#f4f4f8", "#3fae4a", "#ff7a1a", "#e8302a"];
  const per = [11, 9, 8, 6, 4];
  TIERS.forEach(([c], k) => {
    for (let j = 0; j < per[k]; j++) {
      const a = (j / per[k]) * Math.PI * 2 + k * 0.5 + 0.2;
      const fa = Math.atan2(Math.sin(a), Math.cos(a));
      if (k === 0 && Math.abs(fa) < 0.6) continue;
      const y = c - 0.12 + 0.1 * hash(k * 13 + j);
      out.push([onSurf(y, a, 0.06), cols[(k * 3 + j) % cols.length], 0.045 + 0.025 * hash(k * 7 + j * 3)]);
    }
  });
  return out;
})();
const CANES: [V3, number][] = (() => {
  const out: [V3, number][] = [];
  [[0, 4], [1, 4], [2, 3], [3, 2]].forEach(([k, n]) => {
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2 + 0.9 + k;
      out.push([onSurf(TIERS[k][0] + 0.02, a, 0.03), a]);
    }
  });
  return out;
})();
const BOWS: [V3, number, string][] = (() => {
  const out: [V3, number, string][] = [];
  [[1, 3], [2, 3], [3, 2], [4, 2]].forEach(([k, n]) => {
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2 + 0.4 + k * 1.3;
      out.push([onSurf(TIERS[k][0] + TIER_H / 2 - 0.04, a, 0.01), a, j % 2 ? "#ffc61a" : "#e8302a"]);
    }
  });
  return out;
})();
const Cane: React.FC<{ p: V3; a: number }> = ({ p, a }) => (
  <group position={p} rotation={[0, a, 0.12]}>
    <Bx s={[0.022, 0.17, 0.022]} p={[0, -0.04, 0]} c="#f8f4f0" round={0.008} />
    {[0, 1, 2, 3].map((i) => <Bx key={i} s={[0.026, 0.018, 0.026]} p={[0, -0.11 + i * 0.045, 0]} r={[0, 0, 0.4]} c="#e8302a" round={0.004} />)}
    <Bx s={[0.07, 0.022, 0.022]} p={[0.025, 0.05, 0]} c="#f8f4f0" round={0.008} />
    <Bx s={[0.022, 0.05, 0.022]} p={[0.055, 0.03, 0]} c="#e8302a" round={0.008} />
  </group>
);
const Bow: React.FC<{ p: V3; a: number; c: string }> = ({ p, a, c }) => (
  <group position={p} rotation={[0, a, 0]}>
    <Bx s={[0.08, 0.06, 0.03]} p={[-0.045, 0, 0]} r={[0, 0, 0.35]} c={c} round={0.012} />
    <Bx s={[0.08, 0.06, 0.03]} p={[0.045, 0, 0]} r={[0, 0, -0.35]} c={c} round={0.012} />
    <Bx s={[0.035, 0.035, 0.04]} p={[0, 0, 0.005]} c={c} round={0.01} />
    <Bx s={[0.025, 0.09, 0.015]} p={[-0.02, -0.06, 0]} r={[0, 0, -0.25]} c={c} round={0.006} />
    <Bx s={[0.025, 0.09, 0.015]} p={[0.02, -0.06, 0]} r={[0, 0, 0.25]} c={c} round={0.006} />
  </group>
);
/** presents under the tree (world space, they stay put when the tree falls): centre, size, wrap, ribbon, yaw */
const GIFTS: [V3, V3, string, string, number][] = [
  [[-0.05, 0, -2.78], [0.34, 0.26, 0.3], "#e8302a", "#ffd23a", 0.2],
  [[0.02, 0, -3.28], [0.28, 0.34, 0.28], "#2a7de1", "#f4f4f8", -0.3],
  [[0.3, 0, -2.4], [0.24, 0.18, 0.22], "#3fae4a", "#e8302a", 0.5],
  [[-0.32, 0, -2.45], [0.2, 0.2, 0.2], "#c04ae0", "#ffd23a", -0.1],
  [[1.18, 0, -2.05], [0.2, 0.16, 0.18], "#ffc61a", "#e8302a", -0.4],
];
export const Gifts: React.FC = () => (
  <>
    {GIFTS.map(([p, sz, c, rb, yaw], i) => (
      <group key={i} position={p} rotation={[0, yaw, 0]}>
        <Bx s={sz} p={[0, sz[1] / 2, 0]} c={c} round={0.02} />
        <Bx s={[sz[0] + 0.006, sz[1] + 0.006, 0.04]} p={[0, sz[1] / 2, 0]} c={rb} round={0.004} />
        <Bx s={[0.04, sz[1] + 0.006, sz[2] + 0.006]} p={[0, sz[1] / 2, 0]} c={rb} round={0.004} />
        <Bow p={[0, sz[1] + 0.03, 0]} a={0} c={rb} />
      </group>
    ))}
  </>
);
const LCOL = ["#ff4a3a", "#ffd23a", "#4ac8ff", "#5aff7a", "#ff7ae0"];

const starGeo = () =>
  geoOf("xmasStar", () => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.055 : 0.13, a = (i / 10) * Math.PI * 2;
      const x = Math.sin(a) * r, y = Math.cos(a) * r;
      if (i) s.lineTo(x, y); else s.moveTo(x, y);
    }
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 });
    g.translate(0, 0, -0.025);
    return g;
  });
export const Star: React.FC<{ p: V3; r?: V3; s?: number; glow?: number }> = ({ p, r, s = 1, glow = 1.1 }) => (
  <mesh geometry={starGeo()} material={plastic("#ffd23a", { rough: 0.3, emissive: "#ffc61a", ei: glow })} position={p} rotation={r} scale={[s, s, s]} castShadow />
);
export const Bauble: React.FC<{ p: V3; c: string; swing?: number }> = ({ p, c, swing = 0 }) => (
  <group position={p} rotation={[0, 0, swing]}>
    <Cyl r={0.004} h={0.06} p={[0, -0.03, 0]} c="#c8a040" seg={4} />
    <Bx s={[0.03, 0.025, 0.03]} p={[0, -0.07, 0]} c="#c8a040" round={0.005} />
    <Ball r={0.065} p={[0, -0.14, 0]} c={c} rough={0.18} />
  </group>
);
/** a bulb that blinks in one of two phases */
const on = (t: number, i: number) => (Math.floor(t * 2.2 + (i % 3) * 0.5) % 2 === 0 ? 1 : 0.25);
export const Bulb: React.FC<{ p: V3; i: number; t: number; lit?: boolean }> = ({ p, i, t, lit = true }) => (
  <Ball r={0.026} p={p} c={LCOL[i % LCOL.length]} e={lit ? 1.6 * on(t, i) : 0.1} rough={0.3} seg={8} />
);

export type TreeProps = {
  t: number;
  /** 0 = bare, 1 = all baubles + lights + garland */
  dressed?: number;
  /** how many baubles are on (dressing it up one by one) */
  baubles?: number;
  star?: boolean;
  lit?: boolean;
  tip?: number;
  lift?: number;
  /** a side to side wobble (rad) */
  wobble?: number;
  /** a swing angle for the paw-height baubles [first, second] */
  swing?: [number, number];
};
export const ChristmasTree: React.FC<TreeProps> = ({ t, dressed = 1, baubles, star = true, lit = true, tip = 0, lift = 0, wobble = 0, swing = [0, 0] }) => {
  const nb = baubles ?? (dressed > 0 ? BAUBLES.length : 0);
  return (
    <group position={[TREE.p[0], TREE.p[1] + lift, TREE.p[2]]} rotation={[tip, 0, wobble]}>
      {/* pot + trunk */}
      <Bx s={[0.42, TREE.pot, 0.42]} p={[0, TREE.pot / 2, 0]} c="#c8302a" round={0.04} />
      <Bx s={[0.46, 0.05, 0.46]} p={[0, TREE.pot, 0]} c="#ffd23a" round={0.02} />
      <Bx s={[0.12, 0.3, 0.12]} p={[0, TREE.pot + 0.1, 0]} c="#6a4224" />
      {TIERS.map(([y, w], i) => (
        <Bx key={i} s={[w, TIER_H, w]} p={[0, y, 0]} r={[0, i % 2 ? Math.PI / 4 : 0, 0]} c={i % 2 ? GREEN2 : GREEN} round={0.05} />
      ))}
      {/* the top tier's flat top: where the star stands (and later the cat) */}
      <Bx s={[0.24, 0.1, 0.24]} p={[0, TOP_Y - 0.05, 0]} c={GREEN} round={0.03} />
      {dressed > 0 ? (
        <>
          {/* a gold garland: short bars around three tiers */}
          {TIERS.map(([y0], k) =>
            Array.from({ length: 16 - 2 * k }, (_, j) => {
              const n = 16 - 2 * k, a = (j / n) * Math.PI * 2 + k;
              const y = y0 + 0.02 + 0.05 * Math.sin(j * 1.9 + k);
              return <Bx key={`${k}|${j}`} s={[0.13, 0.026, 0.026]} p={onSurf(y, a, 0.015)} r={[0, a + Math.PI / 2, 0.18 * Math.sin(j * 2.3)]} c={k % 2 ? "#dfe6f0" : "#ffe48a"} e={0.25} round={0.01} />;
            }),
          )}
          {MORE_BAUBLES.map(([q, c, r], i) => <Ball key={`b${i}`} r={r} p={q} c={c} rough={0.15} />)}
          {CANES.map(([q, a], i) => <Cane key={`c${i}`} p={q} a={a} />)}
          {BOWS.map(([q, a, c], i) => <Bow key={`w${i}`} p={q} a={a} c={c} />)}
          {LIGHTS.map((p, i) => <Bulb key={i} p={p} i={i} t={t} lit={lit} />)}
        </>
      ) : null}
      {BAUBLES.slice(0, nb).map(([x, y, z, c], i) => <Bauble key={i} p={[x, y + 0.14, z]} c={BCOL[c]} swing={i < 2 ? swing[i] : 0.05 * Math.sin(t * 2 + i)} />)}
      {star ? <Star p={[0, TOP_Y + 0.13, 0]} glow={lit ? 1.3 : 0.7} /> : null}
    </group>
  );
};

/** the stepstool Mother stands on */
export const STOOL = { p: [0.8, 0, -1.75] as V3, h: 0.5 };
export const Stool: React.FC = () => (
  <group position={STOOL.p}>
    <Bx s={[0.55, 0.06, 0.45]} p={[0, STOOL.h - 0.03, 0]} c="#e8eef2" />
    <Bx s={[0.5, 0.05, 0.2]} p={[0, 0.25, 0.22]} c="#e8eef2" />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Bx key={i} s={[0.04, STOOL.h, 0.04]} p={[a * 0.24, STOOL.h / 2, b * 0.19]} c="#9aa4ac" />)}
  </group>
);

// ------------------------------------------------------------------ the kitchen at 3 a.m.
export const COUNTER_TOP = HOME.counter.h;
export const CLOCK_P: V3 = [-5.0, COUNTER_TOP, -3.72];
export const KCAT: V3 = [-4.2, COUNTER_TOP, -3.62];
export const GLASS0: V3 = [-3.78, COUNTER_TOP, -3.44];
export const Clock: React.FC<{ p: V3; text: string }> = ({ p, text }) => (
  <group position={p}>
    <Bx s={[0.34, 0.16, 0.12]} p={[0, 0.08, 0]} c="#1a1c22" />
    <Card tex={textTex(`kclock|${text}`, [text], { w: 256, h: 112, fg: "#ff3a2a", bg: "#120808" })} w={0.3} h={0.12} p={[0, 0.08, 0.061]} e={0.6} />
  </group>
);
/** the glass: u = 0 standing at GLASS0, 1 = on the floor (tips over the counter edge and falls) */
export const Glass: React.FC<{ u: number }> = ({ u }) => {
  const edge = HOME.back + HOME.counter.d;
  const slide = Math.min(1, u / 0.35);
  const fall = Math.max(0, (u - 0.35) / 0.65);
  const z = GLASS0[2] + (edge - GLASS0[2] + 0.04) * slide + 0.25 * fall;
  const y = GLASS0[1] + 0.07 - (GLASS0[1] - 0.04) * fall * fall;
  return (
    <group position={[GLASS0[0], y, z]} rotation={[1.7 * fall + 0.3 * slide * slide, 0, 0.4 * fall]}>
      <Cyl r={0.045} r2={0.04} h={0.14} p={[0, 0, 0]} c="#bfe4ff" rough={0.08} />
      <Cyl r={0.04} r2={0.036} h={0.08} p={[0, -0.025, 0]} c="#7ac8ff" rough={0.05} />
    </group>
  );
};

// ------------------------------------------------------------------ the card, the turkey, the wrap of lights
const cardTex = () =>
  canvasTexture("xmasCard", 320, 440, (g, W, H) => {
    g.fillStyle = "#14204a"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#c8302a"; g.fillRect(10, 10, W - 20, H - 20);
    g.fillStyle = "#14204a"; g.fillRect(22, 22, W - 44, H - 44);
    // the dog, a blur in the back corner
    g.save(); g.filter = "blur(7px)";
    g.fillStyle = "#e8c08a"; g.fillRect(W * 0.66, H * 0.2, 70, 46); g.fillRect(W * 0.74, H * 0.13, 44, 40);
    g.restore();
    // the cat, wrapped in lights
    const cx = W * 0.42, cy = H * 0.5;
    g.fillStyle = "#8e939c"; g.fillRect(cx - 60, cy - 30, 120, 110);
    g.fillRect(cx - 70, cy - 110, 140, 96);
    g.beginPath(); g.moveTo(cx - 70, cy - 108); g.lineTo(cx - 52, cy - 150); g.lineTo(cx - 28, cy - 110); g.fill();
    g.beginPath(); g.moveTo(cx + 70, cy - 108); g.lineTo(cx + 52, cy - 150); g.lineTo(cx + 28, cy - 110); g.fill();
    g.fillStyle = "#c8dc3a"; g.fillRect(cx - 44, cy - 78, 28, 20); g.fillRect(cx + 16, cy - 78, 28, 20);
    g.fillStyle = "#16141a"; g.fillRect(cx - 44, cy - 78, 28, 9); g.fillRect(cx + 16, cy - 78, 28, 9);
    g.fillStyle = "#f4f1ea"; g.fillRect(cx - 22, cy - 50, 44, 22);
    const cols = ["#ff4a3a", "#ffd23a", "#4ac8ff", "#5aff7a", "#ff7ae0"];
    for (let i = 0; i < 26; i++) {
      const a = i * 0.75, r = 70 + 8 * Math.sin(i);
      const x = cx + Math.cos(a) * r, y = cy - 20 + (i / 26) * 140 - 50 + Math.sin(a) * 18;
      g.fillStyle = cols[i % 5]; g.shadowColor = cols[i % 5]; g.shadowBlur = 12;
      g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill();
    }
    g.shadowBlur = 0;
    g.fillStyle = "#ffd23a"; g.font = "800 34px Poppins"; g.textAlign = "center";
    g.fillText("MERRY", W / 2, H * 0.84); g.fillText("CHRISTMAS", W / 2, H * 0.92);
  });
export const CARD = { p: [2.6, 0.42, -1.75] as V3, w: 0.32, h: 0.44 };
export const XmasCard: React.FC = () => (
  <group position={CARD.p} rotation={[-0.12, 0, 0]}>
    <Bx s={[CARD.w + 0.02, CARD.h + 0.02, 0.01]} p={[0, CARD.h / 2 + 0.01, -0.006]} c="#f4f0e6" />
    <Card tex={cardTex()} w={CARD.w} h={CARD.h} p={[0, CARD.h / 2 + 0.01, 0.001]} e={0.15} />
    <Bx s={[0.08, 0.14, 0.12]} p={[0, 0.07, -0.08]} r={[0.5, 0, 0]} c="#f4f0e6" />
  </group>
);
export const TURKEY: V3 = [2.4, HOME.table.s[1], -1.75];
export const Turkey: React.FC = () => (
  <group position={TURKEY}>
    <Cyl r={0.26} h={0.02} p={[0, 0.01, 0]} c="#f4f0e6" rough={0.25} />
    <Ball r={0.17} p={[0, 0.13, 0]} s={[1.25, 0.8, 1]} c="#c0702a" rough={0.35} />
    {[-1, 1].map((k) => (
      <group key={k} position={[k * 0.13, 0.12, 0.12]} rotation={[0.5, 0, k * 0.5]}>
        <Bx s={[0.07, 0.16, 0.07]} p={[0, 0.06, 0]} c="#b0602a" round={0.03} />
        <Bx s={[0.03, 0.06, 0.03]} p={[0, 0.16, 0]} c="#f4f0e6" round={0.01} />
      </group>
    ))}
    {[0, 1, 2, 3, 4].map((i) => <Ball key={i} r={0.03} p={[Math.cos(i * 1.25) * 0.21, 0.04, Math.sin(i * 1.25) * 0.21]} c={i % 2 ? "#3fae4a" : "#e8302a"} seg={8} />)}
  </group>
);
/** a coil of the tree's lights around a point (the cat wrapped in them) */
export const LightWrap: React.FC<{ c: V3; r?: number; t: number; h?: number }> = ({ c, r = 0.22, t, h = 0.32 }) => (
  <group position={c}>
    {Array.from({ length: 22 }, (_, i) => {
      const a = i * 0.95, y = (i / 22) * h;
      return <Bulb key={i} p={[Math.sin(a) * r, y, Math.cos(a) * r * 1.3]} i={i} t={t} />;
    })}
    {Array.from({ length: 22 }, (_, i) => {
      const a = i * 0.95 + 0.47, y = ((i + 0.5) / 22) * h;
      return <Bx key={`w${i}`} s={[0.1, 0.012, 0.012]} p={[Math.sin(a) * r, y, Math.cos(a) * r * 1.3]} r={[0, a + Math.PI / 2, 0.2]} c="#2a6a3a" round={0.004} />;
    })}
  </group>
);
/** loose baubles on the floor after the fall */
export const FLOOR_BAUBLES: [number, number, number][] = [[1.6, -1.2, 0], [0.1, -1.5, 1], [1.95, -0.6, 2], [-0.3, -0.75, 4], [1.25, -2.3, 5], [0.45, -0.25, 1], [2.1, -1.05, 0]];
export const FloorBaubles: React.FC = () => (
  <>
    {FLOOR_BAUBLES.map(([x, z, c], i) => <Ball key={i} r={0.065} p={[x, 0.065, z]} c={BCOL[c]} rough={0.18} />)}
  </>
);
/** a burst of camera flash light at the phone */
export const Flash: React.FC<{ p: V3; k: number }> = ({ p, k }) => (k > 0.01 ? (
  <group>
    <Ball r={0.06 + 0.1 * k} p={p} c="#ffffff" e={6 * k} seg={10} />
    <pointLight position={p} intensity={15 * k} distance={6} color="#ffffff" />
  </group>
) : null);
