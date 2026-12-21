import { newRun, step, activateTp, tpDur, DT } from '../src/game/sim.js';
const meta = { smia: { tp: 6 }, stats: {}, unlockedHeroes: [], settings: {} };
const idle = () => ({ mx: 0, mz: 0, ax: 0, az: 1, cam: null });
for (const lvl of [0, 3, 6]) {
  meta.smia.tp = lvl; const G = newRun(21, 'commando', meta, { stage: 'verdant', stageNo: 2 }); G.t = 240;
  G.p.x = G.tp.x; G.p.z = G.tp.z; G.enemies.length = 0; activateTp(G);
  console.log('nivå', lvl, 'dur', tpDur(G), 'fiender', G.enemies.length, 'charge', G.tp.charge);
  for (let i = 0; i < 30; i++) step(G, idle(), DT);
  if (lvl === 6 && G.tp.charge < 1) { console.error('FEIL'); process.exit(1); }
}
console.log('OK tpfast');
