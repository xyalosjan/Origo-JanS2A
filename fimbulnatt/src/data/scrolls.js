// Skriftruller: velges ved hvert nivå. Du kan eie SCROLL_SLOTS ulike ruller samtidig, og hver rulle kan oppgraderes til SCROLL_MAX.
export const SCROLL_SLOTS = 3;
export const SCROLL_MAX = 10;
const pc = (v, d = 0) => (v * 100).toFixed(d).replace('.', ',') + ' %';
export const SCROLLS = {
  proj:   { name: 'Roll: Multishot', col: '#ff9a5a', desc: '+1 projectile every 2 levels', at: l => '+' + Math.ceil(l / 2) + (Math.ceil(l / 2) === 1 ? ' prosjektil' : ' prosjektiler'), mod: (l, m) => { m.proj += Math.ceil(l / 2); } },
  psize:  { name: 'Roll: Size', col: '#e07aff', desc: '+8 % projectile size per level', at: l => '+' + pc(0.08 * l) + ' size', mod: (l, m) => { m.psize += 0.08 * l; } },
  area:   { name: 'Roll: Range', col: '#7ad0ff', desc: '+6 % attack area per level', at: l => '+' + pc(0.06 * l) + ' area', mod: (l, m) => { m.area += 0.06 * l; } },
  dmg:    { name: 'Roll: Power', col: '#ff5a4a', desc: '+6 % damage per level', at: l => '+' + pc(0.06 * l) + ' skade', mod: (l, m) => { m.dmg += 0.06 * l; } },
  as:     { name: 'Roll: Speed', col: '#ffd24a', desc: '+5 % attack speed per level', at: l => '+' + pc(0.05 * l) + ' angrepsfart', mod: (l, m) => { m.as += 0.05 * l; } },
  crit:   { name: 'Roll: Precision', col: '#ffb0e0', desc: '+3 % critical hit chance per level', at: l => '+' + pc(0.03 * l) + ' krittsjanse', mod: (l, m) => { m.crit += 0.03 * l; } },
  pierce: { name: 'Roll: Pierce', col: '#b0b8ff', desc: '+1 pierce every 3 levels', at: l => '+' + Math.ceil(l / 3) + ' gjennom', mod: (l, m) => { m.pierce += Math.ceil(l / 3); } },
  hp:     { name: 'Roll: Heart', col: '#ff6a7a', desc: '+7 % max health per level', at: l => '+' + pc(0.07 * l) + ' liv', mod: (l, m) => { m.hp += 0.07 * l; } },
  regen:  { name: 'Roll: Health', col: '#6ae08a', desc: '+0.4 health per second per level', at: l => '+' + (0.4 * l).toFixed(1).replace('.', ',') + ' health/s', mod: (l, m) => { m.regen += 0.4 * l; } },
  dr:     { name: 'Roll: Hide', col: '#c8a878', desc: '+1.5 % damage reduction per level', at: l => '+' + pc(0.015 * l, 1) + ' less damage', mod: (l, m) => { m.dr += 0.015 * l; } },
  speed:  { name: 'Roll: Wind', col: '#9af0e0', desc: '+2.5 % speed per level', at: l => '+' + pc(0.025 * l, 1) + ' fart', mod: (l, m) => { m.speed += 0.025 * l; } },
  cd:     { name: 'Roll: Focus', col: '#a0c8ff', desc: '-3 % skill cooldown per level', at: l => '-' + pc(0.03 * l) + ' cooldown', mod: (l, m) => { m.skillCd += 0.03 * l; } },
  gold:   { name: 'Roll: Wealth', col: '#ffd86a', desc: '+10 % gold per level', at: l => '+' + pc(0.1 * l) + ' gull', mod: (l, m) => { m.silver += 0.1 * l; } },
  xp:     { name: 'Roll: Wisdom', col: '#8ad0ff', desc: '+10 % experience per level', at: l => '+' + pc(0.1 * l) + ' erfaring', mod: (l, m) => { m.xp += 0.1 * l; } },
  magnet: { name: 'Roll: Attraction', col: '#d0a0ff', desc: '+15 % pickup radius per level', at: l => '+' + pc(0.15 * l) + ' plukkradius', mod: (l, m) => { m.magnet += 0.15 * l; } },
  ls:     { name: 'Roll: Bloodlust', col: '#d8433c', desc: '+0.5 % lifesteal per level', at: l => '+' + pc(0.005 * l, 1) + ' livsstjeling', mod: (l, m) => { m.ls += 0.005 * l; } },
};
export const SCROLL_IDS = Object.keys(SCROLLS);
// hvilke ruller som kan tilbys nå: eide ruller under maks, pluss nye hvis det er ledig plass
export function scrollCandidates(owned) {
  const have = SCROLL_IDS.filter(k => owned[k] > 0), room = have.length < SCROLL_SLOTS;
  return SCROLL_IDS.filter(k => (owned[k] > 0 ? owned[k] < SCROLL_MAX : room));
}
