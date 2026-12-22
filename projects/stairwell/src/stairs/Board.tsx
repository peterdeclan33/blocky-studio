// The storyboard: frame i = shot i.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import { Blocky } from "../blocky/Blocky";
import { PopCaptions } from "../library/PopCaptions";
import { IconLayer } from "./icons";
import { moodOf } from "./moods";
import { SHOTS } from "./shots";

/** panels are drawn at half size: a quarter of the pixels, which is what a software renderer pays for */
export const BOARD = { w: 540, h: 960 };
const camOf = SHOTS.map((s) => s.lens(s.actors ?? []));
export const Board: React.FC = () => {
  const ready = useFonts();
  const i = Math.min(SHOTS.length - 1, useCurrentFrame());
  const s = SHOTS[i], cam = camOf[i];
  if (!ready) return null; // the posters and signs draw with Poppins
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View sky={false} mood={moodOf(s.mood, `B${i}`, cam)} cam={cam} t={1.3} blur={s.dof ?? 1.0} width={BOARD.w} height={BOARD.h}>
        <color attach="background" args={["#020807"]} />
        {s.world}
        {s.props}
        {(s.actors ?? []).map((a) => <Blocky key={a.key} pose={a.pose} look={a.look} emotion={a.emo} scale={a.s} held={a.held} chest={a.chest} blink={a.closed} />)}
      </View>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${BOARD.w / 1080})`, transformOrigin: "0 0" }}>
        {s.over}
        <IconLayer icons={s.icons} stg={{ actors: s.actors ?? [] }} cam={cam} tau={0.6} d={1} t={1.3} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${((s.capY ?? 0.68) - 0.68) * 1920}px)` }}><PopCaptions chunks={[{ words: [/^[A-Z]/.test(s.cap) ? s.cap : s.cap.toLowerCase()], a: 0, b: 9 }]} t={1} until={9} /></div>
      </div>
    </AbsoluteFill>
  );
};
