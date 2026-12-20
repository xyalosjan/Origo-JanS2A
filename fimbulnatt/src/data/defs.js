// Alle spilldata for Fimbulnatt. Norske tekster samlet her og i ui/ui.js.
export const WORLD_R = 85;

export const HEROES = {
  asa: {
    id: 'asa', name: 'Åsa Stål', cls: 'Leiesoldat', hp: 140, armor: 6, speed: 5.0, weapon: 'sverd', crit: 0.05, taken: 0.92,
    desc: 'Tung og tålmodig. Tåler mye og slår i brede buer.',
    lore: 'Åsa tok kontrakter på verdens farligste planeter. Da skipet styrtet på Jernskog og vinteren ikke tok slutt, tok hun energibladet og skjoldet ned fra veggen.',
    trait: 'Leiesoldat: tar 8 % mindre skade fra alt.',
    skills: {
      q: { name: 'Skjoldsmell', cd: 9, kind: 'nova', r: 5, dmg: 34, stun: 1.3, desc: 'Slår skjoldet i bakken. Skade og lamming rundt deg.' },
      e: { name: 'Adrenalin', cd: 16, kind: 'buff', dur: 6, as: 0.4, spd: 0.15, desc: '6 sek: +40 % angrepsfart og +15 % fart.' },
      r: { name: 'Utslettelse', kind: 'nova', r: 9, dmg: 150, stun: 1.5, heal: 0.25, desc: 'Enorm sjokkbølge. Gjenvinner 25 % liv.' },
    },
  },
  eirik: {
    id: 'eirik', name: 'Eirik Vokter', cls: 'Jeger', hp: 105, armor: 1, speed: 5.7, weapon: 'bue', crit: 0.15, taken: 1,
    desc: 'Rask og skjør. Dreper på avstand og holder seg i bevegelse.',
    lore: 'Eirik er den eneste som overlevde å jakte i Jernskogen. Han vet hva som lever mellom trærne når lysene slukner.',
    trait: 'Jeger: +10 % ekstra krittsjanse og rask dash.',
    skills: {
      q: { name: 'Pilregn', cd: 8, kind: 'volley', n: 14, dmg: 22, desc: 'Sender en ring av piler ut fra deg.' },
      e: { name: 'Sprint', cd: 14, kind: 'buff', dur: 4, as: 0, spd: 0.45, resetDash: true, desc: '4 sek: +45 % fart og dash nullstilles.' },
      r: { name: 'Rovdyrmerke', kind: 'hunt', dur: 7, r: 16, desc: 'Merker alle fiender i nærheten. 7 sek: dobbel angrepsfart.' },
    },
  },
};

// type: arc | proj | frost | lyn | orbit | pulse | ravn | trap
export const WEAPONS = {
  sverd: { id: 'sverd', name: 'Plasmasverd', type: 'arc', icon: 'S', col: '#cfd8e3', cd: 1.0, dmg: 16, range: 3.4, arc: 2.0, kb: 4, count: 1, desc: 'Sveiper i en bred bue foran deg.',
    evo: { name: 'Vibroblad', passive: 'styrke', dmg: 2.0, range: 1.3, wave: true, desc: 'Sverdet sender også en bølge av lys.' } },
  oks: { id: 'oks', name: 'Tvillingblad', type: 'arc', icon: 'Ø', col: '#e0a15a', cd: 1.3, dmg: 20, range: 3.0, arc: 1.7, both: true, kb: 5, count: 1, desc: 'Hugger foran og bak deg samtidig.',
    evo: { name: 'Blodsvermen', passive: 'liv', dmg: 1.9, range: 1.25, bleed: true, desc: 'Gir blødning og stjeler liv.' } },
  bue: { id: 'bue', name: 'Energibue', type: 'proj', icon: 'B', col: '#a7d18a', cd: 0.8, dmg: 14, count: 2, cnt: true, speed: 24, life: 0.9, pierce: 1, desc: 'Skyter piler mot nærmeste fiende.',
    evo: { name: 'Stormbue', passive: 'hurtighet', dmg: 1.7, cnt: 2, pierce: 3, desc: 'Flere piler som går gjennom fiender.' } },
  kniv: { id: 'kniv', name: 'Kastekniver', type: 'proj', icon: 'K', col: '#d7dbe0', cd: 0.7, dmg: 7, count: 3, cnt: true, speed: 18, life: 0.6, pierce: 0, spread: 0.35, desc: 'Vifte av kniver i siktretningen.',
    evo: { name: 'Tusenegg', passive: 'flerskudd', dmg: 1.5, cnt: 5, spread: 0.7, desc: 'En storm av kniver.' } },
  isbolt: { id: 'isbolt', name: 'Kryobolt', type: 'frost', icon: 'I', col: '#8fd8ff', cd: 1.8, dmg: 20, count: 1, cnt: true, speed: 11, life: 1.6, range: 2.4, desc: 'Eksploderer og bremser fiender.',
    evo: { name: 'Absolutt null', passive: 'rekkevidde', dmg: 1.8, cnt: 2, range: 1.4, freeze: true, desc: 'Fryser fiender helt.' } },
  lyn: { id: 'lyn', name: 'Tesla-spole', type: 'lyn', icon: 'L', col: '#fff08a', cd: 1.6, dmg: 22, count: 2, cnt: true, range: 1.8, reach: 14, desc: 'Lyn rammer tilfeldige fiender.',
    evo: { name: 'Overbelastning', passive: 'hell', dmg: 1.7, cnt: 4, range: 1.5, desc: 'Mange lyn, større skade.' } },
  ildkrans: { id: 'ildkrans', name: 'Brannorbitaler', type: 'orbit', icon: 'F', col: '#ff8a3c', cd: 0, dmg: 9, count: 2, cnt: true, range: 2.8, desc: 'Flammer går i bane rundt deg og brenner.',
    evo: { name: 'Soltrone', passive: 'fart', dmg: 1.8, cnt: 3, range: 1.35, desc: 'Større krans med kraftig brann.' } },
  solrune: { id: 'solrune', name: 'Solpuls', type: 'pulse', icon: 'R', col: '#ffd86a', cd: 1.5, dmg: 13, count: 1, range: 4.2, desc: 'Lyspuls som skader alle rundt deg.',
    evo: { name: 'Heliosglød', passive: 'regen', dmg: 1.8, range: 1.4, heal: 2, desc: 'Pulsen leger deg også.' } },
  ravn: { id: 'ravn', name: 'Missildroner', type: 'ravn', icon: 'V', col: '#9a8cc8', cd: 2.0, dmg: 14, count: 2, cnt: true, speed: 12, life: 2.6, desc: 'Missiler jager fiender på egen hånd.',
    evo: { name: 'Presisjonsmissiler', passive: 'smidighet', dmg: 1.6, cnt: 2, mark: true, desc: 'Merker fiender så de tar mer skade.' } },
  saks: { id: 'saks', name: 'Landmine', type: 'trap', icon: 'J', col: '#b9b0a0', cd: 3.0, dmg: 38, count: 1, range: 1.4, desc: 'Legger miner som sprenger og holder fiender fast.',
    evo: { name: 'Minefelt', passive: 'rustning', dmg: 1.8, cnt: 1, range: 1.9, desc: 'To miner om gangen, større sprengradius.' } },
};

export const PASSIVES = {
  styrke: { name: 'Styrke', desc: '+10 % skade per nivå', mod: (l, m) => { m.dmg += 0.10 * l; } },
  hurtighet: { name: 'Hurtighet', desc: '+8 % angrepsfart per nivå', mod: (l, m) => { m.as += 0.08 * l; } },
  rekkevidde: { name: 'Rekkevidde', desc: '+10 % område per nivå', mod: (l, m) => { m.area += 0.10 * l; } },
  fart: { name: 'Lette skritt', desc: '+6 % fart per nivå', mod: (l, m) => { m.speed += 0.06 * l; } },
  liv: { name: 'Livskraft', desc: '+12 % maks liv per nivå', mod: (l, m) => { m.hp += 0.12 * l; } },
  regen: { name: 'Nanoreparasjon', desc: '+0,5 liv per sekund per nivå', mod: (l, m) => { m.regen += 0.5 * l; } },
  magnet: { name: 'Magnetfelt', desc: '+30 % plukkradius per nivå', mod: (l, m) => { m.magnet += 0.30 * l; } },
  rustning: { name: 'Panserplater', desc: '+3 rustning per nivå', mod: (l, m) => { m.armor += 3 * l; } },
  hell: { name: 'Lykkesjetong', desc: '+4 % krittsjanse per nivå', mod: (l, m) => { m.crit += 0.04 * l; } },
  flerskudd: { name: 'Dobbeltskudd', desc: '+1 prosjektil på nivå 2 og 4', mod: (l, m) => { m.proj += Math.floor(l / 2); } },
  erfaring: { name: 'Dataanalyse', desc: '+10 % erfaring per nivå', mod: (l, m) => { m.xp += 0.10 * l; } },
  smidighet: { name: 'Smidighet', desc: '+5 % unnvikelse per nivå', mod: (l, m) => { m.dodge += 0.05 * l; } },
};

// r: radius, spd: m/s, hp, dmg: kontaktskade, xp, ai: oppførsel, from: sekunder, w: vekt, cap: maks samtidig
export const ENEMIES = {
  myling: { id: 'myling', name: 'Irrlys', r: 0.42, spd: 3.3, hp: 9, dmg: 4, xp: 1, ai: 'chase', from: 0, w: 10, scale: 1, col: '#b8c8c4' },
  draug: { id: 'draug', name: 'Bille', r: 0.55, spd: 2.5, hp: 32, dmg: 8, xp: 3, ai: 'chase', from: 20, w: 6, scale: 1, col: '#4a5a52' },
  jernvarg: { id: 'jernvarg', name: 'Lemurianer', r: 0.65, spd: 3.2, hp: 30, dmg: 11, xp: 4, ai: 'charger', from: 60, w: 3, scale: 1, col: '#4a4f58' },
  svartalv: { id: 'svartalv', name: 'Imp', r: 0.45, spd: 2.4, hp: 22, dmg: 8, xp: 4, ai: 'shooter', from: 90, w: 3, cap: 6, scale: 1, col: '#2a2145' },
  rotesopp: { id: 'rotesopp', name: 'Soppdyr', r: 0.5, spd: 3.6, hp: 18, dmg: 5, xp: 3, ai: 'bomber', from: 120, w: 3, scale: 1, col: '#b5472f' },
  vulture: { id: 'vulture', name: 'Alloy Vulture', r: 0.6, spd: 3.3, hp: 46, dmg: 9, xp: 6, ai: 'shooter', fly: true, from: 150, w: 2.2, cap: 6, scale: 1, col: '#6d7a8c' },
  bison: { id: 'bison', name: 'Bighorn Bison', r: 0.95, spd: 2.7, hp: 130, dmg: 17, xp: 10, ai: 'charger', from: 180, w: 1.6, cap: 8, scale: 1, col: '#8a5a35' },
  skogtroll: { id: 'skogtroll', name: 'Steingolem', r: 1.15, spd: 1.8, hp: 170, dmg: 22, xp: 16, ai: 'thrower', from: 210, w: 1, cap: 6, scale: 1, col: '#5b6b45' },
};
export const CHIEF = { id: 'hovding', name: 'Billedronning', model: 'draug', ai: 'chief', r: 1.0, spd: 2.2, hp: 1000, dmg: 22, xp: 60, scale: 1.8 };
export const BOSS = { id: 'angerboda', name: 'Steintitan', model: 'angerboda', r: 1.7, spd: 1.9, hp: 5200, dmg: 28, xp: 0, scale: 1 };

export const SMIA = {
  hp: { name: 'Herdet stål', desc: '+8 % maks liv', max: 5, cost: l => 40 + 35 * l, mod: (l, m) => { m.hp += 0.08 * l; } },
  dmg: { name: 'Skarp egg', desc: '+5 % skade', max: 5, cost: l => 50 + 45 * l, mod: (l, m) => { m.dmg += 0.05 * l; } },
  speed: { name: 'Lette støvler', desc: '+3 % fart', max: 5, cost: l => 40 + 30 * l, mod: (l, m) => { m.speed += 0.03 * l; } },
  xp: { name: 'Dataminne', desc: '+8 % erfaring', max: 5, cost: l => 45 + 40 * l, mod: (l, m) => { m.xp += 0.08 * l; } },
  magnet: { name: 'Magnetspole', desc: '+15 % plukkradius', max: 3, cost: l => 35 + 30 * l, mod: (l, m) => { m.magnet += 0.15 * l; } },
  revive: { name: 'Nødreaktor', desc: 'Gjenreis deg én gang per runde', max: 1, cost: () => 180, mod: (l, m) => { m.revive += l; } },
};

export const SAGAS = [
  { id: 'first', name: 'Første blod', desc: 'Drep 100 fiender totalt.', test: s => s.kills >= 100 },
  { id: 'ten', name: 'Ti minutter', desc: 'Overlev i 5 minutter.', test: s => s.bestTime >= 300 },
  { id: 'win', name: 'Titanens fall', desc: 'Beseir Steintitanen.', test: s => s.wins >= 1 },
];

export const xpToNext = n => Math.round(8 + 4 * n + 0.35 * n * n);
export const armorRed = r => r / (r + 30);
export const fscale = min => 1 + 0.08 * min;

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
  draupnir: { name: 'Ghor\'s Tome', rar: 0, desc: '+30 % sølv fra drepte fiender', mod: (n, m) => { m.silver += 0.30 * n; } },
  skaldeskrift: { name: 'Logbook Page', rar: 0, desc: '+8 % erfaring', mod: (n, m) => { m.xp += 0.08 * n; } },
  blodhorn: { name: 'Monster Tooth', rar: 1, desc: 'Drap har 6 % sjanse til å gi 4 % liv tilbake' },
  torsgnist: { name: 'Charged Perforator', rar: 1, desc: 'Kritiske treff sender lyn til 2 fiender i nærheten (40 % skade)' },
  frostrune: { name: 'Runald\'s Band', rar: 1, desc: 'Treff har 10 % sjanse til å fryse fienden' },
  brannmerke: { name: 'Kjaro Band', rar: 1, desc: 'Kritiske treff setter fienden i brann' },
  ravnefot: { name: 'Wax Quail', rar: 1, desc: '+6 % unnvikelse', mod: (n, m) => { m.dodge += 0.06 * n; } },
  skjoldbrudd: { name: 'Unstable Tesla Coil', rar: 1, desc: 'Når du blir truffet, støtes fiender bort og tar skade (maks hvert 2. sek)' },
  idunseple: { name: 'Fresh Meat', rar: 1, desc: 'Leger 15 % liv ved hvert nivå' },
  fenrisband: { name: 'Armor-Piercing Rounds', rar: 1, desc: '+25 % skade mot eliter og bosser', mod: (n, m) => { m.bossDmg += 0.25 * n; } },
  mjolnirskar: { name: 'Royal Capacitor', rar: 2, desc: 'Hvert 8. sekund slår lyn ned på 3 fiender (stor skade)' },
  helskyss: { name: 'Old Guillotine', rar: 2, desc: 'Vanlige fiender under 10 % liv dør på stedet' },
  gungnir: { name: 'Hyper-Threader', rar: 2, desc: '+1 prosjektil på alle våpen', mod: (n, m) => { m.proj += n; } },
  midgardskjell: { name: 'Titanic Knurl', rar: 2, desc: '+6 rustning og +10 % maks liv', mod: (n, m) => { m.armor += 6 * n; m.hp += 0.10 * n; } },
  brisingamen: { name: 'Pulse Amplifier', rar: 2, desc: '+20 % område på våpen og ferdigheter', mod: (n, m) => { m.area += 0.20 * n; } },
  valkyrjevinger: { name: 'H3AD-5T v2', rar: 2, desc: 'Dash lader 35 % raskere og etterlater lynglimt', mod: (n, m) => { m.dashCd += 0.35 * n; } },
  odinsoye: { name: 'Laser Scope', rar: 3, desc: '+15 % krittsjanse. Kritiske treff gjør 3x skade i stedet for 2x', uniq: true, mod: (n, m) => { m.crit += 0.15; m.critMul += 1; } },
  yggdrasilsfro: { name: 'Dio\'s Best Friend', rar: 3, desc: '+25 % maks liv, +1 liv per sekund og gjenreis deg én gang', uniq: true, mod: (n, m) => { m.hp += 0.25; m.regen += 1; m.revive += 1; } },
  ragnarokhorn: { name: 'Genesis Loop', rar: 3, desc: 'Hvert 25. drap lager en eksplosjon rundt deg som svir fiender', uniq: true },
  // ---- vanlige: statiske tillegg (inspirert av Brotato, Vampire Survivors og Megabonk) ----
  slipestein: { name: 'Soldier\'s Syringe', rar: 0, desc: '+10 % angrepsfart', mod: (n, m) => { m.as += 0.10 * n; } },
  jotunblod: { name: 'Oddly-shaped Opal', rar: 0, desc: '+12 % størrelse på våpen og ferdigheter', mod: (n, m) => { m.area += 0.12 * n; } },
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
  runekast: { name: 'Recycler', rar: 1, desc: '+2 bytter og +1 forbud ved nivåvalg', on: G => { G.rerolls += 2; G.banish += 1; } },
  skarpspiss: { name: 'Shuriken', rar: 1, desc: 'Prosjektiler går gjennom +1 fiende og flyr 10 % raskere', mod: (n, m) => { m.pierce += n; m.pspd += 0.10 * n; } },
  // ---- episke ----
  megingjord: { name: 'Brilliant Behemoth', rar: 2, desc: 'Eksplosive slag: +30 % skade og +15 % størrelse', mod: (n, m) => { m.dmg += 0.30 * n; m.area += 0.15 * n; } },
  huginmunin: { name: 'Sniper Scope', rar: 2, desc: 'Sikter nøye: prosjektiler går gjennom +2 fiender og flyr 25 % raskere', mod: (n, m) => { m.pierce += 2 * n; m.pspd += 0.25 * n; } },
  sleipnirshov: { name: 'Paul\'s Goat Hoof', rar: 2, desc: '+25 % fart og dash lader 30 % raskere', mod: (n, m) => { m.speed += 0.25 * n; m.dashCd += 0.30 * n; } },
  bragisharpe: { name: 'Fuel Cell', rar: 2, desc: '+50 % skade på ferdigheter og -20 % nedkjøling', mod: (n, m) => { m.skillDmg += 0.50 * n; m.skillCd += 0.20 * n; } },
  spinnerokk: { name: 'Benthic Bloom', rar: 2, desc: '+25 % flaks og +1 bytte', mod: (n, m) => { m.luck += 0.25 * n; }, on: G => { G.rerolls += 1; } },
  helskalle: { name: 'Shaped Glass', rar: 2, desc: 'Forbannet: fiender får +20 % liv, +12 % fart og kommer 20 % oftere, men gir +20 % sølv og +16 % erfaring', mod: (n, m) => { m.curse += 0.20 * n; } },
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
  { id: 'tre', name: 'Trekiste', cost: 10, w: [0.70, 0.26, 0.04, 0], pick: 1 },
  { id: 'jern', name: 'Jernkiste', cost: 22, w: [0.30, 0.45, 0.22, 0.03], pick: 1 },
  { id: 'gull', name: 'Gullkiste', cost: 38, w: [0, 0.30, 0.50, 0.20], pick: 3 },
];

// ---------- altere ----------
export const SHRINES = {
  blod: { name: 'Blodkapsel', col: '#d8433c', desc: 'Ofre 30 % av livet for sølv. Krever over 50 % liv.' },
  lykke: { name: 'Sjanseskrin', col: '#ffd86a', desc: 'Betal sølv og prøv lykken: 45 % sjanse for en gjenstand. Tre forsøk.' },
  kamp: { name: 'Kampskrin', col: '#ff8a3c', desc: 'Kall på fire elitefiender. Beseir dem for en jernkiste.' },
  visdom: { name: 'Kunnskapsskrin', col: '#6fd4ff', desc: 'Betal sølv og få et nivå umiddelbart.' },
  dgun: { name: 'Ødelagt Gunner Drone', col: '#ffd24a', drone: 'gun', cost: 12, desc: 'Reparer en drone som skyter nærmeste fiende. Maks 6 droner.' },
  dheal: { name: 'Ødelagt Healing Drone', col: '#46e07a', drone: 'heal', cost: 14, desc: 'Reparer en drone som leger deg jevnlig. Maks 6 droner.' },
  dmis: { name: 'Ødelagt Missile Drone', col: '#ff7a5a', drone: 'mis', cost: 20, desc: 'Reparer en drone som skyter missiler med sprengkraft. Maks 6 droner.' },
  dinc: { name: 'Ødelagt Incinerator Drone', col: '#ffb040', drone: 'inc', cost: 26, desc: 'Reparer en drone som brenner alt nær seg. Maks 6 droner.' },
};

// ---------- eliteegenskaper ----------
export const AFFIXES = {
  brann: { name: 'Brennende', col: '#ff6a2a', hp: 1.0, desc: 'Setter gulvet i brann' },
  is: { name: 'Frossen', col: '#7fd8ff', hp: 1.2, desc: 'Bremser deg i nærheten' },
  lyn: { name: 'Lynende', col: '#f2e65a', hp: 0.9, desc: 'Kaller lyn ned på deg' },
  jern: { name: 'Herdet', col: '#b8bcc8', hp: 1.6, desc: 'Tåler mye mer, går tregere' },
};

// ---------- pakter (frivillige vansker, mer datakjerner) ----------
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
