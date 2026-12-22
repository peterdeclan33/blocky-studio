// Small building blocks shared by the stairwell and the hallway, and the story's props.
import React from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { canvasTexture, geoOf, plastic } from "../blocky/mat";
import { mix } from "../engine/util";
import type { V3 } from "../blocky/motion";

/** one-segment bevels: a fifth of the triangles of rbox (hundreds of these per stairwell) */
const bevel = (w: number, h: number, d: number, r: number) =>
  geoOf(`bv${w.toFixed(4)}|${h.toFixed(4)}|${d.toFixed(4)}|${r.toFixed(4)}`, () => new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)));
/** how far the light has died here (0 = lit .. 1 = black): the stairwell's far floors */
export const Dark = React.createContext(0);
export const Bx: React.FC<{ s: V3; p: V3; c: string; r?: V3; rough?: number; e?: number; round?: number; cast?: boolean }> = ({ s, p, c: c0, r, rough = 0.6, e: e0 = 0, round, cast = false }) => {
  const dark = React.useContext(Dark), c = dark ? mix(c0, "#020807", dark) : c0, e = e0 * (1 - dark);
  return (
  <mesh geometry={bevel(s[0], s[1], s[2], round ?? Math.min(0.02, Math.min(...s) * 0.2))} material={plastic(c, { rough, emissive: e ? c : undefined, ei: e })} position={p} rotation={r} castShadow={cast} receiveShadow />
  );
};
export const Decal: React.FC<{ tex: THREE.Texture; w: number; h: number; p: V3; r?: V3 }> = ({ tex, w, h, p, r }) => (
  <mesh geometry={geoOf(`dec${w}|${h}`, () => new THREE.PlaneGeometry(w, h))} material={plastic("#ffffff", { map: tex, transparent: true, decal: true, rough: 0.7 })} position={p} rotation={r} receiveShadow renderOrder={2} />
);
/** centred text lines on a (possibly clear) card */
export const words = (key: string, lines: string[], o: { w?: number; h?: number; bg?: string; fg?: string; border?: string; px?: number; font?: string } = {}) =>
  canvasTexture(`w|${key}`, o.w ?? 512, o.h ?? 512, (g, W, H) => {
    if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, W, H); }
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = W * 0.05; g.strokeRect(W * 0.03, W * 0.03, W * 0.94, H - W * 0.06); }
    g.fillStyle = o.fg ?? "#16121c"; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((l, i) => {
      let px = o.px ?? H / (lines.length + 1);
      g.font = `800 ${px}px ${o.font ?? "Poppins"}`;
      const k = (W * 0.84) / g.measureText(l).width;
      if (k < 1) { px *= k; g.font = `800 ${px}px ${o.font ?? "Poppins"}`; }
      g.fillText(l, W / 2, (H * (i + 1)) / (lines.length + 1));
    });
  });

const PC: [string, string][] = [["#ffd23a", "#b01828"], ["#ffffff", "#e0303a"], ["#ff8a1f", "#ffffff"], ["#9fe0ff", "#1a2a6a"], ["#ffb4d0", "#7a1848"]];
export const POSTER = { w: 0.42, h: 0.56 };
export const Poster: React.FC<{ p?: V3; r?: V3; k?: number; s?: number; n?: string }> = ({ p = [0, 0, 0], r, k = 0, s = 1, n }) => {
  const [bg, fg] = PC[k % PC.length];
  return (
    <group position={p} rotation={r} scale={s}>
      <Bx s={[POSTER.w, POSTER.h, 0.008]} p={[0, 0, 0]} c={bg} round={0.002} />
      <Decal tex={words(`poster${k % PC.length}${n ?? ""}`, n ? ["DON'T", "OPEN", "THAT", "DOOR", n] : ["DON'T", "OPEN", "THAT", "DOOR"], { w: 384, h: 512, bg, fg, border: fg, px: n ? 82 : 100 })} w={POSTER.w * 0.98} h={POSTER.h * 0.98} p={[0, 0, 0.007]} />
      {[-0.17, 0.17].map((x) => <Bx key={x} s={[0.09, 0.035, 0.006]} p={[x, 0.27, 0.01]} r={[0, 0, x * 3]} c="#e8e0c0" round={0.001} />)}
    </group>
  );
};
export const Whistle: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p = [0, 0, 0], r, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh geometry={geoOf("whB", () => new THREE.CylinderGeometry(0.036, 0.036, 0.045, 20))} material={plastic("#e8242e", { rough: 0.2 })} rotation={[0, 0, Math.PI / 2]} castShadow />
    <Bx s={[0.04, 0.026, 0.075]} p={[0, 0.02, -0.04]} c="#e8242e" rough={0.2} cast />
    <Bx s={[0.02, 0.006, 0.025]} p={[0, 0.036, -0.012]} c="#2a0a0a" />
    <mesh geometry={geoOf("whR", () => new THREE.TorusGeometry(0.014, 0.004, 8, 16))} material={plastic("#f0e0a0", { rough: 0.2 })} position={[0, -0.005, 0.045]} />
  </group>
);
/** the whistle on its cord, hung on the chest (Blocky's chest slot) */
export const ChestWhistle: React.FC = () => (
  <group>
    {[-1, 1].map((s) => <Bx key={s} s={[0.012, 0.25, 0.012]} p={[s * 0.055, 0.14, 0.022]} r={[0, 0, -s * 0.45]} c="#f4f0e0" round={0.004} />)}
    <Whistle p={[0, 0.01, 0.05]} r={[-1.2, 0, 0]} />
  </group>
);
/** the whistle between the lips (chest slot: the mouth is up and out from the chest) */
export const MouthWhistle: React.FC = () => <Whistle p={[0, 0.325, 0.1]} r={[0, 0, 0]} s={1.05} />;
export const Lunchbox: React.FC = () => (
  <group position={[0, -0.09, 0]} scale={1.25}>
    <Bx s={[0.1, 0.2, 0.28]} p={[0, 0, 0]} c="#8a4fd8" cast />
    <Bx s={[0.106, 0.03, 0.286]} p={[0, 0.02, 0]} c="#ffe14a" />
    <Decal tex={words("1985", ["1985"], { w: 256, h: 128, fg: "#ffffff", px: 100 })} w={0.22} h={0.1} p={[-0.056, -0.05, 0]} r={[0, -Math.PI / 2, 0]} />
    <Decal tex={words("1985", ["1985"], { w: 256, h: 128, fg: "#ffffff", px: 100 })} w={0.22} h={0.1} p={[0.056, -0.05, 0]} r={[0, Math.PI / 2, 0]} />
    <Bx s={[0.03, 0.03, 0.14]} p={[0, 0.13, 0]} c="#ffe14a" />
  </group>
);
/** four wheels under each shoe; put it at the hips' x, z, yaw with the soles 0.075 up */
export const Skates: React.FC<{ p: V3; yaw: number }> = ({ p, yaw }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    {[-0.135, 0.135].map((x) => (
      <group key={x} position={[x, 0, 0]}>
        <Bx s={[0.12, 0.025, 0.28]} p={[0, 0.062, 0]} c="#3a3a48" />
        {[-0.09, 0.09].map((z) => [-0.08, 0.08].map((dx) => (
          <mesh key={`${z}${dx}`} geometry={geoOf("wheel", () => new THREE.CylinderGeometry(0.036, 0.036, 0.04, 16))} material={plastic("#ffe14a", { rough: 0.3 })} position={[dx, 0.036, z]} rotation={[0, 0, Math.PI / 2]} castShadow />
        )))}
      </group>
    ))}
  </group>
);
/** half a tuna sandwich: two slices, pale filling, a bite of lettuce */
export const HalfSandwich: React.FC<{ s?: number }> = ({ s = 1 }) => {
  const tri = (key: string, r: number, h: number) => geoOf(key, () => new THREE.CylinderGeometry(r, r, h, 3));
  return (
    <group scale={s}>
      {[[0, "#e8bb72", 0.17, 0.045], [0.035, "#5bc23a", 0.178, 0.014], [0.056, "#f0d0b8", 0.168, 0.034], [0.094, "#e8bb72", 0.17, 0.045]].map(([y, c, r, h], i) => (
        <mesh key={i} geometry={tri(`tri${i}`, r as number, h as number)} material={plastic(c as string, { rough: 0.7 })} position={[0, y as number, 0]} castShadow receiveShadow />
      ))}
    </group>
  );
};
