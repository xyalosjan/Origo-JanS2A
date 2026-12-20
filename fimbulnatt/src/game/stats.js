// Egenskapsark: viser alle verdier spilleren har og nøyaktig hvor de kommer fra.
import { SMIA, ITEMS, armorRed } from '../data/defs.js';
import { modDefaults } from './sim.js';

const pct = v => (v >= 0 ? '+' : '-') + Math.round(Math.abs(v) * 100) + ' %';
const num = (v, d = 1) => (v >= 0 ? '+' : '-') + Math.abs(+v.toFixed(d)).toString().replace('.', ',');
const plain = (v, d = 1) => (+v.toFixed(d)).toString().replace('.', ',');

// f: felt i mod-tabellen. val: slutt-verdi. fmt: hvordan en enkelt kilde vises.
export const STAT_DEFS = [
  { id: 'dmg', name: 'Skade', f: 'dmg', fmt: pct, val: G => pct(G.mods.dmg - 1), desc: 'Ganger all skade fra ferdigheter, droner og gjenstander.' },
  { id: 'as', name: 'Angrepsfart', f: 'as', fmt: pct, val: G => pct(G.mods.as - 1), desc: 'Primærangrepet (venstre museknapp) utløses oftere.' },
  { id: 'area', name: 'Størrelse', f: 'area', fmt: pct, val: G => pct(G.mods.area - 1), desc: 'Gjør sveip, bølger, ringer og eksplosjoner større, og dermed treffer de flere.' },
  { id: 'proj', name: 'Ekstra prosjektiler', f: 'proj', fmt: v => num(v, 0), val: G => num(G.mods.proj, 0), desc: 'Antall ekstra prosjektiler på skudd og kast.' },
  { id: 'pierce', name: 'Gjennomboring', f: 'pierce', fmt: v => num(v, 0), val: G => num(G.mods.pierce, 0), desc: 'Hvor mange fiender et prosjektil går gjennom (gjelder skudd).' },
  { id: 'pspd', name: 'Prosjektilfart', f: 'pspd', fmt: pct, val: G => pct(G.mods.pspd - 1), desc: 'Raskere prosjektiler treffer lenger unna og lettere.' },
  { id: 'dur', name: 'Varighet', f: 'dur', fmt: pct, val: G => pct(G.mods.dur - 1), desc: 'Hvor lenge brann, blødning, frost og bonuser varer.' },
  { id: 'crit', name: 'Krittsjanse', f: 'crit', fmt: pct, base: () => 0.01, val: G => Math.round(G.mods.crit * 100) + ' %', desc: 'Sjanse for at et treff blir kritisk.' },
  { id: 'critMul', name: 'Kritisk skade', f: 'critMul', fmt: v => '+' + plain(v) + 'x', base: () => 2, val: G => plain(G.mods.critMul) + 'x', desc: 'Hvor mye et kritisk treff gjør i forhold til et vanlig.' },
  { id: 'bossDmg', name: 'Skade mot eliter og bosser', f: 'bossDmg', fmt: pct, val: G => pct(G.mods.bossDmg), desc: 'Ekstra skade mot elitefiender og bosser.' },
  { id: 'hiHp', name: 'Skade mot friske fiender', f: 'hiHp', fmt: pct, val: G => pct(G.mods.hiHp), desc: 'Ekstra skade mot fiender med over 90 % liv.' },
  { id: 'close', name: 'Nærskade', f: 'close', fmt: pct, val: G => pct(G.mods.close), desc: 'Ekstra skade mot fiender nærmere enn 5 meter.' },
  { id: 'low', name: 'Skade ved lavt liv', f: 'low', fmt: pct, val: G => pct(G.mods.low), desc: 'Ekstra skade når du har under halvparten av livet.' },
  { id: 'kb', name: 'Tilbakeslag', f: 'kb', fmt: pct, val: G => pct(G.mods.kb), desc: 'Hvor langt treff dytter fiender bort.' },
  { id: 'skillDmg', name: 'Ferdighetsskade', f: 'skillDmg', fmt: pct, val: G => pct(G.mods.skillDmg), desc: 'Ekstra skade på høyre museknapp, Shift og R.' },
  { id: 'skillCd', name: 'Ferdighetsfart', f: 'skillCd', fmt: v => '-' + Math.round(v * 100) + ' %', val: G => '-' + Math.round(G.mods.skillCd * 100) + ' %', desc: 'Kortere nedkjøling på høyre museknapp, Shift og R (maks -60 %).' },
  { id: 'hp', name: 'Maks liv', f: 'hp', fmt: pct, val: G => G.p.max + '', base: G => 0, extra: G => ['Overlevende: ' + G.hero.hp + (G.infuse ? ' + ' + G.infuse + ' fra Valhallkalk' : '')], desc: 'Hvor mye skade du tåler før du faller. Prosenttillegg ganger heltens grunnliv.' },
  { id: 'regen', name: 'Livsregenerering', f: 'regen', fmt: v => num(v) + '/s', base: () => 0.15, val: G => plain(G.mods.regen + 0.15, 2) + ' liv/s', desc: 'Liv du får tilbake hvert sekund.' },
  { id: 'ls', name: 'Livsstjeling', f: 'ls', fmt: pct, val: G => pct(G.mods.ls), desc: 'Del av skaden du gjør som leger deg (maks 6 % av livet per sekund).' },
  { id: 'armor', name: 'Rustning', f: 'armor', fmt: v => num(v, 0), base: G => G.hero.armor, val: G => Math.round(G.mods.armor) + ' (-' + Math.round(armorRed(G.mods.armor) * 100) + ' % skade)', desc: 'Reduserer skaden du tar. Effekten flater ut jo høyere den blir.' },
  { id: 'dr', name: 'Skadereduksjon', f: 'dr', fmt: v => '-' + Math.round(v * 100) + ' %', val: G => '-' + Math.round(G.mods.dr * 100) + ' %', desc: 'Egen reduksjon i tillegg til rustning (maks -60 %).' },
  { id: 'dodge', name: 'Unnvikelse', f: 'dodge', fmt: pct, val: G => Math.round(G.mods.dodge * 100) + ' %', desc: 'Sjanse til å unngå et treff helt (maks 60 %).' },
  { id: 'thorns', name: 'Torner', f: 'thorns', fmt: v => num(v, 0), val: G => plain(G.mods.thorns, 0), desc: 'Fiender rundt deg tar skade hver gang du blir truffet.' },
  { id: 'revive', name: 'Gjenreisninger', f: 'revive', fmt: v => num(v, 0), val: G => plain(G.mods.revive, 0) + (G.p.revived ? ' (brukt ' + G.p.revived + ')' : ''), desc: 'Hvor mange ganger du gjenreises med halvt liv.' },
  { id: 'speed', name: 'Fart', f: 'speed', fmt: pct, val: G => pct(G.mods.speed - 1), desc: 'Hvor raskt du løper (sprint gir +45 %).' },
  { id: 'jumps', name: 'Ekstra hopp', f: 'jumps', fmt: v => num(v, 0), val: G => plain(G.mods.jumps, 0), desc: 'Hopp i lufta (Hopoo Feather).' },
  { id: 'quail', name: 'Sprinthopp-boost', f: 'quail', fmt: v => num(v * 10, 0) + ' m/s', val: G => plain(G.mods.quail * 10, 0) + ' m/s', desc: 'Ekstra fart når du hopper mens du sprinter (Wax Quail).' },
  { id: 'dashCd', name: 'Dash-ladning', f: 'dashCd', fmt: pct, val: G => pct(1 / G.mods.dashCdM - 1), desc: 'Hvor raskt Shift-ferdigheten lader seg.' },
  { id: 'magnet', name: 'Plukkradius', f: 'magnet', fmt: pct, val: G => pct(G.mods.magnet - 1), desc: 'Hvor langt unna du trekker til deg helbredelseskuler.' },
  { id: 'xp', name: 'Erfaring', f: 'xp', fmt: pct, val: G => pct(G.mods.xp - 1), desc: 'Hvor mye erfaring du får per drap.' },
  { id: 'silver', name: 'Gull', f: 'silver', fmt: pct, val: G => pct(G.mods.silver - 1), desc: 'Hvor mye gull fiender gir.' },
  { id: 'luck', name: 'Flaks', f: 'luck', fmt: pct, val: G => pct(G.mods.luck), desc: 'Bedre sjanse for sjeldne gjenstander fra kister, og flere drops fra fiender.' },
  { id: 'chestDisc', name: 'Rabatt på kister', f: 'chestDisc', fmt: v => '-' + Math.round(v * 100) + ' %', val: G => '-' + Math.round(G.mods.chestDisc * 100) + ' %', desc: 'Lavere pris på kister og skrin (maks -50 %).' },
  { id: 'curse', name: 'Forbannelse', f: 'curse', fmt: pct, val: G => pct(G.mods.curse), desc: 'Fiender får mer liv, fart og kommer oftere, men du får mer gull og erfaring.' },
];

function run(mod, lvl, G) { const m = modDefaults(); mod(lvl, m); return m; }

// kilder for en egenskap: [{src, text}]
export function breakdown(G) {
  const sources = [];
  const sm = (G.meta && G.meta.smia) || {};
  for (const k in sm) if (SMIA[k] && sm[k]) sources.push({ name: SMIA[k].name + ' (smia ' + sm[k] + ')', m: run(SMIA[k].mod, sm[k], G) });
  for (const k in G.items) if (ITEMS[k] && ITEMS[k].mod) sources.push({ name: ITEMS[k].name + (G.items[k] > 1 ? ' x' + G.items[k] : ''), m: run(ITEMS[k].mod, G.items[k], G) });
  const b = G.p.buffT > 0 && G.p.buff ? G.p.buff : null;
  if (b) { const m = modDefaults(); m.as = b.as || 0; m.speed = b.speed || 0; sources.push({ name: 'Aktiv ferdighet', m }); }
  if (G.p.huntT > 0) { const m = modDefaults(); m.as = 1; sources.push({ name: 'Rovdyrmerke', m }); }
  if (G.items.ulveinstinkt && G.pred) { const m = modDefaults(); m.as = 0.07 * G.pred * G.items.ulveinstinkt; sources.push({ name: 'Ulveinstinkt (' + G.pred + ' lag)', m }); }
  return STAT_DEFS.map(d => {
    const parts = [];
    if (d.base) { const b0 = d.base(G); if (b0) parts.push({ src: 'Grunnverdi (' + G.hero.name + ')', text: d.fmt(b0) }); }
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

