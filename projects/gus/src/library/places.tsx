// Places, v2 (plus): three more sets in the same toy-plastic look, each with its own origin (ground at y = 0) and a
// layout constant for staging. Mount one per shot inside <View>; light with moodFor(place, shotId, cam)
// (library/mood.ts: "park" = sunny day + rim, "street" = moonlit night with warm lamp pools, "hall" = cool
// fluorescent school). Ambience beds to pair (sound/sfx.py): park -> "park", street -> "street_night", hall -> "hallway".
//
//   <Park t swing={[a1, a2]} />        grass, a path, a swing set (two swings; pass their angles, e.g. one empty swing
//                                       moving by itself), a slide, a bench, trees, bushes, a lamp, far hills
//   <NightStreet t lamps={1} porch />  road + sidewalks, a row of houses with lit windows and porch lights, street
//                                       lamps with warm pools of light, mailboxes, a parked car, the moon
//   <Hallway t flicker={0} />          school corridor: tiled floor, rows of lockers, classroom doors, ceiling lights
//                                       (flicker > 0 makes one panel stutter), a notice board, an exit sign
//
// Fake AO: dark soft blobs under everything that touches the ground. Point lights are few (software GL is slow) and
// never cast shadows; the key light from the mood does the shadows.
import { Blades } from "../blocky/Blades";
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import type { Tex } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Tree } from "../blocky/World";

const Bx: React.FC<{ s: V3; p: V3; c: string; r?: V3; rough?: number; e?: number; round?: number; cast?: boolean; tex?: Tex }> = ({ s, p, c, r, rough = 0.6, e = 0, round, cast = true, tex }) => (
  <mesh geometry={rbox(s[0], s[1], s[2], round ?? Math.min(0.03, Math.min(...s) * 0.2))} material={plastic(c, { rough, tex, emissive: e ? c : undefined, ei: e })} position={p} rotation={r} castShadow={cast} receiveShadow />
);
const Cyl: React.FC<{ r: number; h: number; p: V3; c: string; rot?: V3; seg?: number; e?: number }> = ({ r, h, p, c, rot, seg = 12, e = 0 }) => (
  <mesh geometry={geoOf(`cyl${r}|${h}|${seg}`, () => new THREE.CylinderGeometry(r, r, h, seg))} material={plastic(c, { rough: 0.45, emissive: e ? c : undefined, ei: e })} position={p} rotation={rot} castShadow receiveShadow />
);
/** a soft warm pool of light on the ground (additive, no light cost) */
const poolTex = () =>
  canvasTexture("lightPool", 256, 256, (g, W, H) => {
    const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.45, "rgba(255,255,255,0.45)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  });
export const Pool: React.FC<{ p: V3; r: number; c: string; op: number }> = ({ p, r, c, op }) => {
  const m = React.useMemo(() => new THREE.MeshBasicMaterial({ color: c, map: poolTex(), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }), [c, op]);
  return <mesh geometry={geoOf("poolPlane", () => new THREE.PlaneGeometry(1, 1))} material={m} position={[p[0], p[1] + 0.012, p[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[r * 2, r * 2, 1]} renderOrder={3} userData={{ outline: false }} />;
};
const Ground: React.FC<{ c: string; r?: number; map?: THREE.Texture }> = ({ c, r = 60, map }) => (
  <mesh geometry={geoOf(`ground${r}`, () => new THREE.CircleGeometry(r, 64))} material={plastic(c, { rough: 0.9, map, tex: "grass" })} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
);
const grassTex = () =>
  canvasTexture("grassV2", 512, 512, (g, W, H) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, W, H);
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2600; i++) {
      const v = 200 + Math.floor(rnd() * 55);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 6, 2 + rnd() * 6);
    }
  });

// ================================================================== PARK
export const PARK = {
  swing: [0, 0, -1.6] as V3, // swing set centre (top bar along x, 2.3 m up)
  seats: [[-0.55, 0.52, -1.6], [0.55, 0.52, -1.6]] as V3[], // where the seats hang at rest
  slide: [2.8, 0, -2.2] as V3,
  bench: [-2.6, 0, 0.4] as V3,
  lamp: [-1.9, 0, -2.6] as V3,
  path: { z: 1.2, w: 1.4 },
  barY: 2.3,
};
const SWING_LEN = PARK.barY - 0.52;
/** one swing: two chains + a seat, pivoting on the bar. a = swing angle (rad, + = seat moves toward +z) */
const Swing: React.FC<{ x: number; a: number; seat: string }> = ({ x, a, seat }) => (
  <group position={[x, PARK.barY, 0]} rotation={[a, 0, 0]}>
    {[-0.2, 0.2].map((dx) => (
      <mesh key={dx} geometry={geoOf("chain", () => new THREE.CylinderGeometry(0.012, 0.012, SWING_LEN, 6))} material={plastic("#b8bcc8", { rough: 0.3 })} position={[dx, -SWING_LEN / 2, 0]} castShadow />
    ))}
    <Bx s={[0.5, 0.05, 0.2]} p={[0, -SWING_LEN, 0]} c={seat} round={0.02} />
  </group>
);
export const SwingSet: React.FC<{ p?: V3; a?: [number, number]; colors?: [string, string] }> = ({ p = PARK.swing, a = [0, 0], colors = ["#e8402a", "#2a7de1"] }) => {
  const legX = 1.25, spread = 0.75;
  const legLen = Math.hypot(PARK.barY, spread);
  const lean = Math.atan2(spread, PARK.barY);
  return (
    <group position={p}>
      <Cyl r={0.05} h={2.7} p={[0, PARK.barY, 0]} c="#2a9a6a" rot={[0, 0, Math.PI / 2]} />
      {[-legX, legX].map((x) =>
        [-1, 1].map((s) => <Cyl key={`${x}${s}`} r={0.055} h={legLen} p={[x, PARK.barY / 2, (s * spread) / 2]} c="#2a9a6a" rot={[s * lean, 0, 0]} />),
      )}
      {[-legX, legX].map((x) => <Blob key={x} p={[x, 0, 0]} sx={0.5} sz={1.9} op={0.45} />)}
      <Swing x={-0.55} a={a[0]} seat={colors[0]} />
      <Swing x={0.55} a={a[1]} seat={colors[1]} />
      {/* worn dirt under each swing */}
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} geometry={geoOf("dirt", () => new THREE.CircleGeometry(0.5, 24))} material={plastic("#a8875a", { rough: 1 })} position={[x, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.8, 1.5, 1]} receiveShadow />
      ))}
    </group>
  );
};
const Slide: React.FC<{ p: V3 }> = ({ p }) => {
  const h = 1.5, run = 2.2, ang = Math.atan2(h, run);
  return (
    <group position={p} rotation={[0, -0.5, 0]}>
      {[-0.32, 0.32].map((x) => <Cyl key={x} r={0.04} h={h + 0.4} p={[x, (h + 0.4) / 2, -0.45]} c="#ffc61a" />)}
      {[0.3, 0.65, 1.0, 1.35].map((y) => <Bx key={y} s={[0.64, 0.05, 0.08]} p={[0, y, -0.45]} c="#ffc61a" />)}
      <Bx s={[0.8, 0.08, 0.6]} p={[0, h, -0.2]} c="#2a7de1" />
      <group position={[0, h / 2, run / 2]} rotation={[ang, 0, 0]}>
        <Bx s={[0.62, 0.05, Math.hypot(h, run)]} p={[0, 0, 0]} c="#ff4f8a" rough={0.25} />
        {[-0.31, 0.31].map((x) => <Bx key={x} s={[0.05, 0.14, Math.hypot(h, run)]} p={[x, 0.06, 0]} c="#ff4f8a" rough={0.25} />)}
      </group>
      <Blob p={[0, 0, 0.6]} sx={1.2} sz={3.0} op={0.4} />
    </group>
  );
};
export const Bench: React.FC<{ p: V3; yaw?: number; c?: string }> = ({ p, yaw = 0, c = "#b8743a" }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[0, 0.13, 0.26].map((z) => <Bx key={z} s={[1.6, 0.05, 0.11]} p={[0, 0.45, z - 0.13]} c={c} />)}
    {[0.62, 0.78].map((y) => <Bx key={y} s={[1.6, 0.11, 0.05]} p={[0, y, -0.22]} r={[-0.12, 0, 0]} c={c} />)}
    {[-0.7, 0.7].map((x) => <Bx key={x} s={[0.07, 0.45, 0.4]} p={[x, 0.225, -0.02]} c="#2f3a44" />)}
    <Blob p={[0, 0, 0]} sx={1.9} sz={0.7} op={0.45} />
  </group>
);
/** a lamp post; on (0..1) lights the bulb and adds a pool of light + a small point light */
export const LampPost: React.FC<{ p: V3; on?: number; c?: string; light?: boolean }> = ({ p, on = 0, c = "#2f3a44", light = true }) => (
  <group position={p}>
    <Cyl r={0.06} h={3.2} p={[0, 1.6, 0]} c={c} />
    <Cyl r={0.12} h={0.2} p={[0, 0.1, 0]} c={c} />
    <Bx s={[0.34, 0.08, 0.34]} p={[0, 3.24, 0]} c={c} />
    <mesh geometry={geoOf("lampGlobe", () => new THREE.SphereGeometry(0.17, 16, 12))} material={plastic("#fff2c8", { rough: 0.2, emissive: "#ffd890", ei: 0.2 + 2.6 * on })} position={[0, 3.05, 0]} />
    {on > 0 && light ? <pointLight position={[0, 2.9, 0]} color="#ffc878" intensity={9 * on} distance={8} decay={2} /> : null}
    {on > 0 ? <Pool p={[0, 0, 0]} r={2.1} c="#ffb860" op={0.32 * on} /> : null}
    <Blob p={[0, 0, 0]} sx={0.45} sz={0.45} op={0.5} />
  </group>
);
const Bushes: React.FC<{ list: [number, number, number, string][] }> = ({ list }) => (
  <>
    {list.map(([x, z, s, c], i) => (
      <group key={i}>
        <mesh geometry={geoOf("bushV2", () => new THREE.IcosahedronGeometry(0.55, 1))} material={plastic(c, { rough: 0.8, flat: true })} position={[x, 0.35 * s, z]} scale={[s, s * 0.75, s]} castShadow receiveShadow />
        <Blob p={[x, 0, z]} sx={1.3 * s} sz={1.3 * s} op={0.45} />
      </group>
    ))}
  </>
);
export const Park: React.FC<{ t: number; swing?: [number, number]; lampOn?: number }> = ({ t, swing = [0, 0], lampOn = 0 }) => (
  <>
    <Ground c="#5a9a34" map={grassTex()} />
    {/* the path, curving across the front */}
    <mesh geometry={geoOf("parkPath", () => new THREE.PlaneGeometry(40, PARK.path.w))} material={plastic("#d8c49a", { rough: 0.95 })} position={[0, 0.004, PARK.path.z]} rotation={[-Math.PI / 2, 0, 0.08]} receiveShadow />
    {/* rubber play area under the swings and slide */}
    <mesh geometry={geoOf("playMat", () => new THREE.CircleGeometry(3.4, 48))} material={plastic("#c8563a", { rough: 0.95 })} position={[0.9, 0.003, -1.9]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.35, 0.8, 1]} receiveShadow />
    <SwingSet a={swing} />
    <Slide p={PARK.slide} />
    <Bench p={PARK.bench} yaw={0.5} />
    <LampPost p={PARK.lamp} on={lampOn} />
    <Tree p={[-4.2, 0, -3.6]} s={1.05} seed={1.2} />
    <Tree p={[4.8, 0, -4.4]} s={1.2} seed={2.4} />
    <Tree p={[-7.5, 0, -1.0]} s={1.3} kind="pine" seed={0.6} />
    <Tree p={[8.0, 0, -0.5]} s={1.1} seed={4.1} />
    <Tree p={[0.8, 0, -8.5]} s={1.4} seed={3.3} />
    <Tree p={[-3.0, 0, -10]} s={1.5} kind="pine" seed={1.9} />
    <Bushes list={[[-3.4, -1.0, 0.9, "#3f9a36"], [-2.9, -1.4, 0.7, "#4aa83e"], [3.9, -0.6, 0.8, "#3f9a36"], [5.6, -2.6, 1.0, "#2f8a30"], [-5.6, -4.8, 1.1, "#3f9a36"]]} />
    {/* flower beds along the path */}
    {Array.from({ length: 18 }, (_, i) => {
      const x = -6 + i * 0.7 + 0.2 * Math.sin(i * 3.1);
      const c = ["#ff5a8a", "#ffd23a", "#ffffff", "#b070e0"][i % 4];
      const z = PARK.path.z - 1.0 - 0.15 * Math.cos(i);
      const sw = 0.04 * Math.sin(t * 1.7 + i); // a breeze
      return (
        <group key={i} position={[x, 0, z]} rotation={[0, 0, sw]}>
          <mesh geometry={geoOf("pStem", () => new THREE.CylinderGeometry(0.012, 0.012, 0.22, 5))} material={plastic("#3f8a2a", { rough: 0.7 })} position={[0, 0.11, 0]} />
          {[0, 1, 2, 3, 4].map((k) => (
            <mesh key={k} geometry={geoOf("pPetal", () => new THREE.SphereGeometry(0.035, 8, 6))} material={plastic(c, { rough: 0.5 })} position={[Math.cos(k * 1.257) * 0.04, 0.23, Math.sin(k * 1.257) * 0.04]} scale={[1, 0.5, 1]} castShadow />
          ))}
          <mesh geometry={geoOf("pHeart", () => new THREE.SphereGeometry(0.025, 8, 6))} material={plastic("#ffb020", { rough: 0.5 })} position={[0, 0.24, 0]} />
        </group>
      );
    })}
    {/* far hills */}
    {[[-30, -45, 22, "#4a8a30"], [10, -50, 28, "#3f7d2a"], [40, -42, 18, "#4f9234"]].map(([x, z, r, c], i) => (
      <mesh key={i} geometry={geoOf("hillV2", () => new THREE.SphereGeometry(1, 32, 16))} material={plastic(c as string, { rough: 0.9 })} position={[x as number, -(r as number) * 0.7, z as number]} scale={[(r as number) * 1.6, r as number, r as number]} receiveShadow />
    ))}
  </>
);

// ================================================================== NIGHT STREET
export const STREET = {
  road: { z: 0, w: 5.0 },
  walkNear: 3.4, // near sidewalk centre z
  walkFar: -3.4,
  houseZ: -7.0, // front walls of the far row
  lamps: [[-5, 0.12, -2.75], [5, 0.12, -2.75], [-5.4, 0.12, 4.0]] as V3[], // on the sidewalks (their top is 0.12 m)
  porch: (i: number): V3 => [-8 + i * 5.2, 0, -6.3], // porch light of house i (0..3), at the front door
  car: [-2.5, 0, 1.3] as V3,
};
const winTex = (lit: boolean) =>
  canvasTexture(`winV2|${lit ? 1 : 0}`, 64, 64, (g, W, H) => {
    g.fillStyle = lit ? "#ffd88a" : "#1a2238";
    g.fillRect(0, 0, W, H);
    if (lit) {
      const gr = g.createRadialGradient(W / 2, H * 0.6, 4, W / 2, H / 2, W * 0.7);
      gr.addColorStop(0, "rgba(255,240,200,1)");
      gr.addColorStop(1, "rgba(255,170,80,0.6)");
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
    }
    g.fillStyle = "#f4ecd8";
    g.fillRect(W / 2 - 2, 0, 4, H);
    g.fillRect(0, H / 2 - 2, W, 4);
  });
const Win: React.FC<{ p: V3; lit: boolean; w?: number; h?: number }> = ({ p, lit, w = 0.62, h = 0.7 }) => (
  <group position={p}>
    <Bx s={[w + 0.1, h + 0.1, 0.05]} p={[0, 0, -0.01]} c="#f4ecd8" />
    <mesh geometry={geoOf(`win${w}|${h}`, () => new THREE.PlaneGeometry(w, h))} material={plastic("#ffffff", { rough: 0.3, map: winTex(lit), emissive: lit ? "#ffc070" : "#000000", ei: lit ? 1.1 : 0 })} position={[0, 0, 0.02]} />
  </group>
);
export const NightHouse: React.FC<{ p: V3; wall: string; roof: string; door: string; lit?: boolean[]; porch?: number }> = ({ p, wall, roof, door, lit = [true, false, true], porch = 1 }) => {
  const W = 4.0, H = 2.8, D = 3.2;
  const roofGeo = geoOf("roofPrism", () => {
    const sh = new THREE.Shape();
    sh.moveTo(-W / 2 - 0.3, 0);
    sh.lineTo(0, 1.5);
    sh.lineTo(W / 2 + 0.3, 0);
    sh.lineTo(-W / 2 - 0.3, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: D + 0.5, bevelEnabled: false });
    g.translate(0, 0, -(D + 0.5) / 2);
    return g;
  });
  return (
    <group position={p}>
      <Bx s={[W, H, D]} p={[0, H / 2, -D / 2]} c={wall} rough={0.8} round={0.04} tex={Math.round(p[0]) % 2 ? "brick" : "siding"} />
      <mesh geometry={roofGeo} material={plastic(roof, { rough: 0.7, flat: true, tex: "shingle" })} position={[0, H, -D / 2]} castShadow receiveShadow />
      <Bx s={[0.8, 1.5, 0.08]} p={[0.9, 0.75, 0.03]} c={door} />
      <mesh geometry={geoOf("knob", () => new THREE.SphereGeometry(0.035, 8, 6))} material={plastic("#ffd23a", { rough: 0.2 })} position={[1.18, 0.75, 0.09]} />
      <Win p={[-1.0, 1.25, 0.03]} lit={lit[0]} />
      <Win p={[-1.0, 2.25, 0.03]} lit={lit[1]} w={0.5} h={0.4} />
      <Win p={[0.9, 2.25, 0.03]} lit={lit[2]} w={0.5} h={0.4} />
      {/* porch: step, little roof, lamp beside the door */}
      <Bx s={[1.4, 0.16, 0.7]} p={[0.9, 0.08, 0.35]} c="#c8bca8" />
      <Bx s={[1.5, 0.08, 0.8]} p={[0.9, 1.75, 0.4]} c={roof} />
      <mesh geometry={geoOf("porchLamp", () => new THREE.BoxGeometry(0.12, 0.18, 0.12))} material={plastic("#fff0c0", { emissive: "#ffc060", ei: 0.3 + 2.4 * porch })} position={[0.3, 1.45, 0.1]} />
      {porch > 0 ? <Pool p={[0.6, 0, 0.9]} r={1.3} c="#ffb050" op={0.38 * porch} /> : null}
      <Blob p={[0, 0, 0.05]} sx={W + 0.6} sz={0.7} op={0.5} />
    </group>
  );
};
const Car: React.FC<{ p: V3; c: string }> = ({ p, c }) => (
  <group position={p}>
    <Bx s={[2.6, 0.6, 1.2]} p={[0, 0.55, 0]} c={c} rough={0.3} round={0.1} />
    <Bx s={[1.5, 0.5, 1.1]} p={[-0.15, 1.08, 0]} c={c} rough={0.3} round={0.12} />
    <Bx s={[1.36, 0.36, 1.12]} p={[-0.15, 1.1, 0]} c="#22304a" rough={0.1} round={0.06} />
    {[-0.85, 0.85].map((x) => [-0.6, 0.6].map((z) => <Cyl key={`${x}${z}`} r={0.26} h={0.2} p={[x, 0.26, z]} c="#1a1a22" rot={[Math.PI / 2, 0, 0]} seg={18} />))}
    {[-0.4, 0.4].map((z) => (
      <mesh key={z} geometry={geoOf("tail", () => new THREE.BoxGeometry(0.05, 0.1, 0.22))} material={plastic("#ff3030", { emissive: "#ff2020", ei: 0.8 })} position={[-1.31, 0.66, z]} />
    ))}
    <Blob p={[0, 0, 0]} sx={3.0} sz={1.6} op={0.6} />
  </group>
);
/** lamps / porch: one level for all, or one per lamp (STREET.lamps order) / per house (0..3, left to right);
 * lit: windows per house [down, up-left, up-right]; skip: house indices not drawn (draw your own there) */
export const NightStreet: React.FC<{ t: number; lamps?: number | number[]; porch?: number | number[]; lit?: boolean[][]; skip?: number[]; road?: string; car?: boolean; children?: React.ReactNode }> = ({ car = true, t, lamps = 1, porch = 1, lit, skip = [], road = "#2a2c34", children }) => {
  const lampOf = (i: number) => (Array.isArray(lamps) ? lamps[i] ?? 1 : lamps);
  const porchOf = (i: number) => (Array.isArray(porch) ? porch[i] ?? 1 : i === 2 ? 0 : porch);
  const houses: [string, string, string][] = [["#5a6a9a", "#2a2a44", "#8a3a3a"], ["#8a6a8a", "#3a2a3a", "#2a5a6a"], ["#5a8a8a", "#2a3a3a", "#8a6a2a"], ["#9a7a5a", "#3a2a24", "#3a4a8a"]];
  return (
    <>
      <Ground c="#2f4a2a" />
      <Blades tint="#5f6e50" strips={[[-9, 9, -6.8, -4.25, 330], [-8, 8, 4.25, 7.2, 480], [-8, 8, 7.2, 10.5, 170]]} />
      <mesh geometry={geoOf("roadV2", () => new THREE.PlaneGeometry(80, STREET.road.w))} material={plastic(road, { rough: 0.85, tex: "asphalt" })} position={[0, 0.005, STREET.road.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      {Array.from({ length: 20 }, (_, i) => (
        <mesh key={i} geometry={geoOf("dash", () => new THREE.PlaneGeometry(1.2, 0.12))} material={plastic("#e8d890", { rough: 0.6 })} position={[-38 + i * 4, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      ))}
      {[STREET.walkNear, STREET.walkFar].map((z) => (
        <group key={z}>
          <Bx s={[80, 0.12, 1.6]} p={[0, 0.06, z]} c="#8a8a94" rough={0.9} round={0.02} cast={false} tex="slab" />
          <Bx s={[80, 0.14, 0.14]} p={[0, 0.07, z - Math.sign(z) * 0.8]} c="#a8a8b0" cast={false} />
        </group>
      ))}
      {houses.map(([w, r, d], i) => (
        <group key={i}>
          {skip.includes(i) ? null : <NightHouse p={[-8 + i * 5.2 - 0.9, 0, STREET.houseZ + 0.7]} wall={w} roof={r} door={d} lit={lit?.[i] ?? [i !== 1, i % 2 === 0, i !== 2]} porch={porchOf(i)} />}
          <Bx s={[0.12, 1.0, 0.12]} p={[-8 + i * 5.2 - 2.6, 0.5, -4.4]} c="#7a5a3a" />
          <Bx s={[0.3, 0.26, 0.48]} p={[-8 + i * 5.2 - 2.6, 1.1, -4.4]} c={["#2a5ae0", "#e0402a", "#2aa060", "#e0b02a"][i]} round={0.06} />
        </group>
      ))}
      {STREET.lamps.map((p, i) => (
        <LampPost key={i} p={p} on={lampOf(i) * (i === 2 ? 1 : 0.95 + 0.05 * Math.sin(t * 13 + i))} light={i < 2} c="#24283a" />
      ))}
      {car ? <Car p={STREET.car} c="#3a7ad8" /> : null}
      <Bushes list={[[-10.5, -5.0, 1.0, "#1f4a26"], [-5.2, -5.1, 0.8, "#245028"], [0.1, -5.0, 0.9, "#1f4a26"], [5.3, -5.1, 0.8, "#245028"]]} />
      <Tree p={[-13, 0, -9]} s={1.3} seed={2} />
      <Tree p={[12, 0, -10]} s={1.4} kind="pine" seed={1} />
      {children}
      {/* the moon, big and low behind the houses */}
      <mesh geometry={geoOf("moonV2", () => new THREE.SphereGeometry(3, 32, 16))} material={plastic("#f4f0e0", { rough: 0.9, emissive: "#e8e4ff", ei: 1.4 })} position={[9, 14, -60]} />
    </>
  );
};

// ================================================================== HALLWAY
export const HALL = {
  w: 4.2, // wall to wall (x = +-2.1)
  h: 3.0,
  len: 18, // z from +3 to -15
  lockersL: -2.1 + 0.25, // locker fronts
  lockersR: 2.1 - 0.25,
  doors: [-2.5, -8.5] as number[], // classroom door centres (z), on the left wall
  sign: [0, 2.6, -14.9] as V3,
};
const tileTex = () =>
  canvasTexture("hallTiles", 512, 512, (g, W, H) => {
    const n = 8;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        g.fillStyle = (i + j) % 2 ? "#b8b2a8" : "#8a9ab8";
        g.fillRect((i * W) / n, (j * H) / n, W / n, H / n);
      }
    g.strokeStyle = "rgba(0,0,0,0.12)";
    g.lineWidth = 2;
    for (let i = 0; i <= n; i++) {
      g.beginPath(); g.moveTo((i * W) / n, 0); g.lineTo((i * W) / n, H); g.stroke();
      g.beginPath(); g.moveTo(0, (i * H) / n); g.lineTo(W, (i * H) / n); g.stroke();
    }
  });
const Locker: React.FC<{ p: V3; c: string; yaw: number; open?: number }> = ({ p, c, yaw, open = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <Bx s={[0.48, 1.9, 0.5]} p={[0, 0.95, -0.25]} c={c} rough={0.35} round={0.02} />
    <group position={[-0.23, 0, 0.005]} rotation={[0, -open * 1.6, 0]}>
      <Bx s={[0.46, 1.86, 0.03]} p={[0.23, 0.95, 0]} c={c} rough={0.3} round={0.01} />
      {[1.65, 1.58, 1.51].map((y) => <Bx key={y} s={[0.3, 0.025, 0.035]} p={[0.23, y, 0.012]} c="#1a1a22" cast={false} />)}
      <Bx s={[0.04, 0.16, 0.05]} p={[0.4, 1.0, 0.03]} c="#d8d8e0" />
    </group>
  </group>
);
const HallDoor: React.FC<{ z: number; c: string; label: string }> = ({ z, c, label }) => {
  const tex = canvasTexture(`doorLbl|${label}`, 256, 96, (g, W, H) => {
    g.fillStyle = "#fffaf0";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#1a1a28";
    g.font = "bold 56px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, W / 2, H / 2 + 4);
  });
  return (
    <group position={[-HALL.w / 2 + 0.01, 0, z]} rotation={[0, Math.PI / 2, 0]}>
      <Bx s={[1.2, 2.3, 0.08]} p={[0, 1.15, 0]} c="#e8e0d0" />
      <Bx s={[1.0, 2.15, 0.1]} p={[0, 1.08, 0.02]} c={c} rough={0.5} />
      <mesh geometry={geoOf("doorWin", () => new THREE.PlaneGeometry(0.3, 0.6))} material={plastic("#a8c8e8", { rough: 0.1, emissive: "#a8d0ff", ei: 0.35 })} position={[0.2, 1.5, 0.08]} />
      <mesh geometry={geoOf("doorLblPlane", () => new THREE.PlaneGeometry(0.5, 0.19))} material={plastic("#ffffff", { map: tex, rough: 0.6 })} position={[0, 2.42, 0.06]} />
      <Bx s={[0.08, 0.05, 0.1]} p={[-0.36, 1.05, 0.1]} c="#d8c040" />
    </group>
  );
};
export const Hallway: React.FC<{ t: number; flicker?: number; openLocker?: number }> = ({ t, flicker = 0, openLocker = 0 }) => {
  const W = HALL.w, H = HALL.h, Lz = HALL.len;
  const zc = 3 - Lz / 2;
  const wallC = "#a8c8b8";
  const lockerColors = ["#2a6ae0", "#2a6ae0", "#e0402a", "#2a6ae0", "#2a6ae0", "#ffb020"];
  // flicker: a deterministic stutter on the third panel
  const fl = flicker > 0 ? (Math.sin(t * 37) * Math.sin(t * 23.3) > 0.35 ? 1 - flicker : 1) : 1;
  return (
    <>
      <mesh geometry={geoOf("hallFloor", () => new THREE.PlaneGeometry(W, Lz))} material={plastic("#ffffff", { rough: 0.35, map: (() => { const tx = tileTex(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(2, 9); return tx; })() })} position={[0, 0, zc]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      <mesh geometry={geoOf("hallCeil", () => new THREE.PlaneGeometry(W, Lz))} material={plastic("#f0f0ea", { rough: 0.9 })} position={[0, H, zc]} rotation={[Math.PI / 2, 0, 0]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Bx s={[0.2, H, Lz]} p={[s * (W / 2 + 0.1), H / 2, zc]} c={wallC} rough={0.8} cast={false} />
          <Bx s={[0.04, 0.12, Lz]} p={[s * (W / 2 - 0.02), 0.06, zc]} c="#4a5a6a" cast={false} />
          {/* fake AO along the floor edge */}
          <Blob p={[s * (W / 2 - 0.15), 0, zc]} sx={0.6} sz={Lz} op={0.35} />
        </group>
      ))}
      {/* far wall with double doors and the exit sign */}
      <Bx s={[W, H, 0.2]} p={[0, H / 2, 3 - Lz - 0.1]} c={wallC} rough={0.8} cast={false} />
      {[-0.48, 0.48].map((x) => <Bx key={x} s={[0.9, 2.2, 0.08]} p={[x, 1.1, 3 - Lz + 0.02]} c="#4a6aa8" />)}
      <mesh geometry={geoOf("exitSign", () => new THREE.BoxGeometry(0.7, 0.24, 0.06))} material={plastic("#30e070", { emissive: "#30ff80", ei: 2.2 })} position={HALL.sign} />
      {/* right wall: lockers; left wall: lockers between the doors */}
      {Array.from({ length: 26 }, (_, i) => <Locker key={`r${i}`} p={[HALL.lockersR + 0.25, 0, 1.8 - i * 0.5]} c={lockerColors[i % 6]} yaw={-Math.PI / 2} open={i === 5 ? openLocker : 0} />)}
      {Array.from({ length: 26 }, (_, i) => {
        const z = 1.8 - i * 0.5;
        if (HALL.doors.some((d) => Math.abs(z - d) < 0.9)) return null;
        return <Locker key={`l${i}`} p={[HALL.lockersL - 0.25, 0, z]} c={lockerColors[(i + 3) % 6]} yaw={Math.PI / 2} />;
      })}
      {HALL.doors.map((z, i) => <HallDoor key={z} z={z} c={["#e0a030", "#3aa070"][i % 2]} label={["ROOM 4", "ROOM 7"][i % 2]} />)}
      {/* ceiling light panels */}
      {[1, -2.5, -6, -9.5, -13].map((z, i) => (
        <mesh key={z} geometry={geoOf("ceilPanel", () => new THREE.BoxGeometry(1.2, 0.05, 0.6))} material={plastic("#ffffff", { emissive: "#e8f4ff", ei: 2.0 * (i === 2 ? fl : 1) })} position={[0, H - 0.03, z]} />
      ))}
      <pointLight position={[0, H - 0.3, -2.5]} color="#e8f4ff" intensity={6} distance={9} decay={2} />
      <pointLight position={[0, H - 0.3, -9.5]} color="#e8f4ff" intensity={6 * fl} distance={9} decay={2} />
      {/* notice board on the right wall above the lockers */}
      <group position={[W / 2 - 0.02, 2.45, -4.0]} rotation={[0, -Math.PI / 2, 0]}>
        <Bx s={[1.6, 0.6, 0.04]} p={[0, 0, 0]} c="#b8864a" />
        {[[-0.5, 0.05, "#ffffff"], [-0.05, -0.08, "#ffe070"], [0.45, 0.06, "#8ad0ff"]].map(([x, y, c], k) => (
          <Bx key={k} s={[0.34, 0.36, 0.01]} p={[x as number, y as number, 0.03]} r={[0, 0, (k - 1) * 0.08]} c={c as string} cast={false} />
        ))}
      </group>
    </>
  );
};
