// Look-dev stills for "Not Today, Mother": one frame per still (the cat's faces, then the key places with the cast).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { Blocky } from "../blocky/Blocky";
import type { Pose } from "../blocky/motion";
import { L } from "../blocky/motion";
import { facePoint, GRASS_SINK, heldWorld } from "../library/characters";
import { Cat, catPoints } from "./kitty";
import type { CatFace, CatPose } from "./kitty";
import { Dog } from "./dog";
import { ADULT, MOTHER, MOTHER_PJ } from "./cast";
import { BED, Bedroom, Duvet, FRIDGE_TOP, Home, HOME, Phone, TreatBag } from "./sets";
import { moodOf } from "./moods";

export const LOOK_FRAMES = 14;
const FACES: CatFace[] = ["bored", "smug", "side", "wide", "stare", "content"];
const P0: Pose = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, legL: 0, legR: 0, armL: 0.06, armR: 0.06, outL: 0.05, outR: 0.05, headPitch: 0, headYaw: 0 };
const stand = (x: number, z: number, yaw: number, o: Partial<Pose> = {}): Pose => ({ ...P0, x, z, yaw, y: (L - GRASS_SINK * 0.2) * ADULT, ...o });
/** Mother on the couch: legs straight out (blocky sit), hips on the seat */
const sitPose = (x: number, z: number, o: Partial<Pose> = {}): Pose => ({ ...P0, x, z, yaw: 0, y: HOME.seat + 0.14 * ADULT, legL: 1.5, legR: 1.5, ...o });

export const LookDev: React.FC = () => {
  const f = useCurrentFrame();
  const t = 1.2 + f * 0.37;
  let cam = aim([0, 0.5, 1.2], [0, 0.3, 0], 30, 0.45);
  let mood = "home";
  let body: React.ReactNode = null;
  let place: "home" | "bed" = "home";
  if (f < 6) {
    const c: CatPose = { x: 0.6, z: -0.6, yaw: -0.15, sit: 1, tailUp: 0.3, tailSwish: 0.4, lookX: f === 2 ? -1 : 0, earL: f === 1 ? 0.3 : 0 };
    const h = catPoints(c).head;
    cam = aim([h[0] + 0.12, h[1] + 0.06, h[2] + 1.35], [h[0], h[1] - 0.04, h[2]], 30, 0.5);
    body = <Cat c={c} face={FACES[f]} t={t} />;
  } else if (f === 6) {
    const c: CatPose = { x: 0.5, z: -1.0, yaw: 1.0, walk: 1.2, stride: 1, tailUp: 1, tailSwish: 0.2 };
    cam = aim([1.9, 0.55, 0.6], [0.45, 0.28, -1.0], 34, 0.5);
    body = <><Cat c={c} face="smug" t={t} /><Dog p={[-0.7, 0, -2.2]} yaw={0.6} t={t} /></>;
  } else if (f === 7) {
    const top = FRIDGE_TOP;
    const fr = HOME.fridge.p;
    const m = stand(-0.55, -2.75, -1.25, { armR: 2.3, outR: 0.1, headPitch: -0.5, headYaw: 0.35 });
    const hand = heldWorld(m, "R", ADULT, [0, -0.04, 0]);
    body = (
      <>
        <Cat c={{ x: fr[0] + 0.02, z: fr[2] + 0.06, yaw: 0.6, gy: top, sit: 1, tailUp: 0.0, tailSwish: 0.2, lookX: 0.6, headYaw: 0.25, headPitch: 0.3 }} face="bored" t={t} />
        <Blocky pose={m} look={MOTHER} emotion="happy" scale={ADULT} />
        <TreatBag p={[hand[0], hand[1] + 0.1, hand[2]]} r={[0, -0.9, 0.3]} />
        <Dog p={[-0.75, 0, -1.75]} yaw={2.4} t={t} />
      </>
    );
    cam = aim([0.55, 1.2, 0.4], [-1.15, 1.25, -3.0], 44, 0.42);
  } else if (f === 8) {
    mood = "shade";
    const fr = HOME.fridge.p;
    body = <Cat c={{ x: fr[0], z: fr[2] + 0.06, yaw: 0.35, gy: FRIDGE_TOP, loaf: 1, tailUp: 0, lookX: 0.5, lookY: -0.6, headPitch: 0.35 }} face="stare" t={t} />;
    cam = aim([-1.1, 0.75, -1.35], [-1.7, 2.05, -3.45], 44, 0.55);
  } else if (f === 9) {
    const m = sitPose(2.3, -3.02, { armL: 1.15, armR: 1.15, outL: 0.15, outR: 0.15, headPitch: 0.25, headYaw: 0.3 });
    const fp = facePoint(m, ADULT);
    body = (
      <>
        <Blocky pose={m} look={MOTHER} emotion="love" scale={ADULT} />
        <Dog p={[2.42, HOME.seat + 0.2, fp[2] + 0.42]} yaw={-0.4} t={t} />
        <Cat c={{ x: 1.4, z: -1.0, yaw: 1.5, walk: 2.0, stride: 0.7, tailUp: 1 }} face="annoyed" t={t} />
      </>
    );
    cam = aim([1.2, 0.9, 1.4], [2.2, 0.62, -2.0], 40, 0.45);
  } else if (f === 10) {
    const tb = HOME.table;
    const c: CatPose = { x: 2.95, z: tb.p[2] + 0.05, yaw: Math.PI, gy: tb.s[1], sit: 0.25, paw: 0.8, headPitch: -0.1, lookY: 0.2 };
    const pw = catPoints(c).paw;
    body = <><Cat c={c} face="smug" t={t} /><Phone p={[pw[0], tb.s[1] + 0.001, pw[2] - 0.06]} r={[0, 0.25, 0]} /></>;
    cam = aim([4.05, 0.95, -2.75], [2.95, 0.6, -1.7], 42, 0.5);
  } else if (f === 13) {
    const m = sitPose(2.3, -3.02, { armL: 1.15, armR: 1.15 });
    body = <Blocky pose={m} look={MOTHER} emotion="happy" scale={ADULT} />;
    cam = aim([5.2, 0.9, -2.6], [2.4, 0.7, -2.8], 40, 0.5);
  } else {
    place = "bed";
    mood = "night";
    const pl = BED.pillow;
    const m: Pose = { ...P0, x: pl[0], z: pl[2] + 1.0, yaw: 0, pitch: -1.2, y: BED.bed.top + 0.2, outL: 0.0, outR: 0.0, armL: 0, armR: 0 };
    const fp = facePoint(m, ADULT);
    const faceTop = fp[1] + 0.5 * 1.0 * 0.27 * ADULT;
    body = (
      <>
        <Blocky pose={m} look={MOTHER_PJ} emotion={f === 11 ? "happy" : "shock"} blink scale={ADULT} />
        <Duvet chestZ={fp[2] + 0.2} />
        {f === 12 ? <Cat c={{ x: fp[0], z: fp[2] - 0.17, yaw: 0.0, gy: faceTop, loaf: 1, tailUp: 0, tailSwish: 0.6, lookY: -0.4 }} face="stare" t={t} /> : null}
      </>
    );
    cam = f === 11 ? aim([BED.o[0] + 1.6, 1.9, 1.2], [BED.o[0] + 0.45, 0.75, -3.1], 46, 0.45) : aim([fp[0] + 0.4, faceTop + 0.7, fp[2] + 0.95], [fp[0], faceTop + 0.05, fp[2] - 0.05], 40, 0.5);
  }
  const mp = moodOf(mood, `look${f}`, cam);
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View mood={mp} cam={cam} t={t} blur={1.0} sky={false}>
        {place === "home" ? <Home t={t} phone={f !== 10}>{body}</Home> : <Bedroom t={t}>{body}</Bedroom>}
      </View>
    </AbsoluteFill>
  );
};
