// Prosedyrelle steinformer: avrundede, forvitrede blokker og søyler i stedet for rene bokser og sylindre.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const hash3 = (x, y, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647 & 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
function vn3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash3(ix, iy, iz), hash3(ix + 1, iy, iz), u), L(hash3(ix, iy + 1, iz), hash3(ix + 1, iy + 1, iz), u), v),
    L(L(hash3(ix, iy, iz + 1), hash3(ix + 1, iy, iz + 1), u), L(hash3(ix, iy + 1, iz + 1), hash3(ix + 1, iy + 1, iz + 1), u), v), w) * 2 - 1;
}
const fbm = (x, y, z) => vn3(x, y, z) * 0.6 + vn3(x * 2.1, y * 2.1, z * 2.1) * 0.3 + vn3(x * 4.3, y * 4.3, z * 4.3) * 0.1;

// kind: 'mesa' | 'step' | 'wall' | 'lintel'; sx, sy, sz = full størrelse (meter). Toppen ligger i y = sy/2 (flat der man går).
export function rockBlock(sx, sy, sz, seed, kind) {
  const seg = (s, lo, hi) => Math.max(lo, Math.min(hi, Math.round(s / 1.1)));
  let g = new THREE.BoxGeometry(sx, sy, sz, seg(sx, 2, 12), seg(sy, 2, 9), seg(sz, 2, 12));
  g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-3);
  const pos = g.attributes.position, hx = sx / 2, hy = sy / 2, hz = sz / 2;
  const r = Math.min(kind === 'wall' ? 0.28 : 0.55, 0.22 * Math.min(sx, sy, sz)), o = seed * 17.31;
  const amp = kind === 'mesa' ? 0.5 : kind === 'wall' ? 0.2 : 0.3;
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const top = y > hy - 1e-3, bot = y < -hy + 1e-3;
    // avrunding av kanter
    const qx = Math.max(-(hx - r), Math.min(hx - r, x)), qy = Math.max(-(hy - r), Math.min(hy - r, y)), qz = Math.max(-(hz - r), Math.min(hz - r, z));
    let dx = x - qx, dy = y - qy, dz = z - qz; const dl = Math.hypot(dx, dy, dz);
    if (dl > 1e-5) { x = qx + dx / dl * r; y = qy + dy / dl * r; z = qz + dz / dl * r; }
    // forvitring: hyller og fordypninger i sidene, ikke på toppflaten (der man lander)
    const sideK = top ? 0 : Math.min(1, (hy - y) / 0.9 + 0.35);
    const nx = fbm(x * 0.42 + o, y * 0.9, z * 0.42 - o), nz = fbm(x * 0.42 - o, y * 0.9 + 7, z * 0.42 + o);
    const onX = Math.abs(x) > hx - r - 0.01, onZ = Math.abs(z) > hz - r - 0.01;
    let ox = 0, oz = 0;
    if (onX) ox = Math.sign(x) * (-Math.abs(nx) * amp * sideK + 0.05 * Math.abs(nx));
    if (onZ) oz = Math.sign(z) * (-Math.abs(nz) * amp * sideK + 0.05 * Math.abs(nz));
    x += ox; z += oz;
    // ujevn topp (liten), mer på ødelagte murer
    if (top && !bot) y += fbm(x * 0.6 + o, 3, z * 0.6) * (kind === 'wall' ? 0.12 : 0.07);
    else if (!bot && y > hy - 0.9) y -= Math.max(0, fbm(x * 0.8 + o, 9, z * 0.8)) * (kind === 'wall' ? 0.14 : 0.1);
    pos.setXYZ(i, x, y, z);
    const shade = 0.82 + 0.18 * (fbm(x * 0.5 + o, y * 1.4, z * 0.5) + 1) * 0.5 + (y < -hy + 0.8 ? -0.08 : 0);
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = Math.max(0.5, Math.min(1.1, shade));
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

// avsmalnende, skadet søyle med sokkel og bånd. r = radius, h = høyde; flat topp (man kan lande der).
export function pillarGeo(r, h, seed) {
  const rs = 16, hs = Math.max(4, Math.min(16, Math.round(h / 0.7)));
  const g = new THREE.CylinderGeometry(1, 1, h, rs, hs, false); g.deleteAttribute('uv');
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), o = seed * 11.7;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const t = (y + h / 2) / h, ang = Math.atan2(z, x), cap = Math.abs(y - h / 2) < 1e-4;
    let k = 0.84 + 0.16 * (1 - t);                                  // litt tykkere nederst
    if (t < 0.1) k *= 1.2 - t * 1.6 + 0.02;                          // sokkel
    k *= 1 + 0.04 * Math.sin(ang * 8 + o) * (t < 0.1 || cap ? 0 : 1); // riller
    k *= 1 + fbm(Math.cos(ang) * 1.4 + o, y * 0.7, Math.sin(ang) * 1.4) * 0.09;
    if (Math.abs(t - 0.55) < 0.03 || Math.abs(t - 0.9) < 0.025) k *= 1.07; // bånd
    x *= r * k; z *= r * k; if (cap) y += fbm(x * 0.8 + o, 2, z * 0.8) * 0.05;
    pos.setXYZ(i, x, y + h / 2, z);
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = Math.max(0.55, Math.min(1.1, 0.86 + 0.14 * fbm(x + o, y * 1.2, z)));
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}
