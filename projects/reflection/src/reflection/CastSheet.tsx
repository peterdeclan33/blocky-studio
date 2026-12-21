// Cast + mirror look-dev for "The Reflection":
//   0 Mira and her reflection side by side (the reflection is mirror-flipped: bolt and bag on the other side)
//   1 Mom, Dad, the dog            2 the teacher, the photographer, classmates
//   3 the mirror: Mira at the sink, her reflection copying her exactly (over the shoulder)
//   4 the mirror goes wrong: Mira looks down, her reflection keeps staring at her and smiles
//   5 faces: Mira (curious) and the reflection (sly)
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import type { Look } from "../blocky/Blocky";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { base, faceH } from "../library/characters";
import { alivePose } from "../library/acting";
import { moodOf } from "./moods";
import { Home } from "./sets";
import { BATH, Bathroom, mirrorZ } from "./bathroom";
import { Dog } from "./dog";
import { DAD, KIDS, MIRA, MOM, PHOTOGRAPHER, REFLECTION, SCALE, TEACHER } from "./cast";

export const CAST_SHEET_FRAMES = 6;
const A = SCALE.adult, K = SCALE.kid;
const cam = (pos: V3, look: V3, fov: number): Cam => ({ pos, look, fov }) as Cam;

/** a character flipped left-right in place (a reflection that has climbed out of the mirror) */
export const Flipped: React.FC<{ pose: Pose; look: Look; emotion: Emotion; scale: number; blink?: boolean }> = ({ pose, look, emotion, scale, blink }) => (
  <group position={[pose.x, 0, pose.z]} scale={[-1, 1, 1]}>
    <Blocky pose={{ ...pose, x: 0, z: 0, yaw: -pose.yaw }} look={look} emotion={emotion} scale={scale} blink={blink} />
  </group>
);

const Lineup: React.FC<{ t: number; c: Cam; items: { look: Look; s: number; e: Emotion; x: number; z: number; flip?: boolean; yaw?: number }[]; dog?: V3 }> = ({ t, c, items, dog }) => (
  <View mood={moodOf("home", `castL${items.length}${items[0].x}`, c)} cam={c} t={t} blur={0}>
    <Home t={t} phone={false} />
    {items.map((a, i) => {
      const p = alivePose(base(a.x, a.z, a.yaw ?? 0, a.s), t, i + 3);
      return (
        <React.Fragment key={i}>
          {a.flip ? <Flipped pose={p} look={a.look} emotion={a.e} scale={a.s} /> : <Blocky pose={p} look={a.look} emotion={a.e} scale={a.s} />}
          <Blob p={[a.x, 0, a.z]} sx={0.75 * a.s} sz={0.45 * a.s} yaw={0} op={0.55} />
        </React.Fragment>
      );
    })}
    {dog ? <Dog p={dog} yaw={0.4} t={t} /> : null}
  </View>
);

export const CastSheet: React.FC = () => {
  const f = useCurrentFrame();
  const t = 1.3 + f * 0.37;
  if (f === 0)
    return (
      <AbsoluteFill>
        <Lineup t={t} c={cam([1.2, 1.15, 2.6], [1.2, 0.85, -1], 50)} items={[{ look: MIRA, s: K, e: "curious", x: 0.8, z: -0.6, yaw: 0.15 }, { look: REFLECTION, s: K, e: "sly", x: 1.6, z: -0.6, yaw: -0.15, flip: true }]} />
      </AbsoluteFill>
    );
  if (f === 1)
    return (
      <AbsoluteFill>
        <Lineup t={t} c={cam([1.2, 1.2, 3.4], [1.2, 0.8, -1], 54)} items={[{ look: MOM, s: A, e: "happy", x: 0.6, z: -0.9, yaw: 0.2 }, { look: DAD, s: A, e: "curious", x: 1.8, z: -0.9, yaw: -0.2 }]} dog={[1.2, 0, -0.3]} />
      </AbsoluteFill>
    );
  if (f === 2)
    return (
      <AbsoluteFill>
        <Lineup t={t} c={cam([1.2, 1.2, 3.6], [1.2, 0.8, -1], 56)} items={[{ look: TEACHER, s: A, e: "happy", x: 0.55, z: -1.0, yaw: 0.2 }, { look: KIDS[0], s: K, e: "joy", x: 1.2, z: -0.5 }, { look: PHOTOGRAPHER, s: A, e: "curious", x: 1.85, z: -1.0, yaw: -0.2 }]} />
      </AbsoluteFill>
    );
  // the bathroom
  const [sx, , sz] = BATH.stand;
  const wrong = f >= 4;
  const mira = alivePose(base(sx - 0.05, sz, Math.PI, K, wrong ? { headPitch: 0.35, armL: 0.6, armR: 0.6 } : { armR: 0.4 }), t, 3);
  // the reflection: in the mirror world, same spot (the mirror reflects it); when it goes wrong it keeps its head up
  const refl = alivePose(base(sx - 0.05, sz, Math.PI, K, wrong ? { headPitch: -0.05, armR: 0.4 } : { armR: 0.4 }), t + (wrong ? 0.7 : 0), 3);
  const c =
    f === 3 ? cam([sx - 0.8, 1.55, sz + 1.45], [sx + 0.1, 1.2, BATH.glassZ - 0.3], 46)
    : f === 4 ? cam([sx - 0.6, 1.45, sz + 0.95], [sx + 0.15, 1.2, BATH.glassZ - 0.5], 40)
    : cam([sx + 0.55, faceH(1.0) - 0.05, sz + 0.35], [sx - 0.2, faceH(1.0), mirrorZ(sz)], 32);
  return (
    <AbsoluteFill>
      <View mood={moodOf(wrong ? "bathWrong" : "bath", `castB${f}`, c)} cam={c} t={t} blur={f === 5 ? 1.0 : 0}>
        <Bathroom t={t} mirror={<Blocky pose={refl} look={REFLECTION} emotion={wrong ? "sly" : "curious"} scale={K} />}>
          <Blocky pose={mira} look={MIRA} emotion={wrong ? "sad" : "curious"} scale={K} />
        </Bathroom>
      </View>
    </AbsoluteFill>
  );
};
