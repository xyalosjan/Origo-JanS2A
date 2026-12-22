// Flerspiller over PeerJS (WebRTC), samme oppsett som i bordtennisspillet:
// første klient som får LOBBY_ID blir romliste, alle andre kobler seg til den for å annonsere og søke etter rom.
// Et rom er en vert (stjernenett): gjester kobler direkte til verten, som videresender meldinger til de andre.
export const NET_VERSION = 1, MAX_PLAYERS = 4;
const LOBBY_ID = 'jans2a-fn-lobby-v1', ROOM_TTL = 25000, ROOM_PREFIX = 'jans2a-fn-r-';
export const roomCode = id => String(id || '').startsWith(ROOM_PREFIX) ? id.slice(ROOM_PREFIX.length) : String(id || '');
const newCode = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 5; i++) c += a[Math.floor(Math.random() * a.length)]; return c; };
export const cleanName = s => String(s || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 16) || 'Player';
const validId = s => typeof s === 'string' && /^[A-Za-z0-9_-]{4,64}$/.test(s);

export function createNet() {
  const N = { role: null, id: null, conns: new Map(), hostConn: null, on: () => {}, rooms: [], onRooms: null, supported: typeof Peer !== 'undefined' };
  let peer = null, epoch = 0, myRoom = null, browsing = false;
  let lobby = null, lobbyConn = null, lobbyIsReg = false, regMap = new Map(), lobbyTimer = null, lobbyRetryT = null, lobbyEp = 0;
  const opts = () => ({ debug: 1, config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }] } });
  const wanted = () => browsing || !!myRoom;
  const emit = (k, a, b) => { try { N.on(k, a, b); } catch (e) { console.error(e); } };

  // ---------- romliste ----------
  function regList() {
    const t = performance.now(); for (const [k, v] of regMap) if (t - v.t > ROOM_TTL) regMap.delete(k);
    return [...regMap.values()].slice(0, 30).map(v => ({ id: v.id, name: v.name, n: v.n, max: v.max, full: !!v.full, diff: v.diff, map: v.map }));
  }
  function regSet(r) {
    if (!r || !validId(r.id)) return; if (!regMap.has(r.id) && regMap.size >= 60) return;
    regMap.set(r.id, { id: r.id, name: cleanName(r.name), n: Math.max(1, Math.min(8, +r.n || 1)), max: Math.max(2, Math.min(8, +r.max || MAX_PLAYERS)), full: !!r.full, diff: String(r.diff || '').slice(0, 16), map: String(r.map || '').slice(0, 24), t: performance.now() });
  }
  function regServe(c) {
    let owned = null;
    c.on('data', d => {
      if (!d || typeof d !== 'object') return;
      if (d.k === 'announce' && validId(d.id)) { owned = d.id; regSet(d); }
      else if (d.k === 'remove' && d.id === owned) { regMap.delete(owned); owned = null; }
      else if (d.k === 'list') c.send({ k: 'rooms', rooms: regList() });
    });
    c.on('close', () => { if (owned) regMap.delete(owned); });
  }
  const showRooms = list => { N.rooms = (Array.isArray(list) ? list : []).filter(r => r && validId(r.id) && r.id !== (myRoom && myRoom.id)).slice(0, 30); if (N.onRooms && browsing) N.onRooms(N.rooms); };
  function lobbyStop() { lobbyEp++; clearInterval(lobbyTimer); lobbyTimer = null; clearTimeout(lobbyRetryT); try { lobbyConn && lobbyConn.close(); } catch (e) { /* ok */ } try { lobby && lobby.destroy(); } catch (e) { /* ok */ } lobby = lobbyConn = null; lobbyIsReg = false; regMap = new Map(); }
  function lobbyRetry() { lobbyStop(); if (!wanted()) return; lobbyRetryT = setTimeout(lobbyStart, 1500 + Math.random() * 2500); }
  function lobbyBeat() {
    if (!wanted()) { lobbyStop(); return; }
    if (lobbyIsReg) { if (myRoom) regSet(myRoom); showRooms(regList()); return; }
    if (lobbyConn && lobbyConn.open) { if (myRoom) lobbyConn.send({ k: 'announce', id: myRoom.id, name: myRoom.name, n: myRoom.n, max: myRoom.max, full: myRoom.full, diff: myRoom.diff, map: myRoom.map }); if (browsing) lobbyConn.send({ k: 'list' }); }
  }
  function lobbyJoin(ep) {
    let p; try { p = new Peer(opts()); } catch (e) { return; }
    lobby = p;
    p.on('open', () => {
      if (ep !== lobbyEp) return;
      const c = p.connect(LOBBY_ID, { reliable: true }); lobbyConn = c;
      c.on('open', () => { if (ep !== lobbyEp) return; lobbyBeat(); lobbyTimer = setInterval(lobbyBeat, 4000); });
      c.on('data', d => { if (ep === lobbyEp && d && d.k === 'rooms') showRooms(d.rooms); });
      c.on('close', () => { if (ep === lobbyEp) lobbyRetry(); });
      c.on('error', () => { if (ep === lobbyEp) lobbyRetry(); });
    });
    p.on('error', () => { if (ep === lobbyEp) lobbyRetry(); });
  }
  function lobbyStart() {
    if (lobby || !wanted() || !N.supported) return;
    const ep = ++lobbyEp; let p; try { p = new Peer(LOBBY_ID, opts()); } catch (e) { return; }
    lobby = p;
    p.on('open', () => { if (ep !== lobbyEp) return; lobbyIsReg = true; p.on('connection', regServe); lobbyBeat(); lobbyTimer = setInterval(lobbyBeat, 4000); });
    p.on('error', e => { if (ep !== lobbyEp) return; if (e.type === 'unavailable-id') { try { p.destroy(); } catch (x) { /* ok */ } lobby = null; lobbyJoin(ep); } else lobbyRetry(); });
    p.on('disconnected', () => { if (ep === lobbyEp && !p.destroyed) p.reconnect(); });
  }
  N.browse = (on, cb) => { browsing = !!on; N.onRooms = cb || null; if (on) { N.rooms = []; lobbyStart(); lobbyBeat(); } else if (!myRoom) lobbyStop(); };
  N.announce = info => { if (!myRoom) return; Object.assign(myRoom, info); lobbyBeat(); };

  // ---------- rom: vert og gjest ----------
  function makePeer(token, onFail, id) {
    const p = id ? new Peer(id, opts()) : new Peer(opts());
    const t = setTimeout(() => { if (token === epoch && !p.open) onFail('The signaling server isn\'t responding. Try again.'); }, 15000);
    p.on('open', () => clearTimeout(t));
    p.on('error', e => { if (token === epoch) { if (N.rehoming && e.type === 'peer-unavailable') return N.rehoming(); onFail('Network error (' + e.type + ')'); } });
    p.on('disconnected', () => { if (token === epoch && !p.destroyed) p.reconnect(); });
    return p;
  }
  N.reset = () => {
    epoch++; if (myRoom) { const id = myRoom.id; if (lobbyIsReg) regMap.delete(id); else if (lobbyConn && lobbyConn.open) lobbyConn.send({ k: 'remove', id }); myRoom = null; }
    for (const c of N.conns.values()) try { c.close(); } catch (e) { /* ok */ }
    N.conns.clear(); try { N.hostConn && N.hostConn.close(); } catch (e) { /* ok */ }
    N.hostConn = null; try { peer && peer.destroy(); } catch (e) { /* ok */ }
    peer = null; N.role = null; N.id = null; N.allow = null; if (!wanted()) lobbyStop();
  };
  // verten
  function acceptConn(token, c) {
    if (token !== epoch) return c.close();
    let ok = false;
    const tm = setTimeout(() => { if (!ok) try { c.close(); } catch (e) { /* ok */ } }, 15000);
    c.on('open', () => { /* venter på hello */ });
    c.on('data', d => {
      if (token !== epoch || !d || typeof d !== 'object') return;
      if (!ok) {
        if (d.k !== 'hello') return;
        if (d.v !== NET_VERSION) { c.send({ k: 'deny', why: 'Different game version. Reload the page.' }); setTimeout(() => c.close(), 300); return; }
        if (N.conns.size >= MAX_PLAYERS - 1 || (N.locked && !(N.allow && N.allow.has(c.peer)))) { c.send({ k: 'deny', why: N.locked && !(N.allow && N.allow.has(c.peer)) ? 'The game has already started.' : 'The lobby is full.' }); setTimeout(() => c.close(), 300); return; }
        ok = true; clearTimeout(tm); N.conns.set(c.peer, c); emit('join', c.peer, cleanName(d.name)); return;
      }
      emit('msg', d, c.peer);
    });
    c.on('close', () => { clearTimeout(tm); if (N.conns.get(c.peer) === c) { N.conns.delete(c.peer); if (ok) emit('leave', c.peer); } });
    c.on('error', () => { /* lukkes av close */ });
  }
  N.host = (name, info) => {
    N.reset(); if (!N.supported) return emit('error', 'Multiplayer is unavailable (PeerJS could not be loaded).');
    N.role = 'host'; const token = epoch;
    let tries = 0;
    const mkHost = () => {
      try { peer = makePeer(token, m => { if (/unavailable-id/.test(m) && tries++ < 5) { try { peer.destroy(); } catch (e) { /* ok */ } mkHost(); } else emit('error', m); }, ROOM_PREFIX + newCode()); } catch (e) { return emit('error', e.message); }
      hostEvents();
    };
    const hostEvents = () => {
    peer.on('open', id => {
      if (token !== epoch) return; N.id = id;
      myRoom = Object.assign({ id, name: cleanName(name), n: 1, max: MAX_PLAYERS, full: false, diff: '', map: '' }, info || {}); lobbyStart(); lobbyBeat();
      emit('open', id);
    });
    peer.on('connection', c => acceptConn(token, c));
    };
    mkHost();
    return N;
  };
  // gjesten
  N.join = (roomId, name) => {
    N.reset(); if (!N.supported) return emit('error', 'Multiplayer is unavailable (PeerJS could not be loaded).');
    roomId = String(roomId || '').trim(); if (!roomId.startsWith(ROOM_PREFIX) && /^[A-Za-z0-9]{4,8}$/.test(roomId)) roomId = ROOM_PREFIX + roomId.toUpperCase();
    if (!validId(roomId)) return emit('error', 'Invalid room code.');
    N.role = 'guest'; const token = epoch; let connected = false;
    try { peer = makePeer(token, m => emit('error', m)); } catch (e) { return emit('error', e.message); }
    peer.on('open', id => {
      if (token !== epoch) return; N.id = id;
      const c = peer.connect(roomId, { reliable: true }); N.hostConn = c;
      const tm = setTimeout(() => { if (token === epoch && !connected) { emit('error', 'Connection timed out. Check the room code.'); } }, 20000);
      c.on('open', () => { if (token !== epoch) return; connected = true; clearTimeout(tm); c.send({ k: 'hello', v: NET_VERSION, name: cleanName(name) }); emit('open', id); });
      c.on('data', d => { if (token === epoch && d && typeof d === 'object') emit('msg', d, roomId); });
      c.on('close', () => { if (token === epoch && N.hostConn === c) emit('closed'); });
      c.on('error', () => { if (token === epoch) emit('error', 'Connection failed.'); });
    });
    return N;
  };
  // sending: gjest -> vert, vert -> alle (unntatt `except`) eller én mottaker (`to`)
  N.send = (d, o) => {
    try {
      if (N.role === 'guest') { if (N.hostConn && N.hostConn.open) { if (o && o.transient && N.hostConn.dataChannel && N.hostConn.dataChannel.bufferedAmount > 32768) return; N.hostConn.send(d); } }
      else if (N.role === 'host') {
        for (const [id, c] of N.conns) { if (!c.open || (o && o.except === id) || (o && o.to && o.to !== id)) continue; if (o && o.transient && c.dataChannel && c.dataChannel.bufferedAmount > 32768) continue; c.send(d); }
      }
    } catch (e) { /* ignorer */ }
  };
  // vertsbytte: når verten faller fra, overtar første gjest på samme PeerJS-forbindelse, og de andre kobler seg til den
  N.becomeHost = allow => {
    if (!peer || peer.destroyed) return false;
    try { N.hostConn && N.hostConn.close(); } catch (e) { /* ok */ }
    N.hostConn = null; N.role = 'host'; N.allow = new Set(allow || []); N.locked = true; N.conns.clear();
    const token = epoch; peer.on('connection', c => acceptConn(token, c)); return true;
  };
  N.rehome = (id, name, tries = 4) => new Promise(res => {
    const token = epoch; let done = false;
    const attempt = n => {
      if (token !== epoch || !peer) return res(false);
      let c; try { c = peer.connect(id, { reliable: true }); } catch (e) { return res(false); }
      let tm = null;
      const fail = () => {
        if (done) return; clearTimeout(tm); try { c.close(); } catch (e) { /* ok */ }
        if (n + 1 < tries) setTimeout(() => attempt(n + 1), 1100); else { done = true; N.rehoming = null; res(false); }
      };
      N.rehoming = fail; tm = setTimeout(fail, 4500);
      c.on('open', () => { try { c.send({ k: 'hello', v: NET_VERSION, name: cleanName(name) }); } catch (e) { fail(); } });
      c.on('data', d => {
        if (token !== epoch || !d || typeof d !== 'object') return;
        if (!done) { if (d.k === 'deny') return fail(); done = true; clearTimeout(tm); N.rehoming = null; N.hostConn = c; res(true); }
        if (N.hostConn === c) emit('msg', d, id);
      });
      c.on('close', () => { if (token !== epoch) return; if (!done) fail(); else if (N.hostConn === c) emit('closed'); });
      c.on('error', () => { /* lukkes av close */ });
    };
    attempt(0);
  });
  N.isHost = () => N.role === 'host';
  N.count = () => N.conns.size + 1;
  return N;
}
