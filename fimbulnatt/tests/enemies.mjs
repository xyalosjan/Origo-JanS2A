// Tester hver fiende og boss i et lukket rom: ingen NaN, ingen unntak, angrepene treffer og kan unngås.
import { newRun, step, spawnEnemy, DT } from '../src/game/sim.js';
import { ENEMIES, BOSSES } from '../src/data/defs.js';
import { botInput } from './bot.mjs';
const only = process.argv[2];
const meta = { smia: {}, stats: {}, unlockedHeroes: [], diff: 'rainstorm' };
let bad = 0;
for (const def of [...Object.values(ENEMIES), ...Object.values(BOSSES)]) {
  if (only && def.id !== only) continue;
  const G = newRun(4242, 'commando', meta, { diff: 'rainstorm', noPacts: true });
  G.enemies.length = 0; G.credits = 0; G.director = false;
  const e = spawnEnemy(G, def, G.p.x + 18, G.p.z, { force: true, boss: !!def.minStage && !!BOSSES[def.id] });
  G.stage.peaceful = true;
  let dmgTaken = 0, hp0 = G.p.hp, st = {}, err = null;
  try {
    for (let i = 0; i < 60 * 40; i++) {
      step(G, botInput(G, i), DT); G.ev.length = 0;
      const d = hp0 - G.p.hp; if (d > 0) dmgTaken += d; hp0 = G.p.hp; if (G.p.hp < G.p.max * 0.3) G.p.hp = G.p.max;
      for (const x of G.enemies) st[x.st] = (st[x.st] || 0) + 1;
      if (![e.x, e.y, e.z, e.hp].every(Number.isFinite)) { err = 'NaN'; break; }
    }
  } catch (x) { err = x.stack.split('\n').slice(0, 3).join(' | '); }
  const alive = G.enemies.filter(x => x.id === e.id).length;
  console.log((err ? 'FEIL ' : 'ok   ') + def.id.padEnd(10), 'skade', Math.round(dmgTaken), 'levende', alive, 'hp', Math.round(e.hp) + '/' + Math.round(e.max), 'tilstander', JSON.stringify(st), err || '');
  if (err) bad++;
}
if (bad) process.exit(1);
