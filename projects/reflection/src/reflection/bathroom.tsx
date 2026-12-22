// The bathroom with the mirror, the heart of "The Reflection". The mirror is not a render trick: it is a hole in the
// back wall with the whole room built again behind it, mirrored about the glass. So the reflection is its own actor
// in its own room: it can copy the kid exactly, or (the creepy part) lag, smile, look the wrong way, climb out.
//   room: x BATH.x0..x1, z BATH.glassZ (back wall, the mirror) .. BATH.front, height BATH.h
//   mirror world: anything inside <Mirrored> is reflected about z = BATH.glassZ
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Ball, Bx, Cyl } from "./sets";

export const BATH = {
  o: 40, // centre x
  x0: 38.4, x1: 41.6, glassZ: -1.6, front: 2.6, h: 2.6,
  mirror: { x: 40, y: 1.55, w: 1.5, h: 1.3 }, // the hole in the back wall, from the sink top (0.9) up: a kid can climb through
  sink: { x: 40, z: -1.31, top: 0.88, w: 1.3, d: 0.58 },
  stand: [40, 0, -0.55] as V3, // where you stand at the sink, facing the glass (yaw = PI)
};
/** reflect a point in the glass */
export const mirrorZ = (z: number) => 2 * BATH.glassZ - z;

const tileTex = (key: string, a: string, b: string, rep: [number, number]) => {
  const t = canvasTexture(`bathTiles|${key}`, 256, 256, (g, W, H) => {
    g.fillStyle = b;
    g.fillRect(0, 0, W, H);
    g.fillStyle = a;
    const n = 8, s = W / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  return t;
};
const floorTex = () => {
  const t = canvasTexture("bathFloor", 256, 256, (g, W, H) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#d8dcd8" : "#5a6a72"; g.fillRect((i * W) / 4, (j * H) / 4, W / 4, H / 4); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 2.5);
  return t;
};

/** everything in the room except the mirror wall (built twice: here and behind the glass) */
const RoomBody: React.FC<{ t: number; light?: number }> = ({ t, light = 1 }) => {
  const { x0, x1, glassZ, front, h, sink } = BATH;
  const W = x1 - x0, D = front - glassZ, cx = (x0 + x1) / 2, cz = (glassZ + front) / 2;
  const wall = tileTex("wall", "#cfe3e0", "#a8c0bc", [3, 2.2]);
  return (
    <group>
      <mesh geometry={geoOf(`bathFloor|${W}|${D}`, () => new THREE.PlaneGeometry(W, D))} material={plastic("#ffffff", { map: floorTex(), rough: 0.4 })} position={[cx, 0, cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      <mesh geometry={geoOf(`bathCeil|${W}|${D}`, () => new THREE.PlaneGeometry(W, D))} material={plastic("#e8ece8", { rough: 0.9 })} position={[cx, h, cz]} rotation={[Math.PI / 2, 0, 0]} />
      {/* side walls (the right one has the door) and the front wall */}
      <Bx s={[0.1, h, D]} p={[x0 - 0.05, h / 2, cz]} c="#ffffff" map={wall} round={0} />
      <Bx s={[0.1, h, D - 1.1]} p={[x1 + 0.05, h / 2, glassZ + (D - 1.1) / 2]} c="#ffffff" map={wall} round={0} />
      <Bx s={[0.1, h - 2.05, 1.1]} p={[x1 + 0.05, 2.05 + (h - 2.05) / 2, front - 0.55]} c="#ffffff" map={wall} round={0} />
      <Bx s={[0.04, 2.05, 0.95]} p={[x1 + 0.02, 1.025, front - 0.55]} c="#e8e0d0" />
      <Ball r={0.035} p={[x1 - 0.02, 1.0, front - 0.95]} c="#c8a040" />
      <Bx s={[W, h, 0.1]} p={[cx, h / 2, front + 0.05]} c="#ffffff" map={wall} round={0} cast={false} />
      {/* the sink unit under the mirror */}
      <group position={[sink.x, 0, sink.z]}>
        <Bx s={[sink.w, sink.top - 0.06, sink.d]} p={[0, (sink.top - 0.06) / 2, 0]} c="#5a7a9a" round={0.03} />
        {[-0.3, 0.3].map((x) => <Bx key={x} s={[0.5, 0.62, 0.02]} p={[x, 0.42, sink.d / 2 + 0.01]} c="#6a8aaa" round={0.01} />)}
        {[-0.3, 0.3].map((x) => <Bx key={`k${x}`} s={[0.1, 0.025, 0.03]} p={[x, 0.66, sink.d / 2 + 0.03]} c="#d8d8d8" />)}
        <Bx s={[sink.w + 0.04, 0.06, sink.d + 0.04]} p={[0, sink.top - 0.03, 0.01]} c="#f4f4f0" round={0.02} />
        <Bx s={[0.5, 0.05, 0.34]} p={[0, sink.top + 0.005, 0.04]} c="#d8e4ec" round={0.04} />
        <Cyl r={0.025} h={0.2} p={[0, sink.top + 0.1, -0.2]} c="#d8d8de" rough={0.2} />
        <Bx s={[0.04, 0.04, 0.16]} p={[0, sink.top + 0.19, -0.13]} c="#d8d8de" rough={0.2} />
        {/* the cup with two toothbrushes, the soap */}
        <Cyl r={0.045} r2={0.04} h={0.12} p={[-0.45, sink.top + 0.06, -0.12]} c="#ffb020" />
        <Bx s={[0.02, 0.2, 0.02]} p={[-0.47, sink.top + 0.17, -0.12]} r={[0, 0, 0.2]} c="#2ab0a0" />
        <Bx s={[0.02, 0.2, 0.02]} p={[-0.43, sink.top + 0.17, -0.12]} r={[0, 0, -0.2]} c="#e0303a" />
        <Bx s={[0.12, 0.05, 0.08]} p={[0.45, sink.top + 0.03, -0.1]} c="#ff9ac0" round={0.02} />
      </group>
      {/* towel rail + towel on the left wall, a bath mat */}
      <Bx s={[0.04, 0.04, 0.7]} p={[x0 + 0.06, 1.2, 0.3]} c="#c8c8d0" />
      <Bx s={[0.05, 0.8, 0.5]} p={[x0 + 0.09, 0.82, 0.3]} c="#ff7a5a" round={0.03} />
      <Bx s={[0.9, 0.02, 0.55]} p={[sink.x, 0.01, -0.45]} c="#5ab8a8" round={0.01} />
      {/* the light above the mirror: a warm strip (the only lamp) */}
      <Bx s={[1.1, 0.07, 0.1]} p={[BATH.mirror.x, BATH.mirror.y + BATH.mirror.h / 2 + 0.16, glassZ + 0.08]} c="#fff0c8" e={0.3 * light} />
      <pointLight position={[BATH.mirror.x, 2.35, glassZ + 0.6]} intensity={2.6 * light} distance={5} color="#ffe2b8" />
      {/* a clock on the side wall: 3:00 is when they come home */}
      <group position={[x0 + 0.02, 2.05, -0.6]} rotation={[0, Math.PI / 2, 0]}>
        <Cyl r={0.16} h={0.04} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c="#f4f4f0" />
        <Bx s={[0.015, 0.1, 0.01]} p={[0, 0.045, 0.025]} c="#1a1a22" />
        <Bx s={[0.08, 0.015, 0.01]} p={[0.035, 0, 0.026]} c="#1a1a22" />
      </group>
      {t < 0 ? null : null}
    </group>
  );
};

/** the back wall with the mirror hole, the frame and the glass */
const MirrorWall: React.FC<{ fog?: number }> = ({ fog = 0 }) => {
  const { x0, x1, glassZ: z, h, mirror: m } = BATH;
  const W = x1 - x0, cx = (x0 + x1) / 2;
  const wall = tileTex("wall", "#cfe3e0", "#a8c0bc", [3, 2.2]);
  const L = m.x - m.w / 2, R = m.x + m.w / 2, B = m.y - m.h / 2, T = m.y + m.h / 2;
  return (
    <group>
      <Bx s={[L - x0, h, 0.1]} p={[(x0 + L) / 2, h / 2, z - 0.05]} c="#ffffff" map={wall} round={0} />
      <Bx s={[x1 - R, h, 0.1]} p={[(R + x1) / 2, h / 2, z - 0.05]} c="#ffffff" map={wall} round={0} />
      <Bx s={[m.w, B, 0.1]} p={[m.x, B / 2, z - 0.05]} c="#ffffff" map={wall} round={0} />
      <Bx s={[m.w, h - T, 0.1]} p={[m.x, (h + T) / 2, z - 0.05]} c="#ffffff" map={wall} round={0} />
      {/* frame */}
      {[[m.w + 0.12, 0.06, m.x, T + 0.03], [m.w + 0.12, 0.06, m.x, B - 0.03]].map(([w, hh, x, y], i) => <Bx key={i} s={[w, hh, 0.05]} p={[x, y, z + 0.02]} c="#c8ccd4" rough={0.25} />)}
      {[L - 0.03, R + 0.03].map((x, i) => <Bx key={`v${i}`} s={[0.06, m.h, 0.05]} p={[x, m.y, z + 0.02]} c="#c8ccd4" rough={0.25} />)}
      {/* the glass: a faint cool sheen (and steam when fog > 0) */}
      <mesh geometry={geoOf(`glass|${m.w}|${m.h}`, () => new THREE.PlaneGeometry(m.w, m.h))} material={plastic("#dfeeff", { rough: 0.05, transparent: true, opacity: 0.08 + 0.5 * fog })} position={[m.x, m.y, z + 0.004]} />
      {W < 0 ? null : null}
      {cx < -1e9 ? null : null}
    </group>
  );
};

/** wrap mirror-world content: reflected about the glass */
export const Mirrored: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <group position={[0, 0, 2 * BATH.glassZ]} scale={[1, 1, -1]}>{children}</group>
);

/** the bathroom. children = the real side; mirror = extra mirror-world actors and props, given in REAL coordinates
 *  (they are reflected for you), so the reflection of a kid at the sink is that kid's pose, passed into mirror. */
export const Bathroom: React.FC<{ t: number; light?: number; fog?: number; children?: React.ReactNode; mirror?: React.ReactNode }> = ({ t, light = 1, fog = 0, children, mirror }) => (
  <group>
    <RoomBody t={t} light={light} />
    <MirrorWall fog={fog} />
    <Mirrored>
      <RoomBody t={t} light={light} />
      {mirror}
    </Mirrored>
    {children}
  </group>
);
