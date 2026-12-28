// Story shadows: a real blocky figure (any pose) projected flat onto a plane along a light direction. The silhouette is
// exact (walk cycles, pointing arms, a knocking fist), so a shadow can walk on its own, stop, turn its head, point,
// knock on a door or slide under it. The figure is drawn all black with no face, slightly see-through.
import React from "react";
import * as THREE from "three";
import { Blocky } from "../blocky/Blocky";
import type { Look } from "../blocky/Blocky";
import type { Pose, V3 } from "../blocky/motion";

export const INK: Look = {
  skin: "#000000", shirt: "#000000", pants: "#000000", shoes: "#000000", sole: "#000000", hair: "#000000",
  hairStyle: "none", accent: "#000000", print: "star", cheeks: "none",
};

/** projection along direction L (pointing from the light toward the ground) onto the plane n.p = c, lifted by eps */
export const projMatrix = (L: V3, n: V3, c: number, eps = 0.02) => {
  const l = new THREE.Vector3(...L).normalize();
  const nn = new THREE.Vector3(...n).normalize();
  const d = nn.dot(l);
  // p' = p - l (n.p - c) / d  (+ n eps); a tiny scale along n keeps depth order inside the silhouette
  const k = 0.002;
  const M = new THREE.Matrix4();
  const e = [
    [1 - (l.x * nn.x) / d + k * nn.x * nn.x, -(l.x * nn.y) / d + k * nn.x * nn.y, -(l.x * nn.z) / d + k * nn.x * nn.z, (l.x * c) / d + nn.x * eps],
    [-(l.y * nn.x) / d + k * nn.y * nn.x, 1 - (l.y * nn.y) / d + k * nn.y * nn.y, -(l.y * nn.z) / d + k * nn.y * nn.z, (l.y * c) / d + nn.y * eps],
    [-(l.z * nn.x) / d + k * nn.z * nn.x, -(l.z * nn.y) / d + k * nn.z * nn.y, 1 - (l.z * nn.z) / d + k * nn.z * nn.z, (l.z * c) / d + nn.z * eps],
  ];
  M.set(e[0][0], e[0][1], e[0][2], e[0][3], e[1][0], e[1][1], e[1][2], e[1][3], e[2][0], e[2][1], e[2][2], e[2][3], 0, 0, 0, 1);
  return M;
};

/** the shadow of a figure with pose p (world), cast along L onto the ground at height h (or any plane n.p = c) */
export const Shadow: React.FC<{ pose: Pose; L: V3; h?: number; n?: V3; c?: number; scale?: number; op?: number }> = ({ pose, L, h = 0, n = [0, 1, 0], c, scale = 1, op = 1 }) => {
  const M = React.useMemo(() => projMatrix(L, n, c ?? h), [L[0], L[1], L[2], n[0], n[1], n[2], c, h]);
  const ref = React.useRef<THREE.Group>(null);
  React.useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = false;
      m.receiveShadow = false;
      m.renderOrder = 4;
      m.userData.outline = false;
      // opaque when solid (no darker overlaps where an arm crosses the body); see-through only while fading
      const key = op >= 0.999 ? "inkSolid" : "inkFade";
      if (!m.userData[key]) m.userData[key] = new THREE.MeshBasicMaterial({ color: "#06050e", transparent: op < 0.999, depthWrite: op >= 0.999 });
      const mat = m.userData[key] as THREE.MeshBasicMaterial;
      mat.opacity = op;
      m.material = mat;
    });
  });
  if (op <= 0.01) return null;
  return (
    <group ref={ref} matrixAutoUpdate={false} matrix={M}>
      <Blocky pose={pose} look={INK} emotion="sad" blink scale={scale} />
    </group>
  );
};
