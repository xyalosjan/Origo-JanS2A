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
  titanic: S('titanic', 'Titanic Plains', 1, 'Du drømmer om rullende åser.', 'Gigantiske steinbuer over et sprukket lavland.', {
    sky: '#7fb6e6', fog: '#b6d4e4', fogD: 0.0042, hemi: ['#cfe6ff', '#7a8a4a', 1.15], sun: ['#fff1d0', 3.4, [-24, 28, 14]],
    ground: ['#6f7f3c', '#a39a55', '#c9b684'], terrain: { style: 'hills', amp: 4.2 }, trees: { n: 150, tint: '#9fbf6a', s: 1 }, rocks: 90, ruins: 14, arches: 5, mesas: 4, particles: 'pollen', fx: 'grass' }),
  roost: S('roost', 'Distant Roost', 1, 'Du drømmer om bølger som slår mot klipper.', 'Jordspir stikker opp gjennom tåken. Fugler vokter høydene.', {
    sky: '#6d8fa8', fog: '#93aab8', fogD: 0.0105, hemi: ['#b8cde0', '#4d5a50', 1.05], sun: ['#ffe9c8', 2.9, [-20, 24, 18]],
    ground: ['#556846', '#7a7f64', '#aaa58c'], terrain: { style: 'plateaus', amp: 11, f: 1.1 }, trees: { n: 70, tint: '#7fa070', s: 1 }, rocks: 110, ruins: 4, arches: 0, mesas: 7, particles: 'mist' }),
  siphoned: S('siphoned', 'Siphoned Forest', 1, 'Du drømmer om ild og is.', 'Snødekt skog med store trær og plattformer i flere høyder.', {
    sky: '#8fb0d0', fog: '#cfdde8', fogD: 0.0075, hemi: ['#dbe9ff', '#8d9bb0', 1.2], sun: ['#fff4e0', 3.0, [-18, 26, 16]],
    ground: ['#d7e0ea', '#b4c3d4', '#8fa2b8'], terrain: { style: 'terraces', amp: 2, steps: 4, stepH: 2.2 }, trees: { n: 180, tint: '#d8e8f0', s: 1.5 }, rocks: 60, ruins: 6, arches: 0, mesas: 3, particles: 'snow' }),
  verdant: S('verdant', 'Verdant Falls', 1, 'Du drømmer om søte frukter og bitre løfter.', 'Gigantiske planter med vannfylte blader.', {
    sky: '#7cc4d8', fog: '#a6dccb', fogD: 0.0075, hemi: ['#d6fff0', '#4e7a3a', 1.2], sun: ['#fffbd6', 3.2, [-16, 26, 20]],
    ground: ['#3f8a45', '#6fb35a', '#c6d98a'], terrain: { style: 'swamp', amp: 3.2, water: -0.6, liq: 'water', liqCol: '#58c7c0' }, trees: { n: 170, tint: '#6fe08a', s: 1.7 }, rocks: 50, ruins: 4, arches: 0, mesas: 4, particles: 'pollen' }),
  viscous: S('viscous', 'Viscous Falls', 1, 'Du drømmer om fall som bryter ut av løvverket.', 'Giftig, fosforgrønn jungel med fossefall.', {
    sky: '#6fb0a0', fog: '#8fc8a0', fogD: 0.009, hemi: ['#d0ffd8', '#3c6a3a', 1.1], sun: ['#f4ffd0', 3.0, [-16, 26, 20]],
    ground: ['#2f6c44', '#58a352', '#a5cf6f'], terrain: { style: 'swamp', amp: 3.6, water: -0.4, liq: 'water', liqCol: '#7be0a0' }, trees: { n: 160, tint: '#8dff9a', s: 1.6 }, rocks: 40, ruins: 4, arches: 0, mesas: 4, particles: 'spores' }),
  shattered: S('shattered', 'Shattered Abodes', 1, 'Du drømmer om tapt poesi.', 'Knuste hus av gyllen stein i dis.', {
    sky: '#c9a77a', fog: '#d9bf94', fogD: 0.0075, hemi: ['#ffe9c4', '#7a6040', 1.1], sun: ['#ffd9a0', 3.2, [-20, 20, 18]],
    ground: ['#8a7a58', '#b09c70', '#d6c394'], terrain: { style: 'terraces', amp: 2, steps: 3, stepH: 2.6 }, trees: { n: 40, tint: '#c9b070', s: 1 }, rocks: 90, ruins: 36, arches: 3, mesas: 3, particles: 'ash' }),
  disturbed: S('disturbed', 'Disturbed Impact', 1, 'Du drømmer om stikkende skår.', 'Et nedslagsfelt av lilla krystaller.', {
    sky: '#4a3a7a', fog: '#6a528e', fogD: 0.0075, hemi: ['#c8b4ff', '#3a2a5a', 1.0], sun: ['#e3d0ff', 2.8, [-18, 22, 14]],
    ground: ['#3c3058', '#5e4a88', '#9c82c8'], terrain: { style: 'crater', amp: 4.5 }, trees: { n: 20, tint: '#b890ff', s: 1 }, rocks: 120, ruins: 8, arches: 0, mesas: 5, particles: 'spores' }),
  // ---------- trinn 2 ----------
  aqueduct: S('aqueduct', 'Abandoned Aqueduct', 2, 'Du drømmer om sand under føttene.', 'Enorme skjeletter og tjærehull. Et akvedukt av tjære dominerer.', {
    sky: '#d79f62', fog: '#d8a36c', fogD: 0.0072, hemi: ['#ffe2b0', '#8a5a30', 1.15], sun: ['#ffc880', 3.5, [-22, 20, 16]],
    ground: ['#b88a50', '#d6a666', '#ebc88c'], terrain: { style: 'dunes', amp: 7, water: -1.6, liq: 'tar', liqCol: '#1b1512' }, trees: { n: 14, tint: '#7a6a40', s: 1 }, rocks: 90, ruins: 16, arches: 7, mesas: 4, particles: 'dust' }),
  wetland: S('wetland', 'Wetland Aspect', 2, 'Du drømmer om vridde røtter.', 'Ruiner av stein og sumpete vannhull.', {
    sky: '#7a9a8a', fog: '#8aa890', fogD: 0.0085, hemi: ['#cfe8d8', '#4a5a3a', 1.05], sun: ['#e8f0c8', 2.8, [-18, 22, 16]],
    ground: ['#46603a', '#6f8248', '#a8a468'], terrain: { style: 'swamp', amp: 3, water: -0.5, liq: 'water', liqCol: '#4f7a5a' }, trees: { n: 140, tint: '#7a9a60', s: 1.3 }, rocks: 60, ruins: 28, arches: 2, mesas: 3, particles: 'spores' }),
  aphelian: S('aphelian', 'Aphelian Sanctuary', 2, 'Du drømmer om klarhet.', 'Et marmortempel over rolig vann.', {
    sky: '#8cb4dc', fog: '#bcd2e8', fogD: 0.0062, hemi: ['#e8f2ff', '#6a8aa8', 1.2], sun: ['#fff6e6', 3.2, [-20, 28, 14]],
    ground: ['#8fa8a0', '#b8c8c0', '#e0e6e0'], terrain: { style: 'terraces', amp: 2, steps: 3, stepH: 2.4, water: -2.2, liq: 'water', liqCol: '#7fc8e8' }, trees: { n: 30, tint: '#cfe8d0', s: 1 }, rocks: 40, ruins: 40, arches: 5, mesas: 4, particles: 'mist' }),
  reformed: S('reformed', 'Reformed Altar', 2, 'Du drømmer om tilflukt.', 'Et omformet alter i lilla og hvitt.', {
    sky: '#5a4a88', fog: '#7a6aa0', fogD: 0.0082, hemi: ['#e0d4ff', '#4a3a68', 1.05], sun: ['#f4e8ff', 2.9, [-18, 24, 14]],
    ground: ['#4a3f6a', '#7c70a8', '#c4bce0'], terrain: { style: 'terraces', amp: 2, steps: 3, stepH: 2.6 }, trees: { n: 20, tint: '#c4a8ff', s: 1 }, rocks: 50, ruins: 34, arches: 4, mesas: 3, particles: 'spores' }),
  // ---------- trinn 3 ----------
  rallypoint: S('rallypoint', 'Rallypoint Delta', 3, 'Du drømmer om stille snøfall.', 'Restene av en provisorisk leir fra UES Contact Light, i tundraen.', {
    sky: '#7d90b8', fog: '#aab9d4', fogD: 0.0085, hemi: ['#d8e4ff', '#8a96b4', 1.2], sun: ['#e8f0ff', 2.6, [-16, 20, 18]],
    ground: ['#dfe7f2', '#b9c7dd', '#8896b4'], terrain: { style: 'hills', amp: 4.5 }, trees: { n: 110, tint: '#e6f0f8', s: 1.3 }, rocks: 90, ruins: 12, arches: 0, mesas: 4, particles: 'snow' }),
  scorched: S('scorched', 'Scorched Acres', 3, 'Du drømmer om aske og glør.', 'Store sirkulære plattformer og glør i lufta.', {
    sky: '#7a3a22', fog: '#a2502c', fogD: 0.0078, hemi: ['#ffb27a', '#4a2418', 1.05], sun: ['#ff9050', 3.3, [-20, 16, 18]],
    ground: ['#3a2a24', '#6a3c28', '#a8643a'], terrain: { style: 'terraces', amp: 2, steps: 4, stepH: 2.4 }, trees: { n: 30, tint: '#4a3028', s: 1.2 }, rocks: 120, ruins: 12, arches: 0, mesas: 6, particles: 'embers' }),
  sulfur: S('sulfur', 'Sulfur Pools', 3, 'Du drømmer om gule sjøer.', 'Terrassert svovelvann med broer og huler.', {
    sky: '#c8b45a', fog: '#c9b86a', fogD: 0.0095, hemi: ['#fff0a0', '#6a5a2a', 1.1], sun: ['#ffe890', 3.0, [-18, 22, 16]],
    ground: ['#8a7e3c', '#b8a850', '#dccf84'], terrain: { style: 'terraces', amp: 2, steps: 4, stepH: 2.0, water: -1.6, liq: 'sulfur', liqCol: '#d6cf3a' }, trees: { n: 24, tint: '#8a8a40', s: 1 }, rocks: 100, ruins: 6, arches: 2, mesas: 5, particles: 'sulfur' }),
  treeborn: S('treeborn', 'Treeborn Colony', 3, 'Du drømmer om røtter som holder verden.', 'En koloni inne i et kjempetre.', {
    sky: '#3a6a4a', fog: '#5a8a58', fogD: 0.0115, hemi: ['#d0ffc0', '#2a4a2a', 1.0], sun: ['#e8ffb8', 2.6, [-16, 24, 14]],
    ground: ['#3a5a2c', '#6a8a3c', '#b4c46a'], terrain: { style: 'terraces', amp: 2, steps: 4, stepH: 2.4 }, trees: { n: 130, tint: '#8ac060', s: 1.9 }, rocks: 40, ruins: 12, arches: 0, mesas: 4, particles: 'spores' }),
  // ---------- trinn 4 ----------
  abyssal: S('abyssal', 'Abyssal Depths', 4, 'Du drømmer om flammer under jorden.', 'Lavahuler, glødende sprekker og svidd berg.', {
    sky: '#3a0e08', fog: '#5a1a0c', fogD: 0.0105, hemi: ['#ff9060', '#2a0c08', 0.95], sun: ['#ff7a3a', 2.8, [-14, 18, 14]],
    ground: ['#2a1812', '#4a2418', '#84402a'], terrain: { style: 'crater', amp: 5, water: -1.4, liq: 'lava', liqCol: '#ff5a1c' }, trees: { n: 0, tint: '#333', s: 1 }, rocks: 140, ruins: 6, arches: 0, mesas: 6, particles: 'embers' }),
  siren: S('siren', "Siren's Call", 4, 'Du drømmer om et skip som kaller.', 'Rød kløft med et havarert skip og et fremmed kall.', {
    sky: '#d98a6a', fog: '#d9966a', fogD: 0.0085, hemi: ['#ffd0b0', '#7a4430', 1.1], sun: ['#ffb070', 3.2, [-20, 18, 16]],
    ground: ['#8a4a34', '#b4663e', '#d8946a'], terrain: { style: 'canyon', amp: 9 }, trees: { n: 20, tint: '#a0604a', s: 1 }, rocks: 130, ruins: 20, arches: 4, mesas: 5, particles: 'dust' }),
  sundered: S('sundered', 'Sundered Grove', 4, 'Du drømmer om en skog som brøt.', 'Skumringsskog med knuste trær og flytende biter.', {
    sky: '#4a3a78', fog: '#6a5a98', fogD: 0.0085, hemi: ['#c8bcff', '#2e2a58', 1.0], sun: ['#e6dcff', 2.7, [-16, 24, 14]],
    ground: ['#2e3a58', '#4e5e88', '#8a9ec8'], terrain: { style: 'terraces', amp: 2, steps: 4, stepH: 2.2 }, trees: { n: 130, tint: '#8a9eff', s: 1.7 }, rocks: 70, ruins: 10, arches: 4, mesas: 4, particles: 'spores' }),
  helminth: S('helminth', 'Helminth Hatchery', 4, 'Du drømmer om en rugende sult.', 'Organisk rugeanlegg i rødt og lilla.', {
    sky: '#5a1a38', fog: '#7a2a4a', fogD: 0.0105, hemi: ['#ff9ac8', '#3a1228', 1.0], sun: ['#ff6aa0', 2.6, [-14, 20, 14]],
    ground: ['#3a1428', '#6a2448', '#b04a7a'], terrain: { style: 'crater', amp: 4 }, trees: { n: 40, tint: '#c04a7a', s: 1.4 }, rocks: 80, ruins: 8, arches: 0, mesas: 4, particles: 'spores' }),
  // ---------- trinn 5 og siste ----------
  sky: S('sky', 'Sky Meadow', 5, 'Du drømmer om en natteng.', 'Natteng med månesøyler og flytende steiner.', {
    sky: '#0d1230', fog: '#1c2552', fogD: 0.0052, hemi: ['#8aa8ff', '#1a2a3a', 0.9], sun: ['#a8c4ff', 2.4, [-16, 26, 12]],
    ground: ['#2a5a3a', '#4a8a56', '#9cd08a'], terrain: { style: 'island', amp: 4 }, trees: { n: 40, tint: '#6ab070', s: 1.2 }, rocks: 80, ruins: 14, arches: 4, mesas: 5, particles: 'pollen', stars: true }),
  commencement: S('commencement', 'Commencement', 6, 'Du drømmer om slutten.', 'Månens overflate. Her venter han som kaller seg konge.', {
    R: 80, sky: '#0a0e1c', fog: '#1a2236', fogD: 0.0045, hemi: ['#a8b8e0', '#303a52', 0.95], sun: ['#cfdcff', 2.8, [-18, 22, 12]],
    ground: ['#6a7488', '#8d98ac', '#c0c8d8'], terrain: { style: 'arena', amp: 6 }, trees: { n: 0, tint: '#888', s: 1 }, rocks: 40, ruins: 10, arches: 6, mesas: 0, particles: 'dust', stars: true, final: true }),
  // ---------- skjulte riker ----------
  bazaar: S('bazaar', 'Bazaar Between Time', 0, 'Du drømmer om en kjøpmann mellom tidene.', 'Skjult rike: en rolig øy i det lilla tomrommet.', {
    R: 70, sky: '#14082a', fog: '#2a1850', fogD: 0.0055, hemi: ['#b89aff', '#2a1850', 1.0], sun: ['#d8c4ff', 2.4, [-14, 24, 12]],
    ground: ['#3a2a68', '#6a52a8', '#a898e0'], terrain: { style: 'island', amp: 2 }, trees: { n: 0, tint: '#888', s: 1 }, rocks: 24, ruins: 12, arches: 3, mesas: 2, particles: 'spores', stars: true, hidden: true }),
  gilded: S('gilded', 'Gilded Coast', 0, 'Du drømmer om gull ved havet.', 'Skjult rike: en gyllen kyst med vokterfyr.', {
    sky: '#e8c070', fog: '#f0cf8c', fogD: 0.0062, hemi: ['#fff2c8', '#8a6a30', 1.2], sun: ['#ffe2a0', 3.5, [-20, 22, 16]],
    ground: ['#c8a050', '#e2bf6a', '#f4dc9a'], terrain: { style: 'dunes', amp: 3, water: -1.4, liq: 'water', liqCol: '#e6c068' }, trees: { n: 10, tint: '#d8b050', s: 1 }, rocks: 80, ruins: 18, arches: 4, mesas: 4, particles: 'dust', hidden: true }),
  moment: S('moment', 'A Moment, Whole', 0, 'Du drømmer om et øyeblikk.', 'Skjult rike: hvit stein i en solnedgang uten ende.', {
    R: 90, sky: '#f0b08a', fog: '#f4cfa8', fogD: 0.0042, hemi: ['#fff0e0', '#8a6a5a', 1.2], sun: ['#ffd8b0', 3.4, [-20, 14, 16]],
    ground: ['#d0c0b0', '#e6d8c8', '#fff4e6'], terrain: { style: 'island', amp: 3 }, trees: { n: 0, tint: '#888', s: 1 }, rocks: 30, ruins: 26, arches: 8, mesas: 3, particles: 'mist', hidden: true }),
  fractured: S('fractured', 'A Moment, Fractured', 0, 'Du drømmer om et knust øyeblikk.', 'Skjult rike: skår av en verden i tomrom.', {
    R: 90, sky: '#1a1030', fog: '#2a2050', fogD: 0.0058, hemi: ['#a8a0ff', '#201840', 0.95], sun: ['#c8c0ff', 2.5, [-14, 22, 14]],
    ground: ['#2a2848', '#4a4880', '#8a88c8'], terrain: { style: 'island', amp: 5 }, trees: { n: 0, tint: '#888', s: 1 }, rocks: 70, ruins: 24, arches: 6, mesas: 4, particles: 'ash', stars: true, hidden: true }),
  voidfields: S('voidfields', 'Void Fields', 0, 'Du drømmer om en tom åker.', 'Skjult rike: lilla tomrom med celler som må stabiliseres.', {
    sky: '#2a1048', fog: '#40206a', fogD: 0.0075, hemi: ['#d0a0ff', '#2a1048', 1.0], sun: ['#e0b8ff', 2.4, [-14, 22, 14]],
    ground: ['#3a1e5a', '#6a3a9a', '#a878d8'], terrain: { style: 'hills', amp: 3 }, trees: { n: 30, tint: '#b078ff', s: 1.2 }, rocks: 70, ruins: 8, arches: 0, mesas: 3, particles: 'spores', hidden: true }),
  planetarium: S('planetarium', 'Planetarium', 0, 'Du drømmer om stjerner i en kuppel.', 'Skjult rike: en kuppel av stjerner og messing.', {
    R: 70, sky: '#060c20', fog: '#101c3c', fogD: 0.005, hemi: ['#90b0ff', '#101c3c', 0.95], sun: ['#b8ccff', 2.4, [-14, 24, 12]],
    ground: ['#303a60', '#505e90', '#9aa8d8'], terrain: { style: 'arena', amp: 4 }, trees: { n: 0, tint: '#888', s: 1 }, rocks: 20, ruins: 24, arches: 6, mesas: 2, particles: 'dust', stars: true, hidden: true }),
  bulwark: S('bulwark', "Bulwark's Ambry", 0, 'Du drømmer om et hvelv.', 'Skjult rike: et mørkt hvelv under verden.', {
    R: 70, sky: '#0a0a12', fog: '#16161f', fogD: 0.012, hemi: ['#8890a8', '#14141c', 0.9], sun: ['#a0a8c8', 2.0, [-14, 22, 12]],
    ground: ['#22222c', '#3a3a4a', '#6a6a80'], terrain: { style: 'arena', amp: 3 }, trees: { n: 0, tint: '#555', s: 1 }, rocks: 20, ruins: 34, arches: 8, mesas: 2, particles: 'dust', hidden: true }),
};

// banepuljer per trinn (rekkefølgen i løkka). Trinn 6 er Commencement.
export const STAGE_POOL = {
  1: ['titanic', 'roost', 'siphoned', 'verdant', 'viscous', 'shattered', 'disturbed'],
  2: ['aqueduct', 'wetland', 'aphelian', 'reformed'],
  3: ['rallypoint', 'scorched', 'sulfur', 'treeborn'],
  4: ['abyssal', 'siren', 'sundered', 'helminth'],
  5: ['sky'],
  6: ['commencement'],
};
export const MAIN_STAGES = Object.values(STAGES).filter(s => s.stage > 0).sort((a, b) => a.stage - b.stage);
export const HIDDEN_STAGES = Object.values(STAGES).filter(s => s.stage === 0);

// vanskelighetsgrader (RoR2): verdi brukes i tidsfaktoren
export const DIFFS = {
  // dmg/hp/spd: fiendens grunnverdier, lvl: hvor raskt skaden vokser per nivå, late: ekstra sen-spill-skalering, cr: spawn-kreditter, el: elitesjanse, cap: maks andel av livet ett treff kan ta
  drizzle: { name: 'Drizzle', val: 1, dmg: 0.8, hp: 1, spd: 1, lvl: 1, late: 0.5, cr: 0.85, el: 0.7, cap: 0.6, alive: 0.9, desc: 'Lett. Mindre skade fra fiender og mer liv til deg.' },
  rainstorm: { name: 'Rainstorm', val: 2, dmg: 1.05, hp: 1, spd: 1, lvl: 1.1, late: 1, cr: 1, el: 1, cap: 0.7, alive: 1, desc: 'Standard. Slik spillet er ment å spilles.' },
  monsoon: { name: 'Monsoon', val: 3, dmg: 1.2, hp: 1.25, spd: 1.05, lvl: 1.45, late: 2, cr: 1.25, el: 1.4, cap: 0.85, alive: 1.15, desc: 'Vanskelig. Fiender slår hardere, har mer liv, kommer flere og vokser raskt. Gjenstandene dine må holde tritt.' },
};
// delvanskeligheter (navn i RoR2 etter koeffisient)
export const SUBDIFF = [[0, 'Easy'], [1.5, 'Normal'], [3, 'Hard'], [4.5, 'Very Hard'], [6, 'Insane'], [8, 'Impossible'], [10, 'I SEE YOU'], [12, "I'M COMING FOR YOU"], [14, 'HAHAHAHA']];
