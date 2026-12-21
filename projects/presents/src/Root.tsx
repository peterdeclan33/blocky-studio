import React from "react";
import { Composition } from "remotion";
import { BLOCKY_FRAMES, BlockyTest } from "./blocky/BlockyTest";
import { SUB } from "./engine/core/frame";
import { Showcase, SHOWCASE_FRAMES } from "./library/Showcase";
import { CastSheet, CAST_SHEET_FRAMES } from "./presents/CastSheet";
import { LOOK_FRAMES as PLOOK_FRAMES, PresentsLook } from "./presents/Look";
import { Film, FILM_FRAMES } from "./presents/Film";
import { Mids, MIDS_FRAMES } from "./presents/Mids";

// BlockyTest: the 10 s example Short at 30 fps (sharp, for stills and look-dev).
// BlockyTestSub: the same at SUB x fps for motion blur; render.sh averages every SUB sub-frames with ffmpeg tmix.
export const Root: React.FC = () => (
  <>
    <Composition id="BlockyTest" component={BlockyTest} durationInFrames={BLOCKY_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="PresentsLook" component={PresentsLook} durationInFrames={PLOOK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PresentsCast" component={CastSheet} durationInFrames={CAST_SHEET_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Showcase" component={Showcase} durationInFrames={SHOWCASE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BlockyTestSub" component={BlockyTest} durationInFrames={BLOCKY_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
    <Composition id="Presents" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="PresentsSub" component={Film} durationInFrames={FILM_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
    <Composition id="PresentsMids" component={Mids} durationInFrames={MIDS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
