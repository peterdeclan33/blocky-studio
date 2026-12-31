// Showcase (plus): one still per frame to look at the v2 library without building a story.
//   frame 0  the ten new characters in a line (park, day)          frame 1  close-up row: the first five faces
//   frame 2  close-up row: the last five faces                      frame 3  the park: swing set (one swing moving empty)
//   frame 4  the night street: lamps, porches, moon                frame 5  the school hallway
// Render: COMP=Showcase bash tools/stills.sh <tag> 0 1 2 3 4 5
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import type { Emotion } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { base, CAST, CAST_NAMES, faceH } from "./characters";
import { alivePose } from "./acting";
import { moodFor } from "./mood";
import { Hallway, NightStreet, Park, STREET } from "./places";

export const SHOWCASE_FRAMES = 6;
const EMO: Emotion[] = ["happy", "joy", "curious", "sly", "love", "happy", "shock", "joy", "happy", "sad"];
const Actor: React.FC<{ name: string; x: number; z: number; yaw: number; t: number; i: number; e?: Emotion }> = ({ name, x, z, yaw, t, i, e }) => (
  <>
    <Blocky pose={alivePose(base(x, z, yaw, 1), t, i + 3)} look={CAST[name]} emotion={e ?? EMO[i % EMO.length]} />
    <Blob p={[x, 0, z]} sx={0.75} sz={0.45} yaw={yaw} op={0.55} />
  </>
);
const cam = (pos: [number, number, number], look: [number, number, number], fov: number): Cam => ({ pos, look, fov }) as Cam;

export const Showcase: React.FC = () => {
  const f = useCurrentFrame();
  const t = 1.3 + f * 0.37;
  if (f === 0) {
    const c = cam([0, 1.55, 8.6], [0, 0.95, -0.2], 38);
    return (
      <AbsoluteFill>
        <View mood={moodFor("park", "sc0", c)} cam={c} t={t} blur={0}>
          <Park t={t} />
          {CAST_NAMES.map((n, i) => {
            // three rows (3 / 4 / 3), staggered, so ten fit a 9:16 frame
            const row = i < 3 ? 0 : i < 7 ? 1 : 2;
            const k = i < 3 ? i : i < 7 ? i - 3 : i - 7;
            const nIn = row === 1 ? 4 : 3;
            const x = (k - (nIn - 1) / 2) * 0.74;
            return <Actor key={n} name={n} x={x} z={1.2 - row * 1.15} yaw={(n === "RUBY" ? 2.6 : 0) - 0.12 * x} t={t} i={i} />;
          })}
        </View>
      </AbsoluteFill>
    );
  }
  if (f === 1 || f === 2) {
    const names = CAST_NAMES.slice(f === 1 ? 0 : 5, f === 1 ? 5 : 10);
    const c = cam([0, faceH(1) + 0.1, 4.6], [0, faceH(1) - 0.3, 0], 38);
    return (
      <AbsoluteFill>
        <View mood={moodFor("park", `sc${f}`, c)} cam={c} t={t} blur={0}>
          <Park t={t} />
          {names.map((n, k) => {
            // 3 in front, 2 behind and between them
            const front = k < 3;
            const x = front ? (k - 1) * 0.6 : (k - 3.5) * 0.6;
            return <Actor key={n} name={n} x={x} z={front ? 0.4 : -0.5} yaw={-x * 0.25} t={t} i={k + (f === 2 ? 5 : 0)} />;
          })}
        </View>
      </AbsoluteFill>
    );
  }
  if (f === 3) {
    const c = cam([1.6, 1.5, 5.4], [0, 1.0, -1.4], 46);
    return (
      <AbsoluteFill>
        <View mood={moodFor("park", "sc3", c)} cam={c} t={t} blur={0}>
          <Park t={t} swing={[0.42, 0]} />
          <Actor name="RUBY" x={-0.9} z={0.6} yaw={2.7} t={t} i={2} e="shock" />
          <Actor name="NOVA" x={0.9} z={1.0} yaw={-0.4} t={t} i={0} e="curious" />
        </View>
      </AbsoluteFill>
    );
  }
  if (f === 4) {
    const c = cam([1.2, 1.3, STREET.walkNear + 3.4], [-0.2, 1.35, -3.0], 52);
    return (
      <AbsoluteFill>
        <View mood={moodFor("street", "sc4", c)} cam={c} t={t} blur={0}>
          <NightStreet t={t} />
          <Actor name="ECHO" x={-0.6} z={STREET.walkNear - 0.2} yaw={0.45} t={t} i={9} e="sad" />
          <Actor name="TIDE" x={1.3} z={STREET.walkNear + 0.3} yaw={-0.5} t={t} i={5} e="shock" />
        </View>
      </AbsoluteFill>
    );
  }
  const c = cam([0.5, 1.55, 3.4], [0, 1.15, -4], 50);
  return (
    <AbsoluteFill>
      <View mood={moodFor("hall", "sc5", c)} cam={c} t={t} blur={0}>
        <Hallway t={t} openLocker={0.6} />
        <Actor name="SUNNY" x={-0.6} z={0.2} yaw={0.35} t={t} i={3} e="joy" />
        <Actor name="PLUM" x={0.75} z={-0.6} yaw={-0.4} t={t} i={4} e="sly" />
        <Actor name="FLINT" x={1.0} z={-3.6} yaw={-0.2} t={t} i={8} e="happy" />
        <Actor name="TIDE" x={-1.0} z={-5.2} yaw={0.4} t={t} i={5} e="curious" />
      </View>
    </AbsoluteFill>
  );
};

