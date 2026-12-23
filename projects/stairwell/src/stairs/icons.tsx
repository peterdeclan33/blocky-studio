// 2D icons over heads (? ! sweat tears sparkles hearts), from The Reflection's film.
import React from "react";
import * as THREE from "three";
import type { Cam } from "../engine/core/View";
import type { V3 } from "../blocky/motion";
import { facePoint } from "../library/characters";
import type { Item } from "./staging";

export type Icon = "?" | "!" | "sweat" | "sparkle" | "heart" | "tear";
export type IconOn = [string, Icon, number?];
const pcam = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.05, 500);
const pv = new THREE.Vector3();
/** a world point -> [x px, y px, metres-to-pixels at that depth] in the 1080x1920 frame, or null behind the lens */
const project = (c: Cam, p: V3): [number, number, number] | null => {
  pcam.fov = c.fov;
  pcam.position.set(...c.pos);
  const dir = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]).normalize();
  pcam.up.copy(new THREE.Vector3(0, 1, 0).applyAxisAngle(dir, ((c.roll ?? 0) * Math.PI) / 180));
  pcam.lookAt(...c.look);
  pcam.updateProjectionMatrix();
  pcam.updateMatrixWorld();
  pv.set(...p).applyMatrix4(pcam.matrixWorldInverse);
  const depth = -pv.z;
  if (depth < 0.15) return null;
  pv.set(...p).project(pcam);
  const k = 960 / (depth * Math.tan((c.fov * Math.PI) / 360));
  return [(pv.x + 1) * 540, (1 - pv.y) * 960, k];
};
const Drop: React.FC<{ c: string; w: number }> = ({ c, w }) => (
  <svg width={w} height={w * 1.4} viewBox="0 0 20 28"><path d="M10 1 C10 1 2 13 2 18 A8 8 0 0 0 18 18 C18 13 10 1 10 1 Z" fill={c} stroke="#14202e" strokeWidth="1.6" /><ellipse cx="7" cy="17" rx="2" ry="3.5" fill="#ffffff" opacity="0.7" /></svg>
);
const Star: React.FC<{ w: number; c?: string }> = ({ w, c = "#fff6c8" }) => (
  <svg width={w} height={w} viewBox="0 0 20 20"><path d="M10 0 L12.2 7.8 L20 10 L12.2 12.2 L10 20 L7.8 12.2 L0 10 L7.8 7.8 Z" fill={c} stroke="#5a4210" strokeWidth="0.8" /></svg>
);
const Heart: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w} viewBox="0 0 24 22"><path d="M12 21 C5 15 1 11 1 6.5 A5.5 5.5 0 0 1 12 4.5 A5.5 5.5 0 0 1 23 6.5 C23 11 19 15 12 21 Z" fill="#ff3a5a" stroke="#3a0812" strokeWidth="1.6" /><ellipse cx="7" cy="7" rx="2.2" ry="1.6" fill="#ffffff" opacity="0.6" /></svg>
);
export const IconLayer: React.FC<{ icons?: IconOn[]; stg: { actors: Item[] }; cam: Cam; tau: number; d: number; t: number }> = ({ icons, stg, cam, tau, d, t }) => {
  const list = icons;
  if (!list) return null;
  return (
    <>
      {list.map(([key, kind, at], n) => {
        const a = stg.actors.find((x) => x.key === key);
        if (!a) return null;
        const t0 = (at ?? 0) * d;
        const u = (tau - t0) / 0.22;
        if (u < 0) return null;
        const pop = u >= 1 ? 1 : Math.max(0, 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2));
        const f = facePoint(a.pose, a.s);
        const s = a.s;
        const side = kind === "sweat" ? 0.24 : kind === "tear" ? 0.07 : 0.16;
        const lift = kind === "sweat" ? 0.12 : kind === "tear" ? -0.02 - 0.12 * Math.min(1, (tau - t0) / 0.9) : 0.36;
        const P = project(cam, [f[0] + side * s * Math.cos(a.pose.yaw), f[1] + lift * s, f[2] - side * s * Math.sin(a.pose.yaw)]);
        if (!P) return null;
        const k = P[2], full = Math.min(320, Math.max(40, 0.24 * s * k)), size = full * pop;
        // an icon never leaves the frame
        const free = kind === "tear" || kind === "sweat", x = free ? P[0] : Math.min(1080 - full * 0.6 - 24, Math.max(full * 0.6 + 24, P[0])), y = free ? P[1] : Math.max(full * 0.5 + 40, P[1]);
        const bob = Math.sin(t * 5 + n) * size * 0.05;
        const box = (child: React.ReactNode, w = size) => (
          <div key={n} style={{ position: "absolute", left: x - w / 2, top: y - w / 2 + bob, width: w, height: w, display: "flex", alignItems: "center", justifyContent: "center" }}>{child}</div>
        );
        if (kind === "?" || kind === "!")
          return box(<span style={{ fontFamily: "Poppins", fontWeight: 800, fontSize: size, lineHeight: 1, color: kind === "!" ? "#ff3a3a" : "#ffd23a", WebkitTextStroke: `${size * 0.07}px #140c1c`, paintOrder: "stroke fill", transform: `rotate(${kind === "!" ? 8 : -8}deg)` }}>{kind}</span>);
        if (kind === "sweat") return box(<Drop c="#7ad0ff" w={size * 0.45} />);
        if (kind === "tear") return box(<Drop c="#5ab8ff" w={size * 0.28} />);
        if (kind === "heart") return box(<div style={{ transform: `translateY(${-size * 0.4 * Math.min(1, (tau - t0) / 1.2)}px)` }}><Heart w={size * 0.6} /></div>);
        // sparkles: three stars twinkling round the head
        return (
          <div key={n} style={{ position: "absolute", left: x, top: y + size * 0.2, width: 0, height: 0 }}>
            {[[-0.9, -0.3, 0.5], [0.7, -0.6, 0.38], [0.2, 0.55, 0.3]].map(([dx, dy, sc], m) => {
              const tw = 0.6 + 0.4 * Math.abs(Math.sin(t * 7 + m * 2.1));
              const w2 = size * sc * tw;
              return <div key={m} style={{ position: "absolute", left: dx * size - w2 / 2, top: dy * size - w2 / 2, transform: `rotate(${t * 90 + m * 40}deg)` }}><Star w={w2} /></div>;
            })}
          </div>
        );
      })}
    </>
  );
};

