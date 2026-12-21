// Prosedyrelle trær og undervegetasjon. Hvert tre har vertexfarger (rgb) og en vekt 'fol' som sier hvor mye av banens fargetone som gjelder (løv = 1, bark = 0).
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const mul32 = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;

function finish(g, colFn) {
  if (g.index) g = g.toNonIndexed();
  g.deleteAttribute('uv'); if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, n = p.count, c = new Float32Array(n * 3), f = new Float32Array(n);
  for (let i = 0; i < n; i++) { const o = colFn(p.getX(i), p.getY(i), p.getZ(i), g.attributes.normal.getY(i)); c[i * 3] = o[0]; c[i * 3 + 1] = o[1]; c[i * 3 + 2] = o[2]; f[i] = o[3]; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('fol', new THREE.BufferAttribute(f, 1));
  return g;
}

// rør langs en bane med varierende radius
function tube(pts, radii, sides, colFn) {
  const rings = [], up = V(0, 1, 0);
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const d = b.clone().sub(a).normalize();
    const s = Math.abs(d.dot(up)) > 0.95 ? V(1, 0, 0) : up;
    const u = new THREE.Vector3().crossVectors(d, s).normalize(), w = new THREE.Vector3().crossVectors(d, u).normalize();
    const ring = []; for (let k = 0; k < sides; k++) { const t = k / sides * TAU; ring.push(pts[i].clone().addScaledVector(u, Math.cos(t) * radii[i]).addScaledVector(w, Math.sin(t) * radii[i])); }
    rings.push(ring);
  }
  const pos = [], idx = [];
  rings.forEach(r => r.forEach(v => pos.push(v.x, v.y, v.z)));
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < sides; k++) { const a = i * sides + k, b = i * sides + (k + 1) % sides, c = (i + 1) * sides + k, d = (i + 1) * sides + (k + 1) % sides; idx.push(a, c, b, b, c, d); }
  // topp og bunn
  const tip = pts[pts.length - 1], bi = pos.length / 3; pos.push(tip.x, tip.y, tip.z);
  for (let k = 0; k < sides; k++) idx.push((rings.length - 1) * sides + k, bi, (rings.length - 1) * sides + (k + 1) % sides);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return finish(g, colFn);
}

// ujevn blob (løvklump / hatt) med glatte normaler
function blob(cx, cy, cz, rx, ry, rz, amp, rng, colFn, detail = 1) {
  let g = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4);
  const p = g.attributes.position, a = rng() * 9, b = rng() * 9, c = rng() * 9;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + amp * (Math.sin(x * 3.1 + a) * Math.sin(y * 3.4 + b) + Math.cos(z * 2.9 + c) * 0.7);
    p.setXYZ(i, cx + x * rx * k, cy + y * ry * k, cz + z * rz * k);
  }
  g.computeVertexNormals();
  return finish(g, colFn);
}

const fol = (base, shade, f = 1) => (x, y, z, ny, cy0 = 0, cy1 = 1) => {
  const t = Math.max(0, Math.min(1, (y - cy0) / Math.max(0.01, cy1 - cy0)));
  const k = shade[0] + (shade[1] - shade[0]) * t + Math.max(0, ny) * 0.12 - Math.max(0, -ny) * 0.22;
  return [base[0] * k, base[1] * k, base[2] * k, f];
};
const BARK = [0.30, 0.21, 0.14];
const bark = (x, y, z) => { const n = 0.82 + 0.18 * Math.sin(y * 5.5 + x * 3 + z * 2.3) + 0.06 * Math.sin(y * 17); return [BARK[0] * n, BARK[1] * n, BARK[2] * n, 0.0]; };

function trunkPath(h, lean, rng, seg = 7) {
  const pts = [], lx = (rng() - 0.5) * lean, lz = (rng() - 0.5) * lean;
  for (let i = 0; i <= seg; i++) { const t = i / seg; pts.push(V(lx * t * t * h + Math.sin(t * 5 + rng()) * 0.04 * h * t, t * h, lz * t * t * h)); }
  return pts;
}
const taper = (n, r0, r1, flare = 0.55) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return r0 + (r1 - r0) * t + flare * Math.pow(1 - t, 6) * r0; });

function pine(rng) {
  const H = 10.5 + rng() * 2, parts = [], pts = trunkPath(H, 0.14, rng);
  parts.push(tube(pts, taper(pts.length, 0.5, 0.06), 6, bark));
  const tiers = 7 + ((rng() * 2) | 0), shade = 0.55 + rng() * 0.1;
  for (let t = 0; t < tiers; t++) {
    const u = t / (tiers - 1), y0 = 1.6 + u * (H - 3.4), r = (3.0 - 2.35 * u) * (0.9 + rng() * 0.2), hh = 2.4 - u * 0.7, n = 9;
    const pos = [], rimA = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + rng() * 0.2, rr = r * (i % 2 ? 0.74 : 1) * (0.9 + rng() * 0.2); rimA.push([Math.cos(a) * rr, y0 + (i % 2 ? 0.2 : -0.1) + rng() * 0.12, Math.sin(a) * rr]); }
    const tip = [0, y0 + hh, 0], ctr = [0, y0 + 0.15, 0];
    const P = [];
    for (let i = 0; i < n; i++) { const a = rimA[i], b = rimA[(i + 1) % n]; P.push(...tip, ...b, ...a, ...ctr, ...a, ...b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    parts.push(finish(g, (x, y, z, ny) => { const k = (shade + 0.5 * u * 0.4) * (ny < -0.2 ? 0.55 : 1) * (0.72 + 0.4 * ((y - y0) / hh + 0.2)); return [0.48 * k + 0.1, 0.78 * k + 0.1, 0.46 * k + 0.1, 1]; }));
  }
  return mergeGeometries(parts);
}

function oak(rng) {
  const H = 4.2 + rng() * 1.2, parts = [], pts = trunkPath(H, 0.5, rng, 6);
  parts.push(tube(pts, taper(pts.length, 0.78, 0.34, 0.9), 7, bark));
  const top = pts[pts.length - 1], nb = 6 + ((rng() * 3) | 0);
  const cf = (x, y, z, ny) => { const o = fol([0.72, 0.9, 0.5], [0.55, 1.05])(x, y, z, ny, 3.5, 10); return o; };
  for (let i = 0; i < nb; i++) {
    const a = i / nb * TAU + rng(), d = i === 0 ? 0 : 1.5 + rng() * 1.4, y = H + 0.4 + (i === 0 ? 1.8 : rng() * 2.6);
    const bx = top.x + Math.cos(a) * d, bz = top.z + Math.sin(a) * d, r = (2.0 + rng() * 0.9) * (i === 0 ? 1.15 : 1);
    if (i > 0 && i < 4) parts.push(tube([V(top.x, H - 0.8, top.z), V((top.x + bx) / 2, H + 0.1, (top.z + bz) / 2), V(bx, y - 0.4, bz)], [0.2, 0.15, 0.1], 5, bark));
    parts.push(blob(bx, y, bz, r, r * 0.85, r, 0.17, rng, cf));
  }
  return mergeGeometries(parts);
}

function birch(rng) {
  const H = 9 + rng() * 2, parts = [], pts = trunkPath(H, 0.35, rng, 8);
  const white = (x, y, z) => { const band = (Math.sin(y * 3.6 + Math.sin(x * 9) * 0.5) > 0.86) ? 0.16 : 1; const w = 0.84 * band + 0.05; return [w, w * 0.98, w * 0.92, 0]; };
  parts.push(tube(pts, taper(pts.length, 0.3, 0.07, 0.4), 6, white));
  const cf = (x, y, z, ny) => fol([0.8, 0.95, 0.5], [0.6, 1.1])(x, y, z, ny, 4, 12);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const u = i / n, a = rng() * TAU, y = 4.8 + u * (H - 4.2), d = (1 - u) * 1.2 + 0.2, r = 1.2 + rng() * 0.6 - u * 0.3;
    const p = pts[Math.min(pts.length - 1, Math.round(y / H * (pts.length - 1)))];
    parts.push(blob(p.x + Math.cos(a) * d, y, p.z + Math.sin(a) * d, r, r * 1.05, r, 0.2, rng, cf));
  }
  return mergeGeometries(parts);
}

function willow(rng) {
  const H = 3.6, parts = [], pts = trunkPath(H, 0.4, rng, 6);
  parts.push(tube(pts, taper(pts.length, 0.85, 0.4, 0.9), 7, bark));
  const top = pts[pts.length - 1];
  const cf = (x, y, z, ny) => fol([0.62, 0.86, 0.55], [0.55, 1.0])(x, y, z, ny, 2, 8);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + rng(), d = i === 0 ? 0 : 2 + rng(); parts.push(blob(top.x + Math.cos(a) * d, H + 1.1 + rng() * 0.8, top.z + Math.sin(a) * d, 2.9, 1.5, 2.9, 0.15, rng, cf)); }
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU + rng() * 0.3, d = 3.0 + rng() * 1.1, len = 3.4 + rng() * 2.2, x = top.x + Math.cos(a) * d, z = top.z + Math.sin(a) * d, y = H + 1.2;
    const sp = [V(x, y, z), V(x * 1.04, y - len * 0.5, z * 1.04), V(x * 1.08, y - len, z * 1.08)];
    parts.push(tube(sp, [0.16, 0.12, 0.04], 3, (px, py, pz, ny) => fol([0.55, 0.8, 0.45], [0.6, 1.0])(px, py, pz, ny, y - len, y)));
  }
  return mergeGeometries(parts);
}

function acacia(rng) {
  const H = 5.4 + rng() * 1.4, parts = [], pts = [];
  for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(V(Math.sin(t * 3.1) * 0.9, t * H, Math.sin(t * 2.2 + 1) * 0.5)); }
  parts.push(tube(pts, taper(pts.length, 0.55, 0.22, 0.9), 6, bark));
  const top = pts[pts.length - 1], cf = (x, y, z, ny) => fol([0.75, 0.85, 0.4], [0.6, 1.1])(x, y, z, ny, H - 1, H + 2);
  for (let i = 0; i < 3; i++) { const a = rng() * TAU, d = i === 0 ? 0 : 2 + rng() * 1.5; if (i) parts.push(tube([V(top.x, H - 1.1, top.z), V(top.x + Math.cos(a) * d * 0.6, H - 0.2, top.z + Math.sin(a) * d * 0.6), V(top.x + Math.cos(a) * d, H + 0.5, top.z + Math.sin(a) * d)], [0.2, 0.15, 0.1], 5, bark)); parts.push(blob(top.x + Math.cos(a) * d, H + 0.9 + (i ? 0.2 : 0.5), top.z + Math.sin(a) * d, 3.4, 0.75, 3.2, 0.14, rng, cf)); }
  return mergeGeometries(parts);
}

function dead(rng) {
  const H = 7 + rng() * 2.5, parts = [], pts = trunkPath(H, 0.9, rng, 7);
  const gc = (x, y, z) => { const n = 0.8 + 0.2 * Math.sin(y * 6 + x * 4); return [0.38 * n, 0.33 * n, 0.29 * n, 0.12]; };
  parts.push(tube(pts, taper(pts.length, 0.55, 0.08, 0.8), 6, gc));
  const nb = 5 + ((rng() * 3) | 0);
  for (let i = 0; i < nb; i++) {
    const u = 0.35 + (i / nb) * 0.6, p = pts[Math.min(pts.length - 1, Math.round(u * (pts.length - 1)))], a = rng() * TAU, L = (1 - u) * 3.5 + 1.6;
    const b0 = V(p.x, p.y, p.z), b1 = V(p.x + Math.cos(a) * L * 0.5, p.y + L * 0.35, p.z + Math.sin(a) * L * 0.5), b2 = V(p.x + Math.cos(a + 0.4) * L, p.y + L * 0.75, p.z + Math.sin(a + 0.4) * L);
    parts.push(tube([b0, b1, b2], [0.17, 0.12, 0.03], 4, gc));
    if (rng() < 0.7) parts.push(tube([b1, V(b1.x + Math.cos(a - 0.9) * L * 0.4, b1.y + L * 0.4, b1.z + Math.sin(a - 0.9) * L * 0.4)], [0.1, 0.02], 3, gc));
  }
  return mergeGeometries(parts);
}

function shroom(rng) {
  const H = 5.2 + rng() * 2, parts = [], pts = [];
  for (let i = 0; i <= 5; i++) { const t = i / 5; pts.push(V(Math.sin(t * 2 + rng() * 0.1) * 0.5, t * H, 0)); }
  const sc = (x, y, z) => { const n = 0.85 + 0.15 * Math.sin(y * 4); return [0.86 * n, 0.8 * n, 0.68 * n, 0.12]; };
  parts.push(tube(pts, taper(pts.length, 0.75, 0.5, 0.9), 7, sc));
  const top = pts[pts.length - 1], R = 3.1 + rng() * 0.8, seed = rng() * 20;
  parts.push(blob(top.x, H + 0.3, top.z, R, 1.35, R, 0.07, rng, (x, y, z, ny) => {
    const spot = Math.sin(x * 2.3 + seed) * Math.sin(z * 2.1 + seed * 1.7) > 0.62 && ny > 0.1 ? 1.35 : 1;
    const k = (ny < -0.15 ? 0.55 : 0.8 + 0.3 * ny) * spot; return [0.95 * k, 0.9 * k, 0.9 * k, spot > 1 ? 0.15 : 1];
  }, 2));
  return mergeGeometries(parts);
}

function crystal(rng) {
  const parts = [], n = 6 + ((rng() * 3) | 0);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + rng() * 0.5, d = i === 0 ? 0 : 0.6 + rng() * 1.1, h = (i === 0 ? 8.5 : 3.5 + rng() * 4.5), r = (i === 0 ? 0.85 : 0.4 + rng() * 0.3), lx = Math.cos(a) * d, lz = Math.sin(a) * d;
    const lean = i === 0 ? 0.05 : 0.35 + rng() * 0.25, tx = lx + Math.cos(a) * lean * h, tz = lz + Math.sin(a) * lean * h;
    const pts = [V(lx, -0.3, lz), V(lx + (tx - lx) * 0.55, h * 0.62, lz + (tz - lz) * 0.55), V(tx, h, tz)];
    parts.push(tube(pts, [r, r * 0.9, 0.0], 6, (x, y, z, ny) => { const k = 0.55 + 0.6 * Math.min(1, y / h); return [0.7 * k, 0.8 * k, 1.0 * k, 0.9]; }));
  }
  return mergeGeometries(parts);
}

const BUILD = { pine, oak, birch, willow, acacia, dead, shroom, crystal };
export const makeTree = (style, seed) => { const g = (BUILD[style] || oak)(mul32(seed * 7919 + 13)); g.computeBoundingBox(); return g; };

// busker og gresstuster
export function makeBush(style, seed) {
  const rng = mul32(seed * 31 + 5), parts = [];
  const dry = style === 'dry', cols = dry ? [0.62, 0.52, 0.3] : style === 'snow' ? [0.8, 0.88, 0.9] : [0.55, 0.8, 0.42];
  const n = 4 + ((rng() * 2) | 0);
  for (let i = 0; i < n; i++) { const a = rng() * TAU, d = i ? 0.4 + rng() * 0.5 : 0, r = 0.5 + rng() * 0.35; parts.push(blob(Math.cos(a) * d, r * 0.65, Math.sin(a) * d, r, r * 0.8, r, 0.2, rng, (x, y, z, ny) => fol(cols, [0.5, 1.1])(x, y, z, ny, 0, 1.4))); }
  const g = mergeGeometries(parts); g.computeBoundingBox(); return g;
}
export function makeTuft(seed, dry) {
  const rng = mul32(seed * 17 + 3), P = [], C = [], F = [];
  const blades = 9;
  for (let i = 0; i < blades; i++) {
    const a = rng() * TAU, d = rng() * 0.28, h = 0.5 + rng() * 0.6, w = 0.07, lean = 0.15 + rng() * 0.3, bx = Math.cos(a) * d, bz = Math.sin(a) * d, ox = Math.cos(a + 1.57) * w, oz = Math.sin(a + 1.57) * w;
    const tx = bx + Math.cos(a) * lean, tz = bz + Math.sin(a) * lean;
    P.push(bx - ox, 0, bz - oz, bx + ox, 0, bz + oz, tx, h, tz, bx + ox, 0, bz + oz, bx - ox, 0, bz - oz, tx, h, tz);
    const k0 = 0.45, k1 = 1.0; for (let v = 0; v < 2; v++) { C.push(k0, k0, k0, k0, k0, k0, k1, k1, k1); F.push(1, 1, 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C.map(v => v * (dry ? 0.95 : 0.9)), 3)); g.setAttribute('fol', new THREE.Float32BufferAttribute(F.flatMap(v => [v, v, v]), 1));
  g.computeVertexNormals(); g.computeBoundingBox(); return g;
}

// materiale: vertexfarge * fargetone (kun løv), svai i vind
export function treeMaterial(timeUniform) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.uniforms.uTime = timeUniform;
    sh.vertexShader = 'attribute float fol;\nuniform float uTime;\n' + sh.vertexShader
      .replace('#include <color_vertex>', THREE.ShaderChunk.color_vertex.replace('vColor.xyz *= instanceColor.xyz;', 'vColor.xyz *= mix(vec3(1.0), instanceColor.xyz, fol);'))
      .replace('#include <begin_vertex>', `#include <begin_vertex>
{ float hh = max(position.y, 0.0); float sw = pow(clamp(hh / 9.0, 0.0, 1.5), 2.0);
#ifdef USE_INSTANCING
  float ph = instanceMatrix[3].x * 0.21 + instanceMatrix[3].z * 0.17;
#else
  float ph = 0.0;
#endif
  transformed.x += (sin(uTime * 1.25 + ph) * 0.055 + sin(uTime * 2.7 + ph * 1.7) * 0.018) * sw * 3.0;
  transformed.z += (cos(uTime * 1.05 + ph * 1.3) * 0.04) * sw * 3.0; }`);
  };
  m.customProgramCacheKey = () => 'treemat1';
  return m;
}

// trestiler per bane: tre varianter (k % 3)
export const TREE_STYLES = {
  titanic: ['oak', 'birch', 'pine'], roost: ['pine', 'oak', 'birch'], siphoned: ['pine', 'pine', 'dead'], verdant: ['willow', 'oak', 'shroom'],
  viscous: ['willow', 'shroom', 'willow'], shattered: ['acacia', 'dead', 'oak'], disturbed: ['crystal', 'shroom', 'dead'], aqueduct: ['acacia', 'dead', 'acacia'],
  wetland: ['willow', 'oak', 'birch'], aphelian: ['acacia', 'pine', 'birch'], reformed: ['crystal', 'birch', 'shroom'], rallypoint: ['pine', 'pine', 'birch'],
  scorched: ['dead', 'dead', 'acacia'], sulfur: ['dead', 'acacia', 'dead'], treeborn: ['oak', 'shroom', 'willow'], abyssal: ['dead', 'crystal', 'dead'],
  siren: ['acacia', 'dead', 'acacia'], sundered: ['crystal', 'shroom', 'birch'], helminth: ['shroom', 'dead', 'shroom'], sky: ['oak', 'birch', 'pine'],
  gilded: ['acacia', 'birch', 'acacia'],
  heath: ['pine', 'dead', 'birch'], fjord: ['pine', 'pine', 'birch'], birch: ['birch', 'birch', 'oak'], stave: ['pine', 'dead', 'pine'], myr: ['willow', 'dead', 'willow'],
  jotun: ['pine', 'dead', 'pine'], glacier: ['pine', 'dead', 'pine'], muspel: ['dead', 'dead', 'crystal'], helheim: ['dead', 'willow', 'dead'], bifrost: ['crystal', 'birch', 'crystal'],
  yggdrasil: ['oak', 'willow', 'shroom'], niflheim: ['dead', 'pine', 'dead'], valhall: ['oak', 'birch', 'oak'], voidfields: ['crystal', 'dead', 'crystal'], moment: ['crystal', 'pine', 'birch'], fractured: ['crystal', 'birch', 'pine'],
};
// bakkedekke: [busker, gresstuster] og stil
export const GROUND_COVER = {
  titanic: { b: 110, t: 900, s: 'lush' }, roost: { b: 110, t: 1000, s: 'lush' }, siphoned: { b: 70, t: 350, s: 'snow' }, verdant: { b: 130, t: 900, s: 'lush' },
  viscous: { b: 110, t: 800, s: 'lush' }, shattered: { b: 70, t: 450, s: 'dry' }, disturbed: { b: 80, t: 800, s: 'lush' }, aqueduct: { b: 70, t: 450, s: 'dry' },
  wetland: { b: 110, t: 800, s: 'lush' }, aphelian: { b: 60, t: 450, s: 'dry' }, reformed: { b: 80, t: 800, s: 'lush' }, rallypoint: { b: 70, t: 320, s: 'snow' },
  scorched: { b: 60, t: 380, s: 'dry' }, sulfur: { b: 60, t: 380, s: 'dry' }, treeborn: { b: 120, t: 900, s: 'lush' }, abyssal: { b: 50, t: 300, s: 'dry' },
  siren: { b: 60, t: 400, s: 'dry' }, sundered: { b: 70, t: 650, s: 'lush' }, helminth: { b: 40, t: 300, s: 'lush' }, sky: { b: 90, t: 1100, s: 'lush' },
  gilded: { b: 60, t: 450, s: 'dry' },
  heath: { b: 130, t: 1000, s: 'lush' }, fjord: { b: 110, t: 900, s: 'lush' }, birch: { b: 130, t: 900, s: 'lush' }, stave: { b: 80, t: 600, s: 'dry' }, myr: { b: 100, t: 800, s: 'lush' },
  jotun: { b: 60, t: 400, s: 'snow' }, glacier: { b: 70, t: 450, s: 'snow' }, muspel: { b: 25, t: 160, s: 'dry' }, helheim: { b: 70, t: 500, s: 'dry' }, bifrost: { b: 30, t: 300, s: 'lush' },
  yggdrasil: { b: 90, t: 700, s: 'lush' }, niflheim: { b: 40, t: 300, s: 'snow' }, valhall: { b: 40, t: 350, s: 'dry' }, voidfields: { b: 30, t: 350, s: 'lush' }, moment: { b: 30, t: 250, s: 'snow' }, fractured: { b: 30, t: 250, s: 'lush' },
};
