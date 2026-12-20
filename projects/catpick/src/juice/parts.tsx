// Small building blocks (from the cat short's sets) and the basketball.
import React from "react";
import * as THREE from "three";
import { geoOf, plastic, rbox } from "../blocky/mat";
import type { V3 } from "../blocky/motion";

export const Bx: React.FC<{ s: V3; p: V3; c: string; r?: V3; rough?: number; e?: number; round?: number; cast?: boolean }> = ({ s, p, c, r, rough = 0.6, e = 0, round, cast = true }) => (
  <mesh geometry={rbox(s[0], s[1], s[2], round ?? Math.min(0.03, Math.min(...s) * 0.2))} material={plastic(c, { rough, emissive: e ? c : undefined, ei: e })} position={p} rotation={r} castShadow={cast} receiveShadow />
);
export const Cyl: React.FC<{ r: number; r2?: number; h: number; p: V3; c: string; rot?: V3; seg?: number; e?: number; rough?: number }> = ({ r, r2, h, p, c, rot, seg = 16, e = 0, rough = 0.6 }) => (
  <mesh geometry={geoOf(`cyl${r}|${r2 ?? r}|${h}|${seg}`, () => new THREE.CylinderGeometry(r, r2 ?? r, h, seg))} material={plastic(c, { rough, emissive: e ? c : undefined, ei: e })} position={p} rotation={rot} castShadow receiveShadow />
);
export const Ball: React.FC<{ r: number; p: V3; c: string; s?: V3; e?: number; rough?: number; seg?: number }> = ({ r, p, c, s, e = 0, rough = 0.7, seg = 16 }) => (
  <mesh geometry={geoOf(`ball${r}|${seg}`, () => new THREE.SphereGeometry(r, seg, Math.max(6, seg * 0.66)))} material={plastic(c, { rough, emissive: e ? c : undefined, ei: e })} position={p} scale={s} castShadow receiveShadow />
);
/** a basketball: orange with three dark seams; spin = rotation (rad) */
export const BBALL_R = 0.12;
export const Basketball: React.FC<{ p: V3; spin?: number; r?: number }> = ({ p, spin = 0, r = BBALL_R }) => {
  const seam = plastic("#2a1610", { rough: 0.8 });
  const ring = geoOf(`bbSeam${r}`, () => new THREE.TorusGeometry(r * 1.004, r * 0.05, 6, 36));
  return (
    <group position={p} rotation={[spin, spin * 0.4, 0]}>
      <mesh geometry={geoOf(`bb${r}`, () => new THREE.SphereGeometry(r, 28, 18))} material={plastic("#e8722a", { rough: 0.75 })} castShadow receiveShadow />
      <mesh geometry={ring} material={seam} />
      <mesh geometry={ring} material={seam} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={ring} material={seam} rotation={[0, Math.PI / 2, 0]} />
    </group>
  );
};
