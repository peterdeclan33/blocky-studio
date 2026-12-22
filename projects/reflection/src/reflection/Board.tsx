// The storyboard: frame i = the middle of shot i of the film, for the contact sheet.
import React from "react";
import { useCurrentFrame } from "remotion";
import { SHOTS } from "../plan.gen";
import { Film } from "./Film";

export const BOARD_FRAMES = SHOTS.length;
export const Board: React.FC = () => {
  const i = useCurrentFrame();
  const s = SHOTS[Math.min(i, SHOTS.length - 1)];
  return <Film at={Math.round(((s.t + s.end) / 2) * 30)} />;
};
