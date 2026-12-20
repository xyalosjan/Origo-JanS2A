// Overlevende (inspirert av og tilpasset Risk of Rain 2). Tall er tilnærmet vanlig RoR2-nivå, ikke eksakte.
// skills: [primær (LMB), sekundær (RMB), utility (Shift), special (R)]. dmg er faktor av grunnskade.
// body: kroppsmodell (asa=sverd/rustning, eirik=skytter), prop: hva som holdes, tint: fargetone på modellen.
export const SURVIVORS = {
  commando: {
    id: 'commando', name: 'Commando', sub: 'Fallskjermsoldat', body: 'corsair', prop: 'gun', tint: '#9aa6ff', scale: 0.92, wpn: 'rifle', paint: {acc:'#3f6ad8',cloth:'#242c44'}, gear: [{k:'helmet',c:'#3a5cc0'},{k:'visor'},{k:'backpack',c:'#2c3a60'}],
    hp: 110, hpL: 33, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'En allsidig soldat med to raske pistoler. Enkel å lære, vanskelig å mestre.',
    skills: [
      { n: 'Double Tap', d: 'Skyter to raske skudd for 100 % skade hver.', k: 'shot', cd: 0.2, cnt: 2, gap: 0.09, dmg: 1, spd: 90, life: 0.8, col: '#ffe9a0', hold: true },
      { n: 'Phase Round', d: 'Gjennomtrengende kule for 230 % skade.', k: 'shot', cd: 3, cnt: 1, dmg: 2.3, spd: 70, life: 1.2, pierce: 99, size: 0.5, col: '#ffd060', kb: 4 },
      { n: 'Tactical Dive', d: 'Rull fremover. Uskadelig under rullen.', k: 'dash', cd: 4, dist: 9, t: 0.28, inv: 0.4, roll: true },
      { n: 'Suppressive Fire', d: 'Skyter 6 raske kuler for 100 % hver, med bedøvelse.', k: 'shot', cd: 9, cnt: 6, gap: 0.12, dmg: 1, spd: 90, life: 0.8, col: '#ffffff', stun: 0.4 },
    ],
    unlock: null,
  },
  huntress: {
    id: 'huntress', name: 'Huntress', sub: 'Jeger i skyene', body: 'corsair', prop: 'bow', tint: '#ff9ac8', scale: 0.9, wpn: 'bow', paint: {acc:'#e0589c',cloth:'#38243c'}, gear: [{k:'hood',c:'#4a2c58'},{k:'antenna',c:'#e0589c'}],
    hp: 90, hpL: 27, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'Rask og presis. Løper mens hun skyter, og svever kort gjennom lufta.',
    skills: [
      { n: 'Strafe', d: 'Auto-sikter på nærmeste fiende. Løper mens hun skyter. 160 % skade.', k: 'shot', cd: 0.4, cnt: 1, dmg: 1.6, spd: 60, life: 1.0, col: '#ffc0e0', hold: true, auto: true, strafe: true },
      { n: 'Laser Glaive', d: 'Kast en glaive som spretter mellom opptil 6 fiender. 250 % skade.', k: 'glaive', cd: 4, dmg: 2.5, bounces: 6, r: 22, col: '#ff7ab4' },
      { n: 'Blink', d: 'Teleporter deg en kort avstand.', k: 'blink', cd: 5, dist: 18, stocks: 1 },
      { n: 'Arrow Rain', d: 'Marker et område. Pilregn for 400 % skade per sekund i 3 sekunder.', k: 'zone', cd: 10, dmg: 4, r: 8, dur: 3, tick: 0.25, col: '#ffe0f0' },
    ],
    unlock: null,
  },
  bandit: {
    id: 'bandit', name: 'Bandit', sub: 'Snikende leiemorder', body: 'corsair', prop: 'gun', tint: '#c8a070', scale: 0.92, wpn: 'revolver', paint: {acc:'#b08850',cloth:'#3c3022'}, gear: [{k:'brim',c:'#3a2c20'}],
    hp: 110, hpL: 33, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'Slår hardt og forsvinner i røyk. Kritiske treff gir blødning.',
    skills: [
      { n: 'Burst', d: 'Skyter hagle for 5 x 100 % skade.', k: 'shot', cd: 0.6, cnt: 5, spread: 0.07, dmg: 1, spd: 80, life: 0.35, col: '#ffe0b0', hold: true },
      { n: 'Blast', d: 'Presist skudd for 360 % skade med høy kritisk sjanse.', k: 'shot', cd: 3, cnt: 1, dmg: 3.6, spd: 100, life: 1.2, col: '#fff2d0', crit: 0.4, bleed: true },
      { n: 'Smoke Bomb', d: 'Skjul deg i røyk. Bedøver fiender i nærheten og øker bevegelsen.', k: 'smoke', cd: 8, r: 10, dmg: 2, dur: 3, stun: 1 },
      { n: 'Lights Out', d: 'Presisjonsskudd for 600 % skade. Nullstilles ved drap.', k: 'snipe', cd: 6, dmg: 6, col: '#ff4040', reset: true },
    ],
    unlock: { id: 'bandit', ror: 'Warrior: nå og fullfør tredje teleporterhendelse uten å dø', fn: 'Fullfør 3 teleporterhendelser i én kjøring uten å dø', t: 'tpRun3' },
  },
  mult: {
    id: 'mult', name: 'MUL-T', sub: 'Tung lastrobot', body: 'corsair', prop: 'gun', tint: '#e8b040', scale: 1.06, wpn: 'cannon', bulk: 1.22, paint: {acc:'#e8a830',cloth:'#34363c'}, gear: [{k:'helmet',c:'#e8a830'},{k:'pauldrons',c:'#e8a830'},{k:'tanks',c:'#444a52'}],
    hp: 200, hpL: 60, dmg: 11, dmgL: 2.2, regen: 1, regenL: 0.2, speed: 7, armor: 12, jumps: 1,
    lore: 'Bygget for å løfte kasser, brukt til å knuse ting. Seig og kraftig.',
    skills: [
      { n: 'Auto-Nailgun', d: 'Skyter spiker for 100 % skade. Fyrer raskere og raskere.', k: 'shot', cd: 0.15, cnt: 1, dmg: 1, spd: 70, life: 0.8, col: '#d8d8d8', hold: true, spread: 0.03 },
      { n: 'Rebar Puncher', d: 'Slag av en jernstang for 360 % skade. Gjennomtrenger.', k: 'shot', cd: 2, cnt: 1, dmg: 3.6, spd: 80, life: 1, pierce: 99, size: 0.6, col: '#ffb860', kb: 6 },
      { n: 'Transport Mode', d: 'Forvandler deg til en rullende kanonkule. Dobbelt fart og kroppsskade.', k: 'rush', cd: 6, dur: 2.4, speedMul: 2.2, dmg: 3, r: 3.2 },
      { n: 'Power Mode', d: 'Overlad. 50 % raskere skyting og 40 % raskere bevegelse i 6 sekunder.', k: 'buff', cd: 12, dur: 6, as: 0.5, speed: 0.4, armor: 10 },
    ],
    unlock: { id: 'mult', ror: 'Verified: fullfør første teleporterhendelse 5 ganger', fn: 'Fullfør 5 teleporterhendelser totalt', t: 'tpTotal5' },
  },
  engi: {
    id: 'engi', name: 'Engineer', sub: 'Feltingeniør', body: 'corsair', prop: 'gun', tint: '#f0c060', scale: 0.9, wpn: 'blaster', paint: {acc:'#e8b84a',cloth:'#3a3a2c'}, gear: [{k:'helmet',c:'#e8b84a'},{k:'visor'},{k:'backpack',c:'#4a4a3a'}],
    hp: 130, hpL: 39, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'Bygger sin egen seier. Miner, skjold og en automatisk tårnkanon.',
    skills: [
      { n: 'Bouncing Grenades', d: 'Kast tre granater som spretter. 3 x 100 % skade.', k: 'proj', cd: 0.5, cnt: 3, spread: 0.12, dmg: 1, spd: 28, grav: 24, bounce: true, r: 3, col: '#c0d870', hold: true },
      { n: 'Pressure Mines', d: 'Legg ut miner som detonerer nær fiender. 300 % skade.', k: 'mine', cd: 2, stocks: 4, dmg: 3, r: 5, col: '#ffd060' },
      { n: 'Bubble Shield', d: 'Reis en kuppel som stopper alle fiendens prosjektiler.', k: 'dome', cd: 14, r: 8, dur: 12 },
      { n: 'TR12 Gauss Auto-Turret', d: 'Plasser et tårn som skyter automatisk. 100 % skade, flere kuler per sekund.', k: 'turret', cd: 20, dur: 60, dmg: 1.2, rate: 6, hpMul: 4 },
    ],
    unlock: { id: 'engi', ror: 'Engineering Perfection: fullfør 30 baner', fn: 'Fullfør 30 baner totalt', t: 'stages30' },
  },
  arti: {
    id: 'arti', name: 'Artificer', sub: 'Flytende magiker', body: 'nun', prop: 'bow', tint: '#a0e8ff', scale: 0.92, wpn: 'orb', paint: {cloth:'#5a78c0'}, gear: [{k:'halo'}],
    hp: 110, hpL: 33, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1, hover: true,
    lore: 'Svever, brenner og fryser. Skjør, men dødelig på avstand.',
    skills: [
      { n: 'Flame Bolt', d: 'Ildkule for 280 % skade som setter fiender i brann.', k: 'proj', cd: 0.7, cnt: 1, dmg: 2.8, spd: 50, grav: 0, r: 0, col: '#ff8a30', burn: true, hold: true },
      { n: 'Charged Nano-Bomb', d: 'Hold for å lade en eksploderende nanobombe. 400-1200 % skade.', k: 'proj', cd: 3, cnt: 1, dmg: 4, spd: 30, grav: 0, r: 7, col: '#70e0ff', charge: 1.2, chargeMul: 3 },
      { n: 'Snapfreeze', d: 'Frys alle fiender i et område. 200 % skade.', k: 'zone', cd: 8, dmg: 2, r: 7, dur: 0.2, tick: 0.2, freeze: 2, aim: true, col: '#b8f0ff' },
      { n: 'Flamethrower', d: 'Hold for å brenne fiender foran deg. 2000 % skade per sekund.', k: 'channel', cd: 8, dur: 2, dmg: 20, tick: 0.1, r: 12, ang: 0.45, col: '#ff6a20' },
    ],
    unlock: { id: 'arti', ror: 'Pause.: befri overlevende fra tiden', fn: 'Nå Sky Meadow', t: 'reachSky' },
  },
  merc: {
    id: 'merc', name: 'Mercenary', sub: 'Sverdmester', body: 'nun', prop: 'blade', tint: '#9ae0e0', scale: 0.94, wpn: 'blade', paint: {cloth:'#245a5a'}, gear: [{k:'hood',c:'#1c4a4a'},{k:'visor'}],
    hp: 110, hpL: 33, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 20, jumps: 1,
    lore: 'Hurtigsveivende sverdkriger. Hopper mellom fiender og kappes mot tiden.',
    skills: [
      { n: 'Laser Sword', d: 'Tre raske sverdslag for 130 % skade.', k: 'melee', cd: 0.35, dmg: 1.3, r: 4.2, ang: 1.6, hold: true, combo: 3, kb: 3 },
      { n: 'Whirlwind', d: 'Spinn rundt deg selv. 300 % skade.', k: 'nova', cd: 2, dmg: 3, r: 5, kb: 6, vfx: 'whirl' },
      { n: 'Blinding Assault', d: 'Stup mot en fiende og slå gjennom dem. To lading.', k: 'dash', cd: 2, dist: 13, t: 0.18, dmg: 1.5, r: 3, inv: 0.2, stocks: 2, hit: true },
      { n: 'Eviscerate', d: 'Hopp mot nærmeste fiende og hogg gjentatte ganger. 1100 % total skade.', k: 'evis', cd: 6, dmg: 1.1, hits: 8, r: 18 },
    ],
    unlock: { id: 'merc', ror: 'True Respite: utrydd overlevende ved obelisken', fn: 'Åpen fra start (beholder Åsa)', t: 'free' },
  },
  rex: {
    id: 'rex', name: 'REX', sub: 'Plantemaskin', body: 'corsair', prop: 'gun', tint: '#68b848', scale: 1.0, wpn: 'blaster', bulk: 1.15, paint: {acc:'#5ab040',cloth:'#2a3a22'}, gear: [{k:'horns',c:'#4a8a30'},{k:'pauldrons',c:'#3a7a2c'},{k:'backpack',c:'#2a4a22'}],
    hp: 130, hpL: 39, dmg: 14, dmgL: 2.8, regen: 1, regenL: 0.2, speed: 7, armor: 20, jumps: 1,
    lore: 'Blomstrende robot som ofrer litt av seg selv for å drepe og helbrede.',
    skills: [
      { n: 'Bramble Volley', d: 'Skyter torner for 3 x 100 % skade. Koster litt av livet ditt.', k: 'shot', cd: 0.5, cnt: 3, spread: 0.04, gap: 0.05, dmg: 1, spd: 55, life: 0.8, col: '#a0e060', selfCost: 0.015, hold: true },
      { n: 'DIRECTIVE: Inject', d: 'Plantefrø som suger liv fra fiender og helbreder deg. 350 % skade.', k: 'proj', cd: 3, dmg: 3.5, spd: 40, grav: 0, r: 4, col: '#80ff80', heal: 0.5, selfCost: 0.1 },
      { n: 'Tangling Growth', d: 'Plant en rankefelle som fester og skader fiender.', k: 'zone', cd: 8, dmg: 1.5, r: 7, dur: 4, tick: 0.5, root: 1, aim: true, col: '#60c040' },
      { n: 'Drill Blast', d: 'Bor en skarp stråle gjennom alle fiender foran deg. 1000 % skade.', k: 'snipe', cd: 8, dmg: 10, col: '#c0ff80', width: 3, pierce: true },
    ],
    unlock: { id: 'rex', ror: 'Power Plant: samle kraft fra planeten', fn: 'Fullfør 12 teleporterhendelser totalt', t: 'tpTotal12' },
  },
  loader: {
    id: 'loader', name: 'Loader', sub: 'Mekanisk grappler', body: 'corsair', prop: 'none', tint: '#ffcf50', scale: 1.04, bulk: 1.2, paint: {acc:'#f0c040',cloth:'#38383e'}, gear: [{k:'helmet',c:'#f0c040'},{k:'pauldrons',c:'#f0c040'},{k:'fist',c:'#f0c040'}],
    hp: 160, hpL: 48, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 20, jumps: 1, grapple: true,
    lore: 'Svinger seg mellom steder med en vinsj og slår som en lastebil.',
    skills: [
      { n: 'Knuckleboom', d: 'Raske slag for 320 % skade. Hold for å fortsette.', k: 'melee', cd: 0.45, dmg: 3.2, r: 3.6, ang: 1.4, hold: true, combo: 2, kb: 5 },
      { n: 'Grapple Fist', d: 'Skyt en krok. Svinger deg til punktet, eller trekker fiender mot deg.', k: 'hook', cd: 4, dist: 50, dmg: 3.2 },
      { n: 'Charged Gauntlet', d: 'Hold for å lade et enormt slag: 600-2100 % skade.', k: 'melee', cd: 5, dmg: 6, r: 5, ang: 1.2, charge: 1.2, chargeMul: 3.5, kb: 14 },
      { n: 'Thunderslam', d: 'Dunk i bakken. 2000 % skade i sirkel. Fall raskere for mer skade.', k: 'slam', cd: 8, dmg: 20, r: 12 },
    ],
    unlock: { id: 'loader', ror: 'Guidance Offline: beseir vokteren i Siren\u2019s Call', fn: 'Fullfør Siren\u2019s Call', t: 'clearSiren' },
  },
  acrid: {
    id: 'acrid', name: 'Acrid', sub: 'Giftig bestie', body: 'nun', prop: 'none', tint: '#78a828', scale: 1.04, bulk: 1.1, paint: {cloth:'#4c6a1c'}, gear: [{k:'horns',c:'#6a8a28'}],
    hp: 160, hpL: 48, dmg: 15, dmgL: 3, regen: 1, regenL: 0.2, speed: 7, armor: 20, jumps: 1, claws: true,
    lore: 'Et glefsende dyr som sprer sykdom. Setter fiender i gift og lar det spre seg.',
    skills: [
      { n: 'Vicious Wounds', d: 'Slå med klørne for 200 % skade. Tredje slag gir blødning.', k: 'melee', cd: 0.5, dmg: 2, r: 3.8, ang: 1.5, hold: true, combo: 3, bleed: true, kb: 2 },
      { n: 'Neurotoxin', d: 'Spytt gift for 200 % skade.', k: 'proj', cd: 1.2, dmg: 2, spd: 40, grav: 8, r: 2.5, col: '#98d040', poison: true },
      { n: 'Caustic Leap', d: 'Hopp høyt. Lander du på bakken, etterlater du giftig sump.', k: 'leap', cd: 5, dist: 22, vy: 15, dmg: 2, r: 6 },
      { n: 'Epidemic', d: 'Slipp løs en sykdom som sprer seg mellom nære fiender. 100 % per 0,5 sek.', k: 'epidemic', cd: 10, dmg: 1, r: 18, dur: 4, tick: 0.5, ang: 3.2, col: '#98d040' },
    ],
    unlock: { id: 'acrid', ror: '...To Be Left Alone: stabiliser en celle i Void Fields', fn: 'Fullfør Void Fields', t: 'clearVoid' },
  },
  captain: {
    id: 'captain', name: 'Captain', sub: 'Orbital taktiker', body: 'nun', prop: 'gun', tint: '#5a6ac8', scale: 0.96, wpn: 'rifle', paint: {cloth:'#26306a'}, gear: [{k:'brim',c:'#222a58'},{k:'pauldrons',c:'#3a4aa0'}],
    hp: 110, hpL: 33, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'Befaler luftstøtte og elektriske våpen. Ser etter folk å hjelpe, og noen å sprenge.',
    skills: [
      { n: 'Vulcan Shotgun', d: 'Skyter 8 hagleskudd for 80 % skade hver.', k: 'shot', cd: 0.5, cnt: 8, spread: 0.1, dmg: 0.8, spd: 80, life: 0.4, col: '#f0f0ff', hold: true },
      { n: 'Power Tazer', d: 'Skyt en elektrisk kule for 200 % skade som bedøver i kort tid.', k: 'proj', cd: 3, dmg: 2, spd: 40, grav: 0, r: 5, col: '#80d0ff', stun: 1 },
      { n: 'Orbital Probe', d: 'Kall en orbital sonde i et område. 500 % skade.', k: 'strike', cd: 10, dmg: 5, r: 7, delay: 1.2, col: '#a0c8ff', stocks: 2 },
      { n: 'Supply Drop', d: 'Kall inn en gratis kiste som lander foran deg.', k: 'beacon', cd: 60 },
    ],
    unlock: { id: 'captain', ror: 'Washed Away: rømm fra månen', fn: 'Vinn en kjøring (beseir Commencement)', t: 'win' },
  },
  adventurer: {
    id: 'adventurer', name: 'Stifinner', sub: 'Ruinjeger', body: 'corsair', prop: 'gun', tint: '#3fa7a0', scale: 0.92, wpn: 'revolver', paint: {acc:'#2f9a94',cloth:'#4a3826'}, gear: [{k:'brim',c:'#5a4630'},{k:'backpack',c:'#3a2c1c'}],
    hp: 105, hpL: 31, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7.4, armor: 0, jumps: 2,
    lore: 'Klatrer, hopper og skyter fra begge hender. Hun har gravd opp mer enn noen burde, og kommer alltid ut igjen.',
    skills: [
      { n: 'Tvillingpistoler', d: 'Skyter to raske skudd for 90 % skade hver.', k: 'shot', cd: 0.22, cnt: 2, gap: 0.07, spread: 0.02, dmg: 0.9, spd: 90, life: 0.8, col: '#ffe9a0', hold: true },
      { n: 'Krokspark', d: 'Et kraftig skudd for 300 % skade som slår fiender bakover.', k: 'shot', cd: 2.5, cnt: 1, dmg: 3, spd: 80, life: 1, size: 0.5, col: '#9ae8e0', kb: 8 },
      { n: 'Sidesprang', d: 'Kast deg unna med et rullehopp. Uskadelig under rullen.', k: 'dash', cd: 3, dist: 10, t: 0.25, inv: 0.4, roll: true },
      { n: 'Skattejakt', d: 'Skyter 8 raske skudd for 110 % skade hver mot nærmeste fiender.', k: 'shot', cd: 9, cnt: 8, gap: 0.08, spread: 0.05, dmg: 1.1, spd: 90, life: 0.8, col: '#ffffff', auto: true },
    ],
    unlock: { id: 'adventurer', ror: 'Fullfør ti baner i én profil', fn: 'Fullfør 10 baner totalt', t: 'stages10' },
  },
  operative: {
    id: 'operative', name: 'Skygge', sub: 'Hettekledd agent', body: 'nun', prop: 'gun', tint: '#c03040', scale: 0.94, wpn: 'pistol', paint: {acc:'#c03040',cloth:'#16161e'}, gear: [{k:'hood',c:'#1c1c26'},{k:'visor'}],
    hp: 95, hpL: 28, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7.6, armor: 0, jumps: 1,
    lore: 'Svart drakt, rød hette og en lyddempet maskinpistol. Hun er borte før du rekker å se henne.',
    skills: [
      { n: 'Lyddempet salve', d: 'Rask maskinpistol for 70 % skade per skudd.', k: 'shot', cd: 0.11, cnt: 1, spread: 0.035, dmg: 0.7, spd: 95, life: 0.7, col: '#ff8090', hold: true },
      { n: 'Merkeskudd', d: 'Presist skudd for 320 % skade som markerer fienden.', k: 'shot', cd: 3, cnt: 1, dmg: 3.2, spd: 110, life: 1.2, col: '#ff4050', crit: 0.35 },
      { n: 'Skyggeskritt', d: 'Teleporter deg en kort avstand.', k: 'blink', cd: 4, dist: 14, stocks: 2 },
      { n: 'Røykgardin', d: 'Skjul deg i røyk og bedøv fiender i nærheten.', k: 'smoke', cd: 9, r: 9, dmg: 1.5, dur: 3, stun: 1.2 },
    ],
    unlock: { id: 'operative', ror: 'Fullfør tjue teleporterhendelser', fn: 'Fullfør 20 teleporterhendelser totalt', t: 'tpTotal20' },
  },
  chaos: {
    id: 'chaos', name: 'Knall', sub: 'Kaosskytter', body: 'corsair', prop: 'gun', tint: '#5ab8f0', scale: 0.92, wpn: 'cannon', paint: {acc:'#3aa8e8',cloth:'#1e3048'}, gear: [{k:'visor'},{k:'antenna',c:'#3aa8e8'},{k:'backpack',c:'#243a58'}],
    hp: 90, hpL: 27, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7.2, armor: 0, jumps: 1,
    lore: 'Sprengstoffekspert med en tung trommelkanon og et lager av raketter. Planen er alltid å lage mest mulig bråk.',
    skills: [
      { n: 'Smellkule', d: 'Spyr ut kuler fra trommelkanonen for 60 % skade hver. Fyrer raskt.', k: 'shot', cd: 0.09, cnt: 1, spread: 0.06, dmg: 0.6, spd: 80, life: 0.7, col: '#ff9ad8', hold: true },
      { n: 'Rakettskudd', d: 'Skyt en rakett for 450 % skade i området.', k: 'proj', cd: 3, dmg: 4.5, spd: 38, grav: 0, r: 6, col: '#7ad8ff' },
      { n: 'Hoppsprett', d: 'Slå opp en sprettball og hopp unna.', k: 'leap', cd: 5, dist: 16, vy: 11, dmg: 1.5, r: 5 },
      { n: 'Totalt kaos', d: 'Slipp løs en regn av raketter mot et område. 300 % skade per sekund i 3 sekunder.', k: 'zone', cd: 12, dmg: 3, r: 8, dur: 3, tick: 0.25, aim: true, col: '#ff7ad0' },
    ],
    unlock: { id: 'chaos', ror: 'Fullfør fire ulike baner', fn: 'Fullfør fire ulike baner (teleporter)', t: 'cleared4' },
  },
  redcoat: {
    id: 'redcoat', name: 'Rødfrakk', sub: 'Revolverkvinne', body: 'nun', prop: 'gun', tint: '#7a2a30', scale: 0.92, wpn: 'revolver', paint: {cloth:'#7a2230'}, gear: [{k:'brim',c:'#5a1c28'}],
    hp: 105, hpL: 31, dmg: 13, dmgL: 2.6, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'Rødt hår, mørk frakk og en revolver som ikke bommer. Hun skyter sjelden, men aldri forgjeves.',
    skills: [
      { n: 'Revolverskudd', d: 'Presist skudd for 180 % skade.', k: 'shot', cd: 0.38, cnt: 1, spread: 0.01, dmg: 1.8, spd: 100, life: 1, col: '#ffd890', hold: true },
      { n: 'Vifteskudd', d: 'Skyt seks skudd i vifte for 90 % skade hver.', k: 'shot', cd: 3, cnt: 6, gap: 0.04, spread: 0.08, dmg: 0.9, spd: 90, life: 0.6, col: '#ffb060' },
      { n: 'Frakkevending', d: 'Rull unna med frakken flaksende. Uskadelig under rullen.', k: 'dash', cd: 4, dist: 9, t: 0.28, inv: 0.4, roll: true },
      { n: 'Dødens time', d: 'Presisjonsskudd for 800 % skade. Nullstilles ved drap.', k: 'snipe', cd: 7, dmg: 8, col: '#ff3030', reset: true },
    ],
    unlock: { id: 'redcoat', ror: 'Vinn to kjøringer', fn: 'Vinn to kjøringer', t: 'wins2' },
  },
  corsair: {
    id: 'corsair', name: 'Korsar', sub: 'Kaperskytter', body: 'corsair', prop: 'gun', tint: '#c07a4a', scale: 0.92, wpn: 'flint',
    hp: 100, hpL: 30, dmg: 14, dmgL: 2.8, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'Fregattkaptein uten fregatt. Flintelåspistolen sitter løst, og krutthornet har aldri vært tomt.',
    skills: [
      { n: 'Flintelåsskudd', d: 'Presist skudd for 200 % skade.', k: 'shot', cd: 0.42, cnt: 1, spread: 0.012, dmg: 2, spd: 100, life: 1, col: '#ffd890', hold: true },
      { n: 'Haglsalve', d: 'Fem hagl for 90 % skade hver.', k: 'shot', cd: 3, cnt: 5, gap: 0, spread: 0.16, dmg: 0.9, spd: 80, life: 0.5, col: '#ffb060' },
      { n: 'Tønnerull', d: 'Rull unna bak en tønne. Uskadelig under rullen.', k: 'dash', cd: 4, dist: 9, t: 0.28, inv: 0.4, roll: true },
      { n: 'Kanonsalve', d: 'Kall en kanonsalve over et område. 300 % skade per sekund i 3 sekunder.', k: 'zone', cd: 12, dmg: 3, r: 8, dur: 3, tick: 0.25, aim: true, col: '#ff9a50' },
    ],
    unlock: { id: 'corsair', ror: 'Fullfør tretti teleporterhendelser', fn: 'Fullfør 30 teleporterhendelser totalt', t: 'tpTotal30' },
  },
  nun: {
    id: 'nun', name: 'Søster', sub: 'Mørk nonne', body: 'nun', prop: 'none', tint: '#9a8ad8', scale: 0.92, wpn: 'staff',
    hp: 90, hpL: 27, dmg: 12, dmgL: 2.4, regen: 1.2, regenL: 0.25, speed: 7, armor: 0, jumps: 1,
    lore: 'Hun ber ikke for dem hun møter. Lysene hun tenner brenner alt som ikke tro på mørket.',
    skills: [
      { n: 'Lyskule', d: 'Send en lysende kule for 220 % skade.', k: 'proj', cd: 0.5, dmg: 2.2, spd: 55, grav: 0, r: 1.6, col: '#d8c8ff', hold: true },
      { n: 'Dom', d: 'Kall en søyle av lys over et område. 500 % skade.', k: 'strike', cd: 6, dmg: 5, r: 6, delay: 0.9, col: '#e8d8ff', stocks: 2 },
      { n: 'Helligdom', d: 'Reis en kuppel som stopper alle fiendens prosjektiler.', k: 'dome', cd: 14, r: 8, dur: 10 },
      { n: 'Bønnens nåde', d: 'Slå ut en sjokkbølge rundt deg. 400 % skade.', k: 'nova', cd: 9, dmg: 4, r: 8, kb: 8, vfx: 'whirl' },
    ],
    unlock: { id: 'nun', ror: 'Fullfør femti baner', fn: 'Fullfør 50 baner totalt', t: 'stages50' },
  },
};
export const SURV_ORDER = ['commando', 'huntress', 'bandit', 'mult', 'engi', 'arti', 'merc', 'rex', 'loader', 'acrid', 'captain', 'adventurer', 'operative', 'chaos', 'redcoat', 'corsair', 'nun'];
export const START_UNLOCKED = ['commando', 'huntress', 'merc'];

// sjekk om en betingelse er oppfylt gitt meta.stats og kjøreresultat
export function checkUnlock(meta, run) {
  const st = meta.stats, got = [];
  const has = id => meta.unlockedHeroes.includes(id);
  for (const id of SURV_ORDER) {
    const s = SURVIVORS[id]; if (!s.unlock || has(id)) continue;
    let ok = false;
    switch (s.unlock.t) {
      case 'tpRun3': ok = (run?.tpRun || 0) >= 3 && run?.alive; break;
      case 'tpTotal5': ok = (st.tpDone || 0) >= 5; break;
      case 'tpTotal12': ok = (st.tpDone || 0) >= 12; break;
      case 'stages30': ok = (st.stages || 0) >= 30; break;
      case 'reachSky': ok = !!st.reachedSky; break;
      case 'clearSiren': ok = !!(st.cleared && st.cleared.siren); break;
      case 'clearVoid': ok = !!(st.cleared && st.cleared.voidfields); break;
      case 'win': ok = (st.wins || 0) >= 1; break;
      case 'wins2': ok = (st.wins || 0) >= 2; break;
      case 'stages10': ok = (st.stages || 0) >= 10; break;
      case 'tpTotal30': ok = (st.tpDone || 0) >= 30; break;
      case 'stages50': ok = (st.stages || 0) >= 50; break;
      case 'tpTotal20': ok = (st.tpDone || 0) >= 20; break;
      case 'cleared4': ok = Object.keys(st.cleared || {}).length >= 4; break;
    }
    if (ok) { meta.unlockedHeroes.push(id); got.push(id); }
  }
  return got;
}
