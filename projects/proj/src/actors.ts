// The actors of this composition as the stillness check sees them (tools/check_still.ts). List every character with
// the exact pose / face / blink functions the renderer uses, and when it is on screen. Pure: no React.
import type { ActorTrack } from "./library/acting";
import { blinkA, blinkB, emotionA, emotionB, poseA, poseB } from "./blocky/motion";

export const DURATION = 10; // s
export const ACTORS: ActorTrack[] = [
  { name: "A", at: (t) => ({ pose: poseA(t), emotion: emotionA(t), blink: blinkA(t) }) },
  { name: "B", at: (t) => ({ pose: poseB(t), emotion: emotionB(t), blink: blinkB(t) }) },
];
