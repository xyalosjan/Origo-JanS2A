// Alternative ferdigheter (sekundær og special) og evolusjoner. Alt er rene dataendringer oppå grunnferdigheten,
// så de bruker samme ferdighetstyper som simuleringen allerede kan. p = felt som overstyrer grunnferdigheten.
export const ALT_UNLOCK = { 1: { stat: 'heroRuns', n: 3, text: 'Spill 3 runder med overlevende' }, 3: { stat: 'heroTp', n: 6, text: 'Fullfør 6 teleportere med overlevende' } };
export const altOpen = (meta, heroId, slot) => { const u = ALT_UNLOCK[slot]; return !!u && ((meta.stats && meta.stats[u.stat] && meta.stats[u.stat][heroId]) || 0) >= u.n; };

const A = (n, d, p) => ({ n, d, p });
export const ALTS = {
  commando: { 1: A('Frag Shot', 'Tre raske granatkuler for 110 % skade hver. Mindre rekkevidde, ingen gjennomtrenging.', { cd: 2.4, cnt: 3, gap: 0.06, dmg: 1.1, pierce: 0, size: 0.35, kb: 2 }), 3: A('Precision Barrage', 'Tre tunge skudd for 300 % skade hver med lang bedøvelse.', { cd: 8, cnt: 3, gap: 0.2, dmg: 3, stun: 0.8 }) },
  huntress: { 1: A('Twin Glaive', 'Raskere glaive med fem sprett og 320 % skade.', { cd: 3, dmg: 3.2, bounces: 5, r: 20 }), 3: A('Storm of Arrows', 'Større og lengre pilregn: 260 % per treff i fire sekunder.', { cd: 12, dmg: 2.6, r: 12, dur: 4 }) },
  bandit: { 1: A('Smoking Gun', 'Rask blast: 240 % skade og høy kritisk sjanse.', { cd: 1.8, dmg: 2.4, crit: 0.5 }), 3: A('Dead Eye', 'Svidd jord: 450 % skade, men lengre nedkjøling.', { cd: 3.5, dmg: 4.5 }) },
  mult: { 1: A('Scrap Launcher', 'Raske skrapbiter for 240 % skade, svakere tilbakeslag.', { cd: 1.1, dmg: 2.4, kb: 3 }), 3: A('Overclock', 'Lengre overlading: 9 sekunder, 35 % angrepsfart og 15 rustning.', { cd: 15, dur: 9, as: 0.35, speed: 0.3, armor: 15 }) },
  engi: { 1: A('Spider Mines', 'Seks små miner for 220 % skade med mindre radius.', { cd: 1.5, stocks: 6, dmg: 2.2, r: 4, spider: true }), 3: A('Twin Turret', 'Kortere levetid, men raskere ild og kortere nedkjøling.', { cd: 14, dur: 40, dmg: 0.8, rate: 9, hpMul: 3, twin: true }) },
  arti: { 1: A('Quick Nano-Bomb', 'Halv ladetid og 300 % skade i mindre radius.', { cd: 1.8, dmg: 3, r: 5, charge: 0.6, chargeMul: 2 }), 3: A('Inferno Burst', 'Bredere og lengre flammekaster med 1400 % per sekund.', { cd: 10, dur: 3.5, dmg: 14, r: 14, ang: 0.6 }) },
  merc: { 1: A('Cyclone', 'Større virvel: 220 % skade og kraftig tilbakeslag.', { cd: 1.4, dmg: 2.2, r: 7, kb: 8 }), 3: A('Frenzy', '14 raske hugg for 70 % skade hver.', { cd: 7, dmg: 0.7, hits: 14 }) },
  rex: { 1: A('Seed Barrage', 'Raskere frø for 220 % skade, mindre helbredelse og lavere liv-kostnad.', { cd: 1.8, dmg: 2.2, r: 3, heal: 0.4, selfCost: 0.04 }), 3: A('Wide Drill', 'Bredere bor: 700 % skade, bredde 6 og kortere nedkjøling.', { cd: 6, dmg: 7, width: 6 }) },
  loader: { 1: A('Long Fist', 'Lengre rekkevidde (70) og kortere nedkjøling, 240 % skade.', { cd: 3, dist: 70, dmg: 2.4 }), 3: A('Tremor', 'Bredere sjokkbølge: radius 18 og 1400 % skade.', { cd: 7, dmg: 14, r: 18 }) },
  acrid: { 1: A('Caustic Spit', 'Tyngre spytt: 320 % skade og større radius.', { cd: 1.8, dmg: 3.2, r: 3.5, grav: 6 }), 3: A('Plague', 'Lengre og bredere sykdom: seks sekunder, radius 22.', { cd: 12, dur: 6, r: 22, dmg: 0.7 }) },
  captain: { 1: A('Stun Lance', 'Kraftigere tazer: 350 % skade og 1,5 sekunder bedøvelse.', { cd: 4, dmg: 3.5, r: 4, stun: 1.5 }), 3: A('Rapid Resupply', 'Forsyningsdrop kommer hvert 40. sekund i stedet for 60.', { cd: 40 }) },
  adventurer: { 1: A('Skattesalve', 'Tre gnister med spredning for 130 % skade hver.', { cd: 2.5, cnt: 3, gap: 0.08, spread: 0.12, dmg: 1.3, kb: 3 }), 3: A('Gullregn', 'Tolv selvmålende skudd for 80 % skade.', { cd: 11, cnt: 12, dmg: 0.8 }) },
  operative: { 1: A('Dobbelt Merke', 'To raske merkeskudd for 200 % og høy kritisk sjanse.', { cd: 2.5, cnt: 2, gap: 0.1, dmg: 2, crit: 0.5 }), 3: A('Giftgass', 'Større sky: radius 12, fire sekunder og 250 % skade.', { cd: 11, r: 12, dmg: 2.5, dur: 4, stun: 0.4 }) },
  chaos: { 1: A('Klasebombe', 'Tregere rakett med større eksplosjon og 300 % skade.', { cd: 2.2, dmg: 3, r: 9, spd: 30 }), 3: A('Kaosregn', 'Større sone: radius 12 og fire sekunder.', { cd: 11, r: 12, dmg: 2, dur: 4 }) },
  redcoat: { 1: A('Salve', 'Ti kuler med bredere spredning for 70 % hver.', { cd: 3.5, cnt: 10, spread: 0.14, dmg: 0.7 }), 3: A('Dødens salve', 'Raskere skudd: 500 % skade og kortere nedkjøling.', { cd: 4.5, dmg: 5 }) },
  corsair: { 1: A('Kartesj', 'Åtte hagl med 80 % skade og bred spredning.', { cd: 3.4, cnt: 8, spread: 0.22, dmg: 0.8, life: 0.4 }), 3: A('Bombardement', 'Større og lengre kanonild: radius 11, fire sekunder.', { cd: 14, r: 11, dmg: 2.5, dur: 4 }) },
  nun: { 1: A('Hellig ild', 'Tre raske dommer for 360 % skade med kortere forsinkelse.', { cd: 4.5, dmg: 3.6, r: 5, delay: 0.5, stocks: 3 }), 3: A('Dommens bølge', 'Større bølge: radius 12, 300 % skade og kraftig tilbakeslag.', { cd: 11, dmg: 3, r: 12, kb: 12 }) },
};

// ---------- evolusjoner: aktiveres når du bærer en gjenstand fra gruppen ----------
export const EVOS = [
  { slot: 0, name: 'Presisjon', items: ['huginmunin', 'odinsoye', 'prismeglass', 'brisingamen'], hint: 'Sniper Scope, Laser Scope, Prism Lens eller Pulse Amplifier', ap: s => { s.dmg = (s.dmg || 1) * 1.25; if (s.cnt > 1) s.cnt++; if (s.pierce != null) s.pierce = Math.max(s.pierce, 1); } },
  { slot: 1, name: 'Forsterket', items: ['sverdsvarm', 'bottled', 'atg', 'sticky', 'dagger'], hint: 'Sword Swarm, Bottled Chaos, AtG Missile, Sticky Bomb eller Ceremonial Dagger', ap: s => { s.dmg = (s.dmg || 1) * 1.35; s.cd = (s.cd || 1) * 0.85; if (s.r) s.r *= 1.25; } },
  { slot: 2, name: 'Smidig', items: ['ravnefot', 'sleipnirshov', 'feather', 'sporstovler'], hint: 'Wax Quail, Paul\'s Goat Hoof, Hopoo Feather eller Trail Boots', ap: s => { s.cd = (s.cd || 1) * 0.8; if (s.stocks) s.stocks++; if (s.dist) s.dist *= 1.2; } },
  { slot: 3, name: 'Ultimat', items: ['ragnarokhorn', 'gjallarhorn', 'tidsglass', 'transcend', 'dommedagsur'], hint: 'Genesis Loop, Queen\'s Gland, Hourglass Heart, Transcendence eller Doomsday Clock', ap: s => { s.dmg = (s.dmg || 1) * 1.4; if (s.r) s.r *= 1.25; if (s.dur) s.dur *= 1.25; if (s.cnt) s.cnt = Math.ceil(s.cnt * 1.5); if (s.hits) s.hits = Math.ceil(s.hits * 1.5); } },
];
export const evoActive = (items, ev) => ev.items.some(i => (items[i] || 0) > 0);

// bygger ferdighetslisten for en runde (valgte alternativer + evolusjoner)
export function buildSkills(hero, meta, items) {
  const pick = (meta && meta.alts && meta.alts[hero.id]) || {}, al = ALTS[hero.id] || {}, evo = [];
  const sks = hero.skills.map((b, i) => {
    let s = b;
    if ((i === 1 || i === 3) && pick[i] === 1 && al[i] && altOpen(meta, hero.id, i)) s = { ...b, ...al[i].p, n: al[i].n, d: al[i].d };
    const ev = EVOS.find(e => e.slot === i);
    if (ev && evoActive(items || {}, ev)) { s = { ...s, evo: ev.name }; ev.ap(s); evo.push(ev.name + ':' + i); }
    return s;
  });
  sks.sig = evo.join(',') + '|' + (pick[1] || 0) + (pick[3] || 0);
  return sks;
}
