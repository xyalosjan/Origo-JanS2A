(() => {
'use strict';
const W = 2560, H = 1440;
const TW = 128, TH = 64;
const OX = 930, OY = 255;
const GRID_W = 18, GRID_H = 14;
const MAX_WAVES = 12;
const TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const dist2 = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
function iso(gx, gy) {
return { x: OX + (gx - gy) * TW / 2, y: OY + (gx + gy) * TH / 2 };
}
const TOWER_TYPES = {
cannon: {
name: 'Kanon', icon: '◉', cost: 70, color: '#ff9a4d', desc: 'Rask enkeltskade mot lette fiender.',
levels: [
{ damage: 17, range: 235, rate: .72, splash: 34 },
{ damage: 29, range: 260, rate: .61, splash: 42 },
{ damage: 47, range: 288, rate: .50, splash: 54 }
]
},
frost: {
name: 'Frost', icon: '❄', cost: 90, color: '#69e3f2', desc: 'Bremser alle fiender i et område.',
levels: [
{ damage: 7, range: 205, rate: 1.65, slow: .36, slowTime: 1.4 },
{ damage: 12, range: 232, rate: 1.42, slow: .47, slowTime: 1.7 },
{ damage: 19, range: 260, rate: 1.20, slow: .58, slowTime: 2.1 }
]
},
lightning: {
name: 'Lyn', icon: 'ϟ', cost: 120, color: '#b49bff', desc: 'Høy skade og kjedelynetreff.',
levels: [
{ damage: 44, range: 298, rate: 1.18, chain: 1 },
{ damage: 76, range: 332, rate: .98, chain: 2 },
{ damage: 118, range: 370, rate: .82, chain: 3 }
]
},
support: {
name: 'Radar', icon: '◎', cost: 100, color: '#ffd166', desc: 'Øker skade og rekkevidde på nære tårn.',
levels: [
{ range: 265, buffRange: .10, buffDamage: .12 },
{ range: 305, buffRange: .18, buffDamage: .22 },
{ range: 350, buffRange: .27, buffDamage: .34 }
]
}
};
const ENEMY_TYPES = {
runner:  { name: 'Løper', hp: 48, speed: 128, gold: 11, color: '#ff8068', size: 22, leak: 1 },
armored: { name: 'Pansret', hp: 185, speed: 58, gold: 23, color: '#b9a58a', size: 29, leak: 1 },
floating:{ name: 'Svevende', hp: 105, speed: 92, gold: 17, color: '#9ad9ff', size: 25, leak: 1 },
boss:    { name: 'Jernkjempe', hp: 980, speed: 39, gold: 145, color: '#ff5b62', size: 44, leak: 4 }
};
const WAVES = [
{ name: 'Første skift', groups: [['runner', 8, .90]] },
{ name: 'Rask respons', groups: [['runner', 13, .70]] },
{ name: 'Pansret ankomst', groups: [['runner', 9, .72], ['armored', 4, 1.05]] },
{ name: 'Fjordskygger', groups: [['floating', 12, .78]] },
{ name: 'Jernkjempe I', groups: [['runner', 10, .62], ['boss', 1, 2.2]], boss: true },
{ name: 'Skiftbytte', groups: [['runner', 20, .42]] },
{ name: 'Stålkolonne', groups: [['armored', 13, .86]] },
{ name: 'Kald front', groups: [['floating', 10, .65], ['runner', 12, .48]] },
{ name: 'Blandet storm', groups: [['runner', 16, .38], ['armored', 8, .80], ['floating', 6, .62]] },
{ name: 'Dobbeltkjempe', groups: [['armored', 14, .64], ['boss', 2, 3.1]], boss: true },
{ name: 'Siste reserve', groups: [['floating', 14, .45], ['armored', 12, .60], ['runner', 20, .30]] },
{ name: 'Dommedagsskift', groups: [['runner', 24, .28], ['armored', 16, .52], ['floating', 12, .38], ['boss', 2, 4.2]], boss: true }
];
const PADS = [
[1,5],[1,7],[4,5],[4,7],[4,3],[6,3],[8,3],[8,9],[10,9],[11,9],[10,11],
[12,5],[12,3],[14,5],[14,3],[16,7],[16,9],[14,9],[6,5],[8,5],[10,3],
[12,7],[16,5],[14,7],[2,9],[6,7],[8,7],[10,5],[16,3],[18,6],[0,4],[2,3]
];
const PATH_GRID = [
[-2,6],[3,6],[3,2],[7,2],[7,10],[11,10],[11,4],[15,4],[15,8],[19,8]
];
function buildPath() {
const pts = PATH_GRID.map(p => iso(p[0] + .5, p[1] + .5));
const segs = [];
let total = 0;
for (let i = 0; i < pts.length - 1; i++) {
const a = pts[i], b = pts[i + 1];
const len = dist2(a.x, a.y, b.x, b.y);
segs.push({ a, b, len, start: total });
total += len;
}
return { pts, segs, total };
}
const PATH = buildPath();
function pointOnPath(d) {
d = clamp(d, 0, PATH.total);
for (const s of PATH.segs) {
if (d <= s.start + s.len) {
const t = (d - s.start) / s.len;
return { x: lerp(s.a.x, s.b.x, t), y: lerp(s.a.y, s.b.y, t) };
}
}
const last = PATH.pts[PATH.pts.length - 1];
return { x: last.x, y: last.y };
}
function pathCells() {
const cells = new Set();
for (let i = 0; i < PATH_GRID.length - 1; i++) {
const [x1,y1] = PATH_GRID[i], [x2,y2] = PATH_GRID[i+1];
const dx = Math.sign(x2-x1), dy = Math.sign(y2-y1);
let x = x1, y = y1;
cells.add(x+','+y);
while (x !== x2 || y !== y2) {
if (x !== x2) x += dx; else y += dy;
cells.add(x+','+y);
}
}
return cells;
}
const PATH_CELLS = pathCells();
const VALID_PADS = PADS.filter(([x,y]) => !PATH_CELLS.has(x+','+y));
class AudioEngine {
constructor() { this.ctx = null; this.muted = false; this.master = null; }
init() {
if (this.ctx) return;
try {
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return;
this.ctx = new AC();
this.master = this.ctx.createGain();
this.master.gain.value = .18;
this.master.connect(this.ctx.destination);
} catch (_) {}
}
tone(freq, dur, type = 'sine', vol = .22, slide = 0) {
if (!this.ctx || this.muted) return;
const t = this.ctx.currentTime;
const o = this.ctx.createOscillator(), g = this.ctx.createGain();
o.type = type; o.frequency.setValueAtTime(freq, t);
if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
g.gain.setValueAtTime(0.0001, t);
g.gain.exponentialRampToValueAtTime(vol, t + .012);
g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + .02);
}
shoot() { this.tone(170, .08, 'square', .15, -80); }
hit() { this.tone(90, .06, 'triangle', .12, -20); }
place() { this.tone(320, .13, 'sine', .24, 140); }
upgrade() { this.tone(440, .12, 'triangle', .2, 180); setTimeout(()=>this.tone(660,.16,'sine',.17,120),80); }
sell() { this.tone(300, .12, 'sine', .16, -160); }
leak() { this.tone(110, .35, 'sawtooth', .2, -60); }
win() { [440,554,659,880].forEach((f,i)=>setTimeout(()=>this.tone(f,.35,'sine',.2),i*120)); }
lose() { [220,180,130,80].forEach((f,i)=>setTimeout(()=>this.tone(f,.45,'sawtooth',.14),i*150)); }
toggle() { this.muted = !this.muted; return this.muted; }
}
const audio = new AudioEngine();
let enemyPool = [], projectilePool = [];
class Enemy {
constructor() { this.reset(); }
reset() {
this.alive = false; this.type = 'runner'; this.hp = 1; this.maxHp = 1;
this.speed = 100; this.baseSpeed = 100; this.dist = 0; this.slow = 1; this.slowTimer = 0;
this.gold = 0; this.size = 20; this.color = '#fff'; this.name = ''; this.leak = 1;
this.dying = 0; this.hitFlash = 0; this.bossTimer = 7; this.bossPulse = 0;
}
spawn(type, wave) {
const d = ENEMY_TYPES[type];
this.reset();
this.alive = true; this.type = type; this.name = d.name;
const scale = 1 + Math.max(0, wave - 1) * .055;
this.maxHp = Math.round(d.hp * (type === 'boss' ? 1 + (wave-5)*.08 : scale));
this.hp = this.maxHp; this.baseSpeed = d.speed + wave * 2;
this.speed = this.baseSpeed; this.gold = Math.round(d.gold * (1 + wave*.025));
this.size = d.size; this.color = d.color; this.leak = d.leak;
this.dist = 0; this.bossTimer = 7;
return this;
}
get pos() { return pointOnPath(this.dist); }
update(dt, game) {
if (!this.alive) return;
if (this.dying > 0) { this.dying -= dt; if (this.dying <= 0) this.alive = false; return; }
if (this.hitFlash > 0) this.hitFlash -= dt;
if (this.slowTimer > 0) { this.slowTimer -= dt; if (this.slowTimer <= 0) this.slow = 1; }
this.dist += this.speed * this.slow * dt;
if (this.type === 'boss') {
this.bossTimer -= dt;
if (this.bossTimer <= 0) {
this.bossTimer = 8;
this.bossPulse = .8;
game.bossPulse(this);
}
}
if (this.bossPulse > 0) this.bossPulse -= dt;
if (this.dist >= PATH.total) this.leakNow(game);
}
damage(amount, game) {
if (!this.alive || this.dying > 0) return;
this.hp -= amount; this.hitFlash = .08;
if (this.hp <= 0) {
this.dying = .42; this.alive = true;
game.gold += this.gold; game.score += this.gold * 5 + 10;
game.kills++;
game.burst(this.pos.x, this.pos.y - 20, this.color, this.type === 'boss' ? 30 : 10);
audio.hit();
}
}
leakNow(game) {
if (!this.alive || this.dying > 0) return;
this.alive = false;
game.lives = Math.max(0, game.lives - this.leak);
game.score = Math.max(0, game.score - 20);
game.flashLeak(this.pos.x, this.pos.y);
audio.leak();
game.shake = 8;
if (game.lives <= 0) game.end(false);
}
}
class Projectile {
constructor() { this.reset(); }
reset() {
this.alive = false; this.x = 0; this.y = 0; this.target = null;
this.damage = 0; this.speed = 900; this.color = '#ffb15c'; this.splash = 0; this.trail = [];
}
fire(x, y, target, damage, color, splash) {
this.alive = true; this.x = x; this.y = y; this.target = target;
this.damage = damage; this.speed = 1050; this.color = color; this.splash = splash; this.trail = [];
}
update(dt, game) {
if (!this.alive) return;
if (!this.target || !this.target.alive || this.target.dying > 0) { this.alive = false; return; }
const p = this.target.pos;
const tx = p.x, ty = p.y - (this.target.type === 'boss' ? 34 : 18);
const dx = tx - this.x, dy = ty - this.y;
const d = Math.hypot(dx, dy);
this.trail.push({ x: this.x, y: this.y });
if (this.trail.length > 7) this.trail.shift();
if (d < this.speed * dt + 4) {
this.target.damage(this.damage, game);
if (this.splash > 0) {
for (const e of game.enemies) {
if (e !== this.target && e.alive && e.dying <= 0 && dist2(e.pos.x, e.pos.y, tx, ty) < this.splash) {
e.damage(this.damage * .38, game);
}
}
}
game.burst(tx, ty, this.color, 6);
this.alive = false;
return;
}
this.x += dx / d * this.speed * dt;
this.y += dy / d * this.speed * dt;
}
}
function pooledEnemy() {
let e = enemyPool.find(x => !x.alive);
if (!e) { e = new Enemy(); enemyPool.push(e); }
return e;
}
function pooledProjectile() {
let p = projectilePool.find(x => !x.alive);
if (!p) { p = new Projectile(); projectilePool.push(p); }
return p;
}
class Tower {
constructor(pad) {
this.pad = pad; this.gx = pad[0]; this.gy = pad[1];
const p = iso(this.gx + .5, this.gy + .5);
this.x = p.x; this.y = p.y;
this.type = 'cannon'; this.level = 1; this.cooldown = 0;
this.invested = 0; this.angle = 0; this.recoil = 0; this.stun = 0;
this.pulse = Math.random() * 10;
}
get data() { return TOWER_TYPES[this.type]; }
get stats() { return this.data.levels[this.level - 1]; }
get isSupport() { return this.type === 'support'; }
get sellValue() { return Math.floor(this.invested * .6); }
get upgradeCost() {
if (this.level >= 3) return 0;
const base = this.data.cost;
return Math.round(base * (this.level === 1 ? .72 : 1.05));
}
buffs(game) {
let dr = 0, dd = 0;
for (const t of game.towers) {
if (t === this || !t.isSupport) continue;
if (dist2(this.x, this.y, t.x, t.y) <= t.stats.range) {
dr = Math.max(dr, t.stats.buffRange);
dd = Math.max(dd, t.stats.buffDamage);
}
}
return { range: dr, damage: dd };
}
update(dt, game) {
if (this.stun > 0) { this.stun -= dt; return; }
this.pulse += dt;
if (this.recoil > 0) this.recoil -= dt * 5;
this.cooldown -= dt;
if (this.isSupport) return;
if (this.cooldown > 0) return;
const b = this.buffs(game);
const st = this.stats;
const range = st.range * (1 + b.range);
const damage = st.damage * (1 + b.damage);
const targets = game.enemies
.filter(e => e.alive && e.dying <= 0 && game.inRange(this, e, range))
.sort((a,b) => b.dist - a.dist);
if (!targets.length) return;
if (this.type === 'cannon') {
const t = targets[0];
this.angle = Math.atan2(t.pos.y - this.y, t.pos.x - this.x);
this.fireProjectile(t, game, damage, '#ffad5c');
this.cooldown = st.rate;
this.recoil = 1;
} else if (this.type === 'frost') {
this.cooldown = st.rate;
game.effects.push({ type: 'frost', x: this.x, y: this.y, r: 10, max: range, t: 0, dur: .5, color: '#70efff' });
for (const e of targets) {
e.damage(damage, game);
e.slow = Math.min(e.slow, 1 - st.slow);
e.slowTimer = st.slowTime;
}
audio.tone(620, .14, 'sine', .08, -180);
} else if (this.type === 'lightning') {
this.cooldown = st.rate;
const chain = [targets[0]];
let current = targets[0];
for (let i = 0; i < st.chain; i++) {
const next = targets.find(e => !chain.includes(e) && dist2(e.pos.x,e.pos.y,current.pos.x,current.pos.y) < 210);
if (!next) break;
chain.push(next); current = next;
}
let px = this.x, py = this.y - 55;
chain.forEach((e, i) => {
const ep = e.pos;
game.effects.push({ type: 'beam', x1: px, y1: py, x2: ep.x, y2: ep.y - 20, t: 0, dur: .18, color: '#cbb8ff' });
e.damage(damage * Math.pow(.72, i), game);
px = ep.x; py = ep.y - 20;
});
audio.tone(900, .09, 'sawtooth', .08, -300);
}
}
fireProjectile(target, game, damage, color) {
const p = pooledProjectile();
p.fire(this.x + Math.cos(this.angle) * 18, this.y - 54 + Math.sin(this.angle) * 8, target, damage, color, this.stats.splash || 0);
audio.shoot();
}
}
class Game {
constructor(canvas) {
this.canvas = canvas;
this.ctx = canvas.getContext('2d');
this.state = 'menu';
this.towers = [];
this.enemies = [];
this.effects = [];
this.particles = [];
this.selectedBuild = null;
this.selectedTower = null;
this.hoverTower = null;
this.hoverEnemy = null;
this.shake = 0;
this.time = 0;
this.last = performance.now();
this.bg = new Image();
this.bgLoaded = false;
this.bg.onload = () => { this.bgLoaded = true; };
this.bg.onerror = () => { this.bgLoaded = false; };
this.bg.src = './assets/background.webp';
this.bindUI();
this.resize();
this.reset();
requestAnimationFrame(t => this.loop(t));
}
reset() {
this.state = 'menu';
this.gold = 250; this.lives = 20; this.wave = 0; this.score = 0; this.kills = 0;
this.waveActive = false; this.intermission = 15; this.spawnQueue = []; this.spawnElapsed = 0;
this.speed = 1; this.paused = false; this.towers = []; this.effects = []; this.particles = [];
this.enemies.forEach(e => e.alive = false); this.enemies = [];
enemyPool.forEach(e => e.alive = false); projectilePool.forEach(p => p.alive = false);
this.selectedBuild = null; this.selectedTower = null; this.hoverTower = null; this.hoverEnemy = null;
this.endShown = false;
this.uiUpdate(true);
}
start() {
audio.init();
this.reset();
this.state = 'playing';
$('startScreen').classList.add('hidden');
$('endScreen').classList.add('hidden');
$('pauseScreen').classList.add('hidden');
this.tutorialSeen = false;
this.showTutorial();
this.uiUpdate(true);
}
restart() {
this.start();
}
bindUI() {
$('btnStart').onclick = () => this.start();
$('btnRestart').onclick = () => this.restart();
$('btnResume').onclick = () => this.togglePause(false);
$('btnPause').onclick = () => this.togglePause();
$('btnPauseRestart').onclick = () => this.restart();
$('btnSpeed').onclick = () => this.cycleSpeed();
$('btnSound').onclick = () => {
audio.init();
const muted = audio.toggle();
$('btnSound').textContent = muted ? '×' : '♪';
$('btnSound').style.color = muted ? '#ff7b82' : '';
this.toast(muted ? 'Lyd av' : 'Lyd på');
};
$('btnHow').onclick = () => { $('startScreen').classList.add('hidden'); $('howScreen').classList.remove('hidden'); };
$('btnHowClose').onclick = () => { $('howScreen').classList.add('hidden'); $('startScreen').classList.remove('hidden'); };
$('btnNext').onclick = () => this.startWave(true);
$('btnUpgrade').onclick = () => this.upgradeSelected();
$('btnSell').onclick = () => this.sellSelected();
$('btnTutClose').onclick = () => { $('tutorial').classList.add('hidden'); try { localStorage.setItem('dypjern_tutorial','done'); } catch (_) {} };
for (const [key, def] of Object.entries(TOWER_TYPES)) {
const el = document.createElement('button');
el.className = 'tcard'; el.dataset.type = key;
el.innerHTML = `<span class="glyph" style="color:${def.color}">${def.icon}</span>
<h3>${def.name}</h3><p>${def.desc}</p>
<div class="cost">◈ ${def.cost}</div><span class="key">${Object.keys(TOWER_TYPES).indexOf(key)+1}</span>`;
el.onclick = () => this.selectBuild(key);
$('towerCards').appendChild(el);
}
this.canvas.addEventListener('pointerdown', e => this.onPointerDown(e));
this.canvas.addEventListener('pointermove', e => this.onPointerMove(e));
this.canvas.addEventListener('pointerleave', () => { $('tooltip').classList.add('hidden'); });
window.addEventListener('pointerdown', () => audio.init(), { once: true });
window.addEventListener('keydown', e => {
audio.init();
if (e.key === 'Escape') { this.selectedBuild = null; this.selectedTower = null; this.uiUpdate(true); }
if (e.key === 'p' || e.key === 'P') this.togglePause();
if (e.key === 'm' || e.key === 'M') $('btnSound').click();
if (e.key === ' ') { e.preventDefault(); this.cycleSpeed(); }
if (['1','2','3','4'].includes(e.key)) this.selectBuild(Object.keys(TOWER_TYPES)[Number(e.key)-1]);
});
window.addEventListener('resize', () => this.resize());
}
resize() {
const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
const stage = $('stage');
stage.style.transform = `scale(${scale})`;
stage.style.left = `${(window.innerWidth - W * scale) / 2}px`;
stage.style.top = `${(window.innerHeight - H * scale) / 2}px`;
stage.style.position = 'absolute';
}
cycleSpeed() {
this.speed = this.speed === 1 ? 2 : 1;
$('btnSpeed').textContent = this.speed + '×';
}
togglePause(force) {
if (this.state !== 'playing') return;
this.paused = force !== undefined ? force : !this.paused;
$('pauseScreen').classList.toggle('hidden', !this.paused);
$('btnPause').textContent = this.paused ? '▶' : 'Ⅱ';
$('btnPause').style.color = this.paused ? '#ff9a4d' : '';
}
selectBuild(type) {
if (this.state !== 'playing' || this.paused) return;
this.selectedBuild = this.selectedBuild === type ? null : type;
this.selectedTower = null;
this.uiUpdate(true);
if (this.selectedBuild && this.gold < TOWER_TYPES[type].cost) this.toast('Ikke nok gull');
}
onPointerDown(e) {
if (this.state !== 'playing' || this.paused) return;
const p = this.eventPos(e);
this.lastPointerX = p.x; this.lastPointerY = p.y;
const pad = this.padAt(p.x, p.y);
if (pad) {
const tower = this.towers.find(t => t.gx === pad[0] && t.gy === pad[1]);
if (tower) { this.selectedTower = tower; this.selectedBuild = null; this.uiUpdate(true); return; }
if (this.selectedBuild) { this.placeTower(pad, this.selectedBuild); return; }
}
this.selectedTower = null;
this.selectedBuild = null;
this.uiUpdate(true);
}
onPointerMove(e) {
if (this.state !== 'playing') return;
const p = this.eventPos(e);
this.lastPointerX = p.x; this.lastPointerY = p.y;
const pad = this.padAt(p.x, p.y);
let t = null;
if (pad) t = this.towers.find(tw => tw.gx === pad[0] && tw.gy === pad[1]);
this.hoverTower = t || null;
this.hoverEnemy = null;
if (!t) {
let best = 55;
for (const en of this.enemies) {
if (!en.alive) continue;
const ep = en.pos;
const d = dist2(p.x, p.y - 20, ep.x, ep.y - 20);
if (d < best) { best = d; this.hoverEnemy = en; }
}
}
this.updateTooltip(p);
}
updateTooltip(p) {
const tt = $('tooltip');
if (this.hoverTower) {
const t = this.hoverTower, s = t.stats;
let txt = `<b>${t.data.name} · Nivå ${t.level}</b>`;
if (t.isSupport) txt += `Rekkevidde: ${Math.round(s.range)}<br>Buff: +${Math.round(s.buffDamage*100)} % skade, +${Math.round(s.buffRange*100)} % rekkevidde`;
else txt += `Skade: ${Math.round(s.damage)}<br>Rekkevidde: ${Math.round(s.range)}<br>Frekvens: ${s.rate.toFixed(2)} s`;
if (t.stun > 0) txt += `<br><span style="color:#ff8b91">Forstyrret i ${t.stun.toFixed(1)} s</span>`;
tt.innerHTML = txt; tt.style.left = (p.x + 28) + 'px'; tt.style.top = (p.y - 20) + 'px';
tt.classList.remove('hidden');
return;
}
if (this.hoverEnemy) {
const e = this.hoverEnemy;
tt.innerHTML = `<b>${e.name}</b>${Math.ceil(e.hp)} / ${e.maxHp} HP<br>Belønning: ◈ ${e.gold}${e.slow < 1 ? '<br><span style="color:#75eaff">Bremset</span>' : ''}`;
tt.style.left = clamp(p.x + 28, 10, W - 350) + 'px'; tt.style.top = (p.y - 20) + 'px';
tt.classList.remove('hidden');
return;
}
tt.classList.add('hidden');
}
eventPos(e) {
const r = this.canvas.getBoundingClientRect();
return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
padAt(x, y) {
let best = null, bestD = 70;
for (const pad of VALID_PADS) {
const p = iso(pad[0] + .5, pad[1] + .5);
const d = Math.hypot((x - p.x) / 1.15, (y - p.y) * 1.7);
if (d < bestD) { bestD = d; best = pad; }
}
return best;
}
placeTower(pad, type) {
const def = TOWER_TYPES[type];
if (this.gold < def.cost) { this.toast('Ikke nok gull'); return; }
if (this.towers.some(t => t.gx === pad[0] && t.gy === pad[1])) { this.toast('Plassen er opptatt'); return; }
const t = new Tower(pad); t.type = type; t.invested = def.cost;
this.towers.push(t); this.gold -= def.cost;
this.selectedTower = t; this.selectedBuild = null;
this.effects.push({ type: 'ring', x: t.x, y: t.y, r: 10, max: 85, t: 0, dur: .45, color: def.color });
audio.place();
if (!this.tutorialSeen) { this.tutorialSeen = true; $('tutorial').classList.add('hidden'); try { localStorage.setItem('dypjern_tutorial','done'); } catch (_) {} }
this.uiUpdate(true);
}
upgradeSelected() {
const t = this.selectedTower;
if (!t || t.level >= 3) return;
const cost = t.upgradeCost;
if (this.gold < cost) { this.toast('Trenger ◈ ' + cost); return; }
this.gold -= cost; t.invested += cost; t.level++;
this.effects.push({ type: 'ring', x: t.x, y: t.y - 25, r: 5, max: 100, t: 0, dur: .5, color: t.data.color });
audio.upgrade();
this.uiUpdate(true);
}
sellSelected() {
const t = this.selectedTower;
if (!t) return;
this.gold += t.sellValue;
this.towers = this.towers.filter(x => x !== t);
this.selectedTower = null;
this.toast('Solgt for ◈ ' + t.sellValue);
audio.sell();
this.uiUpdate(true);
}
startWave(manual = false) {
if (this.waveActive || this.wave >= MAX_WAVES || this.state !== 'playing') return;
if (manual && this.intermission > 0) {
const bonus = Math.round(8 + this.intermission * 2);
this.gold += bonus; this.toast('Tidlig start: +◈ ' + bonus);
}
this.wave++;
this.waveActive = true;
this.intermission = 0;
this.spawnElapsed = 0;
this.spawnQueue = [];
const def = WAVES[this.wave - 1];
for (const [type, count, gap] of def.groups) {
for (let i = 0; i < count; i++) this.spawnQueue.push({ type, at: this.spawnElapsed + i * gap });
this.spawnElapsed += (count - 1) * gap + 1.1;
}
this.spawnQueue.sort((a,b) => a.at - b.at);
this.spawnElapsed = 0;
$('btnNext').disabled = true;
this.uiUpdate(true);
}
spawnEnemy(type) {
const e = pooledEnemy();
e.spawn(type, this.wave);
this.enemies.push(e);
}
completeWave() {
this.waveActive = false;
const def = WAVES[this.wave - 1];
const bonus = 34 + this.wave * 7 + (def.boss ? 40 : 0);
this.gold += bonus;
this.score += this.wave * 70 + (def.boss ? 150 : 0);
this.toast('Bølge ' + this.wave + ' klar · +◈ ' + bonus);
audio.tone(520, .2, 'sine', .15, 120);
if (this.wave >= MAX_WAVES) { this.end(true); return; }
this.intermission = 15;
this.uiUpdate(true);
}
end(victory) {
if (this.endShown) return;
this.endShown = true;
this.state = victory ? 'won' : 'lost';
$('endEyebrow').textContent = victory ? 'SKIFTET ER FULLFØRT' : 'HAVNEN ER TAPT';
$('endTitle').textContent = victory ? 'DYPJERN HOLD' : 'SISTE SKIFT FALT';
$('endText').textContent = victory
? `Du holdt alle tolv bølgene. ${this.lives} liv igjen gir en solid sluttbonus.`
: `Fiendene brøt gjennom på bølge ${this.wave}. Bygg tettere, oppgrader tidligere og bruk frost mot raske bølger.`;
const lifeBonus = victory ? this.lives * 25 : 0;
this.score += lifeBonus;
const best = this.getBest();
if (this.wave > best.wave || (this.wave === best.wave && this.score > best.score)) {
try { localStorage.setItem('dypjern_best', JSON.stringify({ wave: this.wave, score: this.score, lives: this.lives })); } catch (_) {}
}
$('endStats').innerHTML = `<div><b>${this.wave}</b><span>bølger</span></div><div><b>${this.score}</b><span>poeng</span></div><div><b>${this.lives}</b><span>liv igjen</span></div>`;
$('endScreen').classList.remove('hidden');
victory ? audio.win() : audio.lose();
this.uiUpdate(true);
}
getBest() {
try { return JSON.parse(localStorage.getItem('dypjern_best')) || { wave: 0, score: 0 }; }
catch (_) { return { wave: 0, score: 0 }; }
}
bossPulse(enemy) {
const p = enemy.pos;
this.effects.push({ type: 'shock', x: p.x, y: p.y, r: 10, max: 360, t: 0, dur: .8, color: '#ff6b72' });
for (const t of this.towers) {
if (dist2(t.x, t.y, p.x, p.y) < 360) t.stun = 1.6;
}
this.toast('Jernkjempen forstyrrer tårnene!');
audio.tone(70, .55, 'sawtooth', .25, -20);
}
inRange(tower, enemy, range) {
const ep = enemy.pos;
return Math.hypot(tower.x - ep.x, (tower.y - ep.y) * 1.85) <= range;
}
burst(x, y, color, n) {
for (let i = 0; i < n; i++) {
this.particles.push({
x, y, vx: (Math.random()-.5) * 280, vy: (Math.random()-.7) * 260,
life: .35 + Math.random()*.45, max: .8, color, size: 2 + Math.random()*6
});
}
}
flashLeak(x, y) {
this.effects.push({ type: 'leak', x, y, t: 0, dur: .8 });
}
toast(msg) {
const el = $('toast');
el.textContent = msg; el.classList.remove('hidden');
el.style.opacity = '1'; clearTimeout(this._toastT);
this._toastT = setTimeout(() => { el.style.opacity = '0'; setTimeout(()=>el.classList.add('hidden'),250); }, 2200);
}
showTutorial() {
try { if (localStorage.getItem('dypjern_tutorial') === 'done') return; } catch (_) {}
$('tutorial').classList.remove('hidden');
}
update(dt) {
if (this.state !== 'playing' || this.paused) return;
this.time += dt;
if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
if (this.waveActive) {
this.spawnElapsed += dt;
while (this.spawnQueue.length && this.spawnQueue[0].at <= this.spawnElapsed) {
this.spawnEnemy(this.spawnQueue.shift().type);
}
} else if (this.wave < MAX_WAVES) {
this.intermission -= dt;
if (this.intermission <= 0) this.startWave(false);
}
for (const e of this.enemies) e.update(dt, this);
this.enemies = this.enemies.filter(e => e.alive);
for (const p of projectilePool) p.update(dt, this);
for (const t of this.towers) t.update(dt, this);
for (const fx of this.effects) fx.t += dt;
this.effects = this.effects.filter(fx => fx.t < fx.dur);
for (const p of this.particles) {
p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 380 * dt; p.life -= dt;
}
this.particles = this.particles.filter(p => p.life > 0);
if (this.waveActive && this.spawnQueue.length === 0 && this.enemies.length === 0) this.completeWave();
this.uiUpdate(false);
}
uiUpdate(force) {
if (!force && this._uiClock && this.time - this._uiClock < .1) return;
this._uiClock = this.time;
$('lives').textContent = this.lives;
$('gold').textContent = this.gold;
$('wave').textContent = this.wave + '/' + MAX_WAVES;
$('score').textContent = this.score;
const next = this.waveActive ? this.wave : Math.min(MAX_WAVES, this.wave + 1);
const def = WAVES[next - 1];
if (def) {
const counts = {};
def.groups.forEach(([type,count]) => counts[type] = (counts[type]||0) + count);
$('wavePreview').innerHTML = Object.entries(counts).map(([type,n]) => {
const d = ENEMY_TYPES[type];
return `<span class="chip"><i style="background:${d.color}"></i>${d.name} × ${n}</span>`;
}).join('');
}
if (this.waveActive) $('waveTimer').textContent = 'AKTIV';
else if (this.wave >= MAX_WAVES) $('waveTimer').textContent = 'FERDIG';
else $('waveTimer').textContent = Math.max(0,this.intermission).toFixed(1);
$('btnNext').disabled = this.waveActive || this.wave >= MAX_WAVES || this.state !== 'playing';
$('btnNext').textContent = this.waveActive ? 'BØLGE PÅGÅR' : (this.wave >= MAX_WAVES ? 'ALLE BØLGER KLART' : 'START BØLGE');
document.querySelectorAll('.tcard').forEach(el => {
el.classList.toggle('selected', this.selectedBuild === el.dataset.type);
el.classList.toggle('poor', this.gold < TOWER_TYPES[el.dataset.type].cost);
});
if (this.selectedTower) {
const t = this.selectedTower;
$('selection').classList.remove('hidden');
$('selName').textContent = t.data.name;
$('selLevel').textContent = 'Nivå ' + t.level;
const s = t.stats;
const rows = t.isSupport
? [['Rekkevidde', Math.round(s.range)], ['Skadebuff', '+' + Math.round(s.buffDamage*100) + '%'], ['Rekkeviddebuff', '+' + Math.round(s.buffRange*100) + '%'], ['Salgsverdi', '◈ ' + t.sellValue]]
: [['Skade', Math.round(s.damage)], ['Rekkevidde', Math.round(s.range)], ['Frekvens', s.rate.toFixed(2) + ' s'], ['Salgsverdi', '◈ ' + t.sellValue]];
$('selStats').innerHTML = rows.map(r => `<div>${r[0]}<b>${r[1]}</b></div>`).join('');
$('btnUpgrade').textContent = t.level >= 3 ? 'MAKS NIVÅ' : `OPPGRADER · ◈ ${t.upgradeCost}`;
$('btnUpgrade').disabled = t.level >= 3 || this.gold < t.upgradeCost;
$('btnSell').textContent = `SELG · ◈ ${t.sellValue}`;
} else {
$('selection').classList.add('hidden');
}
}
render() {
const ctx = this.ctx;
ctx.save();
if (this.shake > 0) ctx.translate((Math.random()-.5)*this.shake, (Math.random()-.5)*this.shake);
this.drawBackground(ctx);
this.drawBoard(ctx);
this.drawPads(ctx);
this.drawRange(ctx);
const renderables = [];
for (const t of this.towers) renderables.push({ y: t.y, type: 'tower', obj: t });
for (const e of this.enemies) { const p = e.pos; renderables.push({ y: p.y, type: 'enemy', obj: e, px: p.x, py: p.y }); }
for (const p of projectilePool) if (p.alive) renderables.push({ y: p.y, type: 'projectile', obj: p });
for (const fx of this.effects) if (['ring','shock','frost','leak'].includes(fx.type)) renderables.push({ y: fx.y, type: 'effect', obj: fx });
renderables.sort((a,b) => a.y - b.y);
for (const r of renderables) {
if (r.type === 'tower') this.drawTower(ctx, r.obj);
else if (r.type === 'enemy') this.drawEnemy(ctx, r.obj);
else if (r.type === 'projectile') this.drawProjectile(ctx, r.obj);
else this.drawEffectGround(ctx, r.obj);
}
for (const fx of this.effects) if (fx.type === 'beam') this.drawBeam(ctx, fx);
for (const p of this.particles) this.drawParticle(ctx, p);
this.drawPathMarkers(ctx);
ctx.restore();
}
drawBackground(ctx) {
if (this.bgLoaded) ctx.drawImage(this.bg, 0, 0, W, H);
else {
const g = ctx.createLinearGradient(0,0,0,H);
g.addColorStop(0,'#0c1c26'); g.addColorStop(.55,'#0a161e'); g.addColorStop(1,'#061016');
ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
}
const v = ctx.createRadialGradient(W*.43,H*.45,200,W*.43,H*.45,1300);
v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,'#020507cc');
ctx.fillStyle = v; ctx.fillRect(0,0,W,H);
}
diamond(gx, gy, scale = 1, inset = 0) {
const p = iso(gx, gy);
const w = (TW/2 - inset) * scale, h = (TH/2 - inset*.5) * scale;
return [[p.x, p.y-h],[p.x+w,p.y],[p.x,p.y+h],[p.x-w,p.y]];
}
poly(ctx, pts, fill, stroke, lw=1) {
ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]);
ctx.closePath();
if (fill) { ctx.fillStyle = fill; ctx.fill(); }
if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
drawBoard(ctx) {
ctx.save();
ctx.globalAlpha = .35;
for (let i=0;i<18;i++) {
const y = 740 + i*22;
ctx.strokeStyle = i%2 ? '#2a7e8b22' : '#57c8d522';
ctx.beginPath(); ctx.moveTo(120, y); ctx.lineTo(1980, y+10); ctx.stroke();
}
ctx.restore();
for (let gy=0; gy<GRID_H; gy++) {
for (let gx=0; gx<GRID_W; gx++) {
const center = iso(gx+.5,gy+.5);
if (center.x > 2035 || center.x < 80 || center.y > 1360) continue;
const isPath = PATH_CELLS.has(gx+','+gy);
const fill = isPath ? '#233139' : ((gx+gy)%2 ? '#0d1c24' : '#0b1921');
this.poly(ctx, this.diamond(gx+.5,gy+.5,1,1), fill, '#18313d88', 1);
}
}
for (const key of PATH_CELLS) {
const [gx,gy] = key.split(',').map(Number);
const c = iso(gx+.5,gy+.5);
if (c.x > 2040 || c.x < 60) continue;
this.poly(ctx, this.diamond(gx+.5,gy+.5,1,3), '#2b3c42', '#47616b', 2);
this.poly(ctx, this.diamond(gx+.5,gy+.5,.82,10), '#1b2c33', null);
ctx.save(); ctx.globalAlpha=.45;
this.poly(ctx, this.diamond(gx+.5,gy+.5,.35,16), '#ff9a4d', null);
ctx.restore();
}
const start = iso(-2,6.5), end = iso(19.5,8.5);
ctx.save();
ctx.fillStyle = '#49d8e8'; ctx.font = '600 16px sans-serif'; ctx.textAlign = 'center';
ctx.fillText('INNGANG', start.x, start.y - 38);
ctx.fillStyle = '#ff8a3d'; ctx.fillText('HAVN', end.x, end.y - 38);
ctx.restore();
}
drawPads(ctx) {
for (const pad of VALID_PADS) {
const p = iso(pad[0]+.5,pad[1]+.5);
if (p.x > 2030 || p.x < 80 || p.y > 1360) continue;
const occupied = this.towers.some(t => t.gx===pad[0] && t.gy===pad[1]);
if (occupied) continue;
const hover = this.selectedBuild && this.padAt(this.lastPointerX||-999,this.lastPointerY||-999) === pad;
const pts = this.diamond(pad[0]+.5,pad[1]+.5,.78,6);
this.poly(ctx, pts, hover ? '#ff8a3d33' : '#18303b99', hover ? '#ff9a4d' : '#3d6574', hover ? 3 : 1.5);
ctx.save(); ctx.globalAlpha = .45;
const c = iso(pad[0]+.5,pad[1]+.5);
ctx.strokeStyle = '#79a0ad'; ctx.lineWidth=2;
ctx.beginPath(); ctx.moveTo(c.x-10,c.y); ctx.lineTo(c.x+10,c.y); ctx.moveTo(c.x,c.y-6); ctx.lineTo(c.x,c.y+6); ctx.stroke();
ctx.restore();
}
}
drawRange(ctx) {
const t = this.selectedTower || this.hoverTower;
if (!t) return;
const range = t.stats.range;
ctx.save();
ctx.beginPath(); ctx.ellipse(t.x,t.y,range,range*.5,0,0,TAU);
ctx.fillStyle = t.isSupport ? '#ffd16618' : '#49d8e81c'; ctx.fill();
ctx.strokeStyle = t.isSupport ? '#ffd166aa' : '#49d8e8aa'; ctx.lineWidth=2; ctx.setLineDash([10,8]); ctx.stroke();
ctx.setLineDash([]);
ctx.restore();
}
drawTower(ctx, t) {
const lvl = t.level;
const c = t.data.color;
const x=t.x, y=t.y;
ctx.save(); ctx.globalAlpha=.42;
const sg=ctx.createRadialGradient(x,y+6,2,x,y+6,38+lvl*3);
sg.addColorStop(0,'#000'); sg.addColorStop(1,'rgba(0,0,0,0)');
ctx.fillStyle=sg; ctx.beginPath(); ctx.ellipse(x,y+8,42+lvl*4,18+lvl*2,0,0,TAU); ctx.fill(); ctx.restore();
this.poly(ctx,this.diamond(t.gx+.5,t.gy+.5,.92,4),'#15252d','#3c5b67',2);
this.poly(ctx,this.diamond(t.gx+.5,t.gy+.5,.66,14),'#1e343e','#4a6b77',1);
const h = 48 + lvl*9;
if (t.type === 'cannon') {
ctx.fillStyle='#273a42'; ctx.fillRect(x-19,y-h,38,h); ctx.fillStyle='#1b2b32'; ctx.fillRect(x+5,y-h,14,h);
ctx.fillStyle=c; ctx.fillRect(x-23,y-h-10,46,12);
ctx.save(); ctx.translate(x,y-h-3); ctx.rotate(t.angle*.15);
ctx.fillStyle='#354b54'; ctx.fillRect(-8,-26,16,28);
ctx.fillStyle=c; ctx.beginPath(); ctx.arc(0,-28,13,0,TAU); ctx.fill();
ctx.fillStyle='#111b21'; ctx.beginPath(); ctx.arc(0,-28,7,0,TAU); ctx.fill();
ctx.restore();
ctx.fillStyle=c; ctx.fillRect(x-26,y-h-2,52,3);
} else if (t.type === 'frost') {
ctx.fillStyle='#203943'; ctx.fillRect(x-13,y-h,26,h);
ctx.fillStyle='#2e5560'; ctx.beginPath(); ctx.moveTo(x,y-h-30); ctx.lineTo(x+20,y-h+7); ctx.lineTo(x,y-h+12); ctx.lineTo(x-20,y-h+7); ctx.closePath(); ctx.fill();
ctx.strokeStyle=c; ctx.lineWidth=3;
for(let i=0;i<3;i++){ const a=this.time*1.8+i*2.1; ctx.beginPath(); ctx.arc(x,y-h+6,16+i*3,a,a+1.25); ctx.stroke(); }
ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x,y-h-27,5,0,TAU); ctx.fill();
} else if (t.type === 'lightning') {
ctx.fillStyle='#2a3145'; ctx.fillRect(x-12,y-h,24,h);
for(let i=0;i<3;i++){
const yy=y-h+20+i*15, s=24-i*4;
ctx.strokeStyle='#6d5da0'; ctx.lineWidth=3;
ctx.beginPath(); ctx.moveTo(x-s,yy); ctx.lineTo(x+s,yy); ctx.stroke();
}
ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x,y-h-18,16,0,TAU); ctx.fill();
ctx.fillStyle='#e6ddff'; ctx.beginPath(); ctx.moveTo(x-3,y-h-30); ctx.lineTo(x+8,y-h-24); ctx.lineTo(x-2,y-h-17); ctx.lineTo(x+4,y-h-7); ctx.lineTo(x-8,y-h-16); ctx.lineTo(x+1,y-h-23); ctx.closePath(); ctx.fill();
} else {
ctx.fillStyle='#293b3f'; ctx.fillRect(x-10,y-h,20,h);
ctx.strokeStyle=c; ctx.lineWidth=2;
for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(x,y-h-10,10+i*8,this.time*.8+i,this.time*.8+i+2.2); ctx.stroke(); }
ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x,y-h-10,5,0,TAU); ctx.fill();
}
for(let i=0;i<lvl;i++){
ctx.fillStyle=c; ctx.beginPath(); ctx.arc(x-13+i*13,y+18,3.5,0,TAU); ctx.fill();
}
if(t.stun>0){
ctx.save(); ctx.globalAlpha=.7; ctx.strokeStyle='#ff6b72'; ctx.lineWidth=2;
ctx.beginPath(); ctx.arc(x,y-h-15,23,0,TAU); ctx.stroke();
ctx.restore();
}
}
rr(ctx, x, y, w, h, r) {
ctx.beginPath();
if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
else ctx.rect(x, y, w, h);
}
drawEnemy(ctx, e) {
const p = e.pos, x = p.x, y = p.y;
const bob = e.type==='floating' ? Math.sin(this.time*5+e.dist*.03)*8 : Math.sin(this.time*9+e.dist*.05)*2.5;
const scale = e.dying > 0 ? clamp(e.dying/.42,0,1) : 1;
const alpha = scale;
ctx.save(); ctx.globalAlpha=alpha;
ctx.save(); ctx.globalAlpha=.38*alpha; ctx.fillStyle='#000';
ctx.beginPath(); ctx.ellipse(x, y+8, e.size*(e.type==='floating'?1.1:1), e.size*.38,0,0,TAU); ctx.fill(); ctx.restore();
ctx.translate(x,y+bob); ctx.scale(scale,scale);
if(e.type==='runner'){
ctx.fillStyle=e.hitFlash>0?'#fff':e.color;
this.rr(ctx,-11,-30,22,32,6); ctx.fill();
ctx.fillStyle='#2b1619'; ctx.fillRect(-8,-3,6,12); ctx.fillRect(4,-3,6,12);
ctx.fillStyle='#e9f7f9'; ctx.fillRect(-6,-24,4,4); ctx.fillRect(4,-24,4,4);
} else if(e.type==='armored'){
ctx.fillStyle=e.hitFlash>0?'#fff':'#4b463d';
this.rr(ctx,-17,-34,34,36,4); ctx.fill();
ctx.fillStyle=e.hitFlash>0?'#fff':e.color;
ctx.fillRect(-21,-31,8,26); ctx.fillRect(13,-31,8,26);
ctx.fillStyle='#2a2924'; ctx.fillRect(-14,-2,10,13); ctx.fillRect(5,-2,10,13);
ctx.fillStyle='#ff8b6d'; ctx.fillRect(-8,-27,16,3);
} else if(e.type==='floating'){
ctx.fillStyle='#375464'; ctx.beginPath(); ctx.ellipse(0,-17,22,10,0,0,TAU); ctx.fill();
ctx.fillStyle=e.hitFlash>0?'#fff':e.color;
ctx.beginPath(); ctx.ellipse(0,-26,15,13,0,0,TAU); ctx.fill();
ctx.fillStyle='#0c202b'; ctx.beginPath(); ctx.arc(-5,-29,3,0,TAU); ctx.arc(5,-29,3,0,TAU); ctx.fill();
ctx.strokeStyle='#7fe6ff'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(0,-17,26,0,TAU); ctx.stroke();
} else {
ctx.fillStyle='#291c21';
this.rr(ctx,-30,-56,60,60,8); ctx.fill();
ctx.fillStyle=e.hitFlash>0?'#fff':e.color;
this.rr(ctx,-24,-52,48,48,6); ctx.fill();
ctx.fillStyle='#32161a'; ctx.fillRect(-31,-12,14,20); ctx.fillRect(17,-12,14,20);
ctx.fillStyle='#ffd06a'; ctx.beginPath(); ctx.arc(-11,-38,6,0,TAU); ctx.arc(11,-38,6,0,TAU); ctx.fill();
ctx.fillStyle='#0b0c0e'; ctx.beginPath(); ctx.arc(-11,-38,2.5,0,TAU); ctx.arc(11,-38,2.5,0,TAU); ctx.fill();
ctx.strokeStyle='#ff5b62'; ctx.lineWidth=3;
ctx.beginPath(); ctx.moveTo(-30,-18); ctx.lineTo(-40,-34); ctx.moveTo(30,-18); ctx.lineTo(40,-34); ctx.stroke();
if(e.bossPulse>0){ ctx.globalAlpha=.5; ctx.strokeStyle='#ff5b62'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(0,-28,50+(1-e.bossPulse)*50,0,TAU); ctx.stroke(); }
}
ctx.restore();
const bw = e.type==='boss'?86:56;
const bx = x-bw/2, by = y - (e.type==='boss'?68:48) + bob;
ctx.save(); ctx.globalAlpha=alpha;
ctx.fillStyle='#03080bc9'; ctx.fillRect(bx-2,by-2,bw+4,10);
const hp = clamp(e.hp/e.maxHp,0,1);
ctx.fillStyle='#1e3a29'; ctx.fillRect(bx,by,bw,6);
ctx.fillStyle=hp>.55?'#65d98a':hp>.25?'#ffc857':'#ff5b62';
ctx.fillRect(bx,by,bw*hp,6);
if(e.slow<1){ ctx.strokeStyle='#75eaff'; ctx.lineWidth=1; ctx.strokeRect(bx,by,bw,6); }
ctx.restore();
}
drawProjectile(ctx,p) {
if(p.trail.length>1){
ctx.save(); ctx.strokeStyle=p.color; ctx.lineWidth=3; ctx.globalAlpha=.24;
ctx.beginPath(); ctx.moveTo(p.trail[0].x,p.trail[0].y);
for(const q of p.trail) ctx.lineTo(q.x,q.y);
ctx.stroke(); ctx.restore();
}
ctx.save(); ctx.shadowBlur=16; ctx.shadowColor=p.color;
ctx.fillStyle=p.color; ctx.beginPath(); ctx.arc(p.x,p.y,4.5,0,TAU); ctx.fill(); ctx.restore();
}
drawEffectGround(ctx, fx) {
const t = fx.t/fx.dur;
ctx.save();
if(fx.type==='leak'){
ctx.globalAlpha=1-t; ctx.fillStyle='#ff5b62'; ctx.font='700 26px sans-serif'; ctx.textAlign='center';
ctx.fillText('-1 LIV',fx.x,fx.y-50-t*20);
ctx.strokeStyle='#ff5b62'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(fx.x,fx.y,20+t*70,0,TAU); ctx.stroke();
ctx.restore(); return;
}
const r = lerp(5,fx.max, Math.min(1,t*1.5));
ctx.globalAlpha = 1-t;
ctx.strokeStyle=fx.color; ctx.lineWidth=3;
if(fx.type==='frost'){
ctx.fillStyle=fx.color+'12'; ctx.beginPath(); ctx.ellipse(fx.x,fx.y,r,r*.5,0,0,TAU); ctx.fill();
}
ctx.beginPath(); ctx.ellipse(fx.x,fx.y,r,r*.5,0,0,TAU); ctx.stroke();
ctx.restore();
}
drawBeam(ctx, fx) {
const alpha = 1 - fx.t/fx.dur;
ctx.save(); ctx.globalAlpha=alpha; ctx.strokeStyle=fx.color; ctx.lineWidth=5; ctx.shadowBlur=18; ctx.shadowColor=fx.color;
ctx.beginPath(); ctx.moveTo(fx.x1,fx.y1);
const steps=7;
for(let i=1;i<steps;i++){
const t=i/steps;
ctx.lineTo(lerp(fx.x1,fx.x2,t)+(Math.random()-.5)*18, lerp(fx.y1,fx.y2,t)+(Math.random()-.5)*18);
}
ctx.lineTo(fx.x2,fx.y2); ctx.stroke(); ctx.restore();
}
drawParticle(ctx,p) {
ctx.save(); ctx.globalAlpha=clamp(p.life/p.max,0,1);
ctx.fillStyle=p.color; ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,TAU); ctx.fill(); ctx.restore();
}
drawPathMarkers(ctx) {
const pulse = (Math.sin(this.time*3)+1)/2;
const a = PATH.pts[0], b = PATH.pts[PATH.pts.length-1];
ctx.save();
ctx.globalAlpha=.5+pulse*.3;
ctx.fillStyle='#49d8e8'; ctx.beginPath(); ctx.ellipse(a.x,a.y,28,12,0,0,TAU); ctx.fill();
ctx.fillStyle='#ff8a3d'; ctx.beginPath(); ctx.ellipse(b.x,b.y,34,15,0,0,TAU); ctx.fill();
ctx.restore();
}
loop(now) {
const raw = Math.min(.05, (now-this.last)/1000 || 0);
this.last = now;
if (this.state === 'playing' && !this.paused) {
this.update(raw * this.speed);
}
this.render();
requestAnimationFrame(t => this.loop(t));
}
}
function boot() {
if (window.DypJern) return;
const game = new Game($('game'));
const best = game.getBest();
if (best.wave > 0) $('bestLine').textContent = `Beste resultat: bølge ${best.wave}, ${best.score} poeng`;
window.DypJern = game;
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
