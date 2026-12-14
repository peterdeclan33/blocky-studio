// The sets of "In This Town, Everyone Grew on a Tree": one world. The street (x along the road, z = 0), a row of
// houses with a giant family tree in every front yard (babies in leafy pods hang from them), Max's yard (house 2,
// x = 0, with photo frames on ribbons and the broken top twig), and the schoolyard (its own place, far away).
// Everything sits on the ground at y = 0; trees are tall enough that the treetop shots see the whole town below.
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Tree } from "../blocky/World";
import { NightHouse } from "../library/places";
import { textTex } from "../library/props";

export const Bx: React.FC<{ s: V3; p: V3; c: string; r?: V3; rough?: number; e?: number; round?: number; cast?: boolean }> = ({ s, p, c, r, rough = 0.6, e = 0, round, cast = true }) => (
  <mesh geometry={rbox(s[0], s[1], s[2], round ?? Math.min(0.03, Math.min(...s) * 0.2))} material={plastic(c, { rough, emissive: e ? c : undefined, ei: e })} position={p} rotation={r} castShadow={cast} receiveShadow />
);
export const Cyl: React.FC<{ r: number; r2?: number; h: number; p: V3; c: string; rot?: V3; seg?: number; e?: number; rough?: number }> = ({ r, r2, h, p, c, rot, seg = 12, e = 0, rough = 0.6 }) => (
  <mesh geometry={geoOf(`cyl${r}|${r2 ?? r}|${h}|${seg}`, () => new THREE.CylinderGeometry(r, r2 ?? r, h, seg))} material={plastic(c, { rough, emissive: e ? c : undefined, ei: e })} position={p} rotation={rot} castShadow receiveShadow />
);
const Ball: React.FC<{ r: number; p: V3; c: string; s?: V3; e?: number; rough?: number; seg?: number; flat?: boolean }> = ({ r, p, c, s, e = 0, rough = 0.7, seg = 16, flat = false }) => (
  <mesh geometry={geoOf(`ball${r}|${seg}`, () => new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.66)))} material={plastic(c, { rough, flat, emissive: e ? c : undefined, ei: e })} position={p} scale={s} castShadow receiveShadow />
);

// ------------------------------------------------------------------ layout
export const TOWN = {
  houseZ: -12.5, // front walls of the house row
  treeZ: -7.6, // family trees, mid front yard
  xs: [-18, -9, 0, 9, 18], // house / tree x; 2 = Max's
  home: 2,
  walkNear: 3.4,
  walkFar: -3.4,
};
/** a branch of a family tree (local to the tree, before its scale) */
export const TREE = {
  trunkH: 4.6,
  low: 2.75, // the low limbs (pods / frames hang below them)
  canopy: [0, 6.1, 0] as V3,
  canopyR: 2.6,
  top: [2.15, 7.25, 0.35] as V3, // the top limb Max sits on (it sticks out of the leaves)
  twig: [3.35, 7.3, 0.35] as V3, // the broken twig with his name tag at the limb's end
  frames: [[-1.55, 2.12, 1.05], [-0.5, 2.0, 1.2], [0.55, 2.08, 1.15]] as V3[], // Mom, Dad, sister
  empty: [1.55, 2.2, 1.0] as V3, // the empty ribbon
};

// ------------------------------------------------------------------ small props
const podBody = () => geoOf("podBody", () => new THREE.SphereGeometry(0.3, 18, 14));
/** a leafy pod with a baby face peeking out (ripe: glows warm, swells) */
export const Pod: React.FC<{ p: V3; ripe?: number; stem?: number; spin?: number; baby?: boolean; s?: number }> = ({ p, ripe = 0, stem = 0.35, spin = 0, baby = true, s = 1 }) => {
  const green = ripe > 0.5 ? "#9ad83a" : "#4fa83a";
  return (
    <group position={p} rotation={[0, spin, 0]} scale={s * (1 + 0.18 * ripe)}>
      <Cyl r={0.018} h={stem} p={[0, stem / 2 + 0.32, 0]} c="#5a3a1a" seg={5} />
      <mesh geometry={podBody()} material={plastic(green, { rough: 0.55, emissive: ripe ? "#d8ff60" : undefined, ei: 0.35 * ripe })} scale={[0.92, 1.25, 0.85]} castShadow receiveShadow />
      {/* two leaves wrapped around it, parted at the front */}
      {[-1, 1].map((k) => (
        <mesh key={k} geometry={geoOf("podLeaf", () => new THREE.SphereGeometry(0.3, 14, 10))} material={plastic(k < 0 ? "#2f8a2a" : "#38962e", { rough: 0.6 })} position={[k * 0.13, 0.02, 0.07]} rotation={[0, k * 0.5, k * 0.18]} scale={[0.55, 1.32, 0.62]} castShadow />
      ))}
      <mesh geometry={geoOf("podTip", () => new THREE.ConeGeometry(0.08, 0.2, 8))} material={plastic("#2f8a2a", { rough: 0.6 })} position={[0, -0.42, 0]} rotation={[Math.PI, 0, 0]} />
      {baby ? (
        <group position={[0, 0.02, 0.2]}>
          <mesh geometry={rbox(0.24, 0.22, 0.14, 0.05)} material={plastic("#f0c8a0", { rough: 0.5 })} />
          {[-1, 1].map((k) => (
            <group key={k}>
              <mesh geometry={geoOf("babyEye", () => new THREE.SphereGeometry(0.024, 10, 8))} material={plastic("#1a1420", { rough: 0.3 })} position={[k * 0.055, 0.02, 0.07]} scale={[1, 1.25, 0.5]} />
              <mesh geometry={geoOf("babyCheek", () => new THREE.SphereGeometry(0.025, 8, 6))} material={plastic("#ff8a9a", { rough: 0.6 })} position={[k * 0.08, -0.035, 0.066]} scale={[1, 0.6, 0.3]} />
            </group>
          ))}
          <mesh geometry={geoOf("babyMouth", () => new THREE.TorusGeometry(0.022, 0.007, 6, 12, Math.PI))} material={plastic("#6a2a2a", { rough: 0.5 })} position={[0, -0.04, 0.071]} rotation={[0, 0, Math.PI]} />
          <mesh geometry={geoOf("babyLeaf", () => new THREE.SphereGeometry(0.05, 10, 8))} material={plastic("#6ad84a", { rough: 0.6 })} position={[0.02, 0.14, 0]} scale={[0.6, 1.4, 0.25]} rotation={[0, 0, -0.4]} />
        </group>
      ) : null}
    </group>
  );
};

/** a baby photo in a frame on a ribbon (who: label on the photo) */
const photoTex = (who: string, skin: string) =>
  canvasTexture(`photo|${who}`, 256, 300, (g, W, H) => {
    g.fillStyle = "#bfe4ff";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#7ac85a";
    g.fillRect(0, H * 0.72, W, H * 0.28);
    g.fillStyle = "#3f9a30";
    g.beginPath();
    g.ellipse(W / 2, H * 0.48, W * 0.3, H * 0.3, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = skin;
    g.beginPath();
    g.ellipse(W / 2, H * 0.47, W * 0.15, H * 0.12, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1a1420";
    for (const k of [-1, 1]) {
      g.beginPath();
      g.ellipse(W / 2 + k * 14, H * 0.45, 5, 7, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "#6ad84a";
    g.beginPath();
    g.ellipse(W / 2 + 6, H * 0.3, 8, 18, -0.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#3a2a2a";
    g.font = "bold 40px Poppins, sans-serif";
    g.textAlign = "center";
    g.fillText(who, W / 2, H * 0.94);
  });
export const Frame: React.FC<{ p: V3; who?: string; skin?: string; turn?: number; ribbon?: number }> = ({ p, who, skin = "#f0c8a0", turn = 0, ribbon = 0.62 }) => (
  <group position={p}>
    <Cyl r={0.012} h={ribbon} p={[0, ribbon / 2, 0]} c="#e8304a" seg={4} />
    {who ? (
      <group rotation={[0, turn, 0]}>
        <Bx s={[0.5, 0.58, 0.05]} p={[0, -0.27, 0]} c="#c8903a" round={0.02} />
        <mesh geometry={geoOf("photoPlane", () => new THREE.PlaneGeometry(0.4, 0.47))} material={plastic("#ffffff", { rough: 0.5, map: photoTex(who, skin) })} position={[0, -0.27, 0.027]} />
        <mesh geometry={geoOf("photoPlane", () => new THREE.PlaneGeometry(0.4, 0.47))} material={plastic("#ffffff", { rough: 0.5, map: photoTex(who, skin) })} position={[0, -0.27, -0.027]} rotation={[0, Math.PI, 0]} />
      </group>
    ) : (
      <mesh geometry={geoOf("ribbonBow", () => new THREE.TorusGeometry(0.04, 0.012, 6, 10))} material={plastic("#e8304a", { rough: 0.5 })} position={[0, -0.02, 0]} />
    )}
  </group>
);

const tagTex = (name: string) => textTex(`twigtag|${name}`, [name], { w: 256, h: 128, bg: "#d8a868", fg: "#3a2210", px: 64 });
/** the broken twig at the end of the top limb, a little wooden name tag tied to it */
export const Twig: React.FC<{ p: V3; name?: string; swing?: number }> = ({ p, name = "MAX", swing = 0 }) => (
  <group position={p}>
    <Cyl r={0.035} r2={0.05} h={0.34} p={[0.05, 0.12, 0]} rot={[0, 0, -0.5]} c="#6a3f22" seg={6} />
    {/* the snapped end: lighter wood */}
    <Cyl r={0.037} h={0.02} p={[0.13, 0.28, 0]} rot={[0, 0, -0.5]} c="#e8c890" seg={6} />
    <group position={[0.1, 0.22, 0.02]} rotation={[0, 0, swing]}>
      <Cyl r={0.006} h={0.16} p={[0, -0.08, 0]} c="#e8e0c8" seg={4} />
      <mesh geometry={rbox(0.24, 0.12, 0.02, 0.02)} material={plastic("#d8a868", { rough: 0.8, map: tagTex(name) })} position={[0, -0.21, 0]} castShadow />
    </group>
  </group>
);

const signTex = (name: string) => textTex(`famsign|${name}`, [name], { w: 320, h: 120, bg: "#f4ecd8", fg: "#3a2a1a", px: 56 });
/** a giant family tree. pods: [x, y, z, ripe] local; frames on Max's tree; topLimb: the limb + twig at the top */
export const FamilyTree: React.FC<{ p: V3; s?: number; seed?: number; name?: string; pods?: [number, number, number, number][]; frames?: { turn: number[]; hide?: boolean }; topLimb?: boolean; sway?: number; autumn?: boolean; twigName?: string; podHide?: number }> = ({ p, s = 1, seed = 0, name, pods = [], frames, topLimb = false, sway = 0, autumn = false, twigName = "MAX", podHide = -1 }) => {
  const bark = "#6a3f22", barkD = "#55321a";
  const leafA = autumn ? "#e8802a" : "#3f9a30", leafB = autumn ? "#d8602a" : "#348a2a", leafC = autumn ? "#f0a030" : "#4aae36";
  const lobe = geoOf("lobe", () => new THREE.IcosahedronGeometry(1, 1));
  const C = TREE.canopy;
  return (
    <group position={p} scale={s}>
      <Blob p={[0, 0, 0]} sx={4.2} sz={4.2} op={0.55} />
      {/* roots */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Cyl key={i} r={0.12} r2={0.22} h={0.9} p={[Math.sin(i * 1.3 + seed) * 0.55, 0.12, Math.cos(i * 1.3 + seed) * 0.55]} rot={[Math.cos(i * 1.3 + seed) * 1.2, 0, -Math.sin(i * 1.3 + seed) * 1.2]} c={barkD} seg={6} />
      ))}
      <group rotation={[0, 0, sway * 0.03]}>
        <Cyl r={0.42} r2={0.62} h={TREE.trunkH} p={[0, TREE.trunkH / 2, 0]} c={bark} seg={9} rough={0.85} />
        {/* bark grooves */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Bx key={i} s={[0.06, 2.6, 0.06]} p={[Math.sin(i * 1.05) * 0.5, 1.6 + (i % 2) * 0.5, Math.cos(i * 1.05) * 0.5]} c={barkD} cast={false} />
        ))}
        {/* the low limbs: left and right, frames / pods hang under them */}
        <Cyl r={0.14} r2={0.22} h={2.4} p={[-1.1, TREE.low + 0.35, 0.45]} rot={[0.35, 0, 1.15]} c={bark} seg={7} />
        <Cyl r={0.14} r2={0.22} h={2.4} p={[1.1, TREE.low + 0.4, 0.45]} rot={[0.35, 0, -1.15]} c={bark} seg={7} />
        <Cyl r={0.12} r2={0.2} h={2.0} p={[0.2, TREE.low + 0.6, -0.9]} rot={[-1.0, 0, -0.2]} c={bark} seg={7} />
        {/* the canopy: a big lumpy cloud of leaves with lower lobes over the limbs */}
        <group rotation={[0, 0, sway * 0.05]} position={[0, 0, 0]}>
          <mesh geometry={lobe} material={plastic(leafA, { rough: 0.8, flat: true })} position={C} scale={TREE.canopyR} rotation={[0, seed, 0]} castShadow receiveShadow />
          {([[-1.9, -0.9, 0.5, 1.5, leafB], [1.9, -0.8, 0.4, 1.55, leafC], [0.2, -1.1, 1.4, 1.4, leafC], [-0.6, 1.4, -0.3, 1.5, leafC], [1.0, 1.2, 0.8, 1.2, leafB], [-1.2, -0.4, -1.4, 1.5, leafB], [0.9, -0.6, -1.5, 1.4, leafA]] as [number, number, number, number, string][]).map(([x, y, z, r, c], i) => (
            <mesh key={i} geometry={lobe} material={plastic(c, { rough: 0.8, flat: true })} position={[C[0] + x, C[1] + y, C[2] + z]} scale={r} rotation={[i, seed + i * 0.7, 0]} castShadow receiveShadow />
          ))}
          {topLimb ? (
            <group>
              <Cyl r={0.09} r2={0.15} h={1.7} p={[(TREE.top[0] + 1.05) / 2 + 0.2, TREE.top[1] - 0.12, TREE.top[2]]} rot={[0, 0, Math.PI / 2 - 0.12]} c={bark} seg={7} />
              <Twig p={[TREE.twig[0] - 0.15, TREE.twig[1] - 0.2, TREE.twig[2]]} name={twigName} swing={0.08 * Math.sin(sway * 3)} />
            </group>
          ) : null}
        </group>
        {pods.map(([x, y, z, ripe], i) => (i === podHide ? null : <Pod key={i} p={[x, y, z]} ripe={ripe} spin={Math.sin(i * 2.1 + seed) * 0.3} stem={TREE.low - y + 0.05} />))}
        {frames && !frames.hide ? (
          <>
            {TREE.frames.map((f, i) => (
              <Frame key={i} p={[f[0], f[1], f[2]]} who={["MOM", "DAD", "LILY"][i]} skin={["#d8a070", "#d8a070", "#f0c8a0"][i]} turn={frames.turn[i] ?? 0} ribbon={TREE.low + 0.55 - f[1]} />
            ))}
            <Frame p={TREE.empty} ribbon={TREE.low + 0.6 - TREE.empty[1]} />
          </>
        ) : null}
      </group>
      {name ? <mesh geometry={geoOf("famSignPlane", () => new THREE.PlaneGeometry(0.72, 0.27))} material={plastic("#ffffff", { rough: 0.6, map: signTex(name) })} position={[0, 1.45, 0.64]} rotation={[-0.08, 0, 0]} /> : null}
    </group>
  );
};

/** a simple wooden step ladder (A-frame) */
export const Ladder: React.FC<{ p: V3; yaw?: number; h?: number }> = ({ p, yaw = 0, h = 1.6 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[-1, 1].map((k) => (
      <group key={k} rotation={[k * 0.2, 0, 0]} position={[0, 0, 0]}>
        {[-0.25, 0.25].map((x) => <Bx key={x} s={[0.05, h, 0.05]} p={[x, h / 2, 0]} c="#c8a060" />)}
        {k < 0 ? [0.4, 0.8, 1.2].map((y) => <Bx key={y} s={[0.5, 0.04, 0.12]} p={[0, y, 0]} c="#b08a50" />) : null}
      </group>
    ))}
    <Bx s={[0.56, 0.06, 0.3]} p={[0, h - 0.02, 0]} c="#b08a50" />
  </group>
);
/** a wicker basket (held in two hands or set down) */
export const Basket: React.FC<{ full?: boolean }> = ({ full = false }) => (
  <group>
    <Cyl r={0.26} r2={0.2} h={0.2} p={[0, 0, 0]} c="#c8903a" seg={14} rough={0.9} />
    <mesh geometry={geoOf("basketHandle", () => new THREE.TorusGeometry(0.2, 0.018, 6, 16, Math.PI))} material={plastic("#a8702a", { rough: 0.9 })} position={[0, 0.1, 0]} />
    {full ? <Pod p={[0, 0.25, 0]} s={0.8} stem={0.01} /> : null}
  </group>
);
export const Shovel: React.FC = () => (
  <group rotation={[0.2, 0, 0]}>
    <Cyl r={0.018} h={0.7} p={[0, 0.0, 0]} c="#e8c040" seg={6} />
    <Bx s={[0.16, 0.2, 0.03]} p={[0, -0.42, 0]} c="#2f8ae8" round={0.02} />
  </group>
);
export const WateringCan: React.FC<{ tip?: number; t?: number }> = ({ tip = 0, t = 0 }) => (
  <group rotation={[0, 0, -tip * 0.9]}>
    <Cyl r={0.12} h={0.2} p={[0, 0, 0]} c="#3fbf5a" seg={14} rough={0.4} />
    <Cyl r={0.02} r2={0.03} h={0.3} p={[0.18, 0.06, 0]} rot={[0, 0, -1.0]} c="#3fbf5a" seg={8} />
    <mesh geometry={geoOf("canHandle", () => new THREE.TorusGeometry(0.08, 0.015, 6, 12, Math.PI))} material={plastic("#2a9a44", { rough: 0.5 })} position={[-0.05, 0.12, 0]} />
    {tip > 0.5
      ? Array.from({ length: 8 }, (_, i) => {
          const u = (t * 2.2 + i / 8) % 1;
          return <Ball key={i} r={0.018} p={[0.32 + u * 0.08, 0.16 - u * 0.75, (i % 3 - 1) * 0.03]} c="#9ad8ff" e={0.3} rough={0.1} seg={6} />;
        })
      : null}
  </group>
);
/** a hole in the lawn with a dirt mound beside it */
export const Hole: React.FC<{ p: V3; depth?: number }> = ({ p, depth = 1 }) => (
  <group position={p}>
    <mesh geometry={geoOf("holeDisc", () => new THREE.CircleGeometry(0.42, 20))} material={plastic("#3a2414", { rough: 1 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow />
    <mesh geometry={geoOf("holeIn", () => new THREE.CircleGeometry(0.32, 20))} material={plastic("#1a0e08", { rough: 1 })} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0]} />
    <Ball r={0.4} p={[0.75, 0, 0.1]} s={[1, 0.45 * depth, 0.8]} c="#5a3a20" rough={1} seg={10} flat />
    <Ball r={0.2} p={[0.55, 0, 0.45]} s={[1, 0.4 * depth, 1]} c="#6a4428" rough={1} seg={8} flat />
  </group>
);
/** a little dog: boxy body, floppy ears, wagging tail; leg: back leg lift (0..1) */
export const Dog: React.FC<{ p: V3; yaw?: number; t: number; leg?: number; walk?: number }> = ({ p, yaw = 0, t, leg = 0, walk = 0 }) => {
  const c = "#e8c08a", d = "#a8703a";
  const ph = Math.sin(t * 14) * 0.35 * walk;
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Bx s={[0.26, 0.22, 0.48]} p={[0, 0.32, 0]} c={c} round={0.08} />
      <Bx s={[0.24, 0.22, 0.24]} p={[0, 0.5, 0.3]} c={c} round={0.08} />
      <Bx s={[0.12, 0.1, 0.1]} p={[0, 0.46, 0.45]} c="#f4dcb8" round={0.04} />
      <Ball r={0.03} p={[0, 0.5, 0.5]} c="#1a1a1a" seg={8} />
      {[-1, 1].map((k) => (
        <group key={k}>
          <Ball r={0.025} p={[k * 0.06, 0.56, 0.42]} c="#1a1420" seg={8} rough={0.2} />
          <Bx s={[0.05, 0.16, 0.1]} p={[k * 0.14, 0.52, 0.28]} r={[0, 0, k * 0.2]} c={d} round={0.02} />
        </group>
      ))}
      {[[-0.08, 0.16, ph], [0.08, 0.16, -ph], [-0.08, -0.16, -ph], [0.08, -0.16, ph]].map(([x, z, a], i) => (
        <group key={i} position={[x, 0.24, z]} rotation={[a, 0, i === 3 ? -leg * 1.2 : 0]}>
          <Bx s={[0.07, 0.24, 0.07]} p={[0, -0.12, 0]} c={c} round={0.02} />
        </group>
      ))}
      <group position={[0, 0.42, -0.24]} rotation={[-0.7, Math.sin(t * 18) * 0.5, 0]}>
        <Bx s={[0.04, 0.18, 0.04]} p={[0, 0.09, 0]} c={d} round={0.015} />
      </group>
      <Blob p={[0, 0, 0]} sx={0.5} sz={0.7} op={0.5} />
    </group>
  );
};
/** a round little bird; flap 0..1 */
export const Bird: React.FC<{ p: V3; yaw?: number; flap?: number; t?: number; c?: string }> = ({ p, yaw = 0, flap = 0, t = 0, c = "#3a8ae8" }) => {
  const w = flap * Math.sin(t * 40) * 0.9;
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <Ball r={0.07} p={[0, 0, 0]} c={c} s={[0.9, 0.9, 1.1]} seg={12} />
      <Ball r={0.045} p={[0, 0.06, 0.06]} c={c} seg={10} />
      <Ball r={0.034} p={[0, 0.0, 0.025]} c="#ff8a6a" s={[1, 1, 0.5]} seg={8} />
      <mesh geometry={geoOf("beak", () => new THREE.ConeGeometry(0.014, 0.04, 6))} material={plastic("#ffb020", { rough: 0.4 })} position={[0, 0.055, 0.115]} rotation={[Math.PI / 2, 0, 0]} />
      {[-1, 1].map((k) => (
        <group key={k}>
          <Ball r={0.011} p={[k * 0.025, 0.075, 0.095]} c="#1a1420" seg={6} rough={0.2} />
          <group position={[k * 0.06, 0.01, 0]} rotation={[0, 0, k * (0.3 + w)]}>
            <Bx s={[0.1, 0.02, 0.08]} p={[k * 0.04, 0, 0]} c="#2a6ac8" round={0.008} />
          </group>
        </group>
      ))}
      <Bx s={[0.05, 0.015, 0.08]} p={[0, 0.0, -0.09]} r={[0.4, 0, 0]} c="#2a6ac8" round={0.006} />
    </group>
  );
};
/** a twig nest (sits on a head or a branch) */
export const Nest: React.FC<{ p: V3; eggs?: number }> = ({ p, eggs = 0 }) => (
  <group position={p}>
    <mesh geometry={geoOf("nestRing", () => new THREE.TorusGeometry(0.13, 0.055, 8, 18))} material={plastic("#8a5a2a", { rough: 1, flat: true })} rotation={[Math.PI / 2, 0, 0]} castShadow />
    <Cyl r={0.12} h={0.04} p={[0, -0.03, 0]} c="#6a4220" seg={14} rough={1} />
    {Array.from({ length: 10 }, (_, i) => (
      <Bx key={i} s={[0.24, 0.012, 0.012]} p={[Math.cos(i) * 0.12, 0.02, Math.sin(i) * 0.12]} r={[0, i * 0.9, 0.3]} c="#a8783a" rough={1} />
    ))}
    {Array.from({ length: eggs }, (_, i) => <Ball key={i} r={0.03} p={[(i - 0.5) * 0.06, 0.01, 0]} s={[1, 1.25, 1]} c="#bfe8ff" seg={8} />)}
  </group>
);

// ------------------------------------------------------------------ the street with the family trees
const GRASS = "#5a9a34";
const lawnTex = () =>
  canvasTexture("lawnTT", 512, 512, (g, W, H) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1, y = (Math.sin(i * 78.233) * 12345.678) % 1;
      g.fillStyle = i % 3 ? "rgba(40,90,20,0.10)" : "rgba(255,255,200,0.10)";
      g.fillRect(Math.abs(x) * W, Math.abs(y) * H, 3, 7);
    }
  });
const Lawn: React.FC = () => {
  const tex = lawnTex();
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(30, 30);
  return <mesh geometry={geoOf("lawnTT", () => new THREE.CircleGeometry(90, 64))} material={plastic(GRASS, { rough: 0.95, map: tex })} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />;
};
const HOUSES: [string, string, string][] = [["#e8d8b8", "#a83a2a", "#2a5a8a"], ["#a8c8e0", "#3a4a6a", "#c83a3a"], ["#f4e4c0", "#4a6a3a", "#c8402a"], ["#e0b8c8", "#5a3a5a", "#2a7a5a"], ["#c8e0b0", "#7a4a2a", "#3a5ac8"]];
const FAMILIES = ["THE OAKS", "THE ASHES", "THE PINES", "THE ELMS", "THE BIRCHES"];
/** pods per family tree [x, y, z, ripe] (local) */
export const PODS: [number, number, number, number][][] = [
  [[-1.6, 2.1, 0.7, 0], [1.4, 2.2, 0.8, 0]],
  [[-1.5, 2.15, 0.85, 0], [1.2, 2.0, 0.9, 0.0], [0.3, 2.3, -1.2, 0]],
  [],
  [[-1.3, 2.05, 0.95, 0], [1.55, 2.2, 0.7, 0]],
  [[-1.5, 2.1, 0.8, 0], [1.3, 2.15, 0.85, 0]],
];
export type TreeState = { sway?: number; autumn?: boolean; ripe?: number; podPicked?: boolean; frameTurn?: number[]; framesHide?: boolean };
/** the house row, the yards and their family trees. home: Max's yard extras (frames, top limb) */
export const TreeStreet: React.FC<{ t: number; st?: TreeState; children?: React.ReactNode; night?: boolean }> = ({ t, st = {}, children, night = false }) => (
  <>
    <Lawn />
    <mesh geometry={geoOf("roadTT", () => new THREE.PlaneGeometry(120, 5))} material={plastic("#55586a", { rough: 0.85 })} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    {Array.from({ length: 24 }, (_, i) => (
      <mesh key={i} geometry={geoOf("dashTT", () => new THREE.PlaneGeometry(1.2, 0.12))} material={plastic("#f0e0a0", { rough: 0.6 })} position={[-58 + i * 5, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} />
    ))}
    {[TOWN.walkNear, TOWN.walkFar].map((z) => (
      <group key={z}>
        <Bx s={[120, 0.12, 1.6]} p={[0, 0.06, z]} c="#b8b4ac" rough={0.9} round={0.02} cast={false} />
        <Bx s={[120, 0.14, 0.14]} p={[0, 0.07, z - Math.sign(z) * 0.8]} c="#d0ccc4" cast={false} />
      </group>
    ))}
    {TOWN.xs.map((x, i) => (
      <group key={i}>
        <NightHouse p={[x + 1.2, 0, TOWN.houseZ]} wall={HOUSES[i][0]} roof={HOUSES[i][1]} door={HOUSES[i][2]} lit={night ? [i === 2 ? (st.sway ?? 0) < 0.5 : false, false, false] : [false, false, false]} porch={night && i === 2 ? 0.4 : 0} />
        {/* the front path from the sidewalk to the porch */}
        <Bx s={[1.0, 0.03, 8.2]} p={[x + 2.1, 0.015, (TOWN.walkFar - 0.8 + TOWN.houseZ) / 2]} c="#d8d0c0" cast={false} round={0.01} />
        <FamilyTree
          p={[x - 1.2, 0, TOWN.treeZ]}
          s={1}
          seed={i * 1.7}
          name={i === TOWN.home ? "THE ROOTS" : FAMILIES[i]}
          pods={i === 1 ? PODS[1].map((q, k) => (k === 1 ? [q[0], q[1], q[2], st.ripe ?? 0] : q)) : PODS[i]}
          podHide={i === 1 && st.podPicked ? 1 : -1}
          frames={i === TOWN.home ? { turn: st.frameTurn ?? [0.3 * Math.sin(t * 1.3), 0.3 * Math.sin(t * 1.1 + 1), 0.3 * Math.sin(t * 1.4 + 2)], hide: st.framesHide } : undefined}
          topLimb={i === TOWN.home}
          sway={i === TOWN.home ? st.sway ?? Math.sin(t * 0.8) * 0.3 : Math.sin(t * 0.7 + i) * 0.3}
          autumn={st.autumn}
        />
        {/* a low hedge along the sidewalk with a gap for the path */}
        <Bx s={[3.2, 0.5, 0.45]} p={[x - 1.6, 0.25, TOWN.walkFar - 1.3]} c="#3f8a2a" round={0.15} />
        <Bx s={[3.6, 0.5, 0.45]} p={[x + 4.65, 0.25, TOWN.walkFar - 1.3]} c="#3f8a2a" round={0.15} />
        {/* a mailbox */}
        <Bx s={[0.1, 1.0, 0.1]} p={[x + 3.1, 0.5, TOWN.walkFar - 1.0]} c="#7a5a3a" />
        <Bx s={[0.26, 0.24, 0.42]} p={[x + 3.1, 1.1, TOWN.walkFar - 1.0]} c={["#2a5ae0", "#e0402a", "#2aa060", "#e0b02a", "#8a4fd8"][i]} round={0.06} />
      </group>
    ))}
    {/* the near side: lawn, a few normal trees and a picket fence (the treetop shots look over it) */}
    {[-22, -12, 6, 15, 26].map((x, i) => <Tree key={i} p={[x, 0, 10 + (i % 2) * 3]} s={1.4} seed={i} />)}
    {Array.from({ length: 30 }, (_, i) => <Bx key={i} s={[0.1, 0.8, 0.06]} p={[-30 + i * 2, 0.4, 5.0]} c="#f4f0e8" cast={false} />)}
    <Bx s={[60, 0.08, 0.05]} p={[0, 0.6, 5.0]} c="#f4f0e8" cast={false} />
    {/* far hills */}
    {[[-40, -60, 22], [10, -70, 30], [55, -55, 20]].map(([x, z, r], i) => (
      <mesh key={i} geometry={geoOf("hill", () => new THREE.SphereGeometry(1, 24, 12))} material={plastic(i % 2 ? "#4a8a3a" : "#5a9a44", { rough: 0.95 })} position={[x, -r * 0.55, z]} scale={[r * 1.6, r, r]} />
    ))}
    {children}
  </>
);

// ------------------------------------------------------------------ the schoolyard
export const SCHOOL = { wallZ: -9, row: { z: -1.0, x0: -3.9, dx: 1.3 } };
const schoolSign = () => textTex("schoolSignTT", ["TREETOWN ELEMENTARY"], { w: 1024, h: 128, bg: "#2a5a3a", fg: "#ffffff", px: 78 });
export const Schoolyard: React.FC<{ t: number; autumn?: boolean; sun?: number; children?: React.ReactNode }> = ({ t, autumn = false, sun = 0, children }) => (
  <>
    <Lawn />
    {/* the school: a long brick front with big windows and a door */}
    <group position={[0, 0, SCHOOL.wallZ]}>
      <Bx s={[22, 5.2, 4]} p={[0, 2.6, -2]} c="#c8603a" rough={0.85} round={0.05} />
      <Bx s={[22.6, 0.35, 4.6]} p={[0, 5.3, -2]} c="#e8dcc8" />
      {[-9, -6.5, -4, 4, 6.5, 9].map((x) => [1.7, 3.8].map((y) => (
        <group key={`${x}${y}`}>
          <Bx s={[1.6, 1.3, 0.06]} p={[x, y, 0.02]} c="#f4ecd8" />
          <Bx s={[1.4, 1.1, 0.05]} p={[x, y, 0.05]} c="#8ac8f0" rough={0.15} />
          <Bx s={[0.06, 1.1, 0.06]} p={[x, y, 0.08]} c="#f4ecd8" />
        </group>
      )))}
      <Bx s={[2.6, 2.6, 0.1]} p={[0, 1.3, 0.04]} c="#2a5a8a" />
      <Bx s={[0.06, 2.6, 0.12]} p={[0, 1.3, 0.1]} c="#1a3a5a" />
      <Bx s={[3.6, 0.2, 1.4]} p={[0, 0.1, 0.7]} c="#d8d0c0" />
      <mesh geometry={geoOf("schoolSignPlane", () => new THREE.PlaneGeometry(6, 0.75))} material={plastic("#ffffff", { rough: 0.5, map: schoolSign() })} position={[0, 3.0, 0.08]} />
    </group>
    {/* the flag pole and a few schoolyard trees (normal ones: it's a school, not a family) */}
    <Cyl r={0.06} h={7} p={[-7, 3.5, -5]} c="#c8c8d0" seg={10} />
    <Bx s={[1.2, 0.7, 0.02]} p={[-6.35, 6.4, -5]} c="#3a8ae8" />
    {[[-12, -3], [12, -4], [-14, 6], [14, 5]].map(([x, z], i) => (
      <FamilyTree key={i} p={[x, 0, z]} s={0.8} seed={i * 2.3} autumn={autumn} sway={Math.sin(t * 0.7 + i) * 0.3} />
    ))}
    {/* the path to the door and a bench */}
    <Bx s={[3, 0.03, 9]} p={[0, 0.015, -4.0]} c="#d8d0c0" cast={false} />
    <Bx s={[1.8, 0.08, 0.45]} p={[4.5, 0.45, -4.5]} c="#b8743a" />
    {[-0.75, 0.75].map((x) => <Bx key={x} s={[0.08, 0.45, 0.4]} p={[4.5 + x, 0.22, -4.5]} c="#5a4a3a" />)}
    {/* the noon sun, big in the sky behind the class (only the lunch shots look up at it) */}
    {sun > 0 ? (
      <group>
        <mesh geometry={geoOf("bigSun", () => new THREE.SphereGeometry(6, 32, 16))} material={plastic("#fff4c0", { emissive: "#ffe890", ei: 2.6 * sun })} position={[0, 30, 60]} />
      </group>
    ) : null}
    {autumn ? Array.from({ length: 26 }, (_, i) => {
      const u = (t * 0.18 + i / 26) % 1;
      return <mesh key={i} geometry={geoOf("fallLeaf", () => new THREE.SphereGeometry(0.07, 8, 6))} material={plastic(i % 2 ? "#ff8a1f" : "#e8602a", { rough: 0.6 })} position={[-6 + ((i * 7.3) % 12), 5 - u * 5, -3 + ((i * 3.1) % 7)]} scale={[1, 0.2, 1.5]} rotation={[t * 2 + i, i, t + i]} />;
    }) : null}
    {children}
  </>
);

// ------------------------------------------------------------------ weather
export const Rain: React.FC<{ t: number; c: V3 }> = ({ t, c }) => (
  <group>
    {Array.from({ length: 160 }, (_, i) => {
      const h = (n: number) => { const x = Math.sin(n * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };
      const y = 9 - ((t * 14 * (0.8 + 0.4 * h(1)) + h(2) * 9) % 9);
      return <mesh key={i} geometry={geoOf("drop", () => new THREE.BoxGeometry(0.012, 0.5, 0.012))} material={plastic("#b8c8e8", { rough: 0.2, emissive: "#8aa0d0", ei: 0.4 })} position={[c[0] + (h(3) - 0.5) * 14, y, c[2] + (h(4) - 0.5) * 10]} rotation={[0, 0, 0.18]} />;
    })}
  </group>
);
export const Moon: React.FC<{ p: V3 }> = ({ p }) => <mesh geometry={geoOf("moonTT", () => new THREE.SphereGeometry(2.4, 32, 16))} material={plastic("#f4f0e0", { rough: 0.9, emissive: "#e8e4ff", ei: 1.4 })} position={p} />;
