// The school side: the library's hallway with the green back-stairs door cut into the left wall, papered with Theo's
// posters, and the loud front stairs.
import React from "react";
import { HALL, Hallway } from "../library/places";
import type { V3 } from "../blocky/motion";
import { Bx, Decal, Poster, words } from "./parts";
import { GreenDoor } from "./stairwell";

/** the green door's place in the hallway: on the left wall, facing +x */
export const BACK = { x: -HALL.w / 2, z: -5.5 };
/** door-local (lx along the wall, y, lz out of the wall) -> hallway */
export const hb = (lx: number, y: number, lz: number): V3 => [BACK.x + lz, y, BACK.z - lx];

export const School: React.FC<{ t: number; open?: number; posters?: number; low?: boolean; top?: boolean; extra?: React.ReactNode }> = ({ t, open = 0, posters = 14, low = false, top = true, extra }) => {
  // posters on both sides of the door, a little crooked; the last few on the door itself
  const spots: [number, number][] = [[-0.92, 1.35], [0.92, 1.4], [-0.95, 0.72], [0.93, 0.76], [-0.9, 1.98], [0.95, 2.02], [-1.32, 1.05], [1.34, 1.1], [-1.34, 1.7], [1.33, 1.75], [-1.3, 0.42], [1.32, 0.45], [-0.45, 2.62], [0.45, 2.6]];
  return (
    <>
      <Hallway t={t} gapL={[BACK.z - 1.75, BACK.z + 1.75]} />
      <group position={[BACK.x + 0.02, 0, BACK.z]} rotation={[0, Math.PI / 2, 0]}>
        <Bx s={[1.3, 2.05, 0.01]} p={[0, 1.02, 0]} c="#061413" rough={0.95} />
        {open > 0 ? [0, 1, 2, 3].map((k) => <Bx key={k} s={[0.8 - k * 0.08, 0.06, 0.01]} p={[0.05, 0.2 + k * 0.2, 0.008]} c="#1f4a48" />) : null}
        <group position={[0, 0, 0.05]}>
          <GreenDoor open={open} toward plate="BACK STAIRS">
            {top ? <Poster p={[-0.24, 1.5, 0.05]} r={[0, 0, 0.05]} k={0} s={0.9} /> : null}
            {low ? <Poster p={[0.06, 0.62, 0.055]} r={[0, 0, -0.07]} k={1} /> : null}
          </GreenDoor>
        </group>
        {spots.slice(0, posters).map(([x, y], i) => <Poster key={i} p={[x + 0.13 * Math.sign(x) * (y > 2.5 ? 0 : 1), y, 0.015]} r={[0, 0, 0.09 * Math.sin(i * 2.7)]} k={i} />)}
        {extra}
      </group>
    </>
  );
};

/** the front stairs: wide, sunny, crowded. Steps climb toward -z from z = 0; fs(k, x) = a standing spot */
export const FS = { n: 10, rise: 0.17, run: 0.42, w: 5 };
export const fs = (k: number, x: number): V3 => [x, (k + 1) * FS.rise, -(k + 0.5) * FS.run];
export const FrontStairs: React.FC = () => {
  const top = FS.n * FS.rise, back = -FS.n * FS.run;
  return (
    <>
      <Bx s={[FS.w + 2, 0.1, 6]} p={[0, -0.05, 3]} c="#d8c8a8" rough={0.4} />
      {Array.from({ length: FS.n }, (_, k) => (
        <React.Fragment key={k}>
          <Bx s={[FS.w, (k + 1) * FS.rise, FS.run + 0.01]} p={[0, ((k + 1) * FS.rise) / 2, -(k + 0.5) * FS.run]} c="#f0e0c0" rough={0.7} />
          <Bx s={[FS.w, 0.02, 0.06]} p={[0, (k + 1) * FS.rise + 0.004, -k * FS.run - 0.03]} c="#e0402a" />
        </React.Fragment>
      ))}
      <Bx s={[FS.w, 0.1, 3]} p={[0, top - 0.05, back - 1.5]} c="#f0e0c0" />
      <Bx s={[FS.w + 0.4, 6, 0.1]} p={[0, 3, back - 3]} c="#ffd890" />
      {[-1, 1].map((s) => (
        <React.Fragment key={s}>
          <Bx s={[0.1, 6, 12]} p={[s * (FS.w / 2 + 0.05), 3, -1.5]} c="#8ac0e8" rough={0.8} />
          <Bx s={[0.08, 0.08, 4.6]} p={[s * (FS.w / 2 - 0.15), 1.75, back / 2]} r={[Math.atan2(FS.rise, FS.run), 0, 0]} c="#e0402a" cast />
        </React.Fragment>
      ))}
      {[-1.5, 0, 1.5].map((x) => <Bx key={x} s={[1.1, 1.8, 0.04]} p={[x, 3.7, back - 2.93]} c="#fff8e0" e={0.9} />)}
      <Bx s={[2.6, 0.5, 0.05]} p={[0, 5.1, back - 2.9]} c="#e0402a" />
      <Decal tex={words("fronts", ["FRONT STAIRS"], { w: 1024, h: 180, fg: "#ffffff", px: 120 })} w={2.5} h={0.44} p={[0, 5.1, back - 2.86]} />
    </>
  );
};
