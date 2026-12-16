// Props of "The Box": the cat castle Mother builds (three floors, a hammock, a mouse on a spring), the cardboard box
// it came in (open flaps, a little hole in the front), the box flattened for recycling, the shoebox, the feather
// wand, the laser pointer and its dot, the receipt, the instructions sheet, a tear and the recycling bin.
// Places in the living room of the cat film's Home (sets.tsx). Every solid thing is also a box for framing.
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { textTex } from "../library/props";
import { Ball, Bx, Card, Cyl } from "../cat/sets";

// ------------------------------------------------------------------ where things stand
export const CASTLE = { p: [0.6, 0, -2.85] as V3, w: 0.86, d: 0.7, f1: 0.42, f2: 0.86, f3: 1.32 };
export const HAMMOCK_Y = 0.66; // the sag of the hammock (dog sits on it)
export const BOX = { p: [-0.5, 0, -2.15] as V3, s: [0.74, 0.3, 0.56] as V3 };
export const BIN = [-1.0, 0, -3.55] as V3;
export const FLAT = { p: [-0.35, 0, -2.6] as V3, s: [1.05, 0.03, 0.62] as V3 };
export const SHOE = { p: [-0.35, 0, -2.15] as V3, s: [0.36, 0.14, 0.26] as V3 };

const CARD = "#c89a5e", CARD_D = "#a87a42", CARD_IN = "#b88a50";
const PLUSH = "#9a7ad8", PLUSH_D = "#7a5ab8", SISAL = "#d8c08a", ROOF = "#e8402a";

const cardTex = () =>
  canvasTexture("cardboard", 256, 256, (g, W, H) => {
    g.fillStyle = CARD; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(120,80,30,0.18)";
    for (let i = 0; i < 18; i++) g.fillRect(0, (i * H) / 18, W, 2);
    g.fillStyle = "rgba(255,240,200,0.12)";
    for (let i = 0; i < 9; i++) g.fillRect((i * 61) % W, 0, 3, H);
  });
/** the print on the side of the castle's box */
const boxPrint = () =>
  canvasTexture("boxPrint", 512, 256, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.fillStyle = "#3a2410";
    g.font = `800 ${H * 0.2}px Poppins`; g.textAlign = "center";
    g.fillText("ROYAL CAT CASTLE", W / 2, H * 0.3);
    g.font = `600 ${H * 0.13}px Poppins`;
    g.fillText("THIS SIDE UP  ↑↑", W / 2, H * 0.62);
    g.fillStyle = "#e8402a"; g.font = `800 ${H * 0.14}px Poppins`;
    g.fillText("FRAGILE", W / 2, H * 0.88);
  });
/** the little hole in the front of the box: dark inside, and (eye > 0) a lime cat eye staring out */
const holeTex = (eye: number) =>
  canvasTexture(`hole|${eye.toFixed(2)}`, 256, 256, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.fillStyle = "#7a5228"; g.beginPath(); g.arc(W / 2, H / 2, W * 0.48, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#0c0806"; g.beginPath(); g.arc(W / 2, H / 2, W * 0.43, 0, Math.PI * 2); g.fill();
    if (eye > 0) {
      g.fillStyle = "#c8dc3a";
      g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.3, H * 0.22 * eye, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#0c0806";
      g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.06, H * 0.2 * eye, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(W * 0.6, H * 0.43, W * 0.035, 0, Math.PI * 2); g.fill();
    }
  });

/** the cardboard box the castle came in: open top, four flaps folded out, a little hole in the front.
 *  closed = 1: flaps shut with a big red bow on top (the present). squash 0..1: flattened (S39). */
export const CardBox: React.FC<{ p?: V3; closed?: number; squash?: number; eye?: number; yaw?: number }> = ({ p = BOX.p, closed = 0, squash = 0, eye = 0, yaw = 0 }) => {
  const [w, h0, d] = BOX.s;
  const h = h0 * (1 - 0.85 * squash);
  const tx = cardTex();
  const t = 0.02;
  const flap = (1 - closed) * (2.2 - 0.6 * squash);
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Bx s={[w, t, d]} p={[0, t / 2, 0]} c="#ffffff" map={tx} round={0.005} />
      <Bx s={[w, h, t]} p={[0, h / 2, d / 2 - t / 2]} c="#ffffff" map={tx} round={0.005} r={[0.25 * squash, 0, 0]} />
      <Bx s={[w, h, t]} p={[0, h / 2, -d / 2 + t / 2]} c="#ffffff" map={tx} round={0.005} r={[-0.25 * squash, 0, 0]} />
      <Bx s={[t, h, d]} p={[-w / 2 + t / 2, h / 2, 0]} c="#ffffff" map={tx} round={0.005} />
      <Bx s={[t, h, d]} p={[w / 2 - t / 2, h / 2, 0]} c="#ffffff" map={tx} round={0.005} />
      {/* inside darker */}
      <Bx s={[w - 2 * t - 0.002, 0.004, d - 2 * t - 0.002]} p={[0, t + 0.002, 0]} c={CARD_IN} cast={false} />
      {/* flaps: hinged on the rim, folded out (front/back long ones, side short ones) */}
      <group position={[0, h, d / 2]} rotation={[flap, 0, 0]}><Bx s={[w, t * 0.8, d / 2]} p={[0, 0, -d / 4]} c={CARD_D} round={0.004} /></group>
      <group position={[0, h, -d / 2]} rotation={[-flap, 0, 0]}><Bx s={[w, t * 0.8, d / 2]} p={[0, 0, d / 4]} c={CARD_D} round={0.004} /></group>
      <group position={[-w / 2, h, 0]} rotation={[0, 0, flap * 0.95]}><Bx s={[w * 0.4, t * 0.8, d - 0.02]} p={[w * 0.2, 0.001, 0]} c={CARD_D} round={0.004} /></group>
      <group position={[w / 2, h, 0]} rotation={[0, 0, -flap * 0.95]}><Bx s={[w * 0.4, t * 0.8, d - 0.02]} p={[-w * 0.2, 0.001, 0]} c={CARD_D} round={0.004} /></group>
      {/* print on the side, the hole in the front */}
      {squash < 0.5 ? <Card tex={boxPrint()} w={w * 0.86} h={h * 0.62} p={[0, h * 0.42, -d / 2 - 0.002]} r={[0, Math.PI, 0]} /> : null}
      {squash < 0.5 ? <Card tex={holeTex(eye)} w={0.085} h={0.085} p={[w * 0.22, h * 0.58, d / 2 + 0.003]} e={eye > 0 ? 0.25 : 0} /> : null}
      {squash < 0.5 ? <Card tex={boxPrint()} w={w * 0.5} h={h * 0.38} p={[-w * 0.16, h * 0.45, d / 2 + 0.002]} /> : null}
      {closed > 0.5 ? (
        <group position={[0, h + 0.03, 0]}>
          <Bx s={[w + 0.01, 0.012, 0.08]} p={[0, -0.02, 0]} c="#e8302a" round={0.004} />
          <Bx s={[0.08, 0.012, d + 0.01]} p={[0, -0.018, 0]} c="#e8302a" round={0.004} />
          <Ball r={0.07} p={[-0.08, 0.04, 0]} s={[1.2, 0.7, 0.6]} c="#e8302a" rough={0.3} />
          <Ball r={0.07} p={[0.08, 0.04, 0]} s={[1.2, 0.7, 0.6]} c="#e8302a" rough={0.3} />
          <Ball r={0.035} p={[0, 0.035, 0]} c="#c81a1a" rough={0.3} />
        </group>
      ) : null}
    </group>
  );
};

/** the flattened box lying on the floor (the cat sits on it) */
export const FlatBox: React.FC<{ p?: V3; yaw?: number }> = ({ p = FLAT.p, yaw = 0.12 }) => {
  const tx = cardTex();
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Bx s={FLAT.s} p={[0, FLAT.s[1] / 2, 0]} c="#ffffff" map={tx} round={0.006} />
      <Bx s={[0.01, 0.002, FLAT.s[2] - 0.02]} p={[-0.18, FLAT.s[1] + 0.001, 0]} c={CARD_D} cast={false} />
      <Bx s={[0.01, 0.002, FLAT.s[2] - 0.02]} p={[0.25, FLAT.s[1] + 0.001, 0]} c={CARD_D} cast={false} />
      <Card tex={boxPrint()} w={0.6} h={0.3} p={[0.15, FLAT.s[1] + 0.002, 0.05]} r={[-Math.PI / 2, 0, 0]} />
    </group>
  );
};

/** the shoebox Mother gives instead: a small one, lid off beside it */
export const ShoeBox: React.FC<{ p?: V3; lid?: boolean }> = ({ p = SHOE.p, lid = true }) => {
  const [w, h, d] = SHOE.s, t = 0.012;
  const c = "#f2efe8", st = "#e8402a";
  return (
    <group position={p}>
      <Bx s={[w, t, d]} p={[0, t / 2, 0]} c={c} round={0.003} />
      <Bx s={[w, h, t]} p={[0, h / 2, d / 2 - t / 2]} c={c} round={0.003} />
      <Bx s={[w, h, t]} p={[0, h / 2, -d / 2 + t / 2]} c={c} round={0.003} />
      <Bx s={[t, h, d]} p={[-w / 2 + t / 2, h / 2, 0]} c={c} round={0.003} />
      <Bx s={[t, h, d]} p={[w / 2 - t / 2, h / 2, 0]} c={c} round={0.003} />
      <Bx s={[w + 0.004, 0.025, t + 0.004]} p={[0, h * 0.5, d / 2 - t / 2]} c={st} round={0.003} cast={false} />
      <Card tex={textTex("shoes", ["SHOES", "size 7"], { w: 256, h: 128, fg: "#1a1c22" })} w={0.14} h={0.07} p={[0.08, h * 0.62, d / 2 + 0.003]} />
      {lid ? (
        <group position={[w * 0.5 + 0.22, 0, 0.05]} rotation={[0, 0.5, 0]}>
          <Bx s={[w + 0.02, 0.03, d + 0.02]} p={[0, 0.015, 0]} c={c} round={0.004} />
          <Bx s={[w + 0.024, 0.026, 0.03]} p={[0, 0.015, 0]} c={st} round={0.004} cast={false} />
        </group>
      ) : null}
    </group>
  );
};

/** the recycling bin by the fridge */
export const RecycleBin: React.FC<{ p?: V3 }> = ({ p = BIN }) => (
  <group position={p}>
    <Bx s={[0.46, 0.62, 0.4]} p={[0, 0.31, 0]} c="#2a7de1" round={0.04} />
    <Bx s={[0.5, 0.04, 0.44]} p={[0, 0.63, 0]} c="#1a5ab8" round={0.02} />
    <Card tex={textTex("recycle", ["♻", "RECYCLE"], { w: 256, h: 256, fg: "#ffffff" })} w={0.26} h={0.26} p={[0, 0.34, 0.202]} />
  </group>
);

// ------------------------------------------------------------------ the castle
/** a coil spring from a (base) to b (top), as stacked thin rings */
const Spring: React.FC<{ a: V3; b: V3; r?: number; n?: number }> = ({ a, b, r = 0.022, n = 9 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const u = i / (n - 1);
      return (
        <mesh key={i} geometry={geoOf("springRing", () => new THREE.TorusGeometry(1, 0.18, 6, 14))} material={plastic("#c8ccd4", { rough: 0.25 })}
          position={[a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]} rotation={[Math.PI / 2, 0, 0]} scale={[r, r, r]} castShadow />
      );
    })}
  </group>
);
/** a toy mouse: grey body, pink ears, a string tail */
export const ToyMouse: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r, s = 1 }) => (
  <group position={p} rotation={r} scale={[s, s, s]}>
    <Ball r={0.05} p={[0, 0, 0]} s={[0.9, 0.8, 1.4]} c="#a8acb4" />
    {[-1, 1].map((k) => <Ball key={k} r={0.022} p={[k * 0.03, 0.04, 0.035]} s={[1, 1, 0.4]} c="#ff9aa8" />)}
    <Ball r={0.01} p={[0, 0.005, 0.072]} c="#ff6a8a" seg={8} />
    {[-1, 1].map((k) => <Ball key={`e${k}`} r={0.007} p={[k * 0.018, 0.018, 0.058]} c="#16141a" seg={8} />)}
    <Bx s={[0.008, 0.008, 0.08]} p={[0, 0, -0.1]} c="#ff9aa8" round={0.002} />
  </group>
);

/** the castle. built 0..1: 0 = only the base on the floor and the parts around it; 1 = finished.
 *  boing: the mouse on the spring wobbles (u = time since the flick, s) */
export const Castle: React.FC<{ built?: number; boing?: number; t: number }> = ({ built = 1, boing = -1, t }) => {
  const { p, w, d, f1, f2, f3 } = CASTLE;
  const sis = (x: number, z: number, y0: number, y1: number, k: string) => <Cyl key={k} r={0.045} h={y1 - y0} p={[x, (y0 + y1) / 2, z]} c={SISAL} rough={0.95} />;
  const done2 = built > 0.5, done3 = built > 0.9;
  // spring mouse: hangs off the first floor's front right corner
  const wob = boing >= 0 ? Math.exp(-boing * 2.2) * Math.sin(boing * 22) : 0.08 * Math.sin(t * 2);
  const sb: V3 = [w / 2 - 0.05, f1, d / 2 - 0.08];
  const st: V3 = [sb[0] + 0.12 * wob + 0.08, sb[1] + 0.22 + 0.05 * Math.abs(wob), sb[2] + 0.12];
  return (
    <group position={p}>
      {/* base: a plush cube with a round door */}
      <Bx s={[w, f1, d]} p={[0, f1 / 2, 0]} c={PLUSH} round={0.05} rough={0.95} />
      <mesh geometry={geoOf("castleDoor", () => new THREE.CircleGeometry(0.12, 24))} material={plastic("#2a1a3a", { rough: 1 })} position={[-0.15, 0.17, d / 2 + 0.003]} />
      {/* turret corners on the base */}
      {[-1, 1].map((k) => <Bx key={k} s={[0.07, 0.07, 0.07]} p={[k * (w / 2 - 0.04), f1 + 0.035, d / 2 - 0.04]} c={PLUSH_D} round={0.01} />)}
      {/* floor 2: posts, a platform, the hammock between the posts */}
      {done2 ? (
        <>
          {sis(-w / 2 + 0.08, -d / 2 + 0.08, f1, f3, "p1")}
          {sis(w / 2 - 0.08, -d / 2 + 0.08, f1, f2, "p2")}
          {sis(-w / 2 + 0.08, d / 2 - 0.12, f1, f2, "p3")}
          <Bx s={[w * 0.62, 0.05, d * 0.8]} p={[-w * 0.19, f2, -0.02]} c={PLUSH} round={0.02} rough={0.95} />
          {/* hammock: a sagging sling from the platform's right edge to the right posts */}
          <group position={[w * 0.22, HAMMOCK_Y, 0]}>
            <Bx s={[0.36, 0.03, 0.44]} p={[0, 0, 0]} c="#ffd23a" round={0.012} rough={0.95} />
            <Bx s={[0.36, 0.08, 0.03]} p={[0, 0.03, 0.21]} c="#ffd23a" round={0.012} rough={0.95} />
            <Bx s={[0.36, 0.08, 0.03]} p={[0, 0.03, -0.21]} c="#ffd23a" round={0.012} rough={0.95} />
            {[-1, 1].map((k) => <Bx key={k} s={[0.01, 0.2, 0.01]} p={[0.17, 0.12, k * 0.2]} c="#7a5a3a" />)}
          </group>
          {sis(w / 2 - 0.06, d / 2 - 0.12, f1, f2 + 0.1, "p4")}
        </>
      ) : null}
      {/* floor 3: the top tower with a cone roof and a flag */}
      {done3 ? (
        <group position={[-w * 0.19, 0, -0.04]}>
          <Bx s={[0.42, 0.42, 0.42]} p={[0, f2 + 0.025 + 0.21, 0]} c={PLUSH} round={0.04} rough={0.95} />
          <mesh geometry={geoOf("castleDoor2", () => new THREE.CircleGeometry(0.09, 20))} material={plastic("#2a1a3a", { rough: 1 })} position={[0.05, f2 + 0.2, 0.213]} />
          {[-1, 1].flatMap((a) => [-1, 1].map((b) => <Bx key={`${a}${b}`} s={[0.08, 0.08, 0.08]} p={[a * 0.17, f3 + 0.04 - 0.08, b * 0.17]} c={PLUSH_D} round={0.01} />))}
          <mesh geometry={geoOf("castleRoof", () => new THREE.ConeGeometry(0.2, 0.3, 4))} material={plastic(ROOF, { rough: 0.6 })} position={[0, f3 + 0.12, 0]} rotation={[0, Math.PI / 4, 0]} castShadow />
          <Cyl r={0.008} h={0.22} p={[0, f3 + 0.36, 0]} c="#7a5a3a" />
          <Bx s={[0.12, 0.07, 0.01]} p={[0.065, f3 + 0.43, 0]} r={[0, 0.25 * Math.sin(t * 5), 0]} c="#ffd23a" round={0.004} />
        </group>
      ) : null}
      {/* the mouse on the spring */}
      <Spring a={sb} b={st} />
      <ToyMouse p={[st[0], st[1] + 0.035, st[2]]} r={[0, 0.6 + 0.6 * wob, 0.4 * wob]} />
      {/* the parts still on the floor while she builds */}
      {!done3 ? (
        <group>
          <Bx s={[0.42, 0.42, 0.42]} p={[1.0, 0.21, 0.55]} r={[0, 0.6, 0]} c={PLUSH} round={0.04} rough={0.95} />
          <Cyl r={0.045} h={0.46} p={[0.7, 0.045, 0.8]} rot={[0, 0.3, Math.PI / 2]} c={SISAL} rough={0.95} />
          <Cyl r={0.045} h={0.46} p={[0.55, 0.135, 0.85]} rot={[0, -0.4, Math.PI / 2]} c={SISAL} rough={0.95} />
          <mesh geometry={geoOf("castleRoof", () => new THREE.ConeGeometry(0.2, 0.3, 4))} material={plastic(ROOF, { rough: 0.6 })} position={[-0.75, 0.2, 0.7]} rotation={[0.6, 0.3, 1.2]} castShadow />
          {[0, 1, 2, 3, 4, 5].map((i) => <Ball key={i} r={0.012} p={[0.3 + i * 0.09, 0.012, 1.0 + (i % 2) * 0.07]} c="#b8bcc4" seg={8} rough={0.3} />)}
        </group>
      ) : null}
    </group>
  );
};

// ------------------------------------------------------------------ hand props
/** a thin rod from a to b */
export const Rod: React.FC<{ a: V3; b: V3; r?: number; c: string; e?: number }> = ({ a, b, r = 0.008, c, e = 0 }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh geometry={geoOf("rod", () => new THREE.CylinderGeometry(1, 1, 1, 8))} material={plastic(c, { rough: 0.5, emissive: e ? c : undefined, ei: e })}
      position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r, len, r]} castShadow={!e} />
  );
};
/** the feather wand: a stick from the hand, a string, a bunch of feathers at tip */
export const Feather: React.FC<{ hand: V3; tip: V3; t: number }> = ({ hand, tip, t }) => {
  const f: V3 = [tip[0] + 0.04 * Math.sin(t * 9), tip[1] - 0.22, tip[2] + 0.04 * Math.cos(t * 7)];
  return (
    <group>
      <Rod a={hand} b={tip} r={0.01} c="#e8c040" />
      <Rod a={tip} b={f} r={0.003} c="#f4f0e8" />
      {[["#ff3a8a", 0.5], ["#2ad0e8", -0.4], ["#ffd23a", 0.1]].map(([c, a], i) => (
        <Bx key={i} s={[0.04, 0.16, 0.01]} p={[f[0], f[1] - 0.06, f[2]]} r={[0.3 * Math.sin(t * 8 + i), i, (a as number) + 0.3 * Math.sin(t * 10 + i)]} c={c as string} round={0.004} />
      ))}
    </group>
  );
};
/** the laser pointer in the hand and its red dot on the floor */
export const Laser: React.FC<{ hand: V3; dot: V3; on?: boolean }> = ({ hand, dot, on = true }) => {
  const d = [dot[0] - hand[0], dot[1] - hand[1], dot[2] - hand[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  const tip: V3 = [hand[0] + (d[0] / L) * 0.12, hand[1] + (d[1] / L) * 0.12, hand[2] + (d[2] / L) * 0.12];
  return (
    <group>
      <Rod a={hand} b={tip} r={0.014} c="#2a2c34" />
      {on ? (
        <>
          <Rod a={tip} b={dot} r={0.002} c="#ff2a2a" e={2} />
          <mesh geometry={geoOf("laserDot", () => new THREE.CircleGeometry(0.03, 20))} material={plastic("#ff2a2a", { emissive: "#ff2a2a", ei: 3 })} position={[dot[0], dot[1] + 0.004, dot[2]]} rotation={[-Math.PI / 2, 0, 0]} />
          <mesh geometry={geoOf("laserGlow", () => new THREE.CircleGeometry(0.07, 20))} material={plastic("#ff6a6a", { emissive: "#ff2a2a", ei: 1, transparent: true, opacity: 0.35 })} position={[dot[0], dot[1] + 0.003, dot[2]]} rotation={[-Math.PI / 2, 0, 0]} />
        </>
      ) : null}
    </group>
  );
};
/** the receipt: a long paper strip hanging from the hand */
export const Receipt: React.FC<{ hand: V3; len: number; yaw?: number }> = ({ hand, len, yaw = 0 }) => (
  <group position={hand} rotation={[0, yaw, 0]}>
    <Bx s={[0.12, len, 0.004]} p={[0, -len / 2, 0.03]} c="#fbfaf4" round={0.001} />
    <Card tex={textTex("receipt", ["CASTLE  $$$", "HAMMOCK  $$", "MOUSE  $", "TAX  $$", "TOTAL $$$$$"], { w: 256, h: 512, fg: "#2a2c34" })} w={0.11} h={Math.min(0.4, len * 0.9)} p={[0, -Math.min(0.4, len * 0.9) / 2 - 0.02, 0.0335]} />
  </group>
);
/** the instructions sheet (in hand, facing the camera side) */
export const Instructions: React.FC<{ hand: V3; r?: V3 }> = ({ hand, r }) => (
  <group position={hand} rotation={r}>
    <Bx s={[0.3, 0.4, 0.004]} p={[0, 0.12, 0]} c="#fbfaf4" round={0.001} />
    <Card tex={textTex("instr", ["STEP 47", "of 212", "▢→▣ ?!"], { w: 256, h: 340, fg: "#2a2c34" })} w={0.26} h={0.34} p={[0, 0.12, 0.003]} />
  </group>
);
/** a single tear */
export const Tear: React.FC<{ p: V3 }> = ({ p }) => <Ball r={0.025} p={p} s={[0.8, 1.2, 0.6]} c="#6ac8ff" e={0.4} rough={0.1} />;
