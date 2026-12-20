// "I Got the Moon": the claw machine, the giant sky claw, the moon (a pet with a face), the bathtub shark, the tornado
// on a leash, the vegan T-rex, cheese and lettuce. Our own blocky designs; every prop is a pure function of its props.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../blocky/motion";
import { geoOf, plastic } from "../blocky/mat";
import { textTex } from "../library/props";
import { Ball, Bx, Cyl } from "../juice/parts";

const glassMat = () => plastic("#bfe4ff", { rough: 0.05, transparent: true, opacity: 0.16, emissive: "#9fd0ff", ei: 0.05 });

// ------------------------------------------------------------------ plush pets (the prizes)
const PLUSH: [string, string, "dog" | "cat" | "bun"][] = [["#e8b070", "#a8703a", "dog"], ["#f4f0e8", "#ff9aa8", "cat"], ["#ffffff", "#ff7ab0", "bun"], ["#8e939c", "#5c616b", "cat"], ["#c8803a", "#6a3a1a", "dog"], ["#ffd0e0", "#ff5a8a", "bun"]];
export const Plush: React.FC<{ p: V3; i: number; s?: number; r?: number }> = ({ p, i, s = 1, r = 0 }) => {
  const [c, e, k] = PLUSH[i % PLUSH.length];
  return (
    <group position={p} rotation={[0, r, 0]} scale={s}>
      <Bx s={[0.16, 0.13, 0.13]} p={[0, 0.065, 0]} c={c} round={0.04} rough={0.9} />
      <Bx s={[0.15, 0.13, 0.12]} p={[0, 0.18, 0.02]} c={c} round={0.04} rough={0.9} />
      {k === "bun" ? [-0.035, 0.035].map((x) => <Bx key={x} s={[0.035, 0.12, 0.025]} p={[x, 0.29, 0.02]} c={c} round={0.012} rough={0.9} />) : null}
      {k === "cat" ? [-0.045, 0.045].map((x) => <Bx key={x} s={[0.04, 0.045, 0.025]} p={[x, 0.26, 0.02]} r={[0, 0, x > 0 ? -0.3 : 0.3]} c={c} round={0.01} rough={0.9} />) : null}
      {k === "dog" ? [-0.08, 0.08].map((x) => <Bx key={x} s={[0.03, 0.08, 0.06]} p={[x, 0.17, 0.02]} c={e} round={0.012} rough={0.9} />) : null}
      {[-0.032, 0.032].map((x) => <Ball key={x} r={0.014} p={[x, 0.19, 0.082]} c="#140c1c" />)}
      <Ball r={0.012} p={[0, 0.165, 0.085]} c={e} />
      {k === "bun" ? <Bx s={[0.07, 0.03, 0.02]} p={[0, 0.125, 0.07]} c="#3a6ad8" round={0.008} /> : null}
    </group>
  );
};

// ------------------------------------------------------------------ the claw (any size)
/** a three-prong claw; open 0..1; cable = length of the cable above the hub (m, before scale) */
export const Claw: React.FC<{ p: V3; s?: number; open?: number; cable?: number; spin?: number; glow?: number }> = ({ p, s = 1, open = 0.6, cable = 0.6, spin = 0, glow = 0 }) => (
  <group position={p} scale={s} rotation={[0, spin, 0]}>
    <Cyl r={0.012} h={cable} p={[0, 0.1 + cable / 2, 0]} c="#c8ccd4" rough={0.25} seg={8} />
    <Cyl r={0.07} r2={0.09} h={0.1} p={[0, 0.07, 0]} c="#d8dce4" rough={0.2} e={glow} />
    <Cyl r={0.05} h={0.03} p={[0, 0.005, 0]} c="#ff3a6a" e={0.4 + glow} />
    {[0, 1, 2].map((k) => {
      const a = (k / 3) * Math.PI * 2;
      const o = 0.25 + 0.65 * open;
      return (
        <group key={k} rotation={[0, a, 0]}>
          <group position={[0, 0.0, 0.06]} rotation={[o, 0, 0]}>
            <Bx s={[0.03, 0.025, 0.15]} p={[0, 0, 0.07]} c="#d8dce4" rough={0.2} round={0.008} />
            <group position={[0, 0, 0.14]} rotation={[-1.3, 0, 0]}>
              <Bx s={[0.03, 0.025, 0.12]} p={[0, 0, 0.055]} c="#d8dce4" rough={0.2} round={0.008} />
            </group>
          </group>
        </group>
      );
    })}
  </group>
);

// ------------------------------------------------------------------ the claw machine
export const CM = { w: 1.25, base: 0.9, glass: 1.25, top: 0.42 };
/** the town's claw machine. claw = hub position inside, relative to the machine's floor centre; screen = text on the
 * little screen; roof = 0..1 the top blown open (the claw went up through it) */
export const ClawMachine: React.FC<{ p: V3; yaw?: number; claw?: V3; open?: number; showClaw?: boolean; screen?: string; screenRed?: boolean; roof?: number; t: number; prizes?: boolean }> = ({ p, yaw = 0, claw = [0, 1.75, 0], open = 0.6, showClaw = true, screen = "1 COIN", screenRed = false, roof = 0, t, prizes = true }) => {
  const { w, base, glass, top } = CM;
  const y1 = base + glass;
  const blink = 0.6 + 0.4 * Math.sin(t * 6);
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      {/* cabinet */}
      <Bx s={[w, base, w]} p={[0, base / 2, 0]} c="#e8302a" round={0.04} />
      <Bx s={[w + 0.02, 0.06, w + 0.02]} p={[0, base - 0.03, 0]} c="#ffd23a" round={0.02} />
      <Bx s={[0.5, 0.26, 0.04]} p={[0, 0.25, w / 2 + 0.01]} c="#ffd23a" round={0.02} />
      <mesh geometry={geoOf("cmPrize2", () => new THREE.PlaneGeometry(0.42, 0.2))} material={plastic("#ffffff", { decal: true, map: textTex("cmPrizeTxt", ["PRIZE"], { w: 256, h: 140, bg: "#1a1030", fg: "#ffd23a" }) })} position={[0, 0.25, w / 2 + 0.032]} />
      {/* control panel: joystick, button, coin slot, screen */}
      <Bx s={[w * 0.9, 0.08, 0.3]} p={[0, base - 0.08, w / 2 + 0.12]} r={[0.25, 0, 0]} c="#2a2a3a" round={0.02} />
      <Cyl r={0.012} h={0.12} p={[-0.25, base + 0.0, w / 2 + 0.14]} c="#1a1a22" />
      <Ball r={0.035} p={[-0.25, base + 0.07, w / 2 + 0.14]} c="#ff3a2a" e={0.3} />
      <Cyl r={0.05} h={0.03} p={[0.2, base - 0.03, w / 2 + 0.14]} c="#3ad06a" e={0.4 * blink} />
      <Bx s={[0.05, 0.11, 0.02]} p={[0.43, 0.6, w / 2 + 0.012]} c="#1a1a22" round={0.005} />
      <Bx s={[0.012, 0.07, 0.01]} p={[0.43, 0.6, w / 2 + 0.024]} c="#ffd23a" e={0.6} round={0.003} />
      <mesh geometry={geoOf("cmScreenBox", () => new THREE.BoxGeometry(0.46, 0.16, 0.02))} material={plastic("#0a0a14", { rough: 0.3 })} position={[0, 0.6, w / 2 + 0.012]} />
      <mesh geometry={geoOf("cmScreen", () => new THREE.PlaneGeometry(0.44, 0.14))} material={plastic("#ffffff", { decal: true, emissive: screenRed ? "#ff3a3a" : "#5affc8", ei: 0.12, map: textTex(`cmScr|${screen}|${screenRed}`, [screen], { w: 512, h: 160, bg: screenRed ? "#3a0608" : "#06203a", fg: screenRed ? "#ff3a3a" : "#5affc8" }) })} position={[0, 0.6, w / 2 + 0.024]} />
      {/* glass box: four panes and corner posts */}
      {[[0, w / 2], [0, -w / 2]].map(([x, z], i) => <mesh key={`g${i}`} geometry={geoOf("cmPaneZ", () => new THREE.PlaneGeometry(w - 0.06, glass))} material={glassMat()} position={[x, base + glass / 2, z]} renderOrder={3} />)}
      {[[w / 2, 0], [-w / 2, 0]].map(([x, z], i) => <mesh key={`h${i}`} geometry={geoOf("cmPaneX", () => new THREE.PlaneGeometry(w - 0.06, glass))} material={glassMat()} position={[x, base + glass / 2, z]} rotation={[0, Math.PI / 2, 0]} renderOrder={3} />)}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <Bx key={`p${i}`} s={[0.05, glass, 0.05]} p={[(a * w) / 2, base + glass / 2, (b * w) / 2]} c="#ffd23a" round={0.015} />)}
      {/* streaks so the glass reads */}
      <mesh geometry={geoOf("cmStreak", () => new THREE.PlaneGeometry(0.05, glass * 0.8))} material={plastic("#ffffff", { transparent: true, opacity: 0.35, emissive: "#ffffff", ei: 0.3 })} position={[-0.3, base + glass / 2, w / 2 + 0.004]} rotation={[0, 0, 0.15]} renderOrder={4} />
      {/* prizes heaped on the floor of the glass box */}
      {prizes ? Array.from({ length: 14 }, (_, i) => {
        const x = -0.42 + (i % 5) * 0.21 + 0.03 * Math.sin(i * 2.1), z = -0.38 + Math.floor(i / 5) * 0.3 + 0.04 * Math.cos(i), h = base + 0.02 + (i % 3) * 0.05;
        return <Plush key={i} p={[x, h, z]} i={i} s={1.1} r={0.6 * Math.sin(i * 1.7)} />;
      }) : null}
      {/* top box with the marquee */}
      {roof < 0.5 ? (
        <group>
          <Bx s={[w + 0.06, top, w + 0.06]} p={[0, y1 + top / 2, 0]} c="#e8302a" round={0.04} />
          <mesh geometry={geoOf("cmMarq", () => new THREE.PlaneGeometry(w * 0.86, top * 0.7))} material={plastic("#ffffff", { decal: true, emissive: "#ffd23a", ei: 0.1, map: textTex("cmMarqTxt", ["CLAW"], { w: 512, h: 170, bg: "#ffd23a", fg: "#e8302a" }) })} position={[0, y1 + top / 2, w / 2 + 0.034]} />
          {Array.from({ length: 10 }, (_, i) => <Ball key={i} r={0.022} p={[-w / 2 + 0.06 + i * ((w - 0.12) / 9), y1 + top - 0.03, w / 2 + 0.035]} c={i % 2 ? "#ffffff" : "#ffd23a"} e={(i % 2 ? blink : 1.6 - blink) * 1.5} />)}
        </group>
      ) : (
        <group>
          {/* blown open: the top in pieces, flung up and out */}
          {[[-0.4, 0.3, 0.2, 0.6], [0.35, 0.5, -0.2, -0.8], [0.0, 0.8, 0.35, 1.2], [-0.2, 0.6, -0.4, 2.0]].map(([x, y, z, r], i) => (
            <Bx key={i} s={[0.45, 0.1, 0.4]} p={[x * (1 + roof), y1 + y * roof * 1.5, z * (1 + roof)]} r={[r * roof, r, r * 0.5 * roof]} c="#e8302a" round={0.02} />
          ))}
        </group>
      )}
      {/* the gantry and the claw */}
      {roof < 0.5 ? <Bx s={[w - 0.1, 0.04, 0.06]} p={[0, y1 - 0.06, claw[2]]} c="#8a8ea0" round={0.01} /> : null}
      {showClaw ? <Claw p={claw} open={open} cable={Math.max(0.05, y1 - 0.06 - claw[1] - 0.1)} /> : null}
    </group>
  );
};

// ------------------------------------------------------------------ the moon (a pet)
export type MoonFace = "calm" | "wow" | "happy" | "chew" | "love" | "sleepy" | "sad";
const CRATERS: [number, number, number][] = [[0.6, 0.5, 0.16], [-0.55, 0.35, 0.12], [0.2, -0.55, 0.14], [-0.3, -0.6, 0.1], [0.75, -0.15, 0.09], [-0.8, -0.1, 0.13], [0.1, 0.85, 0.1], [-0.45, 0.8, 0.08], [0.9, 0.35, 0.07], [-0.2, 0.1, 0.06]];
/** the moon: r = radius; face on +z; glow scales its emission; polish (0..1) brightens one crater; hop bobs it */
export const Moon: React.FC<{ p: V3; r?: number; face?: MoonFace; glow?: number; yaw?: number; t: number; blush?: number; mouth?: number; light?: boolean }> = ({ p, r = 1.5, face = "calm", glow = 1, yaw = 0, t, blush = 0, mouth = 0, light = true }) => {
  const ink = "#3a2e3a";
  const eyeH = face === "sleepy" ? 0.25 : face === "happy" || face === "love" ? 0.35 : 1;
  const ey = 0.18, ex = 0.32;
  const breath = 1 + 0.015 * Math.sin(t * 2.2);
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={[r * breath, r * breath, r * breath]}>
      <mesh geometry={geoOf("moonBall", () => new THREE.SphereGeometry(1, 48, 32))} material={plastic("#f6efcf", { rough: 0.85, emissive: "#fff1c0", ei: 0.55 * glow })} castShadow receiveShadow />
      {CRATERS.map(([x, y, cr], i) => {
        const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
        const n = new THREE.Vector3(x, y, i % 3 === 2 ? -z : z).normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
        const e = new THREE.Euler().setFromQuaternion(q);
        return <mesh key={i} geometry={geoOf("crater", () => new THREE.SphereGeometry(1, 16, 10))} material={plastic("#d9cfa6", { rough: 0.95, emissive: "#e8dcae", ei: 0.25 * glow })} position={[n.x * 0.97, n.y * 0.97, n.z * 0.97]} rotation={[e.x, e.y, e.z]} scale={[cr, cr, 0.06]} />;
      })}
      {/* face (on the front, between the craters) */}
      <group position={[0, -0.02, 0]}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * ex, ey, Math.sqrt(1 - ex * ex - ey * ey) + 0.005]}>
            <mesh geometry={geoOf("moonEye", () => new THREE.SphereGeometry(0.1, 16, 10))} material={plastic(ink, { rough: 0.4 })} scale={[face === "wow" ? 1.25 : 1, eyeH * (face === "wow" ? 1.35 : 1.15), 0.35]} />
            {eyeH > 0.5 ? <Ball r={0.03} p={[-0.03 * s, 0.04, 0.03]} c="#ffffff" e={1} /> : null}
          </group>
        ))}
        {face === "love" || blush > 0
          ? [-1, 1].map((s) => <mesh key={`b${s}`} geometry={geoOf("moonBlush", () => new THREE.SphereGeometry(0.09, 16, 10))} material={plastic("#ff8aa8", { rough: 0.6, transparent: true, opacity: 0.8 * Math.max(blush, face === "love" ? 1 : 0) })} position={[s * 0.5, -0.02, Math.sqrt(1 - 0.25 - 0.0004) + 0.01]} scale={[1.2, 0.6, 0.3]} />)
          : null}
        {/* mouth */}
        {face === "wow" || face === "chew" || mouth > 0 ? (
          <mesh geometry={geoOf("moonO", () => new THREE.SphereGeometry(0.1, 16, 10))} material={plastic("#7a2a3a", { rough: 0.5 })} position={[0, -0.2, Math.sqrt(1 - 0.04) + 0.005]} scale={[face === "chew" ? 1.3 : 1, (face === "chew" ? 0.3 + 0.7 * Math.abs(Math.sin(t * 12)) : 1.2) * (mouth > 0 ? 0.5 + mouth : 1), 0.3]} />
        ) : (
          <mesh geometry={geoOf("moonSmile", () => new THREE.TorusGeometry(0.14, 0.022, 8, 20, Math.PI))} material={plastic(ink, { rough: 0.4 })} position={[0, face === "sad" ? -0.3 : -0.14, Math.sqrt(1 - 0.04) + 0.01]} rotation={[0, 0, face === "sad" ? 0 : Math.PI]} scale={[1, face === "calm" ? 0.6 : 1, 1]} />
        )}
      </group>
      {light ? <pointLight color="#fff0c8" intensity={6 * glow} distance={9} decay={1.6} /> : null}
    </group>
  );
};

// ------------------------------------------------------------------ the bathtub shark
export const Shark: React.FC<{ p: V3; yaw?: number; s?: number; bite?: number; t: number }> = ({ p, yaw = 0, s = 1, bite = 0, t }) => {
  const sway = 0.12 * Math.sin(t * 3);
  return (
    <group position={p} rotation={[0, yaw + sway * 0.3, 0]} scale={s}>
      <Ball r={0.5} p={[0, 0, 0]} s={[0.55, 0.42, 1]} c="#6f8098" rough={0.4} />
      <Ball r={0.48} p={[0, -0.06, 0.04]} s={[0.5, 0.3, 0.92]} c="#eef2f6" rough={0.5} />
      <Bx s={[0.06, 0.32, 0.28]} p={[0, 0.3, -0.05]} r={[-0.45, 0, 0]} c="#6f8098" round={0.03} />
      <group position={[0, 0.02, -0.5]} rotation={[0, sway, 0]}>
        <Bx s={[0.05, 0.34, 0.2]} p={[0, 0.08, -0.12]} r={[0.5, 0, 0]} c="#6f8098" round={0.03} />
        <Bx s={[0.05, 0.22, 0.16]} p={[0, -0.1, -0.1]} r={[-0.6, 0, 0]} c="#6f8098" round={0.03} />
      </group>
      {[-1, 1].map((k) => <Bx key={k} s={[0.26, 0.04, 0.14]} p={[k * 0.26, -0.12, 0.1]} r={[0, 0, k * -0.4]} c="#6f8098" round={0.02} />)}
      {[-1, 1].map((k) => <group key={`e${k}`}><Ball r={0.05} p={[k * 0.19, 0.08, 0.36]} c="#ffffff" /><Ball r={0.03} p={[k * 0.2, 0.08, 0.4]} c="#140c1c" /></group>)}
      {/* the jaw: opens with bite */}
      <group position={[0, -0.08, 0.36]} rotation={[0.45 * bite, 0, 0]}>
        <Bx s={[0.34, 0.06, 0.2]} p={[0, -0.04, 0.06]} c="#eef2f6" round={0.02} />
        {[-0.12, -0.04, 0.04, 0.12].map((x) => <mesh key={x} geometry={geoOf("tooth", () => new THREE.ConeGeometry(0.025, 0.06, 4))} material={plastic("#ffffff")} position={[x, 0.01, 0.14]} />)}
      </group>
      {[-0.12, -0.04, 0.04, 0.12].map((x) => <mesh key={`u${x}`} geometry={geoOf("tooth", () => new THREE.ConeGeometry(0.025, 0.06, 4))} material={plastic("#ffffff")} position={[x, -0.06, 0.48]} rotation={[Math.PI, 0, 0]} />)}
      <Bx s={[0.3, 0.05, 0.03]} p={[0, -0.03, 0.47]} c="#7a2a3a" round={0.01} />
    </group>
  );
};

// ------------------------------------------------------------------ the tornado on a leash
export const Tornado: React.FC<{ p: V3; s?: number; t: number; wild?: number }> = ({ p, s = 1, t, wild = 0 }) => {
  const n = 9;
  return (
    <group position={p} scale={s}>
      {Array.from({ length: n }, (_, i) => {
        const u = i / (n - 1);
        const r = 0.08 + 0.55 * u * u + 0.05;
        const wob = (0.06 + 0.12 * wild) * Math.sin(t * 5 + i * 0.9);
        return (
          <group key={i} position={[wob, 0.1 + u * 1.9, wob * 0.5]} rotation={[0, t * (9 - i * 0.4), 0]}>
            <mesh geometry={geoOf(`twist${i}`, () => new THREE.CylinderGeometry(r * 1.12, r, 0.24, 14, 1, true))} material={plastic(i % 2 ? "#9aa4b4" : "#b8c0cc", { rough: 0.9, transparent: true, opacity: 0.72, side: THREE.DoubleSide })} renderOrder={2} />
            <Bx s={[r * 0.5, 0.04, 0.04]} p={[r, 0, 0]} c="#e8ecf2" round={0.01} cast={false} />
          </group>
        );
      })}
      {/* debris orbiting */}
      {Array.from({ length: 6 + Math.round(6 * wild) }, (_, i) => {
        const a = t * (4 + (i % 3)) + i * 1.3, h = 0.4 + (i % 5) * 0.35, rr = 0.35 + h * 0.3 + 0.3 * wild;
        const col = ["#c8803a", "#3fae4a", "#e8402a", "#f4f0e8", "#3a6ad8", "#ffd23a"][i % 6];
        return <Bx key={`d${i}`} s={[0.08 + 0.05 * (i % 2), 0.05, 0.07]} p={[Math.cos(a) * rr, h, Math.sin(a) * rr]} r={[a, a * 1.3, 0]} c={col} round={0.01} />;
      })}
      {/* the collar where the leash clips on */}
      <mesh geometry={geoOf("tCollar", () => new THREE.TorusGeometry(0.12, 0.025, 8, 24))} material={plastic("#ff3a6a")} position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
};
/** a straight leash from a to b (with a slight sag) */
export const Leash: React.FC<{ a: V3; b: V3; c?: string }> = ({ a, b, c = "#ff3a6a" }) => {
  const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.08, (a[2] + b[2]) / 2];
  const seg = (p: V3, q: V3, k: number) => {
    const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    const L = d.length();
    const qn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    const e = new THREE.Euler().setFromQuaternion(qn);
    return <mesh key={k} geometry={geoOf("leash", () => new THREE.CylinderGeometry(0.012, 0.012, 1, 6))} material={plastic(c)} position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]} rotation={[e.x, e.y, e.z]} scale={[1, L, 1]} />;
  };
  return <>{seg(a, m, 0)}{seg(m, b, 1)}</>;
};

// ------------------------------------------------------------------ the vegan T-rex
/** about 2.6 m tall at s = 1, facing +z. jaw 0..1 open; chew bobs the jaw; head pitch/yaw; duck lowers it */
export const TRex: React.FC<{ p: V3; yaw?: number; s?: number; jaw?: number; chew?: number; headPitch?: number; headYaw?: number; duck?: number; t: number; lettuce?: boolean }> = ({ p, yaw = 0, s = 1, jaw = 0, chew = 0, headPitch = 0, headYaw = 0, duck = 0, t, lettuce = false }) => {
  const G = "#4aa83a", D = "#3a8a2e", B = "#cfe08a";
  const step = 0.04 * Math.sin(t * 3);
  const j = Math.max(jaw, chew * (0.3 + 0.3 * Math.sin(t * 14)));
  return (
    <group position={p} rotation={[0, yaw, 0]} scale={s}>
      {/* legs */}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.28, 0.95 - duck * 0.25, -0.1]} rotation={[k * step, 0, 0]}>
          <Bx s={[0.3, 0.6, 0.42]} p={[0, -0.25, 0]} c={G} round={0.06} />
          <Bx s={[0.2, 0.45, 0.22]} p={[0, -0.7, -0.05]} c={G} round={0.05} />
          <Bx s={[0.26, 0.1, 0.4]} p={[0, -0.9, 0.06]} c={D} round={0.03} />
        </group>
      ))}
      {/* body + belly + tail */}
      <group position={[0, 1.3 - duck * 0.35, 0]} rotation={[0.25 + 0.15 * duck, 0, 0]}>
        <Bx s={[0.8, 0.85, 1.1]} p={[0, 0, 0]} c={G} round={0.12} />
        <Bx s={[0.6, 0.6, 0.1]} p={[0, -0.05, 0.53]} c={B} round={0.05} />
        {[0, 1, 2, 3].map((i) => <Bx key={i} s={[0.6 - i * 0.12, 0.55 - i * 0.1, 0.5]} p={[0.12 * Math.sin(t * 2 + i) * i * 0.3, -0.1 - i * 0.12, -0.75 - i * 0.42]} c={G} round={0.06} />)}
        {[0, 1, 2, 3, 4].map((i) => <Bx key={`sp${i}`} s={[0.06, 0.14, 0.14]} p={[0, 0.48 - i * 0.04, 0.3 - i * 0.35]} r={[0.6, 0, 0]} c={D} round={0.02} />)}
        {/* tiny arms */}
        {[-1, 1].map((k) => (
          <group key={`a${k}`} position={[k * 0.38, -0.05, 0.45]} rotation={[0.9 + 0.2 * Math.sin(t * 4 + k), 0, 0]}>
            <Bx s={[0.08, 0.22, 0.08]} p={[0, -0.1, 0]} c={G} round={0.03} />
            <Bx s={[0.1, 0.06, 0.08]} p={[0, -0.22, 0.03]} c={D} round={0.02} />
          </group>
        ))}
        {/* neck + head */}
        <group position={[0, 0.45, 0.45]} rotation={[-0.4 + headPitch + 0.4 * duck, headYaw, 0]}>
          <Bx s={[0.45, 0.6, 0.45]} p={[0, 0.25, 0.05]} c={G} round={0.08} />
          <group position={[0, 0.62, 0.2]}>
            <Bx s={[0.62, 0.42, 0.8]} p={[0, 0.06, 0.2]} c={G} round={0.1} />
            <Bx s={[0.66, 0.08, 0.06]} p={[0, 0.3, 0.05]} c={D} round={0.02} />
            {[-1, 1].map((k) => <group key={`e${k}`}><Ball r={0.075} p={[k * 0.3, 0.15, 0.25]} c="#ffffff" /><Ball r={0.04} p={[k * 0.34, 0.15, 0.28]} c="#140c1c" /><Bx s={[0.12, 0.03, 0.1]} p={[k * 0.3, 0.25, 0.25]} r={[0, 0, k * 0.3]} c={D} round={0.01} /></group>)}
            {[-1, 1].map((k) => <Ball key={`n${k}`} r={0.025} p={[k * 0.1, 0.14, 0.61]} c="#1a3a14" />)}
            {/* upper teeth */}
            {[-0.22, -0.11, 0, 0.11, 0.22].map((x) => <mesh key={x} geometry={geoOf("rexTooth", () => new THREE.ConeGeometry(0.03, 0.08, 4))} material={plastic("#fffbe8")} position={[x, -0.18, 0.5]} rotation={[Math.PI, 0, 0]} />)}
            {/* jaw */}
            <group position={[0, -0.14, -0.1]} rotation={[0.6 * j, 0, 0]}>
              <Bx s={[0.56, 0.14, 0.72]} p={[0, -0.06, 0.32]} c={G} round={0.06} />
              <Bx s={[0.48, 0.04, 0.6]} p={[0, 0.02, 0.32]} c="#c84a5a" round={0.02} />
              {[-0.2, -0.07, 0.07, 0.2].map((x) => <mesh key={x} geometry={geoOf("rexTooth", () => new THREE.ConeGeometry(0.03, 0.08, 4))} material={plastic("#fffbe8")} position={[x, 0.04, 0.62]} />)}
              {lettuce ? <Lettuce p={[0.05, 0.06, 0.62]} s={1.1} /> : null}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
export const Lettuce: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    {[0, 1, 2, 3, 4].map((i) => <Ball key={i} r={0.07} p={[0.04 * Math.cos(i * 1.3), 0.02 * i, 0.04 * Math.sin(i * 1.3)]} s={[1.3, 0.5, 1.1]} c={i % 2 ? "#7ad04a" : "#5ab83a"} rough={0.7} />)}
  </group>
);

// ------------------------------------------------------------------ cheese
export const Cheese: React.FC<{ p: V3; r?: V3; s?: number; bitten?: number }> = ({ p, r, s = 1, bitten = 0 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh geometry={geoOf("cheese", () => { const g = new THREE.CylinderGeometry(0.16, 0.16, 0.1, 3, 1, false, 0, Math.PI / 3); return g; })} material={plastic("#ffcc33", { rough: 0.6 })} position={[0, 0.05, 0]} scale={[1 - 0.5 * bitten, 1, 1 - 0.5 * bitten]} castShadow />
    {[[0.05, 0.08, 0.06], [0.09, 0.03, 0.03]].map(([x, y, z], i) => <Ball key={i} r={0.015} p={[x, y, z]} c="#d8a020" />)}
  </group>
);
