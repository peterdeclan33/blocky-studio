// A little dog (from the Tree Town set, our own design): boxy body, floppy ears, a wagging tail. float (0..1): the
// legs dangle and paddle, the ears flap up a little, and the ground blob is left to the caller.
// Bath edition: sad (worried brows, ears down, tail still), soap (0..1 foam on head and back), wet (darker, slimmer,
// stringy), fluffy (after the towel: lighter, puffed up, tufts), lie (lying down) and sleep (eyes shut).
import React from "react";
import * as THREE from "three";
import { geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Ball, Bx } from "./sets";

export type DogLook = { sad?: boolean; soap?: number; wet?: boolean; fluffy?: boolean; lie?: number; sleep?: boolean; wag?: number; shake?: number };

export const Dog: React.FC<{ p: V3; yaw?: number; t: number; float?: number } & DogLook> = ({ p, yaw = 0, t, float = 0, sad = false, soap = 0, wet = false, fluffy = false, lie = 0, sleep = false, wag, shake = 0 }) => {
  const c = wet ? "#c89a62" : fluffy ? "#f6d6a2" : "#e8c08a", d = wet ? "#8a5a2a" : "#a8703a", m = wet ? "#dcc098" : "#f4dcb8";
  const pad = Math.sin(t * 9) * 0.35 * float;
  const thin = wet ? 0.86 : fluffy ? 1.14 : 1;
  const lo = 0.17 * lie; // lying: the body drops onto the floor, legs fold under
  const wg = wag ?? (sad || sleep ? 0.05 : 0.5);
  const sh = shake * Math.sin(t * 40) * 0.35; // the wet-dog shake (body roll)
  const ear = sad || wet ? -0.35 : 0;
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <group rotation={[0, 0, sh * 0.5]}>
        <Bx s={[0.26 * thin, 0.22 * thin, 0.48]} p={[0, 0.32 - lo, 0]} c={c} round={0.08} />
        <group position={[0, -lo * 0.75, 0]} rotation={[0, 0, sh]}>
          <Bx s={[0.24 * thin, 0.22 * thin, 0.24]} p={[0, 0.5, 0.3]} c={c} round={0.08} />
          <Bx s={[0.12, 0.1, 0.1]} p={[0, 0.46, 0.45]} c={m} round={0.04} />
          <Ball r={0.03} p={[0, 0.5, 0.5]} c="#1a1a1a" seg={8} />
          {[-1, 1].map((k) => (
            <group key={k}>
              {sleep ? (
                <Bx s={[0.05, 0.008, 0.01]} p={[k * 0.06, 0.555, 0.425]} c="#1a1420" round={0.003} />
              ) : (
                <>
                  <Ball r={sad ? 0.03 : 0.025} p={[k * 0.06, 0.56, 0.42]} c="#1a1420" seg={8} rough={0.2} />
                  <Ball r={0.009} p={[k * 0.06 + 0.008, 0.572, 0.446]} c="#ffffff" seg={6} rough={0.2} />
                </>
              )}
              {sad ? <Bx s={[0.055, 0.012, 0.012]} p={[k * 0.062, 0.605, 0.425]} r={[0, 0, k * -0.45]} c="#6a4020" round={0.004} /> : null}
              <Bx s={[0.05, 0.16, 0.1]} p={[k * (0.14 * thin), 0.52, 0.28]} r={[0, 0, k * (0.2 + ear + 0.5 * float + 0.15 * float * Math.sin(t * 7 + k))]} c={d} round={0.02} />
            </group>
          ))}
          {!sad && !sleep ? <mesh geometry={geoOf("dogTongue", () => new THREE.BoxGeometry(0.05, 0.015, 0.07))} material={plastic("#ff6a8a", { rough: 0.4 })} position={[0, 0.41, 0.49]} rotation={[0.4, 0, 0]} /> : null}
          {/* foam hat */}
          {soap > 0 ? [[0, 0.64, 0.3, 0.08], [-0.07, 0.62, 0.24, 0.06], [0.07, 0.625, 0.36, 0.06], [0.0, 0.66, 0.2, 0.05]].map(([x, y, z, r], i) => <Ball key={i} r={(r as number) * soap} p={[x, y, z]} c="#ffffff" rough={0.35} seg={12} />) : null}
          {fluffy ? [[-0.09, 0.62, 0.3], [0.0, 0.64, 0.26], [0.09, 0.62, 0.32]].map(([x, y, z], i) => <Ball key={i} r={0.05} p={[x, y, z]} c={c} rough={0.9} seg={10} />) : null}
        </group>
        <Bx s={[0.27 * thin, 0.05, 0.1]} p={[0, 0.42 - lo * 0.75, 0.24]} c="#e8402a" round={0.02} />
        {soap > 0 ? [[-0.06, 0.45, -0.1, 0.07], [0.06, 0.45, 0.05, 0.065], [0, 0.46, -0.2, 0.06], [0.02, 0.45, 0.12, 0.05]].map(([x, y, z, r], i) => <Ball key={i} r={(r as number) * soap} p={[x, y - lo, z]} c="#ffffff" rough={0.35} seg={12} />) : null}
        {fluffy ? [[-0.1, 0.44, -0.12], [0.1, 0.44, 0.0], [0.0, 0.46, -0.2], [-0.08, 0.44, 0.1], [0.09, 0.45, -0.18]].map(([x, y, z], i) => <Ball key={i} r={0.07} p={[x, y - lo, z]} c={c} rough={0.9} seg={10} />) : null}
        {[[-0.08, 0.16, pad], [0.08, 0.16, -pad], [-0.08, -0.16, -pad], [0.08, -0.16, pad]].map(([x, z, a], i) => (
          <group key={i} position={[x, 0.24 - lo, z]} rotation={[a + 0.25 * float * (z > 0 ? 1 : -1) + (lie > 0.5 ? (z > 0 ? 1.4 : -1.4) : 0), 0, 0]}>
            <Bx s={[0.07 * thin, 0.24, 0.07 * thin]} p={[0, -0.12, 0]} c={c} round={0.02} />
          </group>
        ))}
        <group position={[0, 0.42 - lo, -0.24]} rotation={[sad || wet ? 0.6 : -0.7, Math.sin(t * 18) * wg, 0]}>
          <Bx s={[0.04 * thin, 0.18, 0.04 * thin]} p={[0, 0.09, 0]} c={d} round={0.015} />
        </group>
      </group>
      {float < 0.5 ? <Blob p={[0, 0, 0]} sx={0.5} sz={0.7} op={0.5} /> : null}
    </group>
  );
};
