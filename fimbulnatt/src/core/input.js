// Inndata: tastatur, mus (pekerlås), berøring (stikke + styrefelt) og knapper.
export const In = { keys: {}, pressed: {}, mdx: 0, mdy: 0, touch: false, stick: { x: 0, y: 0 }, locked: false, noLock: false, onGameClick: null, gameOn: () => false };
const map = {
  KeyW: 'w', ArrowUp: 'w', KeyS: 's', ArrowDown: 's', KeyA: 'a', ArrowLeft: 'a', KeyD: 'd', ArrowRight: 'd',
  Space: 'jump', ShiftLeft: 'sh', ShiftRight: 'sh', ControlLeft: 'sprint', ControlRight: 'sprint', KeyC: 'slide',
  KeyR: 'r', KeyE: 'e', KeyF: 'e', KeyQ: 'q', Tab: 'sheet', Escape: 'pause', KeyU: 'u', KeyI: 'sheet',
  KeyG: 'ping', Enter: 'chat', KeyT: 'chat', Digit1: 'c1', Digit2: 'c2', Digit3: 'c3', Digit4: 'c4',
};
const inUI = t => t && t.closest && t.closest('#ui button,#ui .card,#ui .btn,#ui .panel,#ui .tbtn,#s2aBtn,a');
export function initInput() {
  addEventListener('keydown', e => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = map[e.code]; if (!k) return;
    if (e.code === 'Tab' || e.code === 'Space' || e.code === 'ControlLeft') e.preventDefault();
    if (e.repeat) return;
    if (!In.keys[k]) In.pressed[k] = true; In.keys[k] = true;
  });
  addEventListener('keyup', e => { const k = map[e.code]; if (k) In.keys[k] = false; });
  addEventListener('blur', () => { for (const k in In.keys) In.keys[k] = false; });
  const cv = document.getElementById('ov');
  addEventListener('contextmenu', e => { if (In.gameOn()) e.preventDefault(); });
  document.addEventListener('pointerlockchange', () => { In.locked = document.pointerLockElement === document.getElementById('gl'); if (In.locked) { lockErrs = 0; In.noLock = false; } if (!In.locked) { In.keys.m1 = In.keys.m2 = false; } skip = 3; In.mdx = In.mdy = 0; if (In.onLockChange) In.onLockChange(In.locked); });
  let lockErrs = 0; // Chrome avviser ny lås rett etter Esc; ikke gi opp låsing for godt av én feil
  document.addEventListener('pointerlockerror', () => { lockErrs++; if (lockErrs >= 4) In.noLock = true; });
  // Chrome sender av og til et falskt, enormt museutslag (særlig rett etter låsing eller fokusbytte): kameraet snur da brått. Slike utslag forkastes.
  let skip = 3; const MAXD = 380;
  const resetSkip = () => { skip = 3; In.mdx = In.mdy = 0; };
  addEventListener('blur', resetSkip); document.addEventListener('visibilitychange', resetSkip);
  addEventListener('mousemove', e => {
    if (In.touch) return; if (!(In.locked || (In.noLock && In.gameOn() && (e.buttons & 4)))) return;
    const dx = e.movementX || 0, dy = e.movementY || 0;
    if (skip > 0) { skip--; return; }
    if (Math.abs(dx) > MAXD || Math.abs(dy) > MAXD) return;
    In.mdx += dx; In.mdy += dy;
  });
  addEventListener('mousedown', e => {
    if (inUI(e.target) || !In.gameOn()) return;
    if (!In.locked) { if (In.onGameClick) In.onGameClick(); if (!In.noLock) return; }
    const k = e.button === 0 ? 'm1' : e.button === 2 ? 'm2' : null; if (!k) return;
    if (!In.keys[k]) In.pressed[k] = true; In.keys[k] = true;
  });
  addEventListener('mouseup', e => { const k = e.button === 0 ? 'm1' : e.button === 2 ? 'm2' : null; if (k) In.keys[k] = false; });
  // berøring: venstre halvdel = stikke, høyre halvdel = kamera
  let sid = null, sx = 0, sy = 0, lid = null, lx = 0, ly = 0;
  addEventListener('touchstart', e => {
    In.touch = true;
    for (const t of e.changedTouches) {
      if (inUI(t.target)) continue;
      if (!In.gameOn()) continue;
      if (t.clientX < innerWidth * 0.5 && sid === null) { sid = t.identifier; sx = t.clientX; sy = t.clientY; }
      else if (lid === null) { lid = t.identifier; lx = t.clientX; ly = t.clientY; }
    }
  }, { passive: true });
  addEventListener('touchmove', e => {
    for (const t of e.changedTouches) {
      if (t.identifier === sid) { let dx = (t.clientX - sx) / 50, dy = (t.clientY - sy) / 50; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } In.stick.x = dx; In.stick.y = dy; }
      else if (t.identifier === lid) { In.mdx += (t.clientX - lx) * 1.5; In.mdy += (t.clientY - ly) * 1.5; lx = t.clientX; ly = t.clientY; }
    }
    if (In.gameOn()) e.preventDefault();
  }, { passive: false });
  const end = e => { for (const t of e.changedTouches) { if (t.identifier === sid) { sid = null; In.stick.x = In.stick.y = 0; } if (t.identifier === lid) lid = null; } };
  addEventListener('touchend', end); addEventListener('touchcancel', end);
  void cv;
}
export function consume(k) { const v = In.pressed[k]; In.pressed[k] = false; return !!v; }
export function clearPressed() { for (const k in In.pressed) In.pressed[k] = false; }
