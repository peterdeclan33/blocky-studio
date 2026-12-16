// Look-dev stills for "The Bath": the bathroom, the cast in it, the wet cat, the towel, the bed after.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { Blocky } from "../blocky/Blocky";
import type { Pose } from "../blocky/motion";
import { L } from "../blocky/motion";
import { facePoint, GRASS_SINK } from "../library/characters";
import { Cat, catPoints } from "./kitty";
import type { CatFace, CatPose } from "./kitty";
import { Dog } from "./dog";
import { ADULT, MOTHER } from "./cast";
import { BATH, Bathroom, BED, Bedroom, Towel } from "./sets";
import { moodOf } from "./moods";

export const BATH_LOOK_FRAMES = 12;
const P0: Pose = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, legL: 0, legR: 0, armL: 0.06, armR: 0.06, outL: 0.05, outR: 0.05, headPitch: 0, headYaw: 0 };
const stand = (x: number, z: number, yaw: number, o: Partial<Pose> = {}): Pose => ({ ...P0, x, z, yaw, y: (L - GRASS_SINK * 0.2) * ADULT, ...o });
const tub = BATH.tub;
const tubIn = tub.wall; // the tub floor top
/** the cat on the counter corner, facing the tub (-x) */
const sinkCat = (o: Partial<CatPose> = {}): CatPose => ({ x: BATH.seat[0] + 0.12, z: BATH.seat[2], yaw: -Math.PI / 2, gy: BATH.vanity.s[1], sit: 1, tailUp: 0.2, tailSwish: 0.3, ...o });
/** a lens in front of the cat's face: d m out along its facing, side offset s, height dy */
const faceCam = (c: CatPose, d = 1.2, s = 0.25, dy = 0.08, fov = 32) => {
  const h = catPoints(c).head;
  const fx = Math.sin(c.yaw + (c.headYaw ?? 0)), fz = Math.cos(c.yaw + (c.headYaw ?? 0));
  return aim([h[0] + fx * d - fz * s, h[1] + dy, h[2] + fz * d + fx * s], [h[0], h[1] - 0.04, h[2]], fov, 0.5);
};
const dogP = [tub.p[0] + 0.15, tubIn, tub.p[2] + 0.02] as [number, number, number];
const leanMother = stand(tub.p[0] - 0.45, tub.p[2] + tub.d / 2 + 0.38, Math.PI, { pitch: 0.45, armL: 1.25, armR: 1.25, outL: 0.1, outR: 0.1, headPitch: 0.35 });

export const BathLook: React.FC = () => {
  const f = useCurrentFrame();
  const t = 1.2 + f * 0.37;
  let cam = aim([40, 1.2, 1.5], [40, 0.6, -2], 40, 0.45);
  let mood = "bath";
  let place: "bath" | "bed" = "bath";
  let body: React.ReactNode = null;
  let set: { waterOn?: boolean; foam?: number; towel?: boolean; splash?: number } = {};
  if (f === 0) {
    // wide: Mother washing the dog, the cat in the front-row seat
    set = { waterOn: true };
    body = (
      <>
        <Dog p={dogP} yaw={0.9} t={t} sad soap={1} />
        <Cat c={sinkCat({ lookX: -0.6 })} face="smug" t={t} />
        <Blocky pose={leanMother} look={MOTHER} emotion="happy" scale={ADULT} />
      </>
    );
    cam = aim([41.3, 1.75, 1.2], [39.85, 0.7, -2.05], 50, 0.45);
  } else if (f === 1 || f === 2) {
    // the cat on the sink edge, close (smug / bored)
    const c = sinkCat({ lookX: -0.7, headYaw: f === 1 ? 0.35 : 0 });
    body = <><Cat c={c} face={f === 1 ? "smug" : "bored"} t={t} /><Dog p={dogP} yaw={1.2} t={t} sad soap={1} /></>;
    cam = faceCam(c, 1.2, -0.45);
  } else if (f === 3) {
    // the soapy dog looking up at the cat for help
    body = <><Dog p={dogP} yaw={1.25} t={t} sad soap={1} /><Cat c={sinkCat()} face="bored" t={t} /></>;
    cam = aim([40.55, 1.25, -0.55], [39.55, 0.62, -2.12], 34, 0.5);
  } else if (f === 4) {
    // the shake: water everywhere, the cat dry
    set = { foam: 0.4, splash: 0.55 };
    body = <><Dog p={dogP} yaw={0.6} t={t} wet shake={1} /><Cat c={sinkCat({ lookX: -0.5 })} face="content" t={t} /></>;
    cam = aim([39.9, 1.45, -0.2], [39.85, 0.62, -2.1], 44, 0.45);
  } else if (f === 5 || f === 6 || f === 11) {
    // two of us in the bath: the wet cat screaming, the dog delighted
    set = { foam: 0.6, splash: f === 5 ? 0.5 : 0 };
    const c: CatPose = { x: tub.p[0] + 0.45, z: tub.p[2] + 0.05, yaw: -0.3, gy: tubIn + 0.12, sit: 1, tailUp: 0.9, earL: 0.5, earR: 0.5 };
    const h = catPoints(c).head;
    body = <><Cat c={c} face="scream" t={t} wet soap={f === 11 ? 0 : 1} /><Dog p={[tub.p[0] - 0.3, tubIn, tub.p[2]]} yaw={0.9} t={t} wet wag={0.9} /></>;
    cam = f === 5 ? aim([40.3, 1.25, -0.6], [39.6, 0.55, -2.1], 40, 0.45) : aim([h[0] + 0.15, h[1] + 0.1, h[2] + 1.1], [h[0], h[1] - 0.05, h[2]], 32, 0.5);
  } else if (f === 7) {
    // Mother on the floor laughing
    const m: Pose = { ...P0, x: 40.6, z: -1.0, yaw: -0.6, y: 0.14 * ADULT, legL: 1.5, legR: 1.5, armL: 0.5, armR: 0.5, outL: 0.3, outR: 0.3, headPitch: -0.25 };
    body = <><Blocky pose={m} look={MOTHER} emotion="joy" scale={ADULT} /><Cat c={{ x: tub.p[0] + 0.5, z: tub.p[2], yaw: 0.6, gy: tubIn + 0.12, sit: 1, earL: 0.5, earR: 0.5 }} face="annoyed" t={t} wet /></>;
    const fp = facePoint(m, ADULT);
    cam = aim([39.6, 1.0, 0.4], [fp[0] - 0.2, fp[1] - 0.25, fp[2]], 40, 0.45);
  } else if (f === 8) {
    // wrapped in the dog's towel, on the bath mat
    set = { towel: false };
    const c: CatPose = { x: BATH.mat[0], z: BATH.mat[1], yaw: 0.25, gy: 0.015, loaf: 1, earL: 0.4, earR: 0.4 };
    const b = catPoints(c).body, h = catPoints(c).head;
    body = <><Cat c={c} face="annoyed" t={t} wet /><Towel p={[b[0], b[1] + 0.02, b[2] - 0.03]} s={[0.4, 0.28, 0.5]} r={[0, 0.25, 0]} /></>;
    cam = aim([h[0] + 0.3, h[1] + 0.25, h[2] + 1.2], [h[0], h[1] - 0.05, h[2] - 0.1], 34, 0.5);
  } else if (f === 9 || f === 10) {
    // the bed after: a wet rat and a fluffy, sleeping, winning dog
    place = "bed";
    mood = "bedday";
    const top = BED.bed.top;
    const c: CatPose = { x: BED.bed.p[0] - 0.25, z: BED.bed.p[2] + 0.2, yaw: 0.2, gy: top, loaf: 1, earL: 0.5, earR: 0.5, lookX: 0.6 };
    const h = catPoints(c).head;
    body = <><Cat c={c} face={f === 9 ? "annoyed" : "side"} t={t} wet /><Dog p={[BED.bed.p[0] + 0.3, top, BED.bed.p[2] + 0.15]} yaw={-0.3} t={t} fluffy lie={1} sleep /></>;
    cam = f === 9 ? aim([BED.o[0] + 0.6, 1.5, 0.3], [BED.o[0], 0.75, -2.7], 40, 0.45) : aim([h[0] + 0.35, h[1] + 0.2, h[2] + 1.6], [h[0] + 0.3, h[1] - 0.04, h[2]], 34, 0.5);
  } else {
    // f 11: the cat faces, dry vs wet (the new "scream")
    const faces: CatFace[] = ["smug", "scream"];
    body = (
      <>
        {faces.map((fc, i) => <Cat key={i} c={{ x: 39.7 + i * 0.55, z: -0.8, yaw: 0, sit: 1, earL: i ? 0.4 : 0, earR: i ? 0.4 : 0 }} face={fc} t={t} wet={i === 1} />)}
      </>
    );
    cam = aim([39.97, 0.5, 0.9], [39.97, 0.42, -0.8], 30, 0.5);
  }
  const mp = moodOf(mood, `bath${f}`, cam);
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View mood={mp} cam={cam} t={t} blur={1.0} sky={false}>
        {place === "bath" ? <Bathroom t={t} {...set}>{body}</Bathroom> : <Bedroom t={t} day>{body}</Bedroom>}
      </View>
    </AbsoluteFill>
  );
};
