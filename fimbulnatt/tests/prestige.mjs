// Gjenfødsel: rang gir bonuser og tøffere fiender i vanlige runder, men ikke i rettferdig modus (daglig utfordring).
import { newRun, step, coeff, DT } from '../src/game/sim.js';
import { PRESTIGE } from '../src/data/defs.js';
let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FEIL ') + m); if (!c) bad++; };
const mk = pr => ({ smia: {}, stats: {}, unlockedHeroes: [], diff: 'rainstorm', prestige: pr });
const A = newRun(5, 'commando', mk(0), { diff: 'rainstorm' }), B = newRun(5, 'commando', mk(5), { diff: 'rainstorm' }), D = newRun(5, 'commando', mk(5), { diff: 'rainstorm', daily: 123 });
for (const G of [A, B, D]) { G.t = 120; }
ok(Math.abs(coeff(B) / coeff(A) - (1 + PRESTIGE.hard * 5)) < 1e-9, 'fiendene er ' + (coeff(B) / coeff(A)).toFixed(2) + ' ganger sterkere ved rang 5');
ok(Math.abs(coeff(D) - coeff(A)) < 1e-9, 'daglig utfordring ignorerer rang');
ok(B.mods.dmg > A.mods.dmg + 0.1 && B.p.max > A.p.max, 'rang gir mer skade og liv (' + B.mods.dmg.toFixed(2) + ' mot ' + A.mods.dmg.toFixed(2) + ', liv ' + B.p.max + ' mot ' + A.p.max + ')');
ok(Math.abs(D.mods.dmg - A.mods.dmg) < 1e-9, 'rettferdig modus uten bonus');
for (let i = 0; i < 600; i++) { step(B, { mx: 0, mz: 1, ax: 0, az: 1, cam: null }, DT); B.ev.length = 0; }
ok(Number.isFinite(B.p.hp), 'runde med rang kjører uten feil');
if (bad) process.exit(1);
