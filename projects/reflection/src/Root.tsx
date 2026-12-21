import React from "react";
import { Composition } from "remotion";
import { CastSheet, CAST_SHEET_FRAMES } from "./reflection/CastSheet";

// "The Reflection": look-dev first (cast + the mirror); the film comes once the voice-over is in.
export const Root: React.FC = () => (
  <>
    <Composition id="ReflCast" component={CastSheet} durationInFrames={CAST_SHEET_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
