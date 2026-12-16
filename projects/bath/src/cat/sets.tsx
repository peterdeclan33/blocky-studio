// The places of "Not Today, Mother": one open-plan home (kitchen on the left with the fridge the cat rules from, the
// living room on the right: couch, coffee table with Mother's phone, rug, lamp, a big afternoon window) and Mother's
// bedroom at night (moon in the window, the clock on 3:00, the door ajar). Diorama rooms: no front wall, a ceiling
// that casts no shadow. Everything solid is also listed as a box in boxesOf(place) for the clash check.
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { textTex } from "../library/props";

export const Bx: React.FC<{ s: V3; p: V3; c: string; r?: V3; rough?: number; e?: number; round?: number; cast?: boolean; op?: number; map?: THREE.Texture }> = ({ s, p, c, r, rough = 0.6, e = 0, round, cast = true, op, map }) => (
  <mesh geometry={rbox(s[0], s[1], s[2], round ?? Math.min(0.03, Math.min(...s) * 0.2))} material={plastic(c, { rough, map, emissive: e ? c : undefined, ei: e, ...(op !== undefined ? { opacity: op, transparent: true } : {}) })} position={p} rotation={r} castShadow={cast} receiveShadow />
);
export const Cyl: React.FC<{ r: number; r2?: number; h: number; p: V3; c: string; rot?: V3; seg?: number; e?: number; rough?: number }> = ({ r, r2, h, p, c, rot, seg = 16, e = 0, rough = 0.6 }) => (
  <mesh geometry={geoOf(`cyl${r}|${r2 ?? r}|${h}|${seg}`, () => new THREE.CylinderGeometry(r, r2 ?? r, h, seg))} material={plastic(c, { rough, emissive: e ? c : undefined, ei: e })} position={p} rotation={rot} castShadow receiveShadow />
);
export const Ball: React.FC<{ r: number; p: V3; c: string; s?: V3; e?: number; rough?: number; seg?: number }> = ({ r, p, c, s, e = 0, rough = 0.7, seg = 16 }) => (
  <mesh geometry={geoOf(`ball${r}|${seg}`, () => new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.66)))} material={plastic(c, { rough, emissive: e ? c : undefined, ei: e })} position={p} scale={s} castShadow receiveShadow />
);
/** a flat text / picture card */
export const Card: React.FC<{ tex: THREE.Texture; w: number; h: number; p: V3; r?: V3; e?: number }> = ({ tex, w, h, p, r, e = 0 }) => (
  <mesh geometry={geoOf(`plane${w}|${h}`, () => new THREE.PlaneGeometry(w, h))} material={plastic("#ffffff", { decal: true, map: tex, rough: 0.5, emissive: e ? "#ffffff" : undefined, ei: e })} position={p} rotation={r} />
);

// ------------------------------------------------------------------ boxes for the clash / lens check
export type Box = { lo: V3; hi: V3; name: string };
const B = (c: V3, s: V3, name: string): Box => ({ lo: [c[0] - s[0] / 2, c[1] - s[1] / 2, c[2] - s[2] / 2], hi: [c[0] + s[0] / 2, c[1] + s[1] / 2, c[2] + s[2] / 2], name });

// ================================================================== the home (kitchen + living room)
export const HOME = {
  w: 12, back: -4, front: 4, h: 3.1,
  fridge: { p: [-1.75, 0, -3.55] as V3, s: [0.82, 1.92, 0.78] as V3 },
  counter: { x0: -5.95, x1: -2.2, d: 0.66, h: 0.92 },
  couch: { p: [2.6, 0, -3.15] as V3, w: 2.3 },
  seat: 0.46, // couch seat top
  table: { p: [2.6, 0, -1.75] as V3, s: [1.15, 0.42, 0.62] as V3 },
  phone: [2.95, 0.43, -1.62] as V3,
  bowls: [[-2.9, -3.0], [-2.45, -3.0]] as [number, number][],
  lamp: [4.55, 0, -3.45] as V3,
  window: { x: 0.35, y: 1.65, w: 1.9, h: 1.5 }, // on the back wall
};
export const FRIDGE_TOP = HOME.fridge.s[1];

const planks = () => {
  const t = canvasTexture("planks", 512, 512, (g, W, H) => {
    g.fillStyle = "#c98f58";
    g.fillRect(0, 0, W, H);
    for (let r = 0; r < 8; r++) {
      const y = r * (H / 8);
      const sh = [0, 10, -8, 6, -4, 12, -10, 4][r];
      g.fillStyle = `rgb(${201 + sh},${143 + sh},${88 + sh})`;
      g.fillRect(0, y, W, H / 8);
      g.fillStyle = "rgba(90,50,20,0.35)";
      g.fillRect(0, y, W, 3);
      const off = (r * 173) % W;
      g.fillRect(off, y, 3, H / 8);
      for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(120,70,30,0.10)"; g.fillRect(((off + i * 97) % W), y + 12 + (i % 3) * 14, 60, 2); }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(5, 5);
  return t;
};
const tiles = () => {
  const t = canvasTexture("tilesK", 256, 256, (g, W, H) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#e8e2d4" : "#4a5a6a"; g.fillRect(i * W / 4, j * H / 4, W / 4, H / 4); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2.5, 2);
  return t;
};
const wallpaper = (key: string, base: string, dot: string) => {
  const t = canvasTexture(`wp|${key}`, 256, 256, (g, W, H) => {
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    g.fillStyle = dot;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc((i + (j % 2) * 0.5) * W / 4 + 16, j * H / 4 + 32, 7, 0, Math.PI * 2); g.fill(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 3);
  return t;
};
/** the cat's own portrait over the couch (she is the main character of this house) */
const portraitTex = () =>
  canvasTexture("catPortrait", 256, 320, (g, W, H) => {
    g.fillStyle = "#2a3a5a"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#8e939c"; g.fillRect(W * 0.25, H * 0.3, W * 0.5, H * 0.38);
    g.beginPath(); g.moveTo(W * 0.27, H * 0.32); g.lineTo(W * 0.33, H * 0.18); g.lineTo(W * 0.42, H * 0.31); g.fill();
    g.beginPath(); g.moveTo(W * 0.73, H * 0.32); g.lineTo(W * 0.67, H * 0.18); g.lineTo(W * 0.58, H * 0.31); g.fill();
    g.fillStyle = "#c8dc3a"; g.fillRect(W * 0.33, H * 0.42, W * 0.1, H * 0.07); g.fillRect(W * 0.57, H * 0.42, W * 0.1, H * 0.07);
    g.fillStyle = "#16141a"; g.fillRect(W * 0.33, H * 0.42, W * 0.1, H * 0.03); g.fillRect(W * 0.57, H * 0.42, W * 0.1, H * 0.03);
    g.fillStyle = "#f4f1ea"; g.fillRect(W * 0.4, H * 0.54, W * 0.2, H * 0.1);
    g.fillStyle = "#ffd23a"; g.fillRect(W * 0.3, H * 0.76, W * 0.4, H * 0.1);
    g.fillStyle = "#16141a"; g.font = `800 ${H * 0.07}px Poppins`; g.textAlign = "center"; g.fillText("HER MAJESTY", W / 2, H * 0.835);
  });
/** a kid's drawing on the fridge: Mother and the dog, holding hands (no cat) */
const drawingTex = () =>
  canvasTexture("fridgeDrawing", 256, 200, (g, W, H) => {
    g.fillStyle = "#fffdf4"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#e8402a"; g.lineWidth = 5;
    g.beginPath(); g.arc(W * 0.3, H * 0.3, 18, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(W * 0.3, H * 0.39); g.lineTo(W * 0.3, H * 0.7); g.stroke();
    g.strokeStyle = "#c8902a";
    g.strokeRect(W * 0.55, H * 0.55, 60, 30);
    g.fillStyle = "#e8402a"; g.font = `800 ${H * 0.16}px Poppins`; g.fillText("♥", W * 0.42, H * 0.4);
  });
const skyTex = (night: boolean) =>
  canvasTexture(`winSky|${night ? 1 : 0}`, 256, 256, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    if (night) { gr.addColorStop(0, "#0a1030"); gr.addColorStop(1, "#2a3a70"); } else { gr.addColorStop(0, "#7ab8f0"); gr.addColorStop(1, "#ffe6b8"); }
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (night) {
      g.fillStyle = "#fff6d8"; g.beginPath(); g.arc(W * 0.68, H * 0.3, 30, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#0a1030"; g.beginPath(); g.arc(W * 0.6, H * 0.26, 28, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; for (let i = 0; i < 26; i++) g.fillRect((i * 97) % W, (i * 53) % (H * 0.8), 3, 3);
      g.fillStyle = "#14204a"; g.fillRect(0, H * 0.78, W, H);
    } else {
      g.fillStyle = "#ffffff"; for (const [x, y, r] of [[60, 70, 26], [88, 64, 30], [116, 74, 22], [190, 120, 20], [210, 112, 24]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "#5a9a3a"; g.fillRect(0, H * 0.8, W, H);
      g.fillStyle = "#3a7a2a"; for (const x of [40, 120, 200]) { g.beginPath(); g.arc(x, H * 0.78, 34, 0, Math.PI * 2); g.fill(); }
    }
  });

/** a window in a wall facing +z: frame, cross bars, a glowing sky picture behind glass */
const Window: React.FC<{ x: number; y: number; z: number; w: number; h: number; night?: boolean; frame?: string }> = ({ x, y, z, w, h, night = false, frame = "#f4f0e6" }) => (
  <group position={[x, y, z]}>
    <Card tex={skyTex(night)} w={w} h={h} p={[0, 0, 0.005]} e={night ? 0.55 : 0.9} />
    <Bx s={[w + 0.16, 0.08, 0.1]} p={[0, h / 2 + 0.04, 0.04]} c={frame} />
    <Bx s={[w + 0.24, 0.08, 0.2]} p={[0, -h / 2 - 0.04, 0.08]} c={frame} />
    <Bx s={[0.08, h, 0.1]} p={[-w / 2 - 0.04, 0, 0.04]} c={frame} />
    <Bx s={[0.08, h, 0.1]} p={[w / 2 + 0.04, 0, 0.04]} c={frame} />
    <Bx s={[0.04, h, 0.04]} p={[0, 0, 0.03]} c={frame} />
    <Bx s={[w, 0.04, 0.04]} p={[0, 0, 0.03]} c={frame} />
  </group>
);

const Fridge: React.FC = () => {
  const { p, s } = HOME.fridge;
  return (
    <group position={p}>
      <Bx s={s} p={[0, s[1] / 2, 0]} c="#e8eef2" rough={0.3} round={0.05} />
      <Bx s={[s[0] - 0.04, 0.012, 0.01]} p={[0, 1.22, s[2] / 2 + 0.003]} c="#b8c2ca" />
      <Bx s={[0.04, 0.32, 0.05]} p={[-0.3, 1.45, s[2] / 2 + 0.03]} c="#9aa4ac" rough={0.25} />
      <Bx s={[0.04, 0.42, 0.05]} p={[-0.3, 0.85, s[2] / 2 + 0.03]} c="#9aa4ac" rough={0.25} />
      <Card tex={drawingTex()} w={0.26} h={0.2} p={[0.12, 1.5, s[2] / 2 + 0.004]} r={[0, 0, 0.06]} />
      {[[-0.05, 1.7, "#e8402a"], [0.24, 1.36, "#2a7de1"], [0.1, 0.95, "#ffc61a"]].map(([x, y, c], i) => <Bx key={i} s={[0.05, 0.05, 0.02]} p={[x as number, y as number, s[2] / 2 + 0.01]} c={c as string} round={0.01} />)}
    </group>
  );
};

const Kitchen: React.FC = () => {
  const { x0, x1, d, h } = HOME.counter;
  const w = x1 - x0, cx = (x0 + x1) / 2, z = HOME.back + d / 2;
  return (
    <group>
      {/* tiles on the kitchen floor */}
      <mesh geometry={geoOf("kFloor", () => new THREE.PlaneGeometry(4.4, 2.6))} material={plastic("#ffffff", { map: tiles(), rough: 0.5 })} position={[-3.8, 0.003, -2.7]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      {/* base cabinets + worktop */}
      <Bx s={[w, h - 0.05, d - 0.04]} p={[cx, (h - 0.05) / 2, z - 0.02]} c="#6aa8a0" />
      <Bx s={[w + 0.04, 0.05, d + 0.02]} p={[cx, h - 0.025, z]} c="#f2ede2" rough={0.35} />
      {[0, 1, 2, 3, 4].map((i) => <Bx key={i} s={[0.16, 0.025, 0.03]} p={[x0 + 0.38 + i * 0.75, h - 0.18, z + d / 2 - 0.01]} c="#2a3036" />)}
      {/* wall cabinets */}
      <Bx s={[w, 0.7, 0.36]} p={[cx, 2.15, HOME.back + 0.18]} c="#6aa8a0" />
      {/* stove + kettle + fruit bowl */}
      <Bx s={[0.6, 0.02, 0.5]} p={[-4.6, h + 0.01, z]} c="#1a1c22" />
      {[[-4.75, -0.12], [-4.45, 0.1]].map(([x, dz], i) => <Cyl key={i} r={0.09} h={0.01} p={[x, h + 0.025, z + dz]} c="#3a3c44" />)}
      <Cyl r={0.09} r2={0.11} h={0.2} p={[-3.4, h + 0.1, z - 0.05]} c="#e8402a" rough={0.3} />
      <Cyl r={0.16} r2={0.1} h={0.08} p={[-2.75, h + 0.04, z]} c="#f4f0e6" />
      {[[-2.79, 0.02, "#ff7a1a"], [-2.71, -0.03, "#e8302a"], [-2.74, 0.05, "#ffd23a"]].map(([x, dz, c], i) => <Ball key={i} r={0.045} p={[x as number, h + 0.11, z + (dz as number)]} c={c as string} />)}
      <Fridge />
      {/* food bowls: CAT and DOG */}
      {HOME.bowls.map(([x, zz], i) => (
        <group key={i} position={[x, 0, zz]}>
          <Cyl r={0.13} r2={0.1} h={0.07} p={[0, 0.035, 0]} c={i ? "#2a7de1" : "#e8402a"} rough={0.3} />
          <Card tex={textTex(`bowl${i}`, [i ? "DOG" : "CAT"], { w: 256, h: 96, fg: "#ffffff" })} w={0.16} h={0.06} p={[0, 0.04, 0.122]} r={[-0.32, 0, 0]} />
        </group>
      ))}
    </group>
  );
};

/** the treat bag Mother shakes (in hand, centred on its own middle) */
export const TreatBag: React.FC<{ p: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <Bx s={[0.16, 0.22, 0.07]} p={[0, 0, 0]} c="#7a4fd8" round={0.02} />
    <Bx s={[0.16, 0.035, 0.05]} p={[0, 0.125, 0]} c="#5a36b0" round={0.01} />
    <Card tex={textTex("treats", ["TREATS", "★"], { w: 256, h: 256, fg: "#ffd23a" })} w={0.13} h={0.13} p={[0, -0.01, 0.037]} />
  </group>
);
/** Mother's phone (on the table, on the rug, in her hand) */
export const Phone: React.FC<{ p: V3; r?: V3; lit?: number }> = ({ p, r, lit = 1 }) => (
  <group position={p} rotation={r}>
    <Bx s={[0.08, 0.012, 0.16]} p={[0, 0.006, 0]} c="#22242c" round={0.006} />
    <Bx s={[0.07, 0.003, 0.145]} p={[0, 0.0135, 0]} c="#6ac8ff" e={0.6 * lit} round={0.001} cast={false} />
  </group>
);

const Living: React.FC<{ phone?: boolean }> = ({ phone = true }) => {
  const { p, w } = HOME.couch;
  const S = HOME.seat;
  const tb = HOME.table;
  return (
    <group>
      {/* rug */}
      <mesh geometry={geoOf("rug", () => new THREE.CircleGeometry(1, 48))} material={plastic("#d86a5a", { rough: 0.95 })} position={[2.6, 0.006, -1.7]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.9, 1.25, 1]} receiveShadow />
      <mesh geometry={geoOf("rug2", () => new THREE.RingGeometry(0.82, 0.9, 48))} material={plastic("#f4e0b8", { rough: 0.95 })} position={[2.6, 0.008, -1.7]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.9, 1.25, 1]} receiveShadow />
      {/* couch (faces +z) */}
      <group position={p}>
        <Bx s={[w, S - 0.12, 0.92]} p={[0, (S - 0.12) / 2 + 0.06, 0]} c="#3a6ab8" round={0.06} />
        <Bx s={[w - 0.3, 0.14, 0.78]} p={[0, S - 0.07, 0.05]} c="#4a7ac8" round={0.06} />
        <Bx s={[w, 0.5, 0.24]} p={[0, S + 0.2, -0.34]} c="#3a6ab8" round={0.08} />
        {[-1, 1].map((s) => <Bx key={s} s={[0.2, 0.32, 0.92]} p={[s * (w / 2 - 0.1), S + 0.02, 0]} c="#3a6ab8" round={0.08} />)}
        {[-1, 1].map((s) => <Bx key={`f${s}`} s={[0.06, 0.06, 0.06]} p={[s * (w / 2 - 0.1), 0.03, 0.38]} c="#3a2a1a" />)}
        <Bx s={[0.42, 0.36, 0.14]} p={[-0.75, S + 0.18, -0.14]} r={[-0.2, 0.15, 0.1]} c="#ffd23a" round={0.06} />
      </group>
      {/* coffee table + phone + mug */}
      <group position={tb.p}>
        <Bx s={[tb.s[0], 0.05, tb.s[2]]} p={[0, tb.s[1] - 0.025, 0]} c="#8a5a32" />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Bx key={i} s={[0.05, tb.s[1] - 0.05, 0.05]} p={[a * (tb.s[0] / 2 - 0.06), (tb.s[1] - 0.05) / 2, b * (tb.s[2] / 2 - 0.06)]} c="#6a4224" />)}
        <Cyl r={0.045} h={0.09} p={[-0.32, tb.s[1] + 0.045, 0.05]} c="#f4f0e6" />
      </group>
      {phone ? <Phone p={HOME.phone} r={[0, 0.25, 0]} /> : null}
      {/* lamp */}
      <group position={HOME.lamp}>
        <Cyl r={0.16} h={0.03} p={[0, 0.015, 0]} c="#2a2c34" />
        <Cyl r={0.02} h={1.3} p={[0, 0.66, 0]} c="#2a2c34" />
        <Cyl r={0.17} r2={0.24} h={0.3} p={[0, 1.4, 0]} c="#fff0c8" e={0.7} />
      </group>
      {/* plant */}
      <group position={[0.75, 0, -3.55]}>
        <Cyl r={0.17} r2={0.13} h={0.32} p={[0, 0.16, 0]} c="#c8603a" />
        {[0, 1, 2, 3, 4].map((i) => <Bx key={i} s={[0.1, 0.42, 0.03]} p={[Math.sin(i * 1.3) * 0.08, 0.5, Math.cos(i * 1.3) * 0.08]} r={[Math.cos(i * 1.3) * 0.35, i, -Math.sin(i * 1.3) * 0.35]} c="#3a8a3a" />)}
      </group>
      {/* the portrait of Her Majesty over the couch */}
      <group position={[2.6, 1.72, HOME.back + 0.03]}>
        <Bx s={[0.62, 0.76, 0.04]} p={[0, 0, 0]} c="#c8962a" rough={0.3} />
        <Card tex={portraitTex()} w={0.5} h={0.63} p={[0, 0, 0.022]} />
      </group>
      {/* TV stand on the right wall side */}
      <Bx s={[0.5, 0.5, 1.6]} p={[5.7, 0.25, -1.4]} c="#5a4a3a" />
      <Bx s={[0.08, 0.72, 1.3]} p={[5.82, 0.95, -1.4]} c="#1a1c22" />
    </group>
  );
};

export const Home: React.FC<{ t: number; phone?: boolean; children?: React.ReactNode }> = ({ phone = true, children }) => {
  const H = HOME.h, W = HOME.w;
  const wp = wallpaper("home", "#f2dcb8", "#e8c89a");
  return (
    <group>
      <mesh geometry={geoOf("homeFloor", () => new THREE.PlaneGeometry(W, HOME.front - HOME.back + 4))} material={plastic("#ffffff", { map: planks(), rough: 0.55 })} position={[0, 0, (HOME.front + HOME.back) / 2 + 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      {/* back wall with the window cut: four pieces around it */}
      {(() => {
        const { x, y, w, h } = HOME.window;
        const z = HOME.back - 0.05;
        const xl = -W / 2, xr = W / 2;
        return (
          <group>
            <Bx s={[x - w / 2 - xl, H, 0.1]} p={[(xl + x - w / 2) / 2, H / 2, z]} c="#ffffff" map={wp} round={0} />
            <Bx s={[xr - (x + w / 2), H, 0.1]} p={[(xr + x + w / 2) / 2, H / 2, z]} c="#ffffff" map={wp} round={0} />
            <Bx s={[w, y - h / 2, 0.1]} p={[x, (y - h / 2) / 2, z]} c="#ffffff" map={wp} round={0} />
            <Bx s={[w, H - (y + h / 2), 0.1]} p={[x, (H + y + h / 2) / 2, z]} c="#ffffff" map={wp} round={0} />
            <Window x={x} y={y} z={z - 0.06} w={w} h={h} />
          </group>
        );
      })()}
      <Bx s={[0.1, H, 9]} p={[-W / 2 - 0.05, H / 2, 0.5]} c="#ffffff" map={wp} round={0} />
      <Bx s={[0.1, H, 9]} p={[W / 2 + 0.05, H / 2, 0.5]} c="#ffffff" map={wp} round={0} />
      {/* skirting */}
      <Bx s={[W, 0.1, 0.03]} p={[0, 0.05, HOME.back + 0.01]} c="#f4f0e6" />
      {/* front wall (seen only in reverse angles; casts no shadow so the key light still comes in): a door, a shelf */}
      <Bx s={[W, H, 0.1]} p={[0, H / 2, HOME.front + 0.05]} c="#ffffff" map={wp} round={0} cast={false} />
      <Bx s={[0.95, 2.1, 0.06]} p={[-3.2, 1.05, HOME.front - 0.01]} c="#c88a5a" cast={false} />
      <Ball r={0.04} p={[-2.85, 1.0, HOME.front - 0.06]} c="#c8a040" />
      <group position={[2.2, 0, HOME.front - 0.2]}>
        <Bx s={[1.6, 1.1, 0.34]} p={[0, 0.55, 0]} c="#7a5232" cast={false} />
        {[0, 1, 2, 3, 4, 5].map((i) => <Bx key={i} s={[0.1, 0.3, 0.22]} p={[-0.6 + i * 0.12, 1.25, 0]} c={["#e8402a", "#2a7de1", "#ffd23a", "#3fae4a", "#8a4fd8", "#ff7a1a"][i]} cast={false} />)}
        <Cyl r={0.12} r2={0.09} h={0.22} p={[0.45, 1.21, 0]} c="#3a8a8a" />
      </group>
      <group position={[-0.4, 0, HOME.front - 0.02]} rotation={[0, Math.PI, 0]}><Window x={0} y={1.65} z={0} w={1.4} h={1.2} /></group>
      {/* ceiling: no shadow, so the key light still reaches the room */}
      <mesh geometry={geoOf("homeCeil", () => new THREE.PlaneGeometry(W + 0.4, 10))} material={plastic("#f4ecdc", { rough: 0.9, emissive: "#f4ecdc", ei: 0.35 })} position={[0, H, 0.5]} rotation={[Math.PI / 2, 0, 0]} />
      <Kitchen />
      <Living phone={phone} />
      {children}
    </group>
  );
};

// ================================================================== the bedroom (night)
export const BED = {
  o: [20, 0, 0] as V3, // room origin
  bed: { p: [20, 0, -2.95] as V3, w: 1.6, l: 2.1, top: 0.58 }, // p = centre of the mattress footprint
  pillow: [20, 0.66, -3.72] as V3,
  stand: [21.2, 0, -3.65] as V3,
  door: [23.1, 0, -1.4] as V3,
};
const Clock: React.FC<{ p: V3; text: string }> = ({ p, text }) => (
  <group position={p}>
    <Bx s={[0.28, 0.13, 0.12]} p={[0, 0.065, 0]} c="#1a1c22" />
    <Card tex={textTex(`clock|${text}`, [text], { w: 256, h: 112, fg: "#ff3a2a", bg: "#120808" })} w={0.24} h={0.1} p={[0, 0.065, 0.061]} e={0.3} />
  </group>
);
export const Bedroom: React.FC<{ t: number; clock?: string; doorOpen?: number; day?: boolean; children?: React.ReactNode }> = ({ clock = "3:00", doorOpen = 0.35, day = false, children }) => {
  const H = 2.9, x0 = BED.o[0];
  const wp = wallpaper("bed", "#4a5a8a", "#5a6a9a");
  const { p, w, l, top } = BED.bed;
  return (
    <group>
      <mesh geometry={geoOf("bedFloor", () => new THREE.PlaneGeometry(7, 9))} material={plastic("#ffffff", { map: planks(), rough: 0.55 })} position={[x0, 0, 0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      {/* back wall with a window left of the bed */}
      {(() => {
        const wx = x0 - 1.85, wy = 1.6, ww = 1.0, wh = 1.2, z = -4.05;
        return (
          <group>
            <Bx s={[wx - ww / 2 - (x0 - 3.5), H, 0.1]} p={[(x0 - 3.5 + wx - ww / 2) / 2, H / 2, z]} c="#ffffff" map={wp} round={0} />
            <Bx s={[x0 + 3.5 - (wx + ww / 2), H, 0.1]} p={[(x0 + 3.5 + wx + ww / 2) / 2, H / 2, z]} c="#ffffff" map={wp} round={0} />
            <Bx s={[ww, wy - wh / 2, 0.1]} p={[wx, (wy - wh / 2) / 2, z]} c="#ffffff" map={wp} round={0} />
            <Bx s={[ww, H - (wy + wh / 2), 0.1]} p={[wx, (H + wy + wh / 2) / 2, z]} c="#ffffff" map={wp} round={0} />
            <Window x={wx} y={wy} z={z - 0.06} w={ww} h={wh} night={!day} frame="#c8d0e8" />
            {[-1, 1].map((s) => <Bx key={s} s={[0.28, 1.7, 0.06]} p={[wx + s * (ww / 2 + 0.16), 1.55, z + 0.12]} c="#7a5aa8" round={0.02} />)}
          </group>
        );
      })()}
      <Bx s={[0.1, H, 9]} p={[x0 - 3.55, H / 2, 0.5]} c="#ffffff" map={wp} round={0} />
      {/* right wall with the door, ajar, hall light spilling in */}
      <Bx s={[0.1, H, 2.1]} p={[x0 + 3.55, H / 2, -3.0]} c="#ffffff" map={wp} round={0} />
      <Bx s={[0.1, H, 4.9]} p={[x0 + 3.55, H / 2, 2.45]} c="#ffffff" map={wp} round={0} />
      <Bx s={[0.1, H - 2.1, 1.0]} p={[x0 + 3.55, 2.1 + (H - 2.1) / 2, -1.45]} c="#ffffff" map={wp} round={0} />
      <Bx s={[0.02, 2.1, 1.0]} p={[x0 + 3.62, 1.05, -1.45]} c="#ffd890" e={1.2} cast={false} />
      <group position={[x0 + 3.52, 0, -1.95]} rotation={[0, -doorOpen * 1.2, 0]}>
        <Bx s={[0.05, 2.08, 0.96]} p={[0, 1.04, 0.49]} c="#e8e0d0" />
        <Ball r={0.035} p={[-0.05, 1.0, 0.86]} c="#c8a040" />
      </group>
      <Bx s={[7, H, 0.1]} p={[x0, H / 2, 4.05]} c="#ffffff" map={wp} round={0} cast={false} />
      <Bx s={[0.8, 1.9, 0.5]} p={[x0 - 1.6, 0.95, 3.75]} c="#6a4a7a" cast={false} />
      {/* ceiling (no shadow) */}
      <mesh geometry={geoOf("bedCeil", () => new THREE.PlaneGeometry(7.2, 10))} material={plastic(day ? "#e8e0f0" : "#2a3050", { rough: 0.9, emissive: day ? "#e8e0f0" : undefined, ei: day ? 0.3 : 0 })} position={[x0, H, 0.5]} rotation={[Math.PI / 2, 0, 0]} />
      {/* the bed: frame, headboard, mattress, pillow, duvet */}
      <group position={p}>
        <Bx s={[w + 0.08, 0.28, l + 0.06]} p={[0, 0.14, 0]} c="#7a5232" />
        <Bx s={[w + 0.12, 1.1, 0.1]} p={[0, 0.55, -l / 2 - 0.05]} c="#6a4428" round={0.05} />
        <Bx s={[w, top - 0.28, l]} p={[0, 0.28 + (top - 0.28) / 2, 0]} c="#f4f0e8" round={0.05} />
      </group>
      <Bx s={[1.4, 0.26, 0.42]} p={[BED.pillow[0], top + 0.11, BED.pillow[2]]} r={[-0.35, 0, 0]} c="#e8e4f8" round={0.1} />
      {/* nightstand + clock + glass */}
      <group position={BED.stand}>
        <Bx s={[0.5, 0.55, 0.42]} p={[0, 0.275, 0]} c="#7a5232" />
        <Bx s={[0.14, 0.02, 0.03]} p={[0, 0.38, 0.215]} c="#c8a040" />
        <Clock p={[-0.05, 0.55, 0.02]} text={clock} />
        <Cyl r={0.035} h={0.11} p={[0.17, 0.605, -0.05]} c="#c8e0f0" rough={0.15} />
      </group>
      {/* a rug and a slipper */}
      <mesh geometry={geoOf("bedRug", () => new THREE.PlaneGeometry(1.4, 0.8))} material={plastic("#c8a0e0", { rough: 0.95 })} position={[x0 - 1.25, 0.006, -2.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      <Bx s={[0.12, 0.06, 0.26]} p={[x0 - 1.1, 0.03, -2.2]} r={[0, 0.4, 0]} c="#ff8aa8" round={0.03} />
      {children}
    </group>
  );
};
/** the duvet over a sleeping Mother: covers her from the feet to the chest (chestZ), a bump where she is */
export const Duvet: React.FC<{ chestZ: number; lump?: number }> = ({ chestZ, lump = 0.44 }) => {
  const { p, w, l, top } = BED.bed;
  const foot = p[2] + l / 2 + 0.04;
  const len = foot - chestZ;
  return (
    <group>
      <Bx s={[w + 0.14, 0.1 + lump, len]} p={[p[0], top + (0.1 + lump) / 2 - 0.03, chestZ + len / 2]} c="#5a8ae0" round={0.07} />
      <Bx s={[w + 0.15, 0.05, 0.16]} p={[p[0], top + 0.1 + lump - 0.05, chestZ + 0.08]} c="#f4f0e8" round={0.025} />
    </group>
  );
};

/** solid boxes per place (for the clash check: bodies, the cat and lenses must stay out) */
export const boxesOf = (place: "home" | "bed"): Box[] => {
  if (place === "home") {
    const f = HOME.fridge, c = HOME.counter, cp = HOME.couch.p, tb = HOME.table;
    return [
      B([f.p[0], f.s[1] / 2, f.p[2]], f.s, "fridge"),
      B([(c.x0 + c.x1) / 2, c.h / 2, HOME.back + c.d / 2], [c.x1 - c.x0, c.h, c.d], "counter"),
      B([(c.x0 + c.x1) / 2, 2.15, HOME.back + 0.18], [c.x1 - c.x0, 0.7, 0.36], "wallCabinets"),
      B([cp[0], HOME.seat / 2, cp[2]], [HOME.couch.w, HOME.seat, 0.92], "couchSeat"),
      B([cp[0], HOME.seat + 0.2, cp[2] - 0.34], [HOME.couch.w, 0.5, 0.24], "couchBack"),
      ...[-1, 1].map((k) => B([cp[0] + k * (HOME.couch.w / 2 - 0.1), HOME.seat + 0.09, cp[2]], [0.2, 0.18, 0.92], k < 0 ? "armrestL" : "armrestR")),
      B([tb.p[0], tb.s[1] - 0.025, tb.p[2]], [tb.s[0], 0.05, tb.s[2]], "tableTop"),
      B([HOME.lamp[0], 0.8, HOME.lamp[2]], [0.4, 1.6, 0.4], "lamp"),
      B([5.7, 0.6, -1.4], [0.6, 1.2, 1.6], "tv"),
      B([0, HOME.h / 2, HOME.back - 0.05], [HOME.w, HOME.h, 0.1], "backWall"),
      B([-HOME.w / 2 - 0.05, HOME.h / 2, 0.5], [0.1, HOME.h, 9], "leftWall"),
      B([HOME.w / 2 + 0.05, HOME.h / 2, 0.5], [0.1, HOME.h, 9], "rightWall"),
      B([0, HOME.h + 0.5, 0.5], [HOME.w, 1, 10], "ceiling"),
      B([0, -0.5, 0], [40, 1, 40], "floor"),
    ];
  }
  const { p, w, l, top } = BED.bed;
  return [
    B([p[0], top / 2, p[2]], [w, top, l], "bed"),
    B([p[0], 0.55, p[2] - l / 2 - 0.05], [w + 0.12, 1.1, 0.1], "headboard"),
    B([BED.stand[0], 0.275, BED.stand[2]], [0.5, 0.55, 0.42], "nightstand"),
    B([BED.pillow[0], top + 0.12, BED.pillow[2]], [1.4, 0.24, 0.42], "pillow"),
    B([BED.o[0], 1.45, -4.05], [7, 2.9, 0.1], "backWall"),
    B([BED.o[0] - 3.55, 1.45, 0.5], [0.1, 2.9, 9], "leftWall"),
    B([BED.o[0], 3.4, 0.5], [7, 1, 10], "ceiling"),
    B([BED.o[0], -0.5, 0], [40, 1, 40], "floor"),
  ];
};

// ================================================================== the bathroom (The Bath)
// A small bright bathroom at x = 40: the tub along the back wall, the sink vanity right next to its right end (the
// cat's front-row seat: the counter corner hangs over the tub rim), a mirror, a towel rail with the dog's yellow
// towel, a bath mat, a duck. The tub is hollow (walls + floor) with a water surface and foam on it.
export const BATH = {
  o: [40, 0, 0] as V3,
  w: 5, back: -2.6, front: 2.6, h: 2.7,
  tub: { p: [39.35, 0, -2.18] as V3, l: 1.7, d: 0.78, h: 0.46, wall: 0.08 }, // p = centre of the footprint
  water: 0.32, // water surface height
  vanity: { p: [40.62, 0, -2.3] as V3, s: [0.7, 0.84, 0.56] as V3 }, // p = centre of the footprint
  /** the counter corner over the tub: where the cat sits */
  seat: [40.38, 0.86, -2.12] as V3,
  mat: [39.35, -1.3] as [number, number],
  rail: [41.9, 1.15, -2.55] as V3,
};
const bathTiles = (key: string, a: string, b: string, n: number) => {
  const t = canvasTexture(`bt|${key}`, 256, 256, (g, W, H) => {
    g.fillStyle = b; g.fillRect(0, 0, W, H);
    g.fillStyle = a;
    const s = W / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const Foam: React.FC<{ p: V3; n: number; spread: [number, number]; t: number; r?: number; seed?: number }> = ({ p, n, spread, t, r = 0.06, seed = 1 }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, i) => {
      const a = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453, b = Math.sin(i * 39.346 + seed * 11.135) * 23421.631;
      const fx = (a - Math.floor(a) - 0.5) * spread[0], fz = (b - Math.floor(b) - 0.5) * spread[1];
      const rr = r * (0.6 + 0.6 * ((a * 7) % 1 + 1) % 1) * (1 + 0.06 * Math.sin(t * 3 + i));
      return <Ball key={i} r={rr} p={[fx, rr * 0.35, fz]} c="#ffffff" rough={0.35} seg={12} />;
    })}
  </group>
);
export const Duck: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Bx s={[0.12, 0.08, 0.16]} p={[0, 0.04, 0]} c="#ffd23a" round={0.035} />
    <Bx s={[0.08, 0.08, 0.08]} p={[0, 0.11, 0.04]} c="#ffd23a" round={0.03} />
    <Bx s={[0.05, 0.02, 0.04]} p={[0, 0.1, 0.095]} c="#ff7a1a" round={0.008} />
    {[-1, 1].map((s) => <Ball key={s} r={0.009} p={[s * 0.03, 0.125, 0.075]} c="#16141a" seg={6} />)}
  </group>
);
/** a towel: folded on the rail, or wrapped around something (a block with a fold) */
export const Towel: React.FC<{ p: V3; s: V3; r?: V3; c?: string }> = ({ p, s, r, c = "#ffc61a" }) => (
  <group position={p} rotation={r}>
    <Bx s={s} p={[0, 0, 0]} c={c} round={Math.min(0.05, Math.min(...s) * 0.4)} rough={0.95} />
    <Bx s={[s[0] + 0.004, s[1] * 0.12, s[2] + 0.004]} p={[0, -s[1] * 0.32, 0]} c="#ffffff" round={0.01} rough={0.95} />
  </group>
);
export const Bathroom: React.FC<{ t: number; waterOn?: boolean; water?: boolean; foam?: number; towel?: boolean; splash?: number; children?: React.ReactNode }> = ({ t, waterOn = false, water = true, foam = 1, towel = true, splash = 0, children }) => {
  const x0 = BATH.o[0], W = BATH.w, H = BATH.h, bk = BATH.back;
  const { p: tp, l, d, h, wall } = BATH.tub;
  const vp = BATH.vanity.p, vs = BATH.vanity.s;
  const wallT = bathTiles("wall", "#bfe6e0", "#f4fbf8", 6); wallT.repeat.set(10, 5);
  const floorT = bathTiles("floor", "#4a6a8a", "#e8eef2", 4); floorT.repeat.set(6, 6);
  const upper = wallpaper("bathUp", "#f4ecdc", "#e8dcc4");
  return (
    <group>
      <mesh geometry={geoOf("bathFloor", () => new THREE.PlaneGeometry(W + 1, 8))} material={plastic("#ffffff", { map: floorT, rough: 0.35 })} position={[x0, 0, 0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      {/* back wall: tiles to 1.4 m, paint above; a small frosted window over the tub */}
      <Bx s={[W, 1.4, 0.1]} p={[x0, 0.7, bk - 0.05]} c="#ffffff" map={wallT} round={0} />
      <Bx s={[W, H - 1.4, 0.1]} p={[x0, 1.4 + (H - 1.4) / 2, bk - 0.05]} c="#ffffff" map={upper} round={0} />
      <Bx s={[W, 0.05, 0.04]} p={[x0, 1.42, bk + 0.02]} c="#3a8a9a" />
      <Card tex={skyTex(false)} w={0.7} h={0.5} p={[tp[0] - 0.3, 1.95, bk + 0.002]} e={0.9} />
      <Bx s={[0.8, 0.06, 0.1]} p={[tp[0] - 0.3, 1.67, bk + 0.05]} c="#f4f0e6" />
      <Bx s={[0.8, 0.06, 0.06]} p={[tp[0] - 0.3, 2.23, bk + 0.03]} c="#f4f0e6" />
      <Bx s={[0.7, 0.5, 0.01]} p={[tp[0] - 0.3, 1.95, bk + 0.01]} c="#e8f4ff" op={0.35} cast={false} />
      {/* side walls */}
      <Bx s={[0.1, H, 6]} p={[x0 - W / 2 - 0.05, H / 2, 0.4]} c="#ffffff" map={wallT} round={0} />
      <Bx s={[0.1, H, 6]} p={[x0 + W / 2 + 0.05, H / 2, 0.4]} c="#ffffff" map={wallT} round={0} />
      <Bx s={[W, H, 0.1]} p={[x0, H / 2, BATH.front + 0.05]} c="#ffffff" map={wallT} round={0} cast={false} />
      <Bx s={[0.9, 2.05, 0.06]} p={[x0 + 1.4, 1.025, BATH.front - 0.01]} c="#f4f0e6" cast={false} />
      <mesh geometry={geoOf("bathCeil", () => new THREE.PlaneGeometry(W + 0.4, 6))} material={plastic("#f8f4ec", { rough: 0.9, emissive: "#f8f4ec", ei: 0.35 })} position={[x0, H, 0.4]} rotation={[Math.PI / 2, 0, 0]} />
      {/* the tub: hollow, white, chrome tap at the left end */}
      <group position={tp}>
        <Bx s={[l, wall, d]} p={[0, wall / 2, 0]} c="#fbfbf8" rough={0.25} />
        <Bx s={[l, h, wall]} p={[0, h / 2, d / 2 - wall / 2]} c="#fbfbf8" rough={0.25} round={0.03} />
        <Bx s={[l, h, wall]} p={[0, h / 2, -d / 2 + wall / 2]} c="#fbfbf8" rough={0.25} round={0.03} />
        <Bx s={[wall, h, d]} p={[-l / 2 + wall / 2, h / 2, 0]} c="#fbfbf8" rough={0.25} round={0.03} />
        <Bx s={[wall, h, d]} p={[l / 2 - wall / 2, h / 2, 0]} c="#fbfbf8" rough={0.25} round={0.03} />
        {/* tap + water stream */}
        <Cyl r={0.025} h={0.2} p={[-l / 2 + 0.12, h + 0.1, -d / 2 + 0.06]} c="#c8d0d8" rough={0.15} />
        <Bx s={[0.04, 0.04, 0.16]} p={[-l / 2 + 0.12, h + 0.19, -d / 2 + 0.13]} c="#c8d0d8" rough={0.15} />
        {waterOn ? <Bx s={[0.035, h + 0.17 - BATH.water, 0.035]} p={[-l / 2 + 0.12, BATH.water + (h + 0.17 - BATH.water) / 2, -d / 2 + 0.2]} c="#8ad0ff" op={0.6} e={0.2} cast={false} round={0.01} /> : null}
        {water ? (
          <>
            <Bx s={[l - 2 * wall - 0.01, 0.01, d - 2 * wall - 0.01]} p={[0, BATH.water, 0]} c="#6ac0f0" op={0.7} rough={0.1} cast={false} round={0} />
            {foam > 0 ? <Foam p={[0.25, BATH.water, 0]} n={Math.round(26 * foam)} spread={[l - 0.4, d - 0.25]} t={t} /> : null}
          </>
        ) : null}
        {/* bottles + duck on the rim */}
        {[[-0.55, "#e8402a", 0.2], [-0.42, "#3fae4a", 0.16], [-0.3, "#8a4fd8", 0.22]].map(([x, c, hh], i) => <Bx key={i} s={[0.08, hh as number, 0.06]} p={[x as number, h + (hh as number) / 2, -d / 2 + 0.04]} c={c as string} round={0.02} rough={0.3} />)}
        <Duck p={[0.55, h, -d / 2 + 0.04]} yaw={0.4} />
      </group>
      {/* splash: drops flying up out of the tub (0..1) */}
      {splash > 0 ? Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2, r = 0.15 + 0.45 * splash;
        const y = BATH.water + 0.9 * Math.sin(Math.min(1, splash) * Math.PI) * (0.6 + 0.4 * ((i * 7) % 5) / 5);
        return <Ball key={i} r={0.03} p={[BATH.seat[0] - 0.45 + Math.cos(a) * r, y, tp[2] + Math.sin(a) * r * 0.6]} c="#8ad0ff" rough={0.1} seg={8} />;
      }) : null}
      {/* the vanity: cabinet, counter, basin, tap, soap, mirror */}
      <group position={vp}>
        <Bx s={[vs[0], vs[1] - 0.04, vs[2] - 0.04]} p={[0, (vs[1] - 0.04) / 2, -0.02]} c="#3a8a9a" />
        <Bx s={[vs[0] + 0.04, 0.04, vs[2]]} p={[0, vs[1] - 0.02, 0]} c="#f4f0ea" rough={0.3} />
        <Cyl r={0.15} r2={0.12} h={0.04} p={[0.16, vs[1] + 0.005, 0.03]} c="#dfe8ee" rough={0.2} />
        <Cyl r={0.02} h={0.16} p={[0.16, vs[1] + 0.08, -0.2]} c="#c8d0d8" rough={0.15} />
        <Bx s={[0.03, 0.03, 0.1]} p={[0.16, vs[1] + 0.15, -0.15]} c="#c8d0d8" rough={0.15} />
        <Bx s={[0.07, 0.13, 0.05]} p={[0.3, vs[1] + 0.065, -0.22]} c="#ff8aa8" round={0.02} />
        {[-1, 1].map((s) => <Bx key={s} s={[0.12, 0.02, 0.03]} p={[s * 0.15, vs[1] * 0.55, vs[2] / 2 - 0.02]} c="#f4f0e6" />)}
        <Bx s={[0.6, 0.72, 0.03]} p={[0.05, 1.55, -vs[2] / 2 + 0.02]} c="#c8d0d8" rough={0.15} />
        <Bx s={[0.54, 0.66, 0.01]} p={[0.05, 1.55, -vs[2] / 2 + 0.04]} c="#dceaf4" rough={0.05} e={0.25} />
      </group>
      {/* towel rail with the dog's yellow towel */}
      <group position={BATH.rail}>
        <Cyl r={0.015} h={0.7} p={[0, 0, 0.06]} rot={[0, 0, Math.PI / 2]} c="#c8d0d8" rough={0.15} />
        {towel ? <Towel p={[0, -0.2, 0.06]} s={[0.5, 0.42, 0.05]} /> : null}
        <Card tex={textTex("dogTowel", ["DOG"], { w: 256, h: 96, fg: "#a8703a" })} w={0.2} h={0.075} p={[0, -0.14, 0.09]} />
      </group>
      {/* bath mat + a toilet-paper-free corner plant */}
      <Bx s={[0.9, 0.015, 0.5]} p={[BATH.mat[0], 0.008, BATH.mat[1]]} c="#7ac8e8" rough={0.95} round={0.006} />
      <group position={[x0 - 2.1, 0, -2.3]}>
        <Cyl r={0.15} r2={0.11} h={0.28} p={[0, 0.14, 0]} c="#e8e2d4" />
        {[0, 1, 2, 3].map((i) => <Bx key={i} s={[0.08, 0.36, 0.03]} p={[Math.sin(i * 1.6) * 0.06, 0.44, Math.cos(i * 1.6) * 0.06]} r={[Math.cos(i * 1.6) * 0.35, i, -Math.sin(i * 1.6) * 0.35]} c="#3a8a3a" />)}
      </group>
      {children}
    </group>
  );
};
export const bathBoxes = (): Box[] => {
  const { p: tp, l, d, h, wall } = BATH.tub;
  const vp = BATH.vanity.p, vs = BATH.vanity.s;
  return [
    B([tp[0], wall / 2, tp[2]], [l, wall, d], "tubFloor"),
    B([tp[0], h / 2, tp[2] + d / 2 - wall / 2], [l, h, wall], "tubFront"),
    B([tp[0], h / 2, tp[2] - d / 2 + wall / 2], [l, h, wall], "tubBack"),
    B([tp[0] - l / 2 + wall / 2, h / 2, tp[2]], [wall, h, d], "tubLeft"),
    B([tp[0] + l / 2 - wall / 2, h / 2, tp[2]], [wall, h, d], "tubRight"),
    B([vp[0], vs[1] / 2, vp[2]], vs, "vanity"),
    B([BATH.o[0], BATH.h / 2, BATH.back - 0.05], [BATH.w, BATH.h, 0.1], "backWall"),
    B([BATH.o[0], -0.5, 0], [40, 1, 40], "floor"),
  ];
};
