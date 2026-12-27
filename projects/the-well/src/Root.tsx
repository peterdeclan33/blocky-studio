import React from "react";
import { Composition } from "remotion";
import { Board, SHOT_COUNT } from "./well/Board";
export const Root: React.FC = () => <Composition id="Board" component={Board} durationInFrames={SHOT_COUNT} fps={30} width={1080} height={1920} />;
