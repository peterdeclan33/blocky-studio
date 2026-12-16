// The cat (our own design, in the blocky family): a chunky grey tabby with a white muzzle, chest and socks, and
// lime-yellow eyes. Blocky like the people: rigid boxes, a decal face. The face does the acting (bored half-lids,
// smug, side-eye, wide-eyed shock, the 3 a.m. stare, purring), the ears twitch, the tail goes up or swishes.
// Every pose keeps the paws on the floor: the legs are stretched from the body down to the cat's ground (gy).
import React from "react";
import * as THREE from "three";
import { canvasTexture, geoOf, plastic, rbox } from "../blocky/mat";
import type { V3 } from "../blocky/motion";
import { Blob } from "../blocky/Contact";
import { Ball } from "./sets";

export type CatFace = "bored" | "smug" | "annoyed" | "wide" | "side" | "squint" | "content" | "stare" | "blink" | "meow" | "scream";
export type CatPose = {
  x: number; z: number; yaw: number;
  /** the floor under the paws (m) */
  gy?: number;
  /** 0 = standing, 1 = sitting up tall */
  sit?: number;
  /** 0..1: lying like a loaf (legs tucked, body on the ground) */
  loaf?: number;
  /** walk phase (rad) and stride (0..1) */
  walk?: number; stride?: number;
  /** extra body pitch (rad, + = nose down): the crouch before a jump, the stretch of a leap */
  pitch?: number;
  /** body lifted off its ground (m): a jump */
  air?: number;
  headYaw?: number; headPitch?: number; headRoll?: number;
  /** ear twitch (rad, + = flicks back) */
  earL?: number; earR?: number;
  /** 0 = tail low and trailing, 1 = straight up with a hook */
  tailUp?: number; tailSwish?: number;
  /** front-right paw: 0 = on the floor, 1 = raised forward (the swat) */
  paw?: number;
  /** where the eyes look (-1..1), on the face */
  lookX?: number; lookY?: number;
};

export const FUR = "#8e939c", STRIPE = "#5c616b", WET_FUR = "#555a64", WET_STRIPE = "#33363e", WHITE = "#f4f1ea", PINK = "#ff9aa8", IRIS = "#c8dc3a";
// sizes (m)
export const CAT = { bw: 0.27, bh: 0.23, bl: 0.48, leg: 0.15, lw: 0.075, hw: 0.3, hh: 0.25, hd: 0.23 };

const rotX = (p: V3, a: number, o: V3): V3 => {
  const y = p[1] - o[1], z = p[2] - o[2];
  return [p[0], o[1] + y * Math.cos(a) - z * Math.sin(a), o[2] + y * Math.sin(a) + z * Math.cos(a)];
};

// ------------------------------------------------------------------ textures
const furTex = (wet = false) =>
  canvasTexture(`catFur|${wet ? 1 : 0}`, 256, 256, (g, W, H) => {
    g.fillStyle = wet ? WET_FUR : FUR;
    g.fillRect(0, 0, W, H);
    g.fillStyle = wet ? WET_STRIPE : STRIPE;
    for (let i = 0; i < 6; i++) {
      const y = (i + 0.3) * (H / 6);
      g.beginPath();
      g.moveTo(0, y);
      g.quadraticCurveTo(W * 0.5, y + H * 0.05, W, y);
      g.lineTo(W, y + H * 0.055);
      g.quadraticCurveTo(W * 0.5, y + H * 0.11, 0, y + H * 0.055);
      g.fill();
    }
  });

const FWm = CAT.hw - 0.03, FHm = CAT.hh - 0.03;
const faceTex = (face: CatFace, lx: number, ly: number, wet = false) =>
  canvasTexture(`catFace|${face}|${lx.toFixed(1)}|${ly.toFixed(1)}|${wet ? 1 : 0}`, 512, Math.round((512 * FHm) / FWm), (g, W, H) => {
    const S = W / FWm; // px per m
    const X = (x: number) => W / 2 + x * S, Y = (y: number) => H / 2 - y * S;
    g.clearRect(0, 0, W, H);
    // forehead "M" stripes
    g.strokeStyle = STRIPE;
    g.lineWidth = 0.012 * S;
    g.lineCap = "round";
    for (const k of [-1, 0, 1]) {
      g.beginPath();
      g.moveTo(X(k * 0.035), Y(0.1));
      g.lineTo(X(k * 0.03), Y(0.07));
      g.stroke();
    }
    const ink = "#16141a";
    const eye = (side: number) => {
      const cx = side * 0.062, cy = 0.02;
      let rx = 0.042, ry = 0.047;
      if (face === "wide" || face === "scream") { rx *= 1.28; ry *= 1.32; }
      if (face === "stare") { rx *= 1.12; ry *= 1.12; }
      if (face === "blink" || face === "content") {
        g.strokeStyle = ink;
        g.lineWidth = 0.011 * S;
        g.beginPath();
        if (face === "content") g.arc(X(cx), Y(cy - 0.012), 0.032 * S, Math.PI * 1.15, Math.PI * 1.85);
        else { g.moveTo(X(cx - rx), Y(cy - 0.01)); g.quadraticCurveTo(X(cx), Y(cy - 0.03), X(cx + rx), Y(cy - 0.01)); }
        g.stroke();
        return;
      }
      // white rim + iris
      g.fillStyle = ink;
      g.beginPath(); g.ellipse(X(cx), Y(cy), rx * S + 0.006 * S, ry * S + 0.006 * S, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = IRIS;
      g.beginPath(); g.ellipse(X(cx), Y(cy), rx * S, ry * S, 0, 0, Math.PI * 2); g.fill();
      // pupil
      const px = cx + (face === "side" ? 0.022 * side * 0 + 0.024 * (lx || 1) : 0.018 * lx), py = cy + 0.014 * ly;
      g.fillStyle = ink;
      g.beginPath();
      if (face === "wide" || face === "scream") g.ellipse(X(px), Y(py), 0.012 * S, 0.013 * S, 0, 0, Math.PI * 2);
      else if (face === "stare") g.ellipse(X(px), Y(py), 0.034 * S, 0.038 * S, 0, 0, Math.PI * 2);
      else g.ellipse(X(px), Y(py), 0.009 * S, 0.036 * S, 0, 0, Math.PI * 2);
      g.fill();
      // highlights
      g.fillStyle = "#ffffff";
      g.beginPath(); g.arc(X(px + 0.012), Y(py + 0.018), (face === "stare" ? 0.011 : 0.008) * S, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(X(px - 0.01), Y(py - 0.016), 0.004 * S, 0, Math.PI * 2); g.fill();
      // lids (fur coloured), cut with a straight edge; tilt + = the inner corner lower (annoyed)
      const lid: Record<string, [number, number, number]> = {
        bored: [0.52, 0, 0], smug: [0.46, -0.25, 0.22], annoyed: [0.38, 0.45, 0], side: [0.42, 0, 0],
        squint: [side < 0 ? 0.68 : 0.3, side < 0 ? 0.2 : 0, side < 0 ? 0.2 : 0], stare: [0.04, 0, 0], meow: [0.2, 0, 0], wide: [0, 0, 0], scream: [0.08, -0.5, 0],
      };
      const [top, tilt, bottom] = lid[face] ?? [0.4, 0, 0];
      g.save();
      g.beginPath(); g.ellipse(X(cx), Y(cy), rx * S + 0.007 * S, ry * S + 0.007 * S, 0, 0, Math.PI * 2); g.clip();
      g.fillStyle = wet ? WET_FUR : FUR;
      if (top > 0) {
        const yEdge = cy + ry - 2 * ry * top; // lid edge height at the eye centre
        const d = tilt * 0.03; // inner corner (toward x = 0) lower by d
        const xi = cx - side * rx * 1.3, xo = cx + side * rx * 1.3;
        g.beginPath();
        g.moveTo(X(xi), Y(yEdge - d)); g.lineTo(X(xo), Y(yEdge + d)); g.lineTo(X(xo), Y(cy + ry * 2)); g.lineTo(X(xi), Y(cy + ry * 2)); g.closePath();
        g.fill();
        g.strokeStyle = ink; g.lineWidth = 0.008 * S;
        g.beginPath(); g.moveTo(X(xi), Y(yEdge - d)); g.lineTo(X(xo), Y(yEdge + d)); g.stroke();
      }
      if (bottom > 0) {
        const yb = cy - ry + 2 * ry * bottom;
        g.fillStyle = wet ? WET_FUR : FUR;
        g.beginPath(); g.moveTo(X(cx - rx * 1.3), Y(yb)); g.quadraticCurveTo(X(cx), Y(yb + 0.012), X(cx + rx * 1.3), Y(yb)); g.lineTo(X(cx + rx * 1.3), Y(cy - ry * 2)); g.lineTo(X(cx - rx * 1.3), Y(cy - ry * 2)); g.closePath(); g.fill();
      }
      g.restore();
    };
    eye(-1);
    eye(1);
  });

const MW = 0.15, MH = 0.085;
const muzzleTex = (face: CatFace) =>
  canvasTexture(`catMuzzle|${face}`, 256, Math.round((256 * MH) / MW), (g, W, H) => {
    const S = W / MW;
    const X = (x: number) => W / 2 + x * S, Y = (y: number) => H / 2 - y * S;
    g.clearRect(0, 0, W, H);
    // nose
    g.fillStyle = PINK;
    g.beginPath(); g.moveTo(X(-0.018), Y(0.03)); g.lineTo(X(0.018), Y(0.03)); g.lineTo(X(0), Y(0.012)); g.closePath(); g.fill();
    const ink = "#3a2a2e";
    g.strokeStyle = ink;
    g.lineWidth = 0.0055 * S;
    g.lineCap = "round";
    g.beginPath(); g.moveTo(X(0), Y(0.012)); g.lineTo(X(0), Y(0.0)); g.stroke();
    g.beginPath();
    if (face === "wide") {
      g.fillStyle = "#5a1a24";
      g.ellipse(X(0), Y(-0.014), 0.011 * S, 0.012 * S, 0, 0, Math.PI * 2); g.fill();
    } else if (face === "scream") {
      g.fillStyle = "#5a1a24";
      g.beginPath(); g.ellipse(X(0), Y(-0.022), 0.024 * S, 0.02 * S, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = PINK; g.beginPath(); g.ellipse(X(0), Y(-0.034), 0.014 * S, 0.007 * S, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(X(s2 * 0.016), Y(-0.006)); g.lineTo(X(s2 * 0.009), Y(-0.006)); g.lineTo(X(s2 * 0.0125), Y(-0.016)); g.closePath(); g.fill(); }
    } else if (face === "meow") {
      g.fillStyle = "#5a1a24";
      g.moveTo(X(-0.022), Y(-0.004)); g.quadraticCurveTo(X(0), Y(-0.04), X(0.022), Y(-0.004)); g.closePath(); g.fill();
      g.fillStyle = PINK; g.beginPath(); g.ellipse(X(0), Y(-0.022), 0.01 * S, 0.005 * S, 0, 0, Math.PI * 2); g.fill();
    } else if (face === "smug" || face === "squint" || face === "side") {
      // one-sided smirk
      g.moveTo(X(0), Y(0)); g.quadraticCurveTo(X(-0.012), Y(-0.012), X(-0.024), Y(-0.004));
      g.moveTo(X(0), Y(0)); g.quadraticCurveTo(X(0.016), Y(-0.01), X(0.03), Y(0.006));
      g.stroke();
    } else if (face === "content") {
      g.moveTo(X(0), Y(0)); g.quadraticCurveTo(X(-0.012), Y(-0.016), X(-0.026), Y(-0.002));
      g.moveTo(X(0), Y(0)); g.quadraticCurveTo(X(0.012), Y(-0.016), X(0.026), Y(-0.002));
      g.stroke();
    } else if (face === "annoyed") {
      g.moveTo(X(-0.022), Y(-0.012)); g.quadraticCurveTo(X(0), Y(-0.002), X(0.022), Y(-0.012)); g.stroke();
    } else {
      g.moveTo(X(-0.02), Y(-0.006)); g.lineTo(X(0.02), Y(-0.006)); g.stroke();
    }
    // whisker dots
    g.fillStyle = "rgba(60,50,60,0.55)";
    for (const s of [-1, 1]) for (const [dx, dy] of [[0.035, 0.008], [0.045, -0.004], [0.032, -0.014]]) { g.beginPath(); g.arc(X(s * dx), Y(dy), 0.0035 * S, 0, Math.PI * 2); g.fill(); }
  });

// ------------------------------------------------------------------ pieces
const B: React.FC<{ s: V3; p: V3; c?: string; r?: V3; map?: THREE.Texture; round?: number; rough?: number }> = ({ s, p, c = FUR, r, map, round, rough = 0.75 }) => (
  <mesh geometry={rbox(s[0], s[1], s[2], round ?? Math.min(0.025, Math.min(...s) * 0.22))} material={plastic(map ? "#ffffff" : c, { rough, map })} position={p} rotation={r} castShadow receiveShadow />
);
const Pyr: React.FC<{ r: number; h: number; c: string; p: V3; rot?: V3 }> = ({ r, h, c, p, rot }) => (
  <mesh geometry={geoOf(`pyr${r}|${h}`, () => { const gg = new THREE.ConeGeometry(r, h, 4); gg.rotateY(Math.PI / 4); return gg; })} material={plastic(c, { rough: 0.7 })} position={p} rotation={rot} castShadow receiveShadow />
);
/** a box from a to b (legs, tail segments), w thick */
const Seg: React.FC<{ a: V3; b: V3; w: number; c?: string; map?: THREE.Texture }> = ({ a, b, w, c = FUR, map }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return (
    <mesh geometry={rbox(w, 1, w, 0)} material={plastic(map ? "#ffffff" : c, { rough: 0.75, map })} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[1, len, 1]} castShadow receiveShadow />
  );
};

/** world-space points of the cat (for framing and the clash check): head centre, body centre, eye level */
export const catPoints = (c: CatPose) => {
  const k = geom(c);
  const toW = (p: V3): V3 => {
    const cs = Math.cos(c.yaw), sn = Math.sin(c.yaw);
    return [c.x + p[0] * cs + p[2] * sn, p[1] + (c.gy ?? 0), c.z - p[0] * sn + p[2] * cs];
  };
  return { head: toW(k.headC), body: toW(k.bc), tailTip: toW(k.tail[k.tail.length - 1]), paw: toW(k.pawR), toW, k };
};

const geom = (c: CatPose) => {
  const sit = c.sit ?? 0, loaf = c.loaf ?? 0, air = c.air ?? 0;
  const lift = CAT.leg * (1 - loaf * 0.92) - 0.05 * sit + air; // body bottom above the ground
  const bodyC: V3 = [0, lift + CAT.bh / 2, 0];
  const piv: V3 = [0, lift + 0.03, -CAT.bl / 2 + 0.06];
  const a = -0.62 * sit + (c.pitch ?? 0);
  const R = (p: V3) => rotX(p, a, piv);
  const bc = R(bodyC);
  const neck = R([0, lift + CAT.bh * 0.82, CAT.bl / 2 - 0.05]);
  const hp = c.headPitch ?? 0;
  const headC: V3 = [neck[0], neck[1] + 0.085 - 0.02 * sit, neck[2] + 0.06 + 0.02 * sit];
  const sh = (s: number) => R([s * 0.075, lift + 0.05, CAT.bl / 2 - 0.08]);
  const hip = (s: number) => R([s * 0.075, lift + 0.05, -CAT.bl / 2 + 0.08]);
  // tail: 6 segments from the rump
  const base = R([0, lift + CAT.bh * 0.75, -CAT.bl / 2 + 0.01]);
  const up = c.tailUp ?? 0, sw = c.tailSwish ?? 0;
  const tail: V3[] = [base];
  let p = base;
  for (let i = 0; i < 6; i++) {
    const down = -0.55 + 0.32 * i; // trailing: droops, then the tip curls up
    const upA = i < 4 ? 1.45 : 1.45 + 0.75 * (i - 3); // straight up, then the hook
    const th = down + (upA - down) * up;
    const yw = sw * Math.sin(i * 0.5 + 0.3) * (0.3 + i * 0.15);
    const l = 0.058;
    p = [p[0] + Math.sin(yw) * Math.cos(th) * l * -1, p[1] + Math.sin(th) * l, p[2] - Math.cos(yw) * Math.cos(th) * l];
    if (p[1] < 0.02) p = [p[0], 0.02, p[2]];
    tail.push(p);
  }
  // paws: walk swing (front and back legs in opposite pairs), the swat
  const st = c.stride ?? 0, ph = c.walk ?? 0;
  const pawUp = c.paw ?? 0;
  const foot = (top: V3, sgn: number, front: boolean, side: number): V3 => {
    const swing = st * 0.09 * Math.sin(ph + (front ? 0 : Math.PI) + (side > 0 ? Math.PI : 0)) * sgn;
    const lift2 = st * 0.035 * Math.max(0, Math.cos(ph + (front ? 0 : Math.PI) + (side > 0 ? Math.PI : 0)));
    return [top[0], air > 0 ? Math.max(0.0, top[1] - CAT.leg) : lift2, top[2] + swing + (front ? 0.02 * sit : 0)];
  };
  const pawR: V3 = pawUp > 0 ? [sh(1)[0], sh(1)[1] - 0.09 + 0.12 * pawUp, sh(1)[2] + 0.14 * pawUp] : foot(sh(1), 1, true, 1);
  return { a, bc, headC, hp, sh, hip, tail, foot, pawR, lift, sit, loaf };
};

export const Cat: React.FC<{ c: CatPose; face: CatFace; t: number; shadow?: boolean; wet?: boolean; soap?: number }> = ({ c, face, t, shadow = true, wet = false, soap = 0 }) => {
  const FC = wet ? WET_FUR : FUR, SC = wet ? WET_STRIPE : STRIPE, WC = wet ? "#cfcdc6" : WHITE;
  const thin = wet ? 0.72 : 1;
  const shine = wet ? 0.22 : 0.75; // soaked fur is glossy
  const k = geom(c);
  const fur = furTex(wet);
  const gy = c.gy ?? 0;
  const hy = c.headYaw ?? 0, hpch = c.headPitch ?? 0, hr = c.headRoll ?? 0;
  const ft = faceTex(face, Math.round((c.lookX ?? 0) * 10) / 10, Math.round((c.lookY ?? 0) * 10) / 10, wet);
  const mt = muzzleTex(face);
  const earBack = (s: number) => (s < 0 ? c.earL ?? 0 : c.earR ?? 0) + (face === "annoyed" ? 0.5 : 0) + (face === "wide" ? -0.25 : 0) + (face === "scream" ? 0.7 : 0) + (wet ? 0.45 : 0);
  return (
    <group position={[c.x, gy, c.z]} rotation={[0, c.yaw, 0]}>
      {/* body: striped back, white chest */}
      <group position={k.bc} rotation={[k.a, 0, 0]}>
        <B s={[CAT.bw * thin, CAT.bh * (wet ? 0.86 : 1), CAT.bl]} p={[0, wet ? -0.015 : 0, 0]} map={fur} round={wet ? 0.03 : 0.06} rough={shine} />
        <B s={[CAT.bw * 0.72 * thin, CAT.bh * 0.7 * thin, 0.06]} p={[0, -0.02, CAT.bl / 2 - 0.015]} c={WC} round={0.03} />
      </group>
      {/* legs: from the shoulders / hips straight down to the floor, white socks */}
      {[-1, 1].map((s) => {
        const top = k.sh(s);
        const f = s > 0 && (c.paw ?? 0) > 0 ? k.pawR : k.foot(top, 1, true, s);
        const hip = k.hip(s), hf = k.foot(hip, 1, false, s);
        return (
          <group key={s}>
            <Seg a={[top[0], top[1], top[2]]} b={[f[0], f[1] + 0.035, f[2]]} w={CAT.lw * thin} c={FC} />
            <B s={[CAT.lw + 0.008, 0.045, CAT.lw + 0.02]} p={[f[0], f[1] + 0.0225, f[2] + 0.008]} c={WC} round={0.018} />
            {k.loaf < 0.5 ? (
              <>
                <Seg a={hip} b={[hf[0], hf[1] + 0.035, hf[2]]} w={(CAT.lw + 0.01) * thin} c={FC} />
                <B s={[CAT.lw + 0.012, 0.045, CAT.lw + 0.02]} p={[hf[0], hf[1] + 0.0225, hf[2] + 0.008]} c={WC} round={0.018} />
              </>
            ) : null}
            {/* haunches when sitting */}
            {k.sit > 0.3 ? <B s={[0.07, 0.13, 0.2]} p={[s * (CAT.bw / 2 - 0.01), 0.07, -CAT.bl / 2 + 0.12]} map={fur} round={0.05} /> : null}
          </group>
        );
      })}
      {/* tail */}
      {k.tail.slice(1).map((p, i) => <Seg key={i} a={k.tail[i]} b={p} w={(0.055 - i * 0.004) * (wet ? 0.5 : 1)} c={i % 2 || i === 5 ? SC : FC} />)}
      {/* head (kept level, cats do that) */}
      <group position={k.headC} rotation={[hpch, hy, hr]}>
        <B s={[CAT.hw * (wet ? 0.9 : 1), CAT.hh * (wet ? 0.92 : 1), CAT.hd]} p={[0, 0, 0]} c={FC} round={wet ? 0.035 : 0.06} rough={shine} />
        {/* face decal */}
        <mesh geometry={geoOf("catFacePlane", () => new THREE.PlaneGeometry(FWm, FHm))} material={plastic("#ffffff", { decal: true, rough: 0.45, map: ft })} position={[0, 0, CAT.hd / 2 + 0.0045]} />
        {/* muzzle */}
        <B s={[MW, MH, 0.05]} p={[0, -0.068, CAT.hd / 2 + 0.008]} c={WC} round={0.025} />
        <mesh geometry={geoOf("catMuzzlePlane", () => new THREE.PlaneGeometry(MW, MH))} material={plastic("#ffffff", { decal: true, rough: 0.45, map: mt })} position={[0, -0.068, CAT.hd / 2 + 0.034]} />
        {/* ears */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.085, CAT.hh / 2 - 0.01, -0.01]} rotation={[-0.15 - earBack(s) * 0.6, s * earBack(s) * 0.5, -s * (0.18 + 0.3 * Math.max(0, earBack(s)))]}>
            <Pyr r={0.07} h={0.11} c={FC} p={[0, 0.05, 0]} />
            <Pyr r={0.045} h={0.075} c={PINK} p={[0, 0.042, 0.022]} />
          </group>
        ))}
      </group>
      {/* soaked: spiky wet clumps along the back and on the head */}
      {wet ? (
        <group position={k.bc} rotation={[k.a, 0, 0]}>
          {[-0.17, -0.08, 0.01, 0.1].map((zz, i) => [-1, 0, 1].map((xx) => <Pyr key={`${i}${xx}`} r={0.026} h={0.07 + 0.02 * ((i + xx + 3) % 2)} c={WET_STRIPE} p={[xx * 0.06, CAT.bh * 0.86 / 2 + 0.02, zz]} rot={[-0.5 + 0.15 * xx, 0, 0.35 * xx]} />))}
        </group>
      ) : null}
      {wet ? (
        <group position={k.headC} rotation={[hpch, hy, hr]}>
          {[[-0.07, -0.4], [-0.02, 0.15], [0.04, -0.2], [0.09, 0.35]].map(([x, rz], i) => <Pyr key={i} r={0.024} h={0.075} c={WET_FUR} p={[x, CAT.hh * 0.92 / 2 + 0.025, 0.03]} rot={[0.3, 0, rz]} />)}
          {/* a drip off the chin and a water sheen line under the eyes */}
          <mesh geometry={geoOf("chinDrip", () => new THREE.SphereGeometry(0.014, 8, 6))} material={plastic("#9ad8ff", { rough: 0.1, emissive: "#9ad8ff", ei: 0.3 })} position={[0.02, -CAT.hh / 2 - 0.02 - 0.03 * ((t * 1.3) % 1), CAT.hd / 2 - 0.01]} scale={[1, 1.6, 1]} />
        </group>
      ) : null}
      {/* bubble coat (0..1): a foam hat, foam on the back and the tail, one on the nose */}
      {soap > 0 ? (
        <>
          <group position={k.headC} rotation={[hpch, hy, hr]}>
            {[[0, 0.15, 0, 0.075], [-0.07, 0.13, 0.03, 0.055], [0.075, 0.135, -0.02, 0.06], [0.02, 0.19, -0.03, 0.05], [-0.1, 0.06, 0.06, 0.04], [0.04, -0.06, CAT.hd / 2 + 0.05, 0.028]].map(([x, y, z, r], i) => <Ball key={i} r={(r as number) * Math.min(1, soap * 1.2) * (1 + 0.05 * Math.sin(t * 4 + i))} p={[x, y, z]} c="#ffffff" rough={0.3} seg={12} />)}
          </group>
          <group position={k.bc} rotation={[k.a, 0, 0]}>
            {[[-0.06, 0.13, -0.15, 0.07], [0.07, 0.13, -0.05, 0.075], [-0.03, 0.14, 0.06, 0.065], [0.1, 0.08, 0.14, 0.05], [-0.12, 0.06, 0.0, 0.05], [0.0, 0.15, -0.22, 0.055], [-0.07, 0.02, CAT.bl / 2 + 0.03, 0.05], [0.06, -0.01, CAT.bl / 2 + 0.035, 0.055], [0.0, 0.07, CAT.bl / 2 + 0.02, 0.045], [0.13, 0.0, 0.05, 0.045], [-0.13, 0.02, -0.12, 0.045]].map(([x, y, z, r], i) => <Ball key={i} r={(r as number) * soap * (1 + 0.05 * Math.sin(t * 3.5 + i))} p={[x, y, z]} c="#ffffff" rough={0.3} seg={12} />)}
          </group>
          {(() => { const tp = k.tail[k.tail.length - 1]; return <Ball r={0.05 * soap} p={tp} c="#ffffff" rough={0.3} seg={12} />; })()}
        </>
      ) : null}
      {wet ? Array.from({ length: 8 }, (_, i) => {
        const ph = (t * 0.9 + i * 0.37) % 1;
        const sx = [-0.1, 0.09, -0.04, 0.11, 0.0, -0.07, 0.06, 0.02][i], sz = [0.12, -0.08, -0.18, 0.15, 0.02, -0.25, 0.22, -0.12][i];
        return <mesh key={`d${i}`} geometry={geoOf("drip", () => new THREE.SphereGeometry(0.012, 8, 6))} material={plastic("#9ad8ff", { rough: 0.1, emissive: "#9ad8ff", ei: 0.25 })} position={[sx, Math.max(0.01, k.lift * (1 - ph)), sz]} scale={[1, 1.5, 1]} />;
      }) : null}
      {shadow ? <Blob p={[0, 0.003, 0]} sx={0.55} sz={0.75} op={0.5 / (1 + (c.air ?? 0) * 3)} /> : null}
    </group>
  );
};
