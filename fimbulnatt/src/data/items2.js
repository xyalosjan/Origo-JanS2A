// Utvidelse av gjenstandslisten (25 nye). Statiske egenskaper har 'mod'. Resten kobles inn i extras.js (onHit, onKill, onHurt, onOpen, tickExtras, stageReset) eller recalc.
export const NEW_ITEMS = {
  // ---- vanlige ----
  sporstovler: { name: 'Trail Boots', rar: 0, desc: '+4 % fart og +3 % unnvikelse', mod: (n, m) => { m.speed += 0.04 * n; m.dodge += 0.03 * n; } },
  lommeur: { name: 'Pocket Watch', rar: 0, desc: '+4 % angrepsfart og -5 % nedkjøling på ferdigheter', mod: (n, m) => { m.as += 0.04 * n; m.skillCd += 0.05 * n; } },
  glassperle: { name: 'Glass Bead', rar: 0, desc: '+15 % kritisk skade', mod: (n, m) => { m.critMul += 0.15 * n; } },
  kobberlenke: { name: 'Copper Chain', rar: 0, desc: '+3 rustning og +0,2 liv per sekund', mod: (n, m) => { m.armor += 3 * n; m.regen += 0.2 * n; } },
  magnetstein: { name: 'Lodestone', rar: 0, desc: '+25 % plukkradius og +5 % erfaring', mod: (n, m) => { m.magnet += 0.25 * n; m.xp += 0.05 * n; } },
  sparegris: { name: 'Piggy Bank', rar: 0, desc: '+15 % gull fra fiender og -4 % pris på kister', mod: (n, m) => { m.silver += 0.15 * n; m.chestDisc += 0.04 * n; } },
  ankerlodd: { name: 'Anchor Weight', rar: 0, desc: '+5 % maks liv og +3 rustning', mod: (n, m) => { m.hp += 0.05 * n; m.armor += 3 * n; } },
  kikkert: { name: 'Spyglass', rar: 0, desc: '+8 % størrelse på ferdigheter og +5 % prosjektilfart', mod: (n, m) => { m.area += 0.08 * n; m.pspd += 0.05 * n; } },
  tennbrikke: { name: 'Flint Chip', rar: 0, desc: '+6 % krittsjanse og +5 % skade', mod: (n, m) => { m.crit += 0.06 * n; m.dmg += 0.05 * n; } },
  // ---- uvanlige ----
  blodpakt: { name: 'Blood Pact', rar: 1, desc: '+3 % livsstjeling og +15 % skade når du har under halvparten av livet', mod: (n, m) => { m.ls += 0.03 * n; m.low += 0.15 * n; } },
  giftpil: { name: 'Poison Dart', rar: 1, desc: 'Treff har 10 % sjanse til å forgifte fienden' },
  ekkokammer: { name: 'Echo Chamber', rar: 1, desc: 'Treff har 8 % sjanse til å gjenta seg selv med 60 % skade' },
  jaktrop: { name: 'Hunter\'s Call', rar: 1, desc: 'Drap gir +20 % fart i 2 sekunder' },
  adrenalin: { name: 'Adrenaline Shot', rar: 1, desc: 'Når du blir truffet, får du +40 % angrepsfart i 3 sekunder' },
  gnisteslipp: { name: 'Spark Loop', rar: 1, desc: 'Når du åpner en kiste eller et skrin, slår lyn ned på 3 fiender i nærheten' },
  skattejeger: { name: 'Treasure Sense', rar: 1, desc: '+12 % flaks, +20 % plukkradius og -6 % pris på kister', mod: (n, m) => { m.luck += 0.12 * n; m.magnet += 0.20 * n; m.chestDisc += 0.06 * n; } },
  skjoldkrans: { name: 'Barrier Wreath', rar: 1, desc: 'Du får et skjold på 6 % av maks liv, og det fylles på ved hver ny bane' },
  lynavleder: { name: 'Lightning Rod', rar: 1, desc: '+6 % unnvikelse og +2 torner', mod: (n, m) => { m.dodge += 0.06 * n; m.thorns += 2 * n; } },
  // ---- legendariske ----
  stormhjerte: { name: 'Storm Heart', rar: 2, desc: 'Hvert 5. treff sender en lynbue til 4 fiender (150 % skade)' },
  sverdsvarm: { name: 'Sword Swarm', rar: 2, desc: 'Hvert 6. sekund slår tre ånde-sverd ned på nærmeste fiende (400 % skade)' },
  jernlunge: { name: 'Iron Lung', rar: 2, desc: '+15 % maks liv og +1,2 liv per sekund', mod: (n, m) => { m.hp += 0.15 * n; m.regen += 1.2 * n; } },
  dommedagsur: { name: 'Doomsday Clock', rar: 2, desc: '+80 % skade etter 20 sekunder uten å bli truffet. Mistes når du tar skade' },
  prismeglass: { name: 'Prism Lens', rar: 2, desc: '+10 % krittsjanse og +50 % kritisk skade', mod: (n, m) => { m.crit += 0.10 * n; m.critMul += 0.5 * n; } },
  // ---- boss ----
  drageoye: { name: 'Dragon Eye', rar: 3, uniq: true, desc: '+20 % skade og +8 % krittsjanse. Treff har 20 % sjanse til å sette fienden i brann', mod: (n, m) => { m.dmg += 0.20; m.crit += 0.08; } },
  tidsglass: { name: 'Hourglass Heart', rar: 3, uniq: true, desc: '-20 % nedkjøling på ferdigheter. Drap har 12 % sjanse til å nullstille alle nedkjølinger', mod: (n, m) => { m.skillCd += 0.20; } },
};
