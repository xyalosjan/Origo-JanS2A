// Skriftruller: velges ved hvert nivå. Du kan eie SCROLL_SLOTS ulike ruller samtidig, og hver rulle kan oppgraderes til SCROLL_MAX.
export const SCROLL_SLOTS = 3;
export const SCROLL_MAX = 10;
const pc = (v, d = 0) => (v * 100).toFixed(d).replace('.', ',') + ' %';
export const SCROLLS = {
  proj:   { name: 'Rulle: Flerskudd', col: '#ff9a5a', desc: '+1 prosjektil per 2. nivå', at: l => '+' + Math.ceil(l / 2) + (Math.ceil(l / 2) === 1 ? ' prosjektil' : ' prosjektiler'), mod: (l, m) => { m.proj += Math.ceil(l / 2); } },
  psize:  { name: 'Rulle: Størrelse', col: '#e07aff', desc: '+8 % prosjektilstørrelse per nivå', at: l => '+' + pc(0.08 * l) + ' størrelse', mod: (l, m) => { m.psize += 0.08 * l; } },
  area:   { name: 'Rulle: Rekkevidde', col: '#7ad0ff', desc: '+6 % område på angrep per nivå', at: l => '+' + pc(0.06 * l) + ' område', mod: (l, m) => { m.area += 0.06 * l; } },
  dmg:    { name: 'Rulle: Kraft', col: '#ff5a4a', desc: '+6 % skade per nivå', at: l => '+' + pc(0.06 * l) + ' skade', mod: (l, m) => { m.dmg += 0.06 * l; } },
  as:     { name: 'Rulle: Hurtighet', col: '#ffd24a', desc: '+5 % angrepsfart per nivå', at: l => '+' + pc(0.05 * l) + ' angrepsfart', mod: (l, m) => { m.as += 0.05 * l; } },
  crit:   { name: 'Rulle: Presisjon', col: '#ffb0e0', desc: '+3 % krittsjanse per nivå', at: l => '+' + pc(0.03 * l) + ' krittsjanse', mod: (l, m) => { m.crit += 0.03 * l; } },
  pierce: { name: 'Rulle: Gjennomboring', col: '#b0b8ff', desc: '+1 gjennomboring per 3. nivå', at: l => '+' + Math.ceil(l / 3) + ' gjennom', mod: (l, m) => { m.pierce += Math.ceil(l / 3); } },
  hp:     { name: 'Rulle: Hjerte', col: '#ff6a7a', desc: '+7 % maks liv per nivå', at: l => '+' + pc(0.07 * l) + ' liv', mod: (l, m) => { m.hp += 0.07 * l; } },
  regen:  { name: 'Rulle: Liv', col: '#6ae08a', desc: '+0,4 liv per sekund per nivå', at: l => '+' + (0.4 * l).toFixed(1).replace('.', ',') + ' liv/s', mod: (l, m) => { m.regen += 0.4 * l; } },
  dr:     { name: 'Rulle: Skinn', col: '#c8a878', desc: '+1,5 % skadereduksjon per nivå', at: l => '+' + pc(0.015 * l, 1) + ' mindre skade', mod: (l, m) => { m.dr += 0.015 * l; } },
  speed:  { name: 'Rulle: Vind', col: '#9af0e0', desc: '+2,5 % fart per nivå', at: l => '+' + pc(0.025 * l, 1) + ' fart', mod: (l, m) => { m.speed += 0.025 * l; } },
  cd:     { name: 'Rulle: Fokus', col: '#a0c8ff', desc: '-3 % nedkjøling på ferdigheter per nivå', at: l => '-' + pc(0.03 * l) + ' nedkjøling', mod: (l, m) => { m.skillCd += 0.03 * l; } },
  gold:   { name: 'Rulle: Rikdom', col: '#ffd86a', desc: '+10 % gull per nivå', at: l => '+' + pc(0.1 * l) + ' gull', mod: (l, m) => { m.silver += 0.1 * l; } },
  xp:     { name: 'Rulle: Visdom', col: '#8ad0ff', desc: '+10 % erfaring per nivå', at: l => '+' + pc(0.1 * l) + ' erfaring', mod: (l, m) => { m.xp += 0.1 * l; } },
  magnet: { name: 'Rulle: Dragning', col: '#d0a0ff', desc: '+15 % plukkradius per nivå', at: l => '+' + pc(0.15 * l) + ' plukkradius', mod: (l, m) => { m.magnet += 0.15 * l; } },
  ls:     { name: 'Rulle: Blodtørst', col: '#d8433c', desc: '+0,5 % livsstjeling per nivå', at: l => '+' + pc(0.005 * l, 1) + ' livsstjeling', mod: (l, m) => { m.ls += 0.005 * l; } },
};
export const SCROLL_IDS = Object.keys(SCROLLS);
// hvilke ruller som kan tilbys nå: eide ruller under maks, pluss nye hvis det er ledig plass
export function scrollCandidates(owned) {
  const have = SCROLL_IDS.filter(k => owned[k] > 0), room = have.length < SCROLL_SLOTS;
  return SCROLL_IDS.filter(k => (owned[k] > 0 ? owned[k] < SCROLL_MAX : room));
}
