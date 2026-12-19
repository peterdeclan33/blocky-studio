// The town court (an outdoor court at the edge of the park, bleachers both sides, a giant 23 banner behind the hoop)
// and the story props: posters, Grandpa's old TV, the router, the height chart, the bucket, big shoes, a pizza box.
// Origin: court centre on the ground; the hoop is at the -z end and faces +z (toward the usual lens).
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { LampPost, Park } from "../library/places";
import { Ball, Bx, Cyl } from "./parts";

export const COURT = {
  w: 9, z0: -6, z1: 4,
  rim: [0, 2.45, -4.55] as V3, rimR: 0.23,
  board: { z: -4.95, y: 2.85, w: 1.3, h: 0.85 },
  ft: [0, 0, -2.1] as V3, // the free-throw line, centre
  bleach: { x: 5.2, rows: 3, step: 0.8, rise: 0.36 }, // tiers start at |x| = 5.2, going out
  banner: { z: -7.6, y: 6.0, w: 6.0, h: 3.2 }, // its bottom (4.4 m) clears the backboard (top 3.28 m) from every lens
};
/** where a fan stands on tier r (0 = front) at z, on the left (-1) or right (+1) bleachers: feet height y */
export const seat = (side: -1 | 1, r: number, z: number): V3 => [side * (COURT.bleach.x + 0.25 + r * COURT.bleach.step), (r + 1) * COURT.bleach.rise, z];

const courtTex = () =>
  canvasTexture("courtFloor", 1024, 1138, (g, W, H) => {
    // 9 x 10 m: blue court, red key, white lines (the hoop end at the top of the texture)
    const sx = W / 9, sz = H / 10;
    g.fillStyle = "#2f6ab4"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.015 + (i % 3) * 0.01})`; g.fillRect((i * 263) % W, (i * 151) % H, 80, 3); }
    const X = (x: number) => (x + 4.5) * sx, Z = (z: number) => (z + 6) * sz;
    g.fillStyle = "#c8402a"; g.fillRect(X(-0.9), Z(-6), 1.8 * sx, (COURT.ft[2] + 6) * sz);
    g.strokeStyle = "#f4f4f0"; g.lineWidth = 9;
    g.strokeRect(X(-4.3), Z(-5.8), 8.6 * sx, 9.6 * sz);
    g.strokeRect(X(-0.9), Z(-5.8), 1.8 * sx, (COURT.ft[2] + 5.8) * sz);
    g.beginPath(); g.arc(X(0), Z(COURT.ft[2]), 0.9 * sx, 0, Math.PI); g.stroke();
    g.beginPath(); g.ellipse(X(0), Z(-4.55), 3.4 * sx, 3.4 * sz, 0, 0, Math.PI); g.stroke();
    g.beginPath(); g.moveTo(X(-3.4), Z(-5.8)); g.lineTo(X(-3.4), Z(-4.55)); g.moveTo(X(3.4), Z(-5.8)); g.lineTo(X(3.4), Z(-4.55)); g.stroke();
    g.beginPath(); g.arc(X(0), Z(3.8), 0.9 * sx, Math.PI, 2 * Math.PI); g.stroke();
  });

/** the hoop: pole behind, arm, backboard with a red square, orange rim, white net */
export const Hoop: React.FC<{ p?: V3; s?: number; glow?: number }> = ({ p = [0, 0, 0], s = 1, glow = 0 }) => {
  const { rim, rimR, board } = COURT;
  return (
    <group position={p} scale={s}>
      <Bx s={[0.16, board.y + 0.2, 0.16]} p={[0, (board.y + 0.2) / 2, board.z - 0.55]} c="#2a2e3a" />
      <Bx s={[0.12, 0.12, 0.55]} p={[0, board.y - 0.1, board.z - 0.28]} c="#2a2e3a" />
      <Bx s={[board.w, board.h, 0.05]} p={[0, board.y, board.z]} c="#f4f6fa" rough={0.25} e={glow * 0.15} />
      <Bx s={[0.5, 0.36, 0.01]} p={[0, rim[1] + 0.3, board.z + 0.03]} c="#d8402a" cast={false} />
      <Bx s={[0.4, 0.26, 0.012]} p={[0, rim[1] + 0.3, board.z + 0.035]} c="#f4f6fa" cast={false} />
      <mesh geometry={geoOf("rimTorus", () => new THREE.TorusGeometry(rimR, 0.018, 8, 32))} material={plastic("#ff6a1a", { rough: 0.4 })} position={rim} rotation={[Math.PI / 2, 0, 0]} castShadow />
      <mesh geometry={geoOf("net", () => new THREE.CylinderGeometry(rimR, rimR * 0.62, 0.36, 16, 1, true))} material={plastic("#ffffff", { rough: 0.8, opacity: 0.75 })} position={[rim[0], rim[1] - 0.19, rim[2]]} />
      <Bx s={[0.06, 0.06, rim[2] - board.z - rimR + 0.02]} p={[0, rim[1], (board.z + rim[2] - rimR) / 2]} c="#ff6a1a" />
    </group>
  );
};
const bannerTex = () =>
  canvasTexture("banner23", 640, 340, (g, W, H) => {
    g.fillStyle = "#d8282a"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#b01a1e"; for (let i = 0; i < 8; i++) g.fillRect(0, i * H / 8, W, 4);
    // a gold crown over a giant white 23
    g.fillStyle = "#ffc832";
    g.beginPath(); const cx = W / 2, cy = H * 0.2;
    g.moveTo(cx - 70, cy + 28); g.lineTo(cx - 80, cy - 26); g.lineTo(cx - 36, cy + 4); g.lineTo(cx, cy - 36); g.lineTo(cx + 36, cy + 4); g.lineTo(cx + 80, cy - 26); g.lineTo(cx + 70, cy + 28); g.closePath(); g.fill();
    g.font = "900 210px Poppins, Arial Black, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 16; g.strokeStyle = "#7a1010"; g.strokeText("23", W / 2, H * 0.64); g.fillStyle = "#ffffff"; g.fillText("23", W / 2, H * 0.64);
  });
export const Banner23: React.FC<{ glow?: number }> = ({ glow = 0 }) => {
  const b = COURT.banner;
  return (
    <group position={[0, 0, b.z]}>
      {[-1, 1].map((k) => <Bx key={k} s={[0.18, b.y + b.h / 2 + 0.3, 0.18]} p={[k * (b.w / 2 + 0.15), (b.y + b.h / 2 + 0.3) / 2, -0.05]} c="#3a3e4a" />)}
      <Bx s={[b.w + 0.3, 0.16, 0.16]} p={[0, b.y + b.h / 2 + 0.2, -0.05]} c="#3a3e4a" />
      <mesh geometry={geoOf("bannerPlane", () => new THREE.PlaneGeometry(b.w, b.h))} material={plastic("#ffffff", { map: bannerTex(), rough: 0.7, emissive: glow ? "#ff6a4a" : undefined, ei: glow * 0.18 })} position={[0, b.y, 0.06]} castShadow />
      {glow ? <pointLight position={[0, b.y, 1.5]} color="#ffd08a" intensity={3 * glow} distance={9} decay={2} /> : null}
    </group>
  );
};
/** bleachers along one side (side -1 = left, +1 = right): tiers of planks facing the court */
export const Bleachers: React.FC<{ side: -1 | 1; z0?: number; z1?: number }> = ({ side, z0 = -5, z1 = 3 }) => {
  const { x, rows, step, rise } = COURT.bleach;
  const len = z1 - z0;
  return (
    <group>
      {Array.from({ length: rows }, (_, r) => (
        <group key={r}>
          <Bx s={[step, (r + 1) * rise, len]} p={[side * (x + 0.25 + r * step), ((r + 1) * rise) / 2, (z0 + z1) / 2]} c={r % 2 ? "#b8bcc8" : "#a4a8b6"} />
          <Bx s={[step + 0.02, 0.04, len]} p={[side * (x + 0.25 + r * step), (r + 1) * rise + 0.02, (z0 + z1) / 2]} c="#d8dce6" />
        </group>
      ))}
    </group>
  );
};

/** the whole court place. night: lamps on. banner glow for the "king" shot. kids: the people (pass them in). */
export const Court: React.FC<{ t: number; night?: boolean; bannerGlow?: number; banner?: boolean; children?: React.ReactNode }> = ({ t, night = false, bannerGlow = 0, banner = true, children }) => (
  <group>
    <mesh geometry={geoOf("courtSlab", () => new THREE.BoxGeometry(COURT.w + 1.2, 0.06, COURT.z1 - COURT.z0 + 1.2))} material={plastic("#6a6e78", { rough: 0.9 })} position={[0, 0.0, (COURT.z0 + COURT.z1) / 2]} receiveShadow />
    <mesh geometry={geoOf("courtPaint", () => new THREE.PlaneGeometry(COURT.w, COURT.z1 - COURT.z0))} material={plastic("#ffffff", { map: courtTex(), rough: 0.7 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, (COURT.z0 + COURT.z1) / 2]} receiveShadow />
    <Hoop />
    {banner ? <Banner23 glow={bannerGlow} /> : null}
    <Bleachers side={-1} />
    <Bleachers side={1} />
    <LampPost p={[-4.9, 0, -6.2]} on={night ? 1 : 0} light={night} />
    <LampPost p={[4.9, 0, -6.2]} on={night ? 1 : 0} light={night} />
    <group position={[0, 0, -14]}><Park t={t} lampOn={night ? 1 : 0} /></group>
    {children}
  </group>
);

// ------------------------------------------------------------------ posters
const bobanTex = () =>
  canvasTexture("posterBoban", 256, 768, (g, W, H) => {
    g.fillStyle = "#1f5ac8"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#2a6ae0"; for (let i = 0; i < 12; i++) g.fillRect(0, i * 64, W, 30);
    // a very, very tall blocky player in a blue jersey, arms up (our own drawing)
    const c = W / 2;
    g.fillStyle = "#e8c09a"; g.fillRect(c - 34, 92, 68, 70);              // head
    g.fillStyle = "#3a2416"; g.fillRect(c - 36, 84, 72, 22);              // hair
    g.fillStyle = "#e8c09a"; g.fillRect(c - 96, 60, 30, 190); g.fillRect(c + 66, 60, 30, 190); // arms up
    g.fillStyle = "#f4f4f0"; g.fillRect(c - 66, 166, 132, 250);          // jersey
    g.fillStyle = "#1f5ac8"; g.font = "900 70px Poppins, Arial Black"; g.textAlign = "center"; g.fillText("74", c, 320);
    g.fillStyle = "#1a2a5a"; g.fillRect(c - 66, 416, 132, 70);           // shorts
    g.fillStyle = "#e8c09a"; g.fillRect(c - 56, 486, 48, 210); g.fillRect(c + 8, 486, 48, 210);  // legs (so long)
    g.fillStyle = "#ffffff"; g.fillRect(c - 62, 696, 60, 26); g.fillRect(c + 2, 696, 60, 26);
    g.fillStyle = "#ffd23a"; g.font = "900 46px Poppins, Arial Black"; g.fillText("BOBAN", c, 46); g.font = "900 34px Poppins, Arial Black"; g.fillText("7'4\"", c, 752);
  });
const kingTex = () =>
  canvasTexture("posterKing", 320, 448, (g, W, H) => {
    g.fillStyle = "#d8282a"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#ffc832"; const cx = W / 2, cy = 92;
    g.beginPath(); g.moveTo(cx - 80, cy + 36); g.lineTo(cx - 92, cy - 30); g.lineTo(cx - 42, cy + 6); g.lineTo(cx, cy - 44); g.lineTo(cx + 42, cy + 6); g.lineTo(cx + 92, cy - 30); g.lineTo(cx + 80, cy + 36); g.closePath(); g.fill();
    g.font = "900 190px Poppins, Arial Black"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 14; g.strokeStyle = "#7a1010"; g.strokeText("23", cx, 270); g.fillStyle = "#ffffff"; g.fillText("23", cx, 270);
    g.fillStyle = "#ffc832"; g.font = "900 54px Poppins, Arial Black"; g.fillText("KING", cx, 400);
  });
const Poster: React.FC<{ tex: THREE.Texture; w: number; h: number; p: V3; yaw?: number; tilt?: number }> = ({ tex, w, h, p, yaw = 0, tilt = 0 }) => (
  <mesh geometry={geoOf(`poster${w}|${h}`, () => new THREE.PlaneGeometry(w, h))} material={plastic("#ffffff", { map: tex, rough: 0.6 })} position={p} rotation={[0, yaw, tilt]} />
);
export const BobanPoster: React.FC<{ p: V3 }> = ({ p }) => <Poster tex={bobanTex()} w={0.9} h={2.7} p={p} />;
/** the 23 KING poster, pasted over the Boban one: u (0..1) = how far it is pressed flat onto the wall */
export const KingPoster: React.FC<{ p: V3; u?: number }> = ({ p, u = 1 }) => (
  <group position={[p[0], p[1], p[2] + 0.004 + 0.25 * (1 - u)]} rotation={[-(1 - u) * 0.5, 0, 0.04 * (1 - u)]}>
    <Poster tex={kingTex()} w={1.0} h={1.4} p={[0, 0, 0]} />
    {u > 0.6 ? [[-0.46, 0.66], [0.46, 0.66], [-0.46, -0.66], [0.46, -0.66]].map(([x, y], i) => <Bx key={i} s={[0.1, 0.03, 0.005]} p={[x, y, 0.003]} r={[0, 0, i % 2 ? 0.6 : -0.6]} c="#e8e4c8" cast={false} />) : null}
  </group>
);

// ------------------------------------------------------------------ props
/** Grandpa's old TV: a wooden box with a curved-glass screen and rabbit ears. screen: "off" | glow colour */
export const OldTV: React.FC<{ p: V3; yaw?: number; screen?: string; t: number }> = ({ p, yaw = 0, screen, t }) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7.3);
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Bx s={[0.9, 0.42, 0.5]} p={[0, 0.21, 0]} c="#6a4426" />
      <Bx s={[0.84, 0.66, 0.6]} p={[0, 0.75, 0]} c="#8a5a32" round={0.05} />
      <Bx s={[0.6, 0.48, 0.02]} p={[-0.08, 0.76, 0.3]} c={screen ?? "#1a1e24"} e={screen ? 0.55 * fl : 0} round={0.04} />
      {[0.66, 0.54].map((y) => <Cyl key={y} r={0.035} h={0.04} p={[0.32, y + 0.2, 0.31]} rot={[Math.PI / 2, 0, 0]} c="#c8b48a" />)}
      <Cyl r={0.008} h={0.55} p={[-0.12, 1.3, -0.05]} rot={[0, 0, 0.45]} c="#c8ccd4" />
      <Cyl r={0.008} h={0.55} p={[0.12, 1.3, -0.05]} rot={[0, 0, -0.45]} c="#c8ccd4" />
      <Ball r={0.06} p={[0, 1.1, -0.05]} c="#2a2a30" />
      {screen ? <pointLight position={[0, 0.8, 1.0]} color={screen} intensity={3.5 * fl} distance={5} decay={2} /> : null}
    </group>
  );
};
/** the wifi router: two antennas and a status light (blink: red when the internet is down) */
export const Router: React.FC<{ p: V3; down: boolean; t: number }> = ({ p, down, t }) => (
  <group position={p}>
    <Bx s={[0.34, 0.06, 0.22]} p={[0, 0.03, 0]} c="#f4f4f6" round={0.02} />
    {[-1, 1].map((k) => <Bx key={k} s={[0.025, 0.2, 0.025]} p={[k * 0.13, 0.15, -0.08]} r={[0, 0, k * 0.15]} c="#e8e8ec" />)}
    {[0, 1, 2].map((i) => <Ball key={i} r={0.012} p={[-0.06 + i * 0.06, 0.035, 0.112]} c={down ? (i === 2 && Math.sin(t * 12) > 0 ? "#ff2a2a" : "#3a1a1a") : "#3aff6a"} e={down ? (i === 2 ? 3 : 0) : 2} seg={8} />)}
  </group>
);
/** a height chart on a wall (faces +z): marks every 10 cm, a pencil line at h (m) */
const chartTex = () =>
  canvasTexture("heightChart", 128, 1024, (g, W, H) => {
    g.fillStyle = "#fffaf0"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#ffd23a"; g.fillRect(0, 0, 18, H);
    g.fillStyle = "#2a2a3a";
    for (let i = 0; i <= 20; i++) { const y = H - (i * H) / 20; g.fillRect(18, y - 2, i % 5 ? 30 : 60, 4); if (i % 5 === 0 && i) { g.font = "bold 26px Poppins"; g.fillText(`${i * 10}`, 70, y + 9); } }
  });
export const HeightChart: React.FC<{ p: V3; marks?: number[]; yaw?: number }> = ({ p, marks = [], yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <mesh geometry={geoOf("chartPlane", () => new THREE.PlaneGeometry(0.24, 2.0))} material={plastic("#ffffff", { map: chartTex(), rough: 0.6 })} position={[0, 1.0, 0]} />
    {marks.map((h, i) => <Bx key={i} s={[0.34, 0.018, 0.012]} p={[0.02, h, 0.008]} c={i === marks.length - 1 ? "#e8402a" : "#3a3a4a"} cast={false} />)}
  </group>
);
export const Bucket: React.FC<{ p: V3; tip?: number }> = ({ p, tip = 0 }) => (
  <group position={p} rotation={[0, 0, tip]}>
    <Cyl r={0.2} r2={0.16} h={0.32} p={[0, 0.16, 0]} c="#3a8ad8" />
    <Cyl r={0.205} h={0.03} p={[0, 0.315, 0]} c="#2a6ab0" />
    <Blob p={[0, 0, 0]} sx={0.5} sz={0.5} op={0.4} />
  </group>
);
/** one of Grandpa's giant shoes */
export const BigShoe: React.FC<{ p: V3; yaw?: number; pitch?: number }> = ({ p, yaw = 0, pitch = 0 }) => (
  <group position={p} rotation={[pitch, yaw, 0]}>
    <Bx s={[0.2, 0.12, 0.46]} p={[0, 0.06, 0.09]} c="#5a3a22" round={0.04} />
    <Bx s={[0.21, 0.03, 0.47]} p={[0, 0.015, 0.09]} c="#1a1410" />
    <Bx s={[0.12, 0.02, 0.16]} p={[0, 0.125, 0.02]} c="#e8dcc0" />
  </group>
);
export const PizzaBox: React.FC = () => (
  <group>
    <Bx s={[0.42, 0.05, 0.42]} p={[0, 0, 0]} c="#f2ead8" round={0.01} />
    <Ball r={0.06} p={[0, 0.026, 0]} s={[1, 0.08, 1]} c="#d8402a" />
  </group>
);
