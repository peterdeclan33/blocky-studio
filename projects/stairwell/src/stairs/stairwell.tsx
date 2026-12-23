// The back stairwell: a square shaft that never ends. Every floor is the same floor.
//   x, z in -2.2..2.2; one floor = 2.6 m. The door landing is at the back (z -2.2..-1, y = floor), flight A climbs the
//   right side (x 1..2.2) toward +z, the half landing is at the front (z 1..2.2, y = floor + 1.3), flight B climbs the
//   left side back to the next door landing. The middle (|x|, |z| < 1) is open: that is where the lens flies.
//   Her tally marks are on the FRONT wall, opposite the door: you only see them when you turn round.
import React from "react";
import { canvasTexture } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Bx, Dark, Decal, words } from "./parts";

export const W = 2.2, FL = 2.6, N = 8, RISE = FL / 2 / N, RUN = 2 / N;
export const DOOR = { w: 1.3, h: 2.05, z: -W };
const WALL = "#5f9088", BAND = "#23524f", STEP = "#8fa098", NOSE = "#ffd23a", RAIL = "#d8483a", GREEN = "#2fa35a", GREEN2 = "#1f7a42";

/** standing spot on flight A (or B), step k = 0..7, of a floor: [x, y, z] */
export const stepA = (k: number, floor = 0, x = 1.6): V3 => [x, floor * FL + (k + 1) * RISE, -1 + (k + 0.5) * RUN];
export const stepB = (k: number, floor = 0, x = -1.6): V3 => [x, floor * FL + FL / 2 + (k + 1) * RISE, 1 - (k + 0.5) * RUN];

/** the green door in its frame, facing +z, its hinge on the left. open: radians, swinging away (-z) or toward (+z) */
export const Handle = React.createContext(0); // how far the gold handle is pressed down (rad)
export const GreenDoor: React.FC<{ open?: number; toward?: boolean; plate?: string; children?: React.ReactNode }> = ({ open = 0, toward = false, plate, children }) => {
  const handle = React.useContext(Handle);
  return (
  <group>
    {[-1, 1].map((s) => <Bx key={s} s={[0.1, DOOR.h + 0.1, 0.18]} p={[s * (DOOR.w / 2 + 0.05), DOOR.h / 2 + 0.05, 0]} c="#e8e4d4" />)}
    <Bx s={[DOOR.w + 0.2, 0.1, 0.18]} p={[0, DOOR.h + 0.05, 0]} c="#e8e4d4" />
    <group position={[-DOOR.w / 2, 0, 0]} rotation={[0, toward ? -open : open, 0]}>
      <group position={[DOOR.w / 2, 0, 0]}>
        <Bx s={[DOOR.w - 0.02, DOOR.h - 0.03, 0.07]} p={[0, DOOR.h / 2 + 0.005, 0]} c={GREEN} rough={0.45} cast />
        {[1, -1].map((f) => (
          <group key={f} scale={[1, 1, f]}>
            <Bx s={[DOOR.w - 0.24, 0.62, 0.012]} p={[0, 0.5, 0.038]} c={GREEN2} />
            <Bx s={[0.34, 0.5, 0.012]} p={[0.12, 1.5, 0.038]} c="#e8e4d4" />
            <Bx s={[0.27, 0.43, 0.012]} p={[0.12, 1.5, 0.044]} c="#0a1c1c" rough={0.15} />
            <Bx s={[0.05, 0.2, 0.02]} p={[0.535, 1.0, 0.045]} c="#c8a840" rough={0.25} />
            <group position={[0.55, 1.03, 0.085]} rotation={[0, 0, handle]}><Bx s={[0.17, 0.035, 0.035]} p={[-0.065, 0, 0]} c="#ffd23a" rough={0.2} cast /></group>
          </group>
        ))}
        {children}
      </group>
    </group>
    {plate ? <group position={[0, DOOR.h + 0.24, 0.02]}><Bx s={[0.96, 0.22, 0.03]} p={[0, 0, 0]} c="#1f3a3a" /><Decal tex={words(`pl${plate}`, [plate], { w: 512, h: 118, fg: "#f4f0dc", px: 74 })} w={0.92} h={0.21} p={[0, 0, 0.02]} /></group> : null}
  </group>
  );
};

/** rows of tally marks; the last row stops short, and her sentence is under it (above the rail, so it is never hidden) */
const tallyTex = (sentence: boolean) =>
  canvasTexture(`tally${sentence}`, 2048, 1024, (g, TW) => {
    let s = 11;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    g.strokeStyle = "rgba(250,246,226,0.92)"; g.lineWidth = 4.5; g.lineCap = "round";
    for (let row = 0; row < 9; row++)
      for (let x = 20; x < (row === 8 ? 860 : TW - 50); x += 58) {
        const y = 16 + row * 48;
        for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 10 + r() * 3, y + r() * 5); g.lineTo(x + i * 10 + r() * 3, y + 32 + r() * 5); g.stroke(); }
        g.beginPath(); g.moveTo(x - 5, y + 27 + r() * 5); g.lineTo(x + 38, y + 6 + r() * 5); g.stroke();
      }
    if (!sentence) return;
    g.fillStyle = "#fff2a8"; g.textAlign = "center"; g.font = "800 104px Poppins";
    g.fillText("SOMEBODY", 1024, 560); g.fillText("WILL COME.", 1024, 672);
  });
/** centre of her sentence on the tally wall (floor 0) */
export const SENTENCE: V3 = [0, FL / 2 + 1.26 + 1.075 - (580 / 1024) * 2.15, W];

const Flight: React.FC<{ y: number; left?: boolean }> = ({ y, left = false }) => {
  const sx = left ? -1 : 1, dir = left ? -1 : 1, a = Math.atan2(FL / 2, 2);
  return (
    <group position={[0, y, 0]}>
      {Array.from({ length: N }, (_, k) => {
        const z = dir * (-1 + (k + 0.5) * RUN), top = (k + 1) * RISE;
        return (
          <React.Fragment key={k}>
            <Bx s={[1.2, RISE + 0.1, RUN + 0.02]} p={[sx * 1.6, top - (RISE + 0.1) / 2, z]} c={STEP} rough={0.8} />
            <Bx s={[1.18, 0.02, 0.05]} p={[sx * 1.6, top + 0.004, z - dir * (RUN / 2 - 0.03)]} c={NOSE} />
            {k % 2 === 0 ? <Bx s={[0.03, 0.72, 0.03]} p={[sx * 1.03, top + 0.36, z]} c={RAIL} cast /> : null}
          </React.Fragment>
        );
      })}
      <Bx s={[0.07, 0.07, 2.42]} p={[sx * 1.03, FL / 4 + 0.84, 0]} r={[-dir * a, 0, 0]} c={RAIL} rough={0.3} cast />
    </group>
  );
};
const LevelRail: React.FC<{ y: number; z: number }> = ({ y, z }) => (
  <>
    <Bx s={[2.1, 0.07, 0.07]} p={[0, y + 0.76, z]} c={RAIL} rough={0.3} cast />
    {[-0.98, -0.5, 0, 0.5, 0.98].map((x) => <Bx key={x} s={[0.03, 0.74, 0.03]} p={[x, y + 0.37, z]} c={RAIL} cast />)}
  </>
);
const Floor: React.FC<{ i: number; open: number; tally: boolean; lamp: number }> = ({ i, open, tally, lamp }) => {
  const y = i * FL, side = W - DOOR.w / 2 - 0.1;
  return (
    <>
      <group position={[0, y, 0]}>
        {/* the back wall, with the door hole */}
        {[-1, 1].map((s) => (
          <React.Fragment key={s}>
            <Bx s={[side, FL, 0.12]} p={[s * (W - side / 2), FL / 2, -W - 0.06]} c={WALL} rough={0.85} />
            <Bx s={[side, 0.9, 0.02]} p={[s * (W - side / 2), 0.45, -W + 0.005]} c={BAND} rough={0.7} />
          </React.Fragment>
        ))}
        <Bx s={[DOOR.w + 0.2, FL - DOOR.h - 0.1, 0.12]} p={[0, (FL + DOOR.h + 0.1) / 2, -W - 0.06]} c={WALL} rough={0.85} />
        <group position={[0, 0, -W - 0.04]}><GreenDoor open={open} /></group>
        <Decal tex={words("floor1", ["1"], { w: 256, h: 256, fg: "#f4f0dc", px: 230 })} w={0.56} h={0.56} p={[1.14, 1.5, -W + 0.012]} />
        {/* a caged lamp over the door */}
        <Bx s={[0.5, 0.09, 0.14]} p={[0, DOOR.h + 0.25, -W + 0.08]} c="#fff0c0" e={2.4 * lamp} />
        <Bx s={[2 * W, 0.14, 1.2]} p={[0, -0.07, -1.6]} c={STEP} rough={0.8} />
        <Bx s={[2.0, 0.02, 0.05]} p={[0, 0.004, -1.03]} c={NOSE} />
        <LevelRail y={0} z={-1.03} />
        <Flight y={0} />
        <Bx s={[2 * W, 0.14, 1.2]} p={[0, FL / 2 - 0.07, 1.6]} c={STEP} rough={0.8} />
        <LevelRail y={FL / 2} z={1.03} />
        <Flight y={FL / 2} left />
        {/* front and side walls */}
        <Bx s={[2 * W, FL, 0.12]} p={[0, FL, W + 0.06]} c={WALL} rough={0.85} />
        {[-1, 1].map((s) => <Bx key={s} s={[0.12, FL, 2 * W]} p={[s * (W + 0.06), FL / 2, 0]} c={WALL} rough={0.85} />)}
        <Bx s={[2 * W, 0.12, 0.02]} p={[0, FL / 2 + 0.06, W - 0.005]} c={BAND} />
        {tally ? <Decal tex={tallyTex(i === 0)} w={4.3} h={2.15} p={[0, FL / 2 + 1.26, W - 0.015]} r={[0, Math.PI, 0]} /> : null}
      </group>
    </>
  );
};
/** open: floor -> door angle. beyond: what is through the open door ("hall" = home, "well" = another stairwell) */
export const Stairwell: React.FC<{ from?: number; to?: number; open?: Record<number, number>; tally?: boolean; beyond?: "hall" | "well"; lamp?: number }> = ({ from = -1, to = 1, open = {}, tally = false, beyond, lamp = 1 }) => (
  <>
    {Array.from({ length: to - from + 1 }, (_, k) => from + k).map((i) => <Dark.Provider key={i} value={i === 0 ? 0 : Math.min(1, 1 - Math.pow(0.66, Math.abs(i)))}><Floor i={i} open={open[i] ?? 0} tally={tally} lamp={lamp} /></Dark.Provider>)}
    {beyond === "well" ? <group position={[0, 0, -2 * W - 0.12]} rotation={[0, Math.PI, 0]}><Stairwell from={0} to={0} open={{ 0: -1.72 }} /></group> : null}
    {beyond === "hall" ? <Beyond /> : null}
  </>
);
/** the slice of school hallway you can see through the open door */
const Beyond: React.FC = () => (
  <group position={[0, 0, -W - 0.12]}>
    <Bx s={[9, 0.1, 4]} p={[0, -0.05, -2]} c="#d8c8a8" rough={0.4} />
    <Bx s={[9, 3, 0.1]} p={[0, 1.5, -4]} c="#ffe2a8" e={0.35} />
    <Bx s={[9, 0.1, 4]} p={[0, 3, -2]} c="#fff0d0" e={0.5} />
    {Array.from({ length: 16 }, (_, i) => (
      <group key={i} position={[-3.75 + i * 0.5, 0, -3.7]}>
        <Bx s={[0.47, 1.9, 0.4]} p={[0, 0.95, 0]} c={["#2a6ae0", "#2a6ae0", "#e0402a", "#ffb020"][i % 4]} rough={0.35} />
        {[1.65, 1.58, 1.51].map((y) => <Bx key={y} s={[0.3, 0.025, 0.02]} p={[0, y, 0.205]} c="#1a1a22" />)}
      </group>
    ))}
    <pointLight position={[0, 2.2, -1.6]} color="#ffd8a0" intensity={14} distance={7} decay={2} />
  </group>
);
