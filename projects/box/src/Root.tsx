import React from "react";
import { Composition } from "remotion";
import { SUB } from "./engine/core/frame";
import { BoxFilm, BOX_FRAMES } from "./box/Film";
import { BoxEnds, BoxMids, MIDS_FRAMES } from "./box/Mids";

// Box: "The Box" at 30 fps (sharp). BoxSub: SUB x fps for motion blur (render.sh averages every SUB sub-frames).
// BoxMids: one frame per shot (the storyboard). BoxEnds: 15 % and 85 % of every shot.
export const Root: React.FC = () => (
  <>
    <Composition id="Box" component={BoxFilm} durationInFrames={BOX_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="BoxSub" component={BoxFilm} durationInFrames={BOX_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
    <Composition id="BoxMids" component={BoxMids} durationInFrames={MIDS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BoxEnds" component={BoxEnds} durationInFrames={MIDS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
