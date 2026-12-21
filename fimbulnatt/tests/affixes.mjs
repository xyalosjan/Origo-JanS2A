// Elitetilleggene: hvert tillegg spawner, oppfører seg som beskrevet og gir ingen NaN eller unntak.
import { newRun, step, spawnEnemy, killEnemy, DT } from '../src/game/sim.js';
import { ENEMIES, AFFIXES } from '../src/data/defs.js';
const meta = { smia: {}, stats: {}, unlockedHeroes: [], diff: 'rainstorm' };
const idle = { mx: 0, mz: 0, ax: 0, az: 1, cam: null };
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FEIL ') + m); if (!c) bad++; };
ok(Object.keys(AFFIXES).length >= 7, 'minst 7 elitetillegg: ' + Object.keys(AFFIXES).join(','));
for (const a of Object.keys(AFFIXES)) {
  const G = newRun(11, 'commando', meta, { diff: 'rainstorm', noPacts: true }); G.enemies.length = 0; G.director = false; G.stage.peaceful = true;
  const e = spawnEnemy(G, ENEMIES.lemurian, G.p.x + 20, G.p.z, { affix: a, force: true });
  let err = null;
  try { for (let i = 0; i < 600; i++) { step(G, idle, DT); G.ev.length = 0; G.p.hp = G.p.max; if (![e.x, e.z, e.hp].every(Number.isFinite)) throw new Error('NaN'); } } catch (x) { err = x.message; }
  ok(!err && !e.dead, a + ' lever og er stabil ' + (err || ''));
  if (a === 'regen') { e.hp = e.max * 0.2; e.hurtT = 0; const h0 = e.hp; for (let i = 0; i < 120; i++) { step(G, idle, DT); G.ev.length = 0; G.p.hp = G.p.max; } ok(e.hp > h0 + e.max * 0.04 || e.dead, 'regen leger seg'); }
  if (a === 'bombe') { const n0 = G.tele.length; killEnemy(G, e); ok(G.tele.length > n0, 'bombe lager eksplosjon ved død'); }
  if (a === 'rask') { const b = spawnEnemy(G, ENEMIES.lemurian, G.p.x + 20, G.p.z, { force: true }); ok(e.spd > b.spd * 1.3, 'rask er raskere (' + e.spd.toFixed(2) + ' mot ' + b.spd.toFixed(2) + ')'); }
}
if (bad) process.exit(1);
