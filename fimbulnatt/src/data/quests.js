// Flere oppdrag (sagaer). Hver har valgfri prog(stats, meta) -> [nå, mål] for fremdriftsvisning. Legges til i SAGAS ved import.
import { SAGAS } from './defs.js';
import { SURVIVORS, SURV_ORDER } from './survivors.js';
import { STAGES } from './stages.js';

const add = (id, name, desc, reward, cur, goal) => SAGAS.push({ id, name, desc, reward, test: (s, m) => cur(s, m) >= goal, prog: (s, m) => [Math.min(goal, cur(s, m)), goal] });
const n = (s, k) => s[k] || 0;
const cnt = o => Object.keys(o || {}).length;
const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);

if (!SAGAS.some(x => x.id === 'q_k500')) {
  const list = (id, name, desc, rew, cur, goals) => goals.forEach(([g, r, nm], i) => add(id + g, nm || name, desc.replace('{n}', g.toLocaleString('en-US')), r, cur, g));
  list('q_k', 'The Hunt', 'Kill {n} enemies in total.', 0, (s) => n(s, 'kills'), [[500, 60, 'Warm-up'], [5000, 200, 'Bloodbath'], [25000, 700, 'Massacre'], [100000, 2500, 'Ragnarok']]);
  list('q_el', 'Elite Hunter', 'Kill {n} elites.', 0, (s) => n(s, 'elites'), [[10, 60, 'Elite Butcher'], [50, 150, 'Elite Hunter'], [250, 400, 'Elite Slayer'], [1000, 1200, 'Terror of Elites']]);
  list('q_bo', 'Boss Breaker', 'Defeat {n} bosses.', 0, (s) => n(s, 'bosses'), [[3, 80, 'Boss Breaker'], [15, 250, 'Giant Slayer'], [60, 700, 'Titan Butcher'], [200, 2000, 'Godslayer']]);
  list('q_ch', 'Chest Hunt', 'Open {n} chests.', 0, (s) => n(s, 'chests'), [[25, 60, 'Curious'], [150, 200, 'Treasure Gatherer'], [600, 600, 'Dragon Hoarder'], [2000, 1800, 'Chest God']]);
  list('q_sh', 'Shrines', 'Use {n} shrines.', 0, (s) => n(s, 'shrines'), [[10, 60, 'Believer'], [50, 200, 'Pilgrim'], [200, 600, 'High Priest']]);
  list('q_it', 'Collector', 'Collect {n} items in total.', 0, (s) => n(s, 'itemsTotal'), [[100, 80, 'Hamster'], [600, 300, 'The Collector'], [2500, 900, 'Dragon\'s Hoard']]);
  list('q_run', 'Permanent Resident', 'Play {n} runs.', 0, (s) => n(s, 'runs'), [[25, 100, 'Regular'], [75, 300, 'Resident'], [200, 900, 'Part of the Scenery']]);
  list('q_lv', 'Onward and Upward', 'Reach level {n} in a single run.', 0, (s) => n(s, 'maxLevel'), [[15, 60, 'Growing'], [30, 200, 'Strong'], [50, 600, 'Unstoppable'], [80, 1800, 'Beyond All Limits']]);
  list('q_tm', 'Long Distance', 'Survive for {n} seconds.', 0, (s) => n(s, 'bestTime'), [[2700, 400, 'Marathon'], [3600, 700, 'One Hour']]);
  list('q_en', 'Endless', 'Reach stage {n} in Endless mode.', 0, (s) => n(s, 'endlessBest'), [[3, 80, 'First Steps'], [8, 250, 'Deeper'], [15, 700, 'The Abyss'], [30, 2000, 'Eternity']]);
  list('q_da', 'Daily', 'Complete {n} daily challenges.', 0, (s) => n(s, 'dailyRuns'), [[1, 50, 'First of the Day'], [7, 250, 'Weekly Habit'], [30, 1000, 'Player of the Month']]);
  list('q_dw', 'Win of the Day', 'Win {n} daily challenges.', 0, (s) => n(s, 'dailyWins'), [[1, 150, 'Win of the Day'], [10, 800, 'Daily Champion']]);
  add('q_mon', 'Monsoon User', 'Win a run on Monsoon.', 400, s => (s.winsDiff || {}).monsoon || 0, 1);
  add('q_mon5', 'Monsoon Veteran', 'Win five runs on Monsoon.', 1200, s => (s.winsDiff || {}).monsoon || 0, 5);
  add('q_ty', 'Eye of the Storm', 'Win a run on Typhoon.', 1500, s => (s.winsDiff || {}).typhoon || 0, 1);
  add('q_ty5', 'Stormbreaker', 'Win five runs on Typhoon.', 4000, s => (s.winsDiff || {}).typhoon || 0, 5);
  add('q_rg', 'World\'s End', 'Win a run on Ragnarok.', 6000, s => (s.winsDiff || {}).ragnarok || 0, 1);
  add('q_rg5', 'After Ragnarok', 'Win five runs on Ragnarok.', 20000, s => (s.winsDiff || {}).ragnarok || 0, 5);
  add('q_dr', 'Drizzle Victory', 'Win a run on Drizzle.', 60, s => (s.winsDiff || {}).drizzle || 0, 1);
  add('q_li', 'Logbook Friend', 'Discover 25 items in the logbook.', 100, (s, m) => cnt((m.log || {}).items), 25);
  add('q_li2', 'Logbook Master', 'Discover 60 items in the logbook.', 400, (s, m) => cnt((m.log || {}).items), 60);
  add('q_li3', 'Complete Catalog', 'Discover 100 items in the logbook.', 1500, (s, m) => cnt((m.log || {}).items), 100);
  add('q_mo', 'Bestiary', 'Encounter 10 different monsters.', 150, (s, m) => cnt((m.log || {}).kills), 10);
  add('q_mo2', 'Monster Book', 'Encounter 18 different monsters.', 500, (s, m) => cnt((m.log || {}).kills), 18);
  add('q_bs', 'Boss Book', 'Defeat 4 different bosses.', 300, (s, m) => cnt((m.log || {}).bosses), 4);
  add('q_st', 'Atlas', 'Visit 15 different stages.', 300, (s, m) => cnt((m.log || {}).stages), 15);
  add('q_st2', 'World Map', 'Visit ' + Object.keys(STAGES).length + ' different stages.', 1000, (s, m) => cnt((m.log || {}).stages), Object.keys(STAGES).length);
  for (const id of SURV_ORDER) { const sv = SURVIVORS[id]; add('q_w_' + id, 'Victory: ' + sv.name, 'Win a run as ' + sv.name + '.', 150, s => (s.heroWins || {})[id] || 0, 1); }
  for (const id of SURV_ORDER) { const sv = SURVIVORS[id]; add('q_r_' + id, 'Experienced ' + sv.name, 'Play 10 rounds as ' + sv.name + '.', 100, s => (s.heroRuns || {})[id] || 0, 10); }
  add('q_wall', 'All Roads', 'Win with 8 different survivors.', 1500, s => cnt(s.heroWins), 8);
  add('q_wall2', 'Master of All', 'Win with 17 different survivors.', 5000, s => cnt(s.heroWins), 17);
}
