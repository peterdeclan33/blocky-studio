// Real grass: thousands of bent blades in the strips the camera can see, thinning out with distance from the path.
import React from "react";
import * as THREE from "three";
import { geoOf } from "./mat";
export type Strip = [number, number, number, number, number]; // x0, x1, z0, z1, blades per square metre
const h = (i: number, k: number) => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };
const mats = new Map<string, THREE.MeshStandardMaterial>();
export const Blades: React.FC<{ strips: Strip[]; y?: number; tall?: number; tint?: string }> = ({ strips, y = 0, tall = 0.17, tint = "#ffffff" }) => {
  const g = geoOf(`blades${JSON.stringify(strips)}|${tall}`, () => {
    const pos: number[] = [], col: number[] = [], nor: number[] = [], idx: number[] = [], c = new THREE.Color();
    let n = 0;
    for (const [x0, x1, z0, z1, dens] of strips) for (let i = 0, N = Math.round((x1 - x0) * (z1 - z0) * dens); i < N; i++, n++) {
      const x = x0 + (x1 - x0) * h(n, 1), z = z0 + (z1 - z0) * h(n, 2), H = tall * (0.55 + 0.9 * h(n, 3)), w = 0.013 + 0.014 * h(n, 4), a = h(n, 5) * 6.283, l = H * (0.2 + 0.7 * h(n, 6)), b = h(n, 7) * 6.283;
      const cx = Math.cos(a) * w, cz = Math.sin(a) * w, lx = Math.cos(b) * l, lz = Math.sin(b) * l, k = pos.length / 3;
      pos.push(x - cx, 0, z - cz, x + cx, 0, z + cz, x - cx * 0.7 + lx * 0.3, H * 0.6, z - cz * 0.7 + lz * 0.3, x + cx * 0.7 + lx * 0.3, H * 0.6, z + cz * 0.7 + lz * 0.3, x + lx, H, z + lz);
      for (const v of [0.1, 0.1, 0.26, 0.26, 0.44]) { c.setHSL(0.27 + 0.05 * (h(n, 8) - 0.5), 0.68, v * (0.8 + 0.4 * h(n, 9))); col.push(c.r, c.g, c.b); nor.push(lx * 2, 1, lz * 2); }
      idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3, k + 2, k + 3, k + 4);
    }
    const o = new THREE.BufferGeometry();
    o.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); o.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); o.setIndex(idx); o.normalizeNormals();
    return o;
  });
  let mat = mats.get(tint);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({ color: tint, vertexColors: true, roughness: 0.75, side: THREE.DoubleSide });
    // both sides of a blade are lit as if seen from above, or the back ones turn black
    mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize(vNormal); nonPerturbedNormal = normal;"); };
    mats.set(tint, mat);
  }
  return <mesh geometry={g} material={mat} position={[0, y, 0]} receiveShadow />;
};
