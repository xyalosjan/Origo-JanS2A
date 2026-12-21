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
  hermit: { id: 'hermit', name: 'Mortar Hermit', model: 'n_hermit', tex: 1, r: 1.0, spd: 2.8, hp: 300, dmg: 12, cost: 24, grp: 1, minStage: 2, w: 5, ai: 'mortar', cap: 4, scale: 1, h: 2.2, col: '#b5693a', tip: 'Lober granater i bue. Se etter sirklene på bakken og beveg deg.' },
  diver: { id: 'diver', name: 'Blast Wasp', model: 'n_diver', tex: 1, r: 0.5, spd: 6.2, hp: 60, dmg: 14, cost: 14, grp: 3, minStage: 2, w: 6, ai: 'diver', fly: true, scale: 1.25, h: 1.5, col: '#e08a2a', tip: 'Stuper mot deg og sprenger seg. Hopp unna når sirkelen dukker opp.' },
  spitter: { id: 'spitter', name: 'Acid Spitter', model: 'n_spitter', tex: 1, r: 0.8, spd: 3.6, hp: 200, dmg: 10, cost: 22, grp: 2, minStage: 2, w: 5, ai: 'spitter', cap: 6, scale: 1, h: 1.5, col: '#6fb83a', tip: 'Spytter syre i to sirkler om gangen.' },
  templar: { id: 'templar', name: 'Clay Templar', model: 'n_templar', tex: 1, r: 1.2, spd: 3.0, hp: 650, dmg: 9, cost: 46, grp: 1, minStage: 3, w: 4, ai: 'guard', cap: 3, scale: 1, h: 3.0, col: '#a84a2a', melee: 2.6, tip: 'Skjoldet tar 65 % av skaden forfra. Gå rundt og skyt ham i ryggen.' },
  sniper: { id: 'sniper', name: 'Stalker Mantis', model: 'n_sniper', tex: 1, r: 0.6, spd: 3.4, hp: 110, dmg: 14, cost: 30, grp: 1, minStage: 3, w: 4, ai: 'sniper', cap: 3, scale: 1, h: 2.4, col: '#2a3a4a', tip: 'Laserlinjen viser skuddet. Gå ut av linjen før den smeller.' },
  // Nattsvermen: kommer bare som en jevn strøm etter teleporterbossen (stream: true holder dem utenfor vanlig spawning)
  natthauk: { id: 'natthauk', name: 'Nattvinge', model: 'n_diver', tex: 1, r: 0.55, spd: 7.2, hp: 52, dmg: 9, cost: 6, grp: 4, minStage: 1, w: 0, stream: true, ai: 'swoop', fly: true, scale: 1.5, h: 1.5, col: '#7a2bd0', tint: [0.55, 0.25, 1.5], melee: 2.0, tip: 'Kommer i en jevn strøm etter bossen. Svinger fra side til side og biter. Treffes best med skudd som sprer seg' },
  skyggeulv: { id: 'skyggeulv', name: 'Skyggeulv', model: 'n_fenrir', tex: 1, r: 0.8, spd: 9.5, hp: 130, dmg: 14, cost: 12, grp: 2, minStage: 1, w: 0, stream: true, ai: 'swoop', fly: true, scale: 0.55, h: 1.5, col: '#1a1030', tint: [0.22, 0.14, 0.5], melee: 2.4, tip: 'Spøkelsesulv av skygge. Svever lavt, løper raskere enn deg og biter. Ingen skudd, bare tenner' },
  hvisker: { id: 'hvisker', name: 'Hvisker', model: 'n_hel', tex: 1, r: 0.7, spd: 8.2, hp: 190, dmg: 16, cost: 18, grp: 1, minStage: 1, w: 0, stream: true, cap: 24, ai: 'swoop', fly: true, scale: 0.5, h: 1.8, col: '#3a0a18', tint: [1.9, 0.12, 0.2], melee: 2.4, tip: 'Hvit-rød sjel som glir gjennom lufta og klorer. Raskere jo lenger det går' },
  healer: { id: 'healer', name: 'Spore Mender', model: 'n_healer', tex: 1, r: 0.6, spd: 3.6, hp: 140, dmg: 0, cost: 24, grp: 1, minStage: 3, w: 4, ai: 'healer', fly: true, cap: 3, scale: 1, h: 1.6, col: '#8fe08a', tip: 'Leger fiender rundt seg. Drep den først.' },
  burrower: { id: 'burrower', name: 'Dune Burrower', model: 'n_burrower', tex: 1, r: 1.0, spd: 4.4, hp: 280, dmg: 16, cost: 30, grp: 1, minStage: 3, w: 4, ai: 'burrow', cap: 3, scale: 1, h: 2.2, col: '#b89a6a', tip: 'Graver seg ned og kommer opp under deg. Den er sårbar rett etter angrepet.' },
  summoner: { id: 'summoner', name: 'Hive Mother', model: 'n_summoner', tex: 1, r: 1.3, spd: 2.4, hp: 720, dmg: 12, cost: 56, grp: 1, minStage: 4, w: 3, ai: 'summoner', cap: 2, scale: 1, h: 2.8, col: '#c9b25a', tip: 'Kaller på biller hvert niende sekund.' },
  draugr: { id: 'draugr', name: 'Draugr Raider', model: 'n_draugr', r: 0.6, spd: 3.9, hp: 170, dmg: 20, cost: 12, grp: 3, minStage: 2, w: 7, ai: 'chase', scale: 1, h: 2.0, col: '#6a7a6a', melee: 2.2, tip: 'Døde vikinger som kommer i flokk. De er seige, men trege til å snu.' },
  troll: { id: 'troll', name: 'Frost Troll', model: 'n_troll', r: 1.1, spd: 2.8, hp: 560, dmg: 22, cost: 42, grp: 1, minStage: 3, w: 4, ai: 'thrower', cap: 4, scale: 1, h: 3.4, col: '#8a9aa6', melee: 2.6, tip: 'Kaster steiner i bue. Gå sidelengs og kom innenfor rekkevidde av slagene bare når den lader.' },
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
  hp: { name: 'Herdet stål', desc: '+6 % maks liv per nivå', max: 8, cost: gc(60, 1.5), mod: (l, m) => { m.hp += 0.06 * l; } },
  dmg: { name: 'Skarp egg', desc: '+4 % skade per nivå', max: 8, cost: gc(80, 1.5), mod: (l, m) => { m.dmg += 0.04 * l; } },
  speed: { name: 'Lette støvler', desc: '+2 % fart per nivå', max: 6, cost: gc(70, 1.55), mod: (l, m) => { m.speed += 0.02 * l; } },
  xp: { name: 'Dataminne', desc: '+6 % erfaring per nivå', max: 8, cost: gc(75, 1.5), mod: (l, m) => { m.xp += 0.06 * l; } },
  magnet: { name: 'Magnetspole', desc: '+12 % plukkradius per nivå', max: 4, cost: gc(60, 1.6), mod: (l, m) => { m.magnet += 0.12 * l; } },
  armor: { name: 'Panserplater', desc: '+2 rustning per nivå', max: 5, cost: gc(120, 1.6), mod: (l, m) => { m.armor += 2 * l; } },
  regen: { name: 'Nanoreparasjon', desc: '+0,3 liv per sekund per nivå', max: 5, cost: gc(130, 1.6), mod: (l, m) => { m.regen += 0.3 * l; } },
  crit: { name: 'Presisjonsoptikk', desc: '+2 % krittsjanse per nivå', max: 5, cost: gc(150, 1.65), mod: (l, m) => { m.crit += 0.02 * l; } },
  silver: { name: 'Handelslisens', desc: '+5 % gull per nivå', max: 5, cost: gc(110, 1.6), mod: (l, m) => { m.silver += 0.05 * l; } },
  chest: { name: 'Innkjøpsavtale', desc: '-3 % kistepris per nivå', max: 4, cost: gc(200, 1.7), mod: (l, m) => { m.chestDisc += 0.03 * l; } },
  cd: { name: 'Kjølesystem', desc: '-2 % nedkjøling på ferdigheter per nivå', max: 5, cost: gc(180, 1.7), mod: (l, m) => { m.skillCd += 0.02 * l; } },
  // Avanserte oppgraderinger: minst 10 000 datakjerner per nivå
  psize: { adv: 1, name: 'Overdimensjonert ammo', desc: '+15 % prosjektilstørrelse per nivå (større treffflate)', max: 3, cost: gc(10000, 1.5), mod: (l, m) => { m.psize += 0.15 * l; } },
  pspd: { adv: 1, name: 'Forsterket drivladning', desc: '+15 % prosjektilfart per nivå', max: 3, cost: gc(10000, 1.5), mod: (l, m) => { m.pspd += 0.15 * l; } },
  pierce: { adv: 1, name: 'Gjennomtrengende spiss', desc: 'Prosjektiler går gjennom +1 fiende per nivå', max: 2, cost: gc(12000, 1.7), mod: (l, m) => { m.pierce += l; } },
  as: { adv: 1, name: 'Overklokket mekanikk', desc: '+5 % angrepsfart per nivå', max: 4, cost: gc(10000, 1.5), mod: (l, m) => { m.as += 0.05 * l; } },
  area: { adv: 1, name: 'Bredere sprengning', desc: '+8 % områdestørrelse per nivå', max: 3, cost: gc(10000, 1.5), mod: (l, m) => { m.area += 0.08 * l; } },
  critMul: { adv: 1, name: 'Dødelig presisjon', desc: '+15 % kritisk skade per nivå', max: 3, cost: gc(11000, 1.5), mod: (l, m) => { m.critMul += 0.15 * l; } },
  dur: { adv: 1, name: 'Langvarig effekt', desc: '+10 % varighet på soner og kupler per nivå', max: 3, cost: gc(10000, 1.5), mod: (l, m) => { m.dur += 0.1 * l; } },
  proj: { adv: 1, name: 'Ekstra løp', desc: '+1 prosjektil på enkeltskudd', max: 1, cost: () => 30000, mod: (l, m) => { m.proj += l; } },
  tp: { name: 'Hurtigladning', desc: 'Teleporteren lader raskere: 90 s, 70 s, 52 s, 36 s, 22 s og på nivå 6 øyeblikkelig. Fiendene som ville kommet under ladingen kommer da samtidig (bosskampen må fortsatt vinnes).', max: 6, cost: gc(500, 1.75), mod: (l, m) => { m.tpT += l; } },
  rr: { name: 'Skriftkyndig', desc: '+1 omkast, +1 forbud og +1 hopp over per nivå på rullevalgene (3 av hver i utgangspunktet)', max: 5, cost: gc(300, 1.7), mod: (l, m) => { m.rr += l; } },
  revive: { name: 'Nødreaktor', desc: 'Gjenreis deg én gang per runde', max: 1, cost: () => 1500, mod: (l, m) => { m.revive += l; } },
};

// Oppdrag: gir datakjerner første gang de fullføres (utbetales ved slutten av neste runde)
export const SAGAS = [
  { id: 'first', name: 'Første blod', desc: 'Drep 100 fiender totalt.', reward: 30, test: s => (s.kills || 0) >= 100 },
  { id: 'runs10', name: 'Fast gjest', desc: 'Spill 10 runder.', reward: 50, test: s => (s.runs || 0) >= 10 },
  { id: 'ten', name: 'Fem minutter', desc: 'Overlev i 5 minutter.', reward: 40, test: s => (s.bestTime || 0) >= 300 },
  { id: 'tp10', name: 'Teleporterkjører', desc: 'Fullfør 10 teleporterhendelser.', reward: 80, test: s => (s.tpDone || 0) >= 10 },
  { id: 'k1000', name: 'Slakter', desc: 'Drep 1 000 fiender totalt.', reward: 100, test: s => (s.kills || 0) >= 1000 },
  { id: 't15', name: 'Kvarter', desc: 'Overlev i 15 minutter.', reward: 120, test: s => (s.bestTime || 0) >= 900 },
  { id: 'st25', name: 'Globetrotter', desc: 'Fullfør 25 baner totalt.', reward: 150, test: s => (s.stages || 0) >= 25 },
  { id: 'win', name: 'Titanens fall', desc: 'Vinn en kjøring.', reward: 200, test: s => (s.wins || 0) >= 1 },
  { id: 'sky', name: 'Over skyene', desc: 'Nå himmelbanen.', reward: 150, test: s => !!s.reachedSky },
  { id: 'cl8', name: 'Kartlegger', desc: 'Fullfør 8 ulike baner.', reward: 250, test: s => Object.keys(s.cleared || {}).length >= 8 },
  { id: 't30', name: 'Utholdenhet', desc: 'Overlev i 30 minutter.', reward: 300, test: s => (s.bestTime || 0) >= 1800 },
  { id: 'wins5', name: 'Veteran', desc: 'Vinn fem kjøringer.', reward: 400, test: s => (s.wins || 0) >= 5 },
  { id: 'k10000', name: 'Utrydder', desc: 'Drep 10 000 fiender totalt.', reward: 500, test: s => (s.kills || 0) >= 10000 },
  { id: 'st100', name: 'Verdensreisende', desc: 'Fullfør 100 baner totalt.', reward: 600, test: s => (s.stages || 0) >= 100 },
  { id: 'sec5', name: 'Skattejeger', desc: 'Finn 5 skjulte skatter.', reward: 120, test: s => (s.secrets || 0) >= 5 },
  { id: 'sec30', name: 'Gravhaugens venn', desc: 'Finn 30 skjulte skatter.', reward: 500, test: s => (s.secrets || 0) >= 30 },
  { id: 'lunar', name: 'Månens barn', desc: 'Hent 5 månegjenstander.', reward: 150, test: s => (s.lunars || 0) >= 5 },
  { id: 'wins15', name: 'Legende', desc: 'Vinn femten kjøringer.', reward: 1200, test: s => (s.wins || 0) >= 15 },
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
  { name: 'Vanlig', col: '#e6e9ee' }, { name: 'Uvanlig', col: '#7bd96a' }, { name: 'Legendarisk', col: '#e5483d' }, { name: 'Boss', col: '#f4d442' }, { name: 'Måne', col: '#6fd2ff' },
];
export const ITEMS = {
  ulvetann: { name: 'Lens-Maker\'s Glasses', rar: 0, desc: '+4 % krittsjanse', mod: (n, m) => { m.crit += 0.04 * n; } },
  jernring: { name: 'Repulsion Armor Plate', rar: 0, desc: '+2 rustning', mod: (n, m) => { m.armor += 2 * n; } },
  mjodhorn: { name: 'Cautious Slug', rar: 0, desc: '+0,4 liv per sekund', mod: (n, m) => { m.regen += 0.4 * n; } },
  ornefjaer: { name: 'Energy Drink', rar: 0, desc: '+5 % fart', mod: (n, m) => { m.speed += 0.05 * n; } },
  bjornepels: { name: 'Bison Steak', rar: 0, desc: '+10 % maks liv', mod: (n, m) => { m.hp += 0.10 * n; } },
  flintestein: { name: 'Hardened Rounds', rar: 0, desc: '+8 % skade', mod: (n, m) => { m.dmg += 0.08 * n; } },
  draupnir: { name: 'Ghor\'s Tome', rar: 0, desc: '+30 % gull fra drepte fiender', mod: (n, m) => { m.silver += 0.30 * n; } },
  skaldeskrift: { name: 'Logbook Page', rar: 0, desc: '+8 % erfaring', mod: (n, m) => { m.xp += 0.08 * n; } },
  blodhorn: { name: 'Monster Tooth', rar: 1, desc: 'Drap har 6 % sjanse til å gi 4 % liv tilbake' },
  torsgnist: { name: 'Charged Perforator', rar: 1, desc: 'Kritiske treff sender lyn til 2 fiender i nærheten (40 % skade)' },
  frostrune: { name: 'Runald\'s Band', rar: 1, desc: 'Treff har 10 % sjanse til å fryse fienden' },
  brannmerke: { name: 'Kjaro Band', rar: 1, desc: 'Kritiske treff setter fienden i brann' },
  ravnefot: { name: 'Wax Quail', rar: 1, desc: 'Hopp mens du sprinter gir et kraftig fremoverstøt (+10 m/s per gjenstand)', mod: (n, m) => { m.quail += n; } },
  feather: { name: 'Hopoo Feather', rar: 1, desc: '+1 ekstra hopp i lufta', mod: (n, m) => { m.jumps += n; } },
  skjoldbrudd: { name: 'Unstable Tesla Coil', rar: 1, desc: 'Når du blir truffet, støtes fiender bort og tar skade (maks hvert 2. sek)' },
  idunseple: { name: 'Fresh Meat', rar: 1, desc: 'Leger 15 % liv ved hvert nivå' },
  fenrisband: { name: 'Armor-Piercing Rounds', rar: 1, desc: '+25 % skade mot eliter og bosser', mod: (n, m) => { m.bossDmg += 0.25 * n; } },
  mjolnirskar: { name: 'Royal Capacitor', rar: 2, desc: 'Hvert 8. sekund slår lyn ned på 3 fiender (stor skade)' },
  helskyss: { name: 'Old Guillotine', rar: 2, desc: 'Vanlige fiender under 10 % liv dør på stedet' },
  gungnir: { name: 'Hyper-Threader', rar: 2, desc: '+1 prosjektil på skytende ferdigheter', mod: (n, m) => { m.proj += n; } },
  midgardskjell: { name: 'Titanic Knurl', rar: 2, desc: '+6 rustning og +10 % maks liv', mod: (n, m) => { m.armor += 6 * n; m.hp += 0.10 * n; } },
  brisingamen: { name: 'Pulse Amplifier', rar: 2, desc: '+20 % område på ferdigheter', mod: (n, m) => { m.area += 0.20 * n; } },
  valkyrjevinger: { name: 'H3AD-5T v2', rar: 2, desc: 'Utility-ferdigheten lader 35 % raskere og gir lynglimt', mod: (n, m) => { m.dashCd += 0.35 * n; } },
  odinsoye: { name: 'Laser Scope', rar: 3, desc: '+15 % krittsjanse. Kritiske treff gjør 3x skade i stedet for 2x', uniq: true, mod: (n, m) => { m.crit += 0.15; m.critMul += 1; } },
  yggdrasilsfro: { name: 'Dio\'s Best Friend', rar: 3, desc: '+25 % maks liv, +1 liv per sekund og gjenreis deg én gang', uniq: true, mod: (n, m) => { m.hp += 0.25; m.regen += 1; m.revive += 1; } },
  ragnarokhorn: { name: 'Genesis Loop', rar: 3, desc: 'Hvert 25. drap lager en eksplosjon rundt deg som svir fiender', uniq: true },
  // ---- vanlige: statiske tillegg (inspirert av Brotato, Vampire Survivors og Megabonk) ----
  slipestein: { name: 'Soldier\'s Syringe', rar: 0, desc: '+10 % angrepsfart', mod: (n, m) => { m.as += 0.10 * n; } },
  jotunblod: { name: 'Oddly-shaped Opal', rar: 0, desc: '+12 % størrelse på ferdigheter', mod: (n, m) => { m.area += 0.12 * n; } },
  nornetrad: { name: 'Ignition Tank', rar: 0, desc: '+15 % varighet på brann, blødning, frost og bonuser', mod: (n, m) => { m.dur += 0.15 * n; } },
  skuddrune: { name: 'Velocity Rounds', rar: 0, desc: '+15 % prosjektilfart', mod: (n, m) => { m.pspd += 0.15 * n; } },
  kunnskapstavle: { name: 'Alien Head', rar: 0, desc: '-10 % nedkjøling på ferdigheter', mod: (n, m) => { m.skillCd += 0.10 * n; } },
  kloversten: { name: '57 Leaf Clover', rar: 0, desc: '+10 % flaks (bedre kistegaver, flere drops)', mod: (n, m) => { m.luck += 0.10 * n; } },
  trollneve: { name: 'Brass Knuckles', rar: 0, desc: '+30 % tilbakeslag', mod: (n, m) => { m.kb += 0.30 * n; } },
  reinskinn: { name: 'Tougher Times', rar: 0, desc: '-6 % skade du tar', mod: (n, m) => { m.dr += 0.06 * n; } },
  jaktkrok: { name: 'Crowbar', rar: 0, desc: '+20 % skade mot fiender med over 90 % liv', mod: (n, m) => { m.hiHp += 0.20 * n; } },
  bjorneklo: { name: 'Focus Crystal', rar: 0, desc: '+15 % skade mot fiender nærmere enn 5 meter', mod: (n, m) => { m.close += 0.15 * n; } },
  rustetnokkel: { name: 'Rusted Key', rar: 0, desc: '-12 % pris på kister og skrin', mod: (n, m) => { m.chestDisc += 0.12 * n; } },
  torneskjold: { name: 'Razorwire', rar: 0, desc: 'Når du blir truffet, tar fiender rundt deg skade', mod: (n, m) => { m.thorns += n; } },
  // ---- sjeldne ----
  blodsug: { name: 'Leeching Seed', rar: 1, desc: 'Du leger 3 % av skaden du gjør (maks 6 % av livet per sekund)', mod: (n, m) => { m.ls += 0.03 * n; } },
  surtsflaske: { name: 'Gasoline', rar: 1, desc: '30 % sjanse for at drepte fiender sprer brann til de rundt' },
  flakniv: { name: 'Tri-Tip Dagger', rar: 1, desc: 'Treff har 12 % sjanse til å gi blødning' },
  lynskaft: { name: 'Ukulele', rar: 1, desc: 'Treff har 12 % sjanse til å kaste lyn til 3 nærliggende fiender' },
  valhallkalk: { name: 'Infusion', rar: 1, desc: '+1 maks liv for hvert 4. drap (opptil +100)' },
  soppring: { name: 'Bustling Fungus', rar: 1, desc: 'Leger 2 % av livet per sekund når du står stille' },
  ulveinstinkt: { name: 'Predatory Instincts', rar: 1, desc: 'Kritiske treff gir +7 % angrepsfart i 3 sekunder (opptil 5 lag)' },
  berserkerpels: { name: 'Berzerker\'s Pauldron', rar: 1, desc: '+30 % skade når du har under halvparten av livet', mod: (n, m) => { m.low += 0.30 * n; } },
  kroneblad: { name: 'Rose Buckler', rar: 0, desc: '+8 rustning', mod: (n, m) => { m.armor += 8 * n; } },
  skarpspiss: { name: 'Shuriken', rar: 1, desc: 'Prosjektiler går gjennom +1 fiende og flyr 10 % raskere', mod: (n, m) => { m.pierce += n; m.pspd += 0.10 * n; } },
  // ---- episke ----
  megingjord: { name: 'Brilliant Behemoth', rar: 2, desc: 'Eksplosive slag: +30 % skade og +15 % størrelse', mod: (n, m) => { m.dmg += 0.30 * n; m.area += 0.15 * n; } },
  huginmunin: { name: 'Sniper Scope', rar: 2, desc: 'Sikter nøye: prosjektiler går gjennom +2 fiender og flyr 25 % raskere', mod: (n, m) => { m.pierce += 2 * n; m.pspd += 0.25 * n; } },
  sleipnirshov: { name: 'Paul\'s Goat Hoof', rar: 2, desc: '+25 % fart og utility lader 30 % raskere', mod: (n, m) => { m.speed += 0.25 * n; m.dashCd += 0.30 * n; } },
  bragisharpe: { name: 'Fuel Cell', rar: 2, desc: '+50 % skade på ferdigheter og -20 % nedkjøling', mod: (n, m) => { m.skillDmg += 0.50 * n; m.skillCd += 0.20 * n; } },
  spinnerokk: { name: 'Benthic Bloom', rar: 2, desc: '+25 % flaks', mod: (n, m) => { m.luck += 0.25 * n; } },
  helskalle: { name: 'Shaped Glass', rar: 2, desc: 'Forbannet: fiender får +20 % liv, +12 % fart og kommer 20 % oftere, men gir +20 % gull og +16 % erfaring', mod: (n, m) => { m.curse += 0.20 * n; } },
  // ---- legendariske ----
  mimirsbronn: { name: 'Halcyon Seed', rar: 3, desc: 'Frø fra fortiden: +30 % erfaring, +20 % flaks og et nivå med en gang', uniq: true, mod: (n, m) => { m.xp += 0.30; m.luck += 0.20; }, on: G => { G.pendingLevels++; } },
  gjallarhorn: { name: 'Queen\'s Gland', rar: 3, desc: 'Dronning: +35 % angrepsfart og +35 % størrelse', uniq: true, mod: (n, m) => { m.as += 0.35; m.area += 0.35; } },
  // RoR2-inspirerte gjenstander med egne mekanikker
  medkit: { name: 'Medkit', rar: 0, desc: 'Leger 12 liv + 2 % maks liv 1,5 sek etter at du er truffet' },
  skjoldgen: { name: 'Personal Shield Generator', rar: 0, desc: 'Skjold lik 8 % av maks liv. Lader seg opp 5 sek etter siste treff' },
  willowisp: { name: "Will-o'-the-wisp", rar: 1, desc: 'Drap har 33 % sjanse til å sprenge en ildkule (200 % skade, 5 m)' },
  scythe: { name: "Harvester's Scythe", rar: 1, desc: '+5 % krittsjanse. Kritiske treff leger 4 liv' },
  // ---- nye gjenstander: på-treff, på-drap, utstyrssynergier og månegjenstander ----
  fireworks: { name: 'Bundle of Fireworks', rar: 0, desc: 'Når du åpner en kiste eller et skrin skytes 4 missiler mot fiender (300 % skade, +2 per ekstra)' },
  stungren: { name: 'Stun Grenade', rar: 0, desc: '5 % sjanse for å lamme fienden i 2 sekunder ved treff' },
  elixir: { name: 'Power Elixir', rar: 0, desc: 'Faller du under 25 % liv, drikker du en eliksir som leger 75 % (én gang per bane og stabel)' },
  bandolier: { name: 'Bandolier', rar: 1, desc: 'Drap har 14 % sjanse til å korte alle nedkjølinger med 1,5 sekunder' },
  sticky: { name: 'Sticky Bomb', rar: 1, desc: '5 % sjanse ved treff for en klistrebombe som sprenger etter 1 sekund (180 % skade, 5 m)' },
  atg: { name: 'AtG Missile Mk. 1', rar: 1, desc: '10 % sjanse ved treff for en missil (300 % skade)' },
  lepton: { name: 'Lepton Daisy', rar: 1, desc: 'Hvert 8. sekund sendes en helbredende puls som leger 12 % av maks liv' },
  delicate: { name: 'Delicate Watch', rar: 1, desc: '+20 % skade. Klokka knuses første gang du blir truffet og repareres på neste bane', mod: (n, m) => { } },
  topaz: { name: 'Topaz Brooch', rar: 1, desc: 'Skjoldgrense +8 % av maks liv. Drap gir 3 % av livet som skjold' },
  shatter: { name: 'Shattering Justice', rar: 1, desc: 'Femte treff på samme fiende merker den: +25 % skade i 8 sekunder' },
  microbots: { name: 'Defensive Microbots', rar: 1, desc: 'Skyter ned fiendeprosjektiler nær deg (ett hvert 0,9 sekund)' },
  deskplant: { name: 'Interstellar Desk Plant', rar: 1, desc: 'Drap har 6 % sjanse til å plante en helbredende blomst (8 % liv)' },
  mocha: { name: 'Mocha', rar: 1, desc: '+6 % angrepsfart og +6 % fart', mod: (n, m) => { m.as += 0.06 * n; m.speed += 0.06 * n; } },
  dagger: { name: 'Ceremonial Dagger', rar: 2, desc: 'Drap sender 3 søkende dolker mot fiender i nærheten (150 % skade hver)' },
  brainstalks: { name: 'Brainstalks', rar: 2, desc: 'Drap på eliter og bosser gir 4 sekunder med dobbel angrepsfart og lynrask nedkjøling' },
  bottled: { name: 'Bottled Chaos', rar: 2, desc: 'Utstyret ditt utløser også et tilfeldig annet utstyr' },
  meathook: { name: 'Sentient Meat Hook', rar: 2, desc: '20 % sjanse ved treff for å slå ned kroker i opptil 3 fiender (100 % skade)' },
  pearl: { name: 'Pearl', rar: 3, desc: '+10 % maks liv', mod: (n, m) => { m.hp += 0.10 * n; } },
  irperle: { name: 'Irradiant Pearl', rar: 3, desc: '+10 % til skade, angrepsfart, fart og liv', mod: (n, m) => { m.dmg += 0.10 * n; m.as += 0.10 * n; m.speed += 0.10 * n; m.hp += 0.10 * n; } },
  urn: { name: 'Mired Urn', rar: 3, desc: 'Fiender innenfor 12 meter lekker liv til deg (2 liv per sekund per stabel)' },
  transcend: { name: 'Transcendence', rar: 4, desc: 'Halverer maks liv, men gir skjold større enn det du mistet' },
  brittle: { name: 'Brittle Crown', rar: 4, desc: 'Hvert treff gir gull, men du mister 10 % av gullet når du blir truffet', mod: (n, m) => { } },
  stoneflux: { name: 'Stone Flux Pauldron', rar: 4, desc: '+100 % maks liv, men -50 % fart', mod: (n, m) => { m.hp += 1.0 * n; m.speed -= 0.5 * n; } },
  lightflux: { name: 'Light Flux Pauldron', rar: 4, desc: '+35 % angrepsfart og -40 % nedkjøling, men du tar 30 % mer skade', mod: (n, m) => { m.as += 0.35 * n; m.skillCd += 0.40 * n; m.dr -= 0.30 * n; } },
  gesture: { name: 'Gesture of the Drowned', rar: 4, desc: 'Utstyret lader 50 % raskere og utløses av seg selv når fiender er i nærheten' },
};
Object.assign(ITEMS, NEW_ITEMS);
// ---------- utstyr (aktiv gjenstand, tast Q) ----------
export const EQUIP = {
  blast: { name: 'Blast Shower', cd: 20, col: '#7fd8ff', desc: 'Fjerner alle fiendeprosjektiler og farer rundt deg og renser bremsing' },
  jade: { name: 'Jade Elephant', cd: 45, col: '#6fe0a0', desc: '+300 rustning i 5 sekunder' },
  preon: { name: 'Preon Accumulator', cd: 140, col: '#c58bff', desc: 'Lader opp en enorm eksplosjon foran deg (3000 % skade, 12 m)' },
  sprite: { name: 'Gnarled Woodsprite', cd: 15, col: '#b8ff7a', desc: 'En ånd leger deg 5 % av maks liv per sekund i 6 sekunder' },
  backup: { name: 'The Back-up', cd: 100, col: '#ffd24a', desc: 'Kaller på fire skytterdroner som hjelper deg i 25 sekunder' },
  molotov: { name: 'Molotov (6-Pack)', cd: 45, col: '#ff7a3a', desc: 'Kaster seks brannbomber rundt sikteflekken din' },
  leech: { name: 'Super Massive Leech', cd: 60, col: '#e0507a', desc: 'Suger liv fra fiender i nærheten og leger deg 25 %' },
  missiles: { name: 'Disposable Missile Launcher', cd: 45, col: '#ff9a5a', desc: 'Skyter 12 missiler mot nærmeste fiender (300 % skade hver)' },
  vase: { name: 'Eccentric Vase', cd: 30, col: '#d9a8ff', desc: 'Teleporterer deg opptil 28 meter fremover' },
  ocular: { name: 'Ocular HUD', cd: 60, col: '#ffe86a', desc: '+100 % krittsjanse i 8 sekunder' },
  meteorite: { name: 'Glowing Meteorite', cd: 140, col: '#ff6a3a', desc: 'Meteorregn faller over fiender i 20 sekunder' },
  opus: { name: 'Gorag\'s Opus', cd: 90, col: '#ff5a5a', desc: '+60 % angrepsfart og +25 % fart i 12 sekunder' },
};
// kistetyper: sannsynlighet for [vanlig, sjelden, episk, legendarisk]
export const CHEST_TIERS = [
  { id: 'tre', name: 'Chest', cost: 25, w: [0.80, 0.19, 0.01, 0], pick: 1 },
  { id: 'jern', name: 'Large Chest', cost: 50, w: [0, 0.80, 0.20, 0], pick: 1 },
  { id: 'gull', name: 'Legendary Chest', cost: 400, w: [0, 0, 1, 0], pick: 1 },
];

// ---------- altere ----------
export const SHRINES = {
  blod: { name: 'Shrine of Blood', col: '#d8433c', desc: 'Ofre 30 % av livet for gull. Krever over 50 % liv.' },
  lykke: { name: 'Shrine of Chance', col: '#ffd86a', desc: 'Betal gull og prøv lykken: 45 % sjanse for en gjenstand. Tre forsøk.' },
  kamp: { name: 'Shrine of Combat', col: '#ff8a3c', desc: 'Kall på fire elitefiender. Beseir dem for en stor kiste.' },
  berg: { name: 'Shrine of the Mountain', col: '#9ad0ff', pct: 10, mount: 1, desc: 'Gratis. +10 % vanskelighet resten av runden. Teleporterbossen blir sterkere og gir en ekstra gjenstand.' },
  storm: { name: 'Shrine of the Storm', col: '#5aa0ff', pct: 20, cases: 1, desc: 'Gratis. +20 % vanskelighet resten av runden. Du får en kiste med en gjenstand med en gang.' },
  dyp: { name: 'Shrine of the Deep', col: '#4a6cff', pct: 30, cases: 2, desc: 'Gratis. +30 % vanskelighet resten av runden. Du får to kister med gjenstander med en gang.' },
  dgun: { name: 'Gunner Drone', col: '#ffd24a', drone: 'gun', cost: 40, desc: 'Reparer en drone som skyter nærmeste fiende. Maks 6 droner.' },
  dheal: { name: 'Healing Drone', col: '#46e07a', drone: 'heal', cost: 40, desc: 'Reparer en drone som leger deg jevnlig. Maks 6 droner.' },
  dmis: { name: 'Missile Drone', col: '#ff7a5a', drone: 'mis', cost: 60, desc: 'Reparer en drone som skyter missiler. Maks 6 droner.' },
  utstyr: { name: 'Equipment Barrel', col: '#ff9a3c', cost: 18, scale: true, shape: 'cube', desc: 'Gir et tilfeldig utstyr. Bruk det med Q.' },
  maane: { name: 'Lunar Pod', col: '#6fd2ff', cost: 40, scale: true, shape: 'orb', desc: 'Gir en månegjenstand: sterk, men med en pris.' },
  skriver1: { name: '3D Printer (Common)', col: '#e6e9ee', tier: 0, shape: 'printer', desc: 'Bytter en tilfeldig vanlig gjenstand du eier mot en annen vanlig.' },
  skriver2: { name: '3D Printer (Uncommon)', col: '#7bd96a', tier: 1, shape: 'printer', desc: 'Bytter en tilfeldig uvanlig gjenstand du eier mot en annen uvanlig.' },
  kjel1: { name: 'Cauldron (Common)', col: '#b8e8a8', tier: 0, shape: 'cauldron', desc: 'Tre vanlige gjenstander blir til én uvanlig.' },
  kjel2: { name: 'Cauldron (Uncommon)', col: '#ff8a7a', tier: 1, shape: 'cauldron', desc: 'Tre uvanlige gjenstander blir til én legendarisk.' },
  dinc: { name: 'Incinerator Drone', col: '#ffb040', drone: 'inc', cost: 100, desc: 'Reparer en drone som brenner alt nær seg. Maks 6 droner.' },
};

// ---------- eliteegenskaper ----------
export const AFFIXES = {
  brann: { name: 'Brennende', col: '#ff6a2a', hp: 1.0, desc: 'Setter gulvet i brann' },
  is: { name: 'Frossen', col: '#7fd8ff', hp: 1.2, desc: 'Bremser deg i nærheten' },
  lyn: { name: 'Lynende', col: '#f2e65a', hp: 0.9, desc: 'Kaller lyn ned på deg' },
  jern: { name: 'Herdet', col: '#b8bcc8', hp: 1.6, desc: 'Tåler mye mer, går tregere' },
  rask: { name: 'Hurtig', col: '#7dff6a', hp: 0.8, desc: 'Løper mye raskere enn vanlige fiender' },
  regen: { name: 'Helende', col: '#ff7fb5', hp: 1.1, desc: 'Leger seg selv hvis du ikke holder trykket oppe' },
  bombe: { name: 'Sprengende', col: '#ffa63a', hp: 1.0, desc: 'Eksploderer når den dør. Hold avstand' },
};

// ---------- pakter (frivillige vansker, mer datakjerner) ----------
// Artefakter låses opp av prestasjoner, som i Risk of Rain 2
export const PACT_REQ = {
  kommando: { desc: 'Spill 3 runder', test: s => (s.runs || 0) >= 3 },
  slekt: { desc: 'Spill 6 runder', test: s => (s.runs || 0) >= 6 },
  tykk: { desc: 'Fullfør 10 baner totalt', test: s => (s.stages || 0) >= 10 },
  rask: { desc: 'Overlev i 10 minutter', test: s => (s.bestTime || 0) >= 600 },
  hard: { desc: 'Fullfør 15 teleporterhendelser', test: s => (s.tpDone || 0) >= 15 },
  flokk: { desc: 'Drep 2 000 fiender totalt', test: s => (s.kills || 0) >= 2000 },
  fattig: { desc: 'Vinn en kjøring', test: s => (s.wins || 0) >= 1 },
  glass: { desc: 'Overlev i 20 minutter', test: s => (s.bestTime || 0) >= 1200 },
  ondskap: { desc: 'Drep 6 000 fiender totalt', test: s => (s.kills || 0) >= 6000 },
  sjel: { desc: 'Vinn tre kjøringer', test: s => (s.wins || 0) >= 3 },
  eliter: { desc: 'Vinn fem kjøringer', test: s => (s.wins || 0) >= 5 },
};
export const pactOpen = (meta, k) => !PACT_REQ[k] || PACT_REQ[k].test(meta.stats || {});
export const PACTS = {
  tykk: { name: 'Evolusjon', heat: 1, desc: 'Fiender får +25 % liv og blir sterkere raskere' },
  rask: { name: 'Frenesi', heat: 1, desc: 'Fiender er 15 % raskere' },
  flokk: { name: 'Svermer', heat: 1, desc: 'Dobbelt så mange fiender, men halvt liv' },
  hard: { name: 'Brutalitet', heat: 1, desc: 'Fiender gjør +25 % mer skade' },
  fattig: { name: 'Offer', heat: 1, desc: 'Nesten ingen kister i verden. Fiender slipper kister når de dør' },
  eliter: { name: 'Ære', heat: 2, desc: 'Eliter kommer tre ganger så ofte og fra første minutt' },
  glass: { name: 'Glass', heat: 2, desc: 'Du gjør +150 % skade, men har 60 % mindre liv' },
  ondskap: { name: 'Ondskap', heat: 1, desc: 'Døende fiender slipper bomber som sprenger etter et sekund' },
  sjel: { name: 'Sjel', heat: 1, desc: 'Døde fiender slipper ut irrlys som jager deg' },
  slekt: { name: 'Slekt', heat: 0, desc: 'Bare én fiendetype per runde (pluss irrlys i starten)' },
  kommando: { name: 'Kommando', heat: 0, desc: 'Alle kister lar deg velge mellom tre gjenstander' },
};

// ---------- baneendringer: én tilfeldig hendelse per bane (fra trinn 2), samme for alle i flerspiller ----------
// hp/dmg/spd/gold/xp/cr/el er multiplikatorer; storm = lynnedslag eller meteorer; fog = tåketetthet
export const MODIFIERS = {
  blodmane: { name: 'Blodmåne', desc: 'Fiender slår 30 % hardere. Gull og erfaring +40 %.', col: '#ff4a4a', dmg: 1.3, gold: 1.4, xp: 1.4, fogCol: '#4a1418', fog: 1.2 },
  horde: { name: 'Rasende horde', desc: 'Fiender er 18 % raskere og kommer 15 % oftere.', col: '#ffb040', spd: 1.18, cr: 1.15 },
  rikdom: { name: 'Gullrush', desc: 'Gull +70 %, men fiender har 20 % mer liv.', col: '#ffd86a', gold: 1.7, hp: 1.2 },
  elite: { name: 'Elitenatt', desc: 'Eliter kommer over dobbelt så ofte. Erfaring +40 %.', col: '#c07bff', el: 2.3, xp: 1.4 },
  lyn: { name: 'Lynstorm', desc: 'Lyn slår ned tilfeldig. Se etter de gule ringene.', col: '#f2e65a', storm: 'lyn', fog: 1.4 },
  meteor: { name: 'Meteorregn', desc: 'Ildkuler faller fra himmelen. Hold deg i bevegelse.', col: '#ff6a2a', storm: 'meteor' },
  tåke: { name: 'Tung tåke', desc: 'Du ser kort. Erfaring +25 %.', col: '#aab8c4', fog: 2.6, xp: 1.25 },
  stille: { name: 'Stille bane', desc: 'Færre fiender (-40 %), men også 25 % mindre gull.', col: '#8fd4a8', cr: 0.6, gold: 0.75 },
  pansret: { name: 'Pansrede fiender', desc: 'Fiender tåler 35 % mer, men gir 35 % mer erfaring.', col: '#b8bcc8', hp: 1.35, xp: 1.35 },
};
