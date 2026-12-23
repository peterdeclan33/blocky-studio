import React from "react";
import { Composition } from "remotion";
import { Board, BOARD } from "./stairs/Board";
import { Film, FRAMES } from "./stairs/Film";
import { SHOTS } from "./stairs/shots";

const Draft: React.FC = () => <Film w={540} h={960} />;
const Full: React.FC = () => <Film />;
export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Full} durationInFrames={FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FilmDraft" component={Draft} durationInFrames={FRAMES} fps={30} width={540} height={960} />
    <Composition id="StairBoard" component={Board} durationInFrames={SHOTS.length} fps={30} width={BOARD.w} height={BOARD.h} />
  </>
);
