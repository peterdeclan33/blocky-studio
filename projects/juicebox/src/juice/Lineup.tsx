// Character sheets for the LeBron town short: one still per frame.
//   0  main cast, full body (park, day)      1  main cast faces      2  supporting cast + the baby
//   3  the dogs: Bron x3, Dish, puppies      4  main cast at night (colour check under the night mood)
//   5  the mum and the baby who says "LeBron" first   6  the stone statue on its plinth, arms out (three-quarter view)
// Render: COMP=HoopsCast bash tools/stills.sh <tag> 0 1 2 3 4
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import type { Look } from "../blocky/Blocky";
import type { Emotion, Pose } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { base } from "../library/characters";
import { alivePose } from "../library/acting";
import { moodFor } from "../library/mood";
import { NightStreet, Park, STREET } from "../library/places";
import { BABY, COACH, GRANDPA, JAX, ME, MO, MUM, RIV_A, RIV_B, RIV_C, SIZE, STATUE, THEO } from "./cast";
import { Basketball, Bx } from "./parts";
import { BRON_DOGS, DISH, Dog } from "./dog";

export const CAST_FRAMES = 7;
const cam = (pos: [number, number, number], look: [number, number, number], fov: number): Cam => ({ pos, look, fov }) as Cam;
type P = { look: Look; s: number; x: number; z: number; yaw?: number; e?: Emotion; o?: Partial<Pose>; ball?: boolean; still?: boolean; lift?: number };
const PLINTH = 0.34;
const Person: React.FC<P & { t: number; i: number }> = ({ look, s, x, z, yaw = 0, e = "happy", o = {}, ball, still, lift = 0, t, i }) => {
  const p0 = base(x, z, yaw, s, o);
  const pose = still ? { ...p0, y: p0.y + lift } : alivePose({ ...p0, y: p0.y + lift }, t, i + 3);
  return (
    <>
      <Blocky pose={pose} look={look} emotion={e} blink={still ? true : false} scale={s}
        held={ball ? { side: "R", node: <Basketball p={[0, 0.13, 0]} spin={t * 3} /> } : undefined} />
      {lift ? null : <Blob p={[x, 0, z]} sx={0.75 * s} sz={0.45 * s} yaw={yaw} op={0.55} />}
    </>
  );
};
const STATUE_P = (x: number, z: number, yaw = -0.75): P => ({ look: STATUE, s: SIZE.statue, x, z, yaw, e: "happy", o: { armL: 1.55, armR: 1.55, outL: 0.06, outR: 0.06 }, still: true, lift: PLINTH });
const Plinth: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <>
    <Bx s={[0.95, PLINTH, 0.8]} p={[x, PLINTH / 2, z]} c="#a8a296" round={0.02} />
    <Bx s={[1.1, 0.06, 0.95]} p={[x, 0.03, z]} c="#948e82" round={0.01} />
  </>
);
// staggered rows (front 3, back 2) so a group fits the 9:16 frame
const MAIN: P[] = [
  { look: ME, s: SIZE.me, x: -0.75, z: 1.0, yaw: 0.25, e: "curious" },
  { look: JAX, s: SIZE.jax, x: 0.05, z: 0.9, yaw: 0.05, e: "sly", ball: true, o: { armR: 2.7, outR: 0.12 } },
  { look: GRANDPA, s: SIZE.adult, x: 0.85, z: 1.0, yaw: -0.2, e: "happy" },
  { look: COACH, s: SIZE.adult, x: -0.45, z: -0.2, yaw: 0.15, e: "curious", o: { armL: 0.9, outL: 0.25 } },
];
const STATUE_AT: [number, number] = [0.55, -0.35];
const SUPPORT: P[] = [
  { look: THEO, s: SIZE.kid, x: -0.75, z: 1.0, yaw: 0.25, e: "joy" },
  { look: MO, s: SIZE.mo, x: 0.0, z: 0.9, yaw: 0.05, e: "happy" },
  { look: RIV_A, s: SIZE.kid, x: 0.75, z: 1.0, yaw: -0.25, e: "sly" },
  { look: RIV_B, s: SIZE.jax, x: -0.4, z: -0.25, yaw: 0.15, e: "curious" },
  { look: RIV_C, s: SIZE.kid, x: 0.4, z: -0.25, yaw: -0.15, e: "joy" },
];

export const HoopsCast: React.FC = () => {
  const f = useCurrentFrame();
  const t = 1.3 + f * 0.37;
  if (f === 0 || f === 4) {
    const night = f === 4;
    const zc = night ? STREET.walkNear - 1.2 : 0;
    const c = cam([0, 1.45, zc + 7.4], [0, 0.95, zc + 0.3], 38);
    const people = [...MAIN, STATUE_P(...STATUE_AT)];
    return (
      <AbsoluteFill>
        <View mood={moodFor(night ? "street" : "park", `hc${f}`, c, night)} cam={c} t={t} blur={0}>
          {night ? <NightStreet t={t} /> : <Park t={t} />}
          <group position={[0, 0, zc]}>
            {people.map((a, i) => <Person key={i} {...a} t={t} i={i} />)}
            <Plinth x={STATUE_AT[0]} z={STATUE_AT[1]} />
            <Dog p={[-1.05, 0, 1.55]} yaw={0.5} t={t} look={DISH} />
          </group>
        </View>
      </AbsoluteFill>
    );
  }
  if (f === 1) {
    // faces: the narrator front and centre (closer, being the smallest), Jax and Grandpa either side, Coach and the
    // statue (in profile, arms out) behind
    const c = cam([0, 1.3, 4.4], [0, 1.02, 0], 40);
    return (
      <AbsoluteFill>
        <View mood={moodFor("park", "hc1", c)} cam={c} t={t} blur={0}>
          <Park t={t} />
          <Person look={ME} s={SIZE.me} x={0} z={1.15} yaw={0} e="curious" t={t} i={0} />
          <Person look={JAX} s={SIZE.jax} x={-0.62} z={0.2} yaw={0.25} e="sly" t={t} i={1} />
          <Person look={GRANDPA} s={SIZE.adult} x={0.64} z={0.15} yaw={-0.25} e="happy" t={t} i={2} />
          <Person look={COACH} s={SIZE.adult} x={-0.3} z={-0.9} yaw={0.1} e="curious" t={t} i={3} />
          <Person {...STATUE_P(0.55, -1.2, -0.9)} t={t} i={9} />
          <Plinth x={0.55} z={-1.2} />
        </View>
      </AbsoluteFill>
    );
  }
  if (f === 2) {
    const c = cam([0, 1.45, 7.6], [0, 0.95, 0], 38);
    return (
      <AbsoluteFill>
        <View mood={moodFor("park", "hc2", c)} cam={c} t={t} blur={0}>
          <Park t={t} />
          {SUPPORT.map((a, i) => <Person key={i} {...a} t={t} i={i + 4} />)}
        </View>
      </AbsoluteFill>
    );
  }
  if (f === 5) {
    const c = cam([0.1, 1.15, 4.4], [0.1, 0.8, 0], 40);
    return (
      <AbsoluteFill>
        <View mood={moodFor("park", "hc5", c)} cam={c} t={t} blur={0}>
          <Park t={t} />
          <Person look={MUM} s={SIZE.adult} x={-0.35} z={0} yaw={0.35} e="shock" t={t} i={11} />
          <Person look={BABY} s={SIZE.baby} x={0.35} z={0.45} yaw={-0.3} e="joy" t={t} i={12} />
          <Dog p={[0.6, 0, -0.4]} yaw={-0.6} t={t} look={BRON_DOGS[2]} />
        </View>
      </AbsoluteFill>
    );
  }
  if (f === 6) {
    const c = cam([1.3, 1.25, 4.2], [0, 1.0, 0], 40);
    return (
      <AbsoluteFill>
        <View mood={moodFor("park", "hc6", c)} cam={c} t={t} blur={0}>
          <Park t={t} />
          <Person {...STATUE_P(0, 0, -0.85)} t={t} i={9} />
          <Plinth x={0} z={0} />
          <Person look={ME} s={SIZE.me} x={-0.95} z={1.2} yaw={2.6} e="curious" t={t} i={0} />
        </View>
      </AbsoluteFill>
    );
  }
  const c = cam([0.1, 0.9, 3.6], [0.1, 0.45, 0], 40);
  return (
    <AbsoluteFill>
      <View mood={moodFor("park", "hc3", c)} cam={c} t={t} blur={0}>
        <Park t={t} />
        {BRON_DOGS.map((d, i) => <Dog key={i} p={[-0.9 + i * 0.6, 0, -0.4]} yaw={0.3 - i * 0.3} t={t + i} look={d} />)}
        <Dog p={[0.35, 0, 0.55]} yaw={-0.2} t={t} look={DISH} />
        <Dog p={[-0.45, 0, 0.8]} yaw={0.6} t={t + 0.3} look={DISH} size={0.62} />
        <Dog p={[0.95, 0, 0.75]} yaw={-0.7} t={t + 0.6} look={DISH} size={0.62} />
        <Person look={ME} s={SIZE.me} x={1.05} z={-0.3} yaw={-0.4} e="joy" t={t} i={2} />
      </View>
    </AbsoluteFill>
  );
};
