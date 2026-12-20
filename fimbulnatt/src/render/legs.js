// Automatisk benfinning for statiske monstermodeller: finner føttene i et snitt nær bakken, deler bena i grupper,
// og gir hvert toppunkt en vekt mot nærmeste ben (og armer for tobente). Vertex-shaderen i anim.js svinger så hvert ben
// rundt hoften i riktig motfase, slik at monstrene faktisk går (firbente diagonalt, tobente vekselvis).
// Ren JS uten three, slik at samme kode kan testes i Node.
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// legFrac: hvor høyt (andel av kroppshøyden) hoftene sitter. Standard 0.42 (firbent) og 0.46 (tobent).
const OVERRIDE = {
  n_beetle: { legFrac: 0.46 }, n_hermit: { legFrac: 0.36 }, n_queen: { legFrac: 0.5 }, n_bison: { legFrac: 0.42 },
  n_spitter: { legFrac: 0.4 }, n_burrower: { legFrac: 0.4 }, n_summoner: { legFrac: 0.4 },
  n_golem: { legFrac: 0.4 }, n_templar: { legFrac: 0.4 }, n_titan: { legFrac: 0.4 }, n_grove: { legFrac: 0.42 }, n_mithrix: { legFrac: 0.45 }, n_scav: { legFrac: 0.42 },
};

export function analyzeLegs(P, kind, name) {
  const n = P.length / 3; if (n < 50 || (kind !== 1 && kind !== 2)) return null;
  const ov = OVERRIDE[name] || {};
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let i = 0; i < n; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  const H = y1 - y0, ext = Math.max(x1 - x0, z1 - z0, 1e-3); if (H < 1e-3) return null;
  // kroppsakse: midt på kroppen i brysthøyde
  let sx = 0, sz = 0, sn = 0; for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (y > y0 + 0.4 * H && y < y0 + 0.75 * H) { sx += P[i * 3]; sz += P[i * 3 + 2]; sn++; } }
  const rx = sn ? sx / sn : (x0 + x1) / 2, rz = sn ? sz / sn : (z0 + z1) / 2;
  // fotsnitt
  const sliceY = y0 + (kind === 1 ? 0.14 : 0.12) * H; const sp = [];
  for (let i = 0; i < n; i++) if (P[i * 3 + 1] < sliceY) sp.push(i);
  if (sp.length < 12) return null;
  // sammenhengende områder på et rutenett (litt utvidet)
  const GN = 48, cw = ext * 1.02 / GN, gx0 = (x0 + x1) / 2 - ext * 0.51, gz0 = (z0 + z1) / 2 - ext * 0.51;
  const grid = new Int32Array(GN * GN).fill(-1);
  const cellOf = i => { const cx = Math.min(GN - 1, Math.max(0, Math.floor((P[i * 3] - gx0) / cw))), cz = Math.min(GN - 1, Math.max(0, Math.floor((P[i * 3 + 2] - gz0) / cw))); return cz * GN + cx; };
  const occ = new Uint8Array(GN * GN); for (const i of sp) occ[cellOf(i)] = 1;
  const dil = new Uint8Array(GN * GN); for (let z = 0; z < GN; z++) for (let x = 0; x < GN; x++) if (occ[z * GN + x]) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const a = x + dx, b = z + dz; if (a >= 0 && b >= 0 && a < GN && b < GN) dil[b * GN + a] = 1; }
  let nc = 0; const q = [];
  for (let c = 0; c < GN * GN; c++) if (dil[c] && grid[c] < 0) { grid[c] = nc; q.length = 0; q.push(c); while (q.length) { const k = q.pop(); const kx = k % GN, kz = (k / GN) | 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = kx + dx, b = kz + dz; if (a < 0 || b < 0 || a >= GN || b >= GN) continue; const m = b * GN + a; if (dil[m] && grid[m] < 0) { grid[m] = nc; q.push(m); } } } nc++; }
  let comps = Array.from({ length: nc }, () => ({ pts: [] })); for (const i of sp) comps[grid[cellOf(i)]].pts.push(i);
  const stat = c => { let mx = 0, mz = 0; for (const i of c.pts) { mx += P[i * 3]; mz += P[i * 3 + 2]; } mx /= c.pts.length; mz /= c.pts.length; let vx = 0, vz = 0; for (const i of c.pts) { vx += (P[i * 3] - mx) ** 2; vz += (P[i * 3 + 2] - mz) ** 2; } c.fx = mx; c.fz = mz; c.sd = Math.sqrt((vx + vz) / (2 * c.pts.length)); return c; };
  comps = comps.map(stat).filter(c => c.pts.length >= 6).sort((a, b) => b.pts.length - a.pts.length);
  const tot = comps.reduce((a, c) => a + c.pts.length, 0); comps = comps.filter(c => c.pts.length >= 0.03 * tot);
  if (kind === 2) {
    // tobent: to ben, helst ett på hver side av kroppsaksen
    comps = comps.filter(c => Math.abs(c.fx - rx) > 0.02 * ext || comps.length <= 2);
    if (comps.length > 2) { const L = comps.filter(c => c.fx < rx).slice(0, 1), R = comps.filter(c => c.fx >= rx).slice(0, 1); comps = L.concat(R); }
    if (comps.length < 2) { // delt føtter: del snittet i venstre og høyre
      const mk = side => { const pts = sp.filter(i => (P[i * 3] < rx) === side); return pts.length >= 6 ? stat({ pts }) : null; };
      const a = mk(true), b = mk(false); comps = [a, b].filter(Boolean);
    }
  } else {
    comps = comps.slice(0, 8);
    if (comps.length < 3) { // slått sammen: del i fire kvadranter rundt kroppsaksen
      const qs = [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b]) => { const pts = sp.filter(i => (P[i * 3] < rx ? 0 : 1) === a && (P[i * 3 + 2] < rz ? 0 : 1) === b); return pts.length >= 5 ? stat({ pts }) : null; }).filter(Boolean);
      if (qs.length >= 3) comps = qs;
    }
  }
  if (comps.length < 2) return null;
  const hipY = y0 + (ov.legFrac || (kind === 1 ? 0.42 : 0.46)) * H, legLen = hipY - y0;
  // rader (for firbente): sorter etter z og del ved hopp
  const zs = comps.map(c => c.fz).sort((a, b) => a - b); const rowOf = z => { let r = 0; for (let i = 1; i < zs.length; i++) if (zs[i] - zs[i - 1] > 0.12 * ext && zs[i] <= z + 1e-9) r++; return r; };
  for (const c of comps) {
    c.hx = c.fx + (rx - c.fx) * 0.3; c.hz = c.fz + (rz - c.fz) * 0.3;
    c.r = Math.max(c.sd * 1.7, 0.04 * ext, 0.02 * H);
    c.side = c.fx >= rx ? 1 : 0;
    c.phase = Math.PI * (kind === 1 ? ((c.side + rowOf(c.fz)) % 2) : c.side);
  }
  // armer (kun tobent): ytre del av overkroppen
  let arms = null, tw = 0, armY = y0 + 0.8 * H;
  if (kind === 2) {
    const ds = []; for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (y > y0 + 0.5 * H && y < y0 + 0.78 * H) ds.push(Math.abs(P[i * 3] - rx)); }
    ds.sort((a, b) => a - b); tw = ds.length ? ds[Math.floor(ds.length * 0.58)] : 0.2 * ext;
    arms = [0, 1].map(s => ({ pz: rz, py: armY, phase: Math.PI * (s + 1), side: s }));
  }
  const info = { n: comps.length, kind, y0, H, hipY, legLen, rx, rz, comps, arms, tw, armY, ext };
  info.weights = P2 => weights(info, P2);
  return info;
}

function weights(I, P) {
  const n = P.length / 3, out = new Float32Array(n * 4), { y0, H, hipY, comps, kind, rx, tw, armY } = I;
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    const wv = 1 - sm(hipY - 0.1 * H, hipY + 0.07 * H, y);
    let best = 0, bi = 0;
    if (wv > 0) {
      const t = Math.min(1, Math.max(0, (y - y0) / (hipY - y0)));
      for (let k = 0; k < comps.length; k++) { const c = comps[k]; const ex = c.fx + (c.hx - c.fx) * t, ez = c.fz + (c.hz - c.fz) * t; const d = Math.hypot(x - ex, z - ez), rr = c.r * (1 + 0.8 * t); const w = 1 - sm(rr * 0.9, rr * 1.9, d); if (w > best) { best = w; bi = k; } }
    }
    out[i * 4] = bi; out[i * 4 + 1] = best * wv;
    if (kind === 2 && I.arms) {
      const dx = x - rx, ad = Math.abs(dx);
      const wa = sm(tw * 0.95, tw * 1.4, ad) * (1 - sm(armY - 0.02 * H, armY + 0.12 * H, y)) * sm(y0 + 0.1 * H, y0 + 0.24 * H, y);
      // armer overstyrer bein-vekt der de overlapper
      if (wa > 0.01 && best * wv < wa) { out[i * 4 + 1] = 0; out[i * 4 + 2] = (dx > 0 ? 1 : 0) + 1; out[i * 4 + 3] = wa; }
    }
  }
  return out;
}

// speil av shader-matematikken (for tester): forskyv ett punkt
export function poseDisp(I, x, y, z, w4, cy, mv) {
  const out = [0, 0, 0]; const A = (I.kind === 1 ? 0.5 : 0.6) * mv;
  const li = w4[0] | 0, lw = w4[1];
  if (lw > 0) { const c = I.comps[li]; const g = cy + c.phase; const th = -A * Math.sin(g); const dy = y - I.hipY, dz = z - c.hz; const ny = dy * Math.cos(th) - dz * Math.sin(th), nz = dy * Math.sin(th) + dz * Math.cos(th); out[1] += (ny - dy) * lw + Math.max(0, Math.cos(g)) * 0.1 * I.legLen * lw * mv; out[2] += (nz - dz) * lw; }
  if (w4[2] > 0) { const a = I.arms[(w4[2] | 0) - 1]; const g = cy + a.phase; const th = -0.5 * mv * Math.sin(g); const dy = y - a.py, dz = z - a.pz; const ny = dy * Math.cos(th) - dz * Math.sin(th), nz = dy * Math.sin(th) + dz * Math.cos(th); out[1] += (ny - dy) * w4[3]; out[2] += (nz - dz) * w4[3]; }
  return out;
}
