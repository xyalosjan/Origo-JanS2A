// Alle spilldata for Fimbulnatt. Norske tekster samlet her og i ui/ui.js.
export const WORLD_R = 85;

export const HEROES = {
  asa: {
    id: 'asa', name: 'Åsa Jernmo', cls: 'Skjoldmøy', hp: 140, armor: 6, speed: 5.0, weapon: 'sverd', crit: 0.05, taken: 0.92,
    desc: 'Tung og tålmodig. Tåler mye og slår i brede buer.',
    lore: 'Åsa vokste opp på en gård ved Jernskogens rand. Da vinteren aldri tok slutt, tok hun skjoldet ned fra veggen.',
    trait: 'Skjoldmøy: tar 8 % mindre skade fra alt.',
    skills: {
      q: { name: 'Skjoldsmell', cd: 9, kind: 'nova', r: 5, dmg: 34, stun: 1.3, desc: 'Slår skjoldet i bakken. Skade og lamming rundt deg.' },
      e: { name: 'Kamprop', cd: 16, kind: 'buff', dur: 6, as: 0.4, spd: 0.15, desc: '6 sek: +40 % angrepsfart og +15 % fart.' },
      r: { name: 'Valkyrjens dom', kind: 'nova', r: 9, dmg: 150, stun: 1.5, heal: 0.25, desc: 'Enorm sjokkbølge. Gjenvinner 25 % liv.' },
    },
  },
  eirik: {
    id: 'eirik', name: 'Eirik Skogvokter', cls: 'Jeger', hp: 105, armor: 1, speed: 5.7, weapon: 'bue', crit: 0.15, taken: 1,
    desc: 'Rask og skjør. Dreper på avstand og holder seg i bevegelse.',
    lore: 'Eirik kjenner hver sti i Jernskogen. Han vet også hva som lever mellom trærne når lysene slukner.',
    trait: 'Jeger: +10 % ekstra krittsjanse og rask dash.',
    skills: {
      q: { name: 'Piltorden', cd: 8, kind: 'volley', n: 14, dmg: 22, desc: 'Sender en ring av piler ut fra deg.' },
      e: { name: 'Skogsløp', cd: 14, kind: 'buff', dur: 4, as: 0, spd: 0.45, resetDash: true, desc: '4 sek: +45 % fart og dash nullstilles.' },
      r: { name: 'Villjakt', kind: 'hunt', dur: 7, r: 16, desc: 'Merker alle fiender i nærheten. 7 sek: dobbel angrepsfart.' },
    },
  },
};

// type: arc | proj | frost | lyn | orbit | pulse | ravn | trap
export const WEAPONS = {
  sverd: { id: 'sverd', name: 'Langsverd', type: 'arc', icon: 'S', col: '#cfd8e3', cd: 1.0, dmg: 16, range: 3.4, arc: 2.0, kb: 4, count: 1, desc: 'Sveiper i en bred bue foran deg.',
    evo: { name: 'Gram', passive: 'styrke', dmg: 2.0, range: 1.3, wave: true, desc: 'Sverdet sender også en bølge av lys.' } },
  oks: { id: 'oks', name: 'Tveegget øks', type: 'arc', icon: 'Ø', col: '#e0a15a', cd: 1.3, dmg: 20, range: 3.0, arc: 1.7, both: true, kb: 5, count: 1, desc: 'Hugger foran og bak deg samtidig.',
    evo: { name: 'Blodørn', passive: 'liv', dmg: 1.9, range: 1.25, bleed: true, desc: 'Gir blødning og stjeler liv.' } },
  bue: { id: 'bue', name: 'Jaktbue', type: 'proj', icon: 'B', col: '#a7d18a', cd: 0.8, dmg: 14, count: 2, cnt: true, speed: 24, life: 0.9, pierce: 1, desc: 'Skyter piler mot nærmeste fiende.',
    evo: { name: 'Stormbue', passive: 'hurtighet', dmg: 1.7, cnt: 2, pierce: 3, desc: 'Flere piler som går gjennom fiender.' } },
  kniv: { id: 'kniv', name: 'Kastekniver', type: 'proj', icon: 'K', col: '#d7dbe0', cd: 0.7, dmg: 7, count: 3, cnt: true, speed: 18, life: 0.6, pierce: 0, spread: 0.35, desc: 'Vifte av kniver i siktretningen.',
    evo: { name: 'Tusenegg', passive: 'flerskudd', dmg: 1.5, cnt: 5, spread: 0.7, desc: 'En storm av kniver.' } },
  isbolt: { id: 'isbolt', name: 'Isbolt', type: 'frost', icon: 'I', col: '#8fd8ff', cd: 1.8, dmg: 20, count: 1, cnt: true, speed: 11, life: 1.6, range: 2.4, desc: 'Eksploderer og bremser fiender.',
    evo: { name: 'Hrimspyd', passive: 'rekkevidde', dmg: 1.8, cnt: 2, range: 1.4, freeze: true, desc: 'Fryser fiender helt.' } },
  lyn: { id: 'lyn', name: 'Lynrune', type: 'lyn', icon: 'L', col: '#fff08a', cd: 1.6, dmg: 22, count: 2, cnt: true, range: 1.8, reach: 14, desc: 'Lyn rammer tilfeldige fiender.',
    evo: { name: 'Tors vrede', passive: 'hell', dmg: 1.7, cnt: 4, range: 1.5, desc: 'Mange lyn, større skade.' } },
  ildkrans: { id: 'ildkrans', name: 'Ildkrans', type: 'orbit', icon: 'F', col: '#ff8a3c', cd: 0, dmg: 9, count: 2, cnt: true, range: 2.8, desc: 'Flammer går i bane rundt deg og brenner.',
    evo: { name: 'Surts krone', passive: 'fart', dmg: 1.8, cnt: 3, range: 1.35, desc: 'Større krans med kraftig brann.' } },
  solrune: { id: 'solrune', name: 'Solrune', type: 'pulse', icon: 'R', col: '#ffd86a', cd: 1.5, dmg: 13, count: 1, range: 4.2, desc: 'Lyspuls som skader alle rundt deg.',
    evo: { name: 'Balders glød', passive: 'regen', dmg: 1.8, range: 1.4, heal: 2, desc: 'Pulsen leger deg også.' } },
  ravn: { id: 'ravn', name: 'Ravner', type: 'ravn', icon: 'V', col: '#9a8cc8', cd: 2.0, dmg: 14, count: 2, cnt: true, speed: 12, life: 2.6, desc: 'Ravner jager fiender på egen hånd.',
    evo: { name: 'Odins øyne', passive: 'smidighet', dmg: 1.6, cnt: 2, mark: true, desc: 'Merker fiender så de tar mer skade.' } },
  saks: { id: 'saks', name: 'Bjørnesaks', type: 'trap', icon: 'J', col: '#b9b0a0', cd: 3.0, dmg: 38, count: 1, range: 1.4, desc: 'Legger feller som holder fiender fast.',
    evo: { name: 'Jernskog', passive: 'rustning', dmg: 1.8, cnt: 1, range: 1.9, desc: 'To feller om gangen, piggene sprer seg.' } },
};

export const PASSIVES = {
  styrke: { name: 'Styrke', desc: '+10 % skade per nivå', mod: (l, m) => { m.dmg += 0.10 * l; } },
  hurtighet: { name: 'Hurtighet', desc: '+8 % angrepsfart per nivå', mod: (l, m) => { m.as += 0.08 * l; } },
  rekkevidde: { name: 'Rekkevidde', desc: '+10 % område per nivå', mod: (l, m) => { m.area += 0.10 * l; } },
  fart: { name: 'Lette skritt', desc: '+6 % fart per nivå', mod: (l, m) => { m.speed += 0.06 * l; } },
  liv: { name: 'Livskraft', desc: '+12 % maks liv per nivå', mod: (l, m) => { m.hp += 0.12 * l; } },
  regen: { name: 'Hel-rune', desc: '+0,5 liv per sekund per nivå', mod: (l, m) => { m.regen += 0.5 * l; } },
  magnet: { name: 'Magnetstein', desc: '+30 % plukkradius per nivå', mod: (l, m) => { m.magnet += 0.30 * l; } },
  rustning: { name: 'Ringbrynje', desc: '+3 rustning per nivå', mod: (l, m) => { m.armor += 3 * l; } },
  hell: { name: 'Lykkestein', desc: '+4 % krittsjanse per nivå', mod: (l, m) => { m.crit += 0.04 * l; } },
  flerskudd: { name: 'Dobbeltskudd', desc: '+1 prosjektil på nivå 2 og 4', mod: (l, m) => { m.proj += Math.floor(l / 2); } },
  erfaring: { name: 'Skaldens ord', desc: '+10 % erfaring per nivå', mod: (l, m) => { m.xp += 0.10 * l; } },
  smidighet: { name: 'Smidighet', desc: '+5 % unnvikelse per nivå', mod: (l, m) => { m.dodge += 0.05 * l; } },
};

// r: radius, spd: m/s, hp, dmg: kontaktskade, xp, ai: oppførsel, from: sekunder, w: vekt, cap: maks samtidig
export const ENEMIES = {
  myling: { id: 'myling', name: 'Myling', r: 0.42, spd: 3.3, hp: 9, dmg: 4, xp: 1, ai: 'chase', from: 0, w: 10, scale: 1, col: '#b8c8c4' },
  draug: { id: 'draug', name: 'Draug', r: 0.55, spd: 2.5, hp: 32, dmg: 8, xp: 3, ai: 'chase', from: 20, w: 6, scale: 1, col: '#4a5a52' },
  jernvarg: { id: 'jernvarg', name: 'Jernvarg', r: 0.65, spd: 3.2, hp: 30, dmg: 11, xp: 4, ai: 'charger', from: 60, w: 3, scale: 1, col: '#4a4f58' },
  svartalv: { id: 'svartalv', name: 'Svartalv', r: 0.45, spd: 2.4, hp: 22, dmg: 8, xp: 4, ai: 'shooter', from: 90, w: 3, cap: 6, scale: 1, col: '#2a2145' },
  rotesopp: { id: 'rotesopp', name: 'Råtesopp', r: 0.5, spd: 3.6, hp: 18, dmg: 5, xp: 3, ai: 'bomber', from: 120, w: 3, scale: 1, col: '#b5472f' },
  skogtroll: { id: 'skogtroll', name: 'Skogtroll', r: 1.15, spd: 1.8, hp: 170, dmg: 22, xp: 16, ai: 'thrower', from: 210, w: 1, cap: 6, scale: 1, col: '#5b6b45' },
};
export const CHIEF = { id: 'hovding', name: 'Draugehøvding', model: 'draug', ai: 'chief', r: 1.0, spd: 2.2, hp: 1000, dmg: 22, xp: 60, scale: 1.8 };
export const BOSS = { id: 'angerboda', name: 'Angerboda', model: 'angerboda', r: 1.7, spd: 1.9, hp: 5200, dmg: 28, xp: 0, scale: 1 };

export const SMIA = {
  hp: { name: 'Herdet stål', desc: '+8 % maks liv', max: 5, cost: l => 40 + 35 * l, mod: (l, m) => { m.hp += 0.08 * l; } },
  dmg: { name: 'Skarp egg', desc: '+5 % skade', max: 5, cost: l => 50 + 45 * l, mod: (l, m) => { m.dmg += 0.05 * l; } },
  speed: { name: 'Lette støvler', desc: '+3 % fart', max: 5, cost: l => 40 + 30 * l, mod: (l, m) => { m.speed += 0.03 * l; } },
  xp: { name: 'Runesteinen', desc: '+8 % erfaring', max: 5, cost: l => 45 + 40 * l, mod: (l, m) => { m.xp += 0.08 * l; } },
  magnet: { name: 'Jernmagnet', desc: '+15 % plukkradius', max: 3, cost: l => 35 + 30 * l, mod: (l, m) => { m.magnet += 0.15 * l; } },
  revive: { name: 'Valhallsegl', desc: 'Gjenreis deg én gang per runde', max: 1, cost: () => 180, mod: (l, m) => { m.revive += l; } },
};

export const SAGAS = [
  { id: 'first', name: 'Første blod', desc: 'Drep 100 fiender totalt.', test: s => s.kills >= 100 },
  { id: 'ten', name: 'Ti minutter', desc: 'Overlev i 5 minutter.', test: s => s.bestTime >= 300 },
  { id: 'win', name: 'Angerbodas fall', desc: 'Beseir Angerboda.', test: s => s.wins >= 1 },
];

export const xpToNext = n => Math.round(8 + 4 * n + 0.35 * n * n);
export const armorRed = r => r / (r + 30);
export const fscale = min => 1 + 0.08 * min;
