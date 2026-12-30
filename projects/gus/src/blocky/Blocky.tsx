// Blocky: the parametric blocky character of this series (our own design; proportions in references/style.md).
// Rigid parts pivot at the shoulders, hips and neck (no elbows, no knees). The face is a flat decal drawn on a
// CanvasTexture, on a plane 4 mm proud of the head's flat front (never z-fights). Proportions live in SPEC (motion.ts);
// the group tree here mirrors coneMatrix() in motion.ts, so held props land exactly where the maths says.
import React from "react";
import * as THREE from "three";
import { CONE, GRIP, HAND, SCOOP_R, SCOOP_SEAT, SCOOP_STACK, SHOULDER_Y, shoulderXOf, SPEC, U } from "./motion";
import type { Emotion, Pose, V3 } from "./motion";
import { canvasTexture, geoOf, plastic, rbox } from "./mat";
import { mix } from "../engine/util";

export type HairStyle = "shaggy" | "puffs" | "antennae" | "antenna1" | "none";
export type Look = {
  skin: string;
  shirt: string;
  pants: string;
  shoes: string;
  sole: string;
  hair: string;
  hairStyle: HairStyle;
  accent: string; // print / hair ties / antenna tips
  print: "bolt" | "heart" | "ring" | "star" | "bow" | "who" | "none";
  /** missing front teeth (the open smile shows a gap) */
  gap?: boolean;
  cheeks: "freckles" | "blush" | "none";
  /** monsters: where the eyes sit on the face [x, y, size] in U (default: a pair); a snaggle tooth or two */
  eyes?: [number, number, number][];
  fangs?: 1 | 2;
  /** eye size (1 = the family default) */
  eyeScale?: number;
  /** clothing details: a belt and sleeve cuffs (colours) */
  belt?: string;
  cuffs?: string;
  /** accessories (colours): a hat with a band, a shoulder bag, an apron, tiny round glasses, a rocket backpack;
   * plus (library v2): headphones [band, cups], scarf, cape, cap [crown, brim], crown, goggles [strap, lens], bowtie,
   * flower [petals, centre], helmet (hard hat), hood. Head-top items (cap, helmet, hood) want hairStyle "none" or
   * antennae (antennae come out on top of them). */
  acc?: {
    hat?: [string, string]; bag?: string; apron?: string; glasses?: string; backpack?: [string, string];
    headphones?: [string, string]; capBack?: boolean; scarf?: string; cape?: string; cap?: [string, string]; crown?: string;
    goggles?: [string, string]; bowtie?: string; flower?: [string, string]; helmet?: string; hood?: string;
    /** (seat 13) a knit beanie [knit, cuff] with a pompom in the cuff colour; a bushy mustache */
    beanie?: [string, string]; mustache?: string;
    /** (tree town) leaves sprouting from the head: [colour, count 1..7] */
    leaves?: [string, number];
    /** (gus) curved horns [colour]; a party hat with a 10 [cone, pompom]; a school satchel on the back; a belly patch; a row of back spikes; a chest panel (robot) */
    horns?: string; party?: [string, string]; satchel?: string; belly?: string; spikes?: string; panel?: string; hornS?: number;
    /** (monsters) one long bent horn and one stump [colour]; a second mouth on the belly; two tiny useless arms [colour]; a tail [colour, tip]; a second head on its own neck; small wings; a goldfish bowl in the chest; toast popping out of the head */
    oddHorns?: string; bellyMouth?: boolean; tinyArms?: string; tail?: [string, string]; tailFlip?: boolean; head2?: Look; wings?: string; fishbowl?: string; toast?: boolean;
  };
};
/** something held in one hand (kept upright in the world, like the cone) or hugged against the chest */
export type Held = { side: "L" | "R"; node: React.ReactNode; tilt?: [number, number] };
export type ConeProps = { side: "L" | "R"; scoops: number; colors: string[]; pop?: [number, number] };

const EDGE = 0.05 * U; // edge rounding of body parts
import { faceGeo, hairGeo, hairMat, headGeo, hitFace } from "./hits";
const DECAL_OFF = 0.0045; // m, decal planes stand this far off their surface

// ------------------------------------------------------------------ face decal
const FW = SPEC.head.w - 2 * SPEC.head.r; // flat front of the head (U)
const FH = SPEC.head.h - 2 * SPEC.head.r;
const faceTex = (e: Emotion, b: boolean, c: Look["cheeks"], es = 1, gap = false, eyes?: Look["eyes"], fangs = 0) => hitFace(e, b, c, es, gap, eyes as [number, number, number][] | undefined, fangs);
export const oldFaceTex = (emotion0: Emotion, blink: boolean, cheeks: Look["cheeks"], es = 1, gap = false, eyes?: Look["eyes"], fangs = 0) =>
  canvasTexture(`face|${emotion0}|${blink ? 1 : 0}|${cheeks}|${es}|${gap ? 1 : 0}|${JSON.stringify(eyes ?? 0)}|${fangs}`, 512, Math.round((512 * FH) / FW), (g, W, H) => {
    const crying = emotion0 === "cry";
    const emotion: Emotion = crying ? "sad" : emotion0;
    // face coordinates in U, origin = head centre, y up
    const X = (x: number) => (x / FW + 0.5) * W;
    const Y = (y: number) => (0.5 - y / FH) * H;
    const S = W / FW; // px per U
    const ink = "#17161c";
    g.clearRect(0, 0, W, H);
    g.lineCap = "round";
    g.lineJoin = "round";
    // cheeks
    if (cheeks === "none") {
      // no cheek marks
    } else if (cheeks === "blush") {
      g.fillStyle = "rgba(255,110,140,0.55)";
      for (const s of [-1, 1]) {
        g.beginPath();
        g.ellipse(X(s * 0.27), Y(-0.12), 0.075 * S, 0.04 * S, 0, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      g.fillStyle = "rgba(150,80,40,0.75)";
      for (const s of [-1, 1])
        for (const [dx, dy] of [[0, 0], [0.05, 0.03], [0.07, -0.025]]) {
          g.beginPath();
          g.arc(X(s * (0.24 + dx)), Y(-0.1 + dy), 0.014 * S, 0, Math.PI * 2);
          g.fill();
        }
    }
    // eyes (~1/5 of the head width)
    const ex = 0.21, ey = 0.05;
    g.fillStyle = ink;
    g.strokeStyle = ink;
    const es0 = es, pair: [number, number, number][] = eyes ?? [[-ex, ey, 1], [ex, ey, 1]];
    for (const [px, py, pk] of pair) {
      const s = Math.sign(px), es = es0 * pk;
      const cx = X(px), cy = Y(py);
      if (emotion === "love" && !blink) {
        // heart eyes
        g.fillStyle = "#e8234a";
        g.beginPath();
        const r = 0.13 * es * S;
        g.moveTo(cx, cy + r * 0.95);
        g.bezierCurveTo(cx - r * 1.5, cy - r * 0.1, cx - r * 0.75, cy - r * 1.25, cx, cy - r * 0.45);
        g.bezierCurveTo(cx + r * 0.75, cy - r * 1.25, cx + r * 1.5, cy - r * 0.1, cx, cy + r * 0.95);
        g.fill();
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(cx - 0.04 * S, cy - 0.04 * S, 0.025 * S, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = ink;
        continue;
      }
      if ((emotion === "sly" || emotion === "flat") && !blink) {
        // half-lidded: the lower half of the oval, a flat lid line on top
        g.save();
        g.beginPath();
        g.rect(cx - 0.2 * S, cy - 0.01 * S, 0.4 * S, 0.3 * S);
        g.clip();
        g.beginPath();
        g.ellipse(cx + s * 0.02 * S, cy, 0.105 * es * S, 0.13 * es * S, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(cx + 0.04 * S, cy + 0.04 * S, 0.022 * es * S, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = ink;
        g.restore();
        g.lineWidth = 0.04 * S;
        g.beginPath();
        g.moveTo(cx - 0.12 * S, cy - 0.01 * S);
        g.lineTo(cx + 0.12 * S, cy - 0.01 * S);
        g.stroke();
        continue;
      }
      if (blink) {
        g.lineWidth = 0.045 * S;
        g.beginPath();
        g.moveTo(cx - 0.085 * S, cy);
        g.lineTo(cx + 0.085 * S, cy);
        g.stroke();
      } else if (emotion === "joy") {
        g.lineWidth = 0.055 * S;
        g.beginPath();
        g.arc(cx, cy + 0.05 * S, 0.09 * S, Math.PI * 1.1, Math.PI * 1.9);
        g.stroke();
      } else {
        const big = (emotion === "shock" || emotion === "scared" ? 1.14 : emotion === "sad" ? 0.94 : 1) * es;
        g.beginPath();
        g.ellipse(cx, cy, 0.105 * big * S, 0.15 * big * S, 0, 0, Math.PI * 2);
        g.fill();
        // catch-lights on every open eye: one big, one small (eyes read alive)
        g.fillStyle = "#ffffff";
        g.beginPath();
        g.arc(cx + 0.035 * big * S, cy - 0.06 * big * S, 0.034 * big * S, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(cx - 0.035 * big * S, cy + 0.06 * big * S, 0.015 * big * S, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = ink;
      }
    }
    // one angled brow stroke each
    g.lineWidth = 0.05 * S;
    for (const s of [-1, 1]) {
      const by = (es - 1) * 0.14 + (emotion === "shock" ? 0.31 : emotion === "joy" || emotion === "love" ? 0.29 : emotion === "curious" ? (s < 0 ? 0.33 : 0.25) : emotion === "sly" ? 0.22 : emotion === "flat" ? 0.21 : emotion === "angry" ? 0.2 : emotion === "scared" ? 0.29 : 0.26);
      // angle: + = inner end up (sad/worried), - = inner end down
      const tilt = emotion === "sad" ? 0.42 : emotion === "shock" ? 0.12 : emotion === "joy" || emotion === "love" ? -0.05 : emotion === "sly" ? -0.4 : emotion === "flat" ? 0 : emotion === "angry" ? -0.6 : emotion === "scared" ? 0.45 : emotion === "curious" ? (s < 0 ? 0.2 : -0.15) : -0.08;
      const cx = s * 0.22, len = 0.085;
      g.beginPath();
      const dy = tilt * 0.12; // inner end up by dy, outer end down by dy
      g.moveTo(X(cx - s * len), Y(by + dy));
      g.lineTo(X(cx + s * len), Y(by - dy));
      g.stroke();
    }
    // mouth
    const my = -0.2;
    if (fangs && emotion !== "shock" && emotion !== "joy" && emotion !== "love" && emotion !== "curious") {
      g.fillStyle = "#fffdf0"; g.strokeStyle = ink; g.lineWidth = 0.018 * S;
      for (const x of fangs === 1 ? [0.085] : [-0.085, 0.085]) { g.beginPath(); g.moveTo(X(x - 0.045), Y(my - 0.02)); g.lineTo(X(x + 0.045), Y(my - 0.02)); g.lineTo(X(x + 0.012), Y(my + 0.11)); g.closePath(); g.fill(); g.stroke(); }
    }
    if (emotion === "happy") {
      g.lineWidth = 0.045 * S;
      g.beginPath();
      g.arc(X(0), Y(my + 0.1), 0.15 * S, Math.PI * 0.22, Math.PI * 0.78);
      g.stroke();
    } else if (emotion === "sad") {
      g.lineWidth = 0.045 * S;
      g.beginPath();
      g.arc(X(0), Y(my - 0.12), 0.12 * S, Math.PI * 1.25, Math.PI * 1.75);
      g.stroke();
      if (crying) {
        g.fillStyle = "#6cc8ff";
        for (const s of [-1, 1]) {
          g.beginPath();
          g.roundRect(X(s * 0.25) - 0.035 * S, Y(-0.05), 0.07 * S, 0.2 * S, 0.035 * S);
          g.fill();
          g.beginPath();
          g.ellipse(X(s * 0.25), Y(-0.28), 0.055 * S, 0.065 * S, 0, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = "#ffffff";
        for (const s of [-1, 1]) { g.beginPath(); g.arc(X(s * 0.25) - 0.015 * S, Y(-0.27), 0.014 * S, 0, 7); g.fill(); }
      }
      // a tear
      g.fillStyle = "#6cc8ff";
      g.beginPath();
      g.ellipse(X(0.27), Y(-0.1), 0.028 * S, 0.045 * S, 0, 0, Math.PI * 2);
      g.fill();
    } else if (emotion === "sly") {
      // a one-sided smirk
      g.lineWidth = 0.045 * S;
      g.beginPath();
      g.moveTo(X(-0.14), Y(my + 0.01));
      g.quadraticCurveTo(X(0.06), Y(my - 0.07), X(0.19), Y(my + 0.07));
      g.stroke();
    } else if (emotion === "flat") {
      g.lineWidth = 0.045 * S;
      g.beginPath();
      g.moveTo(X(-0.11), Y(my));
      g.lineTo(X(0.11), Y(my));
      g.stroke();
    } else if (emotion === "angry") {
      g.lineWidth = 0.045 * S;
      g.beginPath();
      g.arc(X(0), Y(my - 0.13), 0.14 * S, Math.PI * 1.22, Math.PI * 1.78);
      g.stroke();
    } else if (emotion === "scared") {
      g.lineWidth = 0.04 * S;
      g.beginPath();
      g.moveTo(X(-0.15), Y(my));
      for (let i = 1; i <= 6; i++) g.lineTo(X(-0.15 + i * 0.05), Y(my + (i % 2 ? 0.035 : -0.01)));
      g.stroke();
    } else if (emotion === "curious") {
      g.fillStyle = "#c81a36";
      g.strokeStyle = ink;
      g.lineWidth = 0.03 * S;
      g.beginPath();
      g.ellipse(X(0.03), Y(my - 0.02), 0.06 * S, 0.07 * S, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    } else if (emotion === "shock") {
      g.fillStyle = "#d61f3c";
      g.strokeStyle = ink;
      g.lineWidth = 0.03 * S;
      g.beginPath();
      g.ellipse(X(0), Y(my - 0.03), 0.1 * S, 0.13 * S, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    } else {
      // joy: a big open D mouth with a tongue
      g.save();
      g.beginPath();
      g.moveTo(X(-0.19), Y(my + 0.03));
      g.lineTo(X(0.19), Y(my + 0.03));
      g.ellipse(X(0), Y(my + 0.03), 0.19 * S, 0.17 * S, 0, 0, Math.PI);
      g.closePath();
      g.fillStyle = "#c81a36";
      g.fill();
      g.clip();
      g.fillStyle = "#ff8aa0";
      g.beginPath();
      g.ellipse(X(0), Y(my - 0.13), 0.11 * S, 0.07 * S, 0, 0, Math.PI * 2);
      g.fill();
      if (gap) {
        g.fillStyle = "#ffffff";
        g.fillRect(X(-0.18), Y(my + 0.03), 0.12 * S, 0.06 * S);
        g.fillRect(X(0.06), Y(my + 0.03), 0.12 * S, 0.06 * S);
      }
      g.restore();
      g.strokeStyle = ink;
      g.lineWidth = 0.03 * S;
      g.beginPath();
      g.moveTo(X(-0.19), Y(my + 0.03));
      g.lineTo(X(0.19), Y(my + 0.03));
      g.ellipse(X(0), Y(my + 0.03), 0.19 * S, 0.17 * S, 0, 0, Math.PI);
      g.closePath();
      g.stroke();
    }
  });

const printTex = (kind: Look["print"], color: string) =>
  canvasTexture(`print|${kind}|${color}`, 512, 512, (g, W) => {
    g.clearRect(0, 0, W, W);
    g.fillStyle = color;
    g.beginPath();
    if (kind === "none") return;
    if (kind === "who") {
      g.font = `800 ${W * 0.95}px Poppins, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("?", W / 2, W * 0.55);
      return;
    }
    if (kind === "bolt") {
      const p = [[0.58, 0.04], [0.22, 0.56], [0.47, 0.56], [0.36, 0.96], [0.8, 0.4], [0.54, 0.4], [0.7, 0.04]];
      p.forEach(([x, y], i) => (i ? g.lineTo(x * W, y * W) : g.moveTo(x * W, y * W)));
    } else if (kind === "star") {
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.2 : 0.46;
        const x = 0.5 + r * Math.cos(a), y = 0.53 + r * Math.sin(a);
        i ? g.lineTo(x * W, y * W) : g.moveTo(x * W, y * W);
      }
    } else if (kind === "ring") {
      // a little ringed planet: a ball and a tilted ring band
      g.arc(0.5 * W, 0.5 * W, 0.24 * W, 0, Math.PI * 2);
      g.fill();
      g.beginPath();
      g.lineWidth = 0.07 * W;
      g.strokeStyle = color;
      g.ellipse(0.5 * W, 0.5 * W, 0.46 * W, 0.13 * W, -0.35, 0, Math.PI * 2);
      g.stroke();
      return;
    } else if (kind === "bow") {
      // a bow tie, high on the chest
      g.moveTo(0.5 * W, 0.2 * W);
      g.lineTo(0.12 * W, 0.04 * W);
      g.lineTo(0.12 * W, 0.4 * W);
      g.closePath();
      g.moveTo(0.5 * W, 0.2 * W);
      g.lineTo(0.88 * W, 0.04 * W);
      g.lineTo(0.88 * W, 0.4 * W);
      g.closePath();
      g.fill();
      g.beginPath();
      g.arc(0.5 * W, 0.21 * W, 0.08 * W, 0, Math.PI * 2);
    } else {
      g.moveTo(0.5 * W, 0.88 * W);
      g.bezierCurveTo(0.08 * W, 0.6 * W, 0.12 * W, 0.12 * W, 0.5 * W, 0.32 * W);
      g.bezierCurveTo(0.88 * W, 0.12 * W, 0.92 * W, 0.6 * W, 0.5 * W, 0.88 * W);
    }
    g.closePath();
    g.fill();
  });

const tenTex = () => canvasTexture("partyTen", 256, 196, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = "#ffffff"; g.font = `800 ${H * 0.95}px Poppins, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("10", W / 2, H * 0.55); });
// ------------------------------------------------------------------ hair kit
/** alien antennae on top of the head: thin stalks with glowing ball tips. ant: 0 relaxed, 1 straight up, -1 drooped */
const Antennae: React.FC<{ look: Look; ant: number; wob?: number; lift?: number }> = ({ look, ant, wob = 0, lift = 0 }) => {
  const H = SPEC.head;
  const stalk = plastic(look.hair, { rough: 0.45 });
  const tip = plastic(look.accent, { rough: 0.3, emissive: look.accent, ei: 0.35 });
  const len = 0.6 * U;
  const xs = look.hairStyle === "antennae" ? [-0.26, 0.26] : [0.08];
  const splay = ant >= 0 ? lerpN(0.38, 0.06, ant) : lerpN(0.38, 1.25, -ant);
  return (
    <>
      {xs.map((x) => {
        const s = x < 0 ? -1 : 1;
        return (
          <group key={x} position={[x * U * (lift ? 0.7 : 1), (H.h / 2 - 0.05) * U + lift, -0.05 * U]} rotation={[-0.12 + wob * (x < 0 ? 1 : 0.8), 0, -s * (xs.length === 1 ? 0.15 + splay * 0.4 : splay) + wob * 0.5 * s]}>
            <mesh geometry={geoOf("antStalk", () => new THREE.CylinderGeometry(0.011, 0.014, len, 8))} material={stalk} position={[0, len / 2, 0]} castShadow />
            <mesh geometry={geoOf("antTip", () => new THREE.IcosahedronGeometry(0.036, 2))} material={tip} position={[0, len + 0.02, 0]} castShadow />
          </group>
        );
      })}
    </>
  );
};
const HAT_CROWN = 0.5 * U; // the dad's hat crown height (antennae come out on top)
/** how far a head-top accessory raises the antennae */
const topLift = (look: Look) => (look.acc?.hat ? HAT_CROWN : look.acc?.helmet ? 0.5 * U : look.acc?.cap ? 0.34 * U : look.acc?.hood ? 0.16 * U : look.acc?.beanie ? 0.5 * U : 0);
const lerpN = (a: number, b: number, u: number) => a + (b - a) * Math.min(1, Math.max(0, u));

const Hair: React.FC<{ look: Look; ant?: number; wob?: number }> = ({ look, ant = 0, wob = 0 }) => {
  if (look.hairStyle === "none") return null;
  if (look.hairStyle === "antennae" || look.hairStyle === "antenna1") return <Antennae look={look} ant={ant} wob={wob} lift={topLift(look)} />;
  if (look.hairStyle === "shaggy" || look.hairStyle === "puffs") {
    const hm = hairMat(look.hair), s = look.hairStyle === "shaggy";
    return (
      <>
        <mesh geometry={hairGeo(s ? "messy" : "bob", U)} material={hm} castShadow receiveShadow />
        {s ? null : [-1, 1].map((k) => (
          <group key={k} position={[k * 0.6 * U, 0.6 * U, -0.1 * U]} rotation={[0, 0, -k * 0.7]}>
            <mesh geometry={hairGeo("messy", U * 0.5)} material={hm} castShadow />
            <mesh geometry={geoOf("tie", () => new THREE.CylinderGeometry(0.15 * U, 0.15 * U, 0.1 * U, 14))} material={plastic(look.accent, { rough: 0.35 })} position={[0, -0.22 * U, 0]} />
          </group>
        ))}
      </>
    );
  }
  const H = SPEC.head;
  const m = plastic(look.hair, { rough: 0.62 });
  const shaggy = look.hairStyle === "shaggy";
  const kx = (shaggy ? 0.85 : 0.92) * (H.w / 1.1);
  // the cap is built at the real head size (never narrower than the head); the other pieces are authored for a
  // 1.1 x 1.14 x 1.05 U head and scaled by kx (x), H.h/1.14 (y), H.d/1.05 (z)
  const cap = rbox((H.w + 0.08) * U, 0.5 * U, (H.d + 0.06) * U, 0.2 * U);
  const capY = 0.42 * U * (H.h / 1.14), capZ = -0.08 * U;
  const parts: { g: THREE.BufferGeometry; p: V3; r?: V3; mat?: THREE.Material }[] = [];
  if (shaggy) {
    // front fringe: chunky wedges over the forehead, bottom edge above the brows
    [-0.36, -0.12, 0.12, 0.36].forEach((x, i) =>
      parts.push({ g: rbox(0.3 * U, 0.34 * U, 0.15 * U, 0.04 * U), p: [x * U, 0.5 * U, 0.49 * U], r: [-0.28, 0, (i - 1.5) * 0.12] }),
    );
    // spikes on top
    [[-0.38, 0.1, 0.5], [0, 0.18, -0.2], [0.38, 0.06, -0.5], [-0.2, -0.3, 0.3], [0.24, -0.32, -0.3]].forEach(([x, z, rz]) =>
      parts.push({ g: rbox(0.36 * U, 0.36 * U, 0.36 * U, 0.06 * U), p: [x * U, 0.66 * U, z * U], r: [0.5 + z, 0.7, rz] }),
    );
    // side tufts and the back
    for (const s of [-1, 1]) parts.push({ g: rbox(0.18 * U, 0.55 * U, 0.62 * U, 0.05 * U), p: [s * (0.62 / kx) * (H.w / 1.1) * U, 0.22 * U, -0.08 * U], r: [0, 0, s * 0.08] });
    parts.push({ g: rbox(1.22 * U, 0.8 * U, 0.2 * U, 0.06 * U), p: [0, 0.12 * U, -0.54 * U] });
  } else {
    // bangs: one slanted slab; two round puffs with hair ties
    parts.push({ g: rbox(0.86 * U, 0.24 * U, 0.15 * U, 0.06 * U), p: [0.04 * U, 0.48 * U, 0.49 * U], r: [-0.25, 0, -0.1] });
    const puff = geoOf("puff", () => new THREE.IcosahedronGeometry(0.34 * U, 3)); // smooth: one material language
    const tie = plastic(look.accent, { rough: 0.35 });
    for (const s of [-1, 1]) {
      parts.push({ g: puff, p: [s * 0.66 * U, 0.6 * U, -0.12 * U] });
      parts.push({ g: geoOf("tie", () => new THREE.CylinderGeometry(0.12 * U, 0.12 * U, 0.1 * U, 12)), p: [s * 0.46 * U, 0.5 * U, -0.12 * U], r: [0, 0, s * 0.9], mat: tie });
    }
    parts.push({ g: rbox(1.16 * U, 0.55 * U, 0.2 * U, 0.06 * U), p: [0, 0.2 * U, -0.54 * U] });
  }
  // authored for a 1.1 x 1.14 x 1.05 U head; scaled to SPEC.head, and 8 % narrower so the hair never reads wider than the head
  return (
    <>
      <mesh geometry={cap} material={m} position={[0, capY, capZ]} castShadow receiveShadow />
      <group scale={[kx, H.h / 1.14, H.d / 1.05]}>
        {parts.map((q, i) => (
          <mesh key={i} geometry={q.g} material={q.mat ?? m} position={q.p} rotation={q.r} castShadow receiveShadow />
        ))}
      </group>
    </>
  );
};

// ------------------------------------------------------------------ held cone
/** pop = [width, height] scale of the top scoop (landing squash) */
export const Cone: React.FC<{ scoops: number; colors: string[]; pop?: [number, number] }> = ({ scoops, colors, pop = [1, 1] }) => {
  const cone = geoOf("cone", () => {
    const g = new THREE.ConeGeometry(CONE.r, CONE.h, 9, 1, false);
    g.rotateX(Math.PI); // tip down, rim at +h/2
    return g;
  });
  const ball = geoOf("scoop", () => new THREE.IcosahedronGeometry(SCOOP_R, 3));
  return (
    <>
      <mesh geometry={cone} material={plastic("#d99a4e", { rough: 0.7, flat: true })} castShadow receiveShadow />
      {Array.from({ length: scoops }, (_, i) => (
        <mesh key={i} geometry={ball} material={plastic(colors[i], { rough: 0.38 })} position={[0, CONE.h / 2 + SCOOP_SEAT + i * SCOOP_STACK, 0]} scale={i === scoops - 1 ? [pop[0], pop[1], pop[0]] : 1} castShadow receiveShadow />
      ))}
    </>
  );
};

// ------------------------------------------------------------------ see-through people (gus): every mesh swaps to a
// transparent twin of its material; ghost = opacity (undefined = solid, the original materials come back)
const twins = new Map<string, THREE.Material>();
const ghostify = (g: THREE.Group, op?: number) =>
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const cur = m.material as THREE.MeshStandardMaterial;
    const src = (cur.userData.solid as THREE.MeshStandardMaterial | undefined) ?? cur;
    if (op === undefined) { if (src !== cur) m.material = src; m.castShadow = m.castShadow || false; return; }
    const k = `${src.uuid}|${op}`;
    let t = twins.get(k);
    if (!t) {
      const c = src.clone();
      c.transparent = true;
      c.opacity = src.transparent ? Math.min(1, op + 0.35) : op;
      c.depthWrite = !src.transparent;
      if (!src.transparent) { c.emissive = new THREE.Color("#5aa8ff"); c.emissiveIntensity = 0.16; }
      c.userData = { solid: src };
      t = c;
      twins.set(k, t);
    }
    m.material = t;
  });

// ------------------------------------------------------------------ the character
export const Blocky: React.FC<{ pose: Pose; look: Look; emotion: Emotion; blink?: boolean; cone?: ConeProps; held?: Held; chest?: React.ReactNode; scale?: number; ghost?: number }> = ({
  pose: p,
  look,
  emotion,
  blink = false,
  cone,
  held,
  chest,
  scale = 1,
  ghost,
}) => {
  const root = React.useRef<THREE.Group>(null);
  React.useLayoutEffect(() => { if (root.current) ghostify(root.current, ghost); });
  const S = SPEC;
  const skin = plastic(look.skin, { rough: 0.42 });
  const hand = skin;
  const shirt = plastic(look.shirt, { rough: 0.8, tex: "knit" });
  const pants = plastic(look.pants, { rough: 0.85, tex: "denim" });
  const shoes = plastic(look.shoes, { rough: 0.45 });
  const sole = plastic(look.sole, { rough: 0.5 });
  const face = plastic("#ffffff", { decal: true, rough: 0.45, map: faceTex(emotion, blink, look.cheeks, look.eyeScale ?? 1, look.gap ?? false, look.eyes, look.fangs ?? 0) });
  const print = plastic("#ffffff", { decal: true, rough: 0.55, map: printTex(look.print, look.accent) });
  const arm = (side: "L" | "R") => {
    const sx = side === "L" ? 1 : -1;
    const raise = side === "L" ? p.armL : p.armR;
    const out = side === "L" ? p.outL : p.outR;
    const top = S.arm.up * U; // arm top above the pivot
    const sl = S.sleeve * U;
    return (
      <group key={side} position={[sx * shoulderXOf(out), SHOULDER_Y, 0]} rotation={[0, 0, sx * out]}>
        <group rotation={[-raise, 0, 0]}>
          <mesh geometry={rbox((S.arm.w + 0.06) * U, sl, (S.arm.d + 0.06) * U, EDGE)} material={shirt} position={[0, top - sl / 2, 0]} castShadow receiveShadow />
          {look.cuffs ? <mesh geometry={rbox((S.arm.w + 0.1) * U, 0.14 * U, (S.arm.d + 0.1) * U, EDGE)} material={plastic(look.cuffs, { rough: 0.5 })} position={[0, top - sl + 0.05 * U, 0]} castShadow /> : null}
          <mesh geometry={rbox(S.arm.w * U, (S.arm.h - S.sleeve + 0.02) * U, S.arm.d * U, EDGE)} material={skin} position={[0, top - sl - ((S.arm.h - S.sleeve - 0.02) * U) / 2, 0]} castShadow receiveShadow />
          {/* hand: a lighter end cap, so a raised arm doesn't read as a plain box */}
          <mesh geometry={rbox((S.arm.w + 0.03) * U, 0.26 * U, (S.arm.d + 0.03) * U, EDGE)} material={hand} position={[0, -HAND + 0.12 * U, 0]} castShadow receiveShadow />
          {cone && cone.side === side ? (
            <group position={[0, -HAND - GRIP, 0]}>
              <group rotation={[raise, 0, -sx * out]}>
                <group rotation={[-p.pitch, -(p.twist ?? 0), -(p.sway ?? 0), "ZYX"]}>
                  <group rotation={[p.coneTilt?.[0] ?? 0, 0, p.coneTilt?.[1] ?? 0]}>
                    <group position={[0, -0.02, 0]}>
                      <Cone scoops={cone.scoops} colors={cone.colors} pop={cone.pop} />
                    </group>
                  </group>
                </group>
              </group>
            </group>
          ) : null}
          {held && held.side === side ? (
            <group position={[0, -HAND - GRIP, 0]}>
              <group rotation={[raise, 0, -sx * out]}>
                <group rotation={[-p.pitch, -(p.twist ?? 0), -(p.sway ?? 0), "ZYX"]}>
                  <group rotation={[held.tilt?.[0] ?? 0, 0, held.tilt?.[1] ?? 0]}>{held.node}</group>
                </group>
              </group>
            </group>
          ) : null}
        </group>
      </group>
    );
  };
  const leg = (side: "L" | "R") => {
    const sx = side === "L" ? 1 : -1;
    const sw = side === "L" ? p.legL : p.legR;
    const pantsH = (S.leg.h - S.shoe.h + 0.03) * U;
    const shoeH = S.shoe.h * U;
    return (
      <group key={side} position={[sx * S.hipX * U, 0, 0]} rotation={[-sw, 0, 0]}>
        <mesh geometry={rbox(S.leg.w * U, pantsH, S.leg.d * U, EDGE)} material={pants} position={[0, -pantsH / 2, 0]} castShadow receiveShadow />
        <mesh geometry={rbox(S.shoe.w * U, shoeH * 0.78, S.shoe.d * U, EDGE)} material={shoes} position={[0, -S.leg.h * U + shoeH * 0.22 + (shoeH * 0.78) / 2, 0]} castShadow receiveShadow />
        <mesh geometry={rbox((S.shoe.w + 0.02) * U, shoeH * 0.24, (S.shoe.d + 0.02) * U, 0.02 * U)} material={sole} position={[0, -S.leg.h * U + (shoeH * 0.24) / 2 + 0.002, 0]} castShadow receiveShadow />
      </group>
    );
  };
  const H = S.head;
  return (
    <group ref={root} position={[p.x, p.y, p.z]} rotation={[0, p.yaw, 0]} scale={scale}>
      <group rotation={[p.pitch, 0, 0]}>
        {leg("L")}
        {leg("R")}
        <group position={[0, p.bob ?? 0, 0]} rotation={[0, p.twist ?? 0, p.sway ?? 0]}>
        <mesh geometry={rbox(S.torso.w * U, S.torso.h * U, S.torso.d * U, EDGE)} material={shirt} position={[0, (S.torso.h * U) / 2, 0]} castShadow receiveShadow />
        <mesh geometry={geoOf("printPlane", () => new THREE.PlaneGeometry(1.15 * U, 1.15 * U))} material={print} position={[0, 1.12 * U, (S.torso.d * U) / 2 + DECAL_OFF]} />
        {arm("L")}
        {arm("R")}
        {chest ? <group position={[0, 1.0 * U, (S.torso.d * U) / 2]}>{chest}</group> : null}
        <BodyAcc look={look} emotion={emotion} />
        {look.acc?.head2 ? <Head2 look={look.acc.head2} emotion={emotion} blink={blink} yaw={p.headYaw} /> : null}
        <group position={[look.acc?.head2 ? -0.42 * U : 0, (S.torso.h + H.gap) * U, 0]} rotation={[0, p.headYaw, 0]}>
          <group rotation={[p.headPitch, 0, 0]}>
            <group position={[0, (H.h * U) / 2, 0]}>
              <mesh geometry={headGeo(U)} material={skin} castShadow receiveShadow />
              <mesh geometry={faceGeo(U)} material={face} />
              <Hair look={look} ant={p.ant ?? 0} wob={p.antWob ?? 0} />
              <HeadAcc look={look} />
            </group>
          </group>
        </group>
        </group>
      </group>
    </group>
  );
};

export const KID_A: Look = { skin: "#f1c393", shirt: "#f5c400", pants: "#2f63c9", shoes: "#f4f4f2", sole: "#e8402a", hair: "#ff6a12", hairStyle: "shaggy", accent: "#ff5a1f", print: "bolt", cheeks: "freckles" };
export const KID_B: Look = { skin: "#a7663c", shirt: "#ff4d94", pants: "#5a3fc8", shoes: "#ffffff", sole: "#2fb7a8", hair: "#2b1912", hairStyle: "puffs", accent: "#2fd0bd", print: "heart", cheeks: "blush" };
export const SCOOPS_A = ["#7fe3b8", "#ff8db2"]; // mint, strawberry

// ------------------------------------------------------------------ accessories (silhouette makers)
/** on the head: the dad's hat (brim, crown, band), the seller's tiny round glasses */
const HeadAcc: React.FC<{ look: Look }> = ({ look }) => {
  const H = SPEC.head;
  const a = look.acc;
  if (!a) return null;
  return (
    <>
      {a.hat ? (
        <group position={[0, (H.h / 2) * U, 0]}>
          <mesh geometry={rbox((H.w + 0.42) * U, 0.07 * U, (H.d + 0.42) * U, 0.03 * U)} material={plastic(a.hat[0], { rough: 0.55 })} position={[0, 0.02 * U, 0]} castShadow receiveShadow />
          <mesh geometry={rbox((H.w - 0.02) * U, HAT_CROWN, (H.d - 0.02) * U, 0.1 * U)} material={plastic(a.hat[0], { rough: 0.55 })} position={[0, HAT_CROWN / 2 + 0.04 * U, 0]} castShadow receiveShadow />
          <mesh geometry={rbox((H.w + 0.02) * U, 0.13 * U, (H.d + 0.02) * U, 0.04 * U)} material={plastic(a.hat[1], { rough: 0.4 })} position={[0, 0.12 * U, 0]} castShadow />
        </group>
      ) : null}
      {a.headphones ? (
        <group>
          <mesh geometry={geoOf("phBand", () => new THREE.TorusGeometry(0.64 * U, 0.06 * U, 10, 32, Math.PI))} material={plastic(a.headphones[0], { rough: 0.4 })} position={[0, 0.02 * U, -0.04 * U]} castShadow />
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.62 * U, 0.02 * U, -0.04 * U]} rotation={[0, 0, Math.PI / 2]}>
              <mesh geometry={geoOf("phCup", () => new THREE.CylinderGeometry(0.27 * U, 0.27 * U, 0.2 * U, 24))} material={plastic(a.headphones![1], { rough: 0.35 })} castShadow />
              <mesh geometry={geoOf("phPad", () => new THREE.CylinderGeometry(0.2 * U, 0.2 * U, 0.06 * U, 24))} material={plastic("#ffffff", { rough: 0.3, emissive: a.headphones![1], ei: 0.25 })} position={[0, s * -0.12 * U, 0]} />
            </group>
          ))}
        </group>
      ) : null}
      {a.cap ? (
        <group position={[0, (H.h / 2) * U, 0]} rotation={[0, a.capBack ? Math.PI : 0, 0]}>
          <mesh geometry={rbox((H.w + 0.06) * U, 0.34 * U, (H.d + 0.06) * U, 0.15 * U)} material={plastic(a.cap[0], { rough: 0.55 })} position={[0, 0.1 * U, 0]} castShadow receiveShadow />
          <mesh geometry={rbox(0.92 * U, 0.06 * U, 0.6 * U, 0.03 * U)} material={plastic(a.cap[1], { rough: 0.5 })} position={[0, -0.04 * U, (H.d / 2 + 0.24) * U]} rotation={[-0.08, 0, 0]} castShadow />
          <mesh geometry={geoOf("capBtn", () => new THREE.SphereGeometry(0.07 * U, 12, 8))} material={plastic(a.cap[1], { rough: 0.5 })} position={[0, 0.28 * U, 0]} />
        </group>
      ) : null}
      {a.helmet ? (
        <group position={[0, (H.h / 2 - 0.16) * U, 0]}>
          <mesh geometry={geoOf("helmDome", () => new THREE.SphereGeometry(0.76 * U, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2))} material={plastic(a.helmet, { rough: 0.35 })} scale={[1, 0.72, 1]} castShadow receiveShadow />
          <mesh geometry={geoOf("helmBrim", () => new THREE.CylinderGeometry(0.9 * U, 0.9 * U, 0.06 * U, 32))} material={plastic(a.helmet, { rough: 0.35 })} position={[0, 0.0, 0.06 * U]} scale={[1, 1, 1.08]} castShadow />
          <mesh geometry={rbox(0.16 * U, 0.12 * U, 1.3 * U, 0.05 * U)} material={plastic(a.helmet, { rough: 0.3 })} position={[0, 0.52 * U, 0]} castShadow />
        </group>
      ) : null}
      {a.crown ? (
        <group position={[0, (H.h / 2 + 0.08) * U, 0]}>
          <mesh geometry={geoOf("crownBand", () => new THREE.CylinderGeometry(0.4 * U, 0.42 * U, 0.2 * U, 5, 1, true))} material={plastic(a.crown, { rough: 0.25, side: THREE.DoubleSide, emissive: a.crown, ei: 0.15 })} castShadow />
          {[0, 1, 2, 3, 4].map((i) => {
            const an = (i / 5) * Math.PI * 2;
            return <mesh key={i} geometry={geoOf("crownPt", () => new THREE.ConeGeometry(0.1 * U, 0.26 * U, 4))} material={plastic(a.crown!, { rough: 0.25, emissive: a.crown, ei: 0.15 })} position={[Math.sin(an) * 0.4 * U, 0.22 * U, Math.cos(an) * 0.4 * U]} castShadow />;
          })}
          <mesh geometry={geoOf("crownGem", () => new THREE.OctahedronGeometry(0.08 * U, 0))} material={plastic("#ff3a6a", { rough: 0.1, emissive: "#ff3a6a", ei: 0.8 })} position={[0, 0, 0.42 * U]} />
        </group>
      ) : null}
      {a.goggles ? (
        <group position={[0, 0.3 * U, 0]}>
          <mesh geometry={rbox((H.w + 0.05) * U, 0.12 * U, (H.d + 0.05) * U, 0.05 * U)} material={plastic(a.goggles[0], { rough: 0.5 })} castShadow />
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.22 * U, 0.02 * U, (H.d / 2 + 0.06) * U]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh geometry={geoOf("gogRim", () => new THREE.CylinderGeometry(0.19 * U, 0.19 * U, 0.12 * U, 24))} material={plastic("#2a2a36", { rough: 0.4 })} castShadow />
              <mesh geometry={geoOf("gogLens", () => new THREE.CylinderGeometry(0.15 * U, 0.15 * U, 0.02 * U, 24))} material={plastic(a.goggles![1], { rough: 0.05, emissive: a.goggles![1], ei: 0.5 })} position={[0, 0.06 * U, 0]} />
            </group>
          ))}
        </group>
      ) : null}
      {a.horns ? [-1, 1].map((s) => (
        <group key={`h${s}`} position={[s * 0.34 * U, (H.h / 2 - 0.05) * U, 0.02 * U]} rotation={[0, 0, -s * 0.42]} scale={a.hornS ?? 1}>
          <mesh geometry={geoOf("hornA", () => new THREE.CylinderGeometry(0.1 * U, 0.155 * U, 0.26 * U, 14))} material={plastic(a.horns!, { rough: 0.4 })} position={[0, 0.12 * U, 0]} castShadow />
          <group position={[0, 0.24 * U, 0]} rotation={[0, 0, s * 0.5]}>
            <mesh geometry={geoOf("hornB", () => new THREE.ConeGeometry(0.1 * U, 0.34 * U, 14))} material={plastic(a.horns!, { rough: 0.4 })} position={[0, 0.16 * U, 0]} castShadow />
          </group>
        </group>
      )) : null}
      {a.oddHorns ? (
        <>
          <group position={[-0.32 * U, (H.h / 2 - 0.04) * U, 0]} rotation={[0, 0, 0.35]}>
            {[0, 1, 2, 3].map((i) => <mesh key={i} geometry={geoOf(`odd${i}`, () => new THREE.CylinderGeometry((0.125 - 0.032 * i) * U, (0.16 - 0.032 * i) * U, 0.3 * U, 14))} material={plastic(i % 2 ? mix(a.oddHorns!, "#a06a3a", 0.35) : a.oddHorns!, { rough: 0.4 })} position={[[0, 0.02, 0.12, 0.3][i] * -U, [0.1, 0.35, 0.57, 0.71][i] * U, 0]} rotation={[0, 0, [0, 0.2, 0.7, 1.2][i]]} castShadow />)}
          </group>
          <group position={[0.34 * U, (H.h / 2 - 0.04) * U, 0]} rotation={[0, 0, -0.4]}>
            <mesh geometry={geoOf("oddStump", () => new THREE.CylinderGeometry(0.14 * U, 0.17 * U, 0.24 * U, 14))} material={plastic(a.oddHorns, { rough: 0.4 })} position={[0, 0.09 * U, 0]} castShadow />
            <mesh geometry={rbox(0.36 * U, 0.12 * U, 0.33 * U, 0.03 * U)} material={plastic("#ff9ab8", { rough: 0.7 })} position={[0, 0.1 * U, 0]} rotation={[0, 0, 0.25]} />
          </group>
        </>
      ) : null}
      {a.toast ? [-1, 1].map((s) => <mesh key={`to${s}`} geometry={rbox(0.62 * U, 0.6 * U, 0.14 * U, 0.06 * U)} material={plastic(s < 0 ? "#d8944a" : "#b8702e", { rough: 0.8 })} position={[s * 0.06 * U, (H.h / 2 + (s < 0 ? 0.24 : 0.1)) * U, s * 0.2 * U]} rotation={[0, 0, s * 0.12]} castShadow />) : null}
      {a.party ? (
        <group position={[0, (H.h / 2 + (look.hairStyle === "shaggy" ? 0.13 : -0.02)) * U, 0]} rotation={[-0.08, 0, 0.1]}>
          <mesh geometry={geoOf("partyCone", () => new THREE.ConeGeometry(0.36 * U, 0.85 * U, 28))} material={plastic(a.party[0], { rough: 0.45 })} position={[0, 0.42 * U, 0]} castShadow />
          <mesh geometry={geoOf("partyRing", () => new THREE.TorusGeometry(0.35 * U, 0.035 * U, 8, 28))} material={plastic(a.party[1], { rough: 0.4 })} position={[0, 0.02 * U, 0]} rotation={[Math.PI / 2, 0, 0]} />
          <mesh geometry={geoOf("partyPom", () => new THREE.SphereGeometry(0.11 * U, 14, 10))} material={plastic(a.party[1], { rough: 0.9 })} position={[0, 0.86 * U, 0]} castShadow />
          <mesh geometry={geoOf("partyTen", () => new THREE.PlaneGeometry(0.42 * U, 0.32 * U))} material={plastic("#ffffff", { decal: true, map: tenTex() })} position={[0, 0.27 * U, 0.262 * U]} rotation={[-0.4, 0, 0]} />
        </group>
      ) : null}
      {a.leaves ? (
        <group position={[0, (H.h / 2 - 0.02) * U, 0]}>
          {[[0, 0.0, 1.0], [1.2, 0.5, 0.9], [-1.3, 0.4, 0.85], [2.5, 0.6, 0.8], [-2.6, 0.55, 0.8], [3.6, 0.3, 0.75], [-0.4, -0.5, 0.7]].slice(0, Math.max(1, Math.min(7, a.leaves[1]))).map(([an, tilt, sc], i) => (
            <group key={i} rotation={[0, an, 0]}>
              <group position={[0, 0.02 * U, 0.08 * U]} rotation={[-0.35 - tilt * 0.5, 0, 0]}>
                <mesh geometry={geoOf("leafSprout", () => new THREE.SphereGeometry(0.2 * U, 12, 8))} material={plastic(i % 2 ? mix(a.leaves![0], "#000000", 0.12) : a.leaves![0], { rough: 0.6 })} position={[0, 0.3 * U * sc, 0]} scale={[0.62 * sc, 1.35 * sc, 0.16]} castShadow />
                <mesh geometry={rbox(0.03 * U, 0.5 * U * sc, 0.03 * U, 0.01 * U)} material={plastic(mix(a.leaves![0], "#000000", 0.35), { rough: 0.7 })} position={[0, 0.25 * U * sc, 0.035 * U]} />
              </group>
            </group>
          ))}
        </group>
      ) : null}
      {a.flower ? (
        <group position={[0.36 * U, (H.h / 2 + 0.02) * U, 0.18 * U]} rotation={[0.5, 0, -0.5]}>
          {[0, 1, 2, 3, 4].map((i) => {
            const an = (i / 5) * Math.PI * 2;
            return <mesh key={i} geometry={geoOf("petal", () => new THREE.SphereGeometry(0.12 * U, 12, 8))} material={plastic(a.flower![0], { rough: 0.45 })} position={[Math.cos(an) * 0.15 * U, 0, Math.sin(an) * 0.15 * U]} scale={[1, 0.45, 1]} castShadow />;
          })}
          <mesh geometry={geoOf("petalC", () => new THREE.SphereGeometry(0.09 * U, 12, 8))} material={plastic(a.flower[1], { rough: 0.4 })} position={[0, 0.03 * U, 0]} />
        </group>
      ) : null}
      {a.hood ? (
        <group>
          <mesh geometry={rbox((H.w + 0.26) * U, (H.h + 0.24) * U, 0.16 * U, 0.08 * U)} material={plastic(a.hood, { rough: 0.7 })} position={[0, 0.04 * U, -(H.d / 2 + 0.08) * U]} castShadow receiveShadow />
          <mesh geometry={rbox((H.w + 0.26) * U, 0.16 * U, (H.d + 0.2) * U, 0.08 * U)} material={plastic(a.hood, { rough: 0.7 })} position={[0, (H.h / 2 + 0.08) * U, 0.02 * U]} castShadow receiveShadow />
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={rbox(0.14 * U, (H.h + 0.16) * U, (H.d + 0.2) * U, 0.06 * U)} material={plastic(a.hood!, { rough: 0.7 })} position={[s * (H.w / 2 + 0.07) * U, 0.0, 0.02 * U]} castShadow receiveShadow />
          ))}
          <mesh geometry={rbox((H.w + 0.3) * U, 0.12 * U, 0.12 * U, 0.05 * U)} material={plastic(mix(a.hood, "#000000", 0.25), { rough: 0.7 })} position={[0, (H.h / 2 + 0.08) * U, (H.d / 2 + 0.1) * U]} />
        </group>
      ) : null}
      {a.beanie ? (
        <group position={[0, (H.h / 2 - 0.12) * U, 0]}>
          <mesh geometry={rbox((H.w + 0.08) * U, 0.46 * U, (H.d + 0.08) * U, 0.2 * U)} material={plastic(a.beanie[0], { rough: 0.9 })} position={[0, 0.28 * U, 0]} castShadow receiveShadow />
          <mesh geometry={rbox((H.w + 0.14) * U, 0.18 * U, (H.d + 0.14) * U, 0.07 * U)} material={plastic(a.beanie[1], { rough: 0.9 })} position={[0, 0.06 * U, 0]} castShadow receiveShadow />
          {[-0.3, -0.1, 0.1, 0.3].map((x) => <mesh key={x} geometry={rbox(0.05 * U, 0.4 * U, 0.02 * U, 0.01 * U)} material={plastic(mix(a.beanie![0], "#000000", 0.18), { rough: 0.95 })} position={[x * U, 0.3 * U, ((H.d + 0.08) / 2 + 0.005) * U]} />)}
          <mesh geometry={geoOf("pompom", () => new THREE.SphereGeometry(0.17 * U, 14, 10))} material={plastic(a.beanie[1], { rough: 0.95 })} position={[0, 0.58 * U, 0]} castShadow />
        </group>
      ) : null}
      {a.mustache ? (
        <group position={[0, -0.12 * U, (H.d / 2) * U + 0.008]}>
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={rbox(0.3 * U, 0.12 * U, 0.06 * U, 0.05 * U)} material={plastic(a.mustache!, { rough: 0.85 })} position={[s * 0.15 * U, -0.01 * U * (1 - 0), 0]} rotation={[0, 0, s * -0.18]} castShadow />
          ))}
        </group>
      ) : null}
      {a.glasses ? (
        <group position={[0, 0.05 * U, (H.d / 2) * U + 0.012]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.21 * U, 0, 0]}>
              <mesh geometry={geoOf("glassRim", () => new THREE.TorusGeometry(0.12 * U, 0.019 * U, 8, 28))} material={plastic(a.glasses!, { rough: 0.25 })} castShadow />
              <mesh geometry={geoOf("glassLens", () => new THREE.CircleGeometry(0.12 * U, 28))} material={plastic("#bfefff", { transparent: true, opacity: 0.22, rough: 0.05 })} />
            </group>
          ))}
          <mesh geometry={rbox(0.18 * U, 0.025 * U, 0.02 * U, 0.008 * U)} material={plastic(a.glasses, { rough: 0.25 })} />
        </group>
      ) : null}
    </>
  );
};
/** on the body: belt + buckle, the dad's bag on a strap, the seller's apron, the kid's rocket backpack */
/** the second head never agrees with the first */
const OTHER: Record<Emotion, Emotion> = { joy: "flat", happy: "angry", love: "scared", sad: "joy", cry: "joy", flat: "joy", scared: "sly", shock: "love", angry: "happy", sly: "shock", curious: "flat" };
const Head2: React.FC<{ look: Look; emotion: Emotion; blink: boolean; yaw: number }> = ({ look, emotion, blink, yaw }) => {
  const H = SPEC.head;
  return (
    <group position={[0.62 * U, SPEC.torso.h * U, -0.05 * U]} rotation={[0, yaw * 0.6, -0.2]}>
      {[0, 1, 2].map((i) => <mesh key={i} geometry={rbox(0.5 * U, 0.3 * U, 0.5 * U, 0.09 * U)} material={plastic(i % 2 ? look.skin : mix(look.skin, "#000000", 0.14), { rough: 0.5 })} position={[0, (0.08 + i * 0.26) * U, 0]} castShadow />)}
      <group position={[0, (0.72 + H.h * 0.45) * U, 0.05 * U]} scale={0.9}>
        <mesh geometry={headGeo(U)} material={plastic(look.skin, { rough: 0.42 })} castShadow receiveShadow />
        <mesh geometry={faceGeo(U)} material={plastic("#ffffff", { decal: true, rough: 0.45, map: faceTex(OTHER[emotion], blink, look.cheeks, look.eyeScale ?? 1, false, look.eyes, look.fangs ?? 0) })} />
        <HeadAcc look={look} />
      </group>
    </group>
  );
};
/** the belly has a mouth of its own: it grins while he smiles, howls when he is scared, sulks when he cries */
const bellyMouthTex = (e: Emotion) => {
  const kind = e === "shock" || e === "scared" ? "howl" : e === "joy" || e === "love" ? "laugh" : e === "sad" || e === "cry" ? "sulk" : "grin";
  return canvasTexture(`bellyMouth|${kind}`, 512, 384, (g, W, H) => {
    g.clearRect(0, 0, W, H); g.lineWidth = 16; g.lineJoin = g.lineCap = "round"; g.strokeStyle = "#17161c";
    const path = () => {
      g.beginPath();
      if (kind === "howl") g.ellipse(W / 2, H / 2, 150, 172, 0, 0, 7);
      else if (kind === "laugh") { g.moveTo(24, 92); g.quadraticCurveTo(W / 2, 130, W - 24, 92); g.bezierCurveTo(W - 40, 440, 40, 440, 24, 92); }
      else if (kind === "sulk") { g.moveTo(40, 290); g.quadraticCurveTo(W / 2, 20, W - 40, 290); g.quadraticCurveTo(W / 2, 190, 40, 290); }
      else { g.moveTo(20, 130); g.quadraticCurveTo(W / 2, 230, W - 20, 130); g.quadraticCurveTo(W / 2, 400, 20, 130); }
      g.closePath();
    };
    path(); g.fillStyle = "#5a0c28"; g.fill(); g.save(); path(); g.clip();
    if (kind !== "grin" && kind !== "sulk") { g.fillStyle = "#ff7a9a"; g.beginPath(); g.ellipse(W / 2, kind === "howl" ? 330 : 345, 105, 76, 0, 0, 7); g.fill(); }
    g.fillStyle = "#fffdf0"; g.lineWidth = 7;
    const n = 7, y0 = (x: number) => (kind === "howl" ? H / 2 - 172 * Math.sqrt(Math.max(0, 1 - ((x - W / 2) / 150) ** 2)) : kind === "laugh" ? 92 + 19 * (1 - ((x - W / 2) / 232) ** 2) : kind === "sulk" ? 290 - 135 * (1 - ((x - W / 2) / 216) ** 2) : 130 + 50 * (1 - ((x - W / 2) / 236) ** 2));
    for (let i = 0; i < n; i++) { const w = (W - 60) / n, x = 30 + i * w, h = [52, 84, 60, 40, 88, 58, 70][i] * (kind === "sulk" ? 0.75 : 1); g.beginPath(); g.moveTo(x, y0(x) - 8); g.lineTo(x + w, y0(x + w) - 8); g.lineTo(x + w * 0.5, y0(x + w / 2) + h); g.closePath(); g.fill(); g.stroke(); }
    g.restore(); g.lineWidth = 16; path(); g.stroke();
  });
};
const BodyAcc: React.FC<{ look: Look; emotion: Emotion }> = ({ look, emotion }) => {
  const S = SPEC;
  const a = look.acc ?? {};
  const fz = (S.torso.d * U) / 2;
  return (
    <>
      {look.belt ? (
        <>
          <mesh geometry={rbox((S.torso.w + 0.04) * U, 0.2 * U, (S.torso.d + 0.04) * U, 0.03 * U)} material={plastic(look.belt, { rough: 0.5 })} position={[0, 0.12 * U, 0]} castShadow />
          <mesh geometry={rbox(0.32 * U, 0.16 * U, 0.04 * U, 0.02 * U)} material={plastic("#ffd23a", { rough: 0.25 })} position={[0, 0.12 * U, fz + 0.025 * U]} />
        </>
      ) : null}
      {a.bag ? (
        <>
          <mesh geometry={rbox(0.16 * U, 2.5 * U, 0.04 * U, 0.02 * U)} material={plastic("#5a3a22", { rough: 0.6 })} position={[0, 1.05 * U, fz + 0.03 * U]} rotation={[0, 0, -0.78]} castShadow />
          <mesh geometry={rbox(0.16 * U, 2.5 * U, 0.04 * U, 0.02 * U)} material={plastic("#5a3a22", { rough: 0.6 })} position={[0, 1.05 * U, -fz - 0.03 * U]} rotation={[0, 0, -0.78]} castShadow />
          <group position={[1.12 * U, 0.15 * U, 0.15 * U]}>
            <mesh geometry={rbox(0.36 * U, 0.8 * U, 0.95 * U, 0.08 * U)} material={plastic(a.bag, { rough: 0.55 })} castShadow receiveShadow />
            <mesh geometry={rbox(0.38 * U, 0.3 * U, 0.97 * U, 0.06 * U)} material={plastic("#5a3a22", { rough: 0.6 })} position={[0, 0.27 * U, 0]} />
            <mesh geometry={rbox(0.04 * U, 0.12 * U, 0.12 * U, 0.02 * U)} material={plastic("#ffd23a", { rough: 0.25 })} position={[0.2 * U, 0.15 * U, 0]} />
          </group>
        </>
      ) : null}
      {a.apron ? (
        <>
          <mesh geometry={rbox(1.7 * U, 1.35 * U, 0.06 * U, 0.03 * U)} material={plastic(a.apron, { rough: 0.6 })} position={[0, 0.72 * U, fz + 0.035 * U]} castShadow />
          <mesh geometry={rbox(1.84 * U, 0.95 * U, 0.06 * U, 0.03 * U)} material={plastic(a.apron, { rough: 0.6 })} position={[0, -0.42 * U, fz + 0.12 * U]} rotation={[0.08, 0, 0]} castShadow />
          <mesh geometry={rbox(0.9 * U, 0.34 * U, 0.03 * U, 0.02 * U)} material={plastic("#ffffff", { rough: 0.6 })} position={[0, 0.35 * U, fz + 0.075 * U]} />
          <mesh geometry={rbox(1.2 * U, 0.1 * U, (S.torso.d + 0.08) * U, 0.02 * U)} material={plastic(a.apron, { rough: 0.6 })} position={[0, 1.98 * U, 0]} />
        </>
      ) : null}
      {a.belly ? (
        <mesh geometry={geoOf("bellyPatch", () => new THREE.SphereGeometry(0.68 * U, 28, 18))} material={plastic(a.belly, { rough: 0.6 })} position={[0, 0.82 * U, fz - 0.03 * U]} scale={[1, 1.12, 0.16]} receiveShadow />
      ) : null}
      {a.bellyMouth ? <mesh geometry={geoOf("bellyMouthPlane", () => new THREE.PlaneGeometry(1.2 * U, 0.9 * U))} material={plastic("#ffffff", { decal: true, rough: 0.4, map: bellyMouthTex(emotion) })} position={[0, 0.74 * U, fz + 0.095 * U]} /> : null}
      {a.tinyArms ? [-1, 1].map((s) => (
        <group key={`ta${s}`} position={[s * 0.44 * U, 1.72 * U, fz]} rotation={[emotion === "shock" || emotion === "joy" || emotion === "scared" ? -2.3 : -0.75, 0, s * (emotion === "shock" || emotion === "joy" ? 0.5 : -0.3)]}>
          <mesh geometry={rbox(0.2 * U, 0.52 * U, 0.2 * U, 0.05 * U)} material={plastic(a.tinyArms!, { rough: 0.5 })} position={[0, -0.24 * U, 0]} castShadow />
          <mesh geometry={rbox(0.28 * U, 0.2 * U, 0.28 * U, 0.07 * U)} material={plastic(mix(a.tinyArms!, "#ffffff", 0.35), { rough: 0.4 })} position={[0, -0.54 * U, 0]} castShadow />
        </group>
      )) : null}
      {a.tail ? (
        <group position={[(a.tailFlip ? 0.35 : -0.35) * U, 0.12 * U, -fz]} rotation={[0, a.tailFlip ? Math.PI : 0, 0]} scale={[1, 1, a.tailFlip ? -1 : 1]}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <mesh key={i} geometry={rbox(0.48 * U, 0.48 * U, 0.48 * U, 0.14 * U)} material={plastic(i % 2 ? mix(a.tail![0], "#000000", 0.15) : a.tail![0], { rough: 0.55 })} position={[-(0.27 * i + 0.2) * U, (-0.5 + 0.018 * i * i) * U, (-0.3 - 0.03 * i) * U]} rotation={[0, 0, -0.09 * i]} scale={1 - i * 0.045} castShadow />)}
          <mesh geometry={geoOf("tailTip", () => new THREE.SphereGeometry(0.3 * U, 16, 12))} material={plastic(a.tail[1], { rough: 0.6 })} position={[-2.6 * U, 1.0 * U, -0.6 * U]} castShadow />
        </group>
      ) : null}
      {a.wings ? [-1, 1].map((s) => [0, 1, 2].map((i) => <mesh key={`w${s}${i}`} geometry={rbox(0.95 * U, 0.34 * U, 0.08 * U, 0.03 * U)} material={plastic(i % 2 ? a.wings! : mix(a.wings!, "#ffffff", 0.2), { rough: 0.5 })} position={[s * (1.35 - i * 0.12) * U, (2.05 - i * 0.3) * U, -fz - 0.1 * U]} rotation={[0, 0, s * (0.65 - i * 0.28)]} castShadow />)) : null}
      {a.fishbowl ? (
        <group position={[0, 1.02 * U, fz]}>
          <mesh geometry={geoOf("bowlRim", () => new THREE.TorusGeometry(0.62 * U, 0.09 * U, 10, 36))} material={plastic("#33405a", { rough: 0.3 })} castShadow />
          <mesh geometry={geoOf("bowlWater", () => new THREE.CircleGeometry(0.62 * U, 36))} material={plastic(a.fishbowl, { rough: 0.1, emissive: a.fishbowl, ei: 0.45 })} position={[0, 0, 0.012]} />
          <group position={[0.02 * U, -0.02 * U, 0.1 * U]} rotation={[0, 0, 0.12]}>
            <mesh geometry={geoOf("fishB", () => new THREE.SphereGeometry(0.27 * U, 18, 12))} material={plastic("#ff7a1a", { rough: 0.35 })} scale={[1, 0.72, 0.45]} />
            <mesh geometry={geoOf("fishT", () => new THREE.ConeGeometry(0.2 * U, 0.3 * U, 4))} material={plastic("#ffb52a", { rough: 0.4 })} position={[0.33 * U, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.35]} />
            <mesh geometry={geoOf("fishE", () => new THREE.SphereGeometry(0.075 * U, 12, 10))} material={plastic("#ffffff", { rough: 0.3 })} position={[-0.13 * U, 0.05 * U, 0.1 * U]} />
            <mesh geometry={geoOf("fishP", () => new THREE.SphereGeometry(0.042 * U, 10, 8))} material={plastic("#17161c", { rough: 0.3 })} position={[-0.14 * U, 0.05 * U, 0.155 * U]} />
          </group>
          {[[-0.36, 0.22, 0.05], [-0.28, 0.38, 0.035], [0.3, -0.38, 0.045]].map(([x, y, r], i) => <mesh key={i} geometry={geoOf(`bub${i}`, () => new THREE.SphereGeometry(r * U, 10, 8))} material={plastic("#ffffff", { rough: 0.2, emissive: "#ffffff", ei: 0.3 })} position={[x * U, y * U, 0.05 * U]} />)}
        </group>
      ) : null}
      {a.spikes ? [1.7, 1.15, 0.6, 0.1].map((y, i) => (
        <mesh key={y} geometry={geoOf("spike", () => new THREE.ConeGeometry(0.2 * U, 0.5 * U, 4))} material={plastic(a.spikes!, { rough: 0.5, flat: true })} position={[0, y * U, -fz - 0.16 * U]} rotation={[-1.3, 0, 0]} scale={1 - i * 0.12} castShadow />
      )) : null}
      {a.panel ? (
        <group position={[0, 1.05 * U, fz + 0.03 * U]}>
          <mesh geometry={rbox(1.3 * U, 0.95 * U, 0.06 * U, 0.03 * U)} material={plastic(a.panel, { rough: 0.35 })} castShadow />
          {["#ff4a3a", "#ffd23a", "#4ae07a"].map((c, i) => <mesh key={c} geometry={geoOf("panelBtn", () => new THREE.SphereGeometry(0.1 * U, 14, 10))} material={plastic(c, { rough: 0.2, emissive: c, ei: 0.8 })} position={[(i - 1) * 0.36 * U, 0.2 * U, 0.04 * U]} />)}
          <mesh geometry={rbox(0.95 * U, 0.16 * U, 0.03 * U, 0.01 * U)} material={plastic("#7af0ff", { emissive: "#5fd8ff", ei: 0.9 })} position={[0, -0.2 * U, 0.03 * U]} />
        </group>
      ) : null}
      {a.satchel ? (
        <group>
          <group position={[0, 1.0 * U, -fz - 0.32 * U]}>
            <mesh geometry={rbox(1.5 * U, 1.6 * U, 0.6 * U, 0.18 * U)} material={plastic(a.satchel, { rough: 0.55 })} castShadow receiveShadow />
            <mesh geometry={rbox(1.1 * U, 0.7 * U, 0.2 * U, 0.08 * U)} material={plastic(mix(a.satchel, "#ffffff", 0.25), { rough: 0.55 })} position={[0, -0.3 * U, -0.34 * U]} castShadow />
            <mesh geometry={rbox(0.5 * U, 0.08 * U, 0.06 * U, 0.02 * U)} material={plastic("#ffd23a", { rough: 0.3 })} position={[0, 0.1 * U, -0.36 * U]} />
          </group>
          {[-1, 1].map((s) => (
            <group key={s}>
              <mesh geometry={rbox(0.24 * U, 1.55 * U, 0.07 * U, 0.03 * U)} material={plastic(a.satchel!, { rough: 0.55 })} position={[s * 0.72 * U, 1.24 * U, fz + 0.03 * U]} castShadow />
              <mesh geometry={rbox(0.24 * U, 0.07 * U, 1.1 * U, 0.03 * U)} material={plastic(a.satchel!, { rough: 0.55 })} position={[s * 0.72 * U, 2.02 * U, 0]} />
            </group>
          ))}
        </group>
      ) : null}
      {a.scarf ? (
        <group>
          <mesh geometry={rbox(1.36 * U, 0.3 * U, (S.torso.d + 0.2) * U, 0.12 * U)} material={plastic(a.scarf, { rough: 0.8 })} position={[0, 1.96 * U, 0]} castShadow receiveShadow />
          <mesh geometry={rbox(0.38 * U, 1.15 * U, 0.1 * U, 0.05 * U)} material={plastic(a.scarf, { rough: 0.8 })} position={[0.42 * U, 1.32 * U, fz + 0.07 * U]} rotation={[0.05, 0, 0.07]} castShadow />
          {[0.95, 0.78].map((y) => (
            <mesh key={y} geometry={rbox(0.4 * U, 0.07 * U, 0.12 * U, 0.02 * U)} material={plastic("#ffffff", { rough: 0.8 })} position={[0.42 * U + (1.32 - y) * 0.07 * U, y * U, fz + 0.08 * U]} rotation={[0.05, 0, 0.07]} />
          ))}
        </group>
      ) : null}
      {a.cape ? (
        <group>
          <mesh geometry={rbox(2.05 * U, 0.24 * U, (S.torso.d + 0.24) * U, 0.1 * U)} material={plastic(a.cape, { rough: 0.6 })} position={[0, 1.94 * U, 0]} castShadow />
          <group position={[0, 1.95 * U, -fz - 0.1 * U]} rotation={[0.16, 0, 0]}>
            <mesh geometry={rbox(1.95 * U, 2.75 * U, 0.08 * U, 0.04 * U)} material={plastic(a.cape, { rough: 0.6 })} position={[0, -1.37 * U, 0]} castShadow receiveShadow />
            <mesh geometry={rbox(1.97 * U, 0.12 * U, 0.1 * U, 0.04 * U)} material={plastic(mix(a.cape, "#ffd23a", 0.65), { rough: 0.4 })} position={[0, -2.7 * U, 0]} />
          </group>
        </group>
      ) : null}
      {a.bowtie ? (
        <group position={[0, 1.84 * U, fz + 0.06 * U]}>
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={rbox(0.3 * U, 0.26 * U, 0.08 * U, 0.06 * U)} material={plastic(a.bowtie!, { rough: 0.4 })} position={[s * 0.17 * U, 0, 0]} rotation={[0, 0, s * 0.25]} castShadow />
          ))}
          <mesh geometry={rbox(0.12 * U, 0.14 * U, 0.12 * U, 0.04 * U)} material={plastic(mix(a.bowtie, "#000000", 0.2), { rough: 0.4 })} position={[0, 0, 0.02 * U]} />
        </group>
      ) : null}
      {a.backpack ? (
        <group position={[0, 1.05 * U, -fz - 0.36 * U]}>
          <mesh geometry={rbox(1.4 * U, 1.55 * U, 0.7 * U, 0.25 * U)} material={plastic(a.backpack[0], { rough: 0.45 })} castShadow receiveShadow />
          <mesh geometry={geoOf("packNose", () => new THREE.ConeGeometry(0.62 * U, 0.55 * U, 20))} material={plastic(a.backpack[1], { rough: 0.4 })} position={[0, 1.02 * U, 0]} castShadow />
          <mesh geometry={geoOf("packPort", () => new THREE.CylinderGeometry(0.26 * U, 0.26 * U, 0.06 * U, 20))} material={plastic("#9ff8ff", { emissive: "#5fd8ff", ei: 0.9, rough: 0.15 })} position={[0, 0.2 * U, -0.36 * U]} rotation={[Math.PI / 2, 0, 0]} />
          {[-1, 1].map((s) => (
            <mesh key={s} geometry={rbox(0.12 * U, 0.55 * U, 0.5 * U, 0.04 * U)} material={plastic(a.backpack![1], { rough: 0.4 })} position={[s * 0.75 * U, -0.6 * U, 0]} rotation={[0, 0, s * 0.35]} castShadow />
          ))}
          {[-1, 1].map((s) => (
            <mesh key={`st${s}`} geometry={rbox(0.24 * U, 0.08 * U, 1.6 * U, 0.03 * U)} material={plastic(a.backpack![0], { rough: 0.5 })} position={[s * 0.55 * U, 0.98 * U, 0.75 * U]} />
          ))}
        </group>
      ) : null}
    </>
  );
};
