// Christmas pieces for "Presents Make You Older" (our own designs, plain blocks like the rest of the family):
// wrapped presents (also opened and re-wrapped with far too much tape), a tree with glowing bulbs and a star, falling
// snow, snow on the ground, and Wren's lumpy homemade failures: the scarf, the mug, the birdhouse; plus Mrs. Pell's
// socks, Ruby's cookies, a tape roll. Everything is a pure function of its props and t.
import React from "react";
import * as THREE from "three";
import { geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Ball, Bx, Cyl } from "./sets";

const hash = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ------------------------------------------------------------------ presents
export type PresentLook = { s: V3; c: string; ribbon: string; stripe?: string };
export const PRESENT_LOOKS: PresentLook[] = [
  { s: [0.34, 0.26, 0.3], c: "#e0303a", ribbon: "#ffd23a" },
  { s: [0.28, 0.34, 0.28], c: "#2f9a4a", ribbon: "#e0303a" },
  { s: [0.42, 0.2, 0.34], c: "#2f7de8", ribbon: "#f4f4f2", stripe: "#9fd0ff" },
  { s: [0.24, 0.22, 0.24], c: "#ffd23a", ribbon: "#8a4fd8" },
  { s: [0.36, 0.3, 0.3], c: "#ff6ab4", ribbon: "#f4f4f2" },
  { s: [0.3, 0.42, 0.26], c: "#8a4fd8", ribbon: "#ffd23a" },
];

/**
 * A wrapped present, base centre at p. open 0..1 lifts the lid off and tips it aside (the paper torn open);
 * tape adds crooked strips of tape all over (Grandpa's re-wrapping); lumpy squashes the box out of true (Wren's).
 */
export const Present: React.FC<{ p: V3; look: PresentLook; yaw?: number; open?: number; tape?: number; lumpy?: number }> = ({ p, look, yaw = 0, open = 0, tape = 0, lumpy = 0 }) => {
  const [w, h, d] = look.s;
  const lid = 0.07;
  const rb = 0.045;
  const lidLift = open * 0.22, lidTip = open * 1.2, lidSlide = open * (w * 0.7);
  return (
    <group position={p} rotation={[0, yaw, lumpy * 0.08]} scale={[1 + lumpy * 0.12, 1 - lumpy * 0.1, 1 + lumpy * 0.06]}>
      <Bx s={[w, h - lid, d]} p={[0, (h - lid) / 2, 0]} c={look.c} round={0.012} />
      {look.stripe ? [-1, 1].map((k) => <Bx key={k} s={[w + 0.004, 0.03, d + 0.004]} p={[0, (h - lid) * (0.5 + k * 0.25), 0]} c={look.stripe!} round={0.005} />) : null}
      {/* ribbons down the sides */}
      <Bx s={[rb, h - lid + 0.004, d + 0.008]} p={[0, (h - lid) / 2, 0]} c={look.ribbon} round={0.005} />
      <Bx s={[w + 0.008, h - lid + 0.004, rb]} p={[0, (h - lid) / 2, 0]} c={look.ribbon} round={0.005} />
      {open > 0.5 ? (
        // the box is open: a dark inside and a crumpled paper edge
        <Bx s={[w - 0.04, 0.012, d - 0.04]} p={[0, h - lid + 0.001, 0]} c="#2a1a14" round={0} />
      ) : null}
      <group position={[lidSlide, h - lid / 2 + lidLift, 0]} rotation={[0, 0, -lidTip]}>
        <Bx s={[w + 0.02, lid, d + 0.02]} p={[0, 0, 0]} c={look.c} round={0.012} />
        <Bx s={[rb, lid + 0.006, d + 0.026]} p={[0, 0, 0]} c={look.ribbon} round={0.005} />
        <Bx s={[w + 0.026, lid + 0.006, rb]} p={[0, 0, 0]} c={look.ribbon} round={0.005} />
        {/* the bow: two loops and a knot */}
        {[-1, 1].map((k) => <Ball key={k} r={0.05} p={[k * 0.05, lid / 2 + 0.03, 0]} s={[1.2, 0.7, 0.55]} c={look.ribbon} />)}
        <Ball r={0.026} p={[0, lid / 2 + 0.03, 0]} c={look.ribbon} />
      </group>
      {tape > 0
        ? Array.from({ length: Math.round(4 + tape * 10) }, (_, i) => {
            const side = i % 3;
            const a = (hash(i + 7) - 0.5) * 1.6;
            const y = 0.04 + hash(i + 3) * (h - 0.08);
            const x = (hash(i + 11) - 0.5) * (w - 0.06);
            const z = (hash(i + 19) - 0.5) * (d - 0.06);
            return side === 0 ? (
              <Bx key={i} s={[0.16, 0.035, 0.004]} p={[x, y, d / 2 + 0.003]} r={[0, 0, a]} c="#e8f0f4" op={0.75} round={0} />
            ) : side === 1 ? (
              <Bx key={i} s={[0.004, 0.035, 0.16]} p={[w / 2 + 0.003, y, z]} r={[a, 0, 0]} c="#e8f0f4" op={0.75} round={0} />
            ) : (
              <Bx key={i} s={[0.16, 0.004, 0.035]} p={[x, h + 0.003, z]} r={[0, a, 0]} c="#e8f0f4" op={0.75} round={0} />
            );
          })
        : null}
    </group>
  );
};

/** a pile of presents around a centre (deterministic per seed); open: how many of them are open (0..n) */
/** where PresentPile puts each box (pile-local x, z, the box size, yaw): shared with the overlap check */
export const pileLayout = (n: number, seed = 1, spread = 0.7) =>
  Array.from({ length: n }, (_, i) => {
    const a = hash(seed * 31 + i) * Math.PI * 2;
    const r = spread * (0.35 + 0.65 * hash(seed * 17 + i * 3));
    return { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.7, s: PRESENT_LOOKS[(i + seed) % PRESENT_LOOKS.length].s, yaw: a * 0.7 };
  });
export const PresentPile: React.FC<{ p: V3; n: number; seed?: number; spread?: number; open?: number; tape?: number }> = ({ p, n, seed = 1, spread = 0.7, open = 0, tape = 0 }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, i) => {
      const a = hash(seed * 31 + i) * Math.PI * 2;
      const r = spread * (0.35 + 0.65 * hash(seed * 17 + i * 3));
      const look = PRESENT_LOOKS[(i + seed) % PRESENT_LOOKS.length];
      return <Present key={i} p={[Math.cos(a) * r, 0, Math.sin(a) * r * 0.7]} look={look} yaw={a * 0.7} open={i < open ? 1 : 0} tape={tape} />;
    })}
  </group>
);

// ------------------------------------------------------------------ the tree
/** a blocky Christmas tree on a red pot: three cone tiers, glowing bulbs (twinkle with t), a gold star */
export const Tree: React.FC<{ p: V3; h?: number; t: number; lit?: number }> = ({ p, h = 2.1, t, lit = 1 }) => {
  const tiers = [[0.75, 0.95, 0.42], [0.58, 0.8, 0.9], [0.4, 0.7, 1.35]];
  const bulbs = ["#ff4a3a", "#ffd23a", "#4ab0ff", "#ff6ab4", "#7dffcf"];
  const k = h / 2.1;
  return (
    <group position={p} scale={[k, k, k]}>
      <Cyl r={0.26} r2={0.2} h={0.3} p={[0, 0.15, 0]} c="#c8323c" rough={0.4} />
      <Cyl r={0.07} h={0.2} p={[0, 0.38, 0]} c="#6a4428" />
      {tiers.map(([r, th, y], i) => (
        <mesh key={i} geometry={geoOf(`treeTier${i}`, () => new THREE.ConeGeometry(r, th, 8))} material={plastic(i === 1 ? "#2a8a46" : "#237a3c", { rough: 0.8 })} position={[0, y + th / 2, 0]} castShadow receiveShadow />
      ))}
      {Array.from({ length: 26 }, (_, i) => {
        const tier = i % 3;
        const [r, th, y] = tiers[tier];
        const u = hash(i + 5);
        const a = i * 2.4;
        const yy = y + 0.08 + u * (th * 0.75);
        const rr = r * (1 - (yy - y) / th) + 0.02;
        const tw = 0.55 + 0.45 * Math.sin(t * 2.6 + i * 1.7);
        const c = bulbs[i % bulbs.length];
        return <Ball key={i} r={0.04} p={[Math.cos(a) * rr, yy, Math.sin(a) * rr]} c={c} e={lit * (1.4 + 1.6 * tw)} rough={0.3} />;
      })}
      {/* garland: a gold band spiralling down */}
      {Array.from({ length: 18 }, (_, i) => {
        const u = i / 17;
        const yy = 0.5 + u * 1.45;
        const rr = 0.72 * (1 - u * 0.8) + 0.03;
        const a = u * Math.PI * 5;
        return <Ball key={i} r={0.03} p={[Math.cos(a) * rr, yy, Math.sin(a) * rr]} c="#ffd23a" rough={0.25} />;
      })}
      <mesh geometry={geoOf("treeStar", () => new THREE.OctahedronGeometry(0.13, 0))} material={plastic("#ffd23a", { rough: 0.25, emissive: "#ffc020", ei: lit * 2.2 })} position={[0, 2.12, 0]} scale={[1, 1.2, 0.45]} castShadow />
    </group>
  );
};

/** stockings on a mantel-less wall hook row (one each, the family colours) */
export const Stockings: React.FC<{ p: V3; colors: string[] }> = ({ p, colors }) => (
  <group position={p}>
    {colors.map((c, i) => (
      <group key={i} position={[i * 0.36, 0, 0]}>
        <Bx s={[0.18, 0.3, 0.08]} p={[0, -0.15, 0]} c={c} round={0.03} />
        <Bx s={[0.2, 0.08, 0.09]} p={[0, -0.02, 0]} c="#f4f4f2" round={0.03} />
        <Bx s={[0.16, 0.1, 0.08]} p={[0.06, -0.31, 0]} c={c} round={0.03} />
      </group>
    ))}
  </group>
);

// ------------------------------------------------------------------ snow
/** falling snow in a box in front of the lens (centre, size), drifting with t; flakes wrap round inside the box */
export const Snow: React.FC<{ centre: V3; box: V3; t: number; n?: number; size?: number }> = ({ centre, box, t, n = 420, size = 0.022 }) => {
  const geo = geoOf("snowFlake", () => new THREE.IcosahedronGeometry(1, 0));
  const mat = plastic("#ffffff", { rough: 0.9, emissive: "#ffffff", ei: 0.35 });
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const m = new THREE.Matrix4();
  React.useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    for (let i = 0; i < n; i++) {
      const fall = 0.45 + 0.4 * hash(i + 2);
      const y = ((hash(i + 9) * box[1] - t * fall) % box[1] + box[1]) % box[1] - box[1] / 2;
      const x = (hash(i + 4) - 0.5) * box[0] + 0.12 * Math.sin(t * 0.9 + i);
      const z = (hash(i + 13) - 0.5) * box[2];
      const s = size * (0.6 + 0.8 * hash(i + 21));
      m.makeScale(s, s, s).setPosition(centre[0] + x, centre[1] + y, centre[2] + z);
      im.setMatrixAt(i, m);
    }
    im.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} />;
};

/** a sheet of snow lying on the ground (a slightly lumpy white slab) over an area [x0, z0, x1, z1] */
export const SnowGround: React.FC<{ area: [number, number, number, number]; y?: number }> = ({ area, y = 0.012 }) => {
  const [x0, z0, x1, z1] = area;
  return (
    <group>
      <Bx s={[x1 - x0, 0.03, z1 - z0]} p={[(x0 + x1) / 2, y, (z0 + z1) / 2]} c="#eef4fa" rough={0.85} round={0.01} cast={false} />
      {Array.from({ length: 14 }, (_, i) => (
        <Ball key={i} r={0.25 + hash(i + 40) * 0.3} p={[x0 + hash(i + 1) * (x1 - x0), y, z0 + hash(i + 50) * (z1 - z0)]} s={[1.6, 0.22, 1.1]} c="#f4f8fc" rough={0.9} />
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ Wren's failures and the neighbours' gifts
/** the lumpy scarf: a knitted strip that wobbles, five holes, one sleeve sticking out */
export const LumpyScarf: React.FC<{ p: V3; yaw?: number; s?: number }> = ({ p, yaw = 0, s = 1 }) => (
  <group position={p} rotation={[0, yaw, 0]} scale={[s, s, s]}>
    {Array.from({ length: 9 }, (_, i) => {
      const wob = Math.sin(i * 1.9) * 0.05;
      const c = i % 2 ? "#e0303a" : "#2f9a4a";
      return (
        <group key={i} position={[i * 0.11 - 0.44, 0.03 + Math.abs(Math.sin(i * 2.3)) * 0.03, wob]} rotation={[0, Math.sin(i * 1.3) * 0.35, Math.sin(i) * 0.15]}>
          <Bx s={[0.12, 0.05, 0.18 + Math.sin(i * 3.1) * 0.05]} p={[0, 0, 0]} c={c} rough={0.95} round={0.02} />
          {[1, 3, 4, 6, 8].includes(i) ? <Bx s={[0.05, 0.052, 0.05]} p={[0, 0.001, 0.02]} c="#2a1a14" round={0.01} /> : null}
        </group>
      );
    })}
    {/* the one sleeve */}
    <Bx s={[0.1, 0.1, 0.28]} p={[0.1, 0.06, 0.2]} r={[0.4, 0.3, 0]} c="#2f9a4a" rough={0.95} round={0.04} />
  </group>
);

/** the mug that took all summer: a leaning, uneven cylinder with a wonky handle */
export const LumpyMug: React.FC<{ p: V3; yaw?: number; s?: number }> = ({ p, yaw = 0, s = 1 }) => (
  <group position={p} rotation={[0, yaw, 0.14]} scale={[s, s, s]}>
    <Cyl r={0.07} r2={0.085} h={0.15} p={[0, 0.075, 0]} c="#4ab0c8" rough={0.35} seg={9} />
    <Cyl r={0.062} h={0.01} p={[0.006, 0.15, 0]} c="#2a1a14" seg={9} />
    <mesh geometry={geoOf("mugHandle", () => new THREE.TorusGeometry(0.045, 0.014, 6, 9, Math.PI * 1.3))} material={plastic("#4ab0c8", { rough: 0.35 })} position={[0.085, 0.08, 0]} rotation={[0, 0, -1.1]} castShadow />
    <Bx s={[0.05, 0.03, 0.005]} p={[-0.02, 0.09, 0.075]} r={[0, 0, 0.3]} c="#ffd23a" round={0} />
  </group>
);

/** the birdhouse started at six: a crooked box with a too-big hole, a slipping roof; broken 0..1 drops the pieces */
export const Birdhouse: React.FC<{ p: V3; yaw?: number; s?: number; broken?: number }> = ({ p, yaw = 0, s = 1, broken = 0 }) => {
  const b = broken;
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={[s, s, s]}>
      <group position={[-b * 0.12, 0, 0]} rotation={[0, 0, b * 0.5]}>
        <Bx s={[0.07, 0.24, 0.22]} p={[-0.1, 0.12, 0]} r={[0, 0, 0.06]} c="#c8884a" rough={0.8} round={0.01} />
      </group>
      <group position={[b * 0.14, 0, 0]} rotation={[0, 0, -b * 0.6]}>
        <Bx s={[0.07, 0.22, 0.22]} p={[0.1, 0.11, 0]} c="#b8783a" rough={0.8} round={0.01} />
      </group>
      <Bx s={[0.24, 0.24, 0.03]} p={[0, 0.12, 0.1 + b * 0.08]} r={[b * 0.9, 0, -0.04]} c="#d8985a" rough={0.8} round={0.01} />
      <Cyl r={0.045} h={0.012} p={[0.01, 0.15, 0.117 + b * 0.09]} rot={[Math.PI / 2 + b * 0.9, 0, 0]} c="#2a1a14" />
      <group position={[b * 0.05, 0.27 - b * 0.18, b * 0.05]} rotation={[0, 0, 0.18 + b * 0.9]}>
        <Bx s={[0.2, 0.025, 0.28]} p={[-0.07, 0, 0]} r={[0, 0, 0.55]} c="#e0303a" rough={0.6} round={0.01} />
        <Bx s={[0.2, 0.025, 0.28]} p={[0.07, -0.02, 0]} r={[0, 0, -0.55]} c="#e0303a" rough={0.6} round={0.01} />
      </group>
      <Bx s={[0.26, 0.025, 0.24]} p={[0, 0.0125, 0]} c="#a86a34" rough={0.8} round={0.01} />
    </group>
  );
};

/** Mrs. Pell's socks: a neat pair */
export const Socks: React.FC<{ p: V3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[-1, 1].map((k) => (
      <group key={k} position={[k * 0.07, 0.02, 0]}>
        <Bx s={[0.08, 0.03, 0.22]} p={[0, 0, 0]} c="#8a4fd8" rough={0.95} round={0.015} />
        <Bx s={[0.08, 0.031, 0.06]} p={[0, 0, 0.1]} c="#ff6ab4" rough={0.95} round={0.015} />
        <Bx s={[0.08, 0.031, 0.08]} p={[0.02, 0, -0.13]} r={[0, 0.6, 0]} c="#8a4fd8" rough={0.95} round={0.015} />
      </group>
    ))}
  </group>
);

/** Ruby's cookies on a plate */
export const Cookies: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl r={0.17} r2={0.14} h={0.02} p={[0, 0.01, 0]} c="#f4f4f2" rough={0.3} />
    {Array.from({ length: 6 }, (_, i) => {
      const a = i * 1.05;
      return <Cyl key={i} r={0.045} h={0.018} p={[Math.cos(a) * 0.08 * (i ? 1 : 0), 0.03 + (i ? 0 : 0.02), Math.sin(a) * 0.08 * (i ? 1 : 0)]} c="#c8884a" rough={0.8} />;
    })}
  </group>
);

/** a roll of sticky tape */
export const TapeRoll: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh geometry={geoOf("tapeRoll", () => new THREE.TorusGeometry(0.045, 0.02, 8, 18))} material={plastic("#e8f0f4", { rough: 0.2, transparent: true, opacity: 0.85 })} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} castShadow />
  </group>
);
