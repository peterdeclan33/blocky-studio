// Props and sets for "The Well Keeps Throwing Me Back": helpers, health bars, stamps, the well, the fishing rod, the lake.
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import type { V3, Pose } from "../blocky/motion";
import { SPEC, U } from "../blocky/motion";
import type { Cam } from "../engine/core/View";
import { facePoint } from "../library/characters";

export const cur: { cam: Cam; dy: number } = { dy: 0, cam: { pos: [0, 0, 1], look: [0, 0, 0], fov: 40 } as Cam };

export const Bx: React.FC<{ s: V3; p: V3; c: string; r?: V3; e?: number; round?: number; op?: number; rough?: number; sh?: boolean }> = ({ s, p, c, r, e = 0, round, op, rough = 0.6, sh = true }) => (
  <mesh geometry={rbox(s[0], s[1], s[2], round ?? Math.min(0.03, Math.min(...s) * 0.3))} material={plastic(c, { rough, emissive: e ? c : undefined, ei: e, transparent: op !== undefined, opacity: op })} position={p} rotation={r} castShadow={sh && op === undefined} receiveShadow />
);
export const Cyl: React.FC<{ r: number; r2?: number; h: number; p: V3; c: string; rot?: V3; seg?: number; e?: number; open?: boolean; op?: number }> = ({ r, r2, h, p, c, rot, seg = 28, e = 0, open = false, op }) => (
  <mesh geometry={geoOf(`cy${r}|${r2 ?? r}|${h}|${seg}|${open}`, () => new THREE.CylinderGeometry(r, r2 ?? r, h, seg, 1, open))} material={plastic(c, { emissive: e ? c : undefined, ei: e, side: open ? THREE.DoubleSide : undefined, transparent: op !== undefined, opacity: op })} position={p} rotation={rot} castShadow={op === undefined} receiveShadow />
);
export const Ball: React.FC<{ r: number; p: V3; c: string; s?: V3; e?: number; op?: number }> = ({ r, p, c, s, e = 0, op }) => (
  <mesh geometry={geoOf("ball", () => new THREE.SphereGeometry(1, 24, 16))} material={plastic(c, { emissive: e ? c : undefined, ei: e, transparent: op !== undefined, opacity: op })} position={p} scale={s ? [s[0] * r, s[1] * r, s[2] * r] : r} castShadow={op === undefined} receiveShadow />
);
export const Tube: React.FC<{ pts: V3[]; r: number; c: string; e?: number }> = ({ pts, r, c, e = 0 }) => (
  <mesh geometry={geoOf(`tube${r}|${pts.flat().map((n) => n.toFixed(2)).join()}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 48, r, 10))} material={plastic(c, { emissive: e ? c : undefined, ei: e })} castShadow receiveShadow />
);

/** a plane that faces the lens */
const Facing: React.FC<{ p: V3; w: number; h: number; map: THREE.Texture; roll?: number }> = ({ p, w, h, map, roll = 0 }) => {
  const d = new THREE.Vector3(...cur.cam.pos).sub(new THREE.Vector3(p[0], p[1] + cur.dy, p[2]));
  const yaw = Math.atan2(d.x, d.z), pitch = -Math.atan2(d.y, Math.hypot(d.x, d.z));
  return (
    <mesh position={p} rotation={[pitch, yaw, roll, "YXZ"]} renderOrder={20}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} transparent toneMapped={false} depthWrite={false} fog={false} />
    </mesh>
  );
};
export type Tier = "gold" | "green" | "red";
const TIER: Record<Tier, [string, string]> = { gold: ["#ffb400", "#ffe66a"], green: ["#1fae3c", "#6af07a"], red: ["#e01818", "#ff6a5a"] };
const hpTex = (label: string, fill: number, tier: Tier, asp: number) =>
  canvasTexture(`hp|${label}|${fill}|${tier}|${asp}`, Math.round(200 * asp), 200, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    g.fillStyle = "#ffffff"; rr(4, 4, W - 8, H - 8, 56); g.fill();
    g.fillStyle = "#15131c"; rr(16, 16, W - 32, H - 32, 46); g.fill();
    const iw = W - 56, w = Math.max(30, iw * fill);
    const gr = g.createLinearGradient(0, 28, 0, H - 28); gr.addColorStop(0, TIER[tier][1]); gr.addColorStop(0.5, TIER[tier][0]); gr.addColorStop(1, TIER[tier][0]);
    g.fillStyle = gr; rr(28, 28, w, H - 56, Math.min(36, w / 2)); g.fill();
    g.font = "800 118px Poppins, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 22; g.lineJoin = "round"; g.strokeStyle = "#15131c"; g.strokeText(label, W / 2, H / 2 + 8);
    g.fillStyle = "#ffffff"; g.fillText(label, W / 2, H / 2 + 8);
  });
/** a health bar floating at p, always facing the lens */
export const HP: React.FC<{ p: V3; n: string; fill: number; tier: Tier; w?: number; asp?: number }> = ({ p, n, fill, tier, w = 0.85, asp = 4 }) => <Facing p={p} w={w} h={w / asp} map={hpTex(n, fill, tier, asp)} />;

const textTex = (key: string, lines: string[], fg: string, bg: string | null, border: string | null, W: number, H: number, px: number) =>
  canvasTexture(`tx|${key}|${lines.join("/")}|${fg}|${bg}|${W}|${H}|${px}`, W, H, (g) => {
    g.clearRect(0, 0, W, H);
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }
    if (border) { g.strokeStyle = border; g.lineWidth = px * 0.14; g.beginPath(); g.roundRect(px * 0.12, px * 0.12, W - px * 0.24, H - px * 0.24, px * 0.25); g.stroke(); }
    g.fillStyle = fg; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 ${px}px Poppins, Arial, sans-serif`;
    lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * px * 1.05 + px * 0.06, W - px * 0.6));
  });
export const Text: React.FC<{ p: V3; r?: V3; w: number; h: number; lines: string[]; fg?: string; bg?: string | null; border?: string | null; px?: number; order?: number }> = ({ p, r, w, h, lines, fg = "#2a1a10", bg = null, border = null, px = 120, order = 0 }) => (
  <mesh renderOrder={order} position={p} rotation={r} material={plastic("#ffffff", { decal: true, rough: 0.8, map: textTex("t", lines, fg, bg, border, Math.round((600 * w) / h), 600, px) })}>
    <planeGeometry args={[w, h]} />
  </mesh>
);
/** a rubber stamp on the forehead of a standing character */
export const Stamp: React.FC<{ pose: Pose; s?: number; lines?: string[]; k?: number; dy?: number; off?: number }> = ({ pose, s = 1, lines = ["TOO SMALL", "LOVE, GARY"], k = 1, dy = 0.3, off = 0.02 }) => {
  const f = facePoint(pose, s), yaw = pose.yaw + pose.headYaw;
  const d = (SPEC.head.d / 2) * U * s + off * s;
  return <Text p={[f[0] + Math.sin(yaw) * d, f[1] + dy * U * s, f[2] + Math.cos(yaw) * d]} r={[0, yaw, 0.1]} w={0.235 * s * k} h={0.105 * s * k} lines={lines} fg="#d01020" bg="#ffe9d8" border="#d01020" px={215} />;
};

export const WELL: V3 = [0, 0, 3];
export const Well: React.FC<{ wet?: boolean }> = () => {
  const st: React.ReactNode[] = [];
  const C = ["#a7a29a", "#8f8b86", "#b8b2a8", "#9a948c"];
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 14; i++) {
      const a = ((i + (row % 2) * 0.5) / 14) * Math.PI * 2;
      st.push(<Bx key={`${row}${i}`} s={[0.52, 0.28, 0.32]} p={[Math.sin(a) * 1.15, 0.15 + row * 0.29, Math.cos(a) * 1.15]} r={[0, a, 0]} c={C[(i * 3 + row) % 4]} round={0.06} rough={0.9} />);
    }
  return (
    <group position={WELL}>
      <Cyl r={5.2} h={0.05} p={[0, 0.025, 0]} c="#b9b2a4" seg={48} />
      <Cyl r={2.0} h={0.08} p={[0, 0.04, 0]} c="#938c80" seg={40} />
      {st}
      <Cyl r={1.02} h={0.02} p={[0, 0.62, 0]} c="#04060a" />
      <Bx s={[0.1, 1.5, 0.1]} p={[-1.95, 0.75, 0.5]} c="#7a4a2a" />
      <Bx s={[1.1, 0.62, 0.08]} p={[-1.95, 1.5, 0.5]} c="#a86a3a" />
      <Text p={[-1.95, 1.5, 0.547]} w={1.0} h={0.54} lines={["EVERY", "FRIDAY"]} fg="#fff4d8" px={210} />
    </group>
  );
};
/** the hook: shank up from the bend; p = where the line meets the shank */
export const Hook: React.FC<{ p: V3; k?: number; yaw?: number }> = ({ p, k = 1, yaw = 0 }) => (
  <group position={p} scale={k} rotation={[0, yaw, 0]}>
    <mesh geometry={geoOf("eye", () => new THREE.TorusGeometry(0.09, 0.035, 10, 24))} material={plastic("#cfd6e0", { rough: 0.2 })} castShadow />
    <Cyl r={0.05} h={0.8} p={[0, -0.48, 0]} c="#cfd6e0" />
    <mesh geometry={geoOf("bend", () => new THREE.TorusGeometry(0.28, 0.05, 12, 32, Math.PI))} material={plastic("#cfd6e0", { rough: 0.2 })} position={[0.28, -0.88, 0]} rotation={[0, 0, Math.PI]} castShadow />
    <mesh geometry={geoOf("barb", () => new THREE.ConeGeometry(0.1, 0.32, 12))} material={plastic("#cfd6e0", { rough: 0.2 })} position={[0.56, -0.74, 0]} castShadow />
  </group>
);
/** the rod tip poking out of the well, bent over, with the line down to `to` */
export const RodTip: React.FC<{ to: V3; h?: number }> = ({ to, h = 5.2 }) => (
  <>
    <Tube r={0.09} c="#c8452a" pts={[[WELL[0] - 0.4, 0.2, WELL[2] - 0.3], [WELL[0] - 0.5, h * 0.6, WELL[2] - 0.3], [to[0] - 0.5, h, to[2]], [to[0], h - 0.15, to[2]]]} />
    <Tube r={0.018} c="#ffffff" pts={[[to[0], h - 0.15, to[2]], [to[0], (h + to[1]) / 2, to[2]], to]} />
  </>
);
export const Throne: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Bx s={[1.15, 0.36, 0.85]} p={[0, 0.42, 0]} c="#ffb81a" round={0.06} rough={0.3} />
    <Bx s={[0.95, 0.1, 0.75]} p={[0, 0.62, 0.03]} c="#c81a3a" round={0.05} />
    <Bx s={[1.15, 1.75, 0.18]} p={[0, 1.4, -0.42]} c="#ffb81a" round={0.06} rough={0.3} />
    <Bx s={[0.85, 1.35, 0.1]} p={[0, 1.35, -0.34]} c="#c81a3a" round={0.05} />
    {[-1, 1].map((s) => (<React.Fragment key={s}>
      <Bx s={[0.14, 0.42, 0.8]} p={[s * 0.6, 0.82, 0]} c="#ffb81a" round={0.05} rough={0.3} />
      <Ball r={0.13} p={[s * 0.52, 2.38, -0.42]} c="#ff3a5a" />
      {[-1, 1].map((z) => <Cyl key={z} r={0.2} h={0.1} p={[s * 0.55, 0.2, z * 0.34]} rot={[0, 0, Math.PI / 2]} c="#1a1a22" />)}
    </React.Fragment>))}
    <Ball r={0.18} p={[0, 2.42, -0.42]} c="#ffd84a" />
  </group>
);
export const MassageChair: React.FC<{ p: V3; yaw?: number; r?: V3 }> = ({ p, yaw = 0, r }) => (
  <group position={p} rotation={r ?? [0, yaw, 0]}>
    <Bx s={[1.1, 0.4, 0.95]} p={[0, 0.4, 0]} c="#6a3a22" round={0.15} />
    <Bx s={[1.0, 1.35, 0.32]} p={[0, 1.15, -0.45]} r={[-0.18, 0, 0]} c="#7a4428" round={0.14} />
    {[-1, 1].map((s) => <Bx key={s} s={[0.24, 0.6, 1.0]} p={[s * 0.62, 0.6, 0]} c="#54301c" round={0.1} />)}
    <Bx s={[0.8, 0.26, 0.6]} p={[0, 0.34, 0.72]} c="#7a4428" round={0.12} />
    <Bx s={[0.12, 0.06, 0.2]} p={[0.62, 0.93, 0.25]} c="#30e0ff" e={1.2} />
  </group>
);
export const HotTub: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl r={1.35} r2={1.2} h={0.9} p={[0, 0.45, 0]} c="#b06a34" seg={24} />
    <Cyl r={1.4} h={0.12} p={[0, 0.9, 0]} c="#e8e4dc" seg={32} />
    <Cyl r={1.24} h={0.1} p={[0, 0.94, 0]} c="#4ad0f0" e={0.25} seg={32} />
    {Array.from({ length: 16 }, (_, i) => <Ball key={i} r={0.1 + (i % 3) * 0.04} p={[Math.sin(i * 2.4) * (0.3 + (i % 5) * 0.2), 1.0, Math.cos(i * 2.4) * (0.3 + (i % 5) * 0.2)]} c="#ffffff" />)}
  </group>
);
export const Donut: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (
  <group position={p} scale={k}>
    <mesh geometry={geoOf("don", () => new THREE.TorusGeometry(0.26, 0.13, 16, 32))} material={plastic("#d89a50")} castShadow />
    <mesh geometry={geoOf("icing", () => new THREE.TorusGeometry(0.26, 0.125, 16, 32))} material={plastic("#ff6ab4", { rough: 0.3 })} position={[0, 0, 0.03]} castShadow />
    {Array.from({ length: 14 }, (_, i) => <Bx key={i} s={[0.05, 0.018, 0.02]} p={[Math.cos(i * 0.45) * 0.26, Math.sin(i * 0.45) * 0.26, 0.158]} r={[0, 0, i * 1.7]} c={["#ffffff", "#ffe04a", "#4ad0ff"][i % 3]} />)}
  </group>
);
export const Sandwich: React.FC<{ p: V3; k?: number; r?: V3 }> = ({ p, k = 1, r }) => (
  <group position={p} scale={k} rotation={r}>
    <Bx s={[0.42, 0.08, 0.34]} p={[0, 0, 0]} c="#e0a860" round={0.035} />
    <Bx s={[0.47, 0.035, 0.38]} p={[0, 0.055, 0]} c="#58c03a" round={0.015} />
    <Bx s={[0.43, 0.04, 0.35]} p={[0, 0.09, 0]} c="#e84a3a" round={0.015} />
    <Bx s={[0.45, 0.03, 0.37]} p={[0, 0.123, 0]} r={[0, 0.12, 0]} c="#ffc82a" round={0.012} />
    <Bx s={[0.43, 0.04, 0.34]} p={[0, 0.155, 0]} c="#f09aa0" round={0.015} />
    <Bx s={[0.42, 0.11, 0.34]} p={[0, 0.23, 0]} c="#e8b068" round={0.05} />
  </group>
);
export const Puff: React.FC<{ p: V3; s?: number; c?: string; n?: number; op?: number; seed?: number }> = ({ p, s = 1, c = "#ffffff", n = 8, op = 0.85, seed = 1 }) => (
  <>{Array.from({ length: n }, (_, i) => { const a = i * 2.4 + seed, d = 0.25 + ((i * 7) % 5) * 0.13; return <Ball key={i} r={(0.2 + ((i * 3) % 4) * 0.06) * s} p={[p[0] + Math.sin(a) * d * s, p[1] + (((i * 5) % 7) / 7) * 0.7 * s, p[2] + Math.cos(a) * d * s * 0.6]} c={c} op={op} />; })}</>
);
export const Drops: React.FC<{ p: V3; n?: number; r?: number; h?: number; c?: string; k?: number }> = ({ p, n = 14, r = 0.45, h = 1.3, c = "#6ad0ff", k = 0.035 }) => (
  <>{Array.from({ length: n }, (_, i) => { const a = i * 2.4; return <Ball key={i} r={k * (0.7 + (i % 3) * 0.35)} s={[1, 1.5, 1]} p={[p[0] + Math.sin(a) * r * (0.7 + (i % 4) * 0.15), p[1] + (((i * 7) % n) / n) * h, p[2] + Math.cos(a) * r * (0.7 + (i % 4) * 0.15)]} c={c} e={0.2} />; })}</>
);
/** a room open toward the lens */
export const Room: React.FC<{ wall: string; floor: string; trim?: string; w?: number; d?: number; h?: number; win?: string; children?: React.ReactNode }> = ({ wall, floor, trim = "#ffffff", w = 6, d = 5, h = 3.6, win, children }) => (
  <>
    <Bx s={[w, 0.1, d + 4]} p={[0, -0.05, 2]} c={floor} rough={0.8} />
    {Array.from({ length: 9 }, (_, i) => <Bx key={i} s={[0.02, 0.012, d + 4]} p={[-w / 2 + (i + 0.5) * (w / 9), 0.003, 2]} c="#5a3a22" />)}
    <Bx s={[w, h, 0.1]} p={[0, h / 2, -d / 2]} c={wall} rough={0.9} />
    {[-1, 1].map((s) => <Bx key={s} s={[0.1, h, d + 4]} p={[(s * w) / 2, h / 2, 2]} c={wall} rough={0.9} sh={false} />)}
    <Bx s={[w, 0.18, 0.06]} p={[0, 0.09, -d / 2 + 0.08]} c={trim} />
    {win ? (<group position={[w * 0.27, 2.1, -d / 2 + 0.06]}>
      <Bx s={[1.3, 1.2, 0.06]} p={[0, 0, 0]} c={trim} /><Bx s={[1.12, 1.02, 0.06]} p={[0, 0, 0.02]} c={win} e={0.5} /><Bx s={[0.06, 1.02, 0.08]} p={[0, 0, 0.03]} c={trim} /><Bx s={[1.12, 0.06, 0.08]} p={[0, 0, 0.03]} c={trim} />
    </group>) : null}
    {children}
  </>
);
/** the underground lake: water, cave walls, mushrooms, a shaft of light from the well */
export const Lake: React.FC<{ boat?: boolean; bucket?: boolean; children?: React.ReactNode }> = ({ boat = true, children }) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={plastic("#127a86", { rough: 0.12, emissive: "#0a5a68", ei: 0.35 })} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[1.25, 0.8, 1]} material={plastic("#7af0e8", { transparent: true, opacity: 0.4 - i * 0.05 })}><ringGeometry args={[7.5 + i * 2.6, 7.7 + i * 2.6, 64]} /></mesh>)}
    {Array.from({ length: 22 }, (_, i) => { const a = -1.75 + (i / 21) * 3.5, R = 34 + (i % 3) * 3; return (
      <mesh key={i} geometry={geoOf("crock", () => new THREE.DodecahedronGeometry(1, 0))} material={plastic(["#1c4a52", "#245a60", "#173e48"][i % 3], { rough: 0.95, flat: true })} position={[Math.sin(a) * R, 4 + (i % 4) * 3, -Math.cos(a) * R + 6]} scale={[6, 10 + (i % 4) * 4, 5]} rotation={[0, i, 0.1 * (i % 3)]} receiveShadow />); })}
    {Array.from({ length: 16 }, (_, i) => <mesh key={`s${i}`} geometry={geoOf("stal", () => new THREE.ConeGeometry(1, 6, 7))} material={plastic("#1a444c", { rough: 0.95, flat: true })} position={[-20 + ((i * 11) % 40), 25 - (i % 3), -10 - ((i * 7) % 15)]} rotation={[Math.PI, i, 0]} scale={0.8 + (i % 4) * 0.35} />)}
    {[[-13, -9], [12, -12], [-17, -3], [16, -5], [9, -17], [-7, -18]].map(([x, z], i) => (
      <group key={`m${i}`} position={[x, 0, z]} scale={1 + (i % 3) * 0.4}><Ball r={2.2} s={[1, 0.35, 1]} p={[0, 0, 0]} c="#1c4a52" /><Cyl r={0.22} r2={0.32} h={1.8} p={[0, 1.4, 0]} c="#d8ffe8" e={0.3} /><Ball r={1} s={[1, 0.55, 1]} p={[0, 2.3, 0]} c={i % 2 ? "#ff5ad0" : "#3affc0"} e={0.9} /></group>))}
    {boat ? <Boat /> : null}
    {children}
  </>
);
export const Boat: React.FC = () => (
  <group>
    <mesh geometry={geoOf("hull", () => { const g = new THREE.CylinderGeometry(1, 0.72, 1, 40, 1, false); return g; })} material={plastic("#a8542a", { rough: 0.7 })} position={[0, 0.6, 0]} scale={[7.2, 2.4, 3.6]} castShadow receiveShadow />
    <mesh geometry={geoOf("rim", () => new THREE.TorusGeometry(1, 0.05, 12, 60))} material={plastic("#f0e4c8")} position={[0, 1.8, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[7.2, 3.6, 5]} castShadow />
    <mesh geometry={geoOf("deck", () => new THREE.CylinderGeometry(1, 1, 0.04, 40))} material={plastic("#7a3a1c", { rough: 0.9 })} position={[0, 1.82, 0]} scale={[6.9, 1, 3.35]} receiveShadow />
    <Text p={[0, 0.95, 3.72]} r={[0.3, 0, 0]} w={4.2} h={1.0} lines={["S.S. GARY"]} fg="#fff4d8" px={420} />
  </group>
);
export const Bucket: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (
  <group position={p} scale={k}>
    <Cyl r={1.9} r2={1.5} h={2.2} p={[0, 1.1, 0]} c="#9fb0c0" open seg={36} />
    <Cyl r={1.5} h={0.06} p={[0, 0.05, 0]} c="#7a8a9a" seg={36} />
    <mesh geometry={geoOf("brim", () => new THREE.TorusGeometry(1.9, 0.09, 12, 48))} material={plastic("#d0dce8", { rough: 0.25 })} position={[0, 2.2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow />
  </group>
);
export const Umb: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={[p[0] + 0.25, p[1], p[2] + 0.1]}><Cyl r={0.02} h={1.2} p={[0, 1.4, 0]} c="#5a3a22" />
    <mesh geometry={geoOf("umb", () => new THREE.SphereGeometry(0.85, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2.4))} material={plastic("#ffd23a", { flat: true, side: THREE.DoubleSide })} position={[0, 1.42, 0]} castShadow /></group>
);
/** a four-point sparkle */
export const Spark: React.FC<{ p: V3; k?: number }> = ({ p, k = 0.05 }) => (
  <group position={p} scale={k * 2.6}>{[[0.22, 1, 0.12], [1, 0.22, 0.12]].map((q, i) => <mesh key={i} scale={q as V3} geometry={geoOf("octa", () => new THREE.OctahedronGeometry(1, 0))} material={plastic("#fff4a0", { emissive: "#fff4a0", ei: 1.6 })} />)}</group>
);
