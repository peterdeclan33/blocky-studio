// Look-dev: frame i of this composition is the middle frame of shot i of the Film (a quick look at every shot).
import React from "react";
import { Freeze, useCurrentFrame } from "remotion";
import { SHOTS } from "../plan.gen";
import { Film } from "./Film";

export const MIDS_FRAMES = SHOTS.length;
export const Mids: React.FC = () => {
  const i = useCurrentFrame();
  const s = SHOTS[Math.min(i, SHOTS.length - 1)];
  const f = Math.round(((s.t + s.end) / 2) * 30);
  return (
    <Freeze frame={f}>
      <Film />
    </Freeze>
  );
};
