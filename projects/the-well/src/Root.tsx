import React from "react";
import { Composition } from "remotion";
import { Board, CAST_COUNT, CastSheet, SHOT_COUNT } from "./well/Board";
import { HOOK_END, HookFilm } from "./well/Hook";
export const Root: React.FC = () => <><Composition id="Board" component={Board} durationInFrames={SHOT_COUNT} fps={30} width={1080} height={1920} /><Composition id="Cast" component={CastSheet} durationInFrames={CAST_COUNT} fps={30} width={1080} height={1440} /><Composition id="Hook" component={HookFilm} durationInFrames={Math.round(HOOK_END * 30)} fps={30} width={1080} height={1920} /><Composition id="HookSub" component={HookFilm} defaultProps={{ sub: 4 }} durationInFrames={Math.round(HOOK_END * 30) * 4} fps={120} width={1080} height={1920} /></>;
