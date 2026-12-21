import { newRun, step, pickCard, addXp, DT, scLeft, A_REROLL, A_SKIP, A_BAN } from '../src/game/sim.js';
const meta = { smia: { rr: 2 }, stats: {}, unlockedHeroes: [], settings: {} };
const G = newRun(21, 'commando', meta, { stage: 'verdant', stageNo: 1 });
const idle = () => ({ mx: 0, mz: 0, ax: 0, az: 1, cam: null });
const fail = m => { console.error('FEIL', m); process.exit(1); };
const open = () => { addXp(G, G.xpNext); step(G, idle(), DT); if (G.state !== 'levelup') fail('ikke levelup'); };
open();
if (scLeft(G, 're') !== 5 || scLeft(G, 'ban') !== 5 || scLeft(G, 'skip') !== 5) fail('antall med oppgradering ' + scLeft(G, 're'));
const ids0 = G.cards.map(c => c.id);
if (!pickCard(G, A_REROLL)) fail('omkast'); if (G.state !== 'levelup' || G.cards.length !== 3) fail('omkast beholder valg');
if (G.cards.map(c => c.id).some(id => ids0.includes(id)) ) console.log('merk: omkast ga samme rulle (kan skje)');
const b = G.cards[1].id;
if (!pickCard(G, A_BAN + 1)) fail('forby'); if (!G.banned[b] || G.cards.some(c => c.id === b) || G.cards.length !== 3) fail('forbud');
for (let i = 0; i < 20; i++) { if (G.cards) { G.cards = null; } G.state = 'play'; G.pendingScrolls = 0; open(); if (G.cards.some(c => G.banned[c.id])) fail('forbudt rulle tilbudt'); }
const l0 = G.level; if (!pickCard(G, A_SKIP)) fail('hopp over'); if (G.state !== 'play' || Object.keys(G.scrolls).length) fail('hopp over gir ingen rulle');
// bruk opp
G.state = 'play'; open(); let n = 0; while (pickCard(G, A_REROLL)) n++; if (n !== 4 || scLeft(G, 're') !== 0) fail('omkast tom ' + n);
// uten oppgradering: 3
const m0 = { smia: {}, stats: {}, unlockedHeroes: [], settings: {} }, H = newRun(3, 'commando', m0, { stage: 'verdant', stageNo: 1 });
if (scLeft(H, 're') !== 3) fail('basis 3');
console.log('OK scrollact');
