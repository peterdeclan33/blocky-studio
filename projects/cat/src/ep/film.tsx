// Shared film machinery for the cat episodes (same rules as cat/Film.tsx): actors, framing helpers, hearts, and a
// factory that turns an episode's shot SPECS + its word plan into the composition, stageAt / camFor (for the
// checker) and the storyboard (middle frame of every shot).
import React from "react";
import { AbsoluteFill, Freeze, useCurrentFrame } from "remotion";
import { SUB, subFrame, useFonts } from "../engine/core/frame";
import { View } from "../engine/core/View";
import type { Cam } from "../engine/core/View";
import { aim } from "../engine/core/rig";
import { makeChunks } from "../engine/core/captions";
import { PopCaptions } from "../library/PopCaptions";
import { Blocky } from "../blocky/Blocky";
import type { Look } from "../blocky/Blocky";
import type { Emotion, Pose, V3 } from "../blocky/motion";
import { L, SPEC, U, ss } from "../blocky/motion";
import { autoBlink, alivePose } from "../library/acting";
import { facePoint } from "../library/characters";
import { Fit } from "../library/fit";
import type { FitOpts } from "../library/fit";
import { ADULT, MOTHER, MOTHER_PJ } from "../cat/cast";
import { moodOf } from "../cat/moods";
import { Cat, catPoints } from "../cat/kitty";
import type { CatFace, CatPose } from "../cat/kitty";
import { Dog } from "../cat/dog";
import { Ball, BED, Bedroom, Bx, Duvet, FRIDGE_TOP, Home, HOME } from "../cat/sets";

export const FPS = 30;
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const yawTo = (from: [number, number], to: [number, number]) => Math.atan2(to[0] - from[0], to[1] - from[1]);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export { ss };

// ------------------------------------------------------------------ actors
export type Person = { key: string; look: Look; pose: Pose; emo: Emotion; s: number; seed: number; blink?: boolean };
export type CatA = { c: CatPose; face: CatFace };
export type DogA = { p: V3; yaw: number; dip?: number };
export const STAND_Y = (L - 0.004) * ADULT;
const LEG_T = (SPEC.shoe.d * U * ADULT) / 2;
export const SIT_Y = HOME.seat + LEG_T + 0.008;
export const LAP_Y = SIT_Y + LEG_T;
export const P0: Pose = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, legL: 0, legR: 0, armL: 0.06, armR: 0.06, outL: 0.05, outR: 0.05, headPitch: 0, headYaw: 0 };
export const mother = (t: number, p: Partial<Pose>, emo: Emotion = "happy", look: Look = MOTHER, blink?: boolean): Person => {
  const lean = p.pitch ?? 0;
  const pose: Pose = { ...P0, y: STAND_Y, legL: lean, legR: lean, ...p };
  return { key: "mother", look, pose: alivePose(pose, t, 2, 0.7), emo, s: ADULT, seed: 2, blink };
};
export const SEAT_X = 2.3, SEAT_Z = -3.02;
export const sitting = (t: number, p: Partial<Pose>, emo: Emotion = "happy", look: Look = MOTHER): Person =>
  mother(t, { x: SEAT_X, z: SEAT_Z, yaw: 0, y: SIT_Y, ...p, legL: Math.PI / 2, legR: Math.PI / 2 }, emo, look);
export const lookAt = (p: Partial<Pose> & { x: number; z: number; yaw: number }, eye: V3, to: V3): Partial<Pose> => {
  const hy = clamp(wrap(yawTo([p.x, p.z], [to[0], to[2]]) - p.yaw), -1.1, 1.1);
  const d = Math.hypot(to[0] - eye[0], to[2] - eye[2]);
  return { headYaw: hy, headPitch: clamp(-Math.atan2(to[1] - eye[1], d), -0.75, 0.75) };
};
export const EYE_STAND = STAND_Y + 1.0;
export const FR: V3 = [HOME.fridge.p[0], FRIDGE_TOP, HOME.fridge.p[2] + 0.06];
export const onFridge = (o: Partial<CatPose>): CatPose => ({ x: FR[0], z: FR[2], gy: FR[1], yaw: -1.09, loaf: 1, tailUp: 0, tailSwish: 0.3, ...o });
export const DOG_SEAT: V3 = [3.4, HOME.seat, -3.0];

// bedroom
export const BEDP = { x: BED.pillow[0], z: BED.pillow[2] + 1.0, yaw: 0, pitch: -1.2, y: BED.bed.top + 0.2, outL: 0, outR: 0, armL: 0, armR: 0 };
export const sleeper = (t: number, p: Partial<Pose> = {}, emo: Emotion = "happy") => mother(t, { ...BEDP, legL: 0, legR: 0, ...p }, emo, MOTHER_PJ, true);
export const FACE_B = facePoint({ ...P0, ...BEDP } as Pose, ADULT);
export const PILLOW_TOP = BED.bed.top + 0.24;
export const BEDSOFT = ["mother|bed", "mother|headboard", "mother|pillow"];

// ------------------------------------------------------------------ framing helpers
export const box = (lo: V3, hi: V3): V3[] => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i & 1 ? hi[0] : lo[0], i & 2 ? hi[1] : lo[1], i & 4 ? hi[2] : lo[2]] as V3);
export const around = (c: V3, r: number, ry = r): V3[] => box([c[0] - r, c[1] - ry, c[2] - r], [c[0] + r, c[1] + ry, c[2] + r]);
export const headOf = (a: Person): V3[] => around(facePoint(a.pose, a.s), 0.19 * a.s, 0.21 * a.s);
export const upperOf = (a: Person): V3[] => { const p = a.pose, f = facePoint(p, a.s); return [...around(f, 0.2 * a.s), ...around([p.x, p.y + 0.15, p.z], 0.3 * a.s)]; };
export const bodyOf = (a: Person): V3[] => { const p = a.pose; return [...headOf(a), ...box([p.x - 0.35, p.y - L * a.s, p.z - 0.3], [p.x + 0.35, p.y, p.z + 0.3])]; };
export const catHead = (c: CatPose, r = 0.19): V3[] => around(catPoints(c).head, r);
export const catAll = (c: CatPose): V3[] => { const k = catPoints(c); return [...around(k.head, 0.2), ...around(k.body, 0.26), ...around(k.toW([0, 0, 0]), 0.05)]; };
export const dogAll = (d: DogA): V3[] => around([d.p[0] + Math.sin(d.yaw) * 0.15, d.p[1] + 0.35, d.p[2] + Math.cos(d.yaw) * 0.15], 0.33);
export const dogHead = (d: DogA): V3[] => around([d.p[0] + Math.sin(d.yaw) * 0.33, d.p[1] + 0.5, d.p[2] + Math.cos(d.yaw) * 0.33], 0.17);

// ------------------------------------------------------------------ hearts and "!" pops (rise and fade)
const Heart: React.FC<{ p: V3; u: number; s?: number }> = ({ p, u, s = 1 }) => {
  if (u <= 0 || u >= 1) return null;
  const k = s * (u < 0.2 ? ss(0, 0.2, u) * 1.15 : 1.15 - 0.15 * ss(0.2, 0.4, u)) * (1 - ss(0.75, 1, u));
  return (
    <group position={[p[0], p[1] + 0.35 * u, p[2]]} scale={[k, k, k]}>
      <Ball r={0.055} p={[-0.045, 0.03, 0]} c="#ff3a6a" e={0.6} />
      <Ball r={0.055} p={[0.045, 0.03, 0]} c="#ff3a6a" e={0.6} />
      <Bx s={[0.085, 0.085, 0.09]} p={[0, -0.02, 0]} r={[0, 0, Math.PI / 4]} c="#ff3a6a" e={0.6} round={0.02} />
    </group>
  );
};
export type Fx = { p: V3; at: number; s?: number };

// ------------------------------------------------------------------ shots
export type Ctx = { t: number; tau: number; d: number; u: number };
export type Place = "home" | "bed";
export type Stage = {
  place: Place; people: Person[]; cat?: CatA; dog?: DogA; props?: React.ReactNode; hearts?: Fx[];
  subj: string[]; soft?: string[]; closeUp?: boolean;
  /** what the clock reads (the wall clock at home, the bedside clock at night) */
  clock?: string;
  /** hide Mother's phone on the coffee table */
  noPhone?: boolean;
};
export type Lens = { pos: V3; look: V3; fov: number; face?: number; push?: number } | { fit: [number, number, number]; pts: V3[]; o?: FitOpts };
export type Shot = { stage: (c: Ctx) => Stage; lens: (c: Ctx, s: Stage) => Lens; dof?: number };
export const who = (s: Stage, k: string) => s.people.find((a) => a.key === k)!;
type PlanShot = { id: string; t: number; end: number; mood: string };

export const makeFilm = (o: {
  SPECS: Record<string, Shot>; SHOTS: readonly PlanShot[]; WORDS: unknown; DURATION: number;
  /** set pieces always present at home in this episode (the clock, the sink ...) */
  homeExtras: (st: Stage, t: number) => React.ReactNode;
}) => {
  const { SPECS, SHOTS, DURATION } = o;
  const WORDS = o.WORDS as [string, number, number][];
  const shotIndexAt = (n: number) => {
    let i = 0;
    for (let k = 0; k < SHOTS.length; k++) if (n >= Math.round(SHOTS[k].t * FPS)) i = k;
    return i;
  };
  const CHUNKS = makeChunks(WORDS, DURATION / FPS);
  const CAP_UNTIL = WORDS[WORDS.length - 1][2] + 0.6;
  const fitMemo = new Map<string, ReturnType<typeof Fit>>();
  const ctxOf = (i: number, t: number): Ctx => {
    const shot = SHOTS[i];
    const d = shot.end - shot.t;
    return { t, tau: t - shot.t, d, u: Math.min(1, Math.max(0, (t - shot.t) / d)) };
  };
  const stageAt = (i: number, t: number): Stage => {
    const s = SPECS[SHOTS[i].id].stage(ctxOf(i, t));
    return { ...s, closeUp: s.closeUp ?? false };
  };
  const camFor = (i: number, t: number): Cam => {
    const shot = SHOTS[i];
    const spec = SPECS[shot.id];
    const c = ctxOf(i, t);
    const Ls = spec.lens(c, spec.stage(c));
    if ("fit" in Ls) {
      let f = fitMemo.get(shot.id);
      if (!f) {
        f = Fit(Ls.fit[0], Ls.fit[1], Ls.fit[2], (tt) => { const cc = ctxOf(i, tt); const l = spec.lens(cc, spec.stage(cc)); return "fit" in l ? l.pts : []; }, Ls.o);
        fitMemo.set(shot.id, f);
      }
      const cf = f(t, c.tau, shot.t, shot.end);
      return cf.pos[1] < 0.12 ? { ...cf, pos: [cf.pos[0], 0.12, cf.pos[2]] } : cf;
    }
    const k = 1 - (Ls.push ?? 0.06) * c.tau;
    const p = Ls.pos, s = Ls.look;
    return aim([s[0] + (p[0] - s[0]) * k, s[1] + (p[1] - s[1]) * k, s[2] + (p[2] - s[2]) * k], s, Ls.fov, Ls.face ?? 0.46);
  };
  const Film: React.FC<{ sub?: boolean; captions?: boolean }> = ({ sub = false, captions = true }) => {
    const ready = useFonts();
    const g = useCurrentFrame();
    const n0 = sub ? Math.floor(g / SUB) : g;
    const i = shotIndexAt(n0);
    const shot = SHOTS[i];
    const spec = SPECS[shot.id];
    const { fp } = sub ? subFrame(g, SUB, 0.35) : { fp: g };
    const t = fp / FPS;
    const tau = t - shot.t;
    const stg = stageAt(i, t);
    const c0 = camFor(i, t);
    const roll = (i % 2 ? 1 : -1) * (0.6 + 0.9 * Math.min(1, tau / Math.max(0.5, shot.end - shot.t)));
    const cam: Cam = { ...c0, roll };
    const mood = moodOf(shot.mood, shot.id, camFor(i, shot.t));
    const tc = n0 / FPS;
    const bedChest = stg.place === "bed" ? facePoint(stg.people[0]?.pose ?? ({ ...P0, ...BEDP } as Pose), ADULT)[2] + 0.2 : 0;
    const cy = stg.cat?.c.gy ?? 0;
    const world = (
      <>
        {stg.props}
        {(stg.hearts ?? []).map((h, k) => <Heart key={k} p={h.p} u={(tau - h.at) / 0.9} s={h.s} />)}
        {stg.people.map((a) => <Blocky key={a.key} pose={a.pose} look={a.look} emotion={a.emo} blink={a.blink ?? autoBlink(t, a.seed)} scale={a.s} />)}
        {stg.cat ? <Cat c={stg.cat.c} face={stg.cat.face} t={t} shadow={!(stg.cat.c.air ?? 0) || cy < 0.5} /> : null}
        {stg.dog ? <Dog p={stg.dog.p} yaw={stg.dog.yaw} dip={stg.dog.dip} t={t} /> : null}
        {stg.place === "bed" && stg.people.length ? <Duvet chestZ={bedChest} /> : null}
      </>
    );
    return (
      <AbsoluteFill style={{ background: "#0a0c14" }}>
        <View mood={mood} cam={cam} t={t} blur={spec.dof ?? 1.2} sky={false}>
          {stg.place === "home"
            ? <Home t={t} phone={!stg.noPhone}>{o.homeExtras(stg, t)}{world}</Home>
            : <Bedroom t={t} clock={stg.clock ?? "3:00"}>{world}</Bedroom>}
        </View>
        {captions && ready ? <PopCaptions chunks={CHUNKS} t={tc} until={CAP_UNTIL} /> : null}
      </AbsoluteFill>
    );
  };
  const Mids: React.FC = () => {
    const i = useCurrentFrame();
    const s = SHOTS[Math.min(i, SHOTS.length - 1)];
    const f = Math.round(((s.t + s.end) / 2) * 30);
    return (
      <Freeze frame={f}>
        <Film captions={false} />
      </Freeze>
    );
  };
  return { Film, Mids, stageAt, camFor, FRAMES: DURATION, ids: Object.keys(SPECS) };
};
