// Flere oppdrag (sagaer). Hver har valgfri prog(stats, meta) -> [nå, mål] for fremdriftsvisning. Legges til i SAGAS ved import.
import { SAGAS } from './defs.js';
import { SURVIVORS, SURV_ORDER } from './survivors.js';
import { STAGES } from './stages.js';

const add = (id, name, desc, reward, cur, goal) => SAGAS.push({ id, name, desc, reward, test: (s, m) => cur(s, m) >= goal, prog: (s, m) => [Math.min(goal, cur(s, m)), goal] });
const n = (s, k) => s[k] || 0;
const cnt = o => Object.keys(o || {}).length;
const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);

if (!SAGAS.some(x => x.id === 'q_k500')) {
  const list = (id, name, desc, rew, cur, goals) => goals.forEach(([g, r, nm], i) => add(id + g, nm || name, desc.replace('{n}', g.toLocaleString('nb-NO')), r, cur, g));
  list('q_k', 'Jakten', 'Drep {n} fiender totalt.', 0, (s) => n(s, 'kills'), [[500, 60, 'Oppvarming'], [5000, 200, 'Mannefall'], [25000, 700, 'Massakre'], [100000, 2500, 'Ragnarok']]);
  list('q_el', 'Elitejeger', 'Drep {n} eliter.', 0, (s) => n(s, 'elites'), [[10, 60, 'Eliteslakter'], [50, 150, 'Elitejeger'], [250, 400, 'Elitedreper'], [1000, 1200, 'Elitens skrekk']]);
  list('q_bo', 'Bossbryter', 'Beseir {n} bosser.', 0, (s) => n(s, 'bosses'), [[3, 80, 'Bossbryter'], [15, 250, 'Kjempefeller'], [60, 700, 'Titanslakter'], [200, 2000, 'Gudedreper']]);
  list('q_ch', 'Kistejakt', 'Åpne {n} kister.', 0, (s) => n(s, 'chests'), [[25, 60, 'Nysgjerrig'], [150, 200, 'Skattesanker'], [600, 600, 'Drage på gullet'], [2000, 1800, 'Kisteguden']]);
  list('q_sh', 'Skriner', 'Bruk {n} skriner.', 0, (s) => n(s, 'shrines'), [[10, 60, 'Troende'], [50, 200, 'Pilegrim'], [200, 600, 'Yppersteprest']]);
  list('q_it', 'Samler', 'Plukk opp {n} gjenstander totalt.', 0, (s) => n(s, 'itemsTotal'), [[100, 80, 'Hamster'], [600, 300, 'Samleren'], [2500, 900, 'Drageskatt']]);
  list('q_run', 'Fast bosatt', 'Spill {n} runder.', 0, (s) => n(s, 'runs'), [[25, 100, 'Stamgjest'], [75, 300, 'Innbygger'], [200, 900, 'Del av landskapet']]);
  list('q_lv', 'Opp og frem', 'Nå nivå {n} i én runde.', 0, (s) => n(s, 'maxLevel'), [[15, 60, 'Voksende'], [30, 200, 'Sterk'], [50, 600, 'Ustoppelig'], [80, 1800, 'Over alle grenser']]);
  list('q_tm', 'Langdistanse', 'Overlev i {n} sekunder.', 0, (s) => n(s, 'bestTime'), [[2700, 400, 'Maraton'], [3600, 700, 'Én time']]);
  list('q_en', 'Uten ende', 'Nå trinn {n} i endeløs modus.', 0, (s) => n(s, 'endlessBest'), [[3, 80, 'Første skritt'], [8, 250, 'Dypere'], [15, 700, 'Avgrunnen'], [30, 2000, 'Evigheten']]);
  list('q_da', 'Daglig', 'Fullfør {n} daglige utfordringer.', 0, (s) => n(s, 'dailyRuns'), [[1, 50, 'Dagens første'], [7, 250, 'Ukesvane'], [30, 1000, 'Månedens spiller']]);
  list('q_dw', 'Dagens seier', 'Vinn {n} daglige utfordringer.', 0, (s) => n(s, 'dailyWins'), [[1, 150, 'Dagens seier'], [10, 800, 'Daglig mester']]);
  add('q_mon', 'Monsoon-bruker', 'Vinn en kjøring på Monsoon.', 400, s => (s.winsDiff || {}).monsoon || 0, 1);
  add('q_mon5', 'Monsoon-veteran', 'Vinn fem kjøringer på Monsoon.', 1200, s => (s.winsDiff || {}).monsoon || 0, 5);
  add('q_ty', 'Stormøye', 'Vinn en kjøring på Typhoon.', 1500, s => (s.winsDiff || {}).typhoon || 0, 1);
  add('q_ty5', 'Stormbryter', 'Vinn fem kjøringer på Typhoon.', 4000, s => (s.winsDiff || {}).typhoon || 0, 5);
  add('q_rg', 'Verdens ende', 'Vinn en kjøring på Ragnarok.', 6000, s => (s.winsDiff || {}).ragnarok || 0, 1);
  add('q_rg5', 'Etter Ragnarok', 'Vinn fem kjøringer på Ragnarok.', 20000, s => (s.winsDiff || {}).ragnarok || 0, 5);
  add('q_dr', 'Drizzle-seier', 'Vinn en kjøring på Drizzle.', 60, s => (s.winsDiff || {}).drizzle || 0, 1);
  add('q_li', 'Loggbokens venn', 'Oppdag 25 gjenstander i loggboken.', 100, (s, m) => cnt((m.log || {}).items), 25);
  add('q_li2', 'Loggbokens mester', 'Oppdag 60 gjenstander i loggboken.', 400, (s, m) => cnt((m.log || {}).items), 60);
  add('q_li3', 'Fullført katalog', 'Oppdag 100 gjenstander i loggboken.', 1500, (s, m) => cnt((m.log || {}).items), 100);
  add('q_mo', 'Bestiarium', 'Møt 10 ulike monstre.', 150, (s, m) => cnt((m.log || {}).kills), 10);
  add('q_mo2', 'Monsterboka', 'Møt 18 ulike monstre.', 500, (s, m) => cnt((m.log || {}).kills), 18);
  add('q_bs', 'Bossbok', 'Beseir 4 ulike bosser.', 300, (s, m) => cnt((m.log || {}).bosses), 4);
  add('q_st', 'Kartbok', 'Besøk 15 ulike baner.', 300, (s, m) => cnt((m.log || {}).stages), 15);
  add('q_st2', 'Verdenskart', 'Besøk ' + Object.keys(STAGES).length + ' ulike baner.', 1000, (s, m) => cnt((m.log || {}).stages), Object.keys(STAGES).length);
  for (const id of SURV_ORDER) { const sv = SURVIVORS[id]; add('q_w_' + id, 'Seier: ' + sv.name, 'Vinn en kjøring som ' + sv.name + '.', 150, s => (s.heroWins || {})[id] || 0, 1); }
  for (const id of SURV_ORDER) { const sv = SURVIVORS[id]; add('q_r_' + id, 'Erfaren ' + sv.name, 'Spill 10 runder som ' + sv.name + '.', 100, s => (s.heroRuns || {})[id] || 0, 10); }
  add('q_wall', 'Alle veier', 'Vinn med 8 ulike overlevende.', 1500, s => cnt(s.heroWins), 8);
  add('q_wall2', 'Mester av alle', 'Vinn med 17 ulike overlevende.', 5000, s => cnt(s.heroWins), 17);
}
