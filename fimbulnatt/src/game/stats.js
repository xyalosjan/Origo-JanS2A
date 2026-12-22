// Egenskapsark: viser alle verdier spilleren har og nøyaktig hvor de kommer fra.
import { SMIA, ITEMS, armorRed } from '../data/defs.js';
import { modDefaults } from './sim.js';

const pct = v => (v >= 0 ? '+' : '-') + Math.round(Math.abs(v) * 100) + ' %';
const num = (v, d = 1) => (v >= 0 ? '+' : '-') + Math.abs(+v.toFixed(d)).toString().replace('.', ',');
const plain = (v, d = 1) => (+v.toFixed(d)).toString().replace('.', ',');

// f: felt i mod-tabellen. val: slutt-verdi. fmt: hvordan en enkelt kilde vises.
export const STAT_DEFS = [
  { id: 'dmg', name: 'Damage', f: 'dmg', fmt: pct, val: G => pct(G.mods.dmg - 1), desc: 'Multiplies all damage from skills, drones, and items.' },
  { id: 'as', name: 'Attack Speed', f: 'as', fmt: pct, val: G => pct(G.mods.as - 1), desc: 'The primary attack (LMB) triggers more often.' },
  { id: 'area', name: 'Size', f: 'area', fmt: pct, val: G => pct(G.mods.area - 1), desc: 'Makes sweeps, waves, rings, and explosions larger, allowing them to hit more targets.' },
  { id: 'proj', name: 'Additional Projectiles', f: 'proj', fmt: v => num(v, 0), val: G => num(G.mods.proj, 0), desc: 'Number of extra projectiles for shots and throws.' },
  { id: 'pierce', name: 'Pierce', f: 'pierce', fmt: v => num(v, 0), val: G => num(G.mods.pierce, 0), desc: 'How many enemies a projectile passes through (applies to shots).' },
  { id: 'pspd', name: 'Projectile speed', f: 'pspd', fmt: pct, val: G => pct(G.mods.pspd - 1), desc: 'Faster projectiles hit targets farther away and more easily.' },
  { id: 'dur', name: 'Duration', f: 'dur', fmt: pct, val: G => pct(G.mods.dur - 1), desc: 'How long burn, bleed, freeze, and bonuses last.' },
  { id: 'crit', name: 'Critical Chance', f: 'crit', fmt: pct, base: () => 0.01, val: G => Math.round(G.mods.crit * 100) + ' %', desc: 'Chance for a hit to be critical.' },
  { id: 'critMul', name: 'Critical damage', f: 'critMul', fmt: v => '+' + plain(v) + 'x', base: () => 2, val: G => plain(G.mods.critMul) + 'x', desc: 'How much damage a critical hit deals compared to a normal hit.' },
  { id: 'bossDmg', name: 'Damage to elites and bosses', f: 'bossDmg', fmt: pct, val: G => pct(G.mods.bossDmg), desc: 'Bonus damage against elite enemies and bosses.' },
  { id: 'hiHp', name: 'Damage to healthy enemies', f: 'hiHp', fmt: pct, val: G => pct(G.mods.hiHp), desc: 'Bonus damage against enemies with over 90 % health.' },
  { id: 'close', name: 'Close-range damage', f: 'close', fmt: pct, val: G => pct(G.mods.close), desc: 'Bonus damage against enemies within 5 meters.' },
  { id: 'low', name: 'Low-health damage', f: 'low', fmt: pct, val: G => pct(G.mods.low), desc: 'Bonus damage when you have less than half your health.' },
  { id: 'kb', name: 'Knockback', f: 'kb', fmt: pct, val: G => pct(G.mods.kb), desc: 'How far a hit knocks enemies back.' },
  { id: 'skillDmg', name: 'Skill damage', f: 'skillDmg', fmt: pct, val: G => pct(G.mods.skillDmg), desc: 'Bonus damage for RMB, Shift, and R.' },
  { id: 'skillCd', name: 'Skill cooldown', f: 'skillCd', fmt: v => '-' + Math.round(v * 100) + ' %', val: G => '-' + Math.round(G.mods.skillCd * 100) + ' %', desc: 'Reduces cooldowns for RMB, Shift, and R (max -60 %).' },
  { id: 'hp', name: 'Max Health', f: 'hp', fmt: pct, val: G => G.p.max + '', base: G => 0, extra: G => ['Survivor: ' + G.hero.hp + (G.infuse ? ' + ' + G.infuse + ' from Valhallkalk' : '')], desc: 'How much damage you can take before falling. Percentage bonuses multiply the hero’s base health.' },
  { id: 'regen', name: 'Health Regeneration', f: 'regen', fmt: v => num(v) + '/s', base: () => 0.15, val: G => plain(G.mods.regen + 0.15, 2) + ' health/s', desc: 'Health restored each second.' },
  { id: 'ls', name: 'Lifesteal', f: 'ls', fmt: pct, val: G => pct(G.mods.ls), desc: 'A portion of the damage you deal that heals you (max 6 % of health per second).' },
  { id: 'armor', name: 'Armor', f: 'armor', fmt: v => num(v, 0), base: G => G.hero.armor, val: G => Math.round(G.mods.armor) + ' (-' + Math.round(armorRed(G.mods.armor) * 100) + ' % damage)', desc: 'Reduces damage taken. Has diminishing returns at higher values.' },
  { id: 'dr', name: 'Damage reduction', f: 'dr', fmt: v => '-' + Math.round(v * 100) + ' %', val: G => '-' + Math.round(G.mods.dr * 100) + ' %', desc: 'Additional reduction beyond armor (max -60 %).' },
  { id: 'dodge', name: 'Evasion', f: 'dodge', fmt: pct, val: G => Math.round(G.mods.dodge * 100) + ' %', desc: 'Chance to completely avoid a hit (max 60 %).' },
  { id: 'thorns', name: 'Thorns', f: 'thorns', fmt: v => num(v, 0), val: G => plain(G.mods.thorns, 0), desc: 'Nearby enemies take damage whenever you’re hit.' },
  { id: 'revive', name: 'Revives', f: 'revive', fmt: v => num(v, 0), val: G => plain(G.mods.revive, 0) + (G.p.revived ? ' (used ' + G.p.revived + ')' : ''), desc: 'How many times you revive with half health.' },
  { id: 'speed', name: 'Speed', f: 'speed', fmt: pct, val: G => pct(G.mods.speed - 1), desc: 'How fast you run (sprinting grants +45 %).' },
  { id: 'jumps', name: 'Extra jumps', f: 'jumps', fmt: v => num(v, 0), val: G => plain(G.mods.jumps, 0), desc: 'Midair jumps (Hopoo Feather).' },
  { id: 'quail', name: 'Sprint-jump boost', f: 'quail', fmt: v => num(v * 10, 0) + ' m/s', val: G => plain(G.mods.quail * 10, 0) + ' m/s', desc: 'Extra speed when jumping while sprinting (Wax Quail).' },
  { id: 'dashCd', name: 'Dash cooldown', f: 'dashCd', fmt: pct, val: G => pct(1 / G.mods.dashCdM - 1), desc: 'How quickly the Shift ability recharges.' },
  { id: 'magnet', name: 'Pickup radius', f: 'magnet', fmt: pct, val: G => pct(G.mods.magnet - 1), desc: 'How far away you attract healing orbs.' },
  { id: 'xp', name: 'Experience', f: 'xp', fmt: pct, val: G => pct(G.mods.xp - 1), desc: 'Experience gained per kill.' },
  { id: 'silver', name: 'Gold', f: 'silver', fmt: pct, val: G => pct(G.mods.silver - 1), desc: 'Gold dropped by enemies.' },
  { id: 'luck', name: 'Luck', f: 'luck', fmt: pct, val: G => pct(G.mods.luck), desc: 'Better chance of rare items from chests and more drops from enemies.' },
  { id: 'chestDisc', name: 'Chest discount', f: 'chestDisc', fmt: v => '-' + Math.round(v * 100) + ' %', val: G => '-' + Math.round(G.mods.chestDisc * 100) + ' %', desc: 'Lower prices for chests and caches (max -50 %).' },
  { id: 'curse', name: 'Curse', f: 'curse', fmt: pct, val: G => pct(G.mods.curse), desc: 'Enemies gain health and speed and spawn more often, but you get more gold and experience.' },
];

function run(mod, lvl, G) { const m = modDefaults(); mod(lvl, m); return m; }

// kilder for en egenskap: [{src, text}]
export function breakdown(G) {
  const sources = [];
  const sm = (G.meta && G.meta.smia) || {};
  for (const k in sm) if (SMIA[k] && sm[k]) sources.push({ name: SMIA[k].name + ' (Forge ' + sm[k] + ')', m: run(SMIA[k].mod, sm[k], G) });
  for (const k in G.items) if (ITEMS[k] && ITEMS[k].mod) sources.push({ name: ITEMS[k].name + (G.items[k] > 1 ? ' x' + G.items[k] : ''), m: run(ITEMS[k].mod, G.items[k], G) });
  const b = G.p.buffT > 0 && G.p.buff ? G.p.buff : null;
  if (b) { const m = modDefaults(); m.as = b.as || 0; m.speed = b.speed || 0; sources.push({ name: 'Active skill', m }); }
  if (G.p.huntT > 0) { const m = modDefaults(); m.as = 1; sources.push({ name: 'Predator’s Mark', m }); }
  if (G.items.ulveinstinkt && G.pred) { const m = modDefaults(); m.as = 0.07 * G.pred * G.items.ulveinstinkt; sources.push({ name: 'Wolf Instinct (' + G.pred + ' stacks)', m }); }
  return STAT_DEFS.map(d => {
    const parts = [];
    if (d.base) { const b0 = d.base(G); if (b0) parts.push({ src: 'Base value (' + G.hero.name + ')', text: d.fmt(b0) }); }
    for (const s of sources) { const v = s.m[d.f]; if (v) parts.push({ src: s.name, text: d.fmt(v) }); }
    if (d.extra) for (const t of d.extra(G)) parts.push({ src: t, text: '' });
    const active = parts.length > 0 || d.always;
    return { id: d.id, name: d.name, desc: d.desc, value: d.val(G), parts, active };
  });
}

// effekt av en gjenstand med nåværende antall, som tekst
export function itemEffect(G, id) {
  const it = ITEMS[id], n = G.items[id] || 0, out = [];
  if (it.mod) {
    const m = modDefaults(); it.mod(n, m);
    for (const d of STAT_DEFS) { const v = m[d.f]; if (v) out.push(d.name + ' ' + d.fmt(v)); }
  }
  return out;
}

