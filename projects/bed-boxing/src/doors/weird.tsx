// The creepy layer: eyes in the dark, long fingers, a ballot box that bites, faces at windows, a smiling moon.
import React from "react";
import * as THREE from "three";
import { Blocky, FaceDecal, handOf } from "../blocky/Blocky";
import type { Look } from "../blocky/Blocky";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { Ball, Bx, Tube } from "./kit";

/** what the sets should do in this shot: night = bare trees and more watchers, peek = somebody at the window */
export const WeirdC = React.createContext<{ night: boolean; peek: boolean }>({ night: false, peek: false });

/** a pair of glowing eyes with pinprick pupils */
export const Eyes: React.FC<{ p: V3; k?: number; c?: string; look?: number; roll?: number }> = ({ p, k = 1, c = "#f4ffd0", look = 0, roll = 0 }) => (<group position={p} scale={k} rotation={[0, 0, roll]}>{[-1, 1].map((q) => <React.Fragment key={q}><Ball r={0.05} s={[1, 1.15, 0.2]} p={[q * 0.075, 0, 0]} c={c} e={1.1} /><Ball r={0.014} s={[1, 1, 0.4]} p={[q * 0.075 + look * 0.02, 0, 0.012]} c="#08080c" /></React.Fragment>)}</group>);

/** four pale fingers curling over an edge. dir: which way they point */
export const Fingers: React.FC<{ p: V3; dir?: "x" | "y"; flip?: boolean; c?: string; l?: number }> = ({ p, dir = "x", flip, c = "#cfc8bc", l = 0.24 }) => (<group position={p} rotation={[0, 0, (dir === "y" ? -Math.PI / 2 : 0) + (flip ? Math.PI : 0)]}>{[0, 1, 2, 3].map((i) => <React.Fragment key={i}><Bx s={[l * [0.85, 1, 0.95, 0.75][i], 0.05, 0.05]} p={[(l * [0.85, 1, 0.95, 0.75][i]) / 2, (i - 1.5) * 0.075, 0]} r={[0, 0, (i - 1.5) * 0.1]} c={c} round={0.02} /></React.Fragment>)}</group>);

/** the dark behind the front door: eyes, and hands on the frame. x, z = the doorway */
export const Void: React.FC<{ x?: number; z?: number; hands?: boolean; clear?: number }> = ({ x = 0, z = -2.5, hands = true, clear = 0 }) => (<group position={[x, 0, z]}>
  {([[-0.42, 1.95, 1.0, 0.15], [0.3, 2.0, 0.8, -0.1], [-0.05, 1.75, 0.65, 0], [-0.46, 1.5, 0.75, -0.2], [0.42, 1.55, 1.05, 0.1], [-0.44, 1.05, 0.9, 0.1], [0.46, 1.1, 0.7, 0], [-0.4, 0.62, 0.7, -0.15], [0.42, 0.62, 0.9, 0.2], [0.05, 2.12, 0.55, 0.3], [-0.42, 0.24, 0.6, 0], [0.4, 0.26, 0.55, 0]] as number[][]).filter(([a]) => Math.abs(a) >= clear).map(([a, y, k, r], i) => <Eyes key={i} p={[a, y, 0]} k={k} roll={r} look={-Math.sign(a)} c={i % 4 === 1 ? "#ffe0a0" : "#eaffd0"} />)}
  {hands ? <><Fingers p={[-0.62, 1.35, 0.17]} flip /><Fingers p={[-0.62, 0.7, 0.17]} flip l={0.2} /><Fingers p={[-0.2, 2.2, 0.17]} dir="y" flip l={0.2} /></> : null}
</group>);

const Tooth: React.FC<{ p: V3; k?: number; up?: boolean }> = ({ p, k = 1, up }) => (<mesh position={p} rotation={[up ? 0 : Math.PI, Math.PI / 4, 0]} castShadow><coneGeometry args={[0.052 * k, 0.13 * k, 4]} /><meshStandardMaterial color="#fff6dc" roughness={0.35} /></mesh>);
/** teeth and eyes for the ballot box (box frame: 0.8 wide, 0.62 high, front at z = 0.31) */
export const Bite: React.FC<{ open?: boolean }> = ({ open }) => (<>
  {Array.from({ length: 8 }, (_, i) => <Tooth key={i} p={[-0.35 + i * 0.1, open ? 0.68 : 0.56, 0.32]} up={open} />)}
  {open ? <group position={[0, 0.63, -0.31]} rotation={[-1.25, 0, 0]}>{Array.from({ length: 8 }, (_, i) => <Tooth key={i} p={[-0.35 + i * 0.1, -0.08, 0.64]} />)}</group> : null}
  {[-1, 1].map((q) => { const y = open ? 1.36 : 0.8, z = open ? -0.05 : 0.2; return <React.Fragment key={q}><Ball r={0.13} p={[q * 0.2, y, z]} c="#fffbe8" /><Ball r={0.04} s={[1, 1, 0.5]} p={[q * 0.19, y, z + 0.12]} c="#0a0a10" /></React.Fragment>; })}
</>);
export const Tongue: React.FC = () => <Tube r={0.055} c="#ff5a7a" pts={[[0.2, 0.62, 0.2], [0.3, 0.72, 0.4], [0.46, 0.6, 0.5], [0.52, 0.36, 0.48], [0.6, 0.24, 0.5], [0.68, 0.32, 0.52]]} />;

/** the Vote Man with long fingers on both hands */
export const Tall: React.FC<{ pose: Pose; look: Look; e: Emotion }> = ({ pose, look, e }) => { const less: Look = { ...look, body: { ...look.body, al: (look.body?.al ?? 1) * 0.9 } }; return (<><Blocky pose={pose} look={look} emotion={e} />{(["L", "R"] as const).map((q) => { const h = new THREE.Vector3(...handOf(pose, look, q)), d = h.clone().sub(new THREE.Vector3(...handOf(pose, less, q))).normalize(); const rot = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d); return <group key={q} position={h} quaternion={rot}>{[-1.5, -0.5, 0.5, 1.5].map((i) => <Bx key={i} s={[0.028, 0.36 - Math.abs(i) * 0.04, 0.03]} p={[i * 0.042, -0.02, 0]} r={[0, 0, i * 0.13]} c="#e4dcd0" round={0.012} />)}</group>; })}</>); };

/** a flat head and two palms pressed on the outside of a window pane (pane centre, w x h) */
export const Peeker: React.FC<{ p: V3; k?: number }> = ({ p, k = 1 }) => (<group position={p} scale={k}><Bx s={[0.5, 0.46, 0.03]} p={[0, 0, 0]} c="#c8b4a8" round={0.012} /><Bx s={[0.54, 0.15, 0.04]} p={[0, 0.22, 0.004]} c="#a8481a" round={0.015} />{[-0.18, -0.03, 0.13].map((x, i) => <mesh key={x} position={[x, 0.34, 0]} rotation={[0, 0, 0.3 - i * 0.3]}><coneGeometry args={[0.07, 0.2, 4]} /><meshStandardMaterial color="#a8481a" /></mesh>)}<FaceDecal p={[0, -0.02, 0.022]} w={0.46} e="creep" />{[-1, 1].map((q) => <group key={q} position={[q * 0.42, -0.14, 0]}><Bx s={[0.13, 0.13, 0.025]} p={[0, 0, 0]} c="#c8b4a8" round={0.01} />{[-1, 0, 1].map((i) => <Bx key={i} s={[0.03, 0.14, 0.022]} p={[i * 0.045, 0.12, 0]} r={[0, 0, -i * 0.15]} c="#c8b4a8" round={0.008} />)}</group>)}</group>);
/** a dark figure standing in a window, watching */
export const Watcher: React.FC<{ p: V3; k?: number; lite?: boolean }> = ({ p, k = 1, lite }) => (<group position={p} scale={k}><Bx s={[0.4, 0.36, 0.01]} p={[0, 0.1, 0]} c="#0e0c18" round={0.004} /><Bx s={[0.6, 0.5, 0.01]} p={[0, -0.3, 0]} c="#0e0c18" round={0.004} />{lite ? null : [-0.13, 0, 0.13].map((x, i) => <Bx key={x} s={[0.1, 0.1, 0.01]} p={[x, 0.29, 0]} r={[0, 0, 0.78 + i * 0.1]} c="#0e0c18" round={0.004} />)}<Eyes p={[0, 0.12, 0.012]} k={1.05} /></group>);
/** a huge moon with the same smile */
export const Moon: React.FC<{ p: V3; r: number }> = ({ p, r }) => (<group position={p}><mesh><circleGeometry args={[r, 64]} /><meshBasicMaterial color="#e8f0c8" fog={false} /></mesh><FaceDecal p={[0, 0, 0.3]} w={r * 1.5} e="creep" flat /></group>);
/** a street tree with no leaves: long bent claws */
export const Bare: React.FC<{ p: V3; s?: number; i?: number }> = ({ p, s = 1, i = 0 }) => (<group position={p} scale={s} rotation={[0, i * 1.3, 0]}><Tube r={0.1} c="#241c26" pts={[[0, 0, 0], [0.08, 0.9, 0], [-0.08, 1.8, 0.03], [0.05, 2.6, 0]]} />{([[1.6, 1.1, 1.0], [2.1, -1.0, 0.9], [2.4, 0.75, 1.3], [2.5, -0.55, 1.4], [1.9, 0.3, 1.2]] as number[][]).map(([y, x, h], j) => <React.Fragment key={j}><Tube r={0.045} c="#241c26" pts={[[0, y, 0], [x * 0.5, y + h * 0.35, (j % 3 - 1) * 0.3], [x * 0.8, y + h * 0.8, (j % 3 - 1) * 0.45], [x * 0.7, y + h * 1.1, (j % 3 - 1) * 0.5]]} />{[-1, 1].map((q) => <Tube key={q} r={0.02} c="#241c26" pts={[[x * 0.8, y + h * 0.8, (j % 3 - 1) * 0.45], [x * 0.95 + q * 0.2, y + h, (j % 3 - 1) * 0.5], [x * 0.95 + q * 0.28, y + h * 1.25, (j % 3 - 1) * 0.5]]} />)}</React.Fragment>)}</group>);
