// Bot-test av simuleringen uten nettleser: node tests/sim.mjs [overlevende] [sekunder] [seed]
import { newRun, step, pickCard, DT } from '../src/game/sim.js';
import { botInput } from './bot.mjs';
const hero = process.argv[2] || 'commando', secs = +(process.argv[3] || 300);
const meta = { smia: {}, stats: {}, unlockedHeroes: [], diff: 'rainstorm' };
const G = newRun(+(process.argv[4] || 12345), hero, meta, { diff: 'rainstorm' });
let maxEn = 0, minHp = 1e9, stages = 0; const t0 = Date.now();
for (let i = 0; i < secs * 60 && G.state !== 'win' && G.state !== 'lose'; i++) {
  step(G, botInput(G, i), DT);
  for (const e of G.ev) if (e.k === 'stage') stages++;
  G.ev.length = 0;
  if (G.state === 'levelup') pickCard(G, 0);
  maxEn = Math.max(maxEn, G.enemies.length); minHp = Math.min(minHp, G.p.hp);
}
const ms = Date.now() - t0;
const fin = [G.p.hp, G.p.x, G.p.y, G.p.z, G.t].every(Number.isFinite);
console.log(JSON.stringify({ hero, fin, state: G.state, t: +G.t.toFixed(1), stage: G.stageNo + ':' + G.stage.id, stagesDone: G.stagesDone, level: G.level, kills: G.kills, items: Object.values(G.items).reduce((a, b) => a + b, 0), opened: G.opened, silver: G.silver, maxEnemies: maxEn, hp: Math.round(G.p.hp), minHp: Math.round(minHp), tp: G.tp.state, charge: +(G.tp.charge || 0).toFixed(2), boss: G.boss && Math.round(G.boss.hp), msPer1000ticks: +(ms / (G.tick / 1000)).toFixed(1) }));
