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
  lb.wins = (lb.wins || 0) + 1; if (!lb.bestTime || G.t < lb.bestTime) { lb.bestTime = Math.floor(G.t); lb.bestHero = G.heroId; lb.bestKills = G.kills | 0; }
}

// ---------- resultat til topplisten (lagres i meta.lb og synkes via S2A.save) ----------
export function submitScore(meta, G, res) {
  const lb = meta.lb || (meta.lb = { daily: null, endless: { score: 0, stages: 0 }, bestTime: 0, wins: 0 });
  const win = res === 'win';
  if (win) { lb.wins = (lb.wins || 0) + 1; if (!lb.bestTime || G.t < lb.bestTime) { lb.bestTime = Math.floor(G.t); lb.bestHero = G.heroId; lb.bestKills = G.kills | 0; } }
  { const k = G.kills | 0; if (k > ((lb.topKills && lb.topKills.kills) || 0)) lb.topKills = { kills: k, hero: G.heroId, t: Math.floor(G.t), stages: G.stagesDone | 0, win }; }
  lb.totKills = (lb.totKills || 0) + (G.kills | 0); lb.totTime = (lb.totTime || 0) + Math.floor(G.t);
  const sc = scoreOf(G, win);
  if (G.endless) { lb.endless = lb.endless || { score: 0, stages: 0 }; if (sc > lb.endless.score) lb.endless = { score: sc, stages: G.stagesDone, hero: G.heroId, t: Math.floor(G.t), kills: G.kills | 0 }; }
  if (G.daily) { const d = lb.daily; if (!d || d.date !== G.daily || sc > d.score) lb.daily = { date: G.daily, score: sc, hero: G.heroId, win, t: Math.floor(G.t), kills: G.kills | 0 }; }
  return sc;
}
