// The dog from the cat short, recolourable, with a bandana. Every dog in town is named Bron (red bandanas); the
// narrator's dog Dish wears lime. size scales the whole dog (puppies ~0.62). Pure function of t.
import React from "react";
import * as THREE from "three";
import { geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Ball, Bx } from "./parts";

export type DogLook = { coat: string; ears: string; muzzle: string; band: string };
export const BRON_DOGS: DogLook[] = [
  { coat: "#e8c08a", ears: "#a8703a", muzzle: "#f4dcb8", band: "#e0302a" },
  { coat: "#3a2a22", ears: "#1a120e", muzzle: "#6a5040", band: "#e0302a" },
  { coat: "#f4f0e8", ears: "#c8b8a0", muzzle: "#ffffff", band: "#e0302a" },
];
export const DISH: DogLook = { coat: "#b0703a", ears: "#6a3a1a", muzzle: "#e8c8a0", band: "#8fd13a" };

export const Dog: React.FC<{ p: V3; yaw?: number; t: number; look?: DogLook; size?: number; wag?: number }> = ({ p, yaw = 0, t, look = BRON_DOGS[0], size = 1, wag = 1 }) => {
  const { coat: c, ears: d, muzzle, band } = look;
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={size}>
      <Bx s={[0.26, 0.22, 0.48]} p={[0, 0.32, 0]} c={c} round={0.08} />
      <Bx s={[0.24, 0.22, 0.24]} p={[0, 0.5, 0.3]} c={c} round={0.08} />
      <Bx s={[0.12, 0.1, 0.1]} p={[0, 0.46, 0.45]} c={muzzle} round={0.04} />
      <Ball r={0.03} p={[0, 0.5, 0.5]} c="#1a1a1a" seg={8} />
      {/* the bandana: a band round the neck and a triangle hanging at the chest */}
      <Bx s={[0.28, 0.06, 0.12]} p={[0, 0.41, 0.23]} c={band} round={0.02} />
      <Bx s={[0.12, 0.12, 0.03]} p={[0, 0.36, 0.3]} r={[0.2, 0, Math.PI / 4]} c={band} round={0.01} />
      {[-1, 1].map((k) => (
        <group key={k}>
          <Ball r={0.025} p={[k * 0.06, 0.56, 0.42]} c="#1a1420" seg={8} rough={0.2} />
          <Ball r={0.008} p={[k * 0.06 + 0.008, 0.57, 0.443]} c="#ffffff" seg={6} rough={0.2} />
          <Bx s={[0.05, 0.16, 0.1]} p={[k * 0.14, 0.52, 0.28]} r={[0, 0, k * 0.2]} c={d} round={0.02} />
        </group>
      ))}
      <mesh geometry={geoOf("dogTongue", () => new THREE.BoxGeometry(0.05, 0.015, 0.07))} material={plastic("#ff6a8a", { rough: 0.4 })} position={[0, 0.41, 0.49]} rotation={[0.4, 0, 0]} />
      {[[-0.08, 0.16], [0.08, 0.16], [-0.08, -0.16], [0.08, -0.16]].map(([x, z], i) => (
        <group key={i} position={[x, 0.24, z]}>
          <Bx s={[0.07, 0.24, 0.07]} p={[0, -0.12, 0]} c={c} round={0.02} />
        </group>
      ))}
      <group position={[0, 0.42, -0.24]} rotation={[-0.7, Math.sin(t * 18) * 0.5 * wag, 0]}>
        <Bx s={[0.04, 0.18, 0.04]} p={[0, 0.09, 0]} c={d} round={0.015} />
      </group>
      <Blob p={[0, 0, 0]} sx={0.5} sz={0.7} op={0.5} />
    </group>
  );
};
