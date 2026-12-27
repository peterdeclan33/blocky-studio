import React from "react";
import { Composition } from "remotion";
import { Board, CAST_COUNT, CastSheet, SHOT_COUNT } from "./doors/Board";
export const Root: React.FC = () => <><Composition id="Board" component={Board} durationInFrames={SHOT_COUNT} fps={30} width={1080} height={1920} /><Composition id="Cast" component={CastSheet} durationInFrames={CAST_COUNT} fps={30} width={1080} height={1440} /></>;
