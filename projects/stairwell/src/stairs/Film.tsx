// The film: 66 shots, hard cuts on the words (timing.ts, made from the voice by tools/plan.py), LIVE action in each.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Blocky } from "../blocky/Blocky";
import { makeChunks } from "../engine/core/captions";
import { useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { alivePose, autoBlink } from "../library/acting";
import { PopCaptions } from "../library/PopCaptions";
import { IconLayer } from "./icons";
import { ease, LIVE } from "./live";
import { moodOf } from "./moods";
import { SHOTS } from "./shots";
import type { Item } from "./staging";
import { FRAMES, TIMES, WORDS } from "./timing";

export { FRAMES };
const FPS = 30, CHUNKS = makeChunks(WORDS, FRAMES / FPS);
export const shotAt = (f: number) => { let i = TIMES.length - 1; while (i > 0 && f < TIMES[i].f) i--; return i; };
const seedOf = (k: string) => [...k].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 97, 7);

/** everything on screen at frame f: pure, so the checks can run it without rendering */
export const stageAt = (f: number) => {
  const i = shotAt(f), s = SHOTS[i], T = TIMES[i], tau = (f - T.f) / FPS, d = T.n / FPS, t = f / FPS;
  const L = LIVE[i + 1]({ n: i + 1, tau, d, u: tau / d, t, w: T.w, a: (k) => { const q = s.actors?.find((x) => x.key === k); if (!q) throw new Error(`shot ${i + 1}: no actor ${k}`); return q; } });
  const seg = L.seg ?? [0, d], v = (tau - seg[0]) / Math.max(0.1, seg[1] - seg[0]);
  const actors: Item[] = (L.actors ?? s.actors ?? []).map((a) => {
    const n = seedOf(a.key), nod = T.w.reduce((m, q) => m + (tau >= q && tau < q + 0.22 ? Math.sin((Math.PI * (tau - q)) / 0.22) : 0), 0);
    if (L.still) return a;
    // the loop: the first and the last frame show the same instant of the idle movement
    const it = i === SHOTS.length - 1 ? tau - d : t;
    const p = alivePose(a.pose, it, n);
    return { ...a, pose: { ...p, headPitch: p.headPitch + (a.key === "theo" ? 0.022 * nod : 0) }, closed: a.closed || (i > 0 && i < SHOTS.length - 1 && autoBlink(t, n)) };
  });
  const c0 = L.cam ?? s.lens(s.actors ?? []);
  const k = (L.push ?? 0.08) * (0.35 * v + 0.65 * ease(v));
  const pos = c0.pos.map((p, j) => p + (c0.look[j] - p) * k) as Cam["pos"], sh = L.shake ?? 0, D = Math.hypot(...c0.pos.map((p, j) => c0.look[j] - p));
  const cam: Cam = { ...c0, pos, look: [c0.look[0] + sh * 0.02 * D * Math.sin(t * 57), c0.look[1] + sh * 0.018 * D * Math.cos(t * 49), c0.look[2]], roll: (c0.roll ?? 0) + (L.noRoll || L.still ? 0 : (i % 2 ? 1 : -1) * 0.8 * v) + sh * 1.6 * Math.sin(t * 71) };
  return { i, s, L, tau, d, t, actors, cam, cut: seg[0], world: L.world ?? s.world, props: L.props !== undefined ? L.props : s.props };
};
const lightCam = new Map<string, Cam>();

export const Film: React.FC<{ w?: number; h?: number; captions?: boolean }> = ({ w = 1080, h = 1920, captions = true }) => {
  const ready = useFonts();
  const g = stageAt(useCurrentFrame());
  const { i, s, L, tau, d, t, actors, cam } = g;
  if (!ready) return null;
  // the light is set once per shot (per piece), from where that piece starts
  const id = `F${i}|${g.cut}`;
  if (!lightCam.has(id)) lightCam.set(id, stageAt(TIMES[i].f + Math.ceil(g.cut * FPS)).cam);
  const Over = L.over !== undefined ? L.over : s.over;
  return (
    <AbsoluteFill style={{ background: "#0a0c14" }}>
      <View sky={false} mood={moodOf(s.mood, id, lightCam.get(id)!)} cam={cam} t={t} blur={s.dof ?? 1.0} width={w} height={h}>
        <color attach="background" args={["#020807"]} />
        <React.Fragment key={i}>{g.world}</React.Fragment>
        {g.props}
        {actors.map((a) => <Blocky key={a.key} pose={a.pose} look={a.look} emotion={a.emo} scale={a.s} held={a.held} chest={a.chest} blink={a.closed} />)}
      </View>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${w / 1080})`, transformOrigin: "0 0" }}>
        {Over}
        <IconLayer icons={L.icons ?? s.icons} stg={{ actors }} cam={cam} tau={tau} d={d} t={t} />
        {captions ? <div style={{ position: "absolute", inset: 0, transform: `translateY(${((s.capY ?? 0.68) - 0.68) * 1920}px)` }}><PopCaptions chunks={CHUNKS} t={t} until={WORDS[WORDS.length - 1][2] + 0.2} /></div> : null}
      </div>
    </AbsoluteFill>
  );
};
