// Delt terreng: brukes av både simulering (fysikk, parkour) og tegning. Ren JS, ingen DOM.
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function hash2(ix, iz) { let h = (ix * 374761393 + iz * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
export function vnoise(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// aktivt terreng (settes ved hver bane)
export const T = { dips: [], style: 'hills', amp: 3, R: 120, ox: 0, oz: 0, water: -99, liq: 'none', steps: 3, stepH: 3 };

export function setTerrain(stage, seed) {
  Object.assign(T, { style: 'hills', amp: 3, water: -99, liq: 'none', steps: 3, stepH: 3, f: 1 }, stage.terrain || {});
  T.R = stage.R || 120;
  T.ox = (seed % 997) * 1.7 + 11; T.oz = ((seed >>> 8) % 991) * 1.3 + 5;
  // fjell inne i banen: terrassert og klatrbare (avsatser på ca. 2,6 m kan hoppes og mantles), spredt med fast frø per bane
  T.peaks = []; T.dips = []; // dips: nedsenkede hulegulv (settes av genCaves)
  if (T.style !== 'arena' && !stage.final) {
    const cnt = Math.round(T.R / 22) + (T.style === 'island' ? -2 : 0), big = stage.hidden ? 0.7 : 1;
    let k = 0, tries = 0;
    while (T.peaks.length < cnt && tries++ < 200) {
      const a = hash2(seed % 65521 + k, 91) * Math.PI * 2, d = T.R * (0.28 + hash2(k, seed % 4093) * 0.55);
      const x = Math.cos(a) * d, z = Math.sin(a) * d, rad = (24 + hash2(k + 7, seed % 977) * 28) * big, hm = (18 + hash2(k + 3, seed % 313) * 26) * big * (0.8 + Math.min(T.amp, 12) / 24);
      k++;
      if (Math.hypot(x, z) - rad * 1.3 < 24) continue; // startområdet holdes åpent
      if (T.peaks.some(q => Math.hypot(q.x - x, q.z - z) < (q.rad + rad) * 0.9)) continue;
      T.peaks.push({ x, z, rad, hm });
    }
    if (!stage.nocaves) buildCaves(stage, seed);
  }
}
const STEPM = 2.6;
// fjellprofil: kjegle med ujevn kant, så terrassert slik at hver avsats kan hoppes opp
function mountains(x, z) {
  let m = 0; const P = T.peaks;
  for (let i = 0; i < P.length; i++) {
    const q = P[i], dx = x - q.x, dz = z - q.z, d2 = dx * dx + dz * dz, R2 = q.rad * q.rad * 1.6;
    if (d2 > R2) continue;
    const d = Math.sqrt(d2) / q.rad, wob = 0.82 + 0.36 * n(x, z, 0.045, i * 5), pr = Math.max(0, 1 - d * wob);
    const hh = Math.pow(pr, 1.25) * q.hm, t = hh / STEPM, fl = Math.floor(t), fr = t - fl;
    m = Math.max(m, (fl + sstep(0.74, 0.98, fr)) * STEPM * sstep(0, 0.12, pr));
  }
  return m;
}

const n = (x, z, f, o = 0) => vnoise(x * f + T.ox + o, z * f + T.oz - o);

export function H(x, z) {
  const r = Math.hypot(x, z), R = T.R, A = T.amp, F = T.f;
  const f0 = sstep(5, 20, r); // flatt startområde
  let h = 0;
  switch (T.style) {
    case 'hills': h = (n(x, z, 0.028 * F) - 0.5) * 2 * A + (n(x, z, 0.1 * F, 7) - 0.5) * A * 0.3 + (sstep(0.47, 0.55, n(x, z, 0.013 * F, 23)) - 0.5) * 2.8; break; // + sprukne avsatser (Titanic-lavland)
    case 'plateaus': { // mesas med bratte kanter, rampe-pass innimellom
      const v = 0.5 + (n(x, z, 0.02 * F) * 0.55 + n(x, z, 0.041 * F, 11) * 0.3 + n(x, z, 0.09 * F, 17) * 0.15 - 0.5) * 2.1, w = n(x, z, 0.05 * F, 3);
      h = (sstep(0.46, 0.52, v) * 0.55 + sstep(0.58, 0.64, v) * 0.45) * A + (w - 0.5) * 0.5;
      break;
    }
    case 'terraces': { // trinnvise nivåer: klatring, hopp og mantling
      const v = n(x, z, 0.018 * F) * T.steps + (n(x, z, 0.07 * F, 5) - 0.5) * 0.35, fl = Math.floor(v), fr = v - fl;
      h = (fl + sstep(0.84, 0.99, fr)) * T.stepH - 0.5 * T.steps * T.stepH * 0.5;
      break;
    }
    case 'dunes': { const a = n(x, z, 0.02 * F), b = Math.sin((x * 0.045 + a * 6) * F) * 0.5 + 0.5; h = (b * 0.7 + a * 0.5 - 0.4) * A + (n(x, z, 0.12, 2) - 0.5) * 0.3; break; }
    case 'swamp': h = (n(x, z, 0.03 * F) - 0.55) * A * 2 + (n(x, z, 0.12 * F, 4) - 0.5) * 0.35; break;
    case 'canyon': { const v = Math.abs(n(x, z, 0.022 * F) - 0.5) * 2; h = sstep(0.1, 0.45, v) * A - A * 0.4 + (n(x, z, 0.09, 1) - 0.5) * 0.5; break; }
    case 'crater': h = (n(x, z, 0.03 * F) - 0.6) * A * 2.2 + (n(x, z, 0.13, 2) - 0.5) * 0.8; break;
    case 'island': { h = (n(x, z, 0.04 * F) - 0.5) * A; const e = sstep(R - 14, R - 2, r); h -= e * 40; return h * f0 + (1 - f0) * 0; }
    case 'arena': { h = (n(x, z, 0.06) - 0.5) * 0.6; const rim = sstep(R * 0.55, R * 0.75, r); h += rim * A + Math.max(0, Math.sin(r * 0.5)) * 0.15; return h * sstep(4, 10, r) + (r < 10 ? 0 : 0); }
    default: h = (n(x, z, 0.03) - 0.5) * 2 * A;
  }
  // kantvegg og fjellkjede utenfor banen (rygger som gir silhuett mot horisonten)
  const rim = Math.max(0, r - (R - 7));
  const ridge = 1 - Math.abs(n(x, z, 0.017, 31) * 2 - 1), far = sstep(R - 10, R + 55, r);
  const mnt = T.style === 'arena' ? 0 : mountains(x, z) * f0;
  let out = h * f0 + mnt + rim * 0.9 + rim * rim * 0.05 + far * (18 + ridge * ridge * 80);
  if (T.dips.length && !noDips) out = dipped(x, z, out);
  return out;
}
// ---------- huler: fjell med et stort kammer inni ----------
// Hver hule er et fjell (hevet terreng) med et stort, uregelmessig kammer under bakkenivå og 2-3 lange innganger som er skåret ned i terrenget.
// Gulvet er selve terrenget (kammer og ramper senkes), taket er en egen flate (caveCeil) med stein over, og toppen av fjellet er en jevn flate (surfAt).
// Alle funksjoner tar hule-objektet d: { x, z, rc, rm, hb, hw, L, fy, ea[], ye[], p1, p2, p3, ro2 }.
let noDips = false;
export function Hbase(x, z) { noDips = true; const h = H(x, z); noDips = false; return h; }
export function caveRw(d, x, z, th) {
  return d.rc * (1 + 0.08 * Math.sin(2 * th + d.p1) + 0.06 * Math.sin(3 * th + d.p2) + 0.035 * Math.sin(5 * th + d.p3)) + (n(x, z, 0.25, 13) - 0.5) * 1.5;
}
const linkY = (d, L, s) => d.fy + (L.ym - d.fy) * sstep(d.rc + 0.5, d.rc + 20, s);
const yFloor = (d, k, s) => d.fy + (d.ye[k] - d.fy) * sstep(d.rc + 0.5, d.se, s);
export const surfAt = Hbase; // fjellflaten (terrenget uten hulene)
const groundAt = (x, z) => Hbase(x, z) - mountains(x, z); // bakkenivået rundt fjellene
// Huler er en del av terrengen: hvert stort fjell kan få et kammer under bakkenivå og 2-3 innganger som er skåret inn fra foten av fjellet.
function buildCaves(stage, seed) {
  const R = T.R, maxN = stage.caves != null ? stage.caves : (R >= 150 ? 3 : 2), out = [];
  const order = T.peaks.map((q, i) => i).sort((i, j) => hash2(i * 17 + 3, seed % 911) - hash2(j * 17 + 3, seed % 911));
  for (const i of order) {
    if (out.length >= maxN) break;
    const q = T.peaks[i]; if (q.rad < 26 || q.hm < 22) continue;
    const h = (k) => hash2(i * 31 + k, (seed >>> 3) % 7919);
    let g = 0, gmin = 1e9, gmax = -1e9; for (let t = 0; t < 9; t++) { const a = t * 0.785, d = t ? q.rad * 0.35 : 0, v = groundAt(q.x + Math.cos(a) * d, q.z + Math.sin(a) * d); g += v; gmin = Math.min(gmin, v); gmax = Math.max(gmax, v); }
    g /= 9; if (gmax - gmin > 6) continue;
    const want = clamp(5 + (q.hm - 22) * 0.3 + h(21) * 2.5, 5, 11.5); let fy = g - 0.5 - want; if (T.water > -50) fy = Math.max(fy, T.water + 0.8); const dep = g - fy;
    let rc = 0; for (let c = 19; c >= 9; c -= 0.5) { const pr = 1 - (c / q.rad) * 1.2; if (pr > 0 && Math.pow(pr, 1.25) * q.hm - STEPM >= 13 + (fy - g + 0.5)) { rc = c; break; } }
    if (rc < 9.5) continue;
    const se = Math.max(q.rad * 1.2 + 4, rc + dep * 3.8), ng = 2 + (h(1) < 0.4 ? 1 : 0), a0 = h(2) * Math.PI * 2, ea = [], ye = [];
    for (let k = 0; k < ng; k++) {
      const ga = a0 + k * Math.PI * 2 / ng + (h(5 + k) - 0.5) * 0.7, ex = q.x + Math.cos(ga) * se, ez = q.z + Math.sin(ga) * se, eh = groundAt(ex, ez);
      let wet = false; for (let d = rc; d <= se; d += 6) { const px = q.x + Math.cos(ga) * d, pz = q.z + Math.sin(ga) * d; if (T.water > -50 && groundAt(px, pz) < T.water + 0.3) wet = true; if (Math.hypot(px, pz) > R - 8) wet = true; }
      if (wet || eh - fy > dep + 1.5) continue; ea.push(ga); ye.push(Math.min(eh, fy + dep + 1));
    }
    if (ea.length < 2) continue;
    out.push({ x: q.x, z: q.z, rc, rm: se + 6, hw: 5.2, L: se - rc, se, fy, ly: g, ea, ye, p1: h(11) * 6.283, p2: h(12) * 6.283, p3: h(13) * 6.283, ro2: (se + 6) ** 2, rad: q.rad, hm: q.hm });
  }
  linkCaves(out, seed);
  T.dips = out;
}
// Underjordiske tunneler: noen huler henger sammen med andre huler, og noen har et skjult kammer lenger nede som bare nås gjennom tunnelen.
function linkCaves(out, seed) {
  const R = T.R, hs = k => hash2(k * 13 + 5, (seed >>> 5) % 6007);
  const segs = [];
  const wetAt = (x, z) => T.water > -50 && groundAt(x, z) < T.water + 0.6;
  const tryLink = (a, b, ymOv) => {
    const dx = b.x - a.x, dz = b.z - a.z, D = Math.hypot(dx, dz), ang = Math.atan2(dz, dx);
    if (D < a.rc + b.rc + 46 || D > 190) return false;
    const ym = ymOv != null ? ymOv : Math.min(a.fy, b.fy) - 5.5; if (T.water > -50 && ym < T.water + 0.8) return false;
    const adf = (u, v) => { let q = Math.abs(u - v) % 6.2832; return q > 3.1416 ? 6.2832 - q : q; };
    for (const [d, an] of [[a, ang], [b, ang + Math.PI]]) { for (const L of d.ln) if (adf(L.a, an) < 0.75) return false; for (const e of d.ea) if (adf(e, an) < 0.55) return false; }
    const split = a.rc + 20 + (D - a.rc - b.rc - 40) / 2, hwL = 5.0, c0 = Math.cos(ang), s0 = Math.sin(ang);
    for (const sg of segs) for (let s = a.rc + 10; s <= D - b.rc - 10; s += 5) { const px = a.x + c0 * s, pz = a.z + s0 * s; const vx = sg[2] - sg[0], vz = sg[3] - sg[1], t = clamp(((px - sg[0]) * vx + (pz - sg[1]) * vz) / (vx * vx + vz * vz), 0, 1); if (Math.hypot(sg[0] + vx * t - px, sg[1] + vz * t - pz) < 16) return false; }
    for (let s = a.rc + 14; s <= D - b.rc - 14; s += 4) {
      const px = a.x + c0 * s, pz = a.z + s0 * s; if (Math.hypot(px, pz) > R - 8) return false;
      for (let o = -hwL - 3; o <= hwL + 3; o += 4) { const qx = px - s0 * o, qz = pz + c0 * o; if (surfAt(qx, qz) < ym + 9.6 || wetAt(qx, qz)) return false; }
    }
    segs.push([a.x, a.z, b.x, b.z]); a.ln.push({ a: ang, Lh: split, ym, hw: hwL }); b.ln.push({ a: ang + Math.PI, Lh: D - split, ym, hw: hwL });
    return true;
  };
  for (const d of out) { d.ln = []; d.rb = d.rm; }
  // 1) forbind nære huler to og to
  const pr = []; for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) pr.push([Math.hypot(out[i].x - out[j].x, out[i].z - out[j].z), i, j]);
  pr.sort((p, q) => p[0] - q[0]);
  for (const [, i, j] of pr) if (out[i].ln.length < 2 && out[j].ln.length < 2 && hs(i * 7 + j) < 0.8) tryLink(out[i], out[j]);
  // 2) skjulte kamre: en satellitthule helt nede, bare nådd via tunnel
  const n0 = out.length;
  for (let i = 0; i < n0; i++) {
    const a = out[i]; if (a.ln.length >= 2 || hs(40 + i) > 0.75) continue;
    const rs = 8 + hs(50 + i) * 2.5, D = a.rc + rs + 46, ym = a.fy - 5.5, a0 = hs(60 + i) * 6.283; let best = null;
    if (T.water > -50 && ym < T.water + 0.8) continue;
    for (let t = 0; t < 12; t++) {
      const ang = a0 + t * 0.5236, sx = a.x + Math.cos(ang) * D, sz = a.z + Math.sin(ang) * D; if (Math.hypot(sx, sz) > R - 14) continue;
      if (out.some(o => o !== a && Math.hypot(o.x - sx, o.z - sz) < o.rb + rs + 8)) continue;
      let mn = 1e9, wet = false; for (let q = 0; q < 9; q++) { const rr = q ? rs + 2 : 0, aa = q * 0.785, px = sx + Math.cos(aa) * rr, pz = sz + Math.sin(aa) * rr; mn = Math.min(mn, surfAt(px, pz)); if (wetAt(px, pz)) wet = true; }
      if (wet || mn < ym + 7.6 + 2 + 1.2) continue;
      if (!best || mn > best.mn) best = { ang, sx, sz, mn };
    }
    if (!best) continue;
    const g = groundAt(best.sx, best.sz), sat = { x: best.sx, z: best.sz, rc: rs, rm: rs + 10, rb: rs + 10, hw: 5.0, L: 0, se: rs + 4, fy: ym, ly: g, ea: [], ye: [], ln: [], hc: 2.2, sat: true, p1: hs(70 + i) * 6.283, p2: hs(71 + i) * 6.283, p3: hs(72 + i) * 6.283, rad: a.rad, hm: a.hm };
    sat.ro2 = sat.rm * sat.rm; out.push(sat);
    if (!tryLink(a, sat, ym)) out.pop();
  }
  for (const d of out) { if (d.rb == null) d.rb = d.rm; for (const L of d.ln) d.rm = Math.max(d.rm, L.Lh + 7); d.ro2 = d.rm * d.rm; }
}
function caveCut(d, x, z, h) {
  const dx = x - d.x, dz = z - d.z, r = Math.hypot(dx, dz), th = Math.atan2(dz, dx), rw = caveRw(d, x, z, th);
  if (r < rw + 2.4) { const w = 1 - sstep(rw - 0.3, rw + 1.9, r), fyN = d.fy + (n(x, z, 0.22, 5) - 0.5) * 0.5; if (h > fyN) h += (fyN - h) * w; }
  for (let k = 0; k < d.ea.length; k++) {
    const ca = Math.cos(d.ea[k]), sa = Math.sin(d.ea[k]), s = dx * ca + dz * sa; if (s < rw * 0.5 || s > d.rc + d.L + 1) continue;
    const hv = d.hw + 4.2 * sstep(d.rc + d.L * 0.4, d.se, s), au = Math.abs(-dx * sa + dz * ca); if (au > hv + 2.6) continue;
    const yf = yFloor(d, k, s) + (n(x, z, 0.3, 8) - 0.5) * 0.3, wu = 1 - sstep(hv, hv + 2.5, au), we = 1 - sstep(d.rc + d.L - 6, d.rc + d.L + 1, s);
    if (h > yf) h += (yf - h) * wu * we;
  }
  if (d.ln) for (let k = 0; k < d.ln.length; k++) { // tunneler under bakken til andre huler
    const L = d.ln[k], ca = Math.cos(L.a), sa = Math.sin(L.a), s = dx * ca + dz * sa; if (s < rw * 0.5 || s > L.Lh + 1) continue;
    const au = Math.abs(-dx * sa + dz * ca); if (au > L.hw + 2.6) continue;
    const yf = linkY(d, L, s) + (n(x, z, 0.3, 8) - 0.5) * 0.3, wu = 1 - sstep(L.hw, L.hw + 2.5, au);
    if (h > yf) h += (yf - h) * wu;
  }
  return h;
}
function dipped(x, z, h) {
  const D = T.dips;
  for (let i = 0; i < D.length; i++) { const d = D[i], dx = x - d.x, dz = z - d.z; if (dx * dx + dz * dz > d.ro2) continue; h = caveCut(d, x, z, h); }
  return h;
}
// hvor mye terrenget er senket her (0 til 1), brukes til å farge gulvet
export function dipWeight(x, z) {
  if (!T.dips.length) return 0;
  return clamp((surfAt(x, z) - H(x, z)) / 2.5, 0, 1);
}
// takhøyde i hulen (Infinity der det ikke er noe åpent rom)
export function caveCeil(d, x, z) {
  const dx = x - d.x, dz = z - d.z, r = Math.hypot(dx, dz); if (r > d.rm) return Infinity;
  const th = Math.atan2(dz, dx), rw = caveRw(d, x, z, th), nz = (n(x, z, 0.3, 9) - 0.5) * 1.3; let c = Infinity;
  if (r < rw + 3.2) { const q = Math.min(1, r / rw); c = d.fy + 7.6 + (d.hc != null ? d.hc : 6.4) * (1 - q * q) + nz; }
  for (let k = 0; k < d.ea.length; k++) {
    const ca = Math.cos(d.ea[k]), sa = Math.sin(d.ea[k]), s = dx * ca + dz * sa; if (s < rw || s > d.rc + d.L + 1) continue;
    const hv = d.hw + 4.2 * sstep(d.rc + d.L * 0.4, d.se, s), au = Math.abs(-dx * sa + dz * ca); if (au > hv + 2.6) continue;
    c = Math.min(c, yFloor(d, k, s) + 7.6 + 2.6 * sstep(d.rc + d.L * 0.5, d.se, s) + nz - sstep(0, hv, au) * 0.6);
  }
  if (d.ln) for (let k = 0; k < d.ln.length; k++) {
    const L = d.ln[k], ca = Math.cos(L.a), sa = Math.sin(L.a), s = dx * ca + dz * sa; if (s < rw || s > L.Lh + 1) continue;
    const au = Math.abs(-dx * sa + dz * ca); if (au > L.hw + 2.6) continue;
    c = Math.min(c, linkY(d, L, s) + 7.6 + nz - sstep(0, L.hw, au) * 0.6);
  }
  return c;
}

// sant der man står i hulen og terrenget her stikker opp i hodehøyde under taket (kammerveggen): da skal man ikke kunne klatre eller hoppe opp i fjellet
export function caveBlock(x, z, y) {
  const D = T.dips; for (let i = 0; i < D.length; i++) {
    const d = D[i], dx = x - d.x, dz = z - d.z; if (dx * dx + dz * dz > d.ro2) continue;
    const C = caveCeil(d, x, z); if (C === Infinity || y > C - 0.3) continue;
    if (surfAt(x, z) - C > 0.5 && H(x, z) > C - 1.9) return true;
  }
  return false;
}
// loftet i hulen over et punkt (Infinity hvis det ikke er tak her)
export function roofAt(x, z, y) {
  const D = T.dips; for (let i = 0; i < D.length; i++) {
    const d = D[i], dx = x - d.x, dz = z - d.z; if (dx * dx + dz * dz > d.ro2) continue;
    const C = caveCeil(d, x, z); if (C !== Infinity && y < C + 0.2 && surfAt(x, z) - C > 0.3) return C;
  }
  return Infinity;
}

export function liquidAt(x, z) { return T.water > -50 && H(x, z) < T.water - 0.15 ? T.liq : null; }
