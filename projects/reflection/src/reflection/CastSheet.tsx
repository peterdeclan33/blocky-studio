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
import { base, faceH, sit } from "../library/characters";
import { alivePose } from "../library/acting";
import { moodOf } from "./moods";
import { DINNER, DinnerTable, HALLMIRROR, Home } from "./sets";
import { CLASS, Classroom, GYM, Gym, TestPaper } from "./school";
import { NB, nb, Neighbourhood } from "./neighbourhood";
import { BATH, Bathroom, mirrorZ } from "./bathroom";
import { Dog } from "./dog";
import { DAD, KIDS, MIRA, MOM, PHOTOGRAPHER, REFLECTION, SCALE, TEACHER } from "./cast";

export const CAST_SHEET_FRAMES = 16;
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
  if (f >= 12) return <AbsoluteFill><Hood f={f} t={t} /></AbsoluteFill>;
  if (f >= 6) return <AbsoluteFill><Sets f={f} t={t} /></AbsoluteFill>;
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

const seat = (k: string, sc: number, o: Partial<Pose> = {}) => {
  const [x, z, yaw] = DINNER.seats[k];
  return { ...sit(x - 0.05 * Math.sin(yaw), z - 0.05 * Math.cos(yaw), yaw, o), y: 0.04 * sc } as Pose;
};
/** 6 dinner + Mira stuck in the hall mirror, 7 from inside the mirror, 8 the dog growls at Mira,
 *  9 the classroom, 10 picture day in the gym, 11 the A+ */
const Sets: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const [mx, , mz] = HALLMIRROR.inside;
  const family = (
    <>
      <Blocky pose={alivePose(seat("left", A, { armL: 0.9, armR: 0.9 }), t, 1)} look={MOM} emotion="joy" scale={A} />
      <Blocky pose={alivePose(seat("right", A, { armL: 0.9, armR: 0.9 }), t, 2)} look={DAD} emotion="happy" scale={A} />
      <Flipped pose={alivePose(seat("head", K, { armL: 0.9, armR: 0.9, headYaw: f === 6 ? 0 : 0 }), t, 3)} look={REFLECTION} emotion="sly" scale={K} />
      <DinnerTable />
    </>
  );
  // Mira inside the mirror: hands up on the glass, facing the room (-x)
  const stuck = <Blocky pose={alivePose(base(mx - 0.22, mz + 0.34, -Math.PI / 2, K, { armL: 1.5, armR: 1.5, outL: 0.25, outR: 0.25 }), t, 4)} look={MIRA} emotion="sad" scale={K} />;
  if (f === 6) {
    const c = cam([1.25, 1.65, 1.5], [6.0, 1.1, 1.75], 60);
    return (
      <View mood={moodOf("dinner", "cast6", c)} cam={c} t={t} blur={0}>
        <Home t={t} phone={false} night mirror>{family}{stuck}</Home>
      </View>
    );
  }
  if (f === 7) {
    const c = cam([mx + 0.62, 1.62, mz + 0.18], [3.2, 0.8, 1.7], 46);
    return (
      <View mood={moodOf("void", "cast7", c)} cam={c} t={t} blur={0}>
        <Home t={t} phone={false} night mirror>{family}{stuck}</Home>
      </View>
    );
  }
  if (f === 8) {
    const c = cam([-2.3, 0.75, 0.6], [0.1, 0.62, 0.55], 50);
    return (
      <View mood={moodOf("home", "cast8", c)} cam={c} t={t} blur={0}>
        <Home t={t} phone={false}>
          <Blocky pose={alivePose(base(0.1, 1.05, Math.PI, K, { headPitch: 0.3, armL: 0.3, armR: 0.3 }), t, 5)} look={MIRA} emotion="shock" scale={K} />
          <Dog p={[0.1, 0, 0.0]} yaw={0} t={t} growl={1} />
          <Flipped pose={alivePose(base(-0.9, -0.6, 0.5, K), t, 6)} look={REFLECTION} emotion="sly" scale={K} />
        </Home>
      </View>
    );
  }
  if (f === 9 || f === 11) {
    // the reflection in the front row centre (desk 4 = x 0, z 0.4? desks run x -2,0,2 by z -1.2,0.4,2.0: index 3 = x 0, z -1.2)
    const kids = CLASS.desks.map(([x, z], i) => {
      if (i === 3) return <Flipped key={i} pose={alivePose(sit(x, z + 0.52, Math.PI, { armL: 0.9, armR: 0.9 }), t, 7)} look={REFLECTION} emotion="sly" scale={K} />;
      if (i % 2 === 1 && i !== 3) return null;
      return <Blocky key={i} pose={alivePose(sit(x, z + 0.52, Math.PI, { armL: 0.9, armR: 0.9, headPitch: 0.3 }), t, 8 + i)} look={KIDS[i % KIDS.length]} emotion="sad" scale={K} />;
    });
    const [dx, dz] = CLASS.desks[3];
    const c = f === 9 ? cam([CLASS.o + 0.4, 1.9, CLASS.back + 0.6], [CLASS.o, 0.6, 1.2], 56) : cam([dx + 0.3, 1.25, dz - 0.75], [dx, 0.85, dz + 0.35], 40);
    return (
      <View mood={moodOf("school", `cast${f}`, c)} cam={c} t={t} blur={0}>
        <Classroom t={t} papers={{ 0: "C", 3: "A+", 6: "B-", 2: "C+", 8: "B" }}>
          {kids}
          <Blocky pose={alivePose(base(CLASS.teacher[0] - 0.9, CLASS.teacher[2] + 0.2, Math.PI * 0.85, A, { armR: 1.2 }), t, 20)} look={TEACHER} emotion="joy" scale={A} />
          {f === 11 ? <TestPaper p={[dx - 0.2, 1.0, dz + 0.1]} r={[-0.3, 0.2, 0]} grade="A+" s={1.4} /> : null}
        </Classroom>
      </View>
    );
  }
  // 10: picture day
  const c = cam([GYM.o + 1.6, 1.3, GYM.stool[2] + 2.6], [GYM.o - 0.1, 0.95, GYM.stool[2]], 50);
  return (
    <View mood={moodOf("gym", "cast10", c)} cam={c} t={t} blur={0}>
      <Gym t={t} flash={0.6}>
        <Flipped pose={alivePose({ ...sit(GYM.stool[0], GYM.stool[2] + 0.05, 0, { armL: 0.5, armR: 0.5 }), y: 0.1 }, t, 9)} look={REFLECTION} emotion="joy" scale={K} />
        <Blocky pose={alivePose(base(GYM.camera[0] + 0.05, GYM.camera[2] + 0.45, Math.PI, A, { armL: 1.3, armR: 1.3 }), t, 10)} look={PHOTOGRAPHER} emotion="happy" scale={A} />
        {[[-3.6, -1.5], [-3.0, -0.3], [3.0, -1.0]].map(([x, z], i) => <Blocky key={i} pose={alivePose(base(GYM.o + x, z, x < 0 ? 0.9 : -0.9, K), t, 30 + i)} look={KIDS[(i + 1) % KIDS.length]} emotion="curious" scale={K} />)}
      </Gym>
    </View>
  );
};

/** 12 the grid from above, 13 the crossroads at kid height, 14 Mira's house: the reflection walks out, 15 reflections walk up the main road to school */
const Hood: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const [dx, , dz] = NB.mira.door;
  const kids = (n: number, z0: number) => Array.from({ length: n }, (_, i) => {
    const x = 200 + (i % 2 ? 1 : -1) * (3 + 0.9) + (i % 3 - 1) * 0.25, z = z0 - i * 1.6;
    return <Flipped key={i} pose={alivePose(base(x, z, Math.PI, K, { legL: 0.3 * Math.sin(t * 9 + i), legR: -0.3 * Math.sin(t * 9 + i), armL: -0.25 * Math.sin(t * 9 + i), armR: 0.25 * Math.sin(t * 9 + i) }), t, 40 + i)} look={{ ...KIDS[i % KIDS.length], skin: "#e8c8b0" }} emotion="happy" scale={K} />;
  });
  const c =
    f === 12 ? cam(nb(18, 26, 30), nb(0, -16, 0), 50)
    : f === 13 ? cam(nb(5.5, 6.5, 1.15), nb(-1, -6, 1.6), 58)
    : f === 14 ? cam([dx - 1.7, 1.15, dz + 4.3], [dx + 0.1, 1.2, dz + 0.8], 50)
    : cam(nb(1.6, -4, 1.5), nb(0, -40, 3.4), 44);
  return (
    <View mood={moodOf("autumn", `hood${f}`, c)} cam={c} t={t} blur={0}>
      <Neighbourhood t={t} leaves={f === 12 ? undefined : (c.pos as V3)}>
        {f === 14 ? <Flipped pose={alivePose(base(dx, dz + 1.3, 0.1, K, { armR: 0.6 }), t, 3)} look={REFLECTION} emotion="happy" scale={K} /> : null}
        {f === 13 || f === 15 ? kids(f === 15 ? 8 : 5, f === 15 ? -8 : -5) : null}
      </Neighbourhood>
    </View>
  );
};
