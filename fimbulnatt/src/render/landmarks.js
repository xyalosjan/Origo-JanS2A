// Landemerker: ett stort, prosedyralt bygd monument per bane. Alt er laget av enkle former slått sammen til tre grupper:
//   s = stein (får steinskyggeleggeren), o = organisk/metall/tre (flatskygget), g = glød (lyser selv).
// Geometrien har bare position, normal og color. Alle former står med foten i y = 0 og er gravd 1,5 m ned i bakken.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
const hsh = (x, y, z) => { let h = Math.imul(Math.floor(x * 97) | 0, 374761393) ^ Math.imul(Math.floor(y * 97) | 0, 668265263) ^ Math.imul(Math.floor(z * 97) | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vn(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz), L = (a, b, t) => a + (b - a) * t, h = (a, b, c) => hsh(ix + a, iy + b, iz + c);
  return L(L(L(h(0, 0, 0), h(1, 0, 0), u), L(h(0, 1, 0), h(1, 1, 0), u), v), L(L(h(0, 0, 1), h(1, 0, 1), u), L(h(0, 1, 1), h(1, 1, 1), u), v), w);
}
const rng = s => { let a = (s * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

const nb = g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.computeVertexNormals(); return g; };
const P = {
  box: (w, h, d) => nb(new THREE.BoxGeometry(w, h, d)).translate(0, h / 2, 0),
  cyl: (rb, rt, h, seg = 10) => nb(new THREE.CylinderGeometry(rt, rb, h, seg)).translate(0, h / 2, 0),
  cone: (r, h, seg = 8) => nb(new THREE.ConeGeometry(r, h, seg)).translate(0, h / 2, 0),
  sph: (r, ws = 12, hs = 8) => nb(new THREE.SphereGeometry(r, ws, hs)),
  cap: (r, th, ws = 18) => nb(new THREE.SphereGeometry(r, ws, 8, 0, TAU, 0, th)),
  tor: (R, r, arc = TAU, rs = 7, ts = 28) => nb(new THREE.TorusGeometry(R, r, rs, ts, arc)),
  disc: (r, seg = 24) => nb(new THREE.CircleGeometry(r, seg)).rotateX(-Math.PI / 2),
  blob(r, seed = 1, rough = 0.32) {
    const g = nb(new THREE.IcosahedronGeometry(r, 1)), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (vn(x * 0.35 / r * 3 + seed, y * 0.35 / r * 3, z * 0.35 / r * 3) - 0.5) * 2 * rough; p.setXYZ(i, x * k, y * k, z * k); }
    g.computeVertexNormals(); return g;
  },
  // sekskantet krystall med spiss
  shard(r, h, seg = 6, tip = 0.3) {
    const bh = h * (1 - tip), body = new THREE.CylinderGeometry(r * 0.78, r, bh, seg).translate(0, bh / 2, 0), top = new THREE.ConeGeometry(r * 0.78, h * tip, seg).translate(0, bh + h * tip / 2, 0);
    return nb(mergeGeometries([body.toNonIndexed(), top.toNonIndexed()]));
  },
};
// rør langs en kurve med varierende radius (røtter, grener, ribbein, buer)
function tube(pts, r0, r1, seg = 7, caps = true) {
  const cur = new THREE.CatmullRomCurve3(pts), N = Math.max(10, pts.length * 7), fr = cur.computeFrenetFrames(N, false), rings = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = cur.getPointAt(t), r = r0 + (r1 - r0) * t, ring = [];
    for (let k = 0; k < seg; k++) { const a = k / seg * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r; ring.push(V(p.x + fr.normals[i].x * c + fr.binormals[i].x * s, p.y + fr.normals[i].y * c + fr.binormals[i].y * s, p.z + fr.normals[i].z * c + fr.binormals[i].z * s)); }
    rings.push(ring);
  }
  const pos = [], push = v => pos.push(v.x, v.y, v.z);
  for (let i = 0; i < N; i++) for (let k = 0; k < seg; k++) { const k2 = (k + 1) % seg, a = rings[i][k], b = rings[i][k2], c = rings[i + 1][k], d = rings[i + 1][k2]; push(a); push(c); push(b); push(b); push(c); push(d); }
  if (caps) for (const [ri, flip] of [[0, true], [N, false]]) { const ring = rings[ri], c = cur.getPointAt(ri / N); for (let k = 0; k < seg; k++) { const a = ring[k], b = ring[(k + 1) % seg]; push(c); if (flip) { push(b); push(a); } else { push(a); push(b); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
// skrog / lofting: ringer med like mange punkter
function loft(rings, closed = false) {
  const pos = [], push = v => pos.push(v.x, v.y, v.z), n = rings[0].length;
  for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < n - (closed ? 0 : 1); k++) { const k2 = (k + 1) % n, a = rings[i][k], b = rings[i][k2], c = rings[i + 1][k], d = rings[i + 1][k2]; push(a); push(c); push(b); push(b); push(c); push(d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g;
}
const arcPts = (cx, cy, rad, a0, a1, n, z = 0, ry = rad) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push(V(cx + Math.cos(a) * rad, cy + Math.sin(a) * ry, z)); } return o; };

class Acc {
  constructor() { this.s = []; this.o = []; this.g = []; }
  add(grp, geo, q = {}) {
    const { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, c = '#888888', c2 = null, j = 0.14, seed = 0 } = q;
    const g = geo.clone(), sc = typeof s === 'number' ? V(s, s, s) : V(s[0], s[1], s[2]);
    g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), sc));
    const p = g.attributes.position, n = p.count, col = new Float32Array(n * 3), c0 = new THREE.Color(c), c1 = new THREE.Color(c2 || c), t = new THREE.Color();
    let lo = 1e9, hi = -1e9; for (let i = 0; i < n; i++) { const yy = p.getY(i); if (yy < lo) lo = yy; if (yy > hi) hi = yy; }
    const span = Math.max(0.001, hi - lo);
    for (let i = 0; i < n; i += 3) {
      const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
      const fj = 1 + (hsh(cx * 1.3 + seed, cy * 1.3, cz * 1.3) - 0.5) * 2 * j, nz = 0.88 + vn(cx * 0.45, cy * 0.45, cz * 0.45) * 0.24;
      for (let k = 0; k < 3; k++) { const f = c2 ? (p.getY(i + k) - lo) / span : 0; t.copy(c0).lerp(c1, f).multiplyScalar(fj * nz); col[(i + k) * 3] = t.r; col[(i + k) * 3 + 1] = t.g; col[(i + k) * 3 + 2] = t.b; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); this[grp].push(g); return this;
  }
  build(extra) {
    const m = a => a.length ? mergeGeometries(a) : null;
    return { stone: m(this.s), org: m(this.o), glow: m(this.g), ...extra };
  }
}
const ring = (n, f, off = 0) => { for (let i = 0; i < n; i++) f(i / n * TAU + off, i); };
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

// ---------- bygg ----------
function ribs(o) {
  const A = new Acc(), r = rng(3), bone = o.a || '#d8d0b8', dk = o.b || '#6a604c';
  A.add('o', tube([V(-24, 1.5, 0), V(-12, 0.6, 1.2), V(0, 1.4, -0.8), V(14, 0.6, 0.6), V(26, 1.4, 0)], 1.7, 1.0, 8), { c: bone, c2: mix(bone, dk, 0.4), j: 0.1 });
  for (let i = 0; i < 9; i++) {
    const x = -19 + i * 4.6, k = 0.62 + 0.38 * Math.sin(Math.PI * (i + 0.6) / 9.4), w = 11 * k, hh = 21 * k, br = i % 4 === 2;
    const pts = [V(x, -1.5, -w), V(x + 0.4, hh * 0.3, -w * 1.04), V(x + 0.9, hh * 0.72, -w * 0.62), V(x + 1.1, hh, 0), V(x + 0.9, hh * 0.72, w * 0.62), V(x + 0.4, hh * 0.3, w * 1.04), V(x, -1.5, w)];
    A.add('o', tube(br ? pts.slice(0, 5) : pts, 1.0 * (0.8 + k * 0.4), 0.9, 7), { c: bone, c2: mix(bone, dk, 0.35), j: 0.1, seed: i });
  }
  A.add('o', P.blob(1, 4, 0.12), { x: -30, y: 4, s: [8.5, 5.2, 5.6], c: bone, c2: mix(bone, dk, 0.3) });
  A.add('o', P.blob(1, 6, 0.1), { x: -33.5, y: 1.8, s: [5.4, 2.2, 4.2], c: mix(bone, dk, 0.1) });
  for (const z of [-2.7, 2.7]) A.add('o', P.blob(1, 2, 0.1), { x: -33, y: 5.2, z, s: [1.8, 1.9, 1.6], c: '#1c1812' });
  ring(14, (a, i) => A.add('s', P.blob(0.8 + r() * 1.4, i, 0.4), { x: -20 + r() * 44, z: (r() - 0.5) * 20, y: -0.5, c: '#8a8272', c2: '#5a5448' }));
  return A.build();
}
function nest(o) {
  const A = new Acc(), r = rng(5), br = o.a || '#8a6a3a', br2 = o.b || '#5a4224';
  A.add('o', P.cyl(13, 11, 2.2, 14), { y: -1.2, c: br2 });
  for (let i = 0; i < 70; i++) {
    const a = r() * TAU, rad = 8 + r() * 5, y = 0.4 + r() * 3.4, l = 8 + r() * 10, a2 = a + (r() - 0.5) * 1.2;
    const p0 = V(Math.cos(a) * rad, y, Math.sin(a) * rad), p2 = V(Math.cos(a2) * (rad + (r() - 0.5) * 6), y + (r() - 0.3) * 4, Math.sin(a2) * (rad + (r() - 0.5) * 6));
    A.add('o', tube([p0, p0.clone().lerp(p2, 0.5).add(V(0, 0.6 + r() * 1.4, 0)), p2], 0.34 + r() * 0.3, 0.2, 5), { c: br, c2: br2, j: 0.2, seed: i });
  }
  ring(5, (a, i) => A.add('o', P.blob(1, i, 0.04), { x: Math.cos(a) * 4.2, z: Math.sin(a) * 4.2, y: 2.4, s: [2.6, 3.4, 2.6], c: '#e8dcc0', c2: '#bfae88', rx: (r() - 0.5) * 0.3 }), 0.4);
  A.add('o', P.blob(1, 9, 0.04), { y: 2.9, s: [3.2, 4.4, 3.2], c: '#efe4cc', c2: '#cdbb92' });
  ring(9, (a, i) => A.add('s', P.shard(0.5, 2.5 + r() * 2.5, 5), { x: Math.cos(a) * 14, z: Math.sin(a) * 14, y: -0.5, c: '#7a746a', rx: 0.25 * Math.cos(a), rz: 0.25 * Math.sin(a) }));
  return A.build();
}
function pump(o) {
  const A = new Acc(), met = o.a || '#8a5a3c', dk = o.b || '#3c3430', gl = o.g || '#ff9a3c';
  A.add('s', P.cyl(7, 6, 5, 12), { y: -1.5, c: '#6a6660', c2: '#4a4640' });
  ring(4, (a) => { const x = Math.cos(a) * 3.6, z = Math.sin(a) * 3.6; A.add('o', tube([V(x * 1.5, 0, z * 1.5), V(x * 1.1, 14, z * 1.1), V(x * 0.7, 30, z * 0.7)], 0.8, 0.55, 6), { c: met, c2: dk, j: 0.2 }); }, Math.PI / 4);
  for (const y of [8, 15, 22, 29]) { A.add('o', P.tor(Math.max(1.5, 4.4 - y * 0.075), 0.3, TAU, 5, 12).rotateX(Math.PI / 2), { y, c: dk }); }
  A.add('o', P.cyl(8, 8, 3, 14), { y: 29, c: dk }); A.add('o', P.cyl(6.4, 6.4, 8, 14), { y: 32, c: met, c2: mix(met, dk, 0.5) });
  A.add('o', P.cone(6.6, 3.4, 14), { y: 40, c: dk });
  A.add('o', P.cyl(1, 0.7, 9, 8), { y: 43.4, c: dk });
  A.add('g', P.sph(1.0), { y: 53, c: gl }); A.add('g', P.sph(0.5), { y: 36, z: 6.5, c: gl }); A.add('g', P.sph(0.5), { y: 36, z: -6.5, c: gl });
  ring(3, (a) => { const x = Math.cos(a) * 14, z = Math.sin(a) * 14; A.add('o', tube([V(x * 0.2, 4, z * 0.2), V(x * 0.5, 6.5, z * 0.5), V(x, 0, z), V(x * 1.2, -1.5, z * 1.2)], 0.9, 0.9, 7), { c: dk, c2: met }); }, 0.5);
  A.add('o', P.box(7, 3.4, 5), { x: 10, z: -4, y: -0.5, c: met, rz: 0 }); A.add('o', P.cyl(2.2, 2.2, 5, 10), { x: -10, z: 5, y: -0.5, c: met, c2: dk });
  return A.build();
}
function tree(o) {
  const A = new Acc(), r = rng(o.seed || 7), H = o.h || 34, tr = o.tr || 4.2, bark = o.a || '#5a4630', leaf = o.b || '#4a8a3a', gl = o.g;
  const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(V(Math.sin(t * 3 + (o.seed || 7)) * 1.4 * (o.twist || 1), -2 + (H + 2) * t, Math.cos(t * 2.3) * 1.4 * (o.twist || 1))); }
  A.add('o', tube(pts, tr, tr * 0.4, 10), { c: bark, c2: mix(bark, '#000000', 0.2), j: 0.2 });
  ring(7, (a, i) => { const L = 9 + r() * 4, ca = Math.cos(a), sa = Math.sin(a); A.add('o', tube([V(ca * 1.5, 6, sa * 1.5), V(ca * L * 0.45, 2, sa * L * 0.45), V(ca * L, -1.2, sa * L)], 2.1, 0.5, 6), { c: bark, c2: mix(bark, '#000000', 0.25), j: 0.2, seed: i }); }, r());
  const nbr = o.dead ? 8 : 5;
  for (let i = 0; i < nbr; i++) {
    const y0 = H * (0.45 + 0.45 * i / nbr), a = i * 2.4 + r(), L = (o.dead ? 9 : 12) + r() * 6, ca = Math.cos(a), sa = Math.sin(a), e = V(ca * L, y0 + L * 0.55, sa * L);
    A.add('o', tube([V(0, y0, 0), V(ca * L * 0.45, y0 + L * 0.12, sa * L * 0.45), e], tr * 0.36, 0.3, 6), { c: bark, c2: mix(bark, '#000000', 0.15), j: 0.2, seed: i });
    if (o.dead) { A.add('o', tube([e.clone(), e.clone().add(V(ca * 3, 4, sa * 3)), e.clone().add(V(ca * 5, 9, sa * 5 + 2))], 0.4, 0.1, 5), { c: bark }); }
    else for (let k = 0; k < 2; k++) A.add('o', P.blob(6.5 + r() * 3.5, i * 3 + k, 0.28), { x: e.x + (r() - 0.5) * 6, y: e.y + (r() - 0.3) * 3, z: e.z + (r() - 0.5) * 6, c: mix(leaf, '#ffffff', r() * 0.12), c2: mix(leaf, '#000000', 0.25), j: 0.1, seed: i });
    if (o.lanterns) for (let k = 0; k < 2; k++) { const f = 0.45 + k * 0.4, lx = e.x * f, lz = e.z * f, ly = y0 + L * 0.12 + (e.y - y0) * f * 0.6; A.add('o', tube([V(lx, ly, lz), V(lx, ly - 2.5, lz)], 0.05, 0.05, 4), { c: '#222222' }); A.add('g', P.sph(0.85, 8, 6), { x: lx, y: ly - 3.1, z: lz, c: gl || '#ffd880' }); }
  }
  if (!o.dead) { for (let k = 0; k < 4; k++) { const a = k * 1.6 + 0.5; A.add('o', P.blob(8 + r() * 3, 40 + k, 0.25), { x: Math.cos(a) * 6, y: H + 1 + r() * 4, z: Math.sin(a) * 6, c: mix(leaf, '#ffffff', 0.08), c2: mix(leaf, '#000000', 0.2), j: 0.1 }); } A.add('o', P.blob(9, 77, 0.22), { y: H + 5, c: leaf, c2: mix(leaf, '#000000', 0.15), j: 0.1 }); }
  if (o.hollow) { A.add('o', P.box(3.4, 6.4, 1.4), { z: tr - 0.6, y: -0.5, c: '#0c0806' }); A.add('g', P.box(2.4, 5.2, 0.3), { z: tr + 0.2, y: -0.2, c: gl || '#ffb050' }); ring(3, (a) => A.add('g', P.sph(0.5, 6, 5), { x: Math.cos(a) * 3, z: tr + 2 + Math.sin(a) * 1.6, y: 6 + Math.sin(a * 2) * 1.5, c: gl || '#ffb050' })); }
  if (gl && o.veins) for (let k = 0; k < 4; k++) { const a0 = k * 1.57, vp = []; for (let i = 0; i <= 10; i++) { const t = i / 10, rad = (tr * (1 - t * 0.6)) + 0.1, a = a0 + t * 3.2; vp.push(V(Math.cos(a) * rad + pts[Math.min(6, Math.floor(t * 6))].x * 0.9, t * H * 0.95, Math.sin(a) * rad)); } A.add('g', tube(vp, 0.28, 0.12, 4), { c: gl }); }
  return A.build();
}
function mushroom(o) {
  const A = new Acc(), r = rng(11), cap = o.a || '#a05a8a', sp = o.b || '#f0e0f0', gl = o.g || '#a0ff90';
  const stalk = [V(0, -2, 0), V(1, 6, 0.6), V(-0.8, 13, -0.4), V(0, 18, 0)];
  A.add('o', tube(stalk, 3.4, 2.2, 9), { c: '#e8dcc8', c2: '#c8b898', j: 0.1 });
  A.add('o', P.cap(15, 1.35, 22).scale(1, 0.62, 1), { y: 16.5, c: cap, c2: mix(cap, '#ffffff', 0.18), j: 0.1 });
  A.add('o', P.cyl(13, 3, 1.6, 20), { y: 16.6, c: mix(cap, '#000000', 0.55) });
  for (let i = 0; i < 16; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 11; A.add('o', P.blob(0.7 + r() * 1.1, i, 0.1), { x: Math.cos(a) * d, z: Math.sin(a) * d, y: 16.6 + 9.4 * Math.sqrt(Math.max(0, 1 - (d / 15) ** 2)) * 0.62 - 0.3, s: [1, 0.5, 1], c: sp }); }
  ring(7, (a, i) => { const d = 11 + r() * 4, h = 3 + r() * 5; A.add('o', P.cyl(0.6, 0.4, h, 6), { x: Math.cos(a) * d, z: Math.sin(a) * d, y: -0.5, c: '#d8ccb8' }); A.add('g', P.cap(1.5 + r() * 1.5, 1.4, 8), { x: Math.cos(a) * d, z: Math.sin(a) * d, y: h - 0.5, s: [1, 0.6, 1], c: gl }); }, 0.3);
  ring(12, (a, i) => A.add('g', P.sph(0.45, 6, 5), { x: Math.cos(a) * (13.5 + (i % 2)), z: Math.sin(a) * (13.5 + (i % 2)), y: 15.2, c: gl }));
  return A.build();
}
function colossus(o) {
  const A = new Acc(), st = o.a || '#8a8a86', dk = o.b || '#55534e', gl = o.g || '#ffd070', t = o.tone || 's', ice = o.ice;
  const S = (w, h, d, q) => A.add(t, P.box(w, h, d), { c: st, c2: dk, j: 0.16, ...q });
  S(5.4, 3, 11, { x: -4.6, y: -1.5 }); S(5.4, 3, 11, { x: 4.6, y: -1.5, z: 1 }); // føtter
  S(4.6, 18, 4.6, { x: -4.6, y: 1.5 }); S(4.6, 17, 4.6, { x: 4.6, y: 1.5, z: 1, rz: 0.03 }); // bein
  S(15, 3.6, 8.5, { y: 19, c: mix(st, dk, 0.3) }); // belte
  S(14, 13, 8, { y: 22.4, rz: 0.02 }); // overkropp
  S(21, 4.6, 8.6, { y: 33.6 }); // skuldre
  S(4.4, 15, 4.4, { x: -11, y: 19.2 }); // venstre arm (hel), holder søyle
  S(2.4, 20, 2.4, { x: -11, y: 33, z: 4.4, rz: 0.1, c: mix(st, dk, 0.5) });
  if (o.broken === 'arm') { S(4.4, 6, 4.4, { x: 11.4, y: 28 }); ring(5, (a, i) => A.add(t, P.blob(1.2 + i * 0.25, i, 0.4), { x: 15 + Math.cos(a) * 4, z: Math.sin(a) * 4, y: -0.3, c: st, c2: dk })); }
  else S(4.4, 15, 4.4, { x: 11, y: 19.2, z: 1, rx: -0.15 });
  A.add(t, P.box(5.2, 3, 5), { y: 38, c: mix(st, dk, 0.2) });
  if (o.broken === 'head') { A.add(t, P.blob(3.4, 3, 0.2), { x: 14, z: 9, y: 2.4, s: [1, 1.25, 1], c: st, c2: dk, rz: 0.5 }); S(3.6, 2.4, 3.6, { y: 41, rx: 0.2, rz: -0.25 }); }
  else { A.add(t, P.blob(3.4, 3, 0.1), { y: 44.6, s: [1, 1.15, 1], c: st, c2: dk }); A.add('g', P.box(0.8, 0.7, 0.4), { x: -1.3, y: 45.4, z: 3.1, c: gl }); A.add('g', P.box(0.8, 0.7, 0.4), { x: 1.3, y: 45.4, z: 3.1, c: gl }); if (o.crown) A.add('o', P.cyl(3.8, 4.3, 1.8, 8), { y: 48, c: o.crown, c2: mix(o.crown, '#ffffff', 0.3) }); }
  if (o.glowRunes) for (const [x, y, w, h] of [[0, 25, 1, 8], [-3, 22, 0.6, 5], [3, 22, 0.6, 5], [0, 30, 4, 0.5]]) A.add('g', P.box(w, h, 0.3), { x, y, z: 4.2, c: gl });
  if (ice) ring(8, (a, i) => A.add('g', P.shard(1.0 + (i % 3) * 0.5, 5 + (i % 4) * 2.2, 5), { x: Math.cos(a) * (11 + (i % 2) * 3), z: Math.sin(a) * (11 + (i % 2) * 3), y: -0.5, rx: Math.sin(a) * 0.4, rz: -Math.cos(a) * 0.4, c: mix(gl, '#ffffff', 0.15), c2: gl }));
  return A.build();
}
function crystals(o) {
  const A = new Acc(), r = rng(o.seed || 9), cs = o.cols || [o.g || '#b060ff', o.a || '#ff80ff'], base = o.b || '#2a2630', n = o.n || 11, big = o.big || 1;
  A.add('s', P.blob(1, 5, 0.3), { s: [11, 4.5, 10], y: -1.2, c: base, c2: mix(base, '#ffffff', 0.15) });
  for (let i = 0; i < n; i++) {
    const a = i === 0 ? 0 : r() * TAU, d = i === 0 ? 0 : 3 + r() * 8, h = (i === 0 ? 40 : 8 + r() * 20) * big * (o.tall || 1), rad = (i === 0 ? 3.6 : 1.3 + r() * 1.6) * big, lean = i === 0 ? 0.06 : (o.lean || 0.35) * (0.5 + r()), c = cs[i % cs.length];
    A.add('g', P.shard(rad, h, 6, 0.3), { x: Math.cos(a) * d, z: Math.sin(a) * d, y: -0.5, rx: Math.sin(a) * lean, rz: -Math.cos(a) * lean, c: mix(c, '#000000', 0.45), c2: mix(c, '#ffffff', 0.25), j: 0.22, seed: i });
  }
  ring(9, (a, i) => A.add('s', P.blob(1 + r() * 2, i, 0.35), { x: Math.cos(a) * (9 + r() * 4), z: Math.sin(a) * (9 + r() * 4), y: -0.2, c: base, c2: mix(base, '#ffffff', 0.12) }));
  ring(16, (a, i) => A.add('g', P.shard(0.4 + r() * 0.3, 2 + r() * 3, 5), { x: Math.cos(a) * (12 + r() * 3), z: Math.sin(a) * (12 + r() * 3), y: -0.4, rx: (r() - 0.5) * 0.6, rz: (r() - 0.5) * 0.6, c: mix(cs[i % cs.length], '#000000', 0.3), c2: cs[i % cs.length] }), 0.2);
  return A.build();
}
function arches(o) {
  const A = new Acc(), st = o.a || '#b8a888', dk = o.b || '#7a6c58', n = 5, sp = 15;
  for (let i = 0; i <= n; i++) { const x = (i - n / 2) * sp; if (i === 3) { A.add('s', P.box(3.6, 6, 4.2), { x, y: -1.5, c: st, c2: dk, rz: 0.1 }); continue; } A.add('s', P.box(3.6, 17, 4.4), { x, y: -1.5, c: st, c2: dk }); A.add('s', P.box(4.6, 1.2, 5.2), { x, y: 15, c: dk }); }
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * sp; if (i === 2 || i === 3) { ring(5, (a, k) => A.add('s', P.blob(1 + k * 0.3, k + i, 0.4), { x: x + Math.cos(a) * 5, z: Math.sin(a) * 3, y: -0.2, c: st, c2: dk })); if (i === 3) continue; }
    A.add('s', P.tor(sp / 2 - 1.8, 1.0, Math.PI, 7, 18).rotateZ(0), { x, y: 14.5, c: st, c2: dk, s: [1, 0.85, 4.2 / 2] });
  }
  A.add('s', P.box(sp * n + 3, 2.4, 6), { x: 0, y: 15.5, c: st, c2: dk }); A.add('s', P.box(sp * 2 + 3, 1.2, 4.4), { x: -sp * 1.5 + 1.5, y: 17.5, z: 0, c: dk });
  A.add('o', P.box(sp * 2, 0.5, 3.6), { x: -sp * 1.5 + 1.5, y: 17.8, c: o.g || '#6ad0e8' });
  ring(7, (a, i) => A.add('o', tube([V(-14 + i * 2.4, 17.8, 3.4), V(-14 + i * 2.4, 14, 3.9), V(-14 + i * 2.4, 6, 4.6)], 0.12, 0.05, 4), { c: o.g || '#6ad0e8' }));
  return A.build();
}
function mangrove(o) {
  const A = new Acc(), r = rng(13), bark = o.a || '#4a3a2a', leaf = o.b || '#3a6a3a', gl = o.g || '#b0ff90';
  A.add('o', P.cyl(3.4, 2.4, 14, 9), { y: -2, c: bark, c2: mix(bark, '#000000', 0.2) });
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU + r() * 0.3, d = 11 + r() * 6, ca = Math.cos(a), sa = Math.sin(a);
    A.add('o', tube([V(ca * d, -1.5, sa * d), V(ca * d * 0.85, 5 + r() * 3, sa * d * 0.85), V(ca * d * 0.4, 12 + r() * 4, sa * d * 0.4), V(ca * 2, 14 + r() * 3, sa * 2)], 1.0 + r() * 0.5, 0.7, 6), { c: bark, c2: mix(bark, '#000000', 0.25), j: 0.2, seed: i });
  }
  for (let k = 0; k < 6; k++) { const a = k * 1.1; A.add('o', P.blob(6 + r() * 3, k, 0.3), { x: Math.cos(a) * 5, z: Math.sin(a) * 5, y: 14 + r() * 4, c: leaf, c2: mix(leaf, '#000000', 0.25), j: 0.1 }); }
  for (let i = 0; i < 22; i++) { const a = r() * TAU, d = r() * 11, y = 9 + r() * 5, x = Math.cos(a) * d, z = Math.sin(a) * d; A.add('o', tube([V(x, y, z), V(x + 0.3, y - 3, z), V(x, y - 5 - r() * 3, z + 0.2)], 0.1, 0.05, 4), { c: mix(leaf, '#000000', 0.2) }); if (i % 3 === 0) A.add('g', P.sph(0.5, 6, 5), { x, y: y - 6.5, z, c: gl }); }
  return A.build();
}
function ziggurat(o) {
  const A = new Acc(), st = o.a || '#c8a070', dk = o.b || '#7a5a3a', gl = o.g || '#ffd070', n = 5;
  for (let i = 0; i < n; i++) { const w = 34 - i * 6, h = 2.4; A.add('s', P.box(w, h + (i === 0 ? 1.5 : 0), w), { y: i * h - (i === 0 ? 1.5 : 0), c: mix(st, dk, i * 0.1), c2: dk, j: 0.1 }); A.add('s', P.box(w + 0.8, 0.5, w + 0.8), { y: i * h + h - 0.1, c: dk }); }
  for (let i = 0; i < 12; i++) A.add('s', P.box(5, 0.9, 3), { x: 0, z: 17.3 + (12 - i) * 0.0 + (i > 0 ? 0 : 0) - 0, y: -0.2 + 0.0, c: st, s: [0.0001, 0.0001, 0.0001] });
  const top = n * 2.4;
  A.add('s', P.box(8, 3.4, 8), { y: top, c: st, c2: dk }); A.add('s', P.cone(6.6, 3.6, 4).rotateY(Math.PI / 4), { y: top + 3.4, c: dk });
  A.add('g', P.sph(1.6, 10, 8), { y: top + 8.6, c: gl }); A.add('g', P.tor(2.6, 0.18, TAU, 4, 18).rotateX(Math.PI / 2), { y: top + 8.6, c: gl });
  ring(4, (a) => { const x = Math.cos(a) * 14.2, z = Math.sin(a) * 14.2; A.add('s', P.cyl(1.1, 0.9, 3, 6), { x, z, y: 4.8, c: dk }); A.add('g', P.cone(0.9, 2.2, 6), { x, z, y: 7.8, c: gl }); }, Math.PI / 4);
  ring(4, (a) => { const x = Math.cos(a) * 20, z = Math.sin(a) * 20; A.add('s', P.cyl(1.0, 0.8, 9, 6), { x, z, y: -1, c: st, c2: dk }); A.add('g', P.cone(0.7, 1.8, 6), { x, z, y: 8, c: gl }); }, 0);
  return A.build();
}
function obelisk(o) {
  const A = new Acc(), st = o.a || '#a8a4b0', dk = o.b || '#4a4658', gl = o.g || '#80e0ff', H = 38;
  A.add('s', P.box(14, 2.6, 14), { y: -1.5, c: dk }); A.add('s', P.box(10, 2.6, 10), { y: 1, c: st, c2: dk });
  const shaft = (x0, h, k) => nb(new THREE.CylinderGeometry(1.4 * k, 3.1, h, 4, 1)).rotateY(Math.PI / 4).translate(0, h / 2, 0);
  if (o.split) {
    A.add('s', shaft(0, 17, 1.0), { x: -0.1, y: 3.6, c: st, c2: dk, rz: 0.015 }); A.add('s', P.box(5.4, 0.8, 5.4), { y: 20.8, c: dk, rz: 0.04 });
    const top = nb(new THREE.CylinderGeometry(0.2, 2.1, 17, 4, 1)).rotateY(Math.PI / 4).translate(0, 8.5, 0);
    A.add('s', top, { x: 2.3, y: 26.6, z: 0.4, c: st, c2: dk, rz: -0.12, rx: 0.07 }); A.add('s', P.cone(0.9, 3.2, 4), { x: 3.2, y: 44, z: 0.5, c: dk, rz: -0.12 });
    A.add('g', P.box(0.6, 7, 1.2), { x: 0.5, y: 24.6, c: gl, rz: 0.1 }); A.add('g', P.sph(1.2, 8, 6), { x: 0.8, y: 23.6, c: gl });
    ring(8, (a, i) => A.add('s', P.blob(0.7 + (i % 3) * 0.5, i, 0.4), { x: Math.cos(a) * (3 + (i % 3)), y: 14 + (i % 4) * 4, z: Math.sin(a) * (3 + (i % 3)), c: st, c2: dk }));
  } else {
    A.add('s', shaft(0, H, 1), { y: 3.6, c: st, c2: dk }); A.add('s', P.cone(1.5, 5, 4).rotateY(Math.PI / 4), { y: H + 3.4, c: dk });
    for (const y of [10, 20, 29]) A.add('g', P.box(0.5, 4.2, 0.4), { y, z: 2.55 - y * 0.036, c: gl });
    [[13, 0.4, 0], [22, 0.9, 0.5], [31, 0.3, 1.2]].forEach(([y, rx, rz], i) => A.add('g', P.tor(8 - i * 1.4, 0.34, TAU, 5, 40), { y: y + 3.6, rx: Math.PI / 2 + rx * 0.5, rz, c: gl }));
  }
  return A.build();
}
function dish(o) {
  const A = new Acc(), met = o.a || '#9aa0a8', dk = o.b || '#4a4e56', gl = o.g || '#ff4030';
  A.add('s', P.cyl(8, 7, 3, 10), { y: -1.5, c: '#6a6a66' });
  ring(4, (a) => { const x = Math.cos(a) * 3, z = Math.sin(a) * 3; A.add('o', tube([V(x * 1.7, 0, z * 1.7), V(x * 0.9, 14, z * 0.9), V(x * 0.55, 27, z * 0.55)], 0.5, 0.35, 5), { c: met, c2: dk }); }, Math.PI / 4);
  for (let y = 4; y < 27; y += 4.6) { const w = 5.1 - y * 0.09; A.add('o', P.tor(w * 0.8, 0.14, TAU, 4, 4).rotateX(Math.PI / 2).rotateY(Math.PI / 4), { y, c: dk }); }
  A.add('o', P.cyl(2.2, 1.6, 2.4, 8), { y: 27, c: dk });
  A.add('o', P.cap(11, 1.0, 22), { y: 33, x: 1.5, rz: 0.55, ry: 0.4, rx: 0, s: [1, 0.5, 1], c: met, c2: dk, j: 0.08 });
  A.add('o', tube([V(1.5, 28, 0), V(6, 36, 3), V(10, 41.4, 5.4)], 0.2, 0.2, 4), { c: dk }); A.add('o', P.sph(0.9, 8, 6), { x: 10.2, y: 41.8, z: 5.6, c: dk });
  A.add('g', P.sph(0.8, 8, 6), { y: 30.4, c: gl }); A.add('g', P.sph(0.5, 8, 6), { x: 4.6, y: 3.4, z: 4.2, c: gl });
  ring(6, (a, i) => A.add('o', P.box(7, 3.4, 3.2), { x: Math.cos(a) * 15, z: Math.sin(a) * 15, y: -0.5, ry: -a, c: i % 2 ? '#5a6a50' : '#7a6a48', c2: dk }), 0.2);
  ring(9, (a) => A.add('o', P.cyl(0.9, 0.9, 1.2, 6), { x: Math.cos(a) * 11, z: Math.sin(a) * 11, y: -0.4, c: '#8a7a58' }), 0.1);
  return A.build();
}
function crash(o) {
  const A = new Acc(), met = o.a || '#5a5650', dk = o.b || '#26221e', gl = o.g || '#ff7020';
  const g = new THREE.Group(); // skrog: langstrakt kjerne, lett nedtrykt, flyttet i et gruve
  const hull = loft([-18, -12, -4, 6, 14, 20].map((x, i) => { const w = [0.8, 5.4, 7.6, 8, 5.4, 1.4][i], h = [1, 4.2, 5.4, 5.2, 4.2, 1.4][i], ring = []; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ring.push(V(x, 3.4 + Math.sin(a) * h * (Math.sin(a) < 0 ? 0.75 : 1), Math.cos(a) * w)); } return ring; }), true);
  A.add('o', hull, { c: met, c2: dk, j: 0.12, ry: 0.25, rz: -0.18, y: 0.5 });
  A.add('o', P.box(7, 0.8, 16), { x: 4, y: 3.4, z: -9, c: met, c2: dk, rx: 0.4, rz: -0.18, ry: 0.25 });
  A.add('o', P.box(7, 0.8, 8), { x: 2, y: 9, z: 12, c: dk, rx: -0.3, rz: -0.5, ry: 0.5 });
  A.add('o', P.box(1.2, 9, 8), { x: 14, y: 6, z: 1.8, c: dk, rz: -0.18, ry: 0.25, rx: 0.1 });
  A.add('g', P.box(5, 0.7, 0.4), { x: -8, y: 3.9, z: 7, c: gl, ry: 0.25 }); A.add('g', P.cone(1.4, 4, 6), { x: 8, y: 8.4, z: -1.8, c: gl, rx: 0.2 });
  for (let i = 0; i < 14; i++) { const t = i / 14, h = hsh(i, 2, 3); A.add('o', P.box(1.6 + h * 3, 0.4 + h, 1.2 + h * 2), { x: -22 - t * 20 + (h - 0.5) * 8, z: -4 - t * 10 + (hsh(i, 5, 1) - 0.5) * 8, y: -0.3, ry: h * 6, c: i % 3 ? met : dk, c2: dk }); if (i % 4 === 0) A.add('g', P.cone(0.5, 1.5, 5), { x: -22 - t * 20, z: -4 - t * 10, y: -0.2, c: gl }); }
  A.add('s', P.blob(1, 3, 0.25), { x: -20, z: -3, y: -1.5, s: [14, 2, 9], c: '#2a2420', c2: '#171310' });
  return A.build();
}
function vents(o) {
  const A = new Acc(), cr = o.a || '#d8c040', dk = o.b || '#6a5a22', gl = o.g || '#ffe040', r = rng(17);
  A.add('s', P.blob(1, 8, 0.15), { y: -3.2, s: [20, 5, 18], c: dk, c2: cr });
  ring(6, (a, i) => { const d = i === 0 ? 0 : 7 + r() * 5, h = i === 0 ? 20 : 6 + r() * 10, x = Math.cos(a) * d, z = Math.sin(a) * d; A.add('s', P.cyl(3 + h * 0.18, 1.2 + h * 0.04, h, 9), { x, z, y: -1.2, c: dk, c2: cr, j: 0.2 }); A.add('g', P.cyl(1.2 + h * 0.04, 0.9, 0.5, 9), { x, z, y: h - 1.4, c: gl }); A.add('g', P.cone(0.8, 2 + h * 0.15, 6), { x, z, y: h - 1.0, c: mix(gl, '#ffffff', 0.3) }); });
  ring(18, (a, i) => A.add('s', P.blob(0.6 + r() * 1.3, i, 0.4), { x: Math.cos(a) * (14 + r() * 3), z: Math.sin(a) * (14 + r() * 3), y: -0.4, c: cr, c2: dk }), 0.1);
  return A.build();
}
function spire(o) {
  const A = new Acc(), st = o.a || '#2a2224', dk = o.b || '#120c0e', gl = o.g || '#ff6a20', r = rng(19);
  A.add('s', P.cone(5, 40, 7), { y: -1.5, c: st, c2: mix(st, '#6a5a58', 0.2), s: [1, 1, 1] });
  ring(6, (a, i) => { const h = 12 + r() * 16, d = 6 + r() * 4; A.add('s', P.cone(2 + r() * 1.6, h, 6), { x: Math.cos(a) * d, z: Math.sin(a) * d, y: -1.5, rx: Math.sin(a) * 0.3, rz: -Math.cos(a) * 0.3, c: dk, c2: st }); });
  for (let k = 0; k < 4; k++) { const a0 = k * 1.57, vp = []; for (let i = 0; i <= 12; i++) { const t = i / 12, rad = 5 * (1 - t * 0.92) + 0.1, a = a0 + t * 4; vp.push(V(Math.cos(a) * rad, t * 36, Math.sin(a) * rad)); } A.add('g', tube(vp, 0.3, 0.14, 4), { c: gl }); }
  A.add('g', P.disc(15), { y: 0.1, c: mix(gl, '#000000', 0.35) }); A.add('g', P.tor(14.5, 0.3, TAU, 4, 36).rotateX(Math.PI / 2), { y: 0.3, c: gl });
  ring(10, (a, i) => A.add('s', P.blob(1.0 + r() * 1.6, i, 0.4), { x: Math.cos(a) * (15.5 + r() * 2), z: Math.sin(a) * (15.5 + r() * 2), y: -0.4, c: dk, c2: st }), 0.2);
  return A.build();
}
// langskip (fjord) og vrak (siren): samme skrog, ulik tilstand
function ship(o) {
  const A = new Acc(), wood = o.a || '#7a4a2a', dk = o.b || '#3a2414', gl = o.g || '#ffd080', wreck = !!o.wreck, L = 17;
  const st = [-1, -0.8, -0.5, -0.2, 0.1, 0.4, 0.7, 0.9, 1].map(f => f * L), rings = [];
  for (const x of st) {
    const f = Math.abs(x) / L, w = 5.2 * Math.pow(Math.max(0.02, 1 - f * f), 0.6), lift = 3.4 + 7 * Math.pow(f, 3.2), ring = [];
    for (let k = 0; k <= 8; k++) { const a = -Math.PI / 2 + k / 8 * Math.PI; ring.push(V(x, lift * (1 - Math.cos(a)) * 0.0 + 4.4 * (1 - Math.cos(a)) * 0.5 + (k === 0 || k === 8 ? lift - 4.4 * 0 : 0) + 0.6, Math.sin(a) * w)); }
    rings.push(ring);
  }
  const hull = loft(rings, false);
  A.add('o', hull, { c: wood, c2: mix(wood, '#ffffff', 0.12), j: 0.14 }); A.add('o', hull, { c: mix(wood, dk, 0.5), s: [0.94, 0.9, 0.9], y: 0.2 });
  for (let i = -3; i <= 3; i++) A.add('o', P.box(0.5, 0.45, 8.6 * (1 - Math.abs(i) * 0.1)), { x: i * 3.5, y: 2.2, c: dk });
  if (!wreck) {
    A.add('o', tube([V(-L, 8, 0), V(-L - 2.5, 13, 0), V(-L - 1, 17, 0)], 0.7, 0.5, 6), { c: wood });
    A.add('o', P.cone(1.4, 3.6, 6), { x: -L - 1.4, y: 16.4, rz: 1.2, c: wood, c2: dk }); A.add('g', P.sph(0.28, 5, 4), { x: -L - 2.4, y: 17.4, z: 0.7, c: gl }); A.add('g', P.sph(0.28, 5, 4), { x: -L - 2.4, y: 17.4, z: -0.7, c: gl });
    A.add('o', tube([V(L, 8, 0), V(L + 1.5, 14, 0), V(L + 0.5, 17, 0)], 0.5, 0.35, 5), { c: wood });
    A.add('o', P.cyl(0.55, 0.4, 24, 6), { x: 0, y: 1, c: dk }); A.add('o', P.cyl(0.3, 0.3, 14, 5), { x: 0, y: 20, rz: Math.PI / 2, c: dk, ry: 0 });
    for (let i = 0; i < 4; i++) A.add('o', P.box(0.3, 4.6, 7.6), { x: 0.2, y: 14 - i * 0.0 + 3.8 - 3.8 + (i === 0 ? 0 : 0), z: 0, c: i % 2 ? '#d8d0c0' : '#a02a24', s: [1, 1, 1], rz: 0 }), A.s;
  } else {
    A.add('o', P.cyl(0.55, 0.35, 10, 6), { y: 1, c: dk, rz: 0.35, x: 1 }); A.add('o', P.cyl(0.3, 0.3, 9, 5), { x: 4.4, y: 7.6, c: dk, rz: 1.1 });
    A.add('o', P.box(0.2, 4.2, 5), { x: 2.6, y: 4, c: '#6a6a60', rz: 0.35, rx: 0.2 });
    for (let i = -5; i <= 1; i++) A.add('o', tube([V(i * 3.6, 1, -4.8), V(i * 3.6 + 0.4, 6.5, -4.4), V(i * 3.6, 9.5 - i * 0.5, -2)], 0.34, 0.2, 5), { c: dk });
    A.add('g', P.sph(0.7, 7, 5), { x: -4, y: 6.8, z: 2, c: gl }); A.add('g', P.sph(0.45, 7, 5), { x: 7, y: 3.2, z: -3, c: gl });
  }
  if (!wreck) ring(8, (a, i) => { if (i % 1) return; }, 0);
  for (const sx of [-1, 1]) for (let i = -4; i <= 4; i++) A.add('o', P.cyl(1.0, 1.0, 0.3, 10).rotateX(Math.PI / 2), { x: i * 3.6, y: 3.6, z: sx * 5.2 * Math.pow(Math.max(0.02, 1 - (i * 3.6 / L) ** 2), 0.6) + sx * 0.2, c: i % 2 ? '#c8b060' : '#a02a24', s: [1, 1, 1] });
  return A.build({ tilt: wreck ? [0.12, 0.25] : [0.0, 0.0] });
}
function hatchery(o) {
  const A = new Acc(), fl = o.a || '#7a3a5a', dk = o.b || '#3a1a2e', gl = o.g || '#ff80d0', r = rng(23);
  A.add('o', P.cap(14, 1.5, 22).scale(1, 0.85, 1), { y: -0.5, c: fl, c2: mix(fl, '#ffffff', 0.12), j: 0.12 });
  ring(10, (a, i) => A.add('o', tube([V(Math.cos(a) * 14, 0, Math.sin(a) * 14), V(Math.cos(a) * 10, 9, Math.sin(a) * 10), V(Math.cos(a) * 2, 12, Math.sin(a) * 2)], 0.7, 0.3, 5), { c: dk, c2: fl }));
  ring(10, (a, i) => { const d = 18 + r() * 6, h = 3 + r() * 3; A.add('o', P.blob(1, i, 0.1), { x: Math.cos(a) * d, z: Math.sin(a) * d, y: h * 0.4, s: [2.4, h, 2.4], c: fl, c2: dk }); A.add('g', P.sph(1.1, 7, 5), { x: Math.cos(a) * d, z: Math.sin(a) * d, y: h * 0.7, c: gl }); }, 0.3);
  ring(7, (a, i) => A.add('o', P.cone(0.9, 6 + r() * 6, 5), { x: Math.cos(a) * (3 + r() * 3), z: Math.sin(a) * (3 + r() * 3), y: 11, rx: Math.sin(a) * 0.5, rz: -Math.cos(a) * 0.5, c: dk, c2: fl }));
  A.add('g', P.sph(2.4, 9, 6), { y: 9, z: 9.5, c: gl, s: [1.2, 1.4, 0.6] });
  ring(8, (a, i) => A.add('o', tube([V(Math.cos(a) * 14, 0, Math.sin(a) * 14), V(Math.cos(a) * 22, 1, Math.sin(a) * 22), V(Math.cos(a + 0.7) * 30, -1, Math.sin(a + 0.7) * 30)], 0.9, 0.2, 5), { c: dk, c2: fl }), 0.2);
  return A.build();
}
function skytower(o) {
  const A = new Acc(), st = o.a || '#f0eee8', dk = o.b || '#b8a888', gl = o.g || '#ffe8a0';
  A.add('s', P.cyl(9, 7, 3, 12), { y: -1.5, c: dk }); A.add('s', P.cyl(5.4, 4.6, 8, 12), { y: 1.2, c: st, c2: dk });
  for (let i = 0; i < 5; i++) A.add('s', P.cyl(4.4 - i * 0.42, 4.0 - i * 0.42, 8, 12), { y: 9 + i * 7.6, c: st, c2: mix(st, dk, 0.4) }), A.add('s', P.tor(4.6 - i * 0.4, 0.42, TAU, 5, 20).rotateX(Math.PI / 2), { y: 16.6 + i * 7.6, c: dk });
  A.add('s', P.cyl(5.4, 4.8, 1.2, 12), { y: 46.8, c: dk }); A.add('s', P.cone(4.2, 7, 12), { y: 48, c: st, c2: dk });
  A.add('g', P.sph(1.4, 8, 6), { y: 57, c: gl });
  for (let i = 0; i < 4; i++) { const a = i * 1.57; A.add('s', P.tor(11 + i, 0.55, TAU, 5, 36).rotateX(Math.PI / 2), { y: 22 + i * 7, rx: Math.sin(a) * 0.06, c: st, c2: dk }); A.add('g', P.sph(0.65, 6, 5), { x: Math.cos(a * 2.3 + i) * (11 + i), y: 22 + i * 7 + 0.3, z: Math.sin(a * 2.3 + i) * (11 + i), c: gl }); }
  ring(6, (a, i) => A.add('s', P.box(2.4, 6 + (i % 3) * 2, 2.4), { x: Math.cos(a) * 12, z: Math.sin(a) * 12, y: -1, c: st, c2: dk, ry: -a }));
  return A.build();
}
function circle(o) {
  const A = new Acc(), st = o.a || '#8a8a84', dk = o.b || '#4c4c48', gl = o.g || '#80e0c0', r = rng(29), n = 12;
  ring(n, (a, i) => { const h = 8 + r() * 4.5, x = Math.cos(a) * 15, z = Math.sin(a) * 15; A.add('s', P.cone(1.9, h, 5).scale(1, 1, 0.7), { x, z, y: -1.5, ry: -a, rx: (r() - 0.5) * 0.08, rz: (r() - 0.5) * 0.08, c: st, c2: dk, j: 0.2 }); A.add('s', P.box(3.6, h - 1, 2.4), { x, z, y: -1.5, ry: -a, c: st, c2: dk, j: 0.2, s: [1, 1, 1] }); });
  for (let i = 0; i < n; i += 3) { const a1 = i / n * TAU, a2 = (i + 1) / n * TAU, am = (a1 + a2) / 2, h = 8.6; A.add('s', P.box(2.4, 1.8, 15 * 2 * Math.sin(Math.PI / n) + 2.6), { x: Math.cos(am) * 15 * Math.cos(Math.PI / n), z: Math.sin(am) * 15 * Math.cos(Math.PI / n), y: h, ry: -am, c: st, c2: dk }); }
  ring(9, (a, i) => A.add('s', P.blob(1.2 + (i % 3) * 0.6, i, 0.35), { x: Math.cos(a) * (2.4 + (i % 2) * 1.5), z: Math.sin(a) * (2.4 + (i % 2) * 1.5), y: i * 0.35, c: st, c2: dk }));
  A.add('s', P.cyl(4.2, 3.4, 3.2, 8), { y: -0.5, c: dk, c2: st }); A.add('g', P.shard(0.7, 4, 5), { y: 2.6, c: mix(gl, '#000000', 0.3), c2: gl });
  ring(12, (a, i) => A.add('g', P.box(0.8, 0.12, 1.4), { x: Math.cos(a) * 9.5, z: Math.sin(a) * 9.5, y: 0.1, ry: -a, c: gl }), 0.13);
  return A.build();
}
function church(o) {
  const A = new Acc(), wood = o.a || '#2e2218', roof = o.b || '#14100c', gl = o.g || '#ffb860';
  A.add('s', P.box(19, 3, 11), { y: -1.5, c: '#6a665e' });
  A.add('o', P.box(15, 9, 8.4), { y: 1.4, c: wood, c2: mix(wood, '#6a4a2a', 0.3) });
  const tier = (w, d, y, h) => { A.add('o', P.cone(1, h, 4).rotateY(Math.PI / 4), { y, s: [w * 0.75, 1, d * 0.75], c: roof, c2: mix(roof, '#4a3a2a', 0.3), j: 0.2 }); };
  tier(17, 10.5, 9.4, 6); A.add('o', P.box(9, 6, 6.2), { y: 14.4, c: wood }); tier(11, 8, 20, 7); A.add('o', P.box(5, 6, 4.4), { y: 26, c: wood }); tier(7.4, 6, 31, 7.4); A.add('o', P.cyl(1.0, 0.8, 5, 6), { y: 38, c: wood }); tier(3.2, 3.2, 42, 7);
  for (const [x, y, h] of [[8.2, 9.2, 3.4], [-8.2, 9.2, 3.4]]) { A.add('o', tube([V(x, y, 0), V(x + Math.sign(x) * 1.6, y + h * 0.7, 0), V(x + Math.sign(x) * 2.6, y + h + 0.6, 0)], 0.3, 0.1, 5), { c: wood }); }
  A.add('o', P.box(6, 5, 4), { z: 6.3, y: 1.4, c: wood }); tier(7, 5.4, 6.4, 3.6); A.add('o', P.box(2.2, 3.8, 0.4), { z: 8.4, y: 1.4, c: '#0c0806' }); A.add('g', P.box(1.6, 3.2, 0.2), { z: 8.5, y: 1.6, c: gl });
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) A.add('g', P.box(0.9, 1.6, 0.3), { x: sx * 5, z: 4.4, y: 4.6, c: gl, s: [1, 1, 1] }), A.s;
  ring(6, (a, i) => A.add('o', P.cyl(0.3, 0.3, 9 + (i % 2) * 2, 4), { x: Math.cos(a) * 14, z: Math.sin(a) * 9, y: -1, c: wood }));
  return A.build();
}
function volcano(o) {
  const A = new Acc(), st = o.a || '#2e2622', dk = o.b || '#1a1412', gl = o.g || '#ff6a1a', r = rng(31);
  const prof = [[26, -2], [21, 4], [15, 11], [10, 19], [7.2, 25], [6, 27.5]], rings = [];
  for (const [rad, y] of prof) { const ringp = []; for (let k = 0; k < 18; k++) { const a = k / 18 * TAU, rr = rad * (1 + (vn(Math.cos(a) * 3, y * 0.3, Math.sin(a) * 3) - 0.5) * 0.28); ringp.push(V(Math.cos(a) * rr, y, Math.sin(a) * rr)); } rings.push(ringp); }
  A.add('s', loft(rings, true), { c: st, c2: mix(st, '#6a5a52', 0.3), j: 0.2 });
  A.add('s', P.tor(6.6, 1.2, TAU, 5, 18).rotateX(Math.PI / 2), { y: 27.5, c: dk });
  A.add('g', P.disc(5.6), { y: 27, c: gl });
  for (let k = 0; k < 5; k++) { const a = k * 1.3 + r(), pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6, rad = 6.2 + t * 19 + (r() - 0.5), y = 27.4 - t * 28; pts.push(V(Math.cos(a + Math.sin(t * 5) * 0.14) * rad, y, Math.sin(a + Math.sin(t * 5) * 0.14) * rad)); } A.add('g', tube(pts, 0.55, 0.2, 4), { c: gl }); }
  ring(7, (a, i) => A.add('s', P.blob(1.2 + r() * 2.2, i, 0.4), { x: Math.cos(a) * (24 + r() * 5), z: Math.sin(a) * (24 + r() * 5), y: -0.4, c: dk, c2: st }), 0.3);
  ring(8, (a, i) => A.add('g', P.sph(0.8 + r() * 0.6, 6, 5), { x: Math.cos(a + 0.2) * (2 + r() * 4), z: Math.sin(a + 0.2) * (2 + r() * 4), y: 33 + i * 3 + r() * 2, c: mix(gl, '#ffd080', 0.3) }));
  return A.build();
}
function bonegate(o) {
  const A = new Acc(), bone = o.a || '#d8d2c0', dk = o.b || '#5a5446', gl = o.g || '#a0ffd0', r = rng(37);
  for (const sx of [-1, 1]) {
    const x = sx * 10;
    A.add('s', P.cyl(5, 4.2, 2.2, 8), { x, y: -1.5, c: dk });
    for (let i = 0; i < 12; i++) A.add('o', P.blob(1, i, 0.12), { x: x + Math.sin(i * 1.7) * 0.4, y: 0.7 + i * 1.7, z: Math.cos(i * 1.2) * 0.4, s: [2.7 - i * 0.06, 1.0, 2.5 - i * 0.06], ry: i * 0.7, c: bone, c2: mix(bone, dk, 0.25), j: 0.1 });
    A.add('o', P.blob(1, 5, 0.1), { x, y: 23.4, s: [2.8, 2.4, 3.2], c: bone }); A.add('o', P.blob(1, 6, 0.1), { x, y: 21.6, z: 1.9, s: [1.9, 1.0, 1.9], c: mix(bone, dk, 0.2) });
    for (const e of [-1, 1]) A.add('g', P.sph(0.5, 6, 5), { x: x + e * 1.1, y: 24, z: 2.5, c: gl });
    A.add('o', tube([V(x, 19, 0), V(x + sx * 4, 21, 0), V(x + sx * 7, 14, 0)], 0.5, 0.2, 5), { c: bone }); A.add('o', tube([V(x, 17, 0), V(x + sx * 5, 17, 0), V(x + sx * 9, 8, 0)], 0.5, 0.2, 5), { c: bone });
  }
  A.add('o', tube([V(-11, 20.4, 0), V(-6, 29, 0), V(0, 32, 0), V(6, 29, 0), V(11, 20.4, 0)], 1.3, 1.3, 7), { c: bone, c2: mix(bone, dk, 0.2) });
  for (let i = -3; i <= 3; i++) A.add('o', P.cone(0.5, 3 - Math.abs(i) * 0.3, 5), { x: i * 2.3, y: 29.5 - Math.abs(i) * 1.7, rx: Math.PI, c: bone });
  A.add('g', P.disc(10.5).rotateX(Math.PI / 2).scale(0.82, 1.25, 1), { y: 17, c: mix(gl, '#000000', 0.55) }); A.add('g', P.disc(10.5).rotateX(-Math.PI / 2).scale(0.82, 1.25, 1), { y: 17, c: mix(gl, '#000000', 0.55) });
  ring(14, (a, i) => A.add('o', P.blob(0.7 + r() * 0.9, i, 0.3), { x: Math.cos(a) * (14 + r() * 5), z: Math.sin(a) * (14 + r() * 5), y: -0.2, s: [1, 0.8, 1], c: bone, c2: dk }), 0.2);
  return A.build();
}
function rainbow(o) {
  const A = new Acc(), cols = ['#ff4a4a', '#ff9a3a', '#ffe84a', '#5aff6a', '#4ad0ff', '#6a6aff', '#c05aff'], st = o.a || '#f4f2ec', dk = o.b || '#b0a898';
  cols.forEach((c, i) => { const rad = 26 - i * 0.9; A.add('g', tube(arcPts(0, -1.5, rad, 0, Math.PI, 28, 0, rad * 0.9).reverse(), 0.5, 0.5, 5, false), { c, j: 0.04 }); });
  for (const sx of [-1, 1]) { const x = sx * 24; A.add('s', P.cyl(5.2, 4.6, 3, 8), { x, y: -1.5, c: dk }); A.add('s', P.cyl(3.2, 2.8, 9, 8), { x, y: 1.5, c: st, c2: dk }); A.add('s', P.tor(3.4, 0.5, TAU, 5, 14).rotateX(Math.PI / 2), { x, y: 10, c: dk }); A.add('g', P.sph(1.1, 8, 6), { x, y: 12.4, c: '#ffffff' }); }
  ring(14, (a, i) => A.add('g', P.sph(0.3, 5, 4), { x: Math.cos(a) * 5, z: Math.sin(a) * 5, y: 1 + (i % 5) * 2, c: cols[i % 7] }));
  return A.build();
}
function bazaar(o) {
  const A = new Acc(), r = rng(41), cl = [o.a || '#8a5ad0', '#d05a9a', '#5ac0d0', '#e0b040'], wood = o.b || '#3a2a4a', gl = o.g || '#ffd890';
  A.add('o', P.cyl(7.4, 6.6, 2, 12), { y: -0.5, c: '#4a3a62' });
  A.add('o', P.cone(1, 11, 8).scale(7.5, 1, 7.5), { y: 4.6, c: cl[0], c2: mix(cl[0], '#ffffff', 0.2), j: 0.1 }); A.add('o', P.cyl(7.4, 7.4, 4.8, 12), { y: 0.2, c: cl[1], c2: cl[0], j: 0.06 });
  A.add('o', P.cyl(0.35, 0.2, 7, 5), { y: 14.6, c: wood }); A.add('g', P.sph(0.8, 7, 5), { y: 21.8, c: gl });
  A.add('o', P.box(2.4, 3.6, 0.3), { z: 7.1, y: 0.8, c: '#140c1e' }); A.add('g', P.box(1.8, 3.0, 0.2), { z: 7.2, y: 1, c: gl });
  ring(5, (a, i) => { const d = 15 + r() * 3, x = Math.cos(a) * d, z = Math.sin(a) * d, c = cl[i % 4]; A.add('o', P.box(5, 3, 3.4), { x, z, y: -0.5, ry: -a, c: wood }); A.add('o', P.box(6, 0.3, 4.2), { x, z, y: 4.4, ry: -a, rx: 0.2, c, c2: mix(c, '#ffffff', 0.2) }); A.add('o', P.cyl(0.2, 0.2, 4.6, 4), { x: x + Math.cos(a + 1.57) * 2.8, z: z + Math.sin(a + 1.57) * 2.8, y: -0.5, c: wood }); A.add('g', P.sph(0.35, 5, 4), { x, z, y: 5.2, c: gl }); }, 0.2);
  ring(8, (a, i) => { const x = Math.cos(a) * 22, z = Math.sin(a) * 22; A.add('o', P.cyl(0.25, 0.2, 14, 5), { x, z, y: -1, c: wood }); A.add('o', P.box(0.2, 7, 2.8), { x: x + Math.cos(a + 1.57) * 0.1, z, y: 6, ry: -a + 1.57, c: cl[i % 4], c2: mix(cl[i % 4], '#000000', 0.3), j: 0.1, rz: 0.08 }); A.add('g', P.sph(0.3, 5, 4), { x, z, y: 13.2, c: gl }); });
  return A.build();
}
function lighthouse(o) {
  const A = new Acc(), gold = o.a || '#e8c060', wh = o.b || '#f4ecd8', gl = o.g || '#fff0b0';
  A.add('s', P.cyl(9, 7.4, 3, 10), { y: -1.5, c: '#a89870' });
  for (let i = 0; i < 6; i++) { const rb = 5.6 - i * 0.55; A.add('s', P.cyl(rb, rb - 0.55, 6, 10), { y: 1.4 + i * 5.6, c: i % 2 ? gold : wh, c2: mix(i % 2 ? gold : wh, '#000000', 0.2), j: 0.07 }); }
  A.add('s', P.cyl(4.4, 4.6, 1.2, 10), { y: 35, c: '#8a7048' }); A.add('s', P.tor(4.4, 0.25, TAU, 4, 14).rotateX(Math.PI / 2), { y: 36.8, c: '#8a7048' });
  A.add('g', P.cyl(2.8, 2.8, 5, 10), { y: 36, c: gl, c2: mix(gl, '#ffa040', 0.4) }); A.add('o', P.cyl(3.4, 3.4, 0.5, 10), { y: 41, c: '#6a5430' }); A.add('o', P.cone(3.4, 4.6, 10), { y: 41.4, c: gold, c2: '#a07a30' }); A.add('g', P.sph(0.5, 6, 5), { y: 46.5, c: gl });
  A.add('s', P.box(2.6, 4.4, 0.4), { z: 5.5, y: -0.3, c: '#4a3a22' });
  ring(7, (a, i) => A.add('s', P.blob(1.4 + (i % 3) * 0.9, i, 0.3), { x: Math.cos(a) * (10 + (i % 2) * 2), z: Math.sin(a) * (10 + (i % 2) * 2), y: -0.3, c: '#a89870', c2: '#7a6a4a' }));
  return A.build();
}
function armillary(o) {
  const A = new Acc(), gold = o.a || '#f0dcb0', dk = o.b || '#a89878', gl = o.g || '#ffe8c0';
  A.add('s', P.cyl(9, 8, 2.4, 12), { y: -1.5, c: dk }); A.add('s', P.cyl(5.5, 4.4, 5, 12), { y: 0.9, c: gold, c2: dk }); A.add('s', P.cyl(4.2, 1.6, 4, 12), { y: 5.9, c: gold });
  A.add('g', P.sph(3.6, 14, 10), { y: 17.5, c: gl, c2: mix(gl, '#ffffff', 0.5) });
  [[0, 0, 11.5], [Math.PI / 2, 0, 12.5], [0.9, 0.9, 13.5], [-0.9, 0.6, 14.6]].forEach(([rx, rz, R], i) => A.add('s', P.tor(R, 0.5, TAU, 6, 44), { y: 17.5, rx, rz, c: gold, c2: dk, j: 0.08 }));
  ring(8, (a, i) => A.add('g', P.sph(0.4, 5, 4), { x: Math.cos(a) * 12.5, y: 17.5, z: Math.sin(a) * 12.5, c: gl }));
  ring(6, (a) => A.add('s', P.cyl(0.9, 0.7, 7, 6), { x: Math.cos(a) * 14, z: Math.sin(a) * 14, y: -1, c: gold, c2: dk }));
  return A.build();
}
function shards(o) {
  const A = new Acc(), st = o.a || '#8a88c8', dk = o.b || '#2a2848', gl = o.g || '#c8b8ff', r = rng(43);
  A.add('s', P.cyl(5, 3.6, 5, 7), { y: -1.5, c: dk, c2: st }); A.add('g', P.sph(2.2, 10, 8), { y: 13, c: gl });
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU + r() * 0.4, d = 5 + r() * 12, y = 6 + r() * 26, s = 1.6 + r() * 3.2;
    A.add('s', P.blob(s, i, 0.38), { x: Math.cos(a) * d, z: Math.sin(a) * d, y, s: [1, 1.4, 0.7], ry: r() * 6, rx: (r() - 0.5) * 1.2, rz: (r() - 0.5) * 1.2, c: st, c2: dk, j: 0.2 });
    A.add('g', P.box(0.18, s * 1.6, 0.18), { x: Math.cos(a) * d + 0.2, z: Math.sin(a) * d, y: y - s * 0.4, c: gl, rz: r() });
  }
  ring(5, (a, i) => A.add('g', P.shard(0.6, 3.2 + i * 0.4, 5), { x: Math.cos(a) * 3, z: Math.sin(a) * 3, y: 3, rx: Math.sin(a) * 0.5, rz: -Math.cos(a) * 0.5, c: mix(gl, '#000000', 0.3), c2: gl }));
  return A.build();
}
function ringgate(o) {
  const A = new Acc(), st = o.a || '#4a3a7a', dk = o.b || '#1e1636', gl = o.g || '#c070ff';
  for (const sx of [-1, 1]) { A.add('s', P.box(7, 4, 7), { x: sx * 13, y: -1.5, c: dk, c2: st }); A.add('s', P.box(4.4, 2.4, 4.4), { x: sx * 13, y: 2.5, c: st }); }
  A.add('s', P.tor(14, 2.4, TAU, 8, 40), { y: 17, c: st, c2: dk, j: 0.2 });
  A.add('g', P.tor(14, 0.5, TAU, 5, 40), { y: 17, z: 2.3, c: gl }); A.add('g', P.tor(14, 0.5, TAU, 5, 40), { y: 17, z: -2.3, c: gl });
  [0.8, 0.6, 0.4, 0.2].forEach((f, i) => { A.add('g', P.tor(11.6 * f + 0.4, 0.18, TAU, 4, 30), { y: 17, c: mix(gl, '#000000', 0.45 + i * 0.05) }); });
  A.add('g', P.disc(11.6).rotateX(Math.PI / 2), { y: 17, c: mix(gl, '#000000', 0.7) }); A.add('g', P.disc(11.6).rotateX(-Math.PI / 2), { y: 17, c: mix(gl, '#000000', 0.7) });
  ring(8, (a, i) => A.add('s', P.shard(0.8, 3 + (i % 3) * 1.4, 4), { x: Math.cos(a) * 18, z: Math.sin(a) * 18, y: 2 + (i % 4) * 3, rx: i * 0.3, rz: i * 0.7, c: st, c2: dk }));
  ring(5, (a, i) => A.add('g', P.sph(0.5, 5, 4), { x: Math.cos(a) * 6, z: Math.sin(a) * 2 + (i % 2) * 1, y: 6 + i * 2.2, c: gl }));
  return A.build();
}
function orrery(o) {
  const A = new Acc(), st = o.a || '#c8d0e0', dk = o.b || '#4a5470', gl = o.g || '#ffe8a0', pl = ['#ff7a5a', '#5ac0ff', '#e0c070', '#a0ff90'];
  A.add('s', P.cyl(13, 12, 2.4, 20), { y: -1.5, c: dk }); A.add('s', P.cyl(10, 9, 1.8, 20), { y: 0.9, c: st, c2: dk });
  A.add('s', P.cyl(2.4, 1.6, 12, 8), { y: 2.7, c: st, c2: dk });
  A.add('g', P.sph(3.0, 12, 8), { y: 17.5, c: gl, c2: mix(gl, '#ffffff', 0.4) });
  pl.forEach((c, i) => { const R = 6 + i * 3.4, a = i * 1.7; A.add('s', P.tor(R, 0.14, TAU, 4, 40), { y: 17.5, c: dk, rz: 0.1 * i }); A.add('o', P.sph(0.8 + i * 0.25, 10, 8), { x: Math.cos(a) * R, y: 17.5, z: Math.sin(a) * R, c, c2: mix(c, '#000000', 0.4), j: 0.08 }); A.add('o', tube([V(0, 17.5, 0), V(Math.cos(a) * R * 0.5, 17.8, Math.sin(a) * R * 0.5), V(Math.cos(a) * R, 17.5, Math.sin(a) * R)], 0.12, 0.1, 4), { c: dk }); });
  ring(8, (a, i) => { const x = Math.cos(a) * 16, z = Math.sin(a) * 16; A.add('s', P.cyl(0.8, 0.6, 6 + (i % 2) * 3, 6), { x, z, y: -1, c: st, c2: dk }); A.add('g', P.sph(0.35, 5, 4), { x, z, y: 5.4 + (i % 2) * 3, c: gl }); });
  return A.build();
}
function keep(o) {
  const A = new Acc(), st = o.a || '#8a8a92', dk = o.b || '#4a4a56', gl = o.g || '#ffb060';
  A.add('s', P.box(22, 3, 22), { y: -1.5, c: dk, c2: st }); A.add('s', P.box(15, 36, 15), { y: 1, c: st, c2: dk, j: 0.1 });
  A.add('s', P.box(18, 2.4, 18), { y: 35, c: dk });
  for (let i = -3; i <= 3; i++) for (const [x, z, w, d] of [[i * 2.4, 8.7, 1.4, 1.2], [i * 2.4, -8.7, 1.4, 1.2], [8.7, i * 2.4, 1.2, 1.4], [-8.7, i * 2.4, 1.2, 1.4]]) A.add('s', P.box(w, 2.2, d), { x, z, y: 37.4, c: st });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { A.add('s', P.cyl(2.8, 2.5, 46, 8), { x: sx * 8.2, z: sz * 8.2, y: 1, c: st, c2: dk }); A.add('s', P.cone(3.4, 7.5, 8), { x: sx * 8.2, z: sz * 8.2, y: 47, c: dk }); }
  A.add('o', P.cyl(0.18, 0.18, 9, 4), { y: 55, c: '#222222' }); A.add('o', P.box(0.1, 3.2, 5.4), { y: 58.2, z: 2.7, c: '#a02a2a' });
  A.add('s', P.box(6, 8, 1.4), { z: 7.9, y: 1, c: dk }); A.add('g', P.box(3.6, 6, 0.3), { z: 8.7, y: 1.2, c: gl });
  for (const y of [14, 22, 29]) for (const x of [-4, 0, 4]) A.add('g', P.box(0.7, 3, 0.3), { x, y, z: 7.7, c: gl });
  ring(6, (a, i) => A.add('s', P.box(3.4, 4 + (i % 2) * 3, 3.4), { x: Math.cos(a) * 15, z: Math.sin(a) * 15, y: -1, ry: -a, c: st, c2: dk }), 0.3);
  return A.build();
}
function hall(o) {
  const A = new Acc(), wood = o.a || '#6a4a2a', roof = o.b || '#c8a040', gl = o.g || '#ffd878';
  A.add('s', P.box(40, 3, 20), { y: -1.5, c: '#8a867a' }); A.add('s', P.box(34, 3, 14), { y: 1, c: '#a29c8c' });
  A.add('o', P.box(30, 10, 11), { y: 2.5, c: wood, c2: mix(wood, '#000000', 0.2) });
  const rg = new THREE.BufferGeometry(), hw = 8.2, L = 34, hh = 11, pos = [[-L / 2, 0, -hw], [L / 2, 0, -hw], [L / 2, hh, 0], [-L / 2, hh, 0], [-L / 2, 0, hw], [L / 2, 0, hw]];
  const tri = [0, 1, 2, 0, 2, 3, 3, 2, 5, 3, 5, 4]; rg.setAttribute('position', new THREE.Float32BufferAttribute(tri.flatMap(i => pos[i]), 3)); rg.computeVertexNormals();
  A.add('o', rg, { y: 12, c: roof, c2: mix(roof, '#ffffff', 0.15), j: 0.1 });
  const gab = new THREE.BufferGeometry(); gab.setAttribute('position', new THREE.Float32BufferAttribute([-hw, 0, 0, hw, 0, 0, 0, hh, 0, hw, 0, 0, -hw, 0, 0, 0, hh, 0], 3)); gab.computeVertexNormals();
  A.add('o', gab, { y: 12, x: L / 2 + 0.1, ry: Math.PI / 2, c: wood }); A.add('o', gab, { y: 12, x: -L / 2 - 0.1, ry: -Math.PI / 2, c: wood });
  for (const sx of [-1, 1]) { const x = sx * (L / 2 + 0.6); A.add('o', tube([V(x, 22.6, 0), V(x + sx * 2.4, 25, 0), V(x + sx * 4.4, 29, 0)], 0.5, 0.15, 5), { c: wood }); A.add('g', P.sph(0.6, 6, 5), { x: x + sx * 4.6, y: 29.6, c: gl }); }
  for (let i = -7; i <= 7; i++) A.add('o', P.cyl(0.55, 0.45, 9, 6), { x: i * 2.1, z: 6.2, y: 2.5, c: wood });
  for (let i = -6; i <= 6; i++) A.add('o', P.cyl(0.9, 0.9, 0.3, 10).rotateX(Math.PI / 2), { x: i * 2.3, z: 5.8, y: 9, c: i % 2 ? '#c8b060' : '#8a2a24' });
  A.add('s', P.box(5, 8.4, 0.5), { z: 5.7, y: 2.6, c: '#2a1c10' }); A.add('g', P.box(3.8, 7.4, 0.3), { z: 6, y: 3, c: gl });
  ring(5, (a, i) => A.add('g', P.box(1.2, 0.5, 0.2), { x: -12 + i * 6, z: -5.8, y: 8, c: gl }), 0);
  return A.build();
}
function orb(o) {
  const A = new Acc(), sea = o.a || '#2a5aa8', land = o.b || '#5a9a4a', R = 80;
  const g = new THREE.SphereGeometry(R, 40, 28); const ng = nb(g); const p = ng.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const n = vn(cx * 0.045 + 3, cy * 0.045, cz * 0.045) * 0.65 + vn(cx * 0.1, cy * 0.1 + 7, cz * 0.1) * 0.35, cloud = vn(cx * 0.07 + 11, cy * 0.12, cz * 0.07 - 4), pole = Math.abs(cy) / R;
    c.set(n > 0.52 ? land : sea); if (n > 0.52 && n < 0.56) c.lerp(new THREE.Color('#d8c890'), 0.6); if (n > 0.66 || pole > 0.86) c.set('#f2f4f6'); if (cloud > 0.62) c.lerp(new THREE.Color('#ffffff'), 0.85);
    const shade = 0.65 + 0.35 * Math.max(0, (cx * 0.5 + cy * 0.3 + cz * 0.8) / R * 0.6 + 0.5); c.multiplyScalar(shade);
    for (let k = 0; k < 3; k++) { col[(i + k) * 3] = c.r; col[(i + k) * 3 + 1] = c.g; col[(i + k) * 3 + 2] = c.b; }
  }
  ng.setAttribute('color', new THREE.BufferAttribute(col, 3)); A.g.push(ng);
  return A.build({ nofog: true });
}
function fallback(o) { return crystals(o); }

const BUILD = { ribs, nest, pump, tree, mushroom, colossus, crystals, arches, mangrove, ziggurat, obelisk, dish, crash, vents, spire, ship, hatchery, skytower, circle, church, volcano, bonegate, rainbow, bazaar, lighthouse, armillary, shards, ringgate, orrery, keep, hall, orb };
export function buildLandmark(L) { return (BUILD[L.k] || fallback)(L); }
