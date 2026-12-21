// Bølger etter bossen: større, raskere og tettere når teleporteren er ladet.
import { newRun, step, pickCard, activateTp, killEnemy, DT, waveSize, waveSpeed, streamRate } from '../src/game/sim.js';
import { defaultMeta } from '../src/core/save.js';
const idle = () => ({ mx: 0, mz: 0, ax: 0, az: 1, cam: null });
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FEIL', m); } else console.log('ok  ', m); };
const G = newRun(7, 'commando', defaultMeta(), { stage: 'heath', stageNo: 2, diff: 'drizzle' });
G.p.hp = G.p.max = 1e9; G.p.inv = 1e9;
ok(G.tp.state === 'idle', 'starter idle');
activateTp(G); G.tp.charge = 1; killEnemy(G, G.tp.boss, { by: 'me' });
for (let i = 0; i < 5; i++) { if (G.state === 'levelup') pickCard(G, 0); step(G, idle(), DT); }
ok(G.tp.state === 'ready', 'teleporter klar: ' + G.tp.state); ok(G.enemies.length === 0, 'fiender ryddet');
const log = []; let spd0 = 1, maxA = 0, firstWave = -1, seen = 0;
for (let i = 0; i < 15000; i++) {
  for (const e of G.enemies) e.hp = 1e9;
  if (G.state === 'levelup') { pickCard(G, 0); continue; }
  step(G, idle(), DT);
  maxA = Math.max(maxA, G.enemies.length);
  if (i % 600 === 0) log.push('  t' + (i * DT).toFixed(0) + ' totalt ' + G.enemies.length + ' fly ' + G.wv.nf + ' rate ' + streamRate(G.wv.t).toFixed(1));
  if (G.wv.k > seen) { seen = G.wv.k; if (firstWave < 0) firstWave = G.t; log.push('k' + G.wv.k + ' t' + (i * DT).toFixed(0) + ' alive ' + G.enemies.length + ' fly ' + G.wv.nf + ' pend ' + Math.round(G.wv.pend) + ' spd ' + G.waveSpd.toFixed(2)); }
  if (G.state !== 'play' && G.state !== 'levelup') break;
}
console.log('state', G.state, G.t.toFixed(0), G.p.hp); console.log(log.join('\n')); console.log('maks samtidig', maxA, 'bølger', G.wv.k);
ok(G.wv.k >= 12, 'minst 8 bølger'); ok(maxA > 100, 'store bølger: ' + maxA); ok(G.waveSpd > 1.3, 'raskere: ' + G.waveSpd);
ok(waveSize(10) > waveSize(1) * 5, 'bølgene vokser'); ok(waveSpeed(40) <= 1.8, 'fart har tak');
const e = G.enemies.find(e => !e.boss); ok(e && e.spd > e.def.spd * 1.2, 'nye fiender får fart');
ok(G.wv.nf >= 120, 'svermen blir stor: ' + G.wv.nf); ok(G.enemies.length <= 300, 'under taket');
console.log(fails ? 'FEIL ' + fails : 'OK waves'); process.exit(fails ? 1 : 0);
