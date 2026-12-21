// Storyboard: frame i of this composition is the middle frame of shot i of the Film.
import React from "react";
import { Freeze, useCurrentFrame } from "remotion";
import { DURATION, SHOTS } from "../plan.gen";
import { Film } from "./Film";

// as long as the film: <Freeze> clamps its frame to the composition length (only frames 0..SHOTS.length-1 are rendered)
export const MIDS_FRAMES = DURATION;
export const Mids: React.FC = () => {
  const i = useCurrentFrame();
  const s = SHOTS[Math.min(i, SHOTS.length - 1)];
  const f = Math.round(((s.t + s.end) / 2) * 30);
  return (
    <Freeze frame={f}>
      <Film captions={false} />
    </Freeze>
  );
};
