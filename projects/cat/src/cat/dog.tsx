// A little dog (from the Tree Town set, our own design): boxy body, floppy ears, a wagging tail. float (0..1): the
// legs dangle and paddle, the ears flap up a little, and the ground blob is left to the caller.
import React from "react";
import * as THREE from "three";
import { geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Ball, Bx } from "./sets";
// (cat edition: happy = 0..1, the tail wags faster and the tongue hangs out more)

/** dip: nose down to the floor (rad), pivoting on the front paws (licking, eating) */
export const Dog: React.FC<{ p: V3; yaw?: number; t: number; float?: number; dip?: number }> = ({ p, yaw = 0, t, float = 0, dip = 0 }) => {
  const c = "#e8c08a", d = "#a8703a";
  const pad = Math.sin(t * 9) * 0.35 * float;
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <group position={[0, 0, 0.16]} rotation={[dip, 0, 0]}><group position={[0, 0, -0.16]}>
      <Bx s={[0.26, 0.22, 0.48]} p={[0, 0.32, 0]} c={c} round={0.08} />
      <Bx s={[0.24, 0.22, 0.24]} p={[0, 0.5, 0.3]} c={c} round={0.08} />
      <Bx s={[0.12, 0.1, 0.1]} p={[0, 0.46, 0.45]} c="#f4dcb8" round={0.04} />
      <Ball r={0.03} p={[0, 0.5, 0.5]} c="#1a1a1a" seg={8} />
      {/* a red collar (the leash ties here) */}
      <Bx s={[0.27, 0.05, 0.1]} p={[0, 0.42, 0.24]} c="#e8402a" round={0.02} />
      {[-1, 1].map((k) => (
        <group key={k}>
          <Ball r={0.025} p={[k * 0.06, 0.56, 0.42]} c="#1a1420" seg={8} rough={0.2} />
          <Ball r={0.008} p={[k * 0.06 + 0.008, 0.57, 0.443]} c="#ffffff" seg={6} rough={0.2} />
          <Bx s={[0.05, 0.16, 0.1]} p={[k * 0.14, 0.52, 0.28]} r={[0, 0, k * (0.2 + 0.5 * float + 0.15 * float * Math.sin(t * 7 + k))]} c={d} round={0.02} />
        </group>
      ))}
      <mesh geometry={geoOf("dogTongue", () => new THREE.BoxGeometry(0.05, 0.015, 0.07))} material={plastic("#ff6a8a", { rough: 0.4 })} position={[0, 0.41, 0.49]} rotation={[0.4, 0, 0]} />
      {[[-0.08, 0.16, pad], [0.08, 0.16, -pad], [-0.08, -0.16, -pad], [0.08, -0.16, pad]].map(([x, z, a], i) => (
        <group key={i} position={[x, 0.24, z]} rotation={[a + 0.25 * float * (z > 0 ? 1 : -1), 0, 0]}>
          <Bx s={[0.07, 0.24, 0.07]} p={[0, -0.12, 0]} c={c} round={0.02} />
        </group>
      ))}
      <group position={[0, 0.42, -0.24]} rotation={[-0.7, Math.sin(t * 18) * 0.5, 0]}>
        <Bx s={[0.04, 0.18, 0.04]} p={[0, 0.09, 0]} c={d} round={0.015} />
      </group>
      </group></group>
      {float < 0.5 ? <Blob p={[0, 0, 0]} sx={0.5} sz={0.7} op={0.5} /> : null}
    </group>
  );
};
