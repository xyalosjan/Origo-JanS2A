// Alternative ferdigheter (sekundær og special) og evolusjoner. Alt er rene dataendringer oppå grunnferdigheten,
// så de bruker samme ferdighetstyper som simuleringen allerede kan. p = felt som overstyrer grunnferdigheten.
export const ALT_UNLOCK = { 1: { stat: 'heroRuns', n: 3, text: 'Play 3 runs with a survivor' }, 3: { stat: 'heroTp', n: 6, text: 'Complete 6 teleporters with a survivor' } };
export const altOpen = (meta, heroId, slot) => { const u = ALT_UNLOCK[slot]; return !!u && ((meta.stats && meta.stats[u.stat] && meta.stats[u.stat][heroId]) || 0) >= u.n; };

const A = (n, d, p) => ({ n, d, p });
export const ALTS = {
  commando: { 1: A('Frag Shot', 'Three quick grenade shots for 110 % damage each. Shorter range, no piercing.', { cd: 2.4, cnt: 3, gap: 0.06, dmg: 1.1, pierce: 0, size: 0.35, kb: 2 }), 3: A('Precision Barrage', 'Three heavy shots for 300 % damage each, with a long stun.', { cd: 8, cnt: 3, gap: 0.2, dmg: 3, stun: 0.8 }) },
  huntress: { 1: A('Twin Glaive', 'Faster glaive with five bounces and 320 % damage.', { cd: 3, dmg: 3.2, bounces: 5, r: 20 }), 3: A('Storm of Arrows', 'Larger, longer-lasting arrow rain: 260 % per hit for four seconds.', { cd: 12, dmg: 2.6, r: 12, dur: 4 }) },
  bandit: { 1: A('Smoking Gun', 'Quick blast: 240 % damage and a high critical chance.', { cd: 1.8, dmg: 2.4, crit: 0.5 }), 3: A('Dead Eye', 'Scorched earth: 450 % damage, but a longer cooldown.', { cd: 3.5, dmg: 4.5 }) },
  mult: { 1: A('Scrap Launcher', 'Quick scrap shots for 240 % damage, with weaker knockback.', { cd: 1.1, dmg: 2.4, kb: 3 }), 3: A('Overclock', 'Longer overcharge: 9 seconds, 35 % attack speed, and 15 armor.', { cd: 15, dur: 9, as: 0.35, speed: 0.3, armor: 15 }) },
  engi: { 1: A('Spider Mines', 'Six small mines for 220 % damage, with a smaller radius.', { cd: 1.5, stocks: 6, dmg: 2.2, r: 4, spider: true }), 3: A('Twin Turret', 'Shorter lifespan, but faster firing and a shorter cooldown.', { cd: 14, dur: 40, dmg: 0.8, rate: 9, hpMul: 3, twin: true }) },
  arti: { 1: A('Quick Nano-Bomb', 'Half the charge time and 300 % damage in a smaller radius.', { cd: 1.8, dmg: 3, r: 5, charge: 0.6, chargeMul: 2 }), 3: A('Inferno Burst', 'Wider, longer-lasting flamethrower with 1400 % damage per second.', { cd: 10, dur: 3.5, dmg: 14, r: 14, ang: 0.6 }) },
  merc: { 1: A('Cyclone', 'Larger vortex: 220 % damage and heavy knockback.', { cd: 1.4, dmg: 2.2, r: 7, kb: 8 }), 3: A('Frenzy', '14 quick slashes for 70 % damage each.', { cd: 7, dmg: 0.7, hits: 14 }) },
  rex: { 1: A('Seed Barrage', 'Faster seeds for 220 % damage, with less healing and a lower health cost.', { cd: 1.8, dmg: 2.2, r: 3, heal: 0.4, selfCost: 0.04 }), 3: A('Wide Drill', 'Wider drill: 700 % damage, width 6, and a shorter cooldown.', { cd: 6, dmg: 7, width: 6 }) },
  loader: { 1: A('Long Fist', 'Longer range (70) and a shorter cooldown, 240 % damage.', { cd: 3, dist: 70, dmg: 2.4 }), 3: A('Tremor', 'Wider shockwave: radius 18 and 1400 % damage.', { cd: 7, dmg: 14, r: 18 }) },
  acrid: { 1: A('Caustic Spit', 'Heavier spit: 320 % damage and a larger radius.', { cd: 1.8, dmg: 3.2, r: 3.5, grav: 6 }), 3: A('Plague', 'Longer-lasting, wider plague: six seconds, radius 22.', { cd: 12, dur: 6, r: 22, dmg: 0.7 }) },
  captain: { 1: A('Stun Lance', 'Stronger taser: 350 % damage and a 1,5-second stun.', { cd: 4, dmg: 3.5, r: 4, stun: 1.5 }), 3: A('Rapid Resupply', 'Supply drops arrive every 40 seconds instead of every 60.', { cd: 40 }) },
  adventurer: { 1: A('Treasure Volley', 'Three spread-out sparks for 130 % damage each.', { cd: 2.5, cnt: 3, gap: 0.08, spread: 0.12, dmg: 1.3, kb: 3 }), 3: A('Gold Rain', 'Twelve homing shots for 80 % damage.', { cd: 11, cnt: 12, dmg: 0.8 }) },
  operative: { 1: A('Double Mark', 'Two quick mark shots for 200 % damage and a high critical chance.', { cd: 2.5, cnt: 2, gap: 0.1, dmg: 2, crit: 0.5 }), 3: A('Poison Gas', 'Larger cloud: radius 12, four seconds, and 250 % damage.', { cd: 11, r: 12, dmg: 2.5, dur: 4, stun: 0.4 }) },
  chaos: { 1: A('Cluster Bomb', 'Slower rocket with a larger explosion and 300 % damage.', { cd: 2.2, dmg: 3, r: 9, spd: 30 }), 3: A('Chaos Rain', 'Larger area: radius 12 and four seconds.', { cd: 11, r: 12, dmg: 2, dur: 4 }) },
  redcoat: { 1: A('Volley', 'Ten bullets with a wider spread for 70 % damage each.', { cd: 3.5, cnt: 10, spread: 0.14, dmg: 0.7 }), 3: A('Death\'s Volley', 'Faster shots: 500 % damage and a shorter cooldown.', { cd: 4.5, dmg: 5 }) },
  corsair: { 1: A('Canister Shot', 'Eight pellets for 80 % damage each, with a wide spread.', { cd: 3.4, cnt: 8, spread: 0.22, dmg: 0.8, life: 0.4 }), 3: A('Bombardement', 'Larger, longer-lasting cannon fire: radius 11, four seconds.', { cd: 14, r: 11, dmg: 2.5, dur: 4 }) },
  nun: { 1: A('Holy Fire', 'Three quick judgments for 360 % damage, with a shorter delay.', { cd: 4.5, dmg: 3.6, r: 5, delay: 0.5, stocks: 3 }), 3: A('Wave of Judgment', 'Larger wave: radius 12, 300 % damage, and heavy knockback.', { cd: 11, dmg: 3, r: 12, kb: 12 }) },
};

// ---------- evolusjoner: aktiveres når du bærer en gjenstand fra gruppen ----------
export const EVOS = [
  { slot: 0, name: 'Precision', items: ['huginmunin', 'odinsoye', 'prismeglass', 'brisingamen'], hint: 'Sniper Scope, Laser Scope, Prism Lens or Pulse Amplifier', ap: s => { s.dmg = (s.dmg || 1) * 1.25; if (s.cnt > 1) s.cnt++; if (s.pierce != null) s.pierce = Math.max(s.pierce, 1); } },
  { slot: 1, name: 'Empowered', items: ['sverdsvarm', 'bottled', 'atg', 'sticky', 'dagger'], hint: 'Sword Swarm, Bottled Chaos, AtG Missile, Sticky Bomb or Ceremonial Dagger', ap: s => { s.dmg = (s.dmg || 1) * 1.35; s.cd = (s.cd || 1) * 0.85; if (s.r) s.r *= 1.25; } },
  { slot: 2, name: 'Agile', items: ['ravnefot', 'sleipnirshov', 'feather', 'sporstovler'], hint: 'Wax Quail, Paul\'s Goat Hoof, Hopoo Feather or Trail Boots', ap: s => { s.cd = (s.cd || 1) * 0.8; if (s.stocks) s.stocks++; if (s.dist) s.dist *= 1.2; } },
  { slot: 3, name: 'Ultimate', items: ['ragnarokhorn', 'gjallarhorn', 'tidsglass', 'transcend', 'dommedagsur'], hint: 'Genesis Loop, Queen\'s Gland, Hourglass Heart, Transcendence or Doomsday Clock', ap: s => { s.dmg = (s.dmg || 1) * 1.4; if (s.r) s.r *= 1.25; if (s.dur) s.dur *= 1.25; if (s.cnt) s.cnt = Math.ceil(s.cnt * 1.5); if (s.hits) s.hits = Math.ceil(s.hits * 1.5); } },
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
