// Smooth plastic materials (MeshStandardMaterial, low metalness, soft specular): the blocky look has no toon ramp and
// no ink. Bounded caches keyed by value strings (never by Object3D.id), so every tab builds identical objects.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const mats = new Map<string, THREE.MeshStandardMaterial>();
export type PlasticOpts = { rough?: number; flat?: boolean; map?: THREE.Texture; alphaMap?: THREE.Texture; transparent?: boolean; opacity?: number; decal?: boolean; side?: THREE.Side; emissive?: string; ei?: number; tex?: Tex };
/** surface detail drawn by the shader in world metres, so every wall and floor of a kind matches and none is a flat plate */
export type Tex = "grass" | "siding" | "brick" | "shingle" | "slab" | "asphalt" | "ceil" | "panel" | "rib" | "knit" | "denim";
const TEX: Record<Tex, string> = {
  grass: `float a = gn(vW.xz * vec2(34.0, 9.0)) * 0.5 + gn(vW.xz * vec2(11.0, 38.0) + 7.0) * 0.5; float b = gn(vW.xz * 1.7); d = mix(0.5, 1.55, a) * mix(0.78, 1.2, b);`,
  siding: `float r = fract(q.y / 0.24); d = mix(0.62, 1.0, smoothstep(0.0, 0.14, r)) * mix(1.06, 0.92, r) * (0.94 + 0.12 * gn(vec2(q.x * 1.5, floor(q.y / 0.24) * 9.0)));`,
  brick: `float row = floor(q.y / 0.16); vec2 c = vec2(q.x / 0.42 + 0.5 * mod(row, 2.0), q.y / 0.16); vec2 f = fract(c); float m = smoothstep(0.0, 0.05, f.x) * smoothstep(1.0, 0.95, f.x) * smoothstep(0.0, 0.14, f.y) * smoothstep(1.0, 0.86, f.y); d = mix(1.35, 0.8 + 0.4 * gh(floor(c)), m);`,
  shingle: `float row = floor(vW.y / 0.17); vec2 c = vec2((q.x) / 0.34 + 0.5 * mod(row, 2.0), vW.y / 0.17); vec2 f = fract(c); d = (0.72 + 0.6 * gh(floor(c))) * mix(0.5, 1.0, smoothstep(0.0, 0.22, f.y)) * mix(0.7, 1.0, smoothstep(0.0, 0.07, f.x));`,
  slab: `vec2 f = fract(vec2(vW.x / 1.1, vW.z / 1.7 + 0.35)); d = mix(0.55, 1.0, smoothstep(0.0, 0.03, f.x) * smoothstep(1.0, 0.97, f.x)) * (0.86 + 0.28 * gn(vW.xz * 16.0)) * (0.9 + 0.2 * gh(vec2(floor(vW.x / 1.1), 3.0)));`,
  asphalt: `d = 0.72 + 0.4 * gn(vW.xz * 38.0) + 0.25 * gn(vW.xz * 1.3);`,
  ceil: `vec2 f = abs(fract(vW.xz / 0.8) - 0.5); d = mix(0.72, 1.0, smoothstep(0.5, 0.475, max(f.x, f.y)));`,
  panel: `float lo = step(vW.y, 0.98); float f = fract(q.x / 0.2); float bead = mix(0.72, 1.0, smoothstep(0.0, 0.09, f)) * 0.93; float rail = step(0.94, vW.y) * step(vW.y, 1.04); d = mix(1.0, bead, lo); d = mix(d, 1.18, rail); d *= mix(0.6, 1.0, smoothstep(1.04, 1.12, vW.y) + step(vW.y, 1.04));`,
  knit: `vec2 c = vO.xy * 95.0; float fold = gn(vO.xy * vec2(9.0, 4.0) + vO.z * 6.0); d = (0.95 + 0.05 * sin(c.x * 2.2) * sin(c.y * 2.2)) * mix(0.8, 1.1, fold);`,
  denim: `d = (0.94 + 0.06 * sin((vO.x + vO.y + vO.z) * 330.0)) * mix(0.74, 1.16, gn(vO.xy * vec2(7.0, 4.0) + 3.0)) * mix(0.6, 1.0, smoothstep(0.0, 0.006, abs(abs(vO.x) - 0.105)));`,
  rib: `float f = fract(q.x / 0.13); d = mix(0.7, 1.0, smoothstep(0.0, 0.16, f));`,
};
export const plastic = (color: string, o: PlasticOpts = {}) => {
  const key = [color, o.rough ?? 0.5, o.flat ? 1 : 0, o.map?.uuid ?? "", o.alphaMap?.uuid ?? "", o.transparent ? 1 : 0, o.opacity ?? 1, o.decal ? 1 : 0, o.side ?? 0, o.emissive ?? "", o.ei ?? 0, o.tex ?? ""].join("|");
  let m = mats.get(key);
  if (!m) {
    if (mats.size > 400) mats.clear();
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: o.rough ?? 0.5,
      metalness: 0,
      flatShading: o.flat ?? false,
      map: o.map ?? null,
      alphaMap: o.alphaMap ?? null,
      transparent: o.transparent || o.decal || false,
      opacity: o.opacity ?? 1,
      depthWrite: !(o.transparent || o.decal),
      side: o.side ?? THREE.FrontSide,
      emissive: o.emissive ?? "#000000",
      emissiveIntensity: o.ei ?? 0,
    });
    if (o.tex) {
      const code = TEX[o.tex];
      m.customProgramCacheKey = () => `tex:${o.tex}`;
      m.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW; varying vec3 vWN; varying vec3 vO;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvO = position; vW = (modelMatrix * vec4(position, 1.0)).xyz; vWN = mat3(modelMatrix) * normal;");
        sh.fragmentShader = sh.fragmentShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vW; varying vec3 vWN; varying vec3 vO; float gD;\nfloat gh(vec2 p) { return fract(sin(dot(floor(p + 0.5), vec2(127.1, 311.7))) * 43758.5453); }\nfloat gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gh(i), gh(i + vec2(1, 0)), f.x), mix(gh(i + vec2(0, 1)), gh(i + vec2(1, 1)), f.x), f.y); }")
          .replace("#include <map_fragment>", `#include <map_fragment>\n{ vec2 q = abs(vWN.x) > abs(vWN.z) ? vec2(vW.z, vW.y) : vec2(vW.x, vW.y); float d = 1.0; ${code} float far = smoothstep(26.0, 9.0, length(vViewPosition)); diffuseColor.rgb *= mix(1.0, d, far); gD = mix(1.0, d, far); }`)
          .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1); float amp = ${o.tex === "knit" || o.tex === "denim" ? "0.004" : "0.022"}; vec3 gr = sign(det) * (clamp(dFdx(gD), -0.5, 0.5) * r1 + clamp(dFdy(gD), -0.5, 0.5) * r2) * amp; normal = normalize(abs(det) * normal - gr); }`);
      };
    }
    if (o.decal) {
      // decals sit >= 4 mm proud AND pull forward in depth: never z-fight with the surface under them
      m.polygonOffset = true;
      m.polygonOffsetFactor = -2;
      m.polygonOffsetUnits = -2;
    }
    mats.set(key, m);
  }
  return m;
};

const geos = new Map<string, THREE.BufferGeometry>();
export const geoOf = (key: string, make: () => THREE.BufferGeometry) => {
  let g = geos.get(key);
  if (!g) {
    if (geos.size > 400) geos.clear();
    g = make();
    geos.set(key, g);
  }
  return g;
};
/** a box with softly rounded edges (plastic parts catch a highlight on the edge) */
export const rbox = (w: number, h: number, d: number, r: number) =>
  geoOf(`rb${w.toFixed(4)}|${h.toFixed(4)}|${d.toFixed(4)}|${r.toFixed(4)}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4)));

const texs = new Map<string, THREE.CanvasTexture>();
/** a cached canvas texture (drawn once per key) */
export const canvasTexture = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, srgb = true) => {
  let t = texs.get(key);
  if (!t) {
    if (texs.size > 120) texs.clear();
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!, w, h);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 8;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    texs.set(key, t);
  }
  return t;
};
