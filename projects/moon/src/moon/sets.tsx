// "I Got the Moon": the town plaza (cobbles, shopfronts with awnings, bunting, lamps, the claw machine in the middle),
// the bathroom (tiles, the tub the shark lives in), a cloud layer, the night sky cracking open, and the giant girl's
// room (the end). Pure functions of their props.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../blocky/motion";
import { canvasTexture, geoOf, plastic } from "../blocky/mat";
import { Tree } from "../blocky/World";
import { textTex } from "../library/props";
import { LampPost } from "../library/places";
import { Ball, Bx, Cyl } from "../juice/parts";

const cobbleTex = () =>
  canvasTexture("cobbleV1", 512, 512, (g, W, H) => {
    g.fillStyle = "#9a8e80";
    g.fillRect(0, 0, W, H);
    let s = 11;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const n = 8, cw = W / n, ch = H / n;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n + 1; i++) {
        const x = i * cw - (j % 2 ? cw / 2 : 0), y = j * ch;
        const v = 190 + Math.floor(rnd() * 50);
        g.fillStyle = `rgb(${v},${v - 8},${v - 20})`;
        g.beginPath();
        g.roundRect(x + 3, y + 3, cw - 6, ch - 6, 10);
        g.fill();
      }
  });

// ------------------------------------------------------------------ the plaza
export const PLAZA = { machine: [0, 0, -1.2] as V3, shopsZ: -6.5 };
const SHOPS: [string, string, string][] = [["PETS", "#ff8ab0", "#3a8aff"], ["BAKERY", "#ffd27a", "#e8402a"], ["ARCADE", "#8a5ad8", "#ffd23a"], ["TOYS", "#6ad0c0", "#e8402a"], ["CAFE", "#f4a060", "#3a6a3a"], ["BARBER", "#a8c8f0", "#e8302a"]];
const Shop: React.FC<{ x: number; z: number; i: number; night: boolean }> = ({ x, z, i, night }) => {
  const [name, wall, awn] = SHOPS[i % SHOPS.length];
  const h = 3.4 + (i % 3) * 0.5, w = 3.0;
  return (
    <group position={[x, 0, z]}>
      <Bx s={[w, h, 1.2]} p={[0, h / 2, -0.6]} c={wall} rough={0.8} round={0.03} />
      <Bx s={[w + 0.12, 0.18, 1.3]} p={[0, h + 0.09, -0.6]} c="#f4ecd8" round={0.03} />
      {/* shop window + door */}
      <mesh geometry={geoOf("shopWin", () => new THREE.PlaneGeometry(1.5, 1.1))} material={plastic("#ffffff", { emissive: night ? "#ffc070" : "#bfe0ff", ei: night ? 1.4 : 0.35, rough: 0.15 })} position={[-0.55, 1.15, 0.01]} />
      <Bx s={[1.6, 0.08, 0.08]} p={[-0.55, 0.57, 0.04]} c="#f4ecd8" round={0.02} />
      <Bx s={[0.75, 1.9, 0.06]} p={[0.95, 0.95, 0.02]} c="#6a3a2a" round={0.02} />
      <Ball r={0.035} p={[0.7, 0.95, 0.07]} c="#d8b040" />
      {/* awning: stripes */}
      {Array.from({ length: 8 }, (_, k) => <Bx key={k} s={[w / 8, 0.05, 0.75]} p={[-w / 2 + (k + 0.5) * (w / 8), 2.05, 0.3]} r={[0.35, 0, 0]} c={k % 2 ? "#ffffff" : awn} round={0.01} />)}
      {/* sign */}
      <mesh geometry={geoOf("shopSign", () => new THREE.PlaneGeometry(2.2, 0.5))} material={plastic("#ffffff", { emissive: "#ffffff", ei: night ? 0.7 : 0.15, map: textTex(`shop|${name}`, [name], { w: 512, h: 116, bg: "#fff6e0", fg: awn, border: awn }) })} position={[0, 2.75, 0.02]} />
      {/* upstairs windows */}
      {h > 3.6 ? [-0.8, 0.8].map((wx) => <mesh key={wx} geometry={geoOf("upWin", () => new THREE.PlaneGeometry(0.6, 0.6))} material={plastic(night ? "#ffd88a" : "#9ac8ee", { emissive: night ? "#ffc070" : "#000000", ei: night ? 1.0 : 0, rough: 0.2 })} position={[wx, h - 0.55, 0.01]} />) : null}
    </group>
  );
};
const Bunting: React.FC<{ a: V3; b: V3; n?: number; t: number }> = ({ a, b, n = 14, t }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const u = (i + 0.5) / n;
      const sag = 0.5 * Math.sin(u * Math.PI);
      const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u - sag, z = a[2] + (b[2] - a[2]) * u;
      const col = ["#e8402a", "#ffd23a", "#3a8aff", "#3fae4a", "#ff7ab0"][i % 5];
      return <mesh key={i} geometry={geoOf("flag", () => new THREE.ConeGeometry(0.14, 0.3, 3))} material={plastic(col, { rough: 0.7 })} position={[x, y - 0.15, z]} rotation={[0.1 * Math.sin(t * 3 + i), Math.atan2(b[0] - a[0], b[2] - a[2]) + Math.PI / 2, Math.PI]} castShadow />;
    })}
  </>
);
export const Plaza: React.FC<{ t: number; night?: boolean; children?: React.ReactNode }> = ({ t, night = false, children }) => (
  <group>
    <mesh geometry={geoOf("plazaFloor", () => new THREE.CircleGeometry(60, 64))} material={plastic(night ? "#8a8494" : "#ffffff", { rough: 0.9, map: (() => { const m = cobbleTex(); m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(22, 22); return m; })() })} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    {/* a red carpet circle under the machine */}
    <mesh geometry={geoOf("plazaRug", () => new THREE.CircleGeometry(1.6, 48))} material={plastic("#c8302a", { rough: 0.9 })} position={[PLAZA.machine[0], 0.004, PLAZA.machine[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    {[-9, -6, -3, 0, 3, 6, 9].map((x, i) => <Shop key={x} x={x} z={PLAZA.shopsZ} i={i} night={night} />)}
    {/* side buildings, angled in */}
    {[-1, 1].map((k) => [0, 1].map((j) => (
      <group key={`${k}${j}`} position={[k * 10.5, 0, -2.5 + j * 3.4]} rotation={[0, -k * Math.PI / 2, 0]}>
        <Shop x={0} z={0} i={k > 0 ? 4 + j : 1 + j} night={night} />
      </group>
    )))}
    <Bunting a={[-6, 3.6, -6.3]} b={[6, 3.6, -1.5]} t={t} />
    <Bunting a={[6, 3.6, -6.3]} b={[-6, 3.6, -1.5]} t={t + 1} />
    {[[-4.2, 0, 0.6], [4.2, 0, 0.6], [-4.2, 0, -4.2], [4.2, 0, -4.2]].map((p, i) => <LampPost key={i} p={p as V3} on={night ? 1 : 0} />)}
    {[[-6.5, 0, -3.8], [6.5, 0, -3.8], [-7.2, 0, 2.2], [7.2, 0, 2.2]].map((p, i) => (
      <group key={i}>
        <Bx s={[0.9, 0.5, 0.9]} p={[p[0], 0.25, p[2]]} c="#8a6a4a" round={0.05} />
        <Tree p={[p[0], 0.45, p[2]]} s={0.7} seed={i + 0.5} />
      </group>
    ))}
    {/* far hills */}
    {[[-30, -45, 22, "#4a8a30"], [10, -50, 28, "#3f7d2a"], [40, -42, 18, "#4f9234"]].map(([x, z, r, c], i) => (
      <mesh key={`h${i}`} geometry={geoOf("hillV2", () => new THREE.SphereGeometry(1, 32, 16))} material={plastic(night ? "#1e3a24" : (c as string), { rough: 0.9 })} position={[x as number, -(r as number) * 0.7, z as number]} scale={[(r as number) * 1.6, r as number, r as number]} />
    ))}
    {children}
  </group>
);

// ------------------------------------------------------------------ the bathroom
export const BATH = { o: [40, 0, 0] as V3, tub: [40, 0, -2.6] as V3, tubW: 1.7, tubD: 0.8, tubH: 0.6 };
const tileTex = () =>
  canvasTexture("tileV2", 256, 256, (g, W, H) => {
    g.fillStyle = "#3a8a9a";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#5ab0bc";
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);
  });
export const Bathroom: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => {
  const [ox, , oz] = BATH.o;
  const tt = tileTex();
  tt.wrapS = tt.wrapT = THREE.RepeatWrapping;
  tt.repeat.set(6, 3);
  const { tub, tubW, tubD, tubH } = BATH;
  return (
    <group>
      <mesh geometry={geoOf("bathFloor", () => new THREE.PlaneGeometry(8, 8))} material={plastic("#c8b49a", { rough: 0.6 })} position={[ox, 0, oz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      <mesh geometry={geoOf("bathBack6", () => new THREE.PlaneGeometry(8, 6))} material={plastic("#ffffff", { map: tt, rough: 0.4 })} position={[ox, 3, -3.1]} receiveShadow />
      <mesh geometry={geoOf("bathSide6", () => new THREE.PlaneGeometry(8, 6))} material={plastic("#ffffff", { map: tt, rough: 0.4 })} position={[ox - 3, 3, oz]} rotation={[0, Math.PI / 2, 0]} receiveShadow />
      {/* the tub: four walls, a rim, water (it sways) */}
      <group position={tub}>
        <Bx s={[tubW, tubH, 0.1]} p={[0, tubH / 2, tubD / 2]} c="#ffffff" round={0.04} />
        <Bx s={[tubW, tubH, 0.1]} p={[0, tubH / 2, -tubD / 2]} c="#ffffff" round={0.04} />
        <Bx s={[0.1, tubH, tubD]} p={[tubW / 2, tubH / 2, 0]} c="#ffffff" round={0.04} />
        <Bx s={[0.1, tubH, tubD]} p={[-tubW / 2, tubH / 2, 0]} c="#ffffff" round={0.04} />
        <Bx s={[tubW, 0.06, tubD]} p={[0, 0.03, 0]} c="#ffffff" />
        <mesh geometry={geoOf("tubWater", () => new THREE.PlaneGeometry(tubW - 0.12, tubD - 0.1))} material={plastic("#4ab8e8", { rough: 0.1, transparent: true, opacity: 0.75, emissive: "#3aa0d8", ei: 0.2 })} position={[0, tubH - 0.12 + 0.015 * Math.sin(t * 4), 0]} rotation={[-Math.PI / 2, 0.03 * Math.sin(t * 3), 0]} />
        <Cyl r={0.03} h={0.25} p={[-tubW / 2 + 0.15, tubH + 0.12, -tubD / 2 + 0.05]} c="#c8ccd4" rough={0.2} />
        <Ball r={0.06} p={[-tubW / 2 + 0.15, tubH + 0.28, -tubD / 2 + 0.05]} c="#c8ccd4" rough={0.2} />
      </group>
      {/* rubber duck, towel rack, mirror */}
      <group position={[tub[0] + 0.45, tub[1] + tubH - 0.06 + 0.02 * Math.sin(t * 5), tub[2] + 0.1]} rotation={[0, 0.6 + 0.2 * Math.sin(t * 2), 0]}>
        <Ball r={0.06} p={[0, 0, 0]} s={[1.2, 0.8, 1]} c="#ffd23a" />
        <Ball r={0.04} p={[0.04, 0.06, 0]} c="#ffd23a" />
        <Bx s={[0.04, 0.015, 0.03]} p={[0.085, 0.055, 0]} c="#ff8a2a" />
      </group>
      <Bx s={[0.9, 0.04, 0.04]} p={[ox + 1.8, 1.3, -3.05]} c="#c8ccd4" round={0.01} />
      <Bx s={[0.6, 0.7, 0.03]} p={[ox + 1.8, 1.0, -3.02]} c="#ff8ab0" round={0.02} />
      <Bx s={[0.9, 0.7, 0.04]} p={[ox - 2.95, 1.6, -1.0]} r={[0, Math.PI / 2, 0]} c="#bfe4ff" rough={0.05} round={0.02} />
      <pointLight color="#fff4e0" intensity={2.5} distance={9} decay={1.6} position={[ox, 2.6, -1]} />
      {children}
    </group>
  );
};

// ------------------------------------------------------------------ clouds, the crack, the giant room
export const Cloud: React.FC<{ p: V3; s?: number; dark?: boolean }> = ({ p, s = 1, dark = false }) => (
  <group position={p} scale={s}>
    {[[0, 0, 0, 1], [0.9, 0.1, 0.2, 0.8], [-0.9, -0.05, 0.1, 0.75], [0.4, 0.45, -0.1, 0.7], [-0.4, 0.4, 0.1, 0.65], [1.6, -0.1, 0, 0.5], [-1.5, -0.15, 0, 0.5]].map(([x, y, z, r], i) => (
      <mesh key={i} geometry={geoOf("cloudBall", () => new THREE.SphereGeometry(1, 20, 14))} material={plastic(dark ? "#4a5470" : "#ffffff", { rough: 1, emissive: dark ? "#000000" : "#ffffff", ei: dark ? 0 : 0.25 })} position={[x, y, z]} scale={[r, r * 0.8, r]} />
    ))}
  </group>
);
/** the clouds a claw shoots up through: a field of clouds around the column (0, y, 0), between y0 and y1 */
export const CloudField: React.FC<{ y0: number; y1: number }> = ({ y0, y1 }) => (
  <>
    {Array.from({ length: 22 }, (_, i) => {
      const a = i * 2.39996, r = 2.2 + (i % 5) * 1.6;
      return <Cloud key={i} p={[Math.cos(a) * r, y0 + ((i * 0.37) % 1) * (y1 - y0), Math.sin(a) * r]} s={1.2 + (i % 3) * 0.6} />;
    })}
  </>
);
/** the sky cracking open: a jagged glowing line (u 0..1 its length; w its width) on a plane far away, facing +z */
export const SkyCrack: React.FC<{ p: V3; u: number; w?: number; s?: number }> = ({ p, u, w = 1, s = 1 }) => {
  const pts: [number, number][] = [[0, 6], [0.8, 4.6], [-0.5, 3.3], [0.6, 1.9], [-0.4, 0.6], [0.5, -0.8], [-0.3, -2.2], [0.4, -3.5]];
  const n = Math.max(1, Math.round(u * (pts.length - 1)));
  return (
    <group position={p} scale={s}>
      {pts.slice(0, n).map((a, i) => {
        const b = pts[i + 1];
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
        return (
          <group key={i} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]} rotation={[0, 0, Math.atan2(dy, dx)]}>
            <Bx s={[L + 0.1, 0.22 * w, 0.05]} p={[0, 0, 0]} c="#fff6d8" e={4} cast={false} round={0.02} />
            <Bx s={[L + 0.3, 0.7 * w, 0.02]} p={[0, 0, -0.05]} c="#ffb860" e={1.6} cast={false} round={0.02} />
          </group>
        );
      })}
    </group>
  );
};
/** the giant girl's room at the end: a huge wooden table top, a pastel wall, a party banner */
export const GIANT = { o: [0, 0, 60] as V3 };
export const GiantRoom: React.FC<{ t: number; children?: React.ReactNode }> = ({ children }) => {
  const [ox, , oz] = GIANT.o;
  return (
    <group>
      <Bx s={[40, 0.4, 30]} p={[ox, -0.2, oz]} c="#c8905a" rough={0.6} round={0.05} />
      {Array.from({ length: 12 }, (_, i) => <Bx key={i} s={[40, 0.005, 0.03]} p={[ox, 0.002, oz - 14 + i * 2.5]} c="#a87040" cast={false} />)}
      <Bx s={[60, 40, 0.5]} p={[ox, 18, oz - 16]} c="#ffc8e0" rough={0.9} />
      <mesh geometry={geoOf("giantBanner", () => new THREE.PlaneGeometry(18, 3.2))} material={plastic("#ffffff", { map: textTex("giantBday", ["HAPPY 12TH!"], { w: 1024, h: 180, bg: "#fff6e0", fg: "#e8402a", border: "#ffd23a" }) })} position={[ox, 14, oz - 15.7]} />
      {Array.from({ length: 7 }, (_, i) => <Ball key={`b${i}`} r={1.2} p={[ox - 12 + i * 4, 8 + (i % 2) * 2.5, oz - 14]} c={["#e8402a", "#ffd23a", "#3a8aff", "#3fae4a", "#ff7ab0", "#8a5ad8", "#ff8a2a"][i]} rough={0.3} />)}
      {children}
    </group>
  );
};
