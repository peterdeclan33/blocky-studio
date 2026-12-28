// Sets: the bedroom with the bed and the closet, and the boxing ring under the bed.
import React from "react";
import type { V3 } from "../blocky/motion";
import { Ball, Bx, Cyl, Text, Tube } from "../doors/kit";
import { Tx } from "../doors/city";
import { House, Rug, Window } from "../doors/rooms";
import { Mon } from "./cast";

export const Lit: React.FC<{ p: V3; c?: string; i?: number; d?: number }> = ({ p, c = "#ffd090", i = 6, d = 8 }) => <pointLight position={p} color={c} intensity={i} distance={d} />;
/** the bed, foot toward the lens. Top of the mattress y = 0.98, open underneath to y = 0.6 */
export const Bed: React.FC<{ p?: V3; r?: V3; k?: number; lump?: number; c?: string; lift?: boolean; dark?: boolean }> = ({ p = [0, 0, 0], r, k = 1, lump = 0, c = "#e8583a", lift, dark = true }) => (<group position={p} rotation={r} scale={k}>
  {[-1, 1].flatMap((x) => [-1.0, 1.0].map((z) => <React.Fragment key={`${x}${z}`}><Bx s={[0.13, 0.7, 0.13]} p={[x * 0.76, 0.35, z]} c="#8a5228" />{z > 0 ? <Ball r={0.1} p={[x * 0.76, 1.08, z]} c="#b87038" /> : null}{z > 0 ? <Bx s={[0.13, 0.4, 0.13]} p={[x * 0.76, 0.85, z]} c="#8a5228" /> : null}</React.Fragment>))}
  <Bx s={[1.6, 0.16, 2.1]} p={[0, 0.68, 0]} c="#a8662e" /><Bx s={[1.5, 0.24, 2.0]} p={[0, 0.86, 0]} c="#f4f0fa" round={0.08} />
  <Bx s={[1.66, 1.0, 0.14]} p={[0, 1.15, -1.06]} c="#a8662e" round={0.06} /><Bx s={[1.3, 0.6, 0.05]} p={[0, 1.22, -0.98]} c="#c07a3c" round={0.03} />
  <Bx s={[1.0, 0.22, 0.45]} p={[0, 1.06, -0.72]} r={[-0.25, 0, 0]} c="#ffffff" round={0.1} />
  {lift ? null : <><Bx s={[1.66, 0.12 + lump, 1.45]} p={[0, 1.0 + lump / 2, 0.32]} c={c} round={0.06} /><Bx s={[1.68, 0.34, 0.05]} p={[0, 0.9, 1.05]} c={c} round={0.02} /><Bx s={[1.68, 0.14, 0.2]} p={[0, 1.02 + lump, -0.36]} c="#fff4e0" round={0.04} />{[-0.55, -0.18, 0.18, 0.55].map((x, i) => <Ball key={x} r={0.09} s={[1, 1, 0.2]} p={[x, 0.9, 1.075]} c={i % 2 ? "#ffd23a" : "#fff4e0"} />)}</>}
  {dark ? <><Bx s={[1.5, 0.6, 0.03]} p={[0, 0.3, -0.95]} c="#0a0814" />{[-1, 1].map((q) => <Bx key={q} s={[0.03, 0.6, 1.8]} p={[q * 0.74, 0.3, -0.05]} c="#0a0814" />)}<Bx s={[1.5, 0.015, 1.9]} p={[0, 0.01, -0.02]} c="#141020" round={0.003} /></> : null}
</group>);
/** the closet: open = 0..1.6 rad */
export const Closet: React.FC<{ p: V3; open?: number; k?: number; yaw?: number; children?: React.ReactNode }> = ({ p, open = 0, k = 1, yaw = 0, children }) => (<group position={p} scale={k} rotation={[0, yaw, 0]}>
  <Bx s={[1.36, 2.4, 0.06]} p={[0, 1.2, -0.3]} c="#08060e" /><Bx s={[1.5, 0.14, 0.7]} p={[0, 2.44, 0]} c="#e8dcc8" />{[-1, 1].map((q) => <Bx key={q} s={[0.12, 2.42, 0.62]} p={[q * 0.7, 1.21, 0]} c="#e8dcc8" />)}
  {[-1, 1].map((q) => <group key={q} position={[q * 0.64, 0, 0.32]} rotation={[0, q * open, 0]}><Bx s={[0.62, 2.3, 0.07]} p={[-q * 0.31, 1.2, 0]} c="#f4ead8" round={0.02} />{[0.68, 1.72].map((y) => <Bx key={y} s={[0.42, 0.82, 0.03]} p={[-q * 0.31, y, 0.045]} c="#e0d2b8" round={0.012} />)}<Ball r={0.045} p={[-q * 0.55, 1.18, 0.08]} c="#d8a83a" /></group>)}{children}
</group>);
export const Poster: React.FC<{ p: V3; t: string; c: string; w?: number }> = ({ p, t, c, w = 0.7 }) => (<group position={p}><Bx s={[w, w * 1.35, 0.02]} p={[0, 0, 0]} c="#fff4e0" round={0.004} /><Bx s={[w * 0.88, w * 0.85, 0.022]} p={[0, w * 0.16, 0.002]} c={c} round={0.004} /><Text p={[0, -w * 0.45, 0.014]} w={w * 0.86} h={w * 0.26} lines={[t]} fg="#2a2030" px={330} />{[-1, 1].map((q) => <Ball key={q} r={w * 0.12} p={[q * w * 0.18, w * 0.2, 0.02]} s={[1, 1, 0.2]} c="#e2302f" />)}</group>);
/** the kid's bedroom */
export const BedRoom: React.FC<{ night?: boolean; closet?: number | null; win?: boolean; wall?: string; children?: React.ReactNode; decor?: boolean; rug?: boolean; inCloset?: React.ReactNode }> = ({ night, closet = null, win = true, wall, children, decor = true, rug = true, inCloset }) => (<House noDoor wall={wall ?? (night ? "#5a72c0" : "#8ab8ec")} floor={night ? "#8a5a48" : "#b87848"}>
  <group position={[0, 0, -2.45]}>{win ? <Window x={-1.15} y={2.0} w={0.8} h={1.0} cur="#ffb83a" night={night} /> : null}{decor ? <><Poster p={[0.5, 2.45, 0.04]} t="BOX!" c="#ffd23a" w={0.5} />{[[0, 0.35, "#ffe9a0"], [0.32, 0.12, "#ffe9a0"], [-0.25, 0.05, "#ffe9a0"]].map(([x, y, c], i) => <Ball key={i} r={0.045} s={[1, 1, 0.2]} p={[-0.1 + (x as number), 2.7 + (y as number), 0.03]} c={c as string} e={night ? 0.9 : 0.1} />)}</> : null}</group>
  {rug ? <Rug z={0.7} r={1.6} /> : null}{closet !== null ? <Closet p={[1.45, 0, -2.0]} open={closet}>{inCloset}</Closet> : null}{children}</House>);

/** the crowd: rows of monsters behind (and beside) the ring */
export const Crowd: React.FC<{ rows?: number; w?: number; z0?: number; y0?: number; m?: "eat" | "yell" | "shut"; look?: [number, number]; pop?: boolean; up?: boolean; skip?: (r: number, x: number) => boolean; seed?: number }> = ({ rows = 6, w = 7, z0 = -3.6, y0 = -0.5, m = "eat", look = [0, 0], pop = true, up, skip, seed = 0 }) => (<>{Array.from({ length: rows }, (_, r) => { const n = Math.floor((w + r * 0.6) / 0.8); return <React.Fragment key={r}><Bx s={[w + 6, 0.4, 0.95]} p={[0, y0 + r * 0.52 - 0.2, z0 - r * 0.9]} c={r % 2 ? "#3a2a5a" : "#2e2048"} />{Array.from({ length: n }, (_, k) => { const x = (k - (n - 1) / 2) * 0.8 + (r % 2) * 0.3, i = r * 11 + k * 3 + seed; return skip?.(r, x) ? null : <Mon key={k} i={i} p={[x, y0 + r * 0.52, z0 - r * 0.9]} m={m} look={look} pop={pop && i % 3 === 0} up={up && i % 2 === 0} s={1.05} />; })}</React.Fragment>; })}</>);
/** the ring: mat top at y = 0, 5 m wide. The near ropes are left out so nobody has a rope over their face */
export const Ring: React.FC<{ children?: React.ReactNode; crowd?: React.ReactNode; lamps?: boolean; near?: boolean }> = ({ children, crowd, lamps = true, near }) => (<>
  <Bx s={[60, 0.1, 60]} p={[0, -1.1, -8]} c="#1c1230" rough={1} /><Tx s={[5.4, 0.12, 5.4]} p={[0, -0.06, 0]} c="#cfe0f0" t="slab" cast={false} rough={0.7} /><Bx s={[5.46, 0.8, 5.46]} p={[0, -0.54, 0]} c="#c8283a" /><Bx s={[5.5, 0.1, 5.5]} p={[0, -0.13, 0]} c="#ffd23a" />
  <Cyl r={0.95} h={0.005} p={[0, 0.004, 0]} c="#e8485a" seg={48} /><Cyl r={0.8} h={0.006} p={[0, 0.005, 0]} c="#cfe0f0" seg={48} />
  {[[-1, -1], [1, -1], ...(near ? [[-1, 1], [1, 1]] : [])].map(([x, z]) => <React.Fragment key={`${x}${z}`}><Cyl r={0.08} h={1.6} p={[x * 2.5, 0.8, z * 2.5]} c="#d8dee8" /><Bx s={[0.26, 1.15, 0.26]} p={[x * 2.42, 0.85, z * 2.42]} c={x > 0 ? "#2a7fe0" : "#e2302f"} round={0.08} /><Ball r={0.11} p={[x * 2.5, 1.65, z * 2.5]} c="#ffc81a" /></React.Fragment>)}
  {[0.5, 0.88, 1.26].map((y, i) => { const c = ["#ffffff", "#e2302f", "#ffffff"][i]; return <React.Fragment key={y}><Tube r={0.035} c={c} pts={[[-2.5, y, -2.5], [0, y - 0.03, -2.5], [2.5, y, -2.5]]} />{[-1, 1].map((x) => <Tube key={x} r={0.035} c={c} pts={[[x * 2.5, y, -2.5], [x * 2.5, y - 0.03, 0], [x * 2.5, y, 2.5]]} />)}</React.Fragment>; })}
  {crowd ?? <Crowd />}
  {lamps ? <><Bx s={[7, 0.12, 0.12]} p={[0, 5.0, -2.2]} c="#2a2438" />{[-2.4, -1.2, 0, 1.2, 2.4].map((x) => <React.Fragment key={x}><Cyl r={0.2} r2={0.3} h={0.34} p={[x, 4.8, -2.2]} c="#3a3448" /><Cyl r={0.27} h={0.04} p={[x, 4.62, -2.2]} c="#fff4c8" e={1.6} /></React.Fragment>)}</> : null}
  <Lit p={[-3.2, 2.6, -2.8]} c="#ff4aa8" i={9} d={9} /><Lit p={[3.2, 2.6, -2.8]} c="#4a8aff" i={10} d={9} /><Lit p={[0, 3.4, -5]} c="#a070ff" i={10} d={9} />{children}</>);
