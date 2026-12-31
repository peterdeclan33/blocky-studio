// Monsters that are not built on the blocky body: a walking eyeball, a jelly that has swallowed things, a giant hand.
// Origin on the floor, facing +z; every move is a pure function of t.
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Ball, Bx, Card, Cyl } from "./home";

type P = { p: V3; yaw?: number; s?: number; t: number; mood?: "happy" | "sad" };
const eye = (key: string, iris: string) => canvasTexture(`mEye|${key}`, 256, 256, (g, W) => {
  g.clearRect(0, 0, W, W); const c = W / 2, d = (r: number, f: string, x = c, y = c) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  d(104, "#17161c"); d(92, iris); d(54, "#17161c"); d(26, "#ffffff", c + 34, c - 40); d(12, "#ffffff", c - 34, c + 36);
});
const mouth = (mood: "happy" | "sad", teeth: number) => canvasTexture(`mMouth|${mood}|${teeth}`, 512, 256, (g, W, H) => {
  g.clearRect(0, 0, W, H); g.lineWidth = 16; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#17161c";
  const path = () => { g.beginPath(); if (mood === "happy") { g.moveTo(50, 60); g.quadraticCurveTo(W / 2, 90, W - 50, 60); g.quadraticCurveTo(W / 2, 330, 50, 60); } else { g.moveTo(70, 210); g.quadraticCurveTo(W / 2, 10, W - 70, 210); g.quadraticCurveTo(W / 2, 130, 70, 210); } g.closePath(); };
  path(); g.fillStyle = "#7a1030"; g.fill(); g.save(); path(); g.clip(); g.fillStyle = "#ffffff";
  for (let i = 0; i < teeth; i++) { const w = (W - 100) / teeth, x = 50 + i * w, top = mood === "happy" ? 50 : 40; g.beginPath(); g.moveTo(x, top); g.lineTo(x + w, top); g.lineTo(x + w / 2, top + 62 + 26 * (i % 2)); g.fill(); }
  g.restore(); path(); g.stroke();
});
const Boot: React.FC<{ p: V3; c: string }> = ({ p, c }) => <Bx s={[0.2, 0.13, 0.3]} p={[p[0], p[1] + 0.065, p[2] + 0.04]} c={c} round={0.04} />;

/** a giant eyeball on bird legs, in boots and a very small hat, with its own suitcase */
export const Eyeball: React.FC<P & { bag?: boolean }> = ({ p, yaw = 0, s = 1, t, mood = "happy", bag }) => {
  const b = 0.02 * Math.sin(t * 5), lid = mood === "sad" ? 0.12 : -0.2;
  return (
    <group position={p} rotation={[0, yaw, 0.04 * Math.sin(t * 2.6)]} scale={s}>
      {[-1, 1].map((k) => <group key={k}><Cyl r={0.035} h={0.5} p={[k * 0.17, 0.34, 0]} c="#ff9a2a" /><Boot p={[k * 0.17, 0, 0]} c="#e0342a" /></group>)}
      <group position={[0, 1.02 + b, 0]}>
        <Ball r={0.5} p={[0, 0, 0]} c="#fff8f0" rough={0.25} />
        <Card tex={eye("big", "#28b8c8")} w={0.6} h={0.6} p={[0, -0.02, 0.505]} />
        <mesh geometry={geoOf("mLid", () => new THREE.SphereGeometry(0.535, 30, 16, 0, Math.PI * 2, 0, Math.PI / 2))} material={plastic("#e86aa0", { rough: 0.5, side: THREE.DoubleSide })} rotation={[-0.42 + lid, 0, 0]} castShadow />
        {[-0.24, 0, 0.24].map((x) => <Bx key={x} s={[0.035, 0.16, 0.035]} p={[x, 0.36 - lid * 0.5, 0.44]} r={[0.9, 0, -x * 1.6]} c="#17161c" />)}
        <Cyl r={0.2} h={0.03} p={[0.1, 0.53, 0]} c="#2a2430" /><Cyl r={0.12} h={0.16} p={[0.1, 0.61, 0]} c="#2a2430" /><Cyl r={0.125} h={0.04} p={[0.1, 0.56, 0]} c="#ffd23a" />
        {[-1, 1].map((k) => <group key={k} position={[k * 0.48, -0.1, 0.05]} rotation={[0, 0, k * (0.5 + (k < 0 && mood === "happy" ? 1.7 + 0.25 * Math.sin(t * 9) : 0))]}><Cyl r={0.035} h={0.44} p={[0, -0.22, 0]} c="#e86aa0" /><Ball r={0.08} p={[0, -0.46, 0]} c="#ffffff" /></group>)}
      </group>
      {bag ? <Bx s={[0.4, 0.28, 0.14]} p={[0.72, 0.3, 0.06]} c="#3a9af0" round={0.03} /> : null}
    </group>
  );
};
/** a wobbling see-through jelly with five eyes; it has eaten a sock, a clock and a spoon */
export const Jelly: React.FC<P> = ({ p, yaw = 0, s = 1, t, mood = "happy" }) => {
  const w = 0.05 * Math.sin(t * 6);
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={[s * (1 + w), s * (1 - w), s * (1 + w)]}>
      <Cyl r={0.17} h={0.05} p={[0.2, 0.72, 0.02]} rot={[1.4, 0, 0.2]} c="#ffd23a" /><Cyl r={0.13} h={0.055} p={[0.2, 0.72, 0.025]} rot={[1.4, 0, 0.2]} c="#ffffff" />
      <Bx s={[0.13, 0.34, 0.1]} p={[-0.25, 0.4, 0]} r={[0, 0, 0.4]} c="#ff4a3a" round={0.04} /><Bx s={[0.24, 0.12, 0.1]} p={[-0.12, 0.26, 0]} r={[0, 0, 0.4]} c="#ffffff" round={0.04} />
      <Bx s={[0.03, 0.4, 0.03]} p={[0.27, 0.32, 0]} r={[0, 0, -0.7]} c="#dfe6f0" />
      <mesh geometry={geoOf("jelly", () => { const g = new THREE.SphereGeometry(0.56, 32, 24); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i); if (y < 0) { a.setX(i, a.getX(i) * (1 - y * 0.35)); a.setZ(i, a.getZ(i) * (1 - y * 0.35)); } a.setY(i, Math.max(-0.48, y * 1.05)); } g.computeVertexNormals(); return g; })} material={plastic("#ff6ac8", { transparent: true, opacity: 0.55, rough: 0.12, emissive: "#ff3aa8", ei: 0.18 })} position={[0, 0.5, 0]} />
      {[[-0.24, 0.72, 0.15], [0.0, 0.86, 0.2], [0.25, 0.7, 0.13], [-0.1, 0.62, 0.1], [0.12, 0.64, 0.11]].map(([x, y, r], i) => {
        const z = Math.sqrt(Math.max(0.02, 0.33 - x * x - (y - 0.5) * (y - 0.5) * 0.9));
        return <group key={i} position={[x, y, z]}><Ball r={r * 0.72} p={[0, 0, -0.02]} c="#ffffff" /><Card tex={eye("jelly", "#ffb52a")} w={r} h={r} p={[0, 0, r * 0.72 - 0.012]} /></group>;
      })}
      <Card tex={mouth(mood, 5)} w={0.52} h={0.26} p={[0, 0.35, 0.62]} />
    </group>
  );
};
/** a giant hand that walks about on two feet: a mouth in the palm, an eye on every fingertip */
export const Hand: React.FC<P> = ({ p, yaw = 0, s = 1, t, mood = "happy" }) => {
  const c = "#ffb84a";
  return (
    <group position={p} rotation={[0, yaw, 0.03 * Math.sin(t * 3)]} scale={s}>
      {[-1, 1].map((k) => <group key={k}><Cyl r={0.06} h={0.24} p={[k * 0.2, 0.2, 0]} c="#d88a2a" /><Boot p={[k * 0.2, 0, 0]} c="#5a3fc8" /></group>)}
      <Bx s={[0.92, 0.84, 0.32]} p={[0, 0.74, 0]} c={c} round={0.14} />
      <Bx s={[0.98, 0.16, 0.38]} p={[0, 0.36, 0]} c="#5a3fc8" round={0.06} />
      {[-0.345, -0.115, 0.115, 0.345].map((x, i) => {
        const h = [0.46, 0.62, 0.66, 0.42][i], a = -x * 0.42 + 0.07 * Math.sin(t * 5 + i * 1.3);
        return <group key={i} position={[x, 1.06, 0]} rotation={[0, 0, a]}><Bx s={[0.2, h, 0.24]} p={[0, h / 2, 0]} c={c} round={0.09} /><Ball r={0.105} p={[0, h - 0.06, 0.11]} c="#ffffff" /><Card tex={eye(`hand${i % 2}`, i % 2 ? "#7a40e0" : "#2ab86a")} w={0.15} h={0.15} p={[0, h - 0.06, 0.219]} /></group>;
      })}
      <group position={[0.44, 0.62, 0]} rotation={[0, 0, -0.95 + 0.12 * Math.sin(t * 4)]}><Bx s={[0.22, 0.52, 0.26]} p={[0, 0.24, 0]} c={c} round={0.1} /></group>
      <Card tex={mouth(mood, 7)} w={0.72} h={0.36} p={[0, 0.7, 0.166]} />
    </group>
  );
};
