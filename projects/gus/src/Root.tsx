import React from "react";
import { Composition } from "remotion";
import { SUB } from "./engine/core/frame";
import { Film, FILM_FRAMES } from "./gus/Film";
import { Mids } from "./gus/Mids";
export const Root: React.FC = () => (
  <>
    <Composition id="Gus" component={Film} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ sub: false }} />
    <Composition id="GusSub" component={Film} durationInFrames={FILM_FRAMES * SUB} fps={30 * SUB} width={1080} height={1920} defaultProps={{ sub: true }} />
    <Composition id="GusMids" component={Mids} durationInFrames={FILM_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ captions: false }} />
  </>
);
