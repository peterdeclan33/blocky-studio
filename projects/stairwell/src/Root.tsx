import React from "react";
import { Composition } from "remotion";
import { Board, BOARD } from "./stairs/Board";
import { SHOTS } from "./stairs/shots";

export const Root: React.FC = () => (
  <Composition id="StairBoard" component={Board} durationInFrames={SHOTS.length} fps={30} width={BOARD.w} height={BOARD.h} />
);
