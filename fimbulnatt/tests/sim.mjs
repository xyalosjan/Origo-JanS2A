// Bot-test av simuleringen uten nettleser: node tests/sim.mjs [hero] [sekunder]
import { newRun, step, pickCard, chestCost, DT } from '../src/game/sim.js';
const hero = process.argv[2] || 'asa', secs = +(process.argv[3] || 600);
const G = newRun(+(process.argv[4]||12345), hero, { smia: {} });
let firstLevel = null, maxEn = 0, t0 = Date.now(), lastLv = 1, minHp = 1e9;
const inp = {};
for (let i = 0; i < secs * 60 && G.state !== 'win' && G.state !== 'lose'; i++) {
  // bot: frastøtning fra fiender i nærheten, mot varde/boss ellers
  let mx = 0, mz = 0, nd = 1e9;
  for (const e of G.enemies) { const dx = G.p.x - e.x, dz = G.p.z - e.z, d2 = dx * dx + dz * dz; if (d2 < nd) nd = d2; if (d2 < 36) { const d = Math.sqrt(d2) || 0.1, w = 1 / (d * d); mx += dx / d * w; mz += dz / d * w; } }
  { const l = Math.hypot(mx, mz); if (l > 0.02) { mx /= l; mz /= l; } else { mx = 0; mz = 0; } }
  const v = G.varde;
  const goto = (x, z, k) => { const d = Math.hypot(x - G.p.x, z - G.p.z) || 1; mx += (x - G.p.x) / d * k; mz += (z - G.p.z) / d * k; };
  if (nd > 100) { let bc = null, bd = 1e9; for (const c of G.chests) { if (c.open || chestCost(G, c) > G.silver) continue; const d = Math.hypot(c.x - G.p.x, c.z - G.p.z); if (d < bd && d < 45) { bd = d; bc = c; } } if (bc) goto(bc.x, bc.z, 1.4); }
  if (v.state === 'idle') goto(v.x, v.z, 0.9);
  else if (v.state === 'charging') { if (Math.hypot(G.p.x - v.x, G.p.z - v.z) > 9) goto(v.x, v.z, 1.2); }
  else if (v.state === 'boss' && G.boss && !G.boss.dead) { const d = Math.hypot(G.boss.x - G.p.x, G.boss.z - G.p.z); if (d > 9) goto(G.boss.x, G.boss.z, 1); else if (d < 6) goto(G.boss.x, G.boss.z, -1); else { mx += -(G.boss.z - G.p.z) / d * 0.8; mz += (G.boss.x - G.p.x) / d * 0.8; } }
  inp.mx = mx; inp.mz = mz; inp.interact = true; inp.dash = nd < 2.5 && G.p.dashCd <= 0; inp.q = G.p.qcd <= 0 && nd < 16; inp.e = G.p.ecd <= 0 && nd < 25; inp.r = G.p.ult >= 100; inp.jump = nd < 1.5 || G.eprojs.some(b => (b.x - G.p.x) ** 2 + (b.z - G.p.z) ** 2 < 4);
  step(G, inp, DT);
  G.ev.length = 0;
  if (G.state === 'levelup') { if (firstLevel === null) firstLevel = G.t; { const pr = { item: 6, evo: 5, wup: 4, wnew: 3, pup: 3, pnew: 2, heal: 1 }; let bi = 0, bs = -1; G.cards.forEach((c, i) => { const sc = (pr[c.kind] || 0) + Math.random(); if (sc > bs) { bs = sc; bi = i; } }); pickCard(G, bi); } }
  if (G.level !== lastLv) lastLv = G.level;
  maxEn = Math.max(maxEn, G.enemies.length); minHp = Math.min(minHp, G.p.hp);
}
const ms = Date.now() - t0;
console.log(JSON.stringify({ hero, items: Object.values(G.items).reduce((a, b) => a + b, 0), opened: G.opened, state: G.state, t: +G.t.toFixed(1), level: G.level, kills: G.kills, firstLevelAt: firstLevel && +firstLevel.toFixed(1), maxEnemies: maxEn, hp: Math.round(G.p.hp), minHp: Math.round(minHp), weapons: G.weapons.map(w => w.id + w.lvl + (w.evo ? '*' : '')), varde: G.varde.state, charge: +G.varde.charge.toFixed(1), boss: G.boss && Math.round(G.boss.hp), simMsPer1000ticks: +(ms / (G.tick / 1000)).toFixed(1) }));
