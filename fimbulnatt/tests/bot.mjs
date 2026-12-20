// Felles bot for testene: går mot teleporteren, skyter nærmeste fiende, åpner kister og bruker ferdigheter.
import { chestCost } from '../src/game/sim.js';
const STS = new WeakMap();
export function botInput(G, i) {
  let ST = STS.get(G); if (!ST) STS.set(G, ST = { x: 0, z: 0, i0: 0, until: 0, sg: 1 });
  if (i < 3) { ST.x = G.p.x; ST.z = G.p.z; ST.i0 = i; ST.until = 0; }
  const p = G.p, tp = G.tp, o = { mx: 0, mz: 0, ax: p.fx || 0, az: p.fz || 1, cam: null };
  let e = null, bd = 1e9; for (const x of G.enemies) { if (x.dead) continue; const d = Math.hypot(x.x - p.x, x.z - p.z); if (d < bd) { bd = d; e = x; } }
  const go = (x, z, k = 1) => { const d = Math.hypot(x - p.x, z - p.z) || 1; if (d > 2.2) { o.mx += (x - p.x) / d * k; o.mz += (z - p.z) / d * k; } };
  if (tp.state === 'idle' || tp.state === 'ready' || (tp.state === 'charging' && !tp.inside)) go(tp.x, tp.z);
  else if (tp.state === 'none' && G.boss && !G.boss.dead) { const d = Math.hypot(G.boss.x - p.x, G.boss.z - p.z); if (d > 14) go(G.boss.x, G.boss.z); }
  if (bd > 30 && tp.state === 'idle') { let bc = null, cd = 1e9; for (const c of G.chests) { if (c.open || chestCost(G, c) > G.silver) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < cd && d < 40) { cd = d; bc = c; } } if (bc) { o.mx = 0; o.mz = 0; go(bc.x, bc.z, 1.2); } }
  if (e && bd < 45) {
    const dx = e.x - p.x, dz = e.z - p.z; o.ax = dx / bd; o.az = dz / bd;
    const dy = (e.y + e.h * 0.5 - (p.y + 1.5)) / bd, l = Math.hypot(1, dy);
    o.cam = { ox: p.x - o.ax * 5, oy: p.y + 3, oz: p.z - o.az * 5, dx: o.ax / l, dy: dy / l, dz: o.az / l };
    { const tx = e.x - o.cam.ox, ty = e.y + e.h * 0.5 - o.cam.oy, tz = e.z - o.cam.oz, tl = Math.hypot(tx, ty, tz); o.cam.dx = tx / tl; o.cam.dy = ty / tl; o.cam.dz = tz / tl; }
    o.m1 = true; o.m1P = i % 12 === 0; o.m2 = i % 150 === 0; o.sh = bd < 5 && i % 200 === 0; o.shP = o.sh; o.r = i % 700 === 0; o.rP = o.r;
    if (bd < 6 && Math.hypot(p.x, p.z) < (G.R || 200) - 40) { o.mx = -o.ax; o.mz = -o.az; }
  }
  o.eP = i % 10 === 0; o.jump = o.jumpP = i % 90 === 0; o.sprintT = i === 1;
  // kommer boten ikke fremover (fjell, søyler), svinger den av en stund og hopper
  if (i - ST.i0 >= 60) { if (Math.hypot(p.x - ST.x, p.z - ST.z) < 2.5 && (o.mx || o.mz)) { ST.until = i + 150; ST.sg = -ST.sg; } ST.x = p.x; ST.z = p.z; ST.i0 = i; }
  if (ST.until > i) { const a = 1.1 * ST.sg, c = Math.cos(a), sn = Math.sin(a), mx = o.mx * c - o.mz * sn, mz = o.mx * sn + o.mz * c; o.mx = mx; o.mz = mz; o.jump = o.jumpP = i % 25 === 0; }
  return o;
}
