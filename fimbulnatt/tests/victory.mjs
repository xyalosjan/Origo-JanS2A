// Seier over Mithrix: spilleren velger mellom å avslutte og å fortsette i endeløs modus.
import { newRun, step, killEnemy, forfeit, victoryEnd, victoryContinue, DT } from '../src/game/sim.js';
import { defaultMeta } from '../src/core/save.js';
const idle = () => ({ mx: 0, mz: 0, ax: 0, az: 1, cam: null });
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FEIL', m); } else console.log('ok  ', m); };
function setup(opts) {
  const meta = defaultMeta(); const G = newRun(5, 'commando', meta, Object.assign({ stage: 'commencement', stageNo: 6, diff: 'drizzle' }, opts || {}));
  G.stagesDone = 5; const e = G.boss; return { G, e, meta };
}
{ const { G, e, meta } = setup(); killEnemy(G, e, { by: 'me' });
  ok(G.state === 'victory', 'tilstand victory etter Mithrix'); const t = G.t; step(G, idle(), DT); ok(G.t === t, 'simuleringen står stille i valget');
  victoryEnd(G); ok(G.state === 'win' && G.result.win, 'avslutt gir seier'); ok(meta.stats.wins === 1, 'en seier talt'); }
{ const { G, e, meta } = setup(); killEnemy(G, e, { by: 'me' }); const w0 = meta.stats.wins | 0;
  victoryContinue(G); ok(G.state === 'play' && G.endless && G.cwin, 'fortsett gir endeløs'); ok(G.stageNo === 7 && G.stage.id !== 'commencement', 'neste bane er ikke Commencement: ' + G.stage.id);
  ok(meta.stats.wins === w0 + 1 && meta.lb.wins === 1, 'seier registrert med en gang');
  for (let i = 0; i < 600; i++) step(G, idle(), DT); ok(G.state === 'play' || G.state === 'levelup', 'spillet går videre ' + G.state + ' hp ' + G.p.hp);
  G.p.hp = -1; G.p.dead = true; G.state = 'play'; 
  forfeit(G);
  ok(G.state === 'lose' && G.result.cwin && !G.result.win, 'død i endeløs gir cwin-resultat'); ok(meta.stats.wins === w0 + 1 && meta.lb.wins === 1, 'ingen dobbelttelling'); ok(G.result.dust >= 120, 'seiersbonus i datakjerner'); }
{ const { G, e } = setup({ daily: 20261221 }); killEnemy(G, e, { by: 'me' }); ok(G.state === 'win', 'daglig: ingen valg'); }
{ const { G, e } = setup({ endless: true }); killEnemy(G, e, { by: 'me' }); ok(G.state === 'win', 'endeløs: ingen valg'); }
console.log(fails ? 'FEIL ' + fails : 'OK victory'); process.exit(fails ? 1 : 0);
