// SET — the sleeping Giant: a huge blocky head resting chin-down at the foot of a grassy hill, as if a blanket were
// pulled up to his chin. The hill rises behind him (his back, with a flat top where the town stands) and into two
// shoulders either side of his head. A round pond lies beside his head on the right (his ear). Trees and a moon.
// The head itself is an actor (character "giant", headOnly, scale S); this set builds everything else.
// Layout (studs): the head stands on the ground centred at x = 0, z = 0, facing +Z; it is 1.2 S tall and 1.2 S wide.
// To place the head:  { "character": "giant", "pos": [0, 0], "lift": -3.96 * S, "scale": S, "headOnly": true, "blink": false }
// The town's flat top is at y = plateau, behind the head (z from -bank[1] to -tail[0]). Stand someone on it with
// "lift": hillHeight(x, z). The pond is at pond.pos on the ground.
import * as THREE from "three";
import { rng } from "../core/rng";
import { noiseCanvas } from "../tex/textures";
import { groundRelief } from "../tex/relief";

export type GiantHillParams = {
  S: number; plateau: number; bank: [number, number]; tail: [number, number]; halfWidth: [number, number];
  shoulder: { height: number; x: number; width: number };
  grass: string; grassDark: string; hillGrass: string; hillGrassDark: string;
  houses: { count: number; wall: string; roof: string; window: string; lit: number; seed: number } | null;
  trees: number; pond: { pos: [number, number]; radius: number; color: string; glint: string } | null;
  moon: { pos: [number, number, number]; size: number; color: string } | null;
  /** houses tilt by up to this many degrees (the town sliding as he rolls) */
  tilt: number;
  /** an open town square on the hilltop with no houses or trees (for scenes with characters) */
  square: { pos: [number, number]; radius: number };
};
export const GIANT_HILL_DEFAULTS: GiantHillParams = {
  S: 100, plateau: 104, bank: [40, 105], tail: [380, 640], halfWidth: [150, 320],
  shoulder: { height: 72, x: 125, width: 50 },
  grass: "#4f7a3a", grassDark: "#2c4a22", hillGrass: "#5a8a40", hillGrassDark: "#33562a",
  houses: { count: 60, wall: "#d8cfc0", roof: "#3c5a8a", window: "#ffd28a", lit: 0.55, seed: 4 },
  trees: 160, pond: { pos: [96, 66], radius: 16, color: "#1e3c5c", glint: "#9ab8e8" },
  moon: { pos: [-520, 430, -1500], size: 55, color: "#f4f0dc" }, tilt: 0,
  square: { pos: [0, -190], radius: 34 },
};

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** height of the hill at (x, z) for the given params (0 = flat ground) */
export const hillHeight = (x: number, z: number, p: GiantHillParams = GIANT_HILL_DEFAULTS) => {
  const u = -z; // distance behind the head
  const along = smooth(p.bank[0], p.bank[1], u) * (1 - smooth(p.tail[0], p.tail[1], u));
  const across = 1 - smooth(p.halfWidth[0], p.halfWidth[1], Math.abs(x));
  const back = p.plateau * along * across + 2.5 * Math.sin(x * 0.023 + 1.3) * Math.sin(u * 0.019) * smooth(p.bank[1], p.bank[1] + 80, u) * across;
  const sh = p.shoulder, d = (Math.abs(x) - sh.x) / sh.width;
  const shoulder = sh.height * Math.exp(-d * d) * smooth(-70, 10, u) * (1 - smooth(60, 160, u));
  return Math.max(0, Math.max(back, shoulder + back * 0.6));
};

export const buildGiantHill = (scene: THREE.Scene, p: GiantHillParams, seed: number) => {
  // ground
  const gc = noiseCanvas({ size: 1024, seed: seed + 1, dark: p.grassDark, light: p.grass, baseCells: 26, octaves: 5, contrast: 1.4, grain: 0.3 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), groundRelief(gc, seed + 2, { repeat: [90, 90], strength: 1.6, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  scene.add(ground);

  // the hill: a height field
  const W = 820, D = 820, cz = -300;
  const geo = new THREE.PlaneGeometry(W, D, 190, 160);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i) + cz;
    pos.setZ(i, z); pos.setY(i, hillHeight(x, z, p) - 0.4);
  }
  geo.computeVertexNormals();
  const hc = noiseCanvas({ size: 1024, seed: seed + 3, dark: p.hillGrassDark, light: p.hillGrass, baseCells: 22, octaves: 5, contrast: 1.5, grain: 0.3 });
  const hill = new THREE.Mesh(geo, groundRelief(hc, seed + 4, { repeat: [16, 16], strength: 1.4, roughness: 0.95 }));
  hill.receiveShadow = true; hill.castShadow = true;
  scene.add(hill);

  const r = rng(seed + 5);
  // houses on the flat top
  if (p.houses) {
    const h = p.houses, hr = rng(h.seed);
    const wall = new THREE.MeshStandardMaterial({ color: h.wall, roughness: 0.9 }), roof = new THREE.MeshStandardMaterial({ color: h.roof, roughness: 0.8 });
    const lit = new THREE.MeshBasicMaterial({ color: new THREE.Color(h.window).multiplyScalar(1.7) }), dark = new THREE.MeshStandardMaterial({ color: "#1a1c26", roughness: 0.6 });
    const pyramid = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4);
    const placed: [number, number][] = [];
    for (let i = 0, tries = 0; i < h.count && tries < 4000; tries++) {
      const z = -(p.bank[1] + 12 + Math.pow(hr(), 1.6) * (p.tail[0] - p.bank[1] - 30)), x = (hr() - 0.5) * 2 * (p.halfWidth[0] - 16);
      if (placed.some(([a, b]) => Math.hypot(a - x, b - z) < 19)) continue;
      if (Math.hypot(x - p.square.pos[0], z - p.square.pos[1]) < p.square.radius + 8) continue;
      placed.push([x, z]); i++;
      const big = i === 1, w = big ? 22 : 9 + hr() * 6, d = big ? 16 : 8 + hr() * 4, hh = big ? 20 : 7 + hr() * 6, y0 = hillHeight(x, z, p) - 0.8;
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), wall); body.position.y = hh / 2; body.castShadow = true; body.receiveShadow = true;
      const rf = new THREE.Mesh(pyramid, roof); rf.rotation.y = Math.PI / 4;
      const rh = new THREE.Group(); rh.add(rf); rh.scale.set(w * 1.12, hh * 0.5, d * 1.12); rh.position.y = hh * 1.25; rf.castShadow = true;
      g.add(body, rh);
      const cols = Math.max(1, Math.round(w / 4.5));
      for (let a = 0; a < cols; a++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2), hr() < h.lit ? lit : dark);
        win.position.set(((a + 0.5) / cols - 0.5) * w * 0.75, hh * 0.55, d / 2 + 0.05);
        g.add(win);
      }
      g.position.set(x, y0, z);
      g.rotation.y = (hr() - 0.5) * 0.5;
      if (p.tilt) { g.rotation.z = THREE.MathUtils.degToRad(p.tilt * (0.5 + hr() * 0.5)); g.rotation.x = THREE.MathUtils.degToRad(p.tilt * (hr() - 0.5) * 0.6); }
      scene.add(g);
    }
  }

  // trees: blocky cones on the ground and the slopes (never on the head, never on the town square)
  const trunk = new THREE.MeshStandardMaterial({ color: "#4a3426", roughness: 0.9 });
  const leaves = [new THREE.MeshStandardMaterial({ color: "#2e5a2c", roughness: 0.9 }), new THREE.MeshStandardMaterial({ color: "#3c6c34", roughness: 0.9 })];
  const cone = new THREE.ConeGeometry(1, 1, 6), cyl = new THREE.CylinderGeometry(1, 1, 1, 6);
  for (let i = 0; i < p.trees; i++) {
    const x = -650 + r() * 1300, z = -800 + r() * 1100;
    if (Math.hypot(x, z) < 0.95 * p.S || (z > 0 && Math.abs(x) < 0.7 * p.S)) continue;                         // keep clear of the head
    const y = hillHeight(x, z, p);
    if (y > p.plateau * 0.9 && Math.abs(x) < p.halfWidth[0]) continue;
    if (p.pond && Math.hypot(x - p.pond.pos[0], z - p.pond.pos[1]) < p.pond.radius + 45) continue;  // the flat top belongs to the town
    const s = 5 + r() * 6;
    const t = new THREE.Mesh(cyl, trunk); t.scale.set(s * 0.12, s * 0.6, s * 0.12); t.position.set(x, y + s * 0.3, z);
    const l = new THREE.Mesh(cone, leaves[i % 2]); l.scale.set(s * 0.55, s * 1.6, s * 0.55); l.position.set(x, y + s * 1.3, z);
    t.castShadow = l.castShadow = true;
    scene.add(t, l);
  }

  // the ear: a round pond on the ground beside his head
  if (p.pond) {
    const [px, pz] = p.pond.pos, y = hillHeight(px, pz, p);
    const pond = new THREE.Mesh(new THREE.CircleGeometry(p.pond.radius, 48), new THREE.MeshStandardMaterial({ color: p.pond.color, roughness: 0.15, metalness: 0.4, emissive: new THREE.Color(p.pond.glint), emissiveIntensity: 0.12 }));
    pond.rotation.x = -Math.PI / 2; pond.position.set(px, y + 0.35, pz);
    const rim = new THREE.Mesh(new THREE.RingGeometry(p.pond.radius, p.pond.radius + 1.8, 48), new THREE.MeshStandardMaterial({ color: "#6a6252", roughness: 0.9 }));
    rim.rotation.x = -Math.PI / 2; rim.position.set(px, y + 0.3, pz);
    pond.receiveShadow = rim.receiveShadow = true;
    scene.add(pond, rim);
  }

  // the moon: an unlit disc far away with a soft halo (not fogged)
  if (p.moon) {
    const m = new THREE.Mesh(new THREE.CircleGeometry(p.moon.size, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(p.moon.color).multiplyScalar(1.05), fog: false }));
    m.position.set(...p.moon.pos); m.lookAt(0, 0, 0);
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d")!, grd = g.createRadialGradient(64, 64, 20, 64, 64, 64);
    grd.addColorStop(0, "rgba(220,228,255,0.22)"); grd.addColorStop(1, "rgba(220,228,255,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(p.moon.size * 3.2, p.moon.size * 3.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, fog: false }));
    halo.position.copy(m.position).multiplyScalar(1.001); halo.lookAt(0, 0, 0);
    scene.add(halo, m);
  }
};
