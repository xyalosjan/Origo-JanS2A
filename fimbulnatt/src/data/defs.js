import { NEW_ITEMS } from './items2.js';
// Alle spilldata for Fimbulnatt. Norske tekster samlet her og i ui/ui.js.

// Fiender (RoR2-tall: liv og skade ved nivå 1, kostnad i direktørens poeng). model peker til GLB i assets.
// grp: typisk gruppestørrelse, minStage: tidligste bane, w: vekt, cap: maks samtidig.
export const ENEMIES = {
  beetle: { id: 'beetle', name: 'Beetle', model: 'n_beetle', tex: 1, r: 0.7, spd: 4.0, hp: 80, dmg: 20, cost: 8, grp: 3, minStage: 1, w: 10, ai: 'chase', scale: 1.05, h: 1.4, col: '#4a5a52', melee: 2.0 },
  lemurian: { id: 'lemurian', name: 'Lemurian', model: 'n_lemurian', tex: 1, r: 0.7, spd: 4.2, hp: 140, dmg: 12, cost: 10, grp: 2, minStage: 1, w: 8, ai: 'charger', scale: 1, h: 1.9, col: '#4a4f58', melee: 2.0 },
  wisp: { id: 'wisp', name: 'Lesser Wisp', model: 'n_wisp', tex: 1, r: 0.5, spd: 3.8, hp: 70, dmg: 8, cost: 9, grp: 3, minStage: 1, w: 8, ai: 'shooter', fly: true, scale: 1.35, h: 1.6, col: '#b8c8c4' },
  jellyfish: { id: 'jellyfish', name: 'Jellyfish', model: 'n_jellyfish', tex: 1, r: 0.55, spd: 3.4, hp: 85, dmg: 8, cost: 10, grp: 2, minStage: 2, w: 5, ai: 'bomber', scale: 1, h: 1.2, col: '#b5472f' },
  imp: { id: 'imp', name: 'Imp', model: 'n_imp', tex: 1, r: 0.5, spd: 4.6, hp: 110, dmg: 20, cost: 14, grp: 2, minStage: 2, w: 6, ai: 'chase', scale: 1, h: 1.8, col: '#2a2145', melee: 2.0 },
  vulture: { id: 'vulture', name: 'Alloy Vulture', model: 'n_vulture', tex: 1, r: 0.7, spd: 4.0, hp: 140, dmg: 12, cost: 22, grp: 1, minStage: 2, w: 4, ai: 'shooter', fly: true, cap: 4, scale: 1, h: 1.4, col: '#6d7a8c' },
  bison: { id: 'bison', name: 'Bighorn Bison', model: 'n_bison', tex: 1, r: 1.0, spd: 4.0, hp: 480, dmg: 20, cost: 26, grp: 1, minStage: 2, w: 4, ai: 'charger', cap: 6, scale: 1, h: 2.0, col: '#8a5a35', melee: 2.4 },
  golem: { id: 'golem', name: 'Stone Golem', model: 'n_golem', tex: 1, r: 1.2, spd: 2.8, hp: 480, dmg: 20, cost: 40, grp: 1, minStage: 3, w: 4, ai: 'thrower', cap: 5, scale: 1, h: 3.0, col: '#5b6b45', melee: 2.6 },
  // ---- nye fiender: hver har egen atferd (se updateEnemies i sim.js) ----
  hermit: { id: 'hermit', name: 'Mortar Hermit', model: 'n_hermit', tex: 1, r: 1.0, spd: 2.8, hp: 300, dmg: 12, cost: 24, grp: 1, minStage: 2, w: 5, ai: 'mortar', cap: 4, scale: 1, h: 2.2, col: '#b5693a', tip: 'Throws grenades in an arc. Watch for the circles on the ground and move.' },
  diver: { id: 'diver', name: 'Blast Wasp', model: 'n_diver', tex: 1, r: 0.5, spd: 6.2, hp: 60, dmg: 14, cost: 14, grp: 3, minStage: 2, w: 6, ai: 'diver', fly: true, scale: 1.25, h: 1.5, col: '#e08a2a', tip: 'Dives at you and explodes. Jump away when the circle appears.' },
  spitter: { id: 'spitter', name: 'Acid Spitter', model: 'n_spitter', tex: 1, r: 0.8, spd: 3.6, hp: 200, dmg: 10, cost: 22, grp: 2, minStage: 2, w: 5, ai: 'spitter', cap: 6, scale: 1, h: 1.5, col: '#6fb83a', tip: 'Spits acid in two circles at a time.' },
  templar: { id: 'templar', name: 'Clay Templar', model: 'n_templar', tex: 1, r: 1.2, spd: 3.0, hp: 650, dmg: 9, cost: 46, grp: 1, minStage: 3, w: 4, ai: 'guard', cap: 3, scale: 1, h: 3.0, col: '#a84a2a', melee: 2.6, tip: 'His shield absorbs 65 % of damage from the front. Circle around and shoot him in the back.' },
  sniper: { id: 'sniper', name: 'Stalker Mantis', model: 'n_sniper', tex: 1, r: 0.6, spd: 3.4, hp: 110, dmg: 14, cost: 30, grp: 1, minStage: 3, w: 4, ai: 'sniper', cap: 3, scale: 1, h: 2.4, col: '#2a3a4a', tip: 'The laser line shows where it will shoot. Get out of the line before it fires.' },
  // Nattsvermen: kommer bare som en jevn strøm etter teleporterbossen (stream: true holder dem utenfor vanlig spawning)
  natthauk: { id: 'natthauk', name: 'Nightwing', model: 'n_diver', tex: 1, r: 0.55, spd: 7.2, hp: 52, dmg: 9, cost: 6, grp: 4, minStage: 1, w: 0, stream: true, ai: 'swoop', fly: true, scale: 1.5, h: 1.5, col: '#7a2bd0', tint: [0.55, 0.25, 1.5], melee: 2.0, tip: 'Arrives in a steady stream after the boss. Swerves from side to side and bites. Best hit with shots that spread' },
  skyggeulv: { id: 'skyggeulv', name: 'Shadow Wolf', model: 'n_fenrir', tex: 1, r: 0.8, spd: 9.5, hp: 130, dmg: 14, cost: 12, grp: 2, minStage: 1, w: 0, stream: true, ai: 'swoop', fly: true, scale: 0.55, h: 1.5, col: '#1a1030', tint: [0.22, 0.14, 0.5], melee: 2.4, tip: 'A ghostly wolf of shadow. Hovers low, runs faster than you, and bites. No shots, just teeth' },
  hvisker: { id: 'hvisker', name: 'Whisperer', model: 'n_hel', tex: 1, r: 0.7, spd: 8.2, hp: 190, dmg: 16, cost: 18, grp: 1, minStage: 1, w: 0, stream: true, cap: 24, ai: 'swoop', fly: true, scale: 0.5, h: 1.8, col: '#3a0a18', tint: [1.9, 0.12, 0.2], melee: 2.4, tip: 'A white-red soul that glides through the air and claws. It gets faster the longer it goes' },
  healer: { id: 'healer', name: 'Spore Mender', model: 'n_healer', tex: 1, r: 0.6, spd: 3.6, hp: 140, dmg: 0, cost: 24, grp: 1, minStage: 3, w: 4, ai: 'healer', fly: true, cap: 3, scale: 1, h: 1.6, col: '#8fe08a', tip: 'Heals nearby enemies. Kill it first.' },
  burrower: { id: 'burrower', name: 'Dune Burrower', model: 'n_burrower', tex: 1, r: 1.0, spd: 4.4, hp: 280, dmg: 16, cost: 30, grp: 1, minStage: 3, w: 4, ai: 'burrow', cap: 3, scale: 1, h: 2.2, col: '#b89a6a', tip: 'Burrows underground and emerges beneath you. It is vulnerable right after the attack.' },
  summoner: { id: 'summoner', name: 'Hive Mother', model: 'n_summoner', tex: 1, r: 1.3, spd: 2.4, hp: 720, dmg: 12, cost: 56, grp: 1, minStage: 4, w: 3, ai: 'summoner', cap: 2, scale: 1, h: 2.8, col: '#c9b25a', tip: 'Summons beetles every nine seconds.' },
  draugr: { id: 'draugr', name: 'Draugr Raider', model: 'n_draugr', r: 0.6, spd: 3.9, hp: 170, dmg: 20, cost: 12, grp: 3, minStage: 2, w: 7, ai: 'chase', scale: 1, h: 2.0, col: '#6a7a6a', melee: 2.2, tip: 'Dead Vikings that come in a pack. They\'re tough, but slow to turn.' },
  troll: { id: 'troll', name: 'Frost Troll', model: 'n_troll', r: 1.1, spd: 2.8, hp: 560, dmg: 22, cost: 42, grp: 1, minStage: 3, w: 4, ai: 'thrower', cap: 4, scale: 1, h: 3.4, col: '#8a9aa6', melee: 2.6, tip: 'Throws stones in an arc. Move sideways, and get within striking distance only when it charges.' },
};
// teleporter-bosser og sluttbosser
export const BOSSES = {
  queen: { id: 'queen', name: 'Beetle Queen', model: 'n_queen', tex: 1, ai: 'queen', r: 1.6, spd: 3.4, hp: 2200, dmg: 20, cost: 300, scale: 1, h: 4, minStage: 1, col: '#6a7a40', melee: 3.5 },
  titan: { id: 'titan', name: 'Stone Titan', model: 'n_titan', tex: 1, ai: 'boss', r: 1.9, spd: 2.6, hp: 2100, dmg: 40, cost: 300, scale: 1, h: 6, minStage: 2, col: '#6a6e78', melee: 4 },
  vagrant: { id: 'vagrant', name: 'Storm Vagrant', model: 'n_vagrant', tex: 1, ai: 'boss', pats: ['orbs', 'nova', 'bolts', 'blink', 'bolts', 'nova'], fly: true, r: 1.8, spd: 3.0, hp: 2400, dmg: 20, cost: 300, scale: 1, h: 5, minStage: 2, col: '#9ad0ff', melee: 4 },
  grove: { id: 'grove', name: 'Grovetender', model: 'n_grove', tex: 1, ai: 'boss', pats: ['roots', 'hook', 'slam', 'summon', 'roots', 'ring'], r: 2.0, spd: 2.4, hp: 2800, dmg: 22, cost: 300, scale: 1, h: 6.5, minStage: 3, col: '#6a8a3a', melee: 4 },
  scav: { id: 'scav', name: 'Scrap Scavenger', model: 'n_scav', tex: 1, ai: 'boss', pats: ['stream', 'bombs', 'charge', 'bombs', 'ring', 'stream'], r: 1.9, spd: 3.2, hp: 3000, dmg: 18, cost: 300, scale: 1, h: 5.5, minStage: 3, col: '#a0803a', melee: 4, loot: 1 },
  wyrm: { id: 'wyrm', name: 'Magma Wyrm', model: 'n_wyrm', tex: 1, ai: 'boss', pats: ['lava', 'bombs', 'slam', 'charge', 'lava', 'ring'], r: 2.0, spd: 3.0, hp: 3200, dmg: 24, cost: 300, scale: 1, h: 6, minStage: 4, col: '#e0602a', melee: 4 },
  fenrir: { id: 'fenrir', name: 'Fenrir', model: 'n_fenrir', tex: 1, ai: 'boss', pats: ['charge', 'slam', 'ring', 'charge', 'hook', 'slam'], r: 1.7, spd: 4.2, hp: 3000, dmg: 26, cost: 300, scale: 1, h: 3.6, minStage: 3, col: '#6a7488', melee: 4 },
  surtr: { id: 'surtr', name: 'Surtr', model: 'n_surtr', tex: 1, ai: 'boss', pats: ['lava', 'bombs', 'slam', 'ring', 'lava', 'charge'], r: 2.4, spd: 2.8, hp: 3600, dmg: 26, cost: 300, scale: 1, h: 6.5, minStage: 4, col: '#ff7a2a', melee: 4.5 },
  nidhogg: { id: 'nidhogg', name: 'Nidhogg', model: 'n_nidhogg', tex: 1, ai: 'boss', pats: ['bolts', 'nova', 'orbs', 'blink', 'bolts', 'nova'], fly: true, r: 1.9, spd: 3.4, hp: 3000, dmg: 20, cost: 300, scale: 1, h: 3.4, minStage: 4, col: '#7ae08a', melee: 4 },
  hel: { id: 'hel', name: 'Hel', model: 'n_hel', tex: 1, ai: 'boss', pats: ['summon', 'orbs', 'roots', 'ring', 'summon', 'nova'], r: 1.5, spd: 3.0, hp: 2800, dmg: 22, cost: 300, scale: 1, h: 4.6, minStage: 3, col: '#5ac8c0', melee: 4 },
  mithrix: { id: 'mithrix', name: 'Mithrix', model: 'n_mithrix', tex: 1, ai: 'boss', r: 1.5, spd: 3.6, hp: 1000, dmg: 16, cost: 600, scale: 1, h: 4, minStage: 6, col: '#aab4d8', final: true, melee: 3.5 },
};

// Laboratoriet: dyre, mange nivåer. Prisen vokser jevnt (r = vekstfaktor), slik at full utbygging tar mange runder.
const gc = (base, r) => l => Math.round(base * Math.pow(r, l) / 5) * 5;
// Gjenfødsel (prestisje): når alle laboratorieoppgraderinger er på maks kan du nullstille laboratoriet og datakjernene mot en varig rang.
// Hver rang gir faste bonuser og mer datakjerner, men gjør også fiendene tøffere i alle runder. Daglig utfordring (rettferdig modus) berøres ikke.
export const PRESTIGE = { max: 10, dmg: 0.1, hp: 0.1, xp: 0.08, speed: 0.02, crit: 0.02, silver: 0.06, dust: 0.5, hard: 0.05, revive: [4, 8], bonus: 50000 };
export const SMIA = {
  hp: { name: 'Tempered Steel', desc: '+6 % max health per level', max: 8, cost: gc(60, 1.5), mod: (l, m) => { m.hp += 0.06 * l; } },
  dmg: { name: 'Sharp Edge', desc: '+4 % damage per level', max: 8, cost: gc(80, 1.5), mod: (l, m) => { m.dmg += 0.04 * l; } },
  speed: { name: 'Light Boots', desc: '+2 % speed per level', max: 6, cost: gc(70, 1.55), mod: (l, m) => { m.speed += 0.02 * l; } },
  xp: { name: 'Data Cache', desc: '+6 % experience per level', max: 8, cost: gc(75, 1.5), mod: (l, m) => { m.xp += 0.06 * l; } },
  magnet: { name: 'Magnet Coil', desc: '+12 % pickup radius per level', max: 4, cost: gc(60, 1.6), mod: (l, m) => { m.magnet += 0.12 * l; } },
  armor: { name: 'Armor Plates', desc: '+2 armor per level', max: 5, cost: gc(120, 1.6), mod: (l, m) => { m.armor += 2 * l; } },
  regen: { name: 'Nano-Repair', desc: '+0,3 health per second per level', max: 5, cost: gc(130, 1.6), mod: (l, m) => { m.regen += 0.3 * l; } },
  crit: { name: 'Precision Optics', desc: '+2 % critical chance per level', max: 5, cost: gc(150, 1.65), mod: (l, m) => { m.crit += 0.02 * l; } },
  silver: { name: 'Trading License', desc: '+5 % gold per level', max: 5, cost: gc(110, 1.6), mod: (l, m) => { m.silver += 0.05 * l; } },
  chest: { name: 'Purchase Agreement', desc: '-3 % chest price per level', max: 4, cost: gc(200, 1.7), mod: (l, m) => { m.chestDisc += 0.03 * l; } },
  cd: { name: 'Cooling System', desc: '-2 % skill cooldown per level', max: 5, cost: gc(180, 1.7), mod: (l, m) => { m.skillCd += 0.02 * l; } },
  // Avanserte oppgraderinger: minst 10 000 datakjerner per nivå
  psize: { adv: 1, name: 'Oversized Ammo', desc: '+15 % projectile size per level (larger hit area)', max: 3, cost: gc(10000, 1.5), mod: (l, m) => { m.psize += 0.15 * l; } },
  pspd: { adv: 1, name: 'Reinforced Propellant', desc: '+15 % projectile speed per level', max: 3, cost: gc(10000, 1.5), mod: (l, m) => { m.pspd += 0.15 * l; } },
  pierce: { adv: 1, name: 'Piercing Tip', desc: 'Projectiles pass through +1 enemy per level', max: 2, cost: gc(12000, 1.7), mod: (l, m) => { m.pierce += l; } },
  as: { adv: 1, name: 'Overclocked Mechanics', desc: '+5 % attack speed per level', max: 4, cost: gc(10000, 1.5), mod: (l, m) => { m.as += 0.05 * l; } },
  area: { adv: 1, name: 'Wider Blast', desc: '+8 % area size per level', max: 3, cost: gc(10000, 1.5), mod: (l, m) => { m.area += 0.08 * l; } },
  critMul: { adv: 1, name: 'Deadly Precision', desc: '+15 % critical damage per level', max: 3, cost: gc(11000, 1.5), mod: (l, m) => { m.critMul += 0.15 * l; } },
  dur: { adv: 1, name: 'Extended Effect', desc: '+10 % duration of zones and domes per level', max: 3, cost: gc(10000, 1.5), mod: (l, m) => { m.dur += 0.1 * l; } },
  proj: { adv: 1, name: 'Extra Barrel', desc: '+1 projectile on single-shot attacks', max: 1, cost: () => 30000, mod: (l, m) => { m.proj += l; } },
  tp: { name: 'Fast Charge', desc: 'The teleporter charges faster: 90 s, 70 s, 52 s, 36 s, 22 s, and instantly at level 6. The enemies that would have arrived while it was charging arrive all at once (the boss fight must still be won).', max: 6, cost: gc(500, 1.75), mod: (l, m) => { m.tpT += l; } },
  rr: { name: 'Literate', desc: '+1 reroll, +1 ban, and +1 skip per level on roll choices (3 of each initially)', max: 5, cost: gc(300, 1.7), mod: (l, m) => { m.rr += l; } },
  revive: { name: 'Emergency Reactor', desc: 'Revive once per round', max: 1, cost: () => 1500, mod: (l, m) => { m.revive += l; } },
};

// Oppdrag: gir datakjerner første gang de fullføres (utbetales ved slutten av neste runde)
export const SAGAS = [
  { id: 'first', name: 'First Blood', desc: 'Kill 100 enemies in total.', reward: 30, test: s => (s.kills || 0) >= 100 },
  { id: 'runs10', name: 'Frequent Visitor', desc: 'Play 10 rounds.', reward: 50, test: s => (s.runs || 0) >= 10 },
  { id: 'ten', name: 'Five Minutes', desc: 'Survive for 5 minutes.', reward: 40, test: s => (s.bestTime || 0) >= 300 },
  { id: 'tp10', name: 'Teleporter Operator', desc: 'Complete 10 teleporter events.', reward: 80, test: s => (s.tpDone || 0) >= 10 },
  { id: 'k1000', name: 'Butcher', desc: 'Kill 1 000 enemies in total.', reward: 100, test: s => (s.kills || 0) >= 1000 },
  { id: 't15', name: 'Quarter Hour', desc: 'Survive for 15 minutes.', reward: 120, test: s => (s.bestTime || 0) >= 900 },
  { id: 'st25', name: 'Globetrotter', desc: 'Complete 25 stages in total.', reward: 150, test: s => (s.stages || 0) >= 25 },
  { id: 'win', name: 'Fall of the Titan', desc: 'Win a run.', reward: 200, test: s => (s.wins || 0) >= 1 },
  { id: 'sky', name: 'Above the Clouds', desc: 'Reach the sky stage.', reward: 150, test: s => !!s.reachedSky },
  { id: 'cl8', name: 'Cartographer', desc: 'Complete 8 different stages.', reward: 250, test: s => Object.keys(s.cleared || {}).length >= 8 },
  { id: 't30', name: 'Endurance', desc: 'Survive for 30 minutes.', reward: 300, test: s => (s.bestTime || 0) >= 1800 },
  { id: 'wins5', name: 'Veteran', desc: 'Win five runs.', reward: 400, test: s => (s.wins || 0) >= 5 },
  { id: 'k10000', name: 'Exterminator', desc: 'Kill 10 000 enemies in total.', reward: 500, test: s => (s.kills || 0) >= 10000 },
  { id: 'st100', name: 'World Traveler', desc: 'Complete 100 stages in total.', reward: 600, test: s => (s.stages || 0) >= 100 },
  { id: 'sec5', name: 'Treasure Hunter', desc: 'Find 5 hidden treasures.', reward: 120, test: s => (s.secrets || 0) >= 5 },
  { id: 'sec30', name: 'Friend of the Barrow', desc: 'Find 30 hidden treasures.', reward: 500, test: s => (s.secrets || 0) >= 30 },
  { id: 'lunar', name: 'Child of the Moon', desc: 'Collect 5 lunar items.', reward: 150, test: s => (s.lunars || 0) >= 5 },
  { id: 'wins15', name: 'Legend', desc: 'Win fifteen runs.', reward: 1200, test: s => (s.wins || 0) >= 15 },
];
export function claimSagas(meta) {
  meta.sagas = meta.sagas || {}; const got = []; let dust = 0;
  for (const s of SAGAS) if (!meta.sagas[s.id] && s.test(meta.stats || {}, meta)) { meta.sagas[s.id] = 1; got.push(s.name); dust += s.reward; }
  return { got, dust };
}

export const xpToNext = n => Math.round(20 * Math.pow(n, 1.55));
export const armorRed = r => r >= 0 ? r / (r + 100) : 1 - 100 / (100 - r);

// ---------- gjenstander (gaver fra kister, altere og elitefiender) ----------
// rar: 0 vanlig (hvit), 1 uvanlig (grønn), 2 legendarisk (rød), 3 boss (gul). Stables uten grense (unntatt legendariske: unike).
export const RARITY = [
  { name: 'Common', col: '#e6e9ee' }, { name: 'Uncommon', col: '#7bd96a' }, { name: 'Legendary', col: '#e5483d' }, { name: 'Boss', col: '#f4d442' }, { name: 'Lunar', col: '#6fd2ff' },
];
export const ITEMS = {
  ulvetann: { name: 'Lens-Maker\'s Glasses', rar: 0, desc: '+4 % critical chance', mod: (n, m) => { m.crit += 0.04 * n; } },
  jernring: { name: 'Repulsion Armor Plate', rar: 0, desc: '+2 armor', mod: (n, m) => { m.armor += 2 * n; } },
  mjodhorn: { name: 'Cautious Slug', rar: 0, desc: '+0.4 health per second', mod: (n, m) => { m.regen += 0.4 * n; } },
  ornefjaer: { name: 'Energy Drink', rar: 0, desc: '+5 % speed', mod: (n, m) => { m.speed += 0.05 * n; } },
  bjornepels: { name: 'Bison Steak', rar: 0, desc: '+10 % max health', mod: (n, m) => { m.hp += 0.10 * n; } },
  flintestein: { name: 'Hardened Rounds', rar: 0, desc: '+8 % damage', mod: (n, m) => { m.dmg += 0.08 * n; } },
  draupnir: { name: 'Ghor\'s Tome', rar: 0, desc: '+30 % gold from killed enemies', mod: (n, m) => { m.silver += 0.30 * n; } },
  skaldeskrift: { name: 'Logbook Page', rar: 0, desc: '+8 % experience', mod: (n, m) => { m.xp += 0.08 * n; } },
  blodhorn: { name: 'Monster Tooth', rar: 1, desc: 'Kills have a 6 % chance to restore 4 % health' },
  torsgnist: { name: 'Charged Perforator', rar: 1, desc: 'Critical hits send lightning to 2 nearby enemies (40 % damage)' },
  frostrune: { name: 'Runald\'s Band', rar: 1, desc: 'Hits have a 10 % chance to freeze the enemy' },
  brannmerke: { name: 'Kjaro Band', rar: 1, desc: 'Critical hits set the enemy on fire' },
  ravnefot: { name: 'Wax Quail', rar: 1, desc: 'Jumping while sprinting gives you a powerful forward burst (+10 m/s per item)', mod: (n, m) => { m.quail += n; } },
  feather: { name: 'Hopoo Feather', rar: 1, desc: '+1 extra midair jump', mod: (n, m) => { m.jumps += n; } },
  skjoldbrudd: { name: 'Unstable Tesla Coil', rar: 1, desc: 'When you are hit, enemies are knocked back and take damage (max once every 2 sec)' },
  idunseple: { name: 'Fresh Meat', rar: 1, desc: 'Heals 15 % health at each level' },
  fenrisband: { name: 'Armor-Piercing Rounds', rar: 1, desc: '+25 % damage against elites and bosses', mod: (n, m) => { m.bossDmg += 0.25 * n; } },
  mjolnirskar: { name: 'Royal Capacitor', rar: 2, desc: 'Every 8 seconds, lightning strikes 3 enemies (heavy damage)' },
  helskyss: { name: 'Old Guillotine', rar: 2, desc: 'Common enemies below 10 % health die instantly' },
  gungnir: { name: 'Hyper-Threader', rar: 2, desc: '+1 projectile on projectile-based skills', mod: (n, m) => { m.proj += n; } },
  midgardskjell: { name: 'Titanic Knurl', rar: 2, desc: '+6 armor and +10 % max health', mod: (n, m) => { m.armor += 6 * n; m.hp += 0.10 * n; } },
  brisingamen: { name: 'Pulse Amplifier', rar: 2, desc: '+20 % skill area', mod: (n, m) => { m.area += 0.20 * n; } },
  valkyrjevinger: { name: 'H3AD-5T v2', rar: 2, desc: 'The Utility skill recharges 35 % faster and emits lightning flashes', mod: (n, m) => { m.dashCd += 0.35 * n; } },
  odinsoye: { name: 'Laser Scope', rar: 3, desc: '+15 % critical chance. Critical hits deal 3x damage instead of 2x', uniq: true, mod: (n, m) => { m.crit += 0.15; m.critMul += 1; } },
  yggdrasilsfro: { name: 'Dio\'s Best Friend', rar: 3, desc: '+25 % max health, +1 health per second, and revive once', uniq: true, mod: (n, m) => { m.hp += 0.25; m.regen += 1; m.revive += 1; } },
  ragnarokhorn: { name: 'Genesis Loop', rar: 3, desc: 'Every 25 kills creates an explosion around you that burns enemies', uniq: true },
  // ---- vanlige: statiske tillegg (inspirert av Brotato, Vampire Survivors og Megabonk) ----
  slipestein: { name: 'Soldier\'s Syringe', rar: 0, desc: '+10 % attack speed', mod: (n, m) => { m.as += 0.10 * n; } },
  jotunblod: { name: 'Oddly-shaped Opal', rar: 0, desc: '+12 % skill size', mod: (n, m) => { m.area += 0.12 * n; } },
  nornetrad: { name: 'Ignition Tank', rar: 0, desc: '+15 % duration of fire, bleed, freeze, and buffs', mod: (n, m) => { m.dur += 0.15 * n; } },
  skuddrune: { name: 'Velocity Rounds', rar: 0, desc: '+15 % projectile speed', mod: (n, m) => { m.pspd += 0.15 * n; } },
  kunnskapstavle: { name: 'Alien Head', rar: 0, desc: '-10 % skill cooldown', mod: (n, m) => { m.skillCd += 0.10 * n; } },
  kloversten: { name: '57 Leaf Clover', rar: 0, desc: '+10 % luck (better chest rewards, more drops)', mod: (n, m) => { m.luck += 0.10 * n; } },
  trollneve: { name: 'Brass Knuckles', rar: 0, desc: '+30 % knockback', mod: (n, m) => { m.kb += 0.30 * n; } },
  reinskinn: { name: 'Tougher Times', rar: 0, desc: '-6 % damage taken', mod: (n, m) => { m.dr += 0.06 * n; } },
  jaktkrok: { name: 'Crowbar', rar: 0, desc: '+20 % damage against enemies with over 90 % health', mod: (n, m) => { m.hiHp += 0.20 * n; } },
  bjorneklo: { name: 'Focus Crystal', rar: 0, desc: '+15 % damage against enemies within 5 meters', mod: (n, m) => { m.close += 0.15 * n; } },
  rustetnokkel: { name: 'Rusted Key', rar: 0, desc: '-12 % price of chests and caches', mod: (n, m) => { m.chestDisc += 0.12 * n; } },
  torneskjold: { name: 'Razorwire', rar: 0, desc: 'When you are hit, nearby enemies take damage', mod: (n, m) => { m.thorns += n; } },
  // ---- sjeldne ----
  blodsug: { name: 'Leeching Seed', rar: 1, desc: 'You heal 3 % of the damage you deal (max 6 % of your health per second)', mod: (n, m) => { m.ls += 0.03 * n; } },
  surtsflaske: { name: 'Gasoline', rar: 1, desc: '30 % chance for killed enemies to spread fire to nearby enemies' },
  flakniv: { name: 'Tri-Tip Dagger', rar: 1, desc: 'Hits have a 12 % chance to cause bleeding' },
  lynskaft: { name: 'Ukulele', rar: 1, desc: 'Hits have a 12 % chance to zap 3 nearby enemies with lightning' },
  valhallkalk: { name: 'Infusion', rar: 1, desc: '+1 max health for every 4 kills (up to +100)' },
  soppring: { name: 'Bustling Fungus', rar: 1, desc: 'Heals 2 % of your health per second while standing still' },
  ulveinstinkt: { name: 'Predatory Instincts', rar: 1, desc: 'Critical hits grant +7 % attack speed for 3 seconds (up to 5 stacks)' },
  berserkerpels: { name: 'Berzerker\'s Pauldron', rar: 1, desc: '+30 % damage when you are below half health', mod: (n, m) => { m.low += 0.30 * n; } },
  kroneblad: { name: 'Rose Buckler', rar: 0, desc: '+8 armor', mod: (n, m) => { m.armor += 8 * n; } },
  skarpspiss: { name: 'Shuriken', rar: 1, desc: 'Projectiles pierce +1 enemy and travel 10 % faster', mod: (n, m) => { m.pierce += n; m.pspd += 0.10 * n; } },
  // ---- episke ----
  megingjord: { name: 'Brilliant Behemoth', rar: 2, desc: 'Explosive hits: +30 % damage and +15 % size', mod: (n, m) => { m.dmg += 0.30 * n; m.area += 0.15 * n; } },
  huginmunin: { name: 'Sniper Scope', rar: 2, desc: 'Careful aim: projectiles pierce +2 enemies and travel 25 % faster', mod: (n, m) => { m.pierce += 2 * n; m.pspd += 0.25 * n; } },
  sleipnirshov: { name: 'Paul\'s Goat Hoof', rar: 2, desc: '+25 % speed and Utility recharges 30 % faster', mod: (n, m) => { m.speed += 0.25 * n; m.dashCd += 0.30 * n; } },
  bragisharpe: { name: 'Fuel Cell', rar: 2, desc: '+50 % skill damage and -20 % cooldown', mod: (n, m) => { m.skillDmg += 0.50 * n; m.skillCd += 0.20 * n; } },
  spinnerokk: { name: 'Benthic Bloom', rar: 2, desc: '+25 % luck', mod: (n, m) => { m.luck += 0.25 * n; } },
  helskalle: { name: 'Shaped Glass', rar: 2, desc: 'Cursed: enemies have +20 % health, +12 % speed, and spawn 20 % more often, but give +20 % gold and +16 % experience', mod: (n, m) => { m.curse += 0.20 * n; } },
  // ---- legendariske ----
  mimirsbronn: { name: 'Halcyon Seed', rar: 3, desc: 'Seed from the past: +30 % experience, +20 % luck, and an immediate level', uniq: true, mod: (n, m) => { m.xp += 0.30; m.luck += 0.20; }, on: G => { G.pendingLevels++; } },
  gjallarhorn: { name: 'Queen\'s Gland', rar: 3, desc: 'Queen: +35 % attack speed and +35 % size', uniq: true, mod: (n, m) => { m.as += 0.35; m.area += 0.35; } },
  // RoR2-inspirerte gjenstander med egne mekanikker
  medkit: { name: 'Medkit', rar: 0, desc: 'Heals 12 health + 2 % max health 1,5 sec after you are hit' },
  skjoldgen: { name: 'Personal Shield Generator', rar: 0, desc: 'Shield equal to 8 % of max health. Recharges 5 sec after the last hit' },
  willowisp: { name: "Will-o'-the-wisp", rar: 1, desc: 'Kills have a 33 % chance to trigger a fireball explosion (200 % damage, 5 m)' },
  scythe: { name: "Harvester's Scythe", rar: 1, desc: '+5 % critical chance. Critical hits heal 4 health' },
  // ---- nye gjenstander: på-treff, på-drap, utstyrssynergier og månegjenstander ----
  fireworks: { name: 'Bundle of Fireworks', rar: 0, desc: 'Opening a chest or container fires 4 missiles at enemies (300 % damage, +2 per extra stack)' },
  stungren: { name: 'Stun Grenade', rar: 0, desc: '5 % chance to stun the enemy for 2 seconds on hit' },
  elixir: { name: 'Power Elixir', rar: 0, desc: 'If you fall below 25 % health, you drink an elixir that heals 75 % (once per stage per stack)' },
  bandolier: { name: 'Bandolier', rar: 1, desc: 'Kills have a 14 % chance to reduce all cooldowns by 1,5 seconds' },
  sticky: { name: 'Sticky Bomb', rar: 1, desc: '5 % chance on hit to attach a sticky bomb that explodes after 1 second (180 % damage, 5 m)' },
  atg: { name: 'AtG Missile Mk. 1', rar: 1, desc: '10 % chance on hit to fire a missile (300 % damage)' },
  lepton: { name: 'Lepton Daisy', rar: 1, desc: 'Every 8 seconds, emits a healing pulse that restores 12 % of max health' },
  delicate: { name: 'Delicate Watch', rar: 1, desc: '+20 % damage. The watch breaks the first time you are hit and is repaired on the next stage', mod: (n, m) => { } },
  topaz: { name: 'Topaz Brooch', rar: 1, desc: 'Shield capacity +8 % of max health. Kills grant a shield equal to 3 % of your health' },
  shatter: { name: 'Shattering Justice', rar: 1, desc: 'The fifth hit on the same enemy marks it: +25 % damage for 8 seconds' },
  microbots: { name: 'Defensive Microbots', rar: 1, desc: 'Shoots down enemy projectiles near you (one every 0,9 seconds)' },
  deskplant: { name: 'Interstellar Desk Plant', rar: 1, desc: 'Kills have a 6 % chance to plant a healing flower (8 % health)' },
  mocha: { name: 'Mocha', rar: 1, desc: '+6 % attack speed and +6 % speed', mod: (n, m) => { m.as += 0.06 * n; m.speed += 0.06 * n; } },
  dagger: { name: 'Ceremonial Dagger', rar: 2, desc: 'Kills send 3 seeking daggers toward nearby enemies (150 % damage each)' },
  brainstalks: { name: 'Brainstalks', rar: 2, desc: 'Killing elites and bosses grants 4 seconds of double attack speed and extremely fast cooldowns' },
  bottled: { name: 'Bottled Chaos', rar: 2, desc: 'Your equipment also triggers another random piece of equipment' },
  meathook: { name: 'Sentient Meat Hook', rar: 2, desc: '20 % chance on hit to launch hooks at up to 3 enemies (100 % damage)' },
  pearl: { name: 'Pearl', rar: 3, desc: '+10 % max health', mod: (n, m) => { m.hp += 0.10 * n; } },
  irperle: { name: 'Irradiant Pearl', rar: 3, desc: '+10 % damage, attack speed, speed, and health', mod: (n, m) => { m.dmg += 0.10 * n; m.as += 0.10 * n; m.speed += 0.10 * n; m.hp += 0.10 * n; } },
  urn: { name: 'Mired Urn', rar: 3, desc: 'Enemies within 12 meters leech health to you (2 health per second per stack)' },
  transcend: { name: 'Transcendence', rar: 4, desc: 'Halves max health, but grants a shield larger than the amount lost' },
  brittle: { name: 'Brittle Crown', rar: 4, desc: 'Each hit grants gold, but you lose 10 % of your gold when hit', mod: (n, m) => { } },
  stoneflux: { name: 'Stone Flux Pauldron', rar: 4, desc: '+100 % max health, but -50 % speed', mod: (n, m) => { m.hp += 1.0 * n; m.speed -= 0.5 * n; } },
  lightflux: { name: 'Light Flux Pauldron', rar: 4, desc: '+35 % attack speed and -40 % cooldown, but you take 30 % more damage', mod: (n, m) => { m.as += 0.35 * n; m.skillCd += 0.40 * n; m.dr -= 0.30 * n; } },
  gesture: { name: 'Gesture of the Drowned', rar: 4, desc: 'Your equipment recharges 50 % faster and activates automatically when enemies are nearby' },
};
Object.assign(ITEMS, NEW_ITEMS);
// ---------- utstyr (aktiv gjenstand, tast Q) ----------
export const EQUIP = {
  blast: { name: 'Blast Shower', cd: 20, col: '#7fd8ff', desc: 'Removes all enemy projectiles and hazards around you and clears slows' },
  jade: { name: 'Jade Elephant', cd: 45, col: '#6fe0a0', desc: '+300 armor for 5 seconds' },
  preon: { name: 'Preon Accumulator', cd: 140, col: '#c58bff', desc: 'Charges a massive explosion in front of you (3000 % damage, 12 m)' },
  sprite: { name: 'Gnarled Woodsprite', cd: 15, col: '#b8ff7a', desc: 'A spirit heals you for 5 % of max health per second for 6 seconds' },
  backup: { name: 'The Back-up', cd: 100, col: '#ffd24a', desc: 'Summons four gunner drones to help you for 25 seconds' },
  molotov: { name: 'Molotov (6-Pack)', cd: 45, col: '#ff7a3a', desc: 'Throws six firebombs around your reticle' },
  leech: { name: 'Super Massive Leech', cd: 60, col: '#e0507a', desc: 'Drains health from nearby enemies and heals you for 25 %' },
  missiles: { name: 'Disposable Missile Launcher', cd: 45, col: '#ff9a5a', desc: 'Fires 12 missiles at the nearest enemies (300 % damage each)' },
  vase: { name: 'Eccentric Vase', cd: 30, col: '#d9a8ff', desc: 'Teleports you up to 28 meters forward' },
  ocular: { name: 'Ocular HUD', cd: 60, col: '#ffe86a', desc: '+100 % critical chance for 8 seconds' },
  meteorite: { name: 'Glowing Meteorite', cd: 140, col: '#ff6a3a', desc: 'A meteor shower rains down on enemies for 20 seconds' },
  opus: { name: 'Gorag\'s Opus', cd: 90, col: '#ff5a5a', desc: '+60 % attack speed and +25 % speed for 12 seconds' },
};
// kistetyper: sannsynlighet for [vanlig, sjelden, episk, legendarisk]
export const CHEST_TIERS = [
  { id: 'tre', name: 'Chest', cost: 25, w: [0.80, 0.19, 0.01, 0], pick: 1 },
  { id: 'jern', name: 'Large Chest', cost: 50, w: [0, 0.80, 0.20, 0], pick: 1 },
  { id: 'gull', name: 'Legendary Chest', cost: 400, w: [0, 0, 1, 0], pick: 1 },
];

// ---------- altere ----------
export const SHRINES = {
  blod: { name: 'Shrine of Blood', col: '#d8433c', desc: 'Sacrifice 30 % of your health for gold. Requires over 50 % health.' },
  lykke: { name: 'Shrine of Chance', col: '#ffd86a', desc: 'Pay gold and try your luck: 45 % chance for an item. Three attempts.' },
  kamp: { name: 'Shrine of Combat', col: '#ff8a3c', desc: 'Summon four elite enemies. Defeat them to get a large chest.' },
  berg: { name: 'Shrine of the Mountain', col: '#9ad0ff', pct: 10, mount: 1, desc: 'Free. +10 % difficulty for the rest of the run. The teleporter boss grows stronger and drops an extra item.' },
  storm: { name: 'Shrine of the Storm', col: '#5aa0ff', pct: 20, cases: 1, desc: 'Free. +20 % difficulty for the rest of the run. You immediately get a chest with an item.' },
  dyp: { name: 'Shrine of the Deep', col: '#4a6cff', pct: 30, cases: 2, desc: 'Free. +30 % difficulty for the rest of the run. You immediately get two chests with items.' },
  dgun: { name: 'Gunner Drone', col: '#ffd24a', drone: 'gun', cost: 40, desc: 'Repair a drone that shoots the nearest enemy. Max 6 drones.' },
  dheal: { name: 'Healing Drone', col: '#46e07a', drone: 'heal', cost: 40, desc: 'Repair a drone that heals you periodically. Max 6 drones.' },
  dmis: { name: 'Missile Drone', col: '#ff7a5a', drone: 'mis', cost: 60, desc: 'Repair a drone that fires missiles. Max 6 drones.' },
  utstyr: { name: 'Equipment Barrel', col: '#ff9a3c', cost: 18, scale: true, shape: 'cube', desc: 'Gives random equipment. Use it with Q.' },
  maane: { name: 'Lunar Pod', col: '#6fd2ff', cost: 40, scale: true, shape: 'orb', desc: 'Gives a lunar item: powerful, but with a price.' },
  skriver1: { name: '3D Printer (Common)', col: '#e6e9ee', tier: 0, shape: 'printer', desc: 'Exchanges a random common item you own for another common item.' },
  skriver2: { name: '3D Printer (Uncommon)', col: '#7bd96a', tier: 1, shape: 'printer', desc: 'Exchanges a random uncommon item you own for another uncommon item.' },
  kjel1: { name: 'Cauldron (Common)', col: '#b8e8a8', tier: 0, shape: 'cauldron', desc: 'Three common items become one uncommon item.' },
  kjel2: { name: 'Cauldron (Uncommon)', col: '#ff8a7a', tier: 1, shape: 'cauldron', desc: 'Three uncommon items become one legendary item.' },
  dinc: { name: 'Incinerator Drone', col: '#ffb040', drone: 'inc', cost: 100, desc: 'Repair a drone that burns everything nearby. Max 6 drones.' },
};

// ---------- eliteegenskaper ----------
export const AFFIXES = {
  brann: { name: 'Burning', col: '#ff6a2a', hp: 1.0, desc: 'Sets the ground on fire' },
  is: { name: 'Frozen', col: '#7fd8ff', hp: 1.2, desc: 'Slows you when nearby' },
  lyn: { name: 'Lightning-charged', col: '#f2e65a', hp: 0.9, desc: 'Calls lightning down on you' },
  jern: { name: 'Hardened', col: '#b8bcc8', hp: 1.6, desc: 'Takes much more damage, moves slower' },
  rask: { name: 'Swift', col: '#7dff6a', hp: 0.8, desc: 'Runs much faster than normal enemies' },
  regen: { name: 'Healing', col: '#ff7fb5', hp: 1.1, desc: 'Heals itself if you don\'t keep up the pressure' },
  bombe: { name: 'Explosive', col: '#ffa63a', hp: 1.0, desc: 'Explodes when it dies. Keep your distance' },
};

// ---------- pakter (frivillige vansker, mer datakjerner) ----------
// Artefakter låses opp av prestasjoner, som i Risk of Rain 2
export const PACT_REQ = {
  kommando: { desc: 'Play 3 runs', test: s => (s.runs || 0) >= 3 },
  slekt: { desc: 'Play 6 runs', test: s => (s.runs || 0) >= 6 },
  tykk: { desc: 'Complete 10 stages total', test: s => (s.stages || 0) >= 10 },
  rask: { desc: 'Survive for 10 minutes', test: s => (s.bestTime || 0) >= 600 },
  hard: { desc: 'Complete 15 teleporter events', test: s => (s.tpDone || 0) >= 15 },
  flokk: { desc: 'Get 2 000 kills total', test: s => (s.kills || 0) >= 2000 },
  fattig: { desc: 'Win a run', test: s => (s.wins || 0) >= 1 },
  glass: { desc: 'Survive for 20 minutes', test: s => (s.bestTime || 0) >= 1200 },
  ondskap: { desc: 'Get 6 000 kills total', test: s => (s.kills || 0) >= 6000 },
  sjel: { desc: 'Win three runs', test: s => (s.wins || 0) >= 3 },
  eliter: { desc: 'Win five runs', test: s => (s.wins || 0) >= 5 },
};
export const pactOpen = (meta, k) => !PACT_REQ[k] || PACT_REQ[k].test(meta.stats || {});
export const PACTS = {
  tykk: { name: 'Evolution', heat: 1, desc: 'Enemies gain +25 % health and grow stronger faster' },
  rask: { name: 'Frenzy', heat: 1, desc: 'Enemies are 15 % faster' },
  flokk: { name: 'Swarm', heat: 1, desc: 'Twice as many enemies, but half health' },
  hard: { name: 'Brutality', heat: 1, desc: 'Enemies deal +25 % more damage' },
  fattig: { name: 'Sacrifice', heat: 1, desc: 'Almost no chests in the world. Enemies drop chests when they die' },
  eliter: { name: 'Honor', heat: 2, desc: 'Elites spawn three times as often and from the first minute' },
  glass: { name: 'Glass', heat: 2, desc: 'You deal +150 % damage, but have 60 % less health' },
  ondskap: { name: 'Evil', heat: 1, desc: 'Dying enemies drop bombs that explode after one second' },
  sjel: { name: 'Soul', heat: 1, desc: 'Dead enemies release will-o\'-the-wisps that chase you' },
  slekt: { name: 'Lineage', heat: 0, desc: 'Only one enemy type per round (plus wisps at the start)' },
  kommando: { name: 'Command', heat: 0, desc: 'All chests let you choose from three items' },
};

// ---------- baneendringer: én tilfeldig hendelse per bane (fra trinn 2), samme for alle i flerspiller ----------
// hp/dmg/spd/gold/xp/cr/el er multiplikatorer; storm = lynnedslag eller meteorer; fog = tåketetthet
export const MODIFIERS = {
  blodmane: { name: 'Blood Moon', desc: 'Enemies hit 30 % harder. Gold and experience +40 %.', col: '#ff4a4a', dmg: 1.3, gold: 1.4, xp: 1.4, fogCol: '#4a1418', fog: 1.2 },
  horde: { name: 'Raging Horde', desc: 'Enemies are 18 % faster and come 15 % more often.', col: '#ffb040', spd: 1.18, cr: 1.15 },
  rikdom: { name: 'Gold Rush', desc: 'Gold +70 %, but enemies have 20 % more health.', col: '#ffd86a', gold: 1.7, hp: 1.2 },
  elite: { name: 'Elite Night', desc: 'Elites spawn more than twice as often. +40% XP.', col: '#c07bff', el: 2.3, xp: 1.4 },
  lyn: { name: 'Lightning Storm', desc: 'Lightning strikes at random. Watch for the yellow rings.', col: '#f2e65a', storm: 'lyn', fog: 1.4 },
  meteor: { name: 'Meteor Shower', desc: 'Fireballs fall from the sky. Keep moving.', col: '#ff6a2a', storm: 'meteor' },
  tåke: { name: 'Thick Fog', desc: 'Your vision is limited. Experience +25 %.', col: '#aab8c4', fog: 2.6, xp: 1.25 },
  stille: { name: 'Silent Stage', desc: 'Fewer enemies (-40 %), but also 25 % less gold.', col: '#8fd4a8', cr: 0.6, gold: 0.75 },
  pansret: { name: 'Armored Enemies', desc: 'Enemies have 35 % more health, but grant 35 % more experience.', col: '#b8bcc8', hp: 1.35, xp: 1.35 },
};
