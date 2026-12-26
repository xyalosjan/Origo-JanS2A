/* JanS2A spilletid-teller. Bruk: <script src="playtime.js" data-game="Fimbulnatt" defer><\/script> */
(function () {
  var tag = document.currentScript || (function () {
    var s = document.querySelectorAll('script[data-game]');
    return s[s.length - 1];
  })();
  var game = (tag && tag.getAttribute('data-game')) || location.pathname.split('/').pop().replace(/\.html$/i, '') || 'Ukjent';
  var pending = 0;
  var last = 0;
  var visible = document.visibilityState !== 'hidden';
  var ready = false;

  function tick() {
    var now = Date.now();
    if (visible && ready && last) {
      var d = Math.round((now - last) / 1000);
      if (d > 0 && d < 5) pending += d;
    }
    last = now;
  }

  document.addEventListener('visibilitychange', function () {
    tick();
    visible = document.visibilityState !== 'hidden';
    last = Date.now();
    if (!visible) flush();
  });

  function flush() {
    if (!ready || pending < 1 || !window.S2A || !S2A.user) return;
    var send = pending;
    pending = 0;
    S2A.sb.rpc('add_playtime', { p_game: game, p_seconds: send }).then(function (r) {
      if (r.error) pending += send;
    }, function () { pending += send; });
  }

  function start() {
    if (ready) return;
    ready = true;
    last = Date.now();
    setInterval(function () { tick(); }, 1000);
    setInterval(flush, 30000);
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
  }

  function waitForAuth() {
    if (window.S2A && S2A.onChange) {
      S2A.onChange(function () { if (S2A.user) start(); });
      if (S2A.user) start();
    } else {
      setTimeout(waitForAuth, 300);
    }
  }

  waitForAuth();
})();
