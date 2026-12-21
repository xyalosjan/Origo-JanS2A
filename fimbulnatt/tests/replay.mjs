// Daglig runde: ta opp en botkjørt runde, pakk den, spill den av på nytt og kontroller at poengene er identiske.
import { newRun, step, pickCard, DT } from '../src/game/sim.js';
import { botInput } from './bot.mjs';
import { dailySeed, dailyHero } from '../src/game/meta2.js';
import { createRecorder, qin, pack, replayDaily, dailyOpts, dailyMeta } from '../src/game/replay.js';
const key = +(process.argv[2] || 20261221), hero = dailyHero(key);
const m = dailyMeta(); m.smia = { hp: 5 }; m.alts = { [hero]: { 1: 1, 3: 1 } }; m.stats = { heroRuns: { [hero]: 9 }, heroTp: { [hero]: 9 } }; // skal ignoreres i daglig modus
const G = newRun(dailySeed(key), hero, m, dailyOpts(key)), rec = createRecorder();
for (let i = 0; i < 60 * 60 * 25 && G.state !== 'win' && G.state !== 'lose'; i++) {
  if (G.state === 'levelup') { const c = i % 3 === 0 ? 1 : 0; if (pickCard(G, c)) rec.pick(c); continue; }
  const o = qin(botInput(G, i)); rec.add(o); step(G, o, DT); G.ev.length = 0;
}
if (!G.result) { console.log('runden ble ikke avsluttet'); process.exit(1); }
const b64 = await pack(rec);
console.log('tid', G.t.toFixed(0), 's  poeng', G.result.score, ' ticks', rec.inputs.length, ' størrelse', Math.round(b64.length / 1024) + ' kB');
if (process.env.DUMP) (await import('fs')).writeFileSync(process.env.DUMP, JSON.stringify({ date: key, hero, score: G.result.score, d: b64 }));
const t0 = Date.now(), r = await replayDaily({ date: key, d: b64 });
const ok = r && r.score === G.result.score && r.t === Math.floor(G.t);
console.log('avspilling', JSON.stringify(r), Date.now() - t0 + ' ms', ok ? 'OK' : 'FEIL');
const bad = await replayDaily({ date: key, d: b64.slice(0, -40) + 'AAAA' }).catch(e => ({ err: String(e.message || e) }));
console.log('ødelagt opptak', JSON.stringify(bad));
const other = await replayDaily({ date: key + 1, d: b64 });
console.log('feil dato gir', other && other.score, other && other.score !== G.result.score ? 'OK' : 'FEIL');
process.exit(ok ? 0 : 1);
