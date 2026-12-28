// Storyboard: frame i of this composition is the middle frame of shot list[i] (or of shot i when no list is given).
import React from "react";
import { Freeze, useCurrentFrame } from "remotion";
import { DURATION, SHOTS } from "../plan.gen";
import { Film } from "./Film";
export const Mids: React.FC<{ captions?: boolean; list?: number[]; frames?: boolean }> = ({ captions = false, list = [], frames = false }) => {
  const f = useCurrentFrame();
  if (frames) return <Freeze frame={list[Math.min(f, list.length - 1)]}><Film captions={captions} /></Freeze>;
  const s = SHOTS[Math.min(list.length ? list[Math.min(f, list.length - 1)] : f, SHOTS.length - 1)];
  return <Freeze frame={Math.min(DURATION - 1, Math.round((s.t * 0.45 + s.end * 0.55) * 30))}><Film captions={captions} /></Freeze>;
};
