// The school of "The Reflection": a classroom (tests: the reflection gets the A+) and the gym (gym class and, at the
// far end, picture day: the mottled blue backdrop, a stool, the camera on a tripod, an umbrella light).
//   classroom: x CLASS.o +- 3.5, z -3.5 .. 3.5, the board on the back wall (z = -3.5), windows on the left wall
//   gym:       x GYM.o +- 5,    z -7 .. 5,     the backdrop at the back (z = -7), a hoop on the right wall
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { textTex } from "../library/props";
import { Ball, Bx, Card, Cyl } from "./sets";

export const CLASS = {
  o: 80, w: 7, back: -3.5, front: 3.5, h: 3.0,
  /** desks: [x, z]; each kid sits at z + 0.45 facing the board (yaw PI) */
  desks: [-2, 0, 2].flatMap((x) => [-1.2, 0.4, 2.0].map((z) => [80 + x, z] as [number, number])),
  teacher: [80 + 1.9, 0, -2.6] as V3,
  board: { x: 80, y: 1.65, w: 3.6, h: 1.25 },
};
export const GYM = {
  o: 100, w: 10, back: -7, front: 5, h: 5,
  backdrop: { x: 100, z: -6.6, w: 2.6, h: 2.6 },
  stool: [100, 0, -5.7] as V3, // the kid sits here for the photo, facing +z
  camera: [100, 0, -3.6] as V3, // the photographer stands behind it, facing -z
  hoop: [104.7, 3.05, -1] as V3,
};

const wallTex = (key: string, a: string, b: string) => {
  const t = canvasTexture(`schoolWall|${key}`, 256, 256, (g, W, H) => {
    g.fillStyle = a; g.fillRect(0, 0, W, H);
    g.fillStyle = b; g.fillRect(0, H * 0.62, W, H * 0.38);
    g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(0, H * 0.6, W, 6);
  });
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1);
  return t;
};
const planksTex = () => {
  const t = canvasTexture("gymFloor", 512, 512, (g, W, H) => {
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#d8a868" : "#cc9a58"; g.fillRect((i * W) / 16, 0, W / 16, H); }
    g.fillStyle = "rgba(0,0,0,0.06)"; for (let i = 0; i < 16; i++) g.fillRect((i * W) / 16, 0, 2, H);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  return t;
};
const lino = () => {
  const t = canvasTexture("classFloor", 256, 256, (g, W, H) => {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#c8c0b0" : "#b8b0a0"; g.fillRect((i * W) / 4, (j * H) / 4, W / 4, H / 4); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  return t;
};
const boardTex = (lines: string[]) =>
  canvasTexture(`board|${lines.join("/")}`, 1024, 360, (g, W, H) => {
    g.fillStyle = "#24483a"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#f4f4ea"; g.font = "bold 96px Poppins, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    lines.forEach((l, i) => g.fillText(l, W / 2, H * ((i + 1) / (lines.length + 1))));
  });
/** a test paper with a big hand-written grade in a circle */
export const gradeTex = (grade: string, good: boolean) =>
  canvasTexture(`grade|${grade}`, 256, 340, (g, W, H) => {
    g.fillStyle = "#fbfbf4"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#9ab8d8"; for (let y = 120; y < H - 10; y += 26) g.fillRect(18, y, W - 36, 3);
    g.fillStyle = "#6a6a7a"; for (let y = 128; y < H - 30; y += 26) g.fillRect(24, y - 12, 60 + ((y * 37) % 120), 8);
    const col = good ? "#e02a2a" : "#e02a2a";
    g.strokeStyle = col; g.lineWidth = 8; g.beginPath(); g.arc(W * 0.7, 64, 50, 0, Math.PI * 2); g.stroke();
    g.fillStyle = col; g.font = "bold 62px Poppins, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(grade, W * 0.7, 66);
  });
export const TestPaper: React.FC<{ p: V3; r?: V3; grade: string; good?: boolean; s?: number }> = ({ p, r, grade, good = true, s = 1 }) => (
  <Card tex={gradeTex(grade, good)} w={0.21 * s} h={0.28 * s} p={p} r={r ?? [-Math.PI / 2, 0, 0]} />
);

const Desk: React.FC<{ p: V3; paper?: string }> = ({ p, paper }) => (
  <group position={p}>
    <Bx s={[0.7, 0.04, 0.5]} p={[0, 0.66, 0]} c="#d8b080" />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Bx key={i} s={[0.035, 0.64, 0.035]} p={[a * 0.31, 0.32, b * 0.21]} c="#4a5a6a" />)}
    {/* the chair, on the kid's side (+z) */}
    <Bx s={[0.4, 0.04, 0.38]} p={[0, 0.42, 0.5]} c="#2a7de1" />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Bx key={`c${i}`} s={[0.03, 0.42, 0.03]} p={[a * 0.17, 0.21, 0.5 + b * 0.16]} c="#4a5a6a" />)}
    <Bx s={[0.4, 0.36, 0.04]} p={[0, 0.66, 0.7]} c="#2a7de1" />
    {paper ? <TestPaper p={[0.05, 0.685, 0.02]} r={[-Math.PI / 2, 0, 0.15]} grade={paper} /> : null}
  </group>
);

export const Classroom: React.FC<{ t: number; papers?: Record<number, string>; board?: string[]; children?: React.ReactNode }> = ({ papers = {}, board = ["SPELLING TEST", "FRIDAY"], children }) => {
  const { o, w, back, front, h } = CLASS;
  const D = front - back, cz = (back + front) / 2;
  const wall = wallTex("class", "#f4e8c8", "#7ab0c8");
  return (
    <group>
      <mesh geometry={geoOf(`classFloor|${w}`, () => new THREE.PlaneGeometry(w, D))} material={plastic("#ffffff", { map: lino(), rough: 0.5 })} position={[o, 0, cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      <mesh geometry={geoOf(`classCeil|${w}`, () => new THREE.PlaneGeometry(w, D))} material={plastic("#f4f0e6", { rough: 0.9, emissive: "#f4f0e6", ei: 0.3 })} position={[o, h, cz]} rotation={[Math.PI / 2, 0, 0]} />
      <Bx s={[w, h, 0.1]} p={[o, h / 2, back - 0.05]} c="#ffffff" map={wall} round={0} />
      <Bx s={[w, h, 0.1]} p={[o, h / 2, front + 0.05]} c="#ffffff" map={wall} round={0} cast={false} />
      <Bx s={[0.1, h, D]} p={[o + w / 2 + 0.05, h / 2, cz]} c="#ffffff" map={wall} round={0} />
      {/* left wall: three big windows (bright sky) */}
      <Bx s={[0.1, 0.9, D]} p={[o - w / 2 - 0.05, 0.45, cz]} c="#ffffff" map={wall} round={0} />
      <Bx s={[0.1, h - 2.4, D]} p={[o - w / 2 - 0.05, (h + 2.4) / 2, cz]} c="#ffffff" map={wall} round={0} />
      {[-2.2, 0, 2.2].map((z) => <Bx key={z} s={[0.04, 1.5, 1.8]} p={[o - w / 2 - 0.02, 1.65, z]} c="#cfe8ff" e={0.85} cast={false} />)}
      {[-3.3, -1.1, 1.1, 3.3].map((z) => <Bx key={`m${z}`} s={[0.12, 1.5, 0.12]} p={[o - w / 2 + 0.02, 1.65, z]} c="#f4f0e6" />)}
      <pointLight position={[o - 1.5, 2.4, 0]} intensity={2.2} distance={8} color="#fff4e0" />
      {/* the board, a clock at 3:00 */}
      <Bx s={[CLASS.board.w + 0.12, CLASS.board.h + 0.12, 0.05]} p={[CLASS.board.x, CLASS.board.y, back + 0.03]} c="#b8a080" />
      <Card tex={boardTex(board)} w={CLASS.board.w} h={CLASS.board.h} p={[CLASS.board.x, CLASS.board.y, back + 0.06]} />
      <Bx s={[CLASS.board.w, 0.04, 0.08]} p={[CLASS.board.x, CLASS.board.y - CLASS.board.h / 2 - 0.06, back + 0.08]} c="#b8a080" />
      <group position={[o + 2.6, 2.45, back + 0.03]}>
        <Cyl r={0.2} h={0.05} p={[0, 0, 0]} rot={[Math.PI / 2, 0, 0]} c="#f4f4f0" />
        <Bx s={[0.02, 0.13, 0.01]} p={[0, 0.06, 0.03]} c="#1a1a22" />
        <Bx s={[0.1, 0.02, 0.01]} p={[0.045, 0, 0.031]} c="#1a1a22" />
      </group>
      {/* posters */}
      {[["READ!", "#e8402a", -2.6], ["A+", "#2a7de1", 2.9]].map(([s, c, x]) => (
        <Card key={s as string} tex={textTex(`poster${s}`, [s as string], { w: 256, h: 320, bg: c as string, fg: "#ffffff" })} w={0.5} h={0.62} p={[o + (x as number), 1.75, back + 0.01]} />
      ))}
      {/* the teacher's desk + apple */}
      <group position={CLASS.teacher}>
        <Bx s={[1.3, 0.76, 0.66]} p={[0, 0.38, 0]} c="#8a5a32" />
        <Ball r={0.05} p={[0.4, 0.81, 0.1]} c="#e8302a" />
        {[0, 1, 2].map((i) => <Bx key={i} s={[0.24, 0.015, 0.3]} p={[-0.3, 0.77 + i * 0.016, 0]} r={[0, i * 0.12, 0]} c="#fbfbf4" />)}
      </group>
      {CLASS.desks.map(([x, z], i) => <Desk key={i} p={[x, 0, z]} paper={papers[i]} />)}
      {children}
    </group>
  );
};

const backdropTex = () =>
  canvasTexture("photoBackdrop", 512, 512, (g, W, H) => {
    const gr = g.createRadialGradient(W / 2, H * 0.45, 20, W / 2, H / 2, W * 0.7);
    gr.addColorStop(0, "#6a9ad8"); gr.addColorStop(1, "#1e3a78");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      const x = (i * 137.5) % W, y = (i * 71.3 + (i % 7) * 29) % H;
      g.fillStyle = `rgba(255,255,255,${0.03 + (i % 5) * 0.012})`; g.beginPath(); g.arc(x, y, 10 + (i % 9) * 3, 0, Math.PI * 2); g.fill();
    }
  });

export const Gym: React.FC<{ t: number; flash?: number; ball?: V3; children?: React.ReactNode }> = ({ flash = 0, ball, children }) => {
  const { o, w, back, front, h } = GYM;
  const D = front - back, cz = (back + front) / 2;
  const wall = wallTex("gym", "#e8e0d0", "#c84a3a");
  const B = GYM.backdrop;
  return (
    <group>
      <mesh geometry={geoOf(`gymFloor|${w}`, () => new THREE.PlaneGeometry(w, D))} material={plastic("#ffffff", { map: planksTex(), rough: 0.35 })} position={[o, 0, cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
      {/* court lines: centre line and circle */}
      <Bx s={[w, 0.004, 0.06]} p={[o, 0.003, 0.4]} c="#f4f4f0" cast={false} />
      <mesh geometry={geoOf("gymCircle", () => new THREE.RingGeometry(1.0, 1.06, 48))} material={plastic("#f4f4f0")} position={[o, 0.004, 0.4]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh geometry={geoOf(`gymCeil|${w}`, () => new THREE.PlaneGeometry(w, D))} material={plastic("#d8d8d0", { rough: 0.9, emissive: "#d8d8d0", ei: 0.25 })} position={[o, h, cz]} rotation={[Math.PI / 2, 0, 0]} />
      {[-3, 0, 3].map((z) => <Bx key={z} s={[0.6, 0.06, 0.6]} p={[o, h - 0.05, z]} c="#fff8e8" e={1.0} cast={false} />)}
      <pointLight position={[o, h - 0.6, -1]} intensity={3.4} distance={12} color="#fff4e0" />
      <Bx s={[w, h, 0.1]} p={[o, h / 2, back - 0.05]} c="#ffffff" map={wall} round={0} />
      <Bx s={[w, h, 0.1]} p={[o, h / 2, front + 0.05]} c="#ffffff" map={wall} round={0} cast={false} />
      {[-1, 1].map((k) => <Bx key={k} s={[0.1, h, D]} p={[o + k * (w / 2 + 0.05), h / 2, cz]} c="#ffffff" map={wall} round={0} />)}
      {/* bleachers on the left wall */}
      {[0, 1, 2, 3].map((i) => <Bx key={i} s={[0.5, 0.4 + i * 0.4, 6]} p={[o - w / 2 + 0.25 + (3 - i) * 0.5, (0.4 + i * 0.4) / 2, 0]} c={i % 2 ? "#8a5a32" : "#9a6a3a"} />)}
      {/* the hoop on the right wall */}
      <group position={GYM.hoop}>
        <Bx s={[0.05, 1.05, 1.8]} p={[0.25, 0.45, 0]} c="#f4f4f0" />
        <Bx s={[0.02, 0.45, 0.6]} p={[0.22, 0.3, 0]} c="#e8402a" />
        <mesh geometry={geoOf("hoopRing", () => new THREE.TorusGeometry(0.23, 0.018, 8, 24))} material={plastic("#ff6a1a", { rough: 0.4 })} position={[-0.05, 0, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <Bx s={[0.5, 0.05, 0.05]} p={[0.05, -0.02, 0]} c="#ff6a1a" />
      </group>
      {ball ? <Ball r={0.12} p={ball} c="#e8702a" rough={0.6} /> : null}
      {/* picture day at the back: the mottled backdrop on a stand, the stool, the camera + tripod, an umbrella light */}
      <Card tex={backdropTex()} w={B.w} h={B.h} p={[B.x, 0.35 + B.h / 2, B.z]} />
      <Bx s={[B.w + 0.1, 0.06, 0.06]} p={[B.x, 0.38 + B.h, B.z - 0.02]} c="#2a2a30" />
      {[-1, 1].map((k) => <Bx key={k} s={[0.04, B.h + 0.4, 0.04]} p={[B.x + k * (B.w / 2 + 0.05), (B.h + 0.4) / 2, B.z - 0.02]} c="#2a2a30" />)}
      <group position={GYM.stool}>
        <Cyl r={0.18} h={0.05} p={[0, 0.5, 0]} c="#2a2a30" />
        {[0, 1, 2].map((i) => <Bx key={i} s={[0.03, 0.5, 0.03]} p={[Math.sin(i * 2.09) * 0.13, 0.25, Math.cos(i * 2.09) * 0.13]} c="#4a4a50" />)}
      </group>
      <group position={GYM.camera}>
        {[0, 1, 2].map((i) => <Bx key={i} s={[0.025, 1.3, 0.025]} p={[Math.sin(i * 2.09) * 0.18, 0.62, Math.cos(i * 2.09) * 0.18]} r={[Math.cos(i * 2.09) * -0.14, 0, Math.sin(i * 2.09) * 0.14]} c="#2a2a30" />)}
        <Bx s={[0.26, 0.18, 0.16]} p={[0, 1.36, 0]} c="#1a1a22" round={0.03} />
        <Cyl r={0.06} h={0.14} p={[0, 1.36, -0.14]} rot={[Math.PI / 2, 0, 0]} c="#2a2a30" rough={0.2} />
        <Cyl r={0.045} h={0.01} p={[0, 1.36, -0.215]} rot={[Math.PI / 2, 0, 0]} c="#6aa0e8" rough={0.05} e={0.3} />
        <Bx s={[0.08, 0.04, 0.05]} p={[0.06, 1.47, 0]} c="#e8e8ec" e={4 * flash} />
      </group>
      <group position={[GYM.stool[0] + 1.3, 0, GYM.stool[2] + 1.0]} rotation={[0, -2.4, 0]}>
        <Bx s={[0.03, 1.9, 0.03]} p={[0, 0.95, 0]} c="#2a2a30" />
        <mesh geometry={geoOf("umbrella", () => new THREE.ConeGeometry(0.55, 0.35, 12, 1, true))} material={plastic("#f4f4f8", { rough: 0.6, side: THREE.DoubleSide, emissive: "#ffffff", ei: 0.25 + 2.5 * flash })} position={[0, 1.95, 0.25]} rotation={[-Math.PI / 2, 0, 0]} />
      </group>
      {flash > 0 ? <pointLight position={[GYM.camera[0], 1.5, GYM.camera[2] - 0.3]} intensity={30 * flash} distance={6} color="#ffffff" /> : null}
      {children}
    </group>
  );
};
