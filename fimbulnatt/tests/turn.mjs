import { newRun, step, DT } from '../src/game/sim.js';
const meta = { smia: {}, stats: {}, unlockedHeroes: [], settings: {} };
const G = newRun(3, 'commando', meta, { stage: 'verdant', stageNo: 1 });
G.p.x = 0; G.p.z = 0; G.p.y = 0;
const mk = (mx, mz) => ({ mx, mz, ax: mx, az: mz, cam: null, sprint: true });
for (let i = 0; i < 90; i++) step(G, mk(0, 1), DT);
const v0 = Math.hypot(G.p.vx, G.p.vz); let t = 0;
while (G.p.vz > 0 && t < 3) { step(G, mk(0, -1), DT); t += DT; }
console.log('fart før', v0.toFixed(1), 'tid til å snu', t.toFixed(2), 's');
if (t > 0.5) { console.error('FEIL: snur for tregt'); process.exit(1); }
// momentum i fartsretningen bevares fortsatt
const H2 = newRun(3, 'commando', meta, { stage: 'verdant', stageNo: 1 }); H2.p.vz = 30; H2.p.vx = 0; H2.p.grounded = true; step(H2, mk(0, 1), DT); console.log('momentum fremover etter 1 tikk', H2.p.vz.toFixed(1));
console.log('OK turn');
