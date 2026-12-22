import React from "react";
import { Composition } from "remotion";
import { SUB } from "./engine/core/frame";
import { CastSheet, CAST_SHEET_FRAMES } from "./reflection/CastSheet";
import { Film, FILM_FRAMES } from "./reflection/Film";
import { Board, BOARD_FRAMES } from "./reflection/Board";

export const Root: React.FC = () => (
  <>
    <Composition id="ReflCast" component={CastSheet} durationInFrames={CAST_SHEET_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Reflection" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="ReflectionSub" component={Film} durationInFrames={FILM_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
    <Composition id="ReflBoard" component={Board} durationInFrames={BOARD_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
