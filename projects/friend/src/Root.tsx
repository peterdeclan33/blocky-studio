import React from "react";
import { Composition } from "remotion";
import { HOOK_N, HookFilm, Sheet } from "./friend/Hook";
import { P3_N, Part3 } from "./friend/Part3";
import { P4_N, Part4 } from "./friend/Part4";
import { P2_N, Part2 } from "./friend/Part2";
const S = { width: 1080, height: 1920 };
export const Root: React.FC = () => <><Composition id="Hook" component={HookFilm} durationInFrames={HOOK_N} fps={30} {...S} /><Composition id="HookSub" component={HookFilm} defaultProps={{ sub: 4 }} durationInFrames={HOOK_N * 4} fps={120} {...S} /><Composition id="Sheet" component={Sheet} durationInFrames={60} fps={30} {...S} /><Composition id="Part2" component={Part2} durationInFrames={P2_N} fps={30} {...S} /><Composition id="Part2Sub" component={Part2} defaultProps={{ sub: 4 }} durationInFrames={P2_N * 4} fps={120} {...S} /><Composition id="Part3" component={Part3} durationInFrames={P3_N} fps={30} {...S} /><Composition id="Part3Sub" component={Part3} defaultProps={{ sub: 4 }} durationInFrames={P3_N * 4} fps={120} {...S} /><Composition id="Part4" component={Part4} durationInFrames={P4_N} fps={30} {...S} /><Composition id="Part4Sub" component={Part4} defaultProps={{ sub: 4 }} durationInFrames={P4_N * 4} fps={120} {...S} /></>;
