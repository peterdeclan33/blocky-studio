// The places of "Float Higher": a sunny street (houses, lawns, the good dog's roof), the school hallway (library),
// the park with Ollie's birthday table and a row of houses behind it, and the sky above the park (birds, clouds).
// Every solid thing a person or a lens could run into is also listed as a box in boxesOf(place) for the clash check.
import React from "react";
import * as THREE from "three";
import type { Tex } from "../blocky/mat";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Tree } from "../blocky/World";
import { Blades } from "../blocky/Blades";
import { Blocky } from "../blocky/Blocky";
import { L } from "../blocky/motion";
import { C1, C2, C3, LADY, MOM, NEIGHBOR, SISTER, TEACHER } from "./cast";
import { HALL, Hallway, NightHouse, Park } from "../library/places";
import { textTex } from "../library/props";

export const Bx: React.FC<{ s: V3; p: V3; c: string; r?: V3; rough?: number; e?: number; round?: number; cast?: boolean; op?: number; tex?: Tex }> = ({ s, p, c, r, rough = 0.6, e = 0, round, cast = true, op, tex }) => (
  <mesh geometry={rbox(s[0], s[1], s[2], round ?? Math.min(0.03, Math.min(...s) * 0.2))} material={plastic(c, { rough, tex, emissive: e ? c : undefined, ei: e, ...(op !== undefined ? { opacity: op } : {}) })} position={p} rotation={r} castShadow={cast} receiveShadow />
);
export const Cyl: React.FC<{ r: number; r2?: number; h: number; p: V3; c: string; rot?: V3; seg?: number; e?: number; rough?: number }> = ({ r, r2, h, p, c, rot, seg = 12, e = 0, rough = 0.6 }) => (
  <mesh geometry={geoOf(`cyl${r}|${r2 ?? r}|${h}|${seg}`, () => new THREE.CylinderGeometry(r, r2 ?? r, h, seg))} material={plastic(c, { rough, emissive: e ? c : undefined, ei: e })} position={p} rotation={rot} castShadow receiveShadow />
);
export const Ball: React.FC<{ r: number; p: V3; c: string; s?: V3; e?: number; rough?: number; seg?: number; flat?: boolean; cast?: boolean }> = ({ r, p, c, s, e = 0, rough = 0.7, seg = 16, flat = false, cast = true }) => (
  <mesh geometry={geoOf(`ball${r}|${seg}`, () => new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.66)))} material={plastic(c, { rough, flat, emissive: e ? c : undefined, ei: e })} position={p} scale={s} castShadow={cast} receiveShadow />
);
/** a thin rod from a to b (ropes, leashes, balloon strings) */
export const Rod: React.FC<{ a: V3; b: V3; r?: number; c?: string }> = ({ a, b, r = 0.012, c = "#f4f0e8" }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh geometry={geoOf(`rod${r}`, () => new THREE.CylinderGeometry(r, r, 1, 6))} material={plastic(c, { rough: 0.8 })} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[1, len, 1]} castShadow />
  );
};

// ------------------------------------------------------------------ boxes for the clash / lens check
export type Box = { lo: V3; hi: V3; name: string };
export const B = (c: V3, s: V3, name: string): Box => ({ lo: [c[0] - s[0] / 2, c[1] - s[1] / 2, c[2] - s[2] / 2], hi: [c[0] + s[0] / 2, c[1] + s[1] / 2, c[2] + s[2] / 2], name });

// ================================================================== the street
export const ST = {
  walkFar: -3.4, // far sidewalk centre (the houses' side)
  walkNear: 3.4,
  houseZ: -9.0, // front walls
  xs: [-12, -6, 0, 6, 12],
  garage: [9.4, 0, -9.0] as V3, // the good dog's garage (flat roof), right of house 3
  garageS: [2.4, 2.4, 3.2] as V3,
};
const HOUSES: [string, string, string][] = [["#e8d8b8", "#a83a2a", "#2a5a8a"], ["#a8c8e0", "#3a4a6a", "#c83a3a"], ["#f4e4c0", "#4a6a3a", "#c8402a"], ["#e0b8c8", "#5a3a5a", "#2a7a5a"], ["#c8e0b0", "#7a4a2a", "#3a5ac8"]];
export const DOGHOUSE: V3 = [ST.garage[0], ST.garageS[1], ST.garage[2] - 2.0]; // on the garage roof, back half
const GRASS = "#5a9a34";
const lawnTex = () =>
  canvasTexture("lawnFH", 512, 512, (g, W, H) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1, y = (Math.sin(i * 78.233) * 12345.678) % 1;
      g.fillStyle = i % 3 ? "rgba(40,90,20,0.10)" : "rgba(255,255,200,0.10)";
      g.fillRect(Math.abs(x) * W, Math.abs(y) * H, 3, 7);
    }
  });
export const Lawn: React.FC = () => {
  const tex = lawnTex();
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(30, 30);
  return <mesh geometry={geoOf("lawnFH", () => new THREE.CircleGeometry(90, 64))} material={plastic(GRASS, { rough: 0.95, map: tex, tex: "grass" })} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />;
};
const Hills: React.FC = () => (
  <>
    {[[-40, -60, 22], [10, -70, 30], [55, -55, 20], [-60, 40, 24], [50, 50, 26]].map(([x, z, r], i) => (
      <mesh key={i} geometry={geoOf("hillFH", () => new THREE.SphereGeometry(1, 24, 12))} material={plastic(i % 2 ? "#4a8a3a" : "#5a9a44", { rough: 0.95 })} position={[x, -r * 0.55, z]} scale={[r * 1.6, r, r]} />
    ))}
  </>
);
/** a doghouse (front faces +z) */
export const Doghouse: React.FC<{ p: V3 }> = ({ p }) => {
  const roof = geoOf("dogRoof", () => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.5, 0); sh.lineTo(0, 0.42); sh.lineTo(0.5, 0); sh.lineTo(-0.5, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: false });
    g.translate(0, 0, -0.45);
    return g;
  });
  return (
    <group position={p}>
      <Bx s={[0.8, 0.6, 0.8]} p={[0, 0.3, 0]} c="#c8402a" round={0.03} />
      <mesh geometry={roof} material={plastic("#4a3a6a", { rough: 0.7, flat: true })} position={[0, 0.6, 0]} castShadow receiveShadow />
      <Bx s={[0.34, 0.4, 0.02]} p={[0, 0.22, 0.405]} c="#1a1014" cast={false} />
      <Bx s={[0.5, 0.12, 0.02]} p={[0, 0.5, 0.41]} c="#f4ecd8" cast={false} />
      <mesh geometry={geoOf("dogSignPlane", () => new THREE.PlaneGeometry(0.46, 0.1))} material={plastic("#ffffff", { rough: 0.6, map: textTex("dogSignFH", ["GOOD BOY"], { w: 512, h: 112, bg: "#f4ecd8", fg: "#2a1a10", px: 80 }) })} position={[0, 0.5, 0.425]} />
      <Blob p={[0, 0.002, 0]} sx={1.1} sz={1.1} op={0.45} />
    </group>
  );
};
const PASSERS = [
  { look: LADY, x: -4.6, z: -5.6, yaw: 0.3, v: 0, s: 1, wave: true }, { look: NEIGHBOR, x: 4.9, z: -5.4, yaw: -0.4, v: 0, s: 1.05, wave: false },
  { look: C1, x: -3.0, z: -7.2, yaw: 1.57, v: 0.35, s: 0.8, wave: false }, { look: C3, x: 3.2, z: -6.9, yaw: -0.2, v: 0, s: 0.8, wave: true },
  { look: MOM, x: -6.3, z: -6.9, yaw: 0.5, v: 0, s: 1.05, wave: true }, { look: C2, x: 5.7, z: -7.4, yaw: 0.1, v: 0, s: 0.8, wave: true }, { look: TEACHER, x: 6.6, z: -6.8, yaw: -0.5, v: 0, s: 1.05, wave: true },
  { look: SISTER, x: -8.2, z: -7.4, yaw: 1.57, v: 0.3, s: 0.8, wave: false },
];
export const Street: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <>
    <Lawn />
    <Hills />
    <Blades strips={[[-9, 9, -8.6, -4.3, 330], [-7, 7, 4.3, 6.4, 520], [-9, 9, 6.6, 10, 160]]} />
    {PASSERS.map((q, k) => <Blocky key={k} look={q.look} emotion="happy" blink={Math.sin(t * 1.7 + k * 2) > 0.985} scale={q.s} pose={{ x: q.x + q.v * (t % 6), y: L * q.s, z: q.z, yaw: q.yaw, pitch: 0, legL: q.v ? 0.45 * Math.sin(t * 9 + k) : 0, legR: q.v ? -0.45 * Math.sin(t * 9 + k) : 0, armL: q.v ? -0.45 * Math.sin(t * 9 + k) : 0.1, armR: q.wave ? 2.7 + 0.25 * Math.sin(t * 8 + k) : q.v ? 0.45 * Math.sin(t * 9 + k) : 0.1, outL: 0.06, outR: q.wave ? 0.3 : 0.06, headPitch: 0, headYaw: 0.15 * Math.sin(t + k) }} />)}
    <mesh geometry={geoOf("roadFH", () => new THREE.PlaneGeometry(120, 5))} material={plastic("#55586a", { rough: 0.85, tex: "asphalt" })} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    {Array.from({ length: 24 }, (_, i) => (
      <mesh key={i} geometry={geoOf("dashFH", () => new THREE.PlaneGeometry(1.2, 0.12))} material={plastic("#f0e0a0", { rough: 0.6 })} position={[-58 + i * 5, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} />
    ))}
    {[ST.walkNear, ST.walkFar].map((z) => (
      <group key={z}>
        {/* sidewalk slabs are flush with the lawn (y = 0.01): nobody stands IN a curb */}
        <Bx s={[120, 0.02, 1.6]} p={[0, 0.01, z]} c="#b8b4ac" rough={0.9} tex="slab" round={0.005} cast={false} />
        <Bx s={[120, 0.1, 0.14]} p={[0, 0.05, z - Math.sign(z) * 0.8]} c="#d0ccc4" cast={false} />
      </group>
    ))}
    {ST.xs.map((x, i) => (
      <group key={i}>
        <NightHouse p={[x, 0, ST.houseZ]} wall={HOUSES[i][0]} roof={HOUSES[i][1]} door={HOUSES[i][2]} lit={[false, false, false]} porch={0} />
        <Bx s={[1.0, 0.02, 4.0]} p={[x + 0.9, 0.012, (ST.walkFar - 0.8 + ST.houseZ) / 2]} c="#d8d0c0" cast={false} round={0.005} />
        <Bx s={[2.6, 0.5, 0.45]} p={[x - 1.4, 0.25, ST.walkFar - 1.25]} c="#3f8a2a" round={0.15} />
        <Bx s={[1.6, 0.5, 0.45]} p={[x + 2.5, 0.25, ST.walkFar - 1.25]} c="#3f8a2a" round={0.15} />
        <Bx s={[0.1, 1.0, 0.1]} p={[x + 1.75, 0.5, ST.walkFar - 1.0]} c="#7a5a3a" />
        <Bx s={[0.26, 0.24, 0.42]} p={[x + 1.75, 1.1, ST.walkFar - 1.0]} c={["#2a5ae0", "#e0402a", "#2aa060", "#e0b02a", "#8a4fd8"][i]} round={0.06} />
      </group>
    ))}
    {/* trees between the houses */}
    {[-15, -9, -3, 3.2, 15].map((x, i) => <Tree key={i} p={[x, 0, -7.2]} s={1.0 + 0.1 * (i % 2)} seed={i * 1.3} />)}
    {/* the good dog's garage, flat roof, a doghouse on top */}
    <Bx s={ST.garageS} p={[ST.garage[0], ST.garageS[1] / 2, ST.garage[2] - ST.garageS[2] / 2]} c="#e0b8c8" rough={0.8} round={0.04} />
    <Bx s={[ST.garageS[0] + 0.2, 0.12, ST.garageS[2] + 0.2]} p={[ST.garage[0], ST.garageS[1] + 0.06, ST.garage[2] - ST.garageS[2] / 2]} c="#5a3a5a" round={0.02} />
    <Bx s={[1.9, 1.8, 0.06]} p={[ST.garage[0], 0.9, ST.garage[2] + 0.02]} c="#f4ecd8" />
    {[0.35, 0.8, 1.25].map((y) => <Bx key={y} s={[1.8, 0.03, 0.04]} p={[ST.garage[0], y, ST.garage[2] + 0.06]} c="#d8ccb8" cast={false} />)}
    <Doghouse p={[DOGHOUSE[0], DOGHOUSE[1] + 0.12, DOGHOUSE[2]]} />
    {/* the near side: lawn, trees, a picket fence */}
    {[-14, -6, 7, 16].map((x, i) => <Tree key={i} p={[x, 0, 9 + (i % 2) * 2.5]} s={1.3} seed={i + 4} />)}
    {Array.from({ length: 30 }, (_, i) => <Bx key={i} s={[0.1, 0.8, 0.06]} p={[-30 + i * 2, 0.4, 6.5]} c="#f4f0e8" cast={false} />)}
    <Bx s={[60, 0.08, 0.05]} p={[0, 0.6, 6.5]} c="#f4f0e8" cast={false} />
    {children}
  </>
);
const streetBoxes = (): Box[] => {
  const out: Box[] = [];
  ST.xs.forEach((x, i) => {
    out.push(B([x, 1.4, ST.houseZ - 1.6], [4.0, 2.8, 3.2], `house${i}`));
    out.push(B([x, 3.55, ST.houseZ - 1.6], [4.6, 1.5, 3.7], `roof${i}`));
    out.push(B([x - 1.4, 0.25, ST.walkFar - 1.25], [2.6, 0.5, 0.45], `hedgeA${i}`));
    out.push(B([x + 2.5, 0.25, ST.walkFar - 1.25], [1.6, 0.5, 0.45], `hedgeB${i}`));
    out.push(B([x + 1.75, 0.65, ST.walkFar - 1.0], [0.3, 1.3, 0.45], `mailbox${i}`));
  });
  [-15, -9, -3, 3.2, 15].forEach((x, i) => out.push(B([x, 1.3, -7.2], [0.5, 2.6, 0.5], `trunk${i}`)));
  out.push(B([ST.garage[0], ST.garageS[1] / 2 + 0.06, ST.garage[2] - ST.garageS[2] / 2], [ST.garageS[0] + 0.2, ST.garageS[1] + 0.12, ST.garageS[2] + 0.2], "garage"));
  out.push(B([DOGHOUSE[0], DOGHOUSE[1] + 0.12 + 0.5, DOGHOUSE[2]], [0.9, 1.0, 0.9], "doghouse"));
  out.push(B([0, 0.4, 6.5], [60, 0.8, 0.1], "fence"));
  return out;
};

// ================================================================== the school hallway (library), lockers as boxes
export const School: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <>
    <Hallway t={t} />
    {children}
  </>
);
const hallBoxes = (): Box[] => {
  const zc = 3 - HALL.len / 2;
  return [
    B([HALL.lockersR + 0.25, 0.95, zc], [0.5, 1.9, HALL.len], "lockersR"),
    B([HALL.lockersL - 0.25, 0.95, zc], [0.5, 1.9, HALL.len], "lockersL"),
    B([HALL.w / 2 + 0.1, HALL.h / 2, zc], [0.2, HALL.h, HALL.len], "wallR"),
    B([-HALL.w / 2 - 0.1, HALL.h / 2, zc], [0.2, HALL.h, HALL.len], "wallL"),
    B([0, HALL.h + 0.1, zc], [HALL.w, 0.2, HALL.len], "ceiling"),
    B([0, HALL.h / 2, 3 - HALL.len - 0.1], [HALL.w, HALL.h, 0.2], "farWall"),
  ];
};
/** a locker handle on the right wall at z (for the popular girl's rope) */
export const lockerHandleR = (z: number): V3 => [HALL.lockersR - 0.03, 1.0, z];

// ================================================================== the park + Ollie's birthday
export const PARTY = {
  table: [-1.6, 0, 3.0] as V3,
  tableS: [1.4, 0.72, 0.7] as V3,
  poles: [[-2.5, 2.0], [-0.7, 2.0]] as [number, number][],
  ollie: [1.0, 3.0] as [number, number],
  june: [-0.3, 3.65] as [number, number],
  backHousesZ: -14,
};
const bannerTex = () => textTex("bannerFH", ["HAPPY BIRTHDAY OLLIE"], { w: 1024, h: 160, bg: "#ff5a8a", fg: "#ffffff", px: 92 });
const Cake: React.FC<{ p: V3; t: number }> = ({ p, t }) => (
  <group position={p}>
    <Cyl r={0.2} h={0.03} p={[0, 0.015, 0]} c="#f4f0e8" seg={24} rough={0.3} />
    <Cyl r={0.16} h={0.12} p={[0, 0.09, 0]} c="#ff8ab4" seg={24} rough={0.4} />
    <Cyl r={0.165} h={0.025} p={[0, 0.155, 0]} c="#ffffff" seg={24} rough={0.3} />
    {[-0.06, 0, 0.06].map((x, i) => (
      <group key={x}>
        <Cyl r={0.008} h={0.07} p={[x, 0.2, (i - 1) * 0.03]} c={["#2a8ae8", "#ffd23a", "#3fbf5a"][i]} seg={6} />
        <mesh geometry={geoOf("flameFH", () => new THREE.SphereGeometry(0.012, 8, 6))} material={plastic("#ffd060", { emissive: "#ffb020", ei: 2.6 })} position={[x, 0.245 + 0.003 * Math.sin(t * 20 + i), (i - 1) * 0.03]} scale={[1, 1.6, 1]} />
      </group>
    ))}
  </group>
);
export const Balloon: React.FC<{ base: V3; top: V3; c: string; t: number; seed: number }> = ({ base, top, c, t, seed }) => {
  const sw: V3 = [top[0] + 0.05 * Math.sin(t * 1.3 + seed), top[1] + 0.03 * Math.sin(t * 1.7 + seed), top[2] + 0.04 * Math.cos(t * 1.1 + seed)];
  return (
    <group>
      <Rod a={base} b={[sw[0], sw[1] - 0.17, sw[2]]} r={0.004} c="#f4f0e8" />
      <Ball r={0.16} p={sw} s={[1, 1.18, 1]} c={c} rough={0.25} seg={18} />
      <Ball r={0.025} p={[sw[0], sw[1] - 0.19, sw[2]]} c={c} rough={0.3} seg={6} />
    </group>
  );
};
export const Party: React.FC<{ t: number }> = ({ t }) => {
  const [tx, , tz] = PARTY.table;
  const [w, h, d] = PARTY.tableS;
  return (
    <group>
      {/* the table: top + two trestle legs */}
      <Bx s={[w, 0.06, d]} p={[tx, h - 0.03, tz]} c="#f4f0e8" round={0.02} />
      <Bx s={[w + 0.02, 0.1, d + 0.02]} p={[tx, h - 0.09, tz]} c="#ff5a8a" round={0.01} cast={false} />
      {[-1, 1].map((k) => <Bx key={k} s={[0.08, h - 0.06, d - 0.1]} p={[tx + k * (w / 2 - 0.15), (h - 0.06) / 2, tz]} c="#b8743a" />)}
      <Blob p={[tx, 0.003, tz]} sx={w + 0.4} sz={d + 0.4} op={0.45} />
      <Cake p={[tx + 0.1, h, tz]} t={t} />
      {[[-0.45, 0.12, "#2a8ae8"], [0.5, -0.12, "#ffd23a"]].map(([x, z, c], i) => (
        <group key={i}>
          <Cyl r={0.04} r2={0.032} h={0.1} p={[tx + (x as number), h + 0.05, tz + (z as number)]} c={c as string} seg={10} rough={0.4} />
        </group>
      ))}
      {/* the banner between two poles behind the table */}
      {PARTY.poles.map(([x, z]) => <Cyl key={x} r={0.035} h={2.4} p={[x, 1.2, z]} c="#f4f0e8" seg={8} />)}
      <mesh geometry={geoOf("bannerFH", () => new THREE.PlaneGeometry(1.7, 0.3))} material={plastic("#ffffff", { rough: 0.6, map: bannerTex(), side: THREE.DoubleSide })} position={[(PARTY.poles[0][0] + PARTY.poles[1][0]) / 2, 2.15, PARTY.poles[0][1]]} castShadow />
      {/* balloons tied to the table */}
      <Balloon base={[tx - w / 2 + 0.05, h, tz + 0.2]} top={[tx - w / 2 - 0.15, 1.85, tz + 0.35]} c="#e8402a" t={t} seed={1} />
      <Balloon base={[tx - w / 2 + 0.05, h, tz + 0.2]} top={[tx - w / 2 + 0.25, 2.05, tz + 0.1]} c="#2a8ae8" t={t} seed={2} />
      <Balloon base={[tx + w / 2 - 0.05, h, tz - 0.2]} top={[tx + w / 2 - 0.15, 1.95, tz - 0.45]} c="#ffd23a" t={t} seed={3} />
    </group>
  );
};
/** a soft blocky cloud (spheres, flat-shaded) */
export const Cloud: React.FC<{ p: V3; s?: number; seed?: number; op?: number }> = ({ p, s = 1, seed = 0 }) => (
  <group position={p} scale={s}>
    {[[0, 0, 0, 1.0], [1.0, -0.15, 0.2, 0.75], [-1.0, -0.2, -0.1, 0.8], [0.4, 0.45, -0.2, 0.7], [-0.5, 0.35, 0.3, 0.65], [1.7, -0.35, 0, 0.5], [-1.7, -0.35, 0.1, 0.5]].map(([x, y, z, r], i) => (
      <mesh key={i} geometry={geoOf("cloudBall", () => new THREE.SphereGeometry(1, 14, 10))} material={plastic(i % 2 ? "#ffffff" : "#f2f6ff", { rough: 0.95, flat: true, emissive: "#c8d8ff", ei: 0.18 })} position={[x + 0.1 * Math.sin(seed + i), y, z]} scale={[r * 1.1, r * 0.8, r]} />
    ))}
  </group>
);
export const CLOUDS: [V3, number][] = [
  [[1.2, 17.5, 2.0], 2.4], [[-4.5, 16.5, -1.5], 2.0], [[5.5, 18.5, -3.0], 2.6], [[-2.0, 19.5, 5.5], 2.2], [[7.0, 16.0, 6.0], 1.8], [[-7.5, 18.0, 4.0], 2.3], [[3.0, 15.8, -7.0], 2.0],
];
export const BIRDS = (t: number): { p: V3; yaw: number }[] =>
  [0, 1, 2, 3].map((i) => {
    const a = t * 0.9 + i * 1.6;
    return { p: [1.0 + Math.cos(a) * (1.4 + 0.3 * i), 9.5 + 0.6 * i + 0.2 * Math.sin(t * 2 + i), 3.0 + Math.sin(a) * (1.4 + 0.3 * i)] as V3, yaw: -a };
  });
export const Bird: React.FC<{ p: V3; yaw?: number; t?: number; c?: string }> = ({ p, yaw = 0, t = 0, c = "#3a8ae8" }) => {
  const w = Math.sin(t * 28) * 0.8;
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={1.5}>
      <Ball r={0.07} p={[0, 0, 0]} c={c} s={[0.9, 0.9, 1.1]} seg={12} />
      <Ball r={0.045} p={[0, 0.06, 0.06]} c={c} seg={10} />
      <mesh geometry={geoOf("beakFH", () => new THREE.ConeGeometry(0.014, 0.04, 6))} material={plastic("#ffb020", { rough: 0.4 })} position={[0, 0.055, 0.115]} rotation={[Math.PI / 2, 0, 0]} />
      {[-1, 1].map((k) => (
        <group key={k}>
          <Ball r={0.011} p={[k * 0.025, 0.075, 0.095]} c="#1a1420" seg={6} rough={0.2} />
          <group position={[k * 0.06, 0.01, 0]} rotation={[0, 0, k * (0.3 + w)]}>
            <Bx s={[0.12, 0.02, 0.08]} p={[k * 0.05, 0, 0]} c="#2a6ac8" round={0.008} />
          </group>
        </group>
      ))}
    </group>
  );
};
export const PartyPark: React.FC<{ t: number; sky?: boolean; children?: React.ReactNode }> = ({ t, sky = true, children }) => (
  <>
    <Park t={t} />
    <Party t={t} />
    {/* the houses behind the park ("past the roofs") */}
    {[-10, -4, 2, 8, 14].map((x, i) => (
      <NightHouse key={i} p={[x, 0, PARTY.backHousesZ]} wall={HOUSES[i][0]} roof={HOUSES[i][1]} door={HOUSES[i][2]} lit={[false, false, false]} porch={0} />
    ))}
    {sky ? CLOUDS.map(([p, s], i) => <Cloud key={i} p={p} s={s} seed={i} />) : null}
    {sky ? BIRDS(t).map((b, i) => <Bird key={i} p={b.p} yaw={b.yaw} t={t + i * 0.37} c={["#3a8ae8", "#e8402a", "#ffd23a", "#3a8ae8"][i]} />) : null}
    {children}
  </>
);
const parkBoxes = (): Box[] => {
  const [tx, , tz] = PARTY.table;
  const [w, h, d] = PARTY.tableS;
  const out: Box[] = [B([tx, h / 2, tz], [w, h, d], "table")];
  PARTY.poles.forEach(([x, z], i) => out.push(B([x, 1.2, z], [0.08, 2.4, 0.08], `pole${i}`)));
  out.push(B([-1.6, 2.15, 2.0], [1.7, 0.3, 0.05], "banner"));
  [-10, -4, 2, 8, 14].forEach((x, i) => {
    out.push(B([x, 1.4, PARTY.backHousesZ - 1.6], [4.0, 2.8, 3.2], `bhouse${i}`));
    out.push(B([x, 3.55, PARTY.backHousesZ - 1.6], [4.6, 1.5, 3.7], `broof${i}`));
  });
  // the park's own furniture (library PARK): swing set frame, slide, bench, lamp, tree trunks
  out.push(B([0, 1.15, -1.6], [2.7, 2.35, 1.6], "swingset"));
  out.push(B([2.8, 1.0, -2.2], [1.0, 2.0, 2.8], "slide"));
  out.push(B([-2.6, 0.45, 0.4], [1.8, 0.9, 0.6], "bench"));
  out.push(B([-1.9, 1.6, -2.6], [0.3, 3.2, 0.3], "lamp"));
  [[-4.2, -3.6], [4.8, -4.4], [-7.5, -1.0], [8.0, -0.5], [0.8, -8.5], [-3.0, -10]].forEach(([x, z], i) => out.push(B([x, 1.3, z], [0.5, 2.6, 0.5], `ptrunk${i}`)));
  CLOUDS.forEach(([p, s], i) => out.push(B(p, [3.6 * s, 1.4 * s, 2.0 * s], `cloud${i}`)));
  return out;
};
export type Place = "street" | "hall" | "park";
export const boxesOf = (place: Place): Box[] => (place === "street" ? streetBoxes() : place === "hall" ? hallBoxes() : parkBoxes());

// ================================================================== story effects
/** a heart that pops (scale 0 -> 1.25 -> 1), rises and fades; u = 0..1 over its life; faces the lens */
const heartGeo = () =>
  geoOf("heartFH", () => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.5);
    s.bezierCurveTo(-0.15, -0.3, -0.55, -0.15, -0.5, 0.15);
    s.bezierCurveTo(-0.45, 0.45, -0.1, 0.5, 0, 0.25);
    s.bezierCurveTo(0.1, 0.5, 0.45, 0.45, 0.5, 0.15);
    s.bezierCurveTo(0.55, -0.15, 0.15, -0.3, 0, -0.5);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 10 });
    g.translate(0, 0, -0.09);
    return g;
  });
export type Fx = { kind: "heart"; p: V3; u: number; s?: number } | { kind: "puff"; p: V3; u: number; s?: number } | { kind: "dust"; p: V3; u: number; s?: number };
export const FxNode: React.FC<{ fx: Fx; cam: V3; t: number }> = ({ fx, cam, t }) => {
  const u = Math.max(0, Math.min(1, fx.u));
  if (fx.u <= 0 || fx.u >= 1) return null;
  const yaw = Math.atan2(cam[0] - fx.p[0], cam[2] - fx.p[2]);
  const sc = (fx.s ?? 1) * (u < 0.2 ? 1.25 * Math.sin((u / 0.2) * Math.PI * 0.5) : u < 0.3 ? 1.25 - 0.25 * ((u - 0.2) / 0.1) : 1) * (u > 0.8 ? 1 - (u - 0.8) / 0.2 : 1);
  if (fx.kind === "heart")
    return (
      <mesh geometry={heartGeo()} material={plastic("#ff3a7a", { rough: 0.3, emissive: "#ff2a6a", ei: 0.9 })} position={[fx.p[0], fx.p[1] + 0.35 * u, fx.p[2]]} rotation={[0, yaw + 0.25 * Math.sin(t * 6), 0.12 * Math.sin(t * 5)]} scale={0.16 * sc} />
    );
  if (fx.kind === "puff")
    // the insult: a dark scribbly storm puff with a zig-zag bolt
    return (
      <group position={[fx.p[0], fx.p[1] + 1.2 * u, fx.p[2]]} rotation={[0, yaw, 0]} scale={0.55 * sc}>
        {[[0, 0, 0, 0.32], [0.3, 0.05, 0, 0.24], [-0.3, 0.02, 0, 0.26], [0.12, 0.22, 0, 0.22], [-0.14, 0.2, 0, 0.2]].map(([x, y, z, r], i) => (
          <mesh key={i} geometry={geoOf("puffBall", () => new THREE.SphereGeometry(1, 12, 8))} material={plastic("#3a3a48", { rough: 0.9, flat: true })} position={[x, y, z]} scale={r} />
        ))}
        <mesh geometry={geoOf("boltFH", () => {
          const s = new THREE.Shape();
          s.moveTo(0.05, 0); s.lineTo(-0.1, -0.25); s.lineTo(0.0, -0.25); s.lineTo(-0.12, -0.55); s.lineTo(0.12, -0.18); s.lineTo(0.02, -0.18); s.lineTo(0.15, 0); s.lineTo(0.05, 0);
          return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
        })} material={plastic("#ffe040", { emissive: "#ffd020", ei: 1.6 })} position={[0, -0.2, 0.25]} />
      </group>
    );
  // dust: a flat ring of puffs on the ground
  return (
    <group position={fx.p}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const r = 0.25 + 0.55 * u;
        return <mesh key={i} geometry={geoOf("dustBall", () => new THREE.SphereGeometry(1, 10, 6))} material={plastic("#e8dcc8", { rough: 1, flat: true })} position={[Math.cos(a) * r, 0.06 + 0.08 * u, Math.sin(a) * r]} scale={0.09 * (fx.s ?? 1) * (1 - u)} />;
      })}
    </group>
  );
};

/** the 100 compliments: a paper roll in the hand and a strip that hangs to the ground and runs forward along it */
const scrollTex = () =>
  canvasTexture("scrollFH", 256, 1024, (g, W, H) => {
    g.fillStyle = "#fffaf0";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#e8402a";
    g.font = "bold 34px sans-serif";
    g.textAlign = "center";
    g.fillText("100 THINGS", W / 2, 46);
    g.fillText("ABOUT OLLIE", W / 2, 86);
    g.strokeStyle = "#2a3a8a";
    g.lineWidth = 5;
    for (let y = 130; y < H - 20; y += 34) {
      const w0 = 40 + ((y * 37) % 60), w1 = W - 40 - ((y * 53) % 70);
      g.beginPath(); g.moveTo(w0, y);
      for (let x = w0; x < w1; x += 14) g.lineTo(x, y + 4 * Math.sin(x * 0.4 + y));
      g.stroke();
      if ((y / 34) % 3 < 1) { g.fillStyle = "#ff3a7a"; g.beginPath(); g.arc(28, y, 6, 0, 7); g.fill(); }
    }
  });
/** hand: world hand point; yaw: the holder's facing; drop: 0..1 the strip has fallen to the ground; run: metres along the ground */
export const Scroll: React.FC<{ hand: V3; yaw: number; drop: number; run: number }> = ({ hand, yaw, drop, run }) => {
  const W = 0.24;
  const hang = Math.max(0.02, hand[1] * drop);
  const f: V3 = [Math.sin(yaw), 0, Math.cos(yaw)];
  const tex = scrollTex();
  return (
    <group>
      <group position={hand} rotation={[0, yaw, 0]}>
        <Cyl r={0.04} h={W + 0.04} p={[0, 0, 0]} rot={[0, 0, Math.PI / 2]} c="#fff4e0" seg={12} rough={0.7} />
        <mesh geometry={geoOf("scrollHang", () => new THREE.PlaneGeometry(1, 1))} material={plastic("#ffffff", { map: tex, rough: 0.8, side: THREE.DoubleSide })} position={[0, -hang / 2, 0.045]} scale={[W, hang, 1]} castShadow />
      </group>
      {drop >= 1 && run > 0.02 ? (
        <mesh geometry={geoOf("scrollRun", () => new THREE.PlaneGeometry(1, 1))} material={plastic("#ffffff", { map: tex, rough: 0.8, side: THREE.DoubleSide })} position={[hand[0] + f[0] * (0.045 + run / 2), 0.006, hand[2] + f[2] * (0.045 + run / 2)]} rotation={[-Math.PI / 2, 0, -yaw]} scale={[W, run, 1]} receiveShadow />
      ) : null}
    </group>
  );
};
