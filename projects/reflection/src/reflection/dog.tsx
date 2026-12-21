// A little dog (from the Tree Town set, our own design): boxy body, floppy ears, a wagging tail. float (0..1): the
// legs dangle and paddle, the ears flap up a little, and the ground blob is left to the caller.
import React from "react";
import * as THREE from "three";
import { geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Ball, Bx } from "./sets";

/** growl (0..1, The Reflection): crouched, head low and forward, ears pinned back, brows down, teeth bared, the tail
 *  stiff and still, a fast shiver. At 0 it is the happy wagging dog. */
export const Dog: React.FC<{ p: V3; yaw?: number; t: number; float?: number; growl?: number }> = ({ p, yaw = 0, t, float = 0, growl = 0 }) => {
  const c = "#e8c08a", d = "#a8703a";
  const pad = Math.sin(t * 9) * 0.35 * float;
  const g = Math.min(1, Math.max(0, growl));
  const shiver = g * 0.006 * Math.sin(t * 61);
  const crouch = -0.05 * g;
  return (
    <group position={[p[0] + shiver, p[1], p[2]]} rotation={[0, yaw, 0]}>
      <group position={[0, crouch, 0]} rotation={[-0.12 * g, 0, 0]}>
      <Bx s={[0.26, 0.22, 0.48]} p={[0, 0.32, 0]} c={c} round={0.08} />
      {/* the head: drops and juts forward when growling */}
      <group position={[0, -0.07 * g, 0.05 * g]}>
      <Bx s={[0.24, 0.22, 0.24]} p={[0, 0.5, 0.3]} c={c} round={0.08} />
      <Bx s={[0.12, 0.1, 0.1]} p={[0, 0.46, 0.45]} c="#f4dcb8" round={0.04} />
      <Ball r={0.03} p={[0, 0.5, 0.5]} c="#1a1a1a" seg={8} />
      {g > 0.05 ? (
        <group>
          {/* bared teeth + a dark mouth line, angry brows */}
          <Bx s={[0.1, 0.022, 0.012]} p={[0, 0.428, 0.503]} c="#3a1418" round={0.004} cast={false} />
          {[-0.035, -0.012, 0.012, 0.035].map((x) => <Bx key={x} s={[0.016, 0.02 * g, 0.012]} p={[x, 0.44, 0.507]} c="#ffffff" round={0.003} cast={false} />)}
          {[-1, 1].map((k) => <Bx key={`b${k}`} s={[0.06, 0.014, 0.01]} p={[k * 0.06, 0.59, 0.425]} r={[0, 0, -k * 0.45 * g]} c="#5a3a1a" cast={false} />)}
        </group>
      ) : null}
      {[-1, 1].map((k) => (
        <group key={k}>
          <Ball r={0.025} p={[k * 0.06, 0.56 - 0.006 * g, 0.42]} s={[1, 1 - 0.35 * g, 1]} c="#1a1420" seg={8} rough={0.2} />
          <Ball r={0.008} p={[k * 0.06 + 0.008, 0.57 - 0.006 * g, 0.443]} c="#ffffff" seg={6} rough={0.2} />
          <Bx s={[0.05, 0.16, 0.1]} p={[k * 0.14, 0.52, 0.28 - 0.04 * g]} r={[-0.9 * g, 0, k * (0.2 + 0.5 * float + 0.15 * float * Math.sin(t * 7 + k)) * (1 - g) + k * 1.1 * g]} c={d} round={0.02} />
        </group>
      ))}
      {g < 0.05 ? <mesh geometry={geoOf("dogTongue", () => new THREE.BoxGeometry(0.05, 0.015, 0.07))} material={plastic("#ff6a8a", { rough: 0.4 })} position={[0, 0.41, 0.49]} rotation={[0.4, 0, 0]} /> : null}
      </group>
      {[[-0.08, 0.16, pad], [0.08, 0.16, -pad], [-0.08, -0.16, -pad], [0.08, -0.16, pad]].map(([x, z, a], i) => (
        <group key={i} position={[x, 0.24 - crouch, z]} rotation={[a + 0.25 * float * (z > 0 ? 1 : -1), 0, 0]}>
          <Bx s={[0.07, 0.24, 0.07]} p={[0, -0.12, 0]} c={c} round={0.02} />
        </group>
      ))}
      <group position={[0, 0.42, -0.24]} rotation={[-0.7 - 1.0 * g, Math.sin(t * 18) * 0.5 * (1 - g), 0]}>
        <Bx s={[0.04, 0.18, 0.04]} p={[0, 0.09, 0]} c={d} round={0.015} />
      </group>
      </group>
      {float < 0.5 ? <Blob p={[0, 0, 0]} sx={0.5} sz={0.7} op={0.5} /> : null}
    </group>
  );
};
