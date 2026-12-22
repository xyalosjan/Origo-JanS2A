// Overlevende (inspirert av og tilpasset Risk of Rain 2). Tall er tilnærmet vanlig RoR2-nivå, ikke eksakte.
// skills: [primær (LMB), sekundær (RMB), utility (Shift), special (R)]. dmg er faktor av grunnskade.
// body: kroppsmodell (asa=sverd/rustning, eirik=skytter), prop: hva som holdes, tint: fargetone på modellen.
export const SURVIVORS = {
  commando: {
    headFix: 0.4,
    id: 'commando', name: 'Commando', sub: 'Paratrooper', body: 'soldier', prop: 'gun', tint: '#9aa6ff', scale: 1.0, wpn: 'rifle', gear: [],
    hp: 110, hpL: 33, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'A versatile soldier with two rapid-fire pistols. Easy to learn, hard to master.',
    skills: [
      { n: 'Double Tap', d: 'Fires two quick shots, each dealing 100% damage.', k: 'shot', cd: 0.2, cnt: 2, gap: 0.09, dmg: 1, spd: 90, life: 0.8, col: '#ffe9a0', hold: true },
      { n: 'Phase Round', d: 'A piercing bullet for 230% damage.', k: 'shot', cd: 3, cnt: 1, dmg: 2.3, spd: 70, life: 1.2, pierce: 99, size: 0.5, col: '#ffd060', kb: 4 },
      { n: 'Tactical Dive', d: 'Roll forward. Invulnerable while rolling.', k: 'dash', cd: 4, dist: 9, t: 0.28, inv: 0.4, roll: true },
      { n: 'Suppressive Fire', d: 'Fires 6 quick bullets, each dealing 100% damage and stunning enemies.', k: 'shot', cd: 9, cnt: 6, gap: 0.12, dmg: 1, spd: 90, life: 0.8, col: '#ffffff', stun: 0.4 },
    ],
    unlock: null,
  },
  huntress: {
    id: 'huntress', name: 'Huntress', sub: 'Hunter in the Clouds', body: 'bounty', prop: 'bow', tint: '#ff9ac8', scale: 1.0, wpn: 'bow', gear: [],
    hp: 102, hpL: 31, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'Fast and precise. She runs while shooting and briefly glides through the air.',
    skills: [
      { n: 'Strafe', d: 'Automatically targets the nearest enemy. Runs while shooting. 160% damage.', k: 'shot', cd: 0.4, cnt: 1, dmg: 1.6, spd: 60, life: 1.0, col: '#ffc0e0', hold: true, auto: true, strafe: true },
      { n: 'Laser Glaive', d: 'Throw a glaive that bounces between up to 6 enemies. 250% damage.', k: 'glaive', cd: 4, dmg: 2.5, bounces: 6, r: 22, col: '#ff7ab4' },
      { n: 'Blink', d: 'Teleport a short distance.', k: 'blink', cd: 5, dist: 18, stocks: 1 },
      { n: 'Arrow Rain', d: 'Mark an area. Rain arrows for 400% damage per second for 3 seconds.', k: 'zone', cd: 10, dmg: 4, r: 8, dur: 3, tick: 0.25, col: '#ffe0f0', fx: 'arrows' },
    ],
    unlock: null,
  },
  bandit: {
    headFix: 0.4,
    id: 'bandit', arms: '1h', name: 'Bandit', sub: 'Stealthy Assassin', body: 'r_bandit', prop: 'gun', tint: '#c8a070', scale: 1.0, wpn: 'revolver', gear: [],
    hp: 110, hpL: 33, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'Hits hard and vanishes in a cloud of smoke. Critical hits cause bleeding.',
    skills: [
      { n: 'Burst', d: 'Fires a shotgun blast for 5 x 100% damage.', k: 'shot', cd: 0.6, cnt: 5, spread: 0.07, dmg: 1, spd: 80, life: 0.35, col: '#ffe0b0', hold: true },
      { n: 'Blast', d: 'A precise shot for 360% damage with a high critical chance.', k: 'shot', cd: 3, cnt: 1, dmg: 3.6, spd: 100, life: 1.2, col: '#fff2d0', crit: 0.4, bleed: true },
      { n: 'Smoke Bomb', d: 'Disappear in smoke. Stuns nearby enemies and increases movement speed.', k: 'smoke', cd: 8, r: 10, dmg: 2, dur: 3, stun: 1 },
      { n: 'Lights Out', d: 'A precision shot for 600% damage. Resets on kill.', k: 'snipe', cd: 6, dmg: 6, col: '#ff4040', reset: true },
    ],
    unlock: { id: 'bandit', ror: 'Warrior: reach and complete the third teleporter event without dying', fn: 'Complete 3 teleporter events in one run without dying', t: 'tpRun3' },
  },
  mult: {
    id: 'mult', name: 'MUL-T', sub: 'Heavy-duty cargo robot', body: 'r_mult', prop: 'gun', tint: '#e8b040', scale: 1.0, wpn: 'cannon', gear: [],
    hp: 200, hpL: 60, dmg: 11, dmgL: 2.2, regen: 1, regenL: 0.2, speed: 7, armor: 12, jumps: 1,
    lore: 'Built to lift crates, used to smash things. Tough and powerful.',
    skills: [
      { n: 'Auto-Nailgun', d: 'Shoots nails for 100 % damage. Fires faster and faster.', k: 'shot', cd: 0.15, cnt: 1, dmg: 1, spd: 70, life: 0.8, col: '#d8d8d8', hold: true, spread: 0.03 },
      { n: 'Rebar Puncher', d: 'Swings an iron bar for 360 % damage. Pierces.', k: 'shot', cd: 2, cnt: 1, dmg: 3.6, spd: 80, life: 1, pierce: 99, size: 0.6, col: '#ffb860', kb: 6 },
      { n: 'Transport Mode', d: 'Transforms you into a rolling cannonball. Double speed and collision damage.', k: 'rush', cd: 6, dur: 2.4, speedMul: 2.2, dmg: 3, r: 3.2 },
      { n: 'Power Mode', d: 'Overcharge. 50 % faster firing and 40 % faster movement for 6 seconds.', k: 'buff', cd: 12, dur: 6, as: 0.5, speed: 0.4, armor: 10, col: '#ff9a40' },
    ],
    unlock: { id: 'mult', ror: 'Verified: complete the first teleporter event 5 times', fn: 'Complete 5 teleporter events in total', t: 'tpTotal5' },
  },
  engi: {
    id: 'engi', name: 'Engineer', sub: 'Field engineer', body: 'r_engi', prop: 'gun', tint: '#f0c060', scale: 1.0, wpn: 'blaster', gear: [],
    hp: 130, hpL: 39, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'Builds their own victory. Mines, a shield, and an automatic turret.',
    skills: [
      { n: 'Bouncing Grenades', d: 'Throw three bouncing grenades. 3 x 100 % damage.', k: 'proj', cd: 0.5, cnt: 3, spread: 0.12, dmg: 1, spd: 28, grav: 24, bounce: true, r: 3, col: '#c0d870', hold: true },
      { n: 'Pressure Mines', d: 'Lay mines that detonate near enemies. 300 % damage.', k: 'mine', cd: 2, stocks: 4, dmg: 3, r: 5, col: '#ffd060' },
      { n: 'Bubble Shield', d: 'Raise a dome that stops all enemy projectiles.', k: 'dome', cd: 14, r: 8, dur: 12, fx: 'bubble' },
      { n: 'TR12 Gauss Auto-Turret', d: 'Place a turret that fires automatically. 100 % damage, multiple shots per second.', k: 'turret', cd: 20, dur: 60, dmg: 1.2, rate: 6, hpMul: 4 },
    ],
    unlock: { id: 'engi', ror: 'Engineering Perfection: complete 30 stages', fn: 'Complete 30 stages in total', t: 'stages30' },
  },
  arti: {
    id: 'arti', arms: 'orb', name: 'Artificer', sub: 'Floating mage', body: 'r_arti', prop: 'bow', tint: '#a0e8ff', scale: 1.0, wpn: 'orb', gear: [],
    hp: 110, hpL: 33, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1, hover: true,
    lore: 'Floats, burns, and freezes. Fragile, but deadly at range.',
    skills: [
      { n: 'Flame Bolt', d: 'Fire a bolt for 280 % damage that ignites enemies.', k: 'proj', cd: 0.7, cnt: 1, dmg: 2.8, spd: 50, grav: 0, r: 0, col: '#ff8a30', burn: true, hold: true },
      { n: 'Charged Nano-Bomb', d: 'Hold to charge an explosive nanobomb. 400-1200 % damage.', k: 'proj', cd: 3, cnt: 1, dmg: 4, spd: 30, grav: 0, r: 7, col: '#70e0ff', pk: 'nano', charge: 1.2, chargeMul: 3 },
      { n: 'Snapfreeze', d: 'Freeze all enemies in an area. 200 % damage.', k: 'zone', cd: 8, dmg: 2, r: 7, dur: 0.2, tick: 0.2, freeze: 2, aim: true, col: '#b8f0ff', fx: 'frost', vdur: 2.6 },
      { n: 'Flamethrower', d: 'Hold to burn enemies in front of you. 2000 % damage per second.', k: 'channel', cd: 8, dur: 2, dmg: 20, tick: 0.1, r: 12, ang: 0.45, col: '#ff6a20' },
    ],
    unlock: { id: 'arti', ror: 'Pause.: free the survivor from time', fn: 'Reach Sky Meadow', t: 'reachSky' },
  },
  merc: {
    id: 'merc', name: 'Mercenary', sub: 'Swordmaster', body: 'r_merc', prop: 'blade', tint: '#9ae0e0', scale: 1.0, wpn: 'blade', gear: [],
    hp: 110, hpL: 33, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 20, jumps: 1,
    lore: 'Fast-moving swordfighter. Leaps between enemies and races against time.',
    skills: [
      { n: 'Laser Sword', d: 'Three quick sword strikes for 130 % damage.', k: 'melee', cd: 0.35, dmg: 1.3, r: 4.2, ang: 1.6, hold: true, combo: 3, kb: 3 },
      { n: 'Whirlwind', d: 'Spin around yourself. 300 % damage.', k: 'nova', cd: 2, dmg: 3, r: 5, kb: 6, vfx: 'whirl' },
      { n: 'Blinding Assault', d: 'Dash at an enemy and strike through them. Two charges.', k: 'dash', cd: 2, dist: 13, t: 0.18, dmg: 1.5, r: 3, inv: 0.2, stocks: 2, hit: true },
      { n: 'Eviscerate', d: 'Leap toward the nearest enemy and slash repeatedly. 1100 % total damage.', k: 'evis', cd: 6, dmg: 1.1, hits: 8, r: 18 },
    ],
    unlock: { id: 'merc', ror: 'True Respite: eradicate the survivor at the obelisk', fn: 'Available from the start', t: 'free' },
  },
  rex: {
    id: 'rex', name: 'REX', sub: 'Plant machine', body: 'r_rex', prop: 'gun', tint: '#68b848', scale: 1.0, wpn: 'blaster', gear: [],
    hp: 130, hpL: 39, dmg: 14, dmgL: 2.8, regen: 1, regenL: 0.2, speed: 7, armor: 20, jumps: 1,
    lore: 'Blooming robot that sacrifices a little of itself to kill and heal.',
    skills: [
      { n: 'Bramble Volley', d: 'Shoots thorns for 3 x 100 % damage. Costs a little of your health.', k: 'shot', cd: 0.5, cnt: 3, spread: 0.04, gap: 0.05, dmg: 1, spd: 55, life: 0.8, col: '#a0e060', selfCost: 0.008, hold: true },
      { n: 'DIRECTIVE: Inject', d: 'Plant a seed that drains life from enemies and heals you. 350 % damage.', k: 'proj', cd: 3, dmg: 3.5, spd: 40, grav: 0, r: 4, col: '#80ff80', heal: 0.65, selfCost: 0.06 },
      { n: 'Tangling Growth', d: 'Plant a vine trap that ensnares and damages enemies.', k: 'zone', cd: 8, dmg: 1.5, r: 7, dur: 4, tick: 0.5, root: 1, aim: true, col: '#60c040', fx: 'vines' },
      { n: 'Drill Blast', d: 'Drill a sharp beam through all enemies in front of you. 1000 % damage.', k: 'snipe', cd: 8, dmg: 10, col: '#c0ff80', width: 3, pierce: true },
    ],
    unlock: { id: 'rex', ror: 'Power Plant: gather power from the planet', fn: 'Complete 12 teleporter events in total', t: 'tpTotal12' },
  },
  loader: {
    id: 'loader', name: 'Loader', sub: 'Mechanical grappler', body: 'r_loader', prop: 'none', tint: '#ffcf50', scale: 1.0, gear: [],
    hp: 160, hpL: 48, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 20, jumps: 1, grapple: true,
    lore: 'Swings between places with a winch and hits like a truck.',
    skills: [
      { n: 'Knuckleboom', d: 'Quick punches for 320 % damage. Hold to keep punching.', k: 'melee', cd: 0.45, dmg: 3.2, r: 3.6, ang: 1.4, hold: true, combo: 2, kb: 5 },
      { n: 'Grapple Fist', d: 'Fire a hook. Swings you to the spot or pulls enemies toward you.', k: 'hook', cd: 4, dist: 50, dmg: 3.2 },
      { n: 'Charged Gauntlet', d: 'Hold to charge a massive punch: 600-2100 % damage.', k: 'melee', cd: 5, dmg: 6, r: 5, ang: 1.2, charge: 1.2, chargeMul: 3.5, kb: 14 },
      { n: 'Thunderslam', d: 'Slam into the ground. 2000 % damage in a circle. Fall faster to deal more damage.', k: 'slam', cd: 8, dmg: 20, r: 12 },
    ],
    unlock: { id: 'loader', ror: 'Guidance Offline: defeat the guardian in Siren\u2019s Call', fn: 'Complete Siren’s Call', t: 'clearSiren' },
  },
  acrid: {
    id: 'acrid', name: 'Acrid', sub: 'Toxic beast', body: 'r_acrid', prop: 'none', tint: '#78a828', scale: 1.0, gear: [],
    hp: 160, hpL: 48, dmg: 15, dmgL: 3, regen: 1, regenL: 0.2, speed: 7, armor: 20, jumps: 1, claws: true,
    lore: 'A snapping beast that spreads disease. Poisons enemies and lets it spread.',
    skills: [
      { n: 'Vicious Wounds', d: 'Slash with your claws for 200 % damage. The third hit causes bleeding.', k: 'melee', cd: 0.5, dmg: 2, r: 3.8, ang: 1.5, hold: true, combo: 3, bleed: true, kb: 2 },
      { n: 'Neurotoxin', d: 'Spit poison for 200 % damage.', k: 'proj', cd: 1.2, dmg: 2, spd: 40, grav: 8, r: 2.5, col: '#98d040', poison: true },
      { n: 'Caustic Leap', d: 'Leap high. Landing on the ground leaves a toxic bog.', k: 'leap', cd: 5, dist: 22, vy: 15, dmg: 2, r: 6 },
      { n: 'Epidemic', d: 'Unleash a disease that spreads between nearby enemies. 100 % every 0,5 sec.', k: 'epidemic', cd: 10, dmg: 1, r: 18, dur: 4, tick: 0.5, ang: 3.2, col: '#98d040' },
    ],
    unlock: { id: 'acrid', ror: '...To Be Left Alone: stabilize a cell in the Void Fields', fn: 'Complete Void Fields', t: 'clearVoid' },
  },
  captain: {
    headFix: 0.4,
    id: 'captain', arms: '2h', name: 'Captain', sub: 'Orbital tactician', body: 'r_captain', prop: 'gun', tint: '#5a6ac8', scale: 1.0, wpn: 'rifle', gear: [],
    hp: 110, hpL: 33, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'Commands air support and electric weapons. Looks for people to help—and someone to blow up.',
    skills: [
      { n: 'Vulcan Shotgun', d: 'Fires 8 shotgun pellets for 80 % damage each.', k: 'shot', cd: 0.5, cnt: 8, spread: 0.1, dmg: 0.8, spd: 80, life: 0.4, col: '#f0f0ff', hold: true },
      { n: 'Power Tazer', d: 'Fire an electric orb for 200 % damage that briefly stuns.', k: 'proj', cd: 3, dmg: 2, spd: 40, grav: 0, r: 5, col: '#80d0ff', stun: 1, pk: 'tazer' },
      { n: 'Orbital Probe', d: 'Call in an orbital probe at an area. 500 % damage.', k: 'strike', cd: 10, dmg: 5, r: 7, delay: 1.2, col: '#a0c8ff', stocks: 2, fx: 'orbital' },
      { n: 'Supply Drop', d: 'Call in a free chest that lands in front of you.', k: 'beacon', cd: 60 },
    ],
    unlock: { id: 'captain', ror: 'Washed Away: escape the moon', fn: 'Win a run by defeating Mithrix', t: 'win' },
  },
  adventurer: {
    id: 'adventurer', name: 'Pathfinder', sub: 'Ruin hunter', body: 'r_adventurer', prop: 'gun', tint: '#3fa7a0', scale: 1.0, wpn: 'revolver', gear: [],
    hp: 105, hpL: 31, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7.4, armor: 0, jumps: 2,
    lore: 'Climbs, jumps, and shoots with both hands. She’s dug up more than anyone should, and always makes it back out.',
    skills: [
      { n: 'Twin Pistols', d: 'Fires two quick shots for 90 % damage each.', k: 'shot', cd: 0.22, cnt: 2, gap: 0.07, spread: 0.02, dmg: 0.9, spd: 90, life: 0.8, col: '#ffe9a0', hold: true },
      { n: 'Hook Kick', d: 'A powerful shot for 300 % damage that knocks enemies back.', k: 'shot', cd: 2.5, cnt: 1, dmg: 3, spd: 80, life: 1, size: 0.5, col: '#9ae8e0', kb: 8 },
      { n: 'Side Leap', d: 'Dodge with a rolling leap. Invulnerable while rolling.', k: 'dash', cd: 3, dist: 10, t: 0.25, inv: 0.4, roll: true },
      { n: 'Treasure Hunt', d: 'Fires 8 quick shots for 110 % damage each at the nearest enemies.', k: 'shot', cd: 9, cnt: 8, gap: 0.08, spread: 0.05, dmg: 1.1, spd: 90, life: 0.8, col: '#ffffff', auto: true },
    ],
    unlock: { id: 'adventurer', ror: 'Complete ten stages on one profile', fn: 'Complete 10 stages total', t: 'stages10' },
  },
  operative: {
    id: 'operative', name: 'Shadow', sub: 'Hooded agent', body: 'r_operative', prop: 'gun', tint: '#c03040', scale: 1.0, wpn: 'pistol', gear: [],
    hp: 108, hpL: 32, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7.6, armor: 0, jumps: 1,
    lore: 'Black suit, red hood, and a silenced submachine gun. She’s gone before you can see her.',
    skills: [
      { n: 'Silenced Burst', d: 'Fast submachine gun dealing 70 % damage per shot.', k: 'shot', cd: 0.11, cnt: 1, spread: 0.035, dmg: 0.7, spd: 95, life: 0.7, col: '#ff8090', hold: true },
      { n: 'Marking Shot', d: 'Precise shot for 320 % damage that marks the enemy.', k: 'shot', cd: 3, cnt: 1, dmg: 3.2, spd: 110, life: 1.2, col: '#ff4050', crit: 0.35 },
      { n: 'Shadow Step', d: 'Teleport a short distance.', k: 'blink', cd: 4, dist: 14, stocks: 2 },
      { n: 'Smoke Screen', d: 'Disappear in smoke and stun nearby enemies.', k: 'smoke', cd: 9, r: 9, dmg: 1.5, dur: 3, stun: 1.2 },
    ],
    unlock: { id: 'operative', ror: 'Complete twenty teleporter events', fn: 'Complete 20 teleporter events in total', t: 'tpTotal20' },
  },
  chaos: {
    id: 'chaos', arms: '2h', name: 'Blast', sub: 'Chaos shooter', body: 'r_chaos', prop: 'gun', tint: '#5ab8f0', scale: 1.0, wpn: 'cannon', gear: [],
    hp: 104, hpL: 31, dmg: 12, dmgL: 2.4, regen: 1, regenL: 0.2, speed: 7.2, armor: 0, jumps: 1,
    lore: 'Explosives expert with a heavy drum cannon and a stockpile of rockets. The plan is always to make as much noise as possible.',
    skills: [
      { n: 'Explosive Round', d: 'Sprays bullets from the drum cannon for 60 % damage each. Fires rapidly.', k: 'shot', cd: 0.09, cnt: 1, spread: 0.06, dmg: 0.6, spd: 80, life: 0.7, col: '#ff9ad8', hold: true },
      { n: 'Rocket Shot', d: 'Fire a rocket for 450 % area damage.', k: 'proj', cd: 3, dmg: 4.5, spd: 38, grav: 0, r: 6, col: '#7ad8ff', pk: 'rocket' },
      { n: 'Bounce', d: 'Smack a bouncing ball upward and leap away.', k: 'leap', cd: 5, dist: 16, vy: 11, dmg: 1.5, r: 5 },
      { n: 'Total Chaos', d: 'Unleash a barrage of rockets on an area. 300 % damage per second for 3 seconds.', k: 'zone', cd: 12, dmg: 3, r: 8, dur: 3, tick: 0.25, aim: true, col: '#ff7ad0', fx: 'rockets' },
    ],
    unlock: { id: 'chaos', arms: '2h', ror: 'Complete four different stages', fn: 'Complete four different stages (teleporters)', t: 'cleared4' },
  },
  redcoat: {
    id: 'redcoat', arms: '1h', name: 'Redcoat', sub: 'Gunslinger', body: 'r_redcoat', prop: 'gun', tint: '#7a2a30', scale: 1.0, wpn: 'revolver', gear: [],
    hp: 118, hpL: 35, dmg: 13, dmgL: 2.6, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'Red hair, dark coat, and a revolver that never misses. She shoots rarely, but never in vain.',
    skills: [
      { n: 'Revolver Shot', d: 'Precise shot for 180 % damage.', k: 'shot', cd: 0.38, cnt: 1, spread: 0.01, dmg: 1.8, spd: 100, life: 1, col: '#ffd890', hold: true },
      { n: 'Fan Shot', d: 'Fire six shots in a fan for 90 % damage each.', k: 'shot', cd: 3, cnt: 6, gap: 0.04, spread: 0.08, dmg: 0.9, spd: 90, life: 0.6, col: '#ffb060' },
      { n: 'Coat Flip', d: 'Roll away with your coat flying. Invulnerable while rolling.', k: 'dash', cd: 4, dist: 9, t: 0.28, inv: 0.4, roll: true },
      { n: 'Hour of Death', d: 'Precision shot for 800 % damage. Resets on kill.', k: 'snipe', cd: 7, dmg: 8, col: '#ff3030', reset: true },
    ],
    unlock: { id: 'redcoat', ror: 'Win two runs', fn: 'Win two runs', t: 'wins2' },
  },
  corsair: {
    id: 'corsair', name: 'Corsair', sub: 'Privateer', body: 'corsair', prop: 'gun', tint: '#c07a4a', scale: 0.92, wpn: 'flint',
    hp: 118, hpL: 35, dmg: 14, dmgL: 2.8, regen: 1, regenL: 0.2, speed: 7, armor: 0, jumps: 1,
    lore: 'A frigate captain without a frigate. The flintlock pistol is always at the ready, and the powder horn has never run dry.',
    skills: [
      { n: 'Flintlock Shot', d: 'A precise shot for 200 % damage.', k: 'shot', cd: 0.42, cnt: 1, spread: 0.012, dmg: 2, spd: 100, life: 1, col: '#ffd890', hold: true },
      { n: 'Buckshot', d: 'Five pellets, each dealing 90 % damage.', k: 'shot', cd: 3, cnt: 5, gap: 0, spread: 0.16, dmg: 0.9, spd: 80, life: 0.5, col: '#ffb060' },
      { n: 'Barrel Roll', d: 'Roll behind a barrel to dodge. Invulnerable while rolling.', k: 'dash', cd: 4, dist: 9, t: 0.28, inv: 0.4, roll: true },
      { n: 'Cannon Barrage', d: 'Call down a cannon barrage on an area. 300 % damage per second for 3 seconds.', k: 'zone', cd: 12, dmg: 3, r: 8, dur: 3, tick: 0.25, aim: true, col: '#ff9a50', fx: 'cannon' },
    ],
    unlock: { id: 'corsair', ror: 'Complete thirty teleporter events', fn: 'Complete 30 teleporter events in total', t: 'tpTotal30' },
  },
  nun: {
    id: 'nun', name: 'Sister', sub: 'Dark Nun', body: 'nun', prop: 'none', tint: '#9a8ad8', scale: 0.92, wpn: 'staff',
    hp: 105, hpL: 32, dmg: 12, dmgL: 2.4, regen: 1.2, regenL: 0.25, speed: 7, armor: 0, jumps: 1,
    lore: 'She does not pray for those she meets. The lights she kindles burn all who do not believe in the darkness.',
    skills: [
      { n: 'Light Orb', d: 'Send a glowing orb for 220 % damage.', k: 'proj', cd: 0.5, dmg: 2.2, spd: 55, grav: 0, r: 1.6, col: '#d8c8ff', hold: true, pk: 'holy' },
      { n: 'Judgment', d: 'Call down a pillar of light over an area. 500 % damage.', k: 'strike', cd: 6, dmg: 5, r: 6, delay: 0.9, col: '#e8d8ff', stocks: 2, fx: 'pillar' },
      { n: 'Sanctuary', d: 'Raise a dome that stops all enemy projectiles.', k: 'dome', cd: 14, r: 8, dur: 10, fx: 'holy' },
      { n: 'Grace of Prayer', d: 'Unleash a shockwave around you. 400 % damage.', k: 'nova', cd: 9, dmg: 4, r: 8, kb: 8, vfx: 'holy' },
    ],
    unlock: { id: 'nun', ror: 'Complete fifty stages', fn: 'Complete 50 stages in total', t: 'stages50' },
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
