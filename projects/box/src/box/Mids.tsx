// Storyboard: frame i of this composition is the middle frame of shot i of the film (BoxMids), or (BoxEnds) the
// frames at 15 % and 85 % of each shot (2i, 2i+1), to check travel and moving cameras.
import React from "react";
import { Freeze, useCurrentFrame } from "remotion";
import { DURATION, SHOTS } from "../plan.gen";
import { BoxFilm } from "./Film";

export const MIDS_FRAMES = DURATION;
export const BoxMids: React.FC<{ at?: number }> = () => {
  const i = useCurrentFrame();
  const s = SHOTS[Math.min(i, SHOTS.length - 1)];
  return <Freeze frame={Math.round(((s.t + s.end) / 2) * 30)}><BoxFilm captions={false} /></Freeze>;
};
export const BoxEnds: React.FC = () => {
  const i = useCurrentFrame();
  const s = SHOTS[Math.min(Math.floor(i / 2), SHOTS.length - 1)];
  const u = i % 2 ? 0.85 : 0.15;
  return <Freeze frame={Math.round((s.t + (s.end - s.t) * u) * 30)}><BoxFilm captions={false} /></Freeze>;
};
