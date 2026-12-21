// Genererer src/data/landmarkCol.js: kollisjonsbokser per landemerke, utledet fra selve modellen (kun det spilleren faktisk kan treffe).
// Hver boks: [x0, z0, x1, z1, topp] i modellens lokale koordinater (meter). Hule former (ringer, buer, porter) blir åpne.
import * as THREE from 'three';
import { writeFileSync } from 'node:fs';
import { buildLandmark } from '../src/render/landmarks.js';
import { LM_DIMS } from '../src/data/landmarkDims.js';
const CS = 1.5, STEP = 0.5, REACH = 2.6;
const out = {}; let tot = 0;
for (const k of Object.keys(LM_DIMS)) {
  const L = buildLandmark({ k }), cells = new Map(); // nøkkel "i,j" -> {ymin,ymax}
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), P = new THREE.Vector3();
  const mark = (x, y, z) => { const i = Math.floor(x / CS), j = Math.floor(z / CS), key = i + ',' + j; let c = cells.get(key); if (!c) cells.set(key, c = { i, j, ymin: 1e9, ymax: -1e9 }); if (y < c.ymin) c.ymin = y; if (y > c.ymax) c.ymax = y; };
  for (const g of [L.stone, L.org, L.glow]) {
    if (!g) continue; const pos = g.attributes.position, idx = g.index;
    const n = idx ? idx.count / 3 : pos.count / 3;
    for (let t = 0; t < n; t++) {
      const a = idx ? idx.getX(t * 3) : t * 3, b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      A.fromBufferAttribute(pos, a); B.fromBufferAttribute(pos, b); C.fromBufferAttribute(pos, c);
      const e = Math.max(A.distanceTo(B), B.distanceTo(C), C.distanceTo(A)), m = Math.max(1, Math.ceil(e / (CS * 0.4)));
      for (let u = 0; u <= m; u++) for (let v = 0; v <= m - u; v++) { const s = u / m, r = v / m; P.copy(A).multiplyScalar(1 - s - r).addScaledVector(B, s).addScaledVector(C, r); mark(P.x, P.y, P.z); }
    }
  }
  // en celle blokkerer hvis noe av modellen er i høyden spilleren når (fra bakken og opp til REACH)
  const occ = new Map();
  for (const c of cells.values()) if (c.ymin < REACH && c.ymax > STEP) occ.set(c.i + ',' + c.j, c);
  // grådig sammenslåing: rader i x, deretter like rader i z. Bare celler med lik høydeklasse slås sammen.
  const cls = c => Math.ceil(Math.min(c.ymax, 200) / 4);
  const used = new Set(), boxes = [];
  const keys = [...occ.keys()].sort((p, q) => { const [pi, pj] = p.split(',').map(Number), [qi, qj] = q.split(',').map(Number); return pj - qj || pi - qi; });
  for (const key of keys) {
    if (used.has(key)) continue; const c0 = occ.get(key), K = cls(c0); let w = 1;
    while (w < 3) { const nk = (c0.i + w) + ',' + c0.j, nc = occ.get(nk); if (!nc || used.has(nk) || cls(nc) !== K) break; w++; }
    let hh = 1;
    while (hh < 3) { let ok = true; for (let q = 0; q < w; q++) { const nk = (c0.i + q) + ',' + (c0.j + hh), nc = occ.get(nk); if (!nc || used.has(nk) || cls(nc) !== K) { ok = false; break; } } if (!ok) break; hh++; }
    let top = 0; for (let q = 0; q < w; q++) for (let r = 0; r < hh; r++) { const kk = (c0.i + q) + ',' + (c0.j + r); used.add(kk); top = Math.max(top, occ.get(kk).ymax); }
    boxes.push([+(c0.i * CS).toFixed(2), +(c0.j * CS).toFixed(2), +((c0.i + w) * CS).toFixed(2), +((c0.j + hh) * CS).toFixed(2), +Math.min(top + 0.4, 200).toFixed(1)]);
  }
  out[k] = boxes; tot += boxes.length;
  console.log(k.padEnd(12), 'celler', occ.size, 'bokser', boxes.length);
}
writeFileSync(new URL('../src/data/landmarkCol.js', import.meta.url), '// Generert av scripts/lmcol.mjs. Kollisjonsbokser per landemerke [x0, z0, x1, z1, topp] i modellens koordinater.\nexport const LM_COL = ' + JSON.stringify(out) + ';\n');
console.log('totalt', tot, 'bokser');
