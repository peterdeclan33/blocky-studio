import React from "react";
import { Composition } from "remotion";
import { BLOCKY_FRAMES, BlockyTest } from "./blocky/BlockyTest";
import { SUB } from "./engine/core/frame";
import { Showcase, SHOWCASE_FRAMES } from "./library/Showcase";
import { LookDev, LOOK_FRAMES } from "./cat/LookDev";
import { Film, FILM_FRAMES } from "./cat/Film";
import { Mids, MIDS_FRAMES } from "./cat/Mids";
import { DINNER } from "./dinner/Film";
import { CUCUMBER } from "./cucumber/Film";

// BlockyTest: the 10 s example Short at 30 fps (sharp, for stills and look-dev).
// BlockyTestSub: the same at SUB x fps for motion blur; render.sh averages every SUB sub-frames with ffmpeg tmix.
// CatLook: look-dev stills of "Not Today, Mother" (one still per frame).
export const Root: React.FC = () => (
  <>
    <Composition id="BlockyTest" component={BlockyTest} durationInFrames={BLOCKY_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="Showcase" component={Showcase} durationInFrames={SHOWCASE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BlockyTestSub" component={BlockyTest} durationInFrames={BLOCKY_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
    <Composition id="Cat" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="CatSub" component={Film} durationInFrames={FILM_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
    <Composition id="CatMids" component={Mids} durationInFrames={MIDS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CatLook" component={LookDev} durationInFrames={LOOK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Dinner" component={DINNER.Film} durationInFrames={DINNER.FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="DinnerMids" component={DINNER.Mids} durationInFrames={DINNER.FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cucumber" component={CUCUMBER.Film} durationInFrames={CUCUMBER.FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="CucumberMids" component={CUCUMBER.Mids} durationInFrames={CUCUMBER.FRAMES} fps={30} width={1080} height={1920} />
  </>
);
