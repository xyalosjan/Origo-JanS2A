// One fictional purse per browser. Loaded as a classic script in games,
// imported as a module in the harbor. No account, payment or redemption API.
(() => {
  if (window.harborPurse) return;
  const KEY = 's2a.harbor.purse.v1';
  const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;
  let memory = false;
  function read() {
    let d;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch { /* private mode */ }
    return {
      coins: d ? count(d.coins) : 100, xp: count(d?.xp),
      fish: Array.from({length: 5}, (_,i) => count(d?.fish?.[i])),
      hub: count(d?.hub), play: count(d?.play), until: count(d?.until),
      lastPortal: count(d?.lastPortal)
    };
  }
  let state = read();
  function notify() { window.dispatchEvent(new Event('harbor-wallet')); }
  function update(fn, quiet = false) {
    const next = memory ? {...state, fish: state.fish.slice()} : read();
    if (fn(next) === false) return false;
    state = next;
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch { memory = true; }
    if (!quiet) notify();
    return true;
  }
  function sync() {
    if (!memory) state = read();
    notify();
  }
  window.addEventListener('storage', e => { if (!e.key || e.key === KEY) sync(); });
  window.addEventListener('pageshow', sync);
  window.addEventListener('focus', sync);
  let pending = 0;
  function tick(seconds, game = false) {
    if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 3 ||
        document.hidden || !document.hasFocus()) { pending = 0; return; }
    pending += seconds * 1000;
    if (pending < 1000) return;
    const now = Date.now(), elapsed = Math.floor(pending);
    pending -= elapsed;
    // A shared wall-clock boundary prevents overlapping tabs counting twice.
    const field = game ? 'play' : 'hub';
    let paid = false;
    update(d => {
      const ms = Math.min(elapsed, now - d.until);
      if (ms <= 0) return false;
      d.until = now;
      d[field] += ms;
      if (d[field] >= 30000) {
        d[field] -= 30000;
        d.coins += game ? 10 : 3;
        d.xp += game ? 8 : 2;
        paid = true;
      }
    }, true);
    if (paid) notify();
  }
  window.harborPurse = { get: () => state, update, tick };
  // Imported modules have no currentScript. Only a directly loaded game
  // script should earn game time. A nested game belongs to its parent tab.
  if (!document.currentScript || window.top !== window) return;
  let last = performance.now(), active = -Infinity, timer;
  function input(e) {
    if (e.isTrusted && !document.hidden) active = performance.now();
  }
  for (const name of ['pointerdown','keydown','wheel','touchstart','pointermove'])
    window.addEventListener(name, input, {capture:true, passive:true});
  function step() {
    const time = performance.now(), dt = (time - last) / 1000;
    last = time;
    if (time - active < 90000) tick(dt, true);
  }
  function visibility() {
    clearInterval(timer);
    last = performance.now();
    if (!document.hidden) timer = setInterval(step, 1000);
  }
  // The table-tennis canvas lives inside a same-origin iframe.
  for (const frame of document.querySelectorAll('iframe')) {
    function bind() {
      try {
        for (const k of ['pointerdown','keydown','pointermove','touchstart'])
          frame.contentWindow.addEventListener(k, input, {capture:true, passive:true});
      } catch { /* no access to third-party frames */ }
    }
    frame.addEventListener('load', bind);
    bind();
  }
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('pagehide', () => clearInterval(timer));
  window.addEventListener('pageshow', visibility);
  visibility();
})();
