import React from "react";
import { Composition } from "remotion";
import { BLOCKY_FRAMES, BlockyTest } from "./blocky/BlockyTest";
import { SUB } from "./engine/core/frame";
import { Showcase, SHOWCASE_FRAMES } from "./library/Showcase";
import { HoopsCast, CAST_FRAMES } from "./hoops/Lineup";
import { BOARD_FRAMES, Film, FILM_FRAMES } from "./juice/Film";

// BlockyTest: the 10 s example Short at 30 fps (sharp, for stills and look-dev).
// BlockyTestSub: the same at SUB x fps for motion blur; render.sh averages every SUB sub-frames with ffmpeg tmix.
// HoopsCast: character sheets of the LeBron town short (one still per frame).
export const Root: React.FC = () => (
  <>
    <Composition id="BlockyTest" component={BlockyTest} durationInFrames={BLOCKY_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="Showcase" component={Showcase} durationInFrames={SHOWCASE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BlockyTestSub" component={BlockyTest} durationInFrames={BLOCKY_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
    <Composition id="Film" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="FilmSub" component={() => <Film sub />} durationInFrames={FILM_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} />
    <Composition id="Board" component={() => <Film board />} durationInFrames={BOARD_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HoopsCast" component={HoopsCast} durationInFrames={CAST_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
