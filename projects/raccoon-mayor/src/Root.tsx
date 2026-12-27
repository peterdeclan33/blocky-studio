import React from "react";
import { Composition } from "remotion";
import { Board, CAST_COUNT, CastSheet, SHOT_COUNT } from "./coat/Board";
import { CUT_COUNT, Cuts, Film, FRAMES } from "./coat/Film";
export const Root: React.FC = () => <><Composition id="Film" component={Film} durationInFrames={FRAMES} fps={30} width={1080} height={1920} /><Composition id="Cuts" component={Cuts} durationInFrames={CUT_COUNT * 2} fps={30} width={1080} height={1920} /><Composition id="Board" component={Board} durationInFrames={SHOT_COUNT} fps={30} width={1080} height={1920} /><Composition id="Cast" component={CastSheet} durationInFrames={CAST_COUNT} fps={30} width={1080} height={1440} /></>;
