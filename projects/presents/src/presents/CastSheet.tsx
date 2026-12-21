// Cast sheet stills: frame 0 Wren + Grandpa at four ages, frame 1 the family and neighbours, frame 2 face close-ups.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import type { Look } from "../blocky/Blocky";
import type { Emotion } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { base, faceH } from "../library/characters";
import { alivePose } from "../library/acting";
import { moodOf } from "./moods";
import { Home } from "./sets";
import { DAD, DOCTOR, GRANDPA, GRANDPA_80, GRANDPA_GREY, GRANDPA_KNEES, MOM, MRS_PELL, RUBY, SCALE, WREN } from "./cast";

export const CAST_SHEET_FRAMES = 6;
type Row = { look: Look; s: number; e: Emotion; stoop?: number }[];
const A = SCALE.adult, K = SCALE.kid;
const ROWS: Row[] = [
  [{ look: GRANDPA, s: A, e: "happy", stoop: 0.08 }, { look: WREN, s: K, e: "curious" }, { look: GRANDPA_KNEES, s: A, e: "sad", stoop: 0.12 }],
  [{ look: GRANDPA_GREY, s: A, e: "curious", stoop: 0.04 }, { look: WREN, s: K, e: "joy" }, { look: GRANDPA_80, s: A, e: "joy" }],
  [{ look: MOM, s: A, e: "happy" }, { look: DAD, s: A, e: "shock" }, { look: DOCTOR, s: A, e: "sad" }],
  [{ look: MRS_PELL, s: A, e: "love" }, { look: RUBY, s: K, e: "joy" }],
  [{ look: WREN, s: K, e: "curious" }, { look: GRANDPA, s: A, e: "happy" }],
  [{ look: GRANDPA_80, s: A, e: "joy" }, { look: WREN, s: K, e: "love" }],
];
const cam = (pos: [number, number, number], look: [number, number, number], fov: number): Cam => ({ pos, look, fov }) as Cam;

export const CastSheet: React.FC = () => {
  const f = useCurrentFrame();
  const t = 1.3 + f * 0.37;
  const row = ROWS[f];
  const close = f >= 4;
  const cx = 1.2;
  const c = close ? cam([cx, faceH(1.1) + 0.05, 2.7], [cx, faceH(1.1) - 0.3, -1], 36) : cam([cx, 1.2, 3.8], [cx, 0.85, -1], 54);
  const gap = close ? 0.56 : 0.78;
  // the middle one stands 45 cm forward so three fit side by side in a 9:16 frame
  const place = (i: number): [number, number] => [cx + (i - (row.length - 1) / 2) * gap, (close ? -0.2 : -0.9) - (row.length === 3 && i === 1 ? -0.45 : 0)];
  return (
    <AbsoluteFill>
      <View mood={moodOf("home", `cast${f}`, c)} cam={c} t={t} blur={0}>
        <Home t={t} phone={false} />
        {row.map((a, i) => {
          const [x, z] = place(i);
          const p = alivePose(base(x, z, -0.45 * (x - cx), a.s, { pitch: a.stoop ?? 0 }), t, i + 3);
          return (
            <React.Fragment key={i}>
              <Blocky pose={p} look={a.look} emotion={a.e} scale={a.s} />
              <Blob p={[x, 0, z]} sx={0.75 * a.s} sz={0.45 * a.s} yaw={0} op={0.55} />
            </React.Fragment>
          );
        })}
      </View>
    </AbsoluteFill>
  );
};
