// Utvidelse av gjenstandslisten (25 nye). Statiske egenskaper har 'mod'. Resten kobles inn i extras.js (onHit, onKill, onHurt, onOpen, tickExtras, stageReset) eller recalc.
export const NEW_ITEMS = {
  // ---- vanlige ----
  sporstovler: { name: 'Trail Boots', rar: 0, desc: '+4 % speed and +3 % evasion', mod: (n, m) => { m.speed += 0.04 * n; m.dodge += 0.03 * n; } },
  lommeur: { name: 'Pocket Watch', rar: 0, desc: '+4 % attack speed and -5 % skill cooldown', mod: (n, m) => { m.as += 0.04 * n; m.skillCd += 0.05 * n; } },
  glassperle: { name: 'Glass Bead', rar: 0, desc: '+15 % critical damage', mod: (n, m) => { m.critMul += 0.15 * n; } },
  kobberlenke: { name: 'Copper Chain', rar: 0, desc: '+3 armor and +0,2 health per second', mod: (n, m) => { m.armor += 3 * n; m.regen += 0.2 * n; } },
  magnetstein: { name: 'Lodestone', rar: 0, desc: '+25 % pickup radius and +5 % experience', mod: (n, m) => { m.magnet += 0.25 * n; m.xp += 0.05 * n; } },
  sparegris: { name: 'Piggy Bank', rar: 0, desc: '+15 % gold from enemies and -4 % chest prices', mod: (n, m) => { m.silver += 0.15 * n; m.chestDisc += 0.04 * n; } },
  ankerlodd: { name: 'Anchor Weight', rar: 0, desc: '+5 % max health and +3 armor', mod: (n, m) => { m.hp += 0.05 * n; m.armor += 3 * n; } },
  kikkert: { name: 'Spyglass', rar: 0, desc: '+8 % skill size and +5 % projectile speed', mod: (n, m) => { m.area += 0.08 * n; m.pspd += 0.05 * n; } },
  tennbrikke: { name: 'Flint Chip', rar: 0, desc: '+6 % crit chance and +5 % damage', mod: (n, m) => { m.crit += 0.06 * n; m.dmg += 0.05 * n; } },
  // ---- uvanlige ----
  blodpakt: { name: 'Blood Pact', rar: 1, desc: '+3 % life steal and +15 % damage when you have less than half your health', mod: (n, m) => { m.ls += 0.03 * n; m.low += 0.15 * n; } },
  giftpil: { name: 'Poison Dart', rar: 1, desc: 'Hits have a 10 % chance to poison the enemy' },
  ekkokammer: { name: 'Echo Chamber', rar: 1, desc: 'Hits have an 8 % chance to repeat themselves with 60 % damage' },
  jaktrop: { name: 'Hunter\'s Call', rar: 1, desc: 'Kills grant +20 % speed for 2 seconds' },
  adrenalin: { name: 'Adrenaline Shot', rar: 1, desc: 'When you are hit, you get +40 % attack speed for 3 seconds' },
  gnisteslipp: { name: 'Spark Loop', rar: 1, desc: 'When you open a chest or container, lightning strikes 3 nearby enemies' },
  skattejeger: { name: 'Treasure Sense', rar: 1, desc: '+12 % luck, +20 % pickup radius and -6 % chest prices', mod: (n, m) => { m.luck += 0.12 * n; m.magnet += 0.20 * n; m.chestDisc += 0.06 * n; } },
  skjoldkrans: { name: 'Barrier Wreath', rar: 1, desc: 'You gain a shield equal to 6 % of max health, and it refills at each new stage' },
  lynavleder: { name: 'Lightning Rod', rar: 1, desc: '+6 % evasion and +2 thorns', mod: (n, m) => { m.dodge += 0.06 * n; m.thorns += 2 * n; } },
  // ---- legendariske ----
  stormhjerte: { name: 'Storm Heart', rar: 2, desc: 'Every 5th hit sends a lightning arc to 4 enemies (150 % damage)' },
  sverdsvarm: { name: 'Sword Swarm', rar: 2, desc: 'Every 6 seconds, three spirit swords strike the nearest enemy (400 % damage)' },
  jernlunge: { name: 'Iron Lung', rar: 2, desc: '+15 % max health and +1,2 health per second', mod: (n, m) => { m.hp += 0.15 * n; m.regen += 1.2 * n; } },
  dommedagsur: { name: 'Doomsday Clock', rar: 2, desc: '+80 % damage after 20 seconds without being hit. Lost when you take damage' },
  prismeglass: { name: 'Prism Lens', rar: 2, desc: '+10 % crit chance and +50 % critical damage', mod: (n, m) => { m.crit += 0.10 * n; m.critMul += 0.5 * n; } },
  // ---- boss ----
  drageoye: { name: 'Dragon Eye', rar: 3, uniq: true, desc: '+20 % damage and +8 % crit chance. Hits have a 20 % chance to set the enemy on fire', mod: (n, m) => { m.dmg += 0.20; m.crit += 0.08; } },
  tidsglass: { name: 'Hourglass Heart', rar: 3, uniq: true, desc: '-20 % skill cooldown. Kills have a 12 % chance to reset all cooldowns', mod: (n, m) => { m.skillCd += 0.20; } },
};
