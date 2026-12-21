// Geometri til huler: glødende krystallklynger, hengende stein og taket i hule-banen.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const hash3 = (x, y, z) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vn(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz), L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash3(ix, iy, iz), hash3(ix + 1, iy, iz), u), L(hash3(ix, iy + 1, iz), hash3(ix + 1, iy + 1, iz), u), v),
    L(L(hash3(ix, iy, iz + 1), hash3(ix + 1, iy, iz + 1), u), L(hash3(ix, iy + 1, iz + 1), hash3(ix + 1, iy + 1, iz + 1), u), v), w) * 2 - 1;
}
const fbm2 = (x, z) => vn(x * 0.05, 3.1, z * 0.05) * 0.6 + vn(x * 0.13, 7.7, z * 0.13) * 0.3 + vn(x * 0.31, 1.3, z * 0.31) * 0.1;

const prep = (g, c0, c1) => {
  g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv');
  const p = g.attributes.position, n = p.count, a = new Float32Array(n * 3); g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y;
  for (let i = 0; i < n; i++) { const t = y1 > y0 ? (p.getY(i) - y0) / (y1 - y0) : 1, k = c0 + (c1 - c0) * t; a[i * 3] = k; a[i * 3 + 1] = k; a[i * 3 + 2] = k; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
};

// klynge av sekskantede krystaller på en mørk steinsokkel (instansfargen gir selve gløden)
export function crystalCluster() {
  const parts = [];
  const shard = (dx, dz, h, r, tx, tz) => {
    const body = new THREE.CylinderGeometry(r * 0.82, r, h * 0.7, 6).translate(0, h * 0.35, 0), tip = new THREE.ConeGeometry(r * 0.82, h * 0.32, 6).translate(0, h * 0.7 + h * 0.16, 0);
    const g = prep(mergeGeometries([body.toNonIndexed(), tip.toNonIndexed()]), 0.5, 1.15);
    g.rotateX(tx); g.rotateZ(tz); g.translate(dx, 0.05, dz); parts.push(g);
  };
  shard(0, 0, 2.9, 0.42, 0.04, -0.06);
  const n = 7;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.4, d = 0.5 + (i % 2) * 0.22, h = 1.0 + ((i * 37) % 10) / 10 * 1.2, r = 0.2 + ((i * 17) % 7) / 7 * 0.12, lean = 0.28 + ((i * 13) % 5) * 0.08; shard(Math.cos(a) * d, Math.sin(a) * d, h, r, Math.sin(a) * lean, -Math.cos(a) * lean); }
  const base = new THREE.DodecahedronGeometry(0.85, 0); base.scale(1.15, 0.5, 1.0); base.translate(0, 0.05, 0);
  const b = prep(base, 0.05, 0.08); parts.push(b);
  const g = mergeGeometries(parts); g.computeVertexNormals(); return g;
}

// hengende dryppstein (spiss ned, toppen i y = 0)
export function stalactiteGeo() {
  const g = new THREE.ConeGeometry(1, 1, 6); g.rotateX(Math.PI); g.translate(0, -0.5, 0);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < -0.5) { p.setX(i, p.getX(i) + 0.08 * Math.sin(y * 9)); } }
  const q = prep(g, 0.62, 0.85); q.computeVertexNormals(); return q;
}

// tak og vegger rundt hule-banen: en hvelving av ujevn stein som går ned til gulvet utenfor banen
export function ceilingGeo(R) {
  const Rd = R * 1.12, top = 46;
  const ceilY = (x, z) => { const u = Math.min(1, Math.hypot(x, z) / Rd); return top - 24 * Math.pow(u, 2.2) + fbm2(x, z) * (3 + 8 * u); };
  const NS = 80, rings = [];
  for (let i = 0; i <= 44; i++) { const u = i / 44; rings.push({ r: u * Rd, wall: false }); }
  for (let i = 1; i <= 10; i++) rings.push({ r: Rd + i * 0.5, wall: true, t: i / 10 });
  const pos = [], col = [];
  const yRim = (() => ceilY(Rd, 0))();
  for (const rg of rings) for (let j = 0; j < NS; j++) {
    const th = j / NS * Math.PI * 2, c = Math.cos(th), s = Math.sin(th); let r = rg.r, y;
    if (!rg.wall) { y = ceilY(c * r, s * r); } else { const t = rg.t; y = yRim - Math.pow(t, 0.8) * (yRim + 16); r += fbm2(c * Rd * 1.5, s * Rd * 1.5) * 5 * (1 - t * 0.5); }
    pos.push(c * r, y, s * r);
    const nz = fbm2(c * r * 2.2, s * r * 2.2); const k = 0.55 + 0.2 * nz + (rg.wall ? -0.08 : 0);
    col.push(k, k * 0.96, k * 1.04);
  }
  const idx = [], nr = rings.length;
  for (let i = 0; i < nr - 1; i++) for (let j = 0; j < NS; j++) { const a = i * NS + j, b = i * NS + (j + 1) % NS, c = (i + 1) * NS + j, d = (i + 1) * NS + (j + 1) % NS; idx.push(a, c, b, b, c, d); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.computeVertexNormals();
  // flaten til innsiden: normalen midt i taket skal peke ned
  const nrm = g.attributes.normal, mid = Math.floor(NS * 0.25) + 20 * NS; if (nrm.getY(mid) > 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); }
  return { geo: g, ceilY, Rd };
}
