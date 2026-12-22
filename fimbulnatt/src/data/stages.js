// Baner (miljøer) etter Risk of Rain 2: fem trinn som gjentar, siste kamp og skjulte riker.
// Alle tegnes prosedyralt av view.js ut fra disse temaene (palett, tåke, terrengtype, rekvisitter, partikler).
// terrain.style: hills | plateaus | terraces | dunes | swamp | canyon | crater | island | arena
// banene er gjort større enn før: radius ×1,55 (skjulte riker ×1,25, siste kamp uendret), og innholdet vokser med arealet
const S = (id, name, stage, quote, desc, o) => {
  const st = { id, name, stage, quote, desc, R: 125, ...o };
  const k = st.final ? 1 : (st.hidden || st.R < 100 ? 1.25 : 1.55), a = k * k * 0.75;
  st.R = Math.round(st.R * k);
  if (k > 1) { for (const f of ['rocks', 'ruins', 'arches', 'mesas']) if (st[f] != null) st[f] = Math.round(st[f] * a); if (st.trees) st.trees = { ...st.trees, n: Math.round(st.trees.n * a) }; }
  return st;
};

export const STAGES = {
  // ---------- trinn 1 ----------
  titanic: S('titanic', 'Titanic Plains', 1, 'You dream of rolling hills.', 'Giant stone arches rise above a cracked lowland.', {
    sky: '#7fb6e6', fog: '#b6d4e4', fogD: 0.0042, hemi: ['#cfe6ff', '#7a8a4a', 1.15], sun: ['#fff1d0', 3.4, [-24, 28, 14]],
    ground: ['#6f7f3c', '#a39a55', '#c9b684'], terrain: { style: 'hills', amp: 4.2 }, trees: { n: 150, tint: '#9fbf6a', s: 1 }, rocks: 90, ruins: 14, arches: 5, mesas: 4, particles: 'pollen', fx: 'grass' }),
  roost: S('roost', 'Distant Roost', 1, 'You dream of waves crashing against cliffs.', 'Spire-like rock formations rise through the fog. Birds guard the heights.', {
    sky: '#6d8fa8', fog: '#93aab8', fogD: 0.0105, hemi: ['#b8cde0', '#4d5a50', 1.05], sun: ['#ffe9c8', 2.9, [-20, 24, 18]],
    ground: ['#556846', '#7a7f64', '#aaa58c'], terrain: { style: 'plateaus', amp: 11, f: 1.1 }, trees: { n: 70, tint: '#7fa070', s: 1 }, rocks: 110, ruins: 4, arches: 0, mesas: 7, particles: 'mist' }),
  siphoned: S('siphoned', 'Siphoned Forest', 1, 'You dream of fire and ice.', 'A snowy forest with giant trees and platforms at varying heights.', {
    sky: '#8fb0d0', fog: '#cfdde8', fogD: 0.0075, hemi: ['#dbe9ff', '#8d9bb0', 1.2], sun: ['#fff4e0', 3.0, [-18, 26, 16]],
    ground: ['#d7e0ea', '#b4c3d4', '#8fa2b8'], terrain: { style: 'terraces', amp: 2, steps: 4, stepH: 2.2 }, trees: { n: 180, tint: '#d8e8f0', s: 1.5 }, rocks: 60, ruins: 6, arches: 0, mesas: 3, particles: 'snow' }),
  verdant: S('verdant', 'Verdant Falls', 1, 'You dream of sweet fruit and bitter promises.', 'Giant plants with water-filled leaves.', {
    sky: '#7cc4d8', fog: '#a6dccb', fogD: 0.0075, hemi: ['#d6fff0', '#4e7a3a', 1.2], sun: ['#fffbd6', 3.2, [-16, 26, 20]],
    ground: ['#3f8a45', '#6fb35a', '#c6d98a'], terrain: { style: 'swamp', amp: 3.2, water: -0.6, liq: 'water', liqCol: '#58c7c0' }, trees: { n: 170, tint: '#6fe08a', s: 1.7 }, rocks: 50, ruins: 4, arches: 0, mesas: 4, particles: 'pollen' }),
  viscous: S('viscous', 'Viscous Falls', 1, 'You dream of waterfalls bursting through the foliage.', 'A poisonous, phosphor-green jungle with waterfalls.', {
    sky: '#6fb0a0', fog: '#8fc8a0', fogD: 0.009, hemi: ['#d0ffd8', '#3c6a3a', 1.1], sun: ['#f4ffd0', 3.0, [-16, 26, 20]],
    ground: ['#2f6c44', '#58a352', '#a5cf6f'], terrain: { style: 'swamp', amp: 3.6, water: -0.4, liq: 'water', liqCol: '#7be0a0' }, trees: { n: 160, tint: '#8dff9a', s: 1.6 }, rocks: 40, ruins: 4, arches: 0, mesas: 4, particles: 'spores' }),
  shattered: S('shattered', 'Shattered Abodes', 1, 'You dream of lost poetry.', 'Ruined houses of golden stone in the mist.', {
    sky: '#c9a77a', fog: '#d9bf94', fogD: 0.0075, hemi: ['#ffe9c4', '#7a6040', 1.1], sun: ['#ffd9a0', 3.2, [-20, 20, 18]],
    ground: ['#8a7a58', '#b09c70', '#d6c394'], terrain: { style: 'terraces', amp: 2, steps: 3, stepH: 2.6 }, trees: { n: 40, tint: '#c9b070', s: 1 }, rocks: 90, ruins: 36, arches: 3, mesas: 3, particles: 'ash' }),
  disturbed: S('disturbed', 'Disturbed Impact', 1, 'You dream of sharp shards.', 'An impact zone of purple crystals.', {
    sky: '#4a3a7a', fog: '#6a528e', fogD: 0.0075, hemi: ['#c8b4ff', '#3a2a5a', 1.0], sun: ['#e3d0ff', 2.8, [-18, 22, 14]],
    ground: ['#3c3058', '#5e4a88', '#9c82c8'], terrain: { style: 'crater', amp: 4.5 }, trees: { n: 20, tint: '#b890ff', s: 1 }, rocks: 120, ruins: 8, arches: 0, mesas: 5, particles: 'spores' }),
  // ---------- trinn 2 ----------
  aqueduct: S('aqueduct', 'Abandoned Aqueduct', 2, 'You dream of sand beneath your feet.', 'Enormous skeletons and tar pits. A tar aqueduct dominates the landscape.', {
    sky: '#d79f62', fog: '#d8a36c', fogD: 0.0072, hemi: ['#ffe2b0', '#8a5a30', 1.15], sun: ['#ffc880', 3.5, [-22, 20, 16]],
    ground: ['#b88a50', '#d6a666', '#ebc88c'], terrain: { style: 'dunes', amp: 7, water: -1.6, liq: 'tar', liqCol: '#1b1512' }, trees: { n: 14, tint: '#7a6a40', s: 1 }, rocks: 90, ruins: 16, arches: 7, mesas: 4, particles: 'dust' }),
  wetland: S('wetland', 'Wetland Aspect', 2, 'You dream of twisted roots.', 'Stone ruins and swampy pools.', {
    sky: '#7a9a8a', fog: '#8aa890', fogD: 0.0085, hemi: ['#cfe8d8', '#4a5a3a', 1.05], sun: ['#e8f0c8', 2.8, [-18, 22, 16]],
    ground: ['#46603a', '#6f8248', '#a8a468'], terrain: { style: 'swamp', amp: 3, water: -0.5, liq: 'water', liqCol: '#4f7a5a' }, trees: { n: 140, tint: '#7a9a60', s: 1.3 }, rocks: 60, ruins: 28, arches: 2, mesas: 3, particles: 'spores' }),
  aphelian: S('aphelian', 'Aphelian Sanctuary', 2, 'You dream of clarity.', 'A marble temple above still water.', {
    sky: '#8cb4dc', fog: '#bcd2e8', fogD: 0.0062, hemi: ['#e8f2ff', '#6a8aa8', 1.2], sun: ['#fff6e6', 3.2, [-20, 28, 14]],
    ground: ['#8fa8a0', '#b8c8c0', '#e0e6e0'], terrain: { style: 'terraces', amp: 2, steps: 3, stepH: 2.4, water: -2.2, liq: 'water', liqCol: '#7fc8e8' }, trees: { n: 30, tint: '#cfe8d0', s: 1 }, rocks: 40, ruins: 40, arches: 5, mesas: 4, particles: 'mist' }),
  reformed: S('reformed', 'Reformed Altar', 2, 'You dream of refuge.', 'A transformed altar in purple and white.', {
    sky: '#5a4a88', fog: '#7a6aa0', fogD: 0.0082, hemi: ['#e0d4ff', '#4a3a68', 1.05], sun: ['#f4e8ff', 2.9, [-18, 24, 14]],
    ground: ['#4a3f6a', '#7c70a8', '#c4bce0'], terrain: { style: 'terraces', amp: 2, steps: 3, stepH: 2.6 }, trees: { n: 20, tint: '#c4a8ff', s: 1 }, rocks: 50, ruins: 34, arches: 4, mesas: 3, particles: 'spores' }),
  glimmer: S('glimmer', 'Glimmer Cave', 2, 'You dream of light that never reached the surface.', 'A vast cave beneath the mountain: glowing crystals, hanging rocks, and open halls to race through.', {
    R: 110, sky: '#0a0c24', fog: '#1c2052', fogD: 0.0085, hemi: ['#b4b0ff', '#33265a', 1.7], sun: ['#c0b8ff', 2.2, [-12, 26, 10]],
    ground: ['#3a3262', '#5e54a2', '#9c92dc'], terrain: { style: 'hills', amp: 3.4 }, trees: { n: 0, tint: '#888', s: 1 }, rocks: 90, ruins: 6, arches: 0, mesas: 4, caves: 5, cavern: true, particles: 'spores', fx: null }),
  // ---------- trinn 3 ----------
  rallypoint: S('rallypoint', 'Rallypoint Delta', 3, 'You dream of gentle snowfall.', 'The remains of a makeshift camp from the UES Contact Light, out on the tundra.', {
    sky: '#7d90b8', fog: '#aab9d4', fogD: 0.0085, hemi: ['#d8e4ff', '#8a96b4', 1.2], sun: ['#e8f0ff', 2.6, [-16, 20, 18]],
    ground: ['#dfe7f2', '#b9c7dd', '#8896b4'], terrain: { style: 'hills', amp: 4.5 }, trees: { n: 110, tint: '#e6f0f8', s: 1.3 }, rocks: 90, ruins: 12, arches: 0, mesas: 4, particles: 'snow' }),
  scorched: S('scorched', 'Scorched Acres', 3, 'You dream of ash and embers.', 'Large circular platforms and embers in the air.', {
    sky: '#7a3a22', fog: '#a2502c', fogD: 0.0078, hemi: ['#ffb27a', '#4a2418', 1.05], sun: ['#ff9050', 3.3, [-20, 16, 18]],
    ground: ['#3a2a24', '#6a3c28', '#a8643a'], terrain: { style: 'terraces', amp: 2, steps: 4, stepH: 2.4 }, trees: { n: 30, tint: '#a06a3c', s: 1.2 }, rocks: 120, ruins: 12, arches: 0, mesas: 6, particles: 'embers' }),
  sulfur: S('sulfur', 'Sulfur Pools', 3, 'You dream of yellow lakes.', 'Terraced sulfur pools with bridges and caves.', {
    sky: '#c8b45a', fog: '#c9b86a', fogD: 0.0095, hemi: ['#fff0a0', '#6a5a2a', 1.1], sun: ['#ffe890', 3.0, [-18, 22, 16]],
    ground: ['#8a7e3c', '#b8a850', '#dccf84'], terrain: { style: 'terraces', amp: 2, steps: 4, stepH: 2.0, water: -1.6, liq: 'sulfur', liqCol: '#d6cf3a' }, trees: { n: 24, tint: '#8a8a40', s: 1 }, rocks: 100, ruins: 6, arches: 2, mesas: 5, particles: 'sulfur' }),
  treeborn: S('treeborn', 'Treeborn Colony', 3, 'You dream of roots that hold the world together.', 'A colony inside a giant tree.', {
    sky: '#3a6a4a', fog: '#5a8a58', fogD: 0.0115, hemi: ['#d0ffc0', '#2a4a2a', 1.0], sun: ['#e8ffb8', 2.6, [-16, 24, 14]],
    ground: ['#3a5a2c', '#6a8a3c', '#b4c46a'], terrain: { style: 'terraces', amp: 2, steps: 4, stepH: 2.4 }, trees: { n: 130, tint: '#8ac060', s: 1.9 }, rocks: 40, ruins: 12, arches: 0, mesas: 4, particles: 'spores' }),
  // ---------- trinn 4 ----------
  abyssal: S('abyssal', 'Abyssal Depths', 4, 'You dream of flames beneath the earth.', 'Lava caves, glowing fissures, and scorched rock.', {
    sky: '#4a1409', fog: '#6a2010', fogD: 0.0098, hemi: ['#ffa070', '#3a1610', 1.25], sun: ['#ff8040', 3.0, [-14, 18, 14]],
    ground: ['#3a2218', '#5e3020', '#9a5232'], terrain: { style: 'crater', amp: 5, water: -1.4, liq: 'lava', liqCol: '#ff5a1c' }, trees: { n: 0, tint: '#333', s: 1 }, rocks: 140, ruins: 6, arches: 0, mesas: 6, particles: 'embers' }),
  siren: S('siren', "Siren's Call", 4, 'You dream of a ship calling to you.', 'A red ravine with a wrecked ship and an otherworldly call.', {
    sky: '#d98a6a', fog: '#d9966a', fogD: 0.0085, hemi: ['#ffd0b0', '#7a4430', 1.1], sun: ['#ffb070', 3.2, [-20, 18, 16]],
    ground: ['#8a4a34', '#b4663e', '#d8946a'], terrain: { style: 'canyon', amp: 9 }, trees: { n: 20, tint: '#a0604a', s: 1 }, rocks: 130, ruins: 20, arches: 4, mesas: 5, particles: 'dust' }),
  sundered: S('sundered', 'Sundered Grove', 4, 'You dream of a forest that broke apart.', 'A twilight forest with shattered trees and floating fragments.', {
    sky: '#4a3a78', fog: '#6a5a98', fogD: 0.0085, hemi: ['#c8bcff', '#2e2a58', 1.0], sun: ['#e6dcff', 2.7, [-16, 24, 14]],
    ground: ['#2e3a58', '#4e5e88', '#8a9ec8'], terrain: { style: 'terraces', amp: 2, steps: 4, stepH: 2.2 }, trees: { n: 130, tint: '#8a9eff', s: 1.7 }, rocks: 70, ruins: 10, arches: 4, mesas: 4, particles: 'spores' }),
  helminth: S('helminth', 'Helminth Hatchery', 4, 'You dream of a brooding hunger.', 'An organic hatchery in red and purple.', {
    sky: '#5a1a38', fog: '#7a2a4a', fogD: 0.0105, hemi: ['#ff9ac8', '#3a1228', 1.0], sun: ['#ff6aa0', 2.6, [-14, 20, 14]],
    ground: ['#3a1428', '#6a2448', '#b04a7a'], terrain: { style: 'crater', amp: 4 }, trees: { n: 40, tint: '#c04a7a', s: 1.4 }, rocks: 80, ruins: 8, arches: 0, mesas: 4, particles: 'spores' }),
  // ---------- trinn 5 og siste ----------
  sky: S('sky', 'Sky Meadow', 5, 'You dream of a moonlit meadow.', 'A moonlit meadow with lunar pillars and floating rocks.', {
    sky: '#0d1230', fog: '#1c2552', fogD: 0.0052, hemi: ['#8aa8ff', '#1a2a3a', 0.9], sun: ['#a8c4ff', 2.4, [-16, 26, 12]],
    ground: ['#2a5a3a', '#4a8a56', '#9cd08a'], terrain: { style: 'island', amp: 4 }, trees: { n: 40, tint: '#6ab070', s: 1.2 }, rocks: 80, ruins: 14, arches: 4, mesas: 5, particles: 'pollen', stars: true }),
  commencement: S('commencement', 'Commencement', 6, 'You dream of the end.', 'The moon\'s surface. Here awaits the one who calls himself king.', {
    R: 80, sky: '#0a0e1c', fog: '#1a2236', fogD: 0.0045, hemi: ['#a8b8e0', '#303a52', 0.95], sun: ['#cfdcff', 2.8, [-18, 22, 12]],
    ground: ['#6a7488', '#8d98ac', '#c0c8d8'], terrain: { style: 'arena', amp: 6 }, trees: { n: 0, tint: '#888', s: 1 }, rocks: 40, ruins: 10, arches: 6, mesas: 0, particles: 'dust', stars: true, final: true }),

  // ---------- nordiske baner (nye) ----------
  heath: S('heath', 'Heather Moor', 1, 'You dream of heather and low skies.', 'A russet heath beneath heavy skies. Cairns and giant boulders from the Ice Age.', {
    sky: '#8a8fa8', fog: '#a7a6b4', fogD: 0.0072, hemi: ['#d8d4e8', '#6a4a52', 1.1], sun: ['#ffe8d0', 2.8, [-22, 22, 16]],
    ground: ['#6a4a52', '#8f6a60', '#c4a08a'], terrain: { style: 'hills', amp: 5.2 }, trees: { n: 70, tint: '#8a8a60', s: 1.1 }, rocks: 130, ruins: 6, arches: 2, mesas: 4, particles: 'pollen', fx: 'grass' }),
  fjord: S('fjord', 'Fjord Shore', 1, 'You dream of a fjord without end.', 'Steep cliffs and cold, blue fjord water. Old boathouses remain on the shore.', {
    sky: '#7ea6c8', fog: '#a9c4d6', fogD: 0.0082, hemi: ['#d8ecff', '#5a6a70', 1.15], sun: ['#fff4dc', 3.0, [-20, 24, 16]],
    ground: ['#5c6a58', '#8a9478', '#bfc4a4'], terrain: { style: 'plateaus', amp: 9, f: 0.9, water: -2.4, liq: 'water', liqCol: '#3f7fa8' }, trees: { n: 140, tint: '#6f9a74', s: 1.3 }, rocks: 130, ruins: 6, arches: 0, mesas: 6, particles: 'mist' }),
  birch: S('birch', 'Birch Forest', 1, 'You dream of white trunks in the mist.', 'Dense birch forest with moss, fog, and ancient sacrificial stones.', {
    sky: '#9fb8a8', fog: '#c0d0be', fogD: 0.0092, hemi: ['#f0ffe8', '#5a6a40', 1.15], sun: ['#fff8d8', 2.9, [-18, 26, 16]],
    ground: ['#566a3c', '#7e9650', '#c0cc90'], terrain: { style: 'hills', amp: 3.4 }, trees: { n: 220, tint: '#c4dca0', s: 1.35 }, rocks: 70, ruins: 10, arches: 0, mesas: 2, particles: 'pollen', fx: 'grass' }),
  // trinn 2
  stave: S('stave', 'Stave Church Ruins', 2, 'You dream of a bell that no longer rings.', 'Weathered wooden towers and stone foundations on a windswept hill.', {
    sky: '#6a7288', fog: '#8c92a4', fogD: 0.0088, hemi: ['#d0d6ea', '#4a4a50', 1.05], sun: ['#e8e4f4', 2.6, [-18, 22, 14]],
    ground: ['#4e5648', '#78806a', '#a8aa92'], terrain: { style: 'terraces', amp: 2.4, steps: 3, stepH: 2.2 }, trees: { n: 60, tint: '#6a8068', s: 1.2 }, rocks: 70, ruins: 44, arches: 4, mesas: 3, particles: 'ash' }),
  myr: S('myr', 'Marshland', 2, 'You dream of black water and forgotten sacrifices.', 'A black marsh with rotten logs and eerie lights above the mud.', {
    sky: '#4a5a52', fog: '#5e7066', fogD: 0.0125, hemi: ['#c4dcc8', '#3a4a34', 1.15], sun: ['#e0f0d0', 2.6, [-16, 22, 14]],
    ground: ['#3c4c34', '#62743f', '#a0a46c'], terrain: { style: 'swamp', amp: 2.6, water: -0.4, liq: 'water', liqCol: '#1f2f2a' }, trees: { n: 110, tint: '#6a7a50', s: 1.3 }, rocks: 40, ruins: 12, arches: 0, mesas: 2, particles: 'spores' }),
  // trinn 3
  jotun: S('jotun', 'Jotunheimen', 3, 'You dream of the home of the jötnar.', 'An icy chasm between stone towers larger than anything you\'ve ever seen.', {
    sky: '#8aa0c0', fog: '#b4c4dc', fogD: 0.0078, hemi: ['#e0ecff', '#7a8aa8', 1.2], sun: ['#f4f8ff', 2.8, [-20, 24, 14]],
    ground: ['#8a96a8', '#b4bece', '#e2e8f2'], terrain: { style: 'canyon', amp: 11 }, trees: { n: 30, tint: '#d0e0ec', s: 1.5 }, rocks: 140, ruins: 6, arches: 3, mesas: 7, particles: 'snow' }),
  glacier: S('glacier', 'The Glacier', 3, 'You dream of blue light beneath the ice.', 'A glacier with deep crevasses and expanses of smooth ice.', {
    sky: '#9cc4e8', fog: '#c8e0f2', fogD: 0.0068, hemi: ['#eaf6ff', '#8ab0d0', 1.25], sun: ['#ffffff', 3.2, [-18, 28, 12]],
    ground: ['#c4dcec', '#e4f0f8', '#ffffff'], terrain: { style: 'plateaus', amp: 7, f: 1.3 }, trees: { n: 0, tint: '#ddd', s: 1 }, rocks: 90, ruins: 2, arches: 4, mesas: 6, particles: 'snow' }),
  // trinn 4
  muspel: S('muspel', 'Muspelheim', 4, 'You dream of fire that never dies.', 'The fire realm\'s black stone and rivers of glowing lava.', {
    sky: '#5a1208', fog: '#7a1a08', fogD: 0.0088, hemi: ['#ffa060', '#4a1a10', 1.45], sun: ['#ff7a30', 3.3, [-14, 18, 14]],
    ground: ['#2e1a14', '#5a2c1c', '#b0602e'], terrain: { style: 'canyon', amp: 8, water: -1.8, liq: 'lava', liqCol: '#ff4a10' }, trees: { n: 0, tint: '#222', s: 1 }, rocks: 150, ruins: 8, arches: 3, mesas: 8, particles: 'embers' }),
  helheim: S('helheim', 'Helheim', 4, 'You dream of those who did not die in battle.', 'The cold realm of the dead: gray ash, pale light, and a kingdom that never sleeps.', {
    sky: '#2c3844', fog: '#46586a', fogD: 0.0112, hemi: ['#a8c8d8', '#202a34', 0.95], sun: ['#b8d8e8', 2.2, [-16, 22, 14]],
    ground: ['#2a323a', '#4a5864', '#8a9aa6'], terrain: { style: 'swamp', amp: 3.6, water: -0.8, liq: 'water', liqCol: '#2a6a74' }, trees: { n: 70, tint: '#7a8a96', s: 1.5 }, rocks: 90, ruins: 30, arches: 5, mesas: 3, particles: 'ash' }),
  // trinn 5
  bifrost: S('bifrost', 'Bifrost', 5, 'You dream of a bridge of rainbows.', 'The burning bridge between worlds, beneath the northern lights and stars.', {
    sky: '#0a1a30', fog: '#183a54', fogD: 0.0052, hemi: ['#98d8ff', '#20304a', 0.95], sun: ['#b8f0ff', 2.5, [-16, 26, 12]],
    ground: ['#3a5a7a', '#6a98c0', '#c0e8ff'], terrain: { style: 'island', amp: 3.4 }, trees: { n: 12, tint: '#9ae0ff', s: 1.1 }, rocks: 50, ruins: 24, arches: 8, mesas: 3, particles: 'mist', stars: true }),
  // ---------- skjulte riker ----------
  bazaar: S('bazaar', 'Bazaar Between Time', 0, 'You dream of a merchant between times.', 'Hidden realm: a quiet island in the purple void.', {
    R: 70, sky: '#14082a', fog: '#2a1850', fogD: 0.0055, hemi: ['#b89aff', '#2a1850', 1.0], sun: ['#d8c4ff', 2.4, [-14, 24, 12]],
    ground: ['#3a2a68', '#6a52a8', '#a898e0'], terrain: { style: 'island', amp: 2 }, trees: { n: 0, tint: '#888', s: 1 }, rocks: 24, ruins: 12, arches: 3, mesas: 2, particles: 'spores', stars: true, hidden: true }),
  gilded: S('gilded', 'Gilded Coast', 0, 'You dream of gold by the sea.', 'Hidden realm: a golden coast with a guardian lighthouse.', {
    sky: '#e8c070', fog: '#f0cf8c', fogD: 0.0062, hemi: ['#fff2c8', '#8a6a30', 1.2], sun: ['#ffe2a0', 3.5, [-20, 22, 16]],
    ground: ['#c8a050', '#e2bf6a', '#f4dc9a'], terrain: { style: 'dunes', amp: 3, water: -1.4, liq: 'water', liqCol: '#e6c068' }, trees: { n: 10, tint: '#d8b050', s: 1 }, rocks: 80, ruins: 18, arches: 4, mesas: 4, particles: 'dust', hidden: true }),
  moment: S('moment', 'A Moment, Whole', 0, 'You dream of a moment.', 'Hidden realm: white stone beneath an endless sunset.', {
    R: 90, sky: '#f0b08a', fog: '#f4cfa8', fogD: 0.0042, hemi: ['#fff0e0', '#8a6a5a', 1.2], sun: ['#ffd8b0', 3.4, [-20, 14, 16]],
    ground: ['#d0c0b0', '#e6d8c8', '#fff4e6'], terrain: { style: 'island', amp: 3 }, trees: { n: 0, tint: '#888', s: 1 }, rocks: 30, ruins: 26, arches: 8, mesas: 3, particles: 'mist', hidden: true }),
  fractured: S('fractured', 'A Moment, Fractured', 0, 'You dream of a shattered moment.', 'Hidden realm: fragments of a world in the void.', {
    R: 90, sky: '#1a1030', fog: '#2a2050', fogD: 0.0058, hemi: ['#a8a0ff', '#201840', 0.95], sun: ['#c8c0ff', 2.5, [-14, 22, 14]],
    ground: ['#2a2848', '#4a4880', '#8a88c8'], terrain: { style: 'island', amp: 5 }, trees: { n: 0, tint: '#888', s: 1 }, rocks: 70, ruins: 24, arches: 6, mesas: 4, particles: 'ash', stars: true, hidden: true }),
  voidfields: S('voidfields', 'Void Fields', 0, 'You dream of an empty field.', 'Hidden Realm: a purple void with cells that must be stabilized.', {
    sky: '#2a1048', fog: '#40206a', fogD: 0.0075, hemi: ['#d0a0ff', '#2a1048', 1.0], sun: ['#e0b8ff', 2.4, [-14, 22, 14]],
    ground: ['#3a1e5a', '#6a3a9a', '#a878d8'], terrain: { style: 'hills', amp: 3 }, trees: { n: 30, tint: '#b078ff', s: 1.2 }, rocks: 70, ruins: 8, arches: 0, mesas: 3, particles: 'spores', hidden: true }),
  planetarium: S('planetarium', 'Planetarium', 0, 'You dream of stars in a dome.', 'Hidden Realm: a dome of stars and brass.', {
    R: 70, sky: '#060c20', fog: '#101c3c', fogD: 0.005, hemi: ['#90b0ff', '#101c3c', 0.95], sun: ['#b8ccff', 2.4, [-14, 24, 12]],
    ground: ['#303a60', '#505e90', '#9aa8d8'], terrain: { style: 'arena', amp: 4 }, trees: { n: 0, tint: '#888', s: 1 }, rocks: 20, ruins: 24, arches: 6, mesas: 2, particles: 'dust', stars: true, hidden: true }),
  bulwark: S('bulwark', "Bulwark's Ambry", 0, 'You dream of a vault.', 'Hidden Realm: a dark vault beneath the world.', {
    R: 70, sky: '#0a0a12', fog: '#16161f', fogD: 0.012, hemi: ['#a0a8c8', '#2c2c3a', 1.35], sun: ['#b4bcdc', 2.8, [-14, 22, 12]],
    ground: ['#34343f', '#52526a', '#8a8aa6'], terrain: { style: 'arena', amp: 3 }, trees: { n: 0, tint: '#555', s: 1 }, rocks: 20, ruins: 34, arches: 8, mesas: 2, particles: 'dust', hidden: true }),

  yggdrasil: S('yggdrasil', 'Yggdrasil\'s Roots', 0, 'You dream of the roots beneath all worlds.', 'Hidden Realm: enormous roots in a cavern, lit by a source far below.', {
    R: 80, sky: '#0c1a14', fog: '#1c3a2c', fogD: 0.0115, hemi: ['#a0ffc8', '#142a1e', 1.0], sun: ['#c8ffd8', 2.2, [-14, 24, 12]],
    ground: ['#2a3a24', '#4a6a38', '#9ac070'], terrain: { style: 'swamp', amp: 3, water: -0.8, liq: 'water', liqCol: '#3ad0a0' }, trees: { n: 60, tint: '#7ae0a0', s: 2.1 }, rocks: 50, ruins: 12, arches: 4, mesas: 3, particles: 'spores', hidden: true }),
  niflheim: S('niflheim', 'Niflheim', 0, 'You dream of the primordial mist.', 'Hidden Realm: the first world of mist, empty and cold.', {
    sky: '#aab8c8', fog: '#c4d0dc', fogD: 0.016, hemi: ['#f0f6ff', '#8090a0', 1.1], sun: ['#ffffff', 2.0, [-16, 20, 14]],
    ground: ['#a8b4c0', '#c8d2dc', '#eef2f6'], terrain: { style: 'dunes', amp: 4 }, trees: { n: 14, tint: '#e0e8f0', s: 1.2 }, rocks: 70, ruins: 10, arches: 3, mesas: 3, particles: 'snow', hidden: true }),
  valhall: S('valhall', 'Valhall', 0, 'You dream of a hall that is never full.', 'Hidden Realm: a golden hall beneath the sun, where the fallen feast.', {
    R: 75, sky: '#f0c880', fog: '#f4d89c', fogD: 0.0058, hemi: ['#fff4d0', '#9a7a3a', 1.2], sun: ['#ffe4a0', 3.6, [-20, 22, 16]],
    ground: ['#a88a50', '#d0b270', '#f2e0a8'], terrain: { style: 'arena', amp: 3 }, trees: { n: 0, tint: '#888', s: 1 }, rocks: 20, ruins: 30, arches: 10, mesas: 2, particles: 'dust', hidden: true }),
};

// banepuljer per trinn (rekkefølgen i løkka). Trinn 6 er Commencement.
export const STAGE_POOL = {
  1: ['titanic', 'roost', 'siphoned', 'verdant', 'viscous', 'shattered', 'disturbed', 'heath', 'fjord', 'birch'],
  2: ['aqueduct', 'wetland', 'aphelian', 'reformed', 'stave', 'myr', 'glimmer'],
  3: ['rallypoint', 'scorched', 'sulfur', 'treeborn', 'jotun', 'glacier'],
  4: ['abyssal', 'siren', 'sundered', 'helminth', 'muspel', 'helheim'],
  5: ['sky', 'bifrost'],
  6: ['commencement'],
};
export const MAIN_STAGES = Object.values(STAGES).filter(s => s.stage > 0).sort((a, b) => a.stage - b.stage);
export const HIDDEN_STAGES = Object.values(STAGES).filter(s => s.stage === 0);

// vanskelighetsgrader (RoR2): verdi brukes i tidsfaktoren
export const DIFFS = {
  // dmg/hp/spd: fiendens grunnverdier, lvl: hvor raskt skaden vokser per nivå, late: ekstra sen-spill-skalering, cr: spawn-kreditter, el: elitesjanse, cap: maks andel av livet ett treff kan ta
  drizzle: { name: 'Drizzle', stg: 1.12, dust: 0.8, val: 1, dmg: 0.8, hp: 1, spd: 1, lvl: 1, late: 0.5, cr: 0.85, el: 0.7, cap: 0.6, alive: 0.9, desc: 'Easy. Enemies deal less damage, and you have more health.' },
  rainstorm: { name: 'Rainstorm', stg: 1.15, dust: 1, val: 2, dmg: 1.05, hp: 1, spd: 1, lvl: 1.1, late: 1, cr: 1, el: 1, cap: 0.7, alive: 1, desc: 'Standard. The game as it is meant to be played.' },
  monsoon: { name: 'Monsoon', stg: 1.18, dust: 1.5, val: 4, dmg: 1.45, hp: 1.7, spd: 1.1, lvl: 1.9, late: 3, cr: 1.7, el: 2.1, cap: 0.9, alive: 1.2, desc: 'Very difficult. Enemies hit much harder, take far more punishment, arrive in large numbers, and scale quickly. You must build perfectly and use the altars wisely.' },
  typhoon: { name: 'Typhoon', tpMin: 36, val: 6, dmg: 1.7, hp: 2.4, spd: 1.17, lvl: 2.6, late: 5, cr: 2.5, el: 3.2, cap: 1.0, alive: 1.5, stg: 1.2, dust: 2.2, desc: 'For veterans. Even tougher enemies, denser hordes, and more elites. Bosses arrive with elite escorts, and the teleporter never charges faster than 36 s.' },
  ragnarok: { name: 'Ragnarok', tpMin: 52, val: 9, dmg: 1.6, hp: 3.0, spd: 1.24, lvl: 2.8, late: 8, cr: 3.3, el: 4.0, cap: 1.0, alive: 1.5, stg: 1.26, dust: 3.2, nocap: true, desc: 'The end of the world. There is no limit to the number of enemies, only how quickly they arrive. The teleporter boss is joined by an extra boss, and things never calm down. The teleporter never charges faster than 52 s.' },
};
// delvanskeligheter (navn i RoR2 etter koeffisient)
export const SUBDIFF = [[0, 'Easy'], [1.5, 'Normal'], [3, 'Hard'], [4.5, 'Very Hard'], [6, 'Insane'], [8, 'Impossible'], [10, 'I SEE YOU'], [12, "I'M COMING FOR YOU"], [14, 'HAHAHAHA']];
