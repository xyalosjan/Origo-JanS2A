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
export const T = { style: 'hills', amp: 3, R: 120, ox: 0, oz: 0, water: -99, liq: 'none', steps: 3, stepH: 3 };

export function setTerrain(stage, seed) {
  Object.assign(T, { style: 'hills', amp: 3, water: -99, liq: 'none', steps: 3, stepH: 3, f: 1 }, stage.terrain || {});
  T.R = stage.R || 120;
  T.ox = (seed % 997) * 1.7 + 11; T.oz = ((seed >>> 8) % 991) * 1.3 + 5;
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
  // kantvegg
  const rim = Math.max(0, r - (R - 7));
  return h * f0 + rim * 0.9 + rim * rim * 0.05;
}

export function liquidAt(x, z) { return T.water > -50 && H(x, z) < T.water - 0.15 ? T.liq : null; }
