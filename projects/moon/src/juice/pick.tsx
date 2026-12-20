// Props of "The Cat Picked Me" (our own designs): the tuna can, the mayor's fish hat, LeBron's suitcase, the catnip
// cloud. Pure functions of their props.
import React from "react";
import type { V3 } from "../blocky/motion";
import { Ball, Bx, Cyl } from "./parts";

/** a can of tuna: short silver tin, a blue label with a pink fish, the lid peeled back when open */
export const Tuna: React.FC<{ p?: V3; r?: V3; s?: number; open?: boolean }> = ({ p = [0, 0, 0], r, s = 1, open = true }) => (
  <group position={p} rotation={r} scale={s}>
    <Cyl r={0.085} h={0.06} p={[0, 0.03, 0]} c="#c8ccd4" rough={0.25} seg={20} />
    <Cyl r={0.087} h={0.036} p={[0, 0.03, 0]} c="#2a6ad8" seg={20} />
    <Ball r={0.03} p={[0, 0.03, 0.084]} s={[1.4, 0.8, 0.25]} c="#ff8aa0" e={0.1} />
    {open ? <Cyl r={0.078} h={0.008} p={[0, 0.062, 0]} c="#f0b8a0" seg={20} /> : <Cyl r={0.08} h={0.006} p={[0, 0.062, 0]} c="#dde0e6" rough={0.2} seg={20} />}
    {open ? <Cyl r={0.082} h={0.004} p={[0, 0.1, -0.07]} rot={[-1.1, 0, 0]} c="#dde0e6" rough={0.2} seg={20} /> : null}
  </group>
);

/** a whole fish, orange with a tail fin and a big eye (worn on top of a hat, or held) */
export const Fish: React.FC<{ p?: V3; r?: V3; s?: number; wig?: number }> = ({ p = [0, 0, 0], r, s = 1, wig = 0 }) => (
  <group position={p} rotation={r} scale={s}>
    <Ball r={0.12} p={[0, 0, 0]} s={[1.7, 0.85, 0.55]} c="#ff8a2a" rough={0.4} />
    <group position={[-0.2, 0, 0]} rotation={[0, wig, 0]}>
      <Bx s={[0.12, 0.16, 0.025]} p={[-0.05, 0, 0]} r={[0, 0, 0.0]} c="#ff6a1a" round={0.01} />
    </group>
    <Bx s={[0.08, 0.06, 0.02]} p={[0.0, 0.1, 0]} c="#ff6a1a" round={0.008} />
    {[1, -1].map((k) => (
      <group key={k}>
        <Ball r={0.032} p={[0.12, 0.025, 0.055 * k]} c="#ffffff" s={[1, 1, 0.5]} />
        <Ball r={0.016} p={[0.13, 0.025, 0.066 * k]} c="#140c1c" s={[1, 1, 0.5]} />
      </group>
    ))}
    <Ball r={0.02} p={[0.2, -0.02, 0]} c="#e0502a" s={[0.6, 1, 1.2]} />
  </group>
);

/** LeBron's old suitcase: red with a white 23 stripe, a black handle on top, two brass clasps */
export const Suitcase: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p = [0, 0, 0], r, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <Bx s={[0.52, 0.38, 0.16]} p={[0, 0.19, 0]} c="#c8302a" round={0.03} />
    <Bx s={[0.08, 0.385, 0.165]} p={[0, 0.19, 0]} c="#f4ecd8" round={0.01} />
    <Bx s={[0.16, 0.025, 0.03]} p={[0, 0.41, 0]} c="#1a1a22" round={0.008} />
    <Bx s={[0.025, 0.04, 0.03]} p={[-0.07, 0.39, 0]} c="#1a1a22" round={0.006} />
    <Bx s={[0.025, 0.04, 0.03]} p={[0.07, 0.39, 0]} c="#1a1a22" round={0.006} />
    {[-0.17, 0.17].map((x) => <Bx key={x} s={[0.04, 0.03, 0.17]} p={[x, 0.33, 0]} c="#d8b040" rough={0.3} round={0.006} />)}
  </group>
);

/** a puff of green catnip flecks around a point; u 0..1 over its life */
export const Catnip: React.FC<{ c: V3; u: number; n?: number }> = ({ c, u, n = 10 }) => {
  if (u <= 0 || u >= 1) return null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = i * 2.39996;
        const rr = 0.08 + 0.28 * u * (0.6 + 0.4 * Math.sin(i * 1.7));
        const k = Math.sin(u * Math.PI) * (0.7 + 0.3 * Math.cos(i));
        return <Bx key={i} s={[0.035 * k, 0.012 * k, 0.025 * k]} p={[c[0] + Math.cos(a) * rr, c[1] + 0.12 * u + Math.sin(a * 1.3) * rr * 0.6, c[2] + Math.sin(a) * rr * 0.5]} r={[a, a * 1.3, 0]} c={i % 3 ? "#5ad04a" : "#9ae86a"} e={0.6} cast={false} />;
      })}
    </>
  );
};
