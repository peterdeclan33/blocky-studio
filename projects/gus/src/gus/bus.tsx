// The sets of "Never Sit in Seat 13" (our own designs).
//   BusInside  the school bus from inside: forward is +z, the driver sits on the LEFT (+x), the folding door is on the
//              RIGHT (-x) at the front. Ten rows of green bench seats each side; seat numbers on the wall plates and on
//              the aisle end of every seatback (odd numbers left, even right). Seat 13 = left row 6 (z -2.88).
//              The world outside the windows slides past by busDist(t).
//   BusOutside the yellow school bus on the street (drives along +x in the near lane, door on its +z side)
//   DayStreet  the library street in daylight (lamps and porch lights off), + Leo's house, + the bus stop
//   Cafeteria  long tables, benches, a lunch line, windows
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { textTex } from "../library/props";
import { NightStreet } from "../library/places";
import { Tree } from "../blocky/World";

const Bx: React.FC<{ s: V3; p: V3; c: string; r?: V3; rough?: number; e?: number; ec?: string; round?: number; cast?: boolean }> = ({ s, p, c, r, rough = 0.6, e = 0, ec, round, cast = true }) => (
  <mesh geometry={rbox(s[0], s[1], s[2], round ?? Math.min(0.03, Math.min(...s) * 0.2))} material={plastic(c, { rough, emissive: e ? ec ?? c : undefined, ei: e })} position={p} rotation={r} castShadow={cast} receiveShadow />
);
const Cyl: React.FC<{ r: number; h: number; p: V3; c: string; rot?: V3; seg?: number; e?: number }> = ({ r, h, p, c, rot, seg = 14, e = 0 }) => (
  <mesh geometry={geoOf(`bcyl${r}|${h}|${seg}`, () => new THREE.CylinderGeometry(r, r, h, seg))} material={plastic(c, { rough: 0.45, emissive: e ? c : undefined, ei: e })} position={p} rotation={rot} castShadow receiveShadow />
);
const Label: React.FC<{ p: V3; w: number; h: number; text: string; bg: string; fg: string; yaw?: number; e?: number; k: string }> = ({ p, w, h, text, bg, fg, yaw = 0, e = 0, k }) => (
  <mesh geometry={geoOf(`lbl${w}|${h}`, () => new THREE.PlaneGeometry(w, h))} material={plastic("#ffffff", { rough: 0.5, map: textTex(k, [text], { w: 256, h: Math.round((256 * h) / w), bg, fg, px: Math.round((256 * h) / w * 0.7) }), emissive: e ? "#ffffff" : undefined, ei: e })} position={p} rotation={[0, yaw, 0]} />
);

// ================================================================== INSIDE THE BUS
export const BUS = {
  halfW: 2.22,
  h: 2.15,
  front: 5.3, // windshield z
  back: -6.3,
  rows: 10,
  rowZ: (r: number) => 3.0 - r * 0.98, // seat cushion centre z of row r (0 = front)
  seatX: 1.27, // |x| of a bench centre (left +x, right -x)
  benchW: 1.82, // bench width (aisle edge at seatX - benchW/2)
  seatTop: 0.47, // cushion top
  num: (r: number, left: boolean) => 2 * r + (left ? 1 : 2),
  driver: [1.25, 0, 4.25] as V3, // driver seat (hip spot)
  wheel: [1.25, 1.02, 4.85] as V3,
  mirror: [0, 1.95, 5.12] as V3,
  door: -2.22, // door wall x (right side), z 4.05..4.95
  seat13: [1.27, 0, 3.0 - 6 * 0.98] as V3,
};
/** where the bus is, metres driven along its route (the outside world slides by this) */
const STOPS: [number, number][] = []; // [t0, t1] intervals the bus stands still (filled by story.ts via setBusStops)
export const setBusStops = (s: [number, number][]) => {
  STOPS.length = 0;
  STOPS.push(...s);
};
const V = 7.5; // m/s cruising
const speed = (t: number) => {
  let v = 1;
  for (const [a, b] of STOPS) {
    // brake over 0.6 s into a, pull away over 1 s after b
    if (t > a - 0.6 && t < b + 1.0) v = Math.min(v, t < a ? (a - t) / 0.6 : t < b ? 0 : (t - b) / 1.0);
  }
  return V * Math.max(0, Math.min(1, v));
};
const distCache = new Map<number, number>();
export const busDist = (t: number) => {
  const k = Math.round(t * 120);
  const hit = distCache.get(k);
  if (hit !== undefined) return hit;
  let d = 0;
  const dt = 1 / 120;
  for (let i = 0; i < k; i++) d += speed(i * dt) * dt;
  distCache.set(k, d);
  return d;
};
/** sway of the cabin while driving (small roll, a bump now and then) */
export const busSway = (t: number) => {
  const v = speed(t) / V;
  return { roll: v * (0.006 * Math.sin(t * 1.7) + 0.003 * Math.sin(t * 4.3)), bob: v * 0.006 * Math.max(0, Math.sin(t * 2.9)) ** 8 };
};

const seatGreen = "#2f8a5a", seatDark = "#246a46";
const numTex = (n: number, hot: boolean) => textTex(`seatnum${n}${hot ? "h" : ""}`, [String(n)], { w: 128, h: 128, bg: hot ? "#ffd23a" : "#f4f0e4", fg: hot ? "#7a2a00" : "#2a3a4a", px: 84, border: hot ? "#ff8a1f" : "#8a9aa8" });
const Bench: React.FC<{ r: number; left: boolean; hot?: boolean; glow?: number }> = ({ r, left, hot = false, glow = 0 }) => {
  const z = BUS.rowZ(r), sx = left ? 1 : -1, x = sx * BUS.seatX;
  const n = BUS.num(r, left);
  const W = BUS.benchW;
  const aisleX = x - sx * (W / 2);
  return (
    <group>
      <Bx s={[W, 0.14, 0.46]} p={[x, BUS.seatTop - 0.07, z]} c={seatGreen} rough={0.55} round={0.05} />
      <Bx s={[W, 0.66, 0.11]} p={[x, BUS.seatTop + 0.28, z - 0.27]} c={seatGreen} rough={0.55} round={0.05} />
      <Bx s={[W + 0.02, 0.08, 0.14]} p={[x, BUS.seatTop + 0.62, z - 0.27]} c={seatDark} rough={0.5} round={0.04} />
      <Bx s={[0.06, 0.4, 0.06]} p={[aisleX + sx * 0.06, 0.2, z]} c="#8a8a94" rough={0.3} />
      {/* the seat number, on the aisle end of the seatback (both faces) */}
      {[0, Math.PI].map((yy) => (
        <mesh key={yy} geometry={geoOf("seatNum", () => new THREE.PlaneGeometry(0.17, 0.17))} material={plastic("#ffffff", { rough: 0.4, map: numTex(n, hot), emissive: hot ? "#ffc040" : undefined, ei: hot ? 0.6 + glow : 0 })} position={[aisleX - sx * 0.005 + (yy ? sx * 0.01 : 0), BUS.seatTop + 0.42, z - 0.27 + (yy ? -0.062 : 0.062)]} rotation={[0, yy, 0]} />
      ))}
      {/* the wall plate above the window */}
      <mesh geometry={geoOf("wallNum", () => new THREE.PlaneGeometry(0.22, 0.22))} material={plastic("#ffffff", { rough: 0.4, map: numTex(n, hot), emissive: hot ? "#ffc040" : undefined, ei: hot ? 0.7 + glow : 0 })} position={[sx * (BUS.halfW - 0.035), 1.9, z]} rotation={[0, -sx * Math.PI / 2, 0]} />
      {/* a few kid marks on the ordinary seats: stickers and crumbs (seat 13 is spotless) */}
      {hot ? null : <Bx s={[0.09, 0.09, 0.01]} p={[x + 0.18 * ((n * 7) % 3 - 1), BUS.seatTop + 0.3, z - 0.21]} c={["#ff6ab4", "#2f7de8", "#ffc61a", "#ff7a1a"][n % 4]} cast={false} />}
    </group>
  );
};
const skyTex = (key: string, top: string, bot: string) =>
  canvasTexture(`sky|${key}`, 16, 256, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, top);
    gr.addColorStop(1, bot);
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  });
export type BusLook = { sky: [string, string]; ground: string; tree: string; house: string[]; snow?: boolean };
export const BUS_LOOKS: Record<string, BusLook> = {
  night: { sky: ["#0a1238", "#34467e"], ground: "#1c2f38", tree: "#1f4438", house: ["#4a5a8a", "#6a5a8a", "#4a6a7a", "#7a6a5a"] },
  morning: { sky: ["#7ab8f0", "#dff0ff"], ground: "#5aa04a", tree: "#3a8a3a", house: ["#e8c8a0", "#a8c8e8", "#e8a0a0", "#c8e0a8"] },
  hush: { sky: ["#8aa8c8", "#d8e4f0"], ground: "#6a8a60", tree: "#4a6a4a", house: ["#c8b8a8", "#a8b8c8", "#c8a8a8", "#b8c8a8"] },
  dawn: { sky: ["#6a7ab8", "#ffc090"], ground: "#3a5a3a", tree: "#2a4a30", house: ["#a08aa0", "#8a8ab0", "#b08a8a", "#9aa08a"] },
  warm: { sky: ["#8ac0f0", "#fff0d0"], ground: "#6ab04a", tree: "#4a9a3a", house: ["#f0d0a0", "#b0d0f0", "#f0b0a0", "#d0e8b0"] },
  memory: { sky: ["#d8c0a0", "#fff0d8"], ground: "#a8a070", tree: "#7a8a50", house: ["#e8d0b0", "#d8c8b0", "#e8c0b0", "#d8d8b0"] },
  golden: { sky: ["#ff9a5a", "#ffe0a0"], ground: "#7a9a3a", tree: "#4a7a2a", house: ["#f0c080", "#e0a8a0", "#f0b070", "#d8c890"] },
  snow: { sky: ["#a8b8d0", "#eef4ff"], ground: "#f4f8ff", tree: "#4a6a5a", house: ["#e0d0c0", "#c0d0e0", "#e0c0c0", "#d0e0c0"], snow: true },
};
/** the world outside the windows, sliding past toward -z by the distance driven */
const Outside: React.FC<{ d: number; look: BusLook }> = ({ d, look }) => {
  const span = 72;
  const wrap = (z0: number) => ((((z0 - d) % span) + span) % span) - span / 2;
  const sky = React.useMemo(() => new THREE.MeshBasicMaterial({ map: skyTex(look.sky.join(), look.sky[0], look.sky[1]), fog: false, side: THREE.DoubleSide }), [look]);
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={geoOf("busSkyWall", () => new THREE.PlaneGeometry(160, 40))} material={sky} position={[s * 30, 8, 0]} rotation={[0, -s * Math.PI / 2, 0]} />
      ))}
      <mesh geometry={geoOf("busSkyFront", () => new THREE.PlaneGeometry(160, 40))} material={sky} position={[0, 8, 60]} rotation={[0, Math.PI, 0]} />
      <mesh geometry={geoOf("busSkyBack", () => new THREE.PlaneGeometry(160, 40))} material={sky} position={[0, 8, -60]} />
      <mesh geometry={geoOf("busGround", () => new THREE.PlaneGeometry(80, 140))} material={plastic(look.ground, { rough: 1 })} position={[0, -0.9, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      <mesh geometry={geoOf("busRoad", () => new THREE.PlaneGeometry(7, 140))} material={plastic("#4a4e58", { rough: 0.9 })} position={[0, -0.89, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      {Array.from({ length: 12 }, (_, i) => {
        const z = wrap(i * 6);
        const side = i % 2 ? 1 : -1;
        const far = 5.5 + ((i * 3.7) % 4);
        return i % 3 === 2 ? (
          <Bx key={i} s={[3.2, 2.6, 4.0]} p={[side * (far + 2.5), 0.4, z]} c={look.house[i % 4]} rough={0.8} cast={false} />
        ) : (
          <group key={i} position={[side * far, -0.9, z]}>
            <Cyl r={0.12} h={1.6} p={[0, 0.8, 0]} c="#6a4a30" seg={8} />
            <mesh geometry={geoOf("outTree", () => new THREE.IcosahedronGeometry(1.1, 0))} material={plastic(look.snow ? "#e8f0f8" : look.tree, { rough: 0.9, flat: true })} position={[0, 2.2, 0]} />
          </group>
        );
      })}
    </group>
  );
};
export const BusInside: React.FC<{ t: number; look?: string; door?: number; glow13?: number; hazard?: boolean; beanie13?: boolean; beanieMirror?: boolean; roof?: boolean; hide?: Set<number>; children?: React.ReactNode }> = ({ t, look = "morning", door = 0, glow13 = 0, hazard = false, beanie13 = false, beanieMirror = false, roof = true, hide, children }) => {
  const L = BUS_LOOKS[look] ?? BUS_LOOKS.morning;
  const d = busDist(t);
  const sw = busSway(t);
  const H = BUS.h, hw = BUS.halfW, zf = BUS.front, zb = BUS.back, len = zf - zb, zc = (zf + zb) / 2;
  const wall = "#e8e2d4", trim = "#c8c0ac";
  const glass = React.useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#d8ecff", transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0, depthWrite: false }), []);
  const winZ = Array.from({ length: 11 }, (_, i) => 3.45 - i * 0.98);
  const blink = hazard && Math.floor(t * 2.4) % 2 === 0;
  return (
    <group>
      <Outside d={d} look={L} />
      <group rotation={[0, 0, sw.roll]} position={[0, sw.bob, 0]}>
        {/* floor: ribbed rubber aisle, a step-well by the door */}
        <Bx s={[2 * hw, 0.1, len]} p={[0, -0.05, zc]} c="#4a4e56" rough={0.9} cast={false} />
        {Array.from({ length: 24 }, (_, i) => <Bx key={i} s={[0.5, 0.012, 0.02]} p={[0, 0.006, zb + 0.3 + i * 0.42]} c="#3a3e46" cast={false} />)}
        {/* walls: below the windows, between the windows (pillars), above; the window band is y 0.95..1.72 */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <Bx s={[0.08, 0.95, len]} p={[s * hw, 0.475, zc]} c={wall} rough={0.7} cast={false} />
            <Bx s={[0.08, H - 1.72, len]} p={[s * hw, (H + 1.72) / 2, zc]} c={wall} rough={0.7} cast={false} />
            <Bx s={[0.1, 0.06, len]} p={[s * (hw - 0.02), 0.95, zc]} c={trim} cast={false} />
            {winZ.map((z) => <Bx key={z} s={[0.1, 0.8, 0.14]} p={[s * hw, 1.335, z]} c={trim} rough={0.5} cast={false} />)}
            <mesh geometry={geoOf("busGlass", () => new THREE.PlaneGeometry(len, 0.77))} material={glass} position={[s * (hw + 0.02), 1.335, zc]} rotation={[0, s * Math.PI / 2, 0]} />
            {/* the sun through the windows: soft squares on the floor and seats (left windows get the sun) */}
          </group>
        ))}
        {/* ceiling + two light strips */}
        {roof ? <Bx s={[2 * hw, 0.08, len]} p={[0, H, zc]} c="#f4f0e8" rough={0.8} cast={false} /> : null}
        {roof ? [-0.9, 0.9].map((x) => <Bx key={x} s={[0.12, 0.03, len - 1.2]} p={[x, H - 0.05, zc]} c="#ffffff" e={0.9} cast={false} />) : null}
        {/* back wall with an emergency door window */}
        <Bx s={[2 * hw, H, 0.08]} p={[0, H / 2, zb]} c={wall} cast={false} />
        <Bx s={[0.9, 0.7, 0.02]} p={[0, 1.4, zb + 0.05]} c="#bfe0f8" e={0.5} cast={false} />
        <Label p={[0, 1.88, zb + 0.06]} w={0.9} h={0.14} text="EMERGENCY EXIT" bg="#c8282a" fg="#ffffff" k="emerg" />
        {/* the seats */}
        {Array.from({ length: BUS.rows }, (_, r) => [true, false].filter((left) => !hide?.has(BUS.num(r, left))).map((left) => <Bench key={`${r}${left}`} r={r} left={left} hot={false} glow={glow13} />))}
        {/* front: windshield, dashboard, driver's seat, wheel, the big mirror, the folding door */}
        <mesh geometry={geoOf("windshield", () => new THREE.PlaneGeometry(2 * hw, 1.15))} material={glass} position={[0, 1.45, zf]} rotation={[0, Math.PI, 0]} />
        <Bx s={[2 * hw, 0.9, 0.5]} p={[0, 0.45, zf - 0.25]} c="#2a2e36" rough={0.6} />
        <Bx s={[2 * hw, 0.3, 0.08]} p={[0, H - 0.15, zf]} c={wall} cast={false} />
        <Bx s={[0.5, 0.08, 0.5]} p={[BUS.driver[0], 0.52, BUS.driver[2]]} c="#2a2a32" rough={0.6} />
        <Bx s={[0.5, 0.7, 0.1]} p={[BUS.driver[0], 0.88, BUS.driver[2] - 0.27]} c="#2a2a32" rough={0.6} />
        <Cyl r={0.05} h={0.55} p={[BUS.driver[0], 0.25, BUS.driver[2]]} c="#6a6a74" seg={8} />
        <group position={BUS.wheel} rotation={[-1.0, 0, 0]}>
          <mesh geometry={geoOf("wheelRing", () => new THREE.TorusGeometry(0.22, 0.025, 8, 28))} material={plastic("#1a1a22", { rough: 0.4 })} castShadow />
          <Bx s={[0.4, 0.04, 0.03]} p={[0, 0, 0]} c="#1a1a22" />
        </group>
        <Cyl r={0.04} h={0.5} p={[BUS.wheel[0], 0.8, BUS.wheel[2] + 0.12]} rot={[-0.55, 0, 0]} c="#2a2a32" seg={8} />
        {/* the mirror: a wide convex mirror over the windshield (its "reflection" shots are framed by MirrorFrame) */}
        <group position={BUS.mirror}>
          <Bx s={[0.95, 0.3, 0.06]} p={[0, 0, 0]} c="#1a1a22" round={0.12} />
          <mesh geometry={geoOf("mirrorFace", () => new THREE.PlaneGeometry(0.88, 0.24))} material={plastic("#cfe0f0", { rough: 0.05, emissive: "#a8c0d8", ei: 0.35 })} position={[0, 0, -0.035]} rotation={[0, Math.PI, 0]} />
          <Cyl r={0.02} h={0.18} p={[0, 0.22, 0.05]} c="#2a2a32" seg={6} />
          {beanieMirror ? (
            <group position={[0.3, -0.3, -0.06]} rotation={[0.15, 0, 0.2]}>
              <Cyl r={0.005} h={0.2} p={[0, 0.12, 0]} c="#e8e0d0" seg={4} />
              <Bx s={[0.17, 0.13, 0.15]} p={[0, -0.02, 0]} c="#d8303a" rough={0.9} round={0.05} />
              <Bx s={[0.19, 0.05, 0.17]} p={[0, -0.08, 0]} c="#f4f0e8" rough={0.9} round={0.02} />
            </group>
          ) : null}
        </group>
        {/* the door: two folding glass leaves on the right wall at the front; open 0..1 */}
        {[0, 1].map((k) => (
          <group key={k} position={[BUS.door, 0, 4.05 + k * 0.9]} rotation={[0, (k ? 1 : -1) * door * 1.35, 0]}>
            <Bx s={[0.05, 1.95, 0.45]} p={[0, 1.0, k ? -0.225 : 0.225]} c="#e8c030" rough={0.4} />
            <Bx s={[0.06, 1.2, 0.35]} p={[0.0, 1.25, k ? -0.225 : 0.225]} c="#cfe8ff" e={0.2} cast={false} />
          </group>
        ))}
        <Bx s={[0.08, 0.5, 0.08]} p={[BUS.door + 0.32, 1.05, 4.6]} c="#8a8a94" />
        <Bx s={[0.3, 0.06, 0.06]} p={[BUS.door + 0.47, 1.3, 4.6]} c="#1a1a22" r={[0, 0, door * 0.8]} />
        {/* hazard lights on the dashboard */}
        {[-1.6, 1.6].map((x) => <Bx key={x} s={[0.08, 0.05, 0.05]} p={[x, 0.93, zf - 0.08]} c={blink ? "#ffb020" : "#6a4a20"} e={blink ? 3 : 0} cast={false} />)}
        {beanie13 ? (
          <group position={[BUS.seat13[0] + 0.12, BUS.seatTop + 0.06, BUS.seat13[2] + 0.02]} rotation={[0, 0.4, 0]}>
            <Bx s={[0.2, 0.12, 0.2]} p={[0, 0, 0]} c="#d8303a" rough={0.9} round={0.05} />
            <Bx s={[0.22, 0.05, 0.22]} p={[0, -0.05, 0]} c="#f4f0e8" rough={0.9} round={0.02} />
            <mesh geometry={geoOf("pomS", () => new THREE.SphereGeometry(0.045, 10, 8))} material={plastic("#f4f0e8", { rough: 0.95 })} position={[0, 0.08, 0]} />
          </group>
        ) : null}
        {children}
      </group>
    </group>
  );
};

// ================================================================== THE BUS FROM OUTSIDE
export type RiderLook = { c: string; face: "happy" | "sad" | "flat"; hair?: string; horns?: string; eyes?: number; teeth?: number; top?: "stalks" | "fin" | "fingers" | "toast"; shape?: "blob" };
const riderFace = (f: RiderLook["face"], eyes: number, teeth: number) => canvasTexture(`rider|${f}|${eyes}|${teeth}`, 192, 192, (g, W) => {
  g.clearRect(0, 0, W, W); g.scale(1.5, 1.5); g.lineCap = "round";
  const at: [number, number, number][] = eyes === 0 ? [] : eyes === 1 ? [[64, 48, 1.75]] : eyes === 2 ? [[38, 54, 1], [90, 54, 1]] : eyes === 3 ? [[34, 56, 0.9], [94, 56, 0.9], [64, 32, 0.9]] : eyes === 4 ? [[22, 50, 0.75], [50, 46, 0.85], [78, 46, 0.85], [106, 50, 0.75]] : [[24, 58, 0.65], [44, 34, 0.7], [64, 58, 0.8], [84, 34, 0.7], [104, 58, 0.65]];
  for (const [x, y, k] of at) { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, y, 15 * k, 19 * k, 0, 0, 7); g.fill(); g.fillStyle = "#17161c"; g.beginPath(); g.ellipse(x, y, 11.5 * k, 16 * k, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x + 4 * k, y - 7 * k, 5 * k, 0, 7); g.fill(); }
  g.fillStyle = g.strokeStyle = "#17161c"; g.lineWidth = 7;
  const yAt = (x: number) => (f === "happy" ? 74 + Math.sqrt(Math.max(0, 400 - (x - 64) ** 2)) : f === "sad" ? 108 - Math.sqrt(Math.max(0, 324 - (x - 64) ** 2)) : 94);
  g.beginPath(); if (f === "happy") g.arc(64, 74, 20, 0.4, 2.74); else if (f === "sad") g.arc(64, 108, 18, 3.6, 5.8); else { g.moveTo(44, 94); g.lineTo(84, 94); } g.stroke();
  g.fillStyle = "#fff"; for (let i = 0; i < teeth; i++) { const x = 64 + (teeth === 1 ? 8 : (i - (teeth - 1) / 2) * (32 / teeth)); g.beginPath(); g.moveTo(x - 4.5, yAt(x)); g.lineTo(x + 4.5, yAt(x)); g.lineTo(x, yAt(x) + (i % 2 ? 11 : 15)); g.fill(); }
});
const eyeTex = () => canvasTexture("riderEye", 64, 64, (g) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(32, 32, 31, 0, 7); g.fill(); g.fillStyle = "#17161c"; g.beginPath(); g.arc(32, 34, 18, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(39, 26, 6, 0, 7); g.fill(); });
const Rider: React.FC<{ c: RiderLook; p: V3; flip?: boolean }> = ({ c, p, flip }) => {
  const eye = (x: number, y: number, r: number, k: string) => <mesh key={k} geometry={geoOf("riderEyeG", () => new THREE.CircleGeometry(1, 20))} material={plastic("#ffffff", { decal: true, map: eyeTex() })} position={[x, y, 0.045]} scale={r} />;
  return (
    <group position={p} rotation={[0, flip ? Math.PI : 0, 0]}>
      {c.shape === "blob" ? <mesh geometry={geoOf("riderBlob", () => new THREE.CylinderGeometry(0.22, 0.24, 0.06, 28))} material={plastic(c.c, { rough: 0.45 })} rotation={[Math.PI / 2, 0, 0]} /> : <Bx s={[0.4, 0.42, 0.06]} p={[0, 0, 0]} c={c.c} round={0.028} cast={false} />}
      <mesh geometry={geoOf("riderFace", () => new THREE.PlaneGeometry(0.36, 0.36))} material={plastic("#ffffff", { decal: true, map: riderFace(c.face, c.eyes ?? 2, c.teeth ?? 0) })} position={[0, 0, 0.034]} />
      {c.hair ? <Bx s={[0.44, 0.14, 0.09]} p={[0, 0.17, 0.01]} c={c.hair} round={0.04} cast={false} /> : null}
      {c.horns ? [-1, 1].map((k) => <mesh key={k} geometry={geoOf("riderHorn", () => new THREE.ConeGeometry(0.05, 0.13, 10))} material={plastic(c.horns!, { rough: 0.4 })} position={[k * 0.13, 0.25, 0]} rotation={[0, 0, -k * 0.3]} />) : null}
      {c.top === "stalks" ? [-0.13, 0.02, 0.15].map((x, i) => <React.Fragment key={i}><Bx s={[0.025, 0.12, 0.03]} p={[x, 0.23 + 0.02 * (i % 2), 0]} c={c.c} cast={false} />{eye(x, 0.29 + 0.03 * (i % 2), 0.055, `e${i}`)}</React.Fragment>) : null}
      {c.top === "fingers" ? [-0.15, -0.05, 0.05, 0.15].map((x, i) => <React.Fragment key={i}><Bx s={[0.085, 0.17, 0.05]} p={[x, 0.25 + 0.025 * (i === 1 || i === 2 ? 1 : 0), 0]} c={c.c} round={0.024} cast={false} />{eye(x, 0.28 + 0.025 * (i === 1 || i === 2 ? 1 : 0), 0.034, `f${i}`)}</React.Fragment>) : null}
      {c.top === "fin" ? [-0.1, 0, 0.1].map((x, i) => <mesh key={i} geometry={geoOf("riderFin", () => new THREE.ConeGeometry(0.065, 0.16, 4))} material={plastic("#ff5a9a", { rough: 0.5 })} position={[x, 0.26 + (i === 1 ? 0.03 : 0), 0]} />) : null}
      {c.top === "toast" ? <Bx s={[0.24, 0.17, 0.05]} p={[0.02, 0.26, -0.005]} c="#c87f3a" round={0.02} cast={false} /> : null}
    </group>
  );
};
const busYellow = "#f2b81a";
export const BusOutside: React.FC<{ x: number; z?: number; t: number; door?: number; hazard?: boolean; stopArm?: number; kids?: boolean; snow?: boolean; pair?: boolean; riders?: (RiderLook | null)[] }> = ({ riders, x, z = 1.25, t, door = 0, hazard = false, stopArm = 0, kids = true, snow = false, pair = false }) => {
  const Lb = 9.6, Wb = 2.45, Hb = 2.9;
  const blink = hazard && Math.floor(t * 2.4) % 2 === 0;
  const wheelSpin = -x / 0.5;
  return (
    <group position={[x, 0, z]}>
      {/* body: front is +x, door on the +z side */}
      <Bx s={[Lb, Hb - 0.55, Wb]} p={[0, 0.55 + (Hb - 0.55) / 2, 0]} c={busYellow} rough={0.4} round={0.12} />
      <Bx s={[1.5, 1.1, Wb - 0.1]} p={[Lb / 2 + 0.6, 1.05, 0]} c={busYellow} rough={0.4} round={0.12} />
      <Bx s={[0.1, 0.35, Wb - 0.3]} p={[Lb / 2 + 1.36, 0.7, 0]} c="#2a2a2a" rough={0.4} />
      {/* black stripes + SCHOOL BUS boards */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bx s={[Lb - 0.2, 0.07, 0.02]} p={[0, 1.18, s * (Wb / 2 + 0.005)]} c="#1a1a1a" cast={false} />
          <Bx s={[Lb - 0.2, 0.07, 0.02]} p={[0, 0.86, s * (Wb / 2 + 0.005)]} c="#1a1a1a" cast={false} />
          {/* windows: a row of dark glass with kid silhouettes */}
          {Array.from({ length: 9 }, (_, i) => (
            <group key={i}>
              <Bx s={[0.82, 0.62, 0.02]} p={[-Lb / 2 + 0.75 + i * 0.95, 1.85, s * (Wb / 2 + 0.006)]} c={riders ? "#ffe2a0" : "#2a3a4a"} e={riders ? 0.55 : 0} rough={0.1} cast={false} />
              {riders?.[i] ? <Rider c={riders[i]!} p={[-Lb / 2 + 0.75 + i * 0.95, 1.8, s * (Wb / 2 + 0.03)]} flip={s < 0} /> : null}
              {!riders && kids && (i * 5 + (s > 0 ? 1 : 3)) % 3 !== 0 ? (
                <Bx s={[0.3, 0.3, 0.02]} p={[-Lb / 2 + 0.7 + i * 0.95, 1.78, s * (Wb / 2 + 0.012)]} c={["#e8b48a", "#8a5432", "#f1c393", "#c88a5a"][(i + (s > 0 ? 0 : 2)) % 4]} rough={0.6} cast={false} />
              ) : null}
            </group>
          ))}
        </group>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={geoOf("busLabel", () => new THREE.PlaneGeometry(2.6, 0.34))} material={plastic("#ffffff", { rough: 0.5, map: textTex("retirebus", ["RETIREMENT"], { w: 512, h: 68, bg: busYellow, fg: "#1a1a1a", px: 50 }) })} position={[0, Hb - 0.25, s * (Wb / 2 + 0.008)]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} />
      ))}
      <mesh geometry={geoOf("busLabelF", () => new THREE.PlaneGeometry(1.8, 0.3))} material={plastic("#ffffff", { rough: 0.5, map: textTex("retirebus", ["RETIREMENT"], { w: 512, h: 68, bg: busYellow, fg: "#1a1a1a", px: 50 }) })} position={[Lb / 2 + 0.005, Hb - 0.25, 0]} rotation={[0, Math.PI / 2, 0]} />
      {/* windshield + headlights + red/amber roof lights */}
      <Bx s={[0.04, 0.9, Wb - 0.3]} p={[Lb / 2 + 0.005, 1.95, 0]} c="#2a3a4a" rough={0.05} cast={false} />
      {[-0.8, 0.8].map((zz) => <Bx key={zz} s={[0.05, 0.18, 0.28]} p={[Lb / 2 + 1.36, 1.05, zz]} c="#fff8e0" e={0.8} cast={false} />)}
      {[-0.85, 0.85].map((zz) => [Lb / 2 - 0.05, -Lb / 2 + 0.05].map((xx) => <Bx key={`${zz}${xx}`} s={[0.08, 0.16, 0.22]} p={[xx, Hb - 0.12, zz]} c={blink ? "#ffb020" : "#a86a10"} e={blink ? 3 : 0.1} cast={false} />))}
      {/* the door (+z side, front): two leaves */}
      {[0, 1].map((k) => (
        <group key={k} position={[Lb / 2 - 0.25 - k * 0.9, 0, Wb / 2 + 0.01]} rotation={[0, (k ? 1 : -1) * door * 1.35, 0]}>
          <Bx s={[0.45, 2.05, 0.04]} p={[k ? 0.225 : -0.225, 1.4, 0]} c="#e8c030" />
          <Bx s={[0.34, 1.3, 0.05]} p={[k ? 0.225 : -0.225, 1.6, 0]} c="#2a3a4a" rough={0.05} cast={false} />
        </group>
      ))}
      {/* steps under the door */}
      <Bx s={[0.9, 0.2, 0.3]} p={[Lb / 2 - 0.7, 0.35, Wb / 2 - 0.1]} c="#3a3a40" cast={false} />
      {/* wheels */}
      {[-Lb / 2 + 1.5, Lb / 2 - 1.2].map((xx) => [-1, 1].map((s) => (
        <group key={`${xx}${s}`} position={[xx, 0.5, s * (Wb / 2 - 0.15)]} rotation={[Math.PI / 2, wheelSpin, 0]}>
          <Cyl r={0.5} h={0.32} p={[0, 0, 0]} c="#1a1a1e" seg={20} />
          <Cyl r={0.26} h={0.34} p={[0, 0, 0]} c="#8a8a94" seg={12} />
        </group>
      )))}
      {/* the back window: two heads side by side at the end (hero + Leo) */}
      <Bx s={[0.02, 0.62, 1.4]} p={[-Lb / 2 - 0.006, 1.85, 0]} c="#2a3a4a" rough={0.05} cast={false} />
      {pair ? (
        <>
          <Bx s={[0.02, 0.3, 0.3]} p={[-Lb / 2 - 0.012, 1.8, 0.32]} c="#e8b48a" cast={false} />
          <Bx s={[0.02, 0.1, 0.32]} p={[-Lb / 2 - 0.014, 1.98, 0.32]} c="#4a2a16" cast={false} />
          <Bx s={[0.02, 0.28, 0.28]} p={[-Lb / 2 - 0.012, 1.78, -0.12]} c="#f0c8a0" cast={false} />
          <Bx s={[0.02, 0.14, 0.32]} p={[-Lb / 2 - 0.014, 1.97, -0.12]} c="#d8303a" cast={false} />
        </>
      ) : null}
      {snow ? <Bx s={[Lb, 0.12, Wb]} p={[0, Hb + 0.05, 0]} c="#ffffff" rough={0.9} round={0.06} /> : null}
      <Blob p={[0, 0, 0]} sx={Lb + 1.5} sz={Wb + 0.6} op={0.65} />
    </group>
  );
};

// ================================================================== THE STREET BY DAY (+ Leo's house, the bus stop)
export const LEO_HOUSE = { x: 7.5, door: [8.4, 0, -6.3] as V3 }; // house 3 of the library street is replaced by Leo's
const Balloon: React.FC<{ p: V3; c: string; t: number; k: number }> = ({ p, c, t, k }) => (
  <group position={[p[0] + 0.05 * Math.sin(t * 1.3 + k), p[1] + 0.04 * Math.sin(t * 1.7 + k), p[2]]}>
    <mesh geometry={geoOf("balloon", () => new THREE.SphereGeometry(0.2, 16, 12))} material={plastic(c, { rough: 0.25 })} scale={[1, 1.18, 1]} castShadow />
    <Cyl r={0.004} h={0.9} p={[0, -0.65, 0]} c="#f4f4f4" seg={4} />
  </group>
);
export const DayStreet: React.FC<{ t: number; balloons?: boolean; snow?: boolean; children?: React.ReactNode }> = ({ t, balloons = false, snow = false, children }) => (
  <NightStreet t={t} lamps={0} porch={0} lit={[[false, false, false], [false, false, false], [false, false, false], [false, false, false]]} road={snow ? "#8a8e98" : "#4a4e58"}>
    {/* the bus stop sign on the near sidewalk */}
    <group position={[-2.0, 0.12, 2.75]}>
      <Cyl r={0.04} h={2.3} p={[0, 1.15, 0]} c="#8a8a94" seg={8} />
      <mesh geometry={geoOf("busStopSign", () => new THREE.PlaneGeometry(0.6, 0.4))} material={plastic("#ffffff", { rough: 0.5, side: THREE.DoubleSide, map: textTex("busstop", ["BUS", "STOP"], { w: 256, h: 170, bg: "#2a6ae0", fg: "#ffffff", px: 60 }) })} position={[0, 2.1, 0.05]} />
    </group>
    {/* Leo's house: a ramp to the porch; balloons on the last day */}
    <group position={[LEO_HOUSE.door[0], 0, -6.3 + 0.7]}>
      <Bx s={[1.0, 0.06, 1.3]} p={[-1.1, 0.08, 0.9]} r={[0.12, 0, 0]} c="#c8bca8" cast={false} />
      {balloons ? (
        <>
          <Balloon p={[-0.6, 2.1, 0.3]} c="#e0302a" t={t} k={0} />
          <Balloon p={[-0.3, 2.3, 0.35]} c="#2f7de8" t={t} k={1.3} />
          <Balloon p={[0.0, 2.05, 0.3]} c="#ffc61a" t={t} k={2.1} />
          <mesh geometry={geoOf("welcomeBanner", () => new THREE.PlaneGeometry(1.6, 0.3))} material={plastic("#ffffff", { rough: 0.5, map: textTex("welcomehome", ["WELCOME HOME LEO"], { w: 512, h: 96, bg: "#ffffff", fg: "#d8303a", px: 46 }) })} position={[-0.9, 1.95, 0.12]} />
        </>
      ) : null}
    </group>
    <Tree p={[-12, 0, 6]} s={1.2} seed={4} />
    <Tree p={[10, 0, 6.5]} s={1.3} seed={6} />
    {snow ? <mesh geometry={geoOf("snowCover", () => new THREE.CircleGeometry(60, 48))} material={plastic("#f4f8ff", { rough: 0.95 })} position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow /> : null}
    {children}
  </NightStreet>
);
/** falling snow (deterministic flakes around a centre) */
export const Snowfall: React.FC<{ t: number; c: V3 }> = ({ t, c }) => (
  <group>
    {Array.from({ length: 140 }, (_, i) => {
      const h = (n: number) => {
        const x = Math.sin(n * 127.1 + i * 311.7) * 43758.5453;
        return x - Math.floor(x);
      };
      const y = 5 - ((t * (0.6 + 0.4 * h(1)) + h(2) * 5) % 5);
      return <mesh key={i} geometry={geoOf("flake", () => new THREE.SphereGeometry(0.03, 6, 4))} material={plastic("#ffffff", { rough: 0.9, emissive: "#ffffff", ei: 0.4 })} position={[c[0] + (h(3) - 0.5) * 10 + 0.2 * Math.sin(t + i), y, c[2] + (h(4) - 0.5) * 8]} />;
    })}
  </group>
);

/** a small family car (the memory: Leo goes to the hospital) */
export const FamilyCar: React.FC<{ x: number; z: number; trunk?: number }> = ({ x, z, trunk = 0 }) => {
  const c = "#8a9ab0";
  return (
    <group position={[x, 0, z]}>
      <Bx s={[3.0, 0.62, 1.4]} p={[0, 0.58, 0]} c={c} rough={0.3} round={0.12} />
      <Bx s={[1.6, 0.55, 1.3]} p={[0.1, 1.15, 0]} c={c} rough={0.3} round={0.14} />
      <Bx s={[1.46, 0.4, 1.32]} p={[0.1, 1.17, 0]} c="#2a3448" rough={0.1} round={0.08} />
      <group position={[-1.45, 0.9, 0]} rotation={[0, 0, -trunk * 1.2]}>
        <Bx s={[0.08, 0.08, 1.3]} p={[0.35, 0, 0]} c={c} rough={0.3} />
        <Bx s={[0.7, 0.06, 1.3]} p={[0.35, 0.02, 0]} c={c} rough={0.3} />
      </group>
      {[-1.0, 1.0].map((xx) => [-0.68, 0.68].map((zz) => <Cyl key={`${xx}${zz}`} r={0.3} h={0.22} p={[xx, 0.3, zz]} c="#1a1a22" rot={[Math.PI / 2, 0, 0]} seg={16} />))}
      {[-0.5, 0.5].map((zz) => <Bx key={zz} s={[0.05, 0.12, 0.25]} p={[-1.51, 0.72, zz]} c="#ff3030" e={0.8} cast={false} />)}
      <Blob p={[0, 0, 0]} sx={3.4} sz={1.8} op={0.6} />
    </group>
  );
};
export const Suitcase: React.FC = () => (
  <group>
    <Bx s={[0.42, 0.55, 0.18]} p={[0, 0.28, 0]} c="#5a3a8a" rough={0.5} round={0.04} />
    <Bx s={[0.16, 0.05, 0.04]} p={[0, 0.6, 0]} c="#1a1a22" />
  </group>
);

// ================================================================== CAFETERIA
export const CAFE = {
  // room x -6..6, z -5..5; two long tables along x; the lunch line along the back wall (z -4.6); windows on +z? no: on -x wall
  tables: [[-1.8, 0.0], [2.4, 0.0], [-1.8, 2.6], [2.4, 2.6]] as [number, number][], // centres, tables run along x (3.2 long)
  benchOff: 0.62,
  line: [-1.5, -3.9] as [number, number], // lunch-line floor spot
  counterZ: -4.55,
};
const cafeTiles = () =>
  canvasTexture("cafeTiles", 512, 512, (g, W, H) => {
    const n = 8;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        g.fillStyle = (i + j) % 2 ? "#e8e2d4" : "#c8d8c0";
        g.fillRect((i * W) / n, (j * H) / n, W / n, H / n);
      }
  });
export const Cafeteria: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => {
  const tiles = React.useMemo(() => {
    const tx = cafeTiles().clone();
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    tx.repeat.set(6, 5);
    tx.needsUpdate = true;
    return tx;
  }, []);
  return (
    <group>
      <mesh geometry={geoOf("cafeFloor", () => new THREE.PlaneGeometry(12, 10))} material={plastic("#ffffff", { rough: 0.6, map: tiles })} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      {/* walls: back (lunch line), left with windows, right with a mural board, a front wall far behind the cameras */}
      <Bx s={[12, 3.2, 0.2]} p={[0, 1.6, -5]} c="#f0d8a8" cast={false} />
      <Bx s={[0.2, 3.2, 10]} p={[6, 1.6, 0]} c="#a8d0e0" cast={false} />
      <group>
        <Bx s={[0.2, 1.0, 10]} p={[-6, 0.5, 0]} c="#a8d0e0" cast={false} />
        <Bx s={[0.2, 0.8, 10]} p={[-6, 2.8, 0]} c="#a8d0e0" cast={false} />
        {[-3.5, -1.0, 1.5, 4.0].map((z) => <Bx key={z} s={[0.22, 1.4, 0.18]} p={[-6, 1.7, z + 1.25]} c="#f4f0e8" cast={false} />)}
        <mesh geometry={geoOf("cafeWin", () => new THREE.PlaneGeometry(10, 1.4))} material={plastic("#cfe8ff", { rough: 0.1, emissive: "#d8ecff", ei: 1.2 })} position={[-6.08, 1.7, 0]} rotation={[0, Math.PI / 2, 0]} />
      </group>
      <Bx s={[12, 0.1, 16]} p={[0, 3.2, 3]} c="#f4f0e8" e={0.45} cast={false} />
      {[-3, 0, 3].map((x) => <Bx key={x} s={[1.6, 0.04, 0.4]} p={[x, 3.13, 0]} c="#ffffff" e={1.2} cast={false} />)}
      {/* lunch line: counter, sneeze glass, trays of food, a menu board */}
      <Bx s={[6, 0.9, 0.8]} p={[-1.0, 0.45, CAFE.counterZ]} c="#9aa0a8" rough={0.3} />
      <Bx s={[6, 0.04, 0.5]} p={[-1.0, 1.3, CAFE.counterZ + 0.05]} c="#d8ecff" e={0.2} cast={false} />
      {[-3.4, -2.4, -1.4, -0.4, 0.6, 1.6].map((x, i) => (
        <group key={x} position={[x, 0.92, CAFE.counterZ]}>
          <Bx s={[0.6, 0.06, 0.4]} p={[0, 0, 0]} c="#c8ccd0" />
          {Array.from({ length: 5 }, (_, j) => (
            <mesh key={j} geometry={geoOf("food", () => new THREE.SphereGeometry(0.06, 8, 6))} material={plastic(["#e8a030", "#5ab04a", "#d8402a", "#f0e0b0", "#a8602a", "#ffc61a"][i], { rough: 0.6 })} position={[-0.2 + j * 0.1, 0.05, ((j * 7) % 3 - 1) * 0.08]} />
          ))}
        </group>
      ))}
      <mesh geometry={geoOf("menuBoard", () => new THREE.PlaneGeometry(2.4, 0.7))} material={plastic("#ffffff", { rough: 0.5, map: textTex("menuG", ["TODAY: SOUP", "TOMORROW: MORE SOUP"], { w: 768, h: 224, bg: "#2a4a3a", fg: "#f4f0e0", px: 62 }) })} position={[-1.0, 2.3, -4.88]} />
      {/* tables + benches (long, running along x) */}
      {CAFE.tables.map(([x, z], i) => (
        <group key={i}>
          <Bx s={[3.2, 0.06, 0.9]} p={[x, 0.74, z]} c="#e8e8f0" rough={0.4} />
          {[-1.3, 1.3].map((dx) => <Bx key={dx} s={[0.08, 0.7, 0.7]} p={[x + dx, 0.36, z]} c="#8a8a94" />)}
          {[-1, 1].map((s) => <Bx key={s} s={[3.2, 0.06, 0.32]} p={[x, 0.44, z + s * CAFE.benchOff]} c={["#2f7de8", "#e0402a", "#2aa060", "#ffc61a"][i]} rough={0.45} />)}
          <Blob p={[x, 0, z]} sx={3.6} sz={2.0} op={0.35} />
        </group>
      ))}
      {/* the science fair table by the window */}
      <group position={[-4.6, 0, 2.6]}>
        <Bx s={[1.4, 0.06, 0.8]} p={[0, 0.74, 0]} c="#f4f0e8" />
        {[-0.6, 0.6].map((dx) => <Bx key={dx} s={[0.06, 0.72, 0.6]} p={[dx, 0.36, 0]} c="#8a8a94" />)}
        <mesh geometry={geoOf("volcano", () => new THREE.ConeGeometry(0.28, 0.42, 10))} material={plastic("#8a5a3a", { rough: 0.9, flat: true })} position={[0, 0.98, 0]} castShadow />
        <mesh geometry={geoOf("fairBoard", () => new THREE.PlaneGeometry(1.2, 0.6))} material={plastic("#ffffff", { rough: 0.5, map: textTex("fair", ["SCIENCE FAIR"], { w: 512, h: 256, bg: "#ffc61a", fg: "#2a2a6a", px: 70 }) })} position={[0, 1.55, -0.38]} />
      </group>
      {children}
    </group>
  );
};
/** an orange plastic lunch tray with spaghetti and peas */
export const Tray: React.FC<{ spill?: number }> = ({ spill = 0 }) => (
  <group>
    <Bx s={[0.42, 0.03, 0.3]} p={[0, 0, 0]} c="#ff8a1f" rough={0.4} round={0.01} />
    <mesh geometry={geoOf("spag", () => new THREE.CylinderGeometry(0.08, 0.09, 0.05, 12))} material={plastic("#e8b040", { rough: 0.7 })} position={[-0.08, 0.04 - spill * 0.2, 0]} />
    <mesh geometry={geoOf("sauce", () => new THREE.SphereGeometry(0.05, 10, 6))} material={plastic("#c8302a", { rough: 0.5 })} position={[-0.08, 0.07 - spill * 0.2, 0]} scale={[1, 0.5, 1]} />
    {[0, 1, 2, 3].map((k) => <mesh key={k} geometry={geoOf("pea", () => new THREE.SphereGeometry(0.018, 6, 4))} material={plastic("#5ab04a", { rough: 0.5 })} position={[0.1 + (k % 2) * 0.04, 0.03, (k >> 1) * 0.04 - 0.02]} />)}
  </group>
);
