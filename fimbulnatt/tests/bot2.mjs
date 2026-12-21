// Bot 2: som bot.mjs, men plukker også gratis altere med vanskelighetsprosent, kjeler, printere og utstyr, som en grådig spiller.
import { botInput } from './bot.mjs';
import { chestCost, shrineCost } from '../src/game/sim.js';
const TRY = new WeakMap();
const WANT = new Set(['berg', 'storm', 'dyp', 'utstyr', 'skriver1', 'skriver2', 'kjel1', 'kjel2', 'lykke', 'blod', 'kamp']);
// unnvik: går ut av farlige soner og sidesteg for prosjektiler
function dodge(G, o) {
  const p = G.p; let dx = 0, dz = 0, hit = false;
  for (const t of G.tele) {
    if (t.shape === 'circle') { const ex = p.x - t.x, ez = p.z - t.z, d = Math.hypot(ex, ez) || 1; if (d < t.r + 1.2) { hit = true; dx += ex / d * (t.r + 1.5 - d + 1); dz += ez / d * (t.r + 1.5 - d + 1); } }
    else if (t.shape === 'line') {
      const c = Math.cos(t.ang), sn = Math.sin(t.ang), rx = p.x - t.x, rz = p.z - t.z, al = rx * c + rz * sn, ac = -rx * sn + rz * c;
      if (al > -1 && al < t.len + 1 && Math.abs(ac) < (t.w || 1.5) + 1.2) { hit = true; const sg = ac >= 0 ? 1 : -1; dx += -sn * sg * 2; dz += c * sg * 2; }
    }
  }
  for (const b of G.eprojs) {
    const rx = p.x - b.x, rz = p.z - b.z, d = Math.hypot(rx, rz); if (d > 14) continue;
    const sp = Math.hypot(b.vx, b.vz) || 1, al = (rx * b.vx + rz * b.vz) / sp, ac = (-rx * b.vz + rz * b.vx) / sp;
    if (al > 0 && Math.abs(ac) < 2.2) { hit = true; const sg = ac >= 0 ? 1 : -1; dx += (b.vz / sp) * sg * -1; dz += (b.vx / sp) * sg; }
  }
  if (hit) { const l = Math.hypot(dx, dz) || 1; o.mx = dx / l; o.mz = dz / l; o.jump = o.jumpP = true; o.dodging = true; }
}
export function bot2Input(G, i, opt = {}) {
  const o = botInput(G, i), p = G.p, tp = G.tp;
  if (!opt.dumb) dodge(G, o);
  if (tp.state !== 'idle' && tp.state !== 'charging') return o;
  let near = 1e9; for (const x of G.enemies) { if (x.dead) continue; const d = Math.hypot(x.x - p.x, x.z - p.z); if (d < near) near = d; }
  if (near < (opt.safe || 18)) return o;
  let best = null, bd = 1e9;
  for (const s of G.shrines) {
    let tr = TRY.get(G); if (!tr) TRY.set(G, tr = new Map());
    if (s.used || !WANT.has(s.kind) || (tr.get(s.id) || 0) > 150) continue;
    if (opt.noPct && ['berg', 'storm', 'dyp'].includes(s.kind)) continue;
    let ok = true; try { const c = shrineCost(G, s); if (c > G.silver) ok = false; } catch (e) {}
    if (!ok) continue;
    const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < bd && d < (opt.range || 70)) { bd = d; best = s; }
  }
  if (best && tp.state === 'idle') { const d = bd || 1; o.mx = (best.x - p.x) / d; o.mz = (best.z - p.z) / d; if (d < 2.4) { o.mx = o.mz = 0; const tr = TRY.get(G); tr.set(best.id, (tr.get(best.id) || 0) + 1); } }
  return o;
}
