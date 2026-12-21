// Ragnarok: ingen øvre grense på fiender. Mange fiender på en gang skal ikke ødelegge simuleringen.
import { newRun, step, DT } from '../src/game/sim.js';
import { defaultMeta } from '../src/core/save.js';
import { ENEMIES } from '../src/data/defs.js';
import { spawnEnemy } from '../src/game/sim.js';
const meta = defaultMeta(); meta.diff = 'ragnarok';
const G = newRun(5, 'commando', meta, { diff: 'ragnarok' });
G.adm = { god: true };
const defs = Object.values(ENEMIES).filter(d => !d.stream && d.minStage <= 1);
let ok = 0;
for (let i = 0; i < 1500; i++) { const d = defs[i % defs.length]; const a = i * 2.4, r = 20 + (i % 60); if (spawnEnemy(G, d, Math.cos(a) * r, Math.sin(a) * r, {})) ok++; }
console.log('spawnet', ok, 'i live', G.enemies.length);
if (G.enemies.length < 1300) { console.log('FEIL: tak på fiender på Ragnarok'); process.exit(1); }
const t0 = Date.now(); for (let i = 0; i < 120; i++) step(G, { mx: 0, mz: 0 }, DT);
const ms = (Date.now() - t0) / 120;
console.log('ms per tikk med', G.enemies.length, 'fiender:', ms.toFixed(1));
if (!(ms < 40)) { console.log('FEIL: for tregt'); process.exit(1); }
const H = newRun(5, 'commando', Object.assign(defaultMeta(), { diff: 'rainstorm' }), { diff: 'rainstorm' });
for (let i = 0; i < 1500; i++) { const d = defs[i % defs.length]; spawnEnemy(H, d, Math.cos(i) * 30, Math.sin(i) * 30, {}); }
console.log('rainstorm live', H.enemies.length);
if (H.enemies.length > 400) { console.log('FEIL: rainstorm mangler tak'); process.exit(1); }
console.log('OK nocap');
