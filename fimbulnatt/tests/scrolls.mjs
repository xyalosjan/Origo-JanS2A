import { newRun, step, pickCard, addXp, shrineGlobal, DT, coeff } from '../src/game/sim.js';
import { SCROLLS, SCROLL_SLOTS, SCROLL_MAX } from '../src/data/scrolls.js';
import { SHRINES } from '../src/data/defs.js';
const meta = { smia: {}, stats: {}, unlockedHeroes: [], settings: {} };
const G = newRun(11, 'commando', meta, { stage: 'verdant', stageNo: 1 });
const idle = () => ({ mx: 0, mz: 0, ax: 0, az: 1, cam: null });
const fail = m => { console.error('FEIL', m); process.exit(1); };
const dmg0 = G.mods.dmg;
for (let i = 0; i < 40; i++) {
  addXp(G, G.xpNext);
  step(G, idle(), DT);
  if (G.state === 'levelup') { if (G.cardMode !== 'scroll') { G.cards = null; G.state = 'play'; continue; } if (G.cards.length < 1 || G.cards.length > 3) fail('antall kort'); if (!pickCard(G, 0)) fail('pick'); }
  const own = Object.keys(G.scrolls); if (own.length > SCROLL_SLOTS) fail('for mange typer ' + own);
  for (const k of own) if (G.scrolls[k] > SCROLL_MAX) fail('over maks');
}
for (let i = 0; i < 400 && G.pendingScrolls > 0; i++) { step(G, idle(), DT); if (G.state === 'levelup') pickCard(G, 0); }
console.log('nivå', G.level, 'ruller', JSON.stringify(G.scrolls), 'ventende', G.pendingScrolls, 'skade', G.mods.dmg.toFixed(2));
if (Object.keys(G.scrolls).length !== SCROLL_SLOTS) fail('burde ha tre ruller');
if (!Object.values(G.scrolls).every(v => v === SCROLL_MAX)) console.log('merk: ikke alle på maks ennå');
// vanskelighet
const c0 = coeff(G), g2 = newRun(5, 'commando', meta, { stage: 'verdant', stageNo: 1 });
const sh = { kind: 'dyp', x: 0, z: 0, used: false, id: 99 };
shrineGlobal(g2, sh); if (g2.diffPct !== 30) fail('diffPct ' + g2.diffPct);
if (!(coeff(g2) > coeff(newRun(5, 'commando', meta, { stage: 'verdant', stageNo: 1 })))) fail('coeff');
console.log('OK scrolls');
