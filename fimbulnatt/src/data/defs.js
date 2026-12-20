// Alle spilldata for Fimbulnatt. Norske tekster samlet her og i ui/ui.js.

// Fiender (RoR2-tall: liv og skade ved nivå 1, kostnad i direktørens poeng). model peker til GLB i assets.
// grp: typisk gruppestørrelse, minStage: tidligste bane, w: vekt, cap: maks samtidig.
export const ENEMIES = {
  beetle: { id: 'beetle', name: 'Beetle', model: 'n_beetle', tex: 1, r: 0.7, spd: 4.0, hp: 80, dmg: 20, cost: 8, grp: 3, minStage: 1, w: 10, ai: 'chase', scale: 1.05, h: 1.4, col: '#4a5a52', melee: 2.0 },
  lemurian: { id: 'lemurian', name: 'Lemurian', model: 'n_lemurian', tex: 1, r: 0.7, spd: 4.2, hp: 140, dmg: 12, cost: 10, grp: 2, minStage: 1, w: 8, ai: 'charger', scale: 1, h: 1.9, col: '#4a4f58', melee: 2.0 },
  wisp: { id: 'wisp', name: 'Lesser Wisp', model: 'n_wisp', tex: 1, r: 0.5, spd: 3.8, hp: 70, dmg: 8, cost: 9, grp: 3, minStage: 1, w: 8, ai: 'shooter', fly: true, scale: 1, h: 1.2, col: '#b8c8c4' },
  jellyfish: { id: 'jellyfish', name: 'Jellyfish', model: 'n_jellyfish', tex: 1, r: 0.55, spd: 3.4, hp: 85, dmg: 8, cost: 10, grp: 2, minStage: 2, w: 5, ai: 'bomber', scale: 1, h: 1.2, col: '#b5472f' },
  imp: { id: 'imp', name: 'Imp', model: 'n_imp', tex: 1, r: 0.5, spd: 4.6, hp: 110, dmg: 20, cost: 14, grp: 2, minStage: 2, w: 6, ai: 'chase', scale: 1, h: 1.8, col: '#2a2145', melee: 2.0 },
  vulture: { id: 'vulture', name: 'Alloy Vulture', model: 'n_vulture', tex: 1, r: 0.7, spd: 4.0, hp: 140, dmg: 12, cost: 22, grp: 1, minStage: 2, w: 4, ai: 'shooter', fly: true, cap: 4, scale: 1, h: 1.4, col: '#6d7a8c' },
  bison: { id: 'bison', name: 'Bighorn Bison', model: 'n_bison', tex: 1, r: 1.0, spd: 4.0, hp: 480, dmg: 20, cost: 26, grp: 1, minStage: 2, w: 4, ai: 'charger', cap: 6, scale: 1, h: 2.0, col: '#8a5a35', melee: 2.4 },
  golem: { id: 'golem', name: 'Stone Golem', model: 'n_golem', tex: 1, r: 1.2, spd: 2.8, hp: 480, dmg: 20, cost: 40, grp: 1, minStage: 3, w: 4, ai: 'thrower', cap: 5, scale: 1, h: 3.0, col: '#5b6b45', melee: 2.6 },
};
// teleporter-bosser og sluttbosser
export const BOSSES = {
  queen: { id: 'queen', name: 'Beetle Queen', model: 'n_queen', tex: 1, ai: 'queen', r: 1.6, spd: 3.4, hp: 2200, dmg: 20, cost: 300, scale: 1, h: 4, minStage: 1, col: '#6a7a40', melee: 3.5 },
  titan: { id: 'titan', name: 'Stone Titan', model: 'n_titan', tex: 1, ai: 'boss', r: 1.9, spd: 2.6, hp: 2100, dmg: 40, cost: 300, scale: 1, h: 6, minStage: 2, col: '#6a6e78', melee: 4 },
  mithrix: { id: 'mithrix', name: 'Mithrix', model: 'n_mithrix', tex: 1, ai: 'boss', r: 1.5, spd: 3.6, hp: 1000, dmg: 16, cost: 600, scale: 1, h: 4, minStage: 6, col: '#aab4d8', final: true, melee: 3.5 },
};

// Laboratoriet: dyre, mange nivåer. Prisen vokser jevnt (r = vekstfaktor), slik at full utbygging tar mange runder.
const gc = (base, r) => l => Math.round(base * Math.pow(r, l) / 5) * 5;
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
  { id: 'wins15', name: 'Legende', desc: 'Vinn femten kjøringer.', reward: 1200, test: s => (s.wins || 0) >= 15 },
];
export function claimSagas(meta) {
  meta.sagas = meta.sagas || {}; const got = []; let dust = 0;
  for (const s of SAGAS) if (!meta.sagas[s.id] && s.test(meta.stats || {})) { meta.sagas[s.id] = 1; got.push(s.name); dust += s.reward; }
  return { got, dust };
}

export const xpToNext = n => Math.round(20 * Math.pow(n, 1.55));
export const armorRed = r => r >= 0 ? r / (r + 100) : 1 - 100 / (100 - r);

// ---------- gjenstander (gaver fra kister, altere og elitefiender) ----------
// rar: 0 vanlig (hvit), 1 uvanlig (grønn), 2 legendarisk (rød), 3 boss (gul). Stables uten grense (unntatt legendariske: unike).
export const RARITY = [
  { name: 'Vanlig', col: '#e6e9ee' }, { name: 'Uvanlig', col: '#7bd96a' }, { name: 'Legendarisk', col: '#e5483d' }, { name: 'Boss', col: '#f4d442' },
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
  berg: { name: 'Shrine of the Mountain', col: '#9ad0ff', desc: 'Gratis. Teleporterbossen blir sterkere, du får en ekstra gjenstand fra den, og hele spillet blir 10 % vanskeligere resten av runden for hvert fjell-alter.' },
  dgun: { name: 'Gunner Drone', col: '#ffd24a', drone: 'gun', cost: 40, desc: 'Reparer en drone som skyter nærmeste fiende. Maks 6 droner.' },
  dheal: { name: 'Healing Drone', col: '#46e07a', drone: 'heal', cost: 40, desc: 'Reparer en drone som leger deg jevnlig. Maks 6 droner.' },
  dmis: { name: 'Missile Drone', col: '#ff7a5a', drone: 'mis', cost: 60, desc: 'Reparer en drone som skyter missiler. Maks 6 droner.' },
  dinc: { name: 'Incinerator Drone', col: '#ffb040', drone: 'inc', cost: 100, desc: 'Reparer en drone som brenner alt nær seg. Maks 6 droner.' },
};

// ---------- eliteegenskaper ----------
export const AFFIXES = {
  brann: { name: 'Brennende', col: '#ff6a2a', hp: 1.0, desc: 'Setter gulvet i brann' },
  is: { name: 'Frossen', col: '#7fd8ff', hp: 1.2, desc: 'Bremser deg i nærheten' },
  lyn: { name: 'Lynende', col: '#f2e65a', hp: 0.9, desc: 'Kaller lyn ned på deg' },
  jern: { name: 'Herdet', col: '#b8bcc8', hp: 1.6, desc: 'Tåler mye mer, går tregere' },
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
