// Varig sporing: loggbok, tellere til oppdrag, endeløs modus, daglig utfordring og topplistepoeng. Rene hjelpefunksjoner uten egen tilstand.
import { SURV_ORDER } from '../data/survivors.js';

export const blankLog = () => ({ items: {}, kills: {}, bosses: {}, stages: {} });
export function logSee(G, cat, id) {
  const m = G && G.meta; if (!m || !id) return; const l = m.log || (m.log = blankLog()); const c = l[cat] || (l[cat] = {});
  c[id] = (c[id] || 0) + 1;
}
export function bump(G, key, n = 1) { const s = G && G.meta && G.meta.stats; if (s) s[key] = (s[key] || 0) + n; }
export function bumpHero(G, key) {
  const s = G && G.meta && G.meta.stats; if (!s) return; const o = s[key] || (s[key] = {}); o[G.heroId] = (o[G.heroId] || 0) + 1;
}

// ---------- daglig utfordring ----------
export const dateKey = (d = new Date()) => d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
export function dailySeed(key = dateKey()) { let h = key >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0; }
export const dailyHero = (key = dateKey()) => SURV_ORDER[dailySeed(key) % SURV_ORDER.length];
export const dailyLabel = (key = dateKey()) => { const s = String(key); return s.slice(6) + '.' + s.slice(4, 6) + '.' + s.slice(0, 4); };

// ---------- poeng ----------
export function scoreOf(G, win) {
  const base = G.stagesDone * 1000 + G.kills + G.level * 20;
  if (G.daily) return Math.round(G.stagesDone * 500 + G.kills + (win ? 5000 + Math.max(0, 3600 - G.t) * 2 : 0));
  return Math.round(base);
}

// seier registrert i det øyeblikket Mithrix faller, selv om spilleren fortsetter i endeløs modus
export function winLb(meta, G) {
  const lb = meta.lb || (meta.lb = { daily: null, endless: { score: 0, stages: 0 }, bestTime: 0, wins: 0 });
  lb.wins = (lb.wins || 0) + 1; if (!lb.bestTime || G.t < lb.bestTime) { lb.bestTime = Math.floor(G.t); lb.bestLevel = G.level; lb.bestHero = G.heroId; lb.bestKills = G.kills | 0; }
}

// ---------- resultat til topplisten (lagres i meta.lb og synkes via S2A.save) ----------
export function submitScore(meta, G, res) {
  const lb = meta.lb || (meta.lb = { daily: null, endless: { score: 0, stages: 0 }, bestTime: 0, wins: 0 });
  const win = res === 'win';
  if (win) winLb(meta, G);
  { const k = G.kills | 0; if (k > ((lb.topKills && lb.topKills.kills) || 0)) lb.topKills = { kills: k, hero: G.heroId, level: G.level, t: Math.floor(G.t), stages: G.stagesDone | 0, win }; }
  lb.totKills = (lb.totKills || 0) + (G.kills | 0); lb.totTime = (lb.totTime || 0) + Math.floor(G.t);
  const sc = scoreOf(G, win);
  if (G.endless) { lb.endless = lb.endless || { score: 0, stages: 0 }; if (sc > lb.endless.score) lb.endless = { score: sc, stages: G.stagesDone, hero: G.heroId, level: G.level, t: Math.floor(G.t), kills: G.kills | 0 }; }
  if (G.daily) { const d = lb.daily; if (!d || d.date !== G.daily || sc > d.score) lb.daily = { date: G.daily, score: sc, hero: G.heroId, level: G.level, win, t: Math.floor(G.t), kills: G.kills | 0 }; }
  return sc;
}

export function lbRows(all, tab, me, key) {
  const rows = [], num = n => n.toLocaleString('en-US');
  const clock = t => {
    if (!Number.isFinite(t) || t < 0) return 'Unknown';
    const pad = n => String(Math.floor(n)).padStart(2, '0');
    return (t >= 3600 ? Math.floor(t / 3600) + ':' : '') + pad(t / 60 % 60) + ':' + pad(t % 60);
  };
  for (const {username:name, lb:l} of all) {
    const self = (!!me && name === me) || name === 'You';
    if (tab === 'wins' || tab === 'tot') {
      const wins = tab === 'wins', n = wins ? l.wins : l.totKills;
      if (n > 0) rows.push({name, me:self, n, v:num(n) + (wins ? ' wins' : ' kills'),
        x:(wins && l.totKills != null ? num(l.totKills) + ' killed · ' : '') + clock(l.totTime) + ' played'});
      continue;
    }
    const time = tab === 'time', kills = tab === 'kills';
    const r = time ? {t:l.bestTime, hero:l.bestHero, level:l.bestLevel, kills:l.bestKills} : kills ? l.topKills : l[tab];
    if (!r || (tab === 'daily' && r.date !== key)) continue;
    const n = time ? -r.t : kills ? r.kills : r.score;
    if (!Number.isFinite(n) || (time ? n >= 0 : tab !== 'daily' && n <= 0)) continue;
    const level = r.level > 0 ? num(r.level) : 'Unknown';
    const count = Number.isFinite(r.kills) ? num(r.kills) : 'Unknown';
    const duration = clock(r.t);
    rows.push({name, me:self, hero:r.hero, n, level, count, duration,
      v:time ? duration : kills ? count + ' kills' : num(n) + ' p',
      x:['Level ' + level, !kills && count + ' kills', !time && duration].filter(Boolean).join(' · ')});
  }
  return rows.sort((a,b) => b.n - a.n);
}
