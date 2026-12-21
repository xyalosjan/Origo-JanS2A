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
  if (T.dips.length) out = dipped(x, z, out);
  return out;
}
// underjordiske huler: flatt gulv langt under bakken, bratt vegg rundt, og lange rampe-innganger i retningene til åpningene
export function dipWeight(x, z) {
  const D = T.dips; let best = 0;
  for (let i = 0; i < D.length; i++) {
    const d = D[i], dx = x - d.x, dz = z - d.z, d2 = dx * dx + dz * dz;
    if (d2 > d.ro2) continue;
    const r = Math.sqrt(d2); let ramp = 0;
    if (r > d.rc * 0.6) { const a = Math.atan2(dz, dx); for (let k = 0; k < d.ea.length; k++) { const c = Math.cos(a - d.ea[k]); if (c > 0.8) { const q = sstep(0.8, 0.96, c); if (q > ramp) ramp = q; } } }
    const tt = clamp((r - d.rc) / (d.wall + ramp * d.L), 0, 1), w = 1 - tt * tt * (3 - 2 * tt); if (w > best) best = w;
  }
  return best;
}
function dipped(x, z, h) {
  const D = T.dips;
  for (let i = 0; i < D.length; i++) {
    const d = D[i], dx = x - d.x, dz = z - d.z, d2 = dx * dx + dz * dz;
    if (d2 > d.ro2) continue;
    const r = Math.sqrt(d2);
    let ramp = 0;
    if (r > d.rc * 0.6) { const a = Math.atan2(dz, dx); for (let k = 0; k < d.ea.length; k++) { const c = Math.cos(a - d.ea[k]); if (c > 0.8) { const q = sstep(0.8, 0.96, c); if (q > ramp) ramp = q; } } }
    if (d.ly != null && r < d.rp + 10) { const pw = 1 - sstep(d.rp, d.rp + 10, r); h = h + (d.ly - h) * pw; } // jevn flate over hulen, så taket ligger i flukt med bakken
    const L = d.wall + ramp * d.L, t = clamp((r - d.rc) / L, 0, 1), w = 1 - t * t * (3 - 2 * t);
    if (w <= 0) continue;
    const fy = d.fy + (n(x, z, 0.22, 5) - 0.5) * 0.5 * w;
    if (h > fy) h = h + (fy - h) * w;
  }
  return h;
}

export function liquidAt(x, z) { return T.water > -50 && H(x, z) < T.water - 0.15 ? T.liq : null; }
