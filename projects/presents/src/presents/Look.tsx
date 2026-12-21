// Look-dev stills of every place in "Presents Make You Older" (one frame each, 9:16):
//   0 Christmas morning: the tree, the re-wrapped presents, Wren and Mom       1 Christmas Eve: Grandpa on the floor
//   2 Wren's bedroom at night, the failures under the bed                     3 the snowy street: the rule in action
//   4 school: "Lumpy"                                                          5 the props, close
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import type { Held, Look } from "../blocky/Blocky";
import type { Emotion, Pose } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { base, sit } from "../library/characters";
import { alivePose } from "../library/acting";
import { moodFor } from "../library/mood";
import { Hallway, NightStreet, STREET } from "../library/places";
import { moodOf } from "./moods";
import { BED, Bedroom, Home } from "./sets";
import { CAST } from "../library/characters";
import { GRANDPA, GRANDPA_KNEES, KIDS, MOM, SCALE, WREN } from "./cast";
import { Birdhouse, Cookies, LumpyMug, LumpyScarf, Present, PRESENT_LOOKS, PresentPile, Snow, SnowGround, Socks, TapeRoll, Tree } from "./xmas";

export const LOOK_FRAMES = 6;
export const TREE_P: [number, number, number] = [0.35, 0, -3.2];
const cam = (pos: [number, number, number], look: [number, number, number], fov: number): Cam => ({ pos, look, fov }) as Cam;
const Who: React.FC<{ look: Look; pose: Pose; e: Emotion; s?: number; t: number; i: number; held?: Held }> = ({ look, pose, e, s = 1, t, i, held }) => (
  <>
    <Blocky pose={alivePose(pose, t, i)} look={look} emotion={e} scale={s} held={held} />
    <Blob p={[pose.x, 0, pose.z]} sx={0.75 * s} sz={0.45 * s} yaw={pose.yaw} op={0.5} />
  </>
);
const box = (i: number, tape = 0, open = 0): Held => ({ side: "R", node: <Present p={[0, -0.12, 0.05]} look={PRESENT_LOOKS[i]} tape={tape} open={open} /> });

export const PresentsLook: React.FC = () => {
  const f = useCurrentFrame();
  const t = 1.3 + f * 0.37;
  const A = SCALE.adult;
  if (f === 0 || f === 5) {
    const c = f === 0 ? cam([1.0, 1.25, 1.9], [0.3, 0.75, -2.6], 52) : cam([0.55, 1.05, -0.35], [0.45, 0.05, -2.0], 50);
    return (
      <AbsoluteFill>
        <View mood={moodOf("home", `look${f}`, c)} cam={c} t={t} blur={0}>
          <Home t={t} phone={false}>
            <Tree p={TREE_P} t={t} />
            <PresentPile p={[TREE_P[0], 0, TREE_P[2] + 0.75]} n={7} seed={3} spread={0.75} tape={1} />
            {f === 0 ? (
              <>
                <Who look={WREN} pose={base(-0.35, -1.45, 0.5, 1)} e="curious" t={t} i={1} />
                <Who look={MOM} pose={base(1.35, -1.1, -0.6, A, { armR: 1.2 })} e="happy" s={A} t={t} i={2} />
              </>
            ) : (
              <>
                <LumpyScarf p={[0.05, 0, -1.85]} yaw={0.3} s={0.8} />
                <LumpyMug p={[0.55, 0, -1.75]} />
                <Birdhouse p={[0.95, 0, -2.0]} yaw={-0.4} />
                <Socks p={[-0.25, 0, -2.25]} yaw={0.5} />
                <Cookies p={[0.25, 0, -2.25]} />
                <TapeRoll p={[0.75, 0, -1.5]} />
                <Present p={[1.25, 0, -1.7]} look={PRESENT_LOOKS[3]} lumpy={1} tape={1} yaw={0.4} />
              </>
            )}
          </Home>
        </View>
      </AbsoluteFill>
    );
  }
  if (f === 1) {
    const c = cam([-0.35, 0.95, 0.55], [0.45, 0.6, -2.0], 50);
    return (
      <AbsoluteFill>
        <View mood={moodOf("tree", "look1", c)} cam={c} t={t} blur={0}>
          <Home t={t} phone={false} night>
            <Tree p={TREE_P} t={t} />
            <PresentPile p={[TREE_P[0] - 0.3, 0, TREE_P[2] + 0.7]} n={6} seed={5} spread={0.6} open={6} />
            <Present p={[1.0, 0, -1.95]} look={PRESENT_LOOKS[0]} open={1} yaw={0.6} />
            <Present p={[0.95, 0, -1.4]} look={PRESENT_LOOKS[4]} open={1} yaw={-0.3} />
            <Who look={GRANDPA_KNEES} pose={{ ...sit(0.65, -1.85, -0.15, { armL: 0.9, armR: 1.0, headPitch: 0.15 }), y: sit(0, 0, 0).y * A }} e="sad" s={A} t={t} i={3} />
            <Who look={WREN} pose={base(-1.15, -1.3, 1.0, 1, { pitch: 0.12 })} e="shock" t={t} i={4} />
          </Home>
        </View>
      </AbsoluteFill>
    );
  }
  if (f === 2) {
    const c = cam([BED.o[0] + 0.3, 1.0, 1.4], [BED.o[0] + 0.2, 0.45, -2.0], 54);
    const under = -1.55;
    return (
      <AbsoluteFill>
        <View mood={moodOf("night", "look2", c)} cam={c} t={t} blur={0}>
          <Bedroom t={t} clock="11:58">
            <LumpyScarf p={[BED.o[0] - 0.4, 0, under - 0.15]} s={0.7} yaw={0.2} />
            <LumpyMug p={[BED.o[0] + 0.15, 0, under - 0.1]} />
            <Birdhouse p={[BED.o[0] + 0.5, 0, under - 0.2]} yaw={0.3} />
            <Who look={WREN} pose={base(BED.o[0] + 1.15, -0.9, -0.7, 1, { pitch: 0.25, armL: 0.6, armR: 0.6 })} e="curious" t={t} i={5} />
          </Bedroom>
        </View>
      </AbsoluteFill>
    );
  }
  if (f === 3) {
    const c = cam([0.2, 1.4, STREET.walkNear + 4.6], [0, 1.0, -1.5], 56);
    const z = STREET.walkNear;
    return (
      <AbsoluteFill>
        <View mood={moodFor("street", "look3", c, true)} cam={c} t={t} blur={0}>
          <NightStreet t={t}>
            <SnowGround area={[-14, -6.9, 14, -3.9]} />
            <SnowGround area={[-14, 4.0, 14, 9]} />
            <Snow centre={[0, 2.2, z + 1.5]} box={[7, 4.5, 4]} t={t} />
            <Who look={WREN} pose={base(-0.9, z - 0.1, 0.3, 1, { armR: 0.9 })} e="happy" t={t} i={6} held={box(1)} />
            <Who look={KIDS[0]} pose={base(0.6, z - 0.3, -0.3, 1, { armR: 0.9 })} e="curious" t={t} i={7} held={box(4)} />
            <Who look={{ ...CAST.COCO, shirt: "#c8783a" }} pose={base(1.8, z - 1.2, -0.5, A, { armR: 0.8 })} e="sad" s={A} t={t} i={8} held={box(2, 0, 1)} />
            <Who look={GRANDPA} pose={base(-1.9, z - 1.0, 0.5, A, { pitch: 0.08 })} e="happy" s={A} t={t} i={9} />
          </NightStreet>
        </View>
      </AbsoluteFill>
    );
  }
  const c = cam([0.5, 1.5, 3.2], [0, 1.1, -3], 50);
  return (
    <AbsoluteFill>
      <View mood={moodFor("hall", "look4", c)} cam={c} t={t} blur={0}>
        <Hallway t={t} />
        <Who look={WREN} pose={base(-0.5, 0.1, 0.35, 1)} e="sad" t={t} i={10} held={{ side: "R", node: <LumpyScarf p={[0, -0.05, 0.1]} s={0.6} yaw={1.4} /> }} />
        <Who look={KIDS[0]} pose={base(0.7, -0.8, -0.5, 1, { armR: 1.4 })} e="sly" t={t} i={11} />
        <Who look={KIDS[1]} pose={base(1.2, -1.6, -0.6, 1)} e="joy" t={t} i={12} />
        <Who look={KIDS[3]} pose={base(-1.1, -3.4, 0.3, 1)} e="sly" t={t} i={13} />
      </View>
    </AbsoluteFill>
  );
};
