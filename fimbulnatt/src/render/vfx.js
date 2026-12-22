// Effekter: myke glødesprites, partikler, sveipehugg, lyn, bølger, snø. Alt tegnes additivt og er billig (ett instansert mesh for sprites).
import * as THREE from 'three';

const TAU = Math.PI * 2;

function canvasTex(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function makeTextures() {
  const glow = canvasTex(128, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,255,255,.75)'); r.addColorStop(0.5, 'rgba(255,255,255,.22)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, s, s);
  });
  const ring = canvasTex(256, (g, s) => {
    const c = s / 2;
    const r = g.createRadialGradient(c, c, c * 0.55, c, c, c);
    r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.55, 'rgba(255,255,255,.10)'); r.addColorStop(0.86, 'rgba(255,255,255,.95)'); r.addColorStop(0.93, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, s, s);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2;
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.beginPath(); g.moveTo(c + Math.cos(a) * c * 0.78, c + Math.sin(a) * c * 0.78); g.lineTo(c + Math.cos(a) * c * 0.9, c + Math.sin(a) * c * 0.9); g.stroke(); }
  });
  const disc = canvasTex(256, (g, s) => {
    const c = s / 2, r = g.createRadialGradient(c, c, 0, c, c, c);
    r.addColorStop(0, 'rgba(255,255,255,.22)'); r.addColorStop(0.7, 'rgba(255,255,255,.4)'); r.addColorStop(0.9, 'rgba(255,255,255,.8)'); r.addColorStop(0.97, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, s, s);
    // faresymbol-hakk langs kanten
    g.fillStyle = 'rgba(0,0,0,.35)';
    for (let i = 0; i < 36; i += 2) { const a = i / 36 * TAU, a2 = (i + 1) / 36 * TAU; g.beginPath(); g.arc(c, c, c * 0.97, a, a2); g.arc(c, c, c * 0.84, a2, a, true); g.fill(); }
  });
  return { glow, ring, disc };
}

// halvmåne-geometri i xz-planet, sentrert om +x. aT = langs buen (0..1), aR = indre (0) til ytre (1) kant
export function crescentGeo(arc, thick = 0.5, N = 32, M = 5) {
  const pos = [], aT = [], aR = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = -arc / 2 + arc * t, th = 0.1 + thick * Math.pow(Math.sin(Math.PI * t), 0.85);
    for (let j = 0; j <= M; j++) {
      const f = j / M, r = (1 - th) + th * f;
      pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); aT.push(t); aR.push(f);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1)); g.setAttribute('aR', new THREE.Float32BufferAttribute(aR, 1)); g.setIndex(idx);
  return g;
}

const SLASH_VS = 'attribute float aT; attribute float aR; varying float vT; varying float vR; void main(){ vT=aT; vR=aR; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
const SLASH_FS = `precision mediump float; varying float vT; varying float vR; uniform vec3 uCol; uniform float uHead; uniform float uDir; uniform float uFade;
void main(){ float d = uDir>0. ? vT : 1.-vT; float vis = step(d, uHead); float trail = clamp((uHead-d)*2.4, 0., 1.);
  float inten = vis*(1.-trail*0.92)*pow(vR,1.4);
  vec3 c = mix(uCol, vec3(1.), pow(vR,3.)*0.85);
  gl_FragColor = vec4(c*1.5, inten*uFade); }`;

export function createVfx(scene, camera, H) {
  const tex = makeTextures();
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  // ---------- sprite-pool (additiv) ----------
  const MAXS = 2600;
  const sMat = new THREE.MeshBasicMaterial({ map: tex.glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
  const sMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), sMat, MAXS);
  sMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXS * 3), 3); sMesh.frustumCulled = false; sMesh.renderOrder = 20; sMesh.count = 0; scene.add(sMesh);
  let sn = 0;
  function sprite(x, y, z, size, r, g, b) {
    if (sn >= MAXS) return;
    // vern mot NaN/Inf/negative verdier: én slik sprite gir en svart, skjermvendt firkant (NaN i additiv blanding)
    if (!(size > 0) || size > 80 || !Number.isFinite(x + y + z + r + g + b)) return;
    r = Math.min(Math.max(r, 0), 6); g = Math.min(Math.max(g, 0), 6); b = Math.min(Math.max(b, 0), 6);
    dummy.position.set(x, y, z); dummy.quaternion.copy(camera.quaternion); dummy.scale.set(size, size, 1); dummy.updateMatrix();
    sMesh.setMatrixAt(sn, dummy.matrix); sMesh.instanceColor.setXYZ(sn, r, g, b); sn++;
  }
  const spriteC = (x, y, z, size, c, k = 1) => sprite(x, y, z, size, c.r * k, c.g * k, c.b * k);

  // ---------- partikler ----------
  // Aktivt prefiks. Ved utløp bytter vi med siste aktive plass, uten å miste objektet.
  const parts = Array.from({length: 1100}, () => ({
    x:0, y:0, z:0, vx:0, vy:0, vz:0, t:0, life:0, size:0, c:new THREE.Color(), g:0, drag:0
  }));
  let active = 0;
  const burstColor = new THREE.Color();
  function particle(x,y,z,vx,vy,vz,hex,size,life,g,drag) {
    const q = parts[active++];
    q.x=x; q.y=y; q.z=z; q.vx=vx; q.vy=vy; q.vz=vz;
    q.t=0; q.life=life; q.size=size; q.g=g; q.drag=drag;
    q.c.set(0xffffff).set(hex);
  }
  function burst(x, y, z, n, hex, spd = 4, size = 0.12, life = 0.5, up = 3) {
    const c = burstColor.set(0xffffff).set(hex);
    for (let i = 0; i < n && active < parts.length; i++) {
      const a = Math.random() * TAU, s = spd * (0.35 + Math.random());
      particle(x,y,z,Math.cos(a)*s,up*(0.3+Math.random()),Math.sin(a)*s,c,size*3.2,life*(0.6+Math.random()*0.8),12,1.2);
    }
  }
  function emit(x, y, z, vx, vy, vz, hex, size, life, g = 0, drag = 0.5) {
    if (active >= parts.length || !Number.isFinite(x+y+z+vx+vy+vz+size+life)) return;
    particle(x,y,z,vx,vy,vz,hex,size,life,g,drag);
  }

  // ---------- bakkeringer ----------
  const ringGeo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const fx = [];
  function newRing() {
    const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ map: tex.ring, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, fog: false }));
    m.renderOrder = 8;
    return {kind:'ring', m, x:0, z:0, r:0, t:0, life:0, y:undefined, grow:1};
  }
  const freeRings = Array.from({length:32}, newRing);
  function ring(x, z, r, hex, life = 0.4, o) {
    const f = freeRings.pop() || newRing(), m = f.m;
    f.x=x; f.z=z; f.r=r; f.t=0; f.life=life; f.y=o?.y; f.grow=o?.grow ?? 1;
    m.material.map = o?.disc ? tex.disc : tex.ring;
    m.material.color.set(0xffffff).set(hex); m.material.opacity=0.9;
    m.position.set(0,0,0); m.scale.setScalar(1);
    scene.add(m); fx.push(f);
  }
  function release(f) {
    scene.remove(f.m);
    // Bare ledige ringer har tak. Behold alle aktive faresignaler.
    if (f.kind === 'ring' && freeRings.length < 128) freeRings.push(f);
    else f.m.traverse(o => { o.material?.dispose(); if (f.kind === 'bolt') o.geometry?.dispose(); });
  }
  function reset() {
    while (fx.length) release(fx.pop());
    active = sn = sMesh.count = flashT = flashI = flash.intensity = 0;
    swingDir = 1;
  }

  // ---------- sveipehugg ----------
  const arcCache = new Map(); const arcOf = arc => { const k = Math.round(arc * 20); if (!arcCache.has(k)) arcCache.set(k, crescentGeo(k / 20, 0.52)); return arcCache.get(k); };
  let swingDir = 1;
  function slash(x, z, a, range, arc, hex, life = 0.24, yy) {
    const y0 = yy != null ? yy : H(x, z);
    const mat = new THREE.ShaderMaterial({ vertexShader: SLASH_VS, fragmentShader: SLASH_FS, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uCol: { value: new THREE.Color(hex) }, uHead: { value: 0 }, uDir: { value: swingDir }, uFade: { value: 1 } } });
    const m = new THREE.Mesh(arcOf(arc), mat); m.renderOrder = 9; m.position.set(x, y0 + 0.95, z); m.rotation.y = -a; m.scale.set(range, 1, range); scene.add(m);
    fx.push({ kind: 'slash', m, x, z, y: y0, a, range, arc, t: 0, life, dir: swingDir, c: new THREE.Color(hex) }); swingDir = -swingDir;
    // gnister langs eggen
    for (let i = 0; i < 6; i++) { const aa = a + (Math.random() - 0.5) * arc, rr = range * (0.7 + Math.random() * 0.3); emit(x + Math.cos(aa) * rr, y0 + 0.95, z + Math.sin(aa) * rr, Math.cos(aa) * 2.2, 0.8 + Math.random() * 1.2, Math.sin(aa) * 2.2, hex, 0.3, 0.3 + Math.random() * 0.2, 4, 2); }
  }

  // ---------- lyn ----------
  const flash = new THREE.PointLight(0xffffff, 0, 28, 1.6); scene.add(flash); let flashT = 0, flashI = 0;
  function ribbon(pts, w) {
    const pos = [], idx = []; let v = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      for (const [dx, dz] of [[w, 0], [0, w]]) {
        pos.push(a.x - dx, a.y, a.z - dz, a.x + dx, a.y, a.z + dz, b.x - dx, b.y, b.z - dz, b.x + dx, b.y, b.z + dz);
        idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); v += 4;
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
  }
  function jag(x0, y0, z0, x1, y1, z1, segs, amp) {
    const pts = [];
    for (let i = 0; i <= segs; i++) { const t = i / segs, k = i === 0 || i === segs ? 0 : 1; pts.push({ x: x0 + (x1 - x0) * t + (Math.random() - 0.5) * amp * k, y: y0 + (y1 - y0) * t, z: z0 + (z1 - z0) * t + (Math.random() - 0.5) * amp * k }); }
    return pts;
  }
  function bolt(x, z, r, hex, yy) {
    const gy = yy != null ? yy : H(x, z), top = gy + 17; const main = jag(x + (Math.random() - 0.5) * 3, top, z + (Math.random() - 0.5) * 3, x, gy + 0.05, z, 11, 2.2);
    const group = new THREE.Group(); const c = new THREE.Color(hex);
    const mk = (pts, w, color, op) => { const m = new THREE.Mesh(ribbon(pts, w), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.renderOrder = 11; group.add(m); return m; };
    const halo = mk(main, 0.3, c, 0.4), core = mk(main, 0.08, 0xffffff, 1);
    for (let b = 0; b < 2; b++) { const k = 3 + ((Math.random() * 5) | 0), p0 = main[k], br = jag(p0.x, p0.y, p0.z, p0.x + (Math.random() - 0.5) * 6, p0.y - 4 - Math.random() * 4, p0.z + (Math.random() - 0.5) * 6, 4, 1.2); mk(br, 0.07, 0xffffff, 0.9); mk(br, 0.25, c, 0.35); }
    scene.add(group); fx.push({ kind: 'bolt', m: group, halo, core, t: 0, life: 0.3 });
    ring(x, z, Math.max(1.4, r), hex, 0.35, { disc: true, y: gy });
    sprite(x, gy + 0.5, z, r * 2.6, c.r * 1.2, c.g * 1.2, c.b * 1.2);
    flash.color.set(hex); flash.position.set(x, gy + 3, z); flashI = 0; flashT = 0;
    for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, s = 3 + Math.random() * 5; emit(x, gy + 0.3, z, Math.cos(a) * s, 2 + Math.random() * 4, Math.sin(a) * s, i % 3 ? 0xfff6c8 : hex, 0.35, 0.35 + Math.random() * 0.3, 14, 1); }
  }

  // ---------- boom og andre kraftige effekter ----------
  function boom(x, z, r, hex = '#ff7a3c', yy) {
    const gy = yy != null ? yy : H(x, z);
    ring(x, z, r, hex, 0.45, { disc: true, y: gy }); ring(x, z, r * 0.7, '#ffe6a8', 0.3, { y: gy });
    const c = new THREE.Color(hex);
    sprite(x, gy + 0.6, z, r * 2.2, c.r, c.g * 0.8, c.b * 0.6);
    for (let i = 0; i < 18; i++) { const a = Math.random() * TAU, s = 2 + Math.random() * r * 1.6; emit(x, gy + 0.4, z, Math.cos(a) * s, 2 + Math.random() * 5, Math.sin(a) * s, i % 2 ? '#ffd27a' : hex, 0.5, 0.5 + Math.random() * 0.4, 12, 1.2); }
    flash.color.set(hex); flash.position.set(x, gy + 2, z); flashI = 0; flashT = 0;
  }

  // ---------- vær og partikler i lufta (per bane) ----------
  const WEATHER = {
    none: { n: 0 }, pollen: { n: 260, c: 0xfff2b0, size: 0.16, op: 0.7, vy: 0.15, wind: 0.5 }, mist: { n: 120, c: 0xe6f0f6, size: 2.6, op: 0.10, vy: 0.05, wind: 0.8 },
    snow: { n: 520, c: 0xeaf2ff, size: 0.2, op: 0.8, vy: -1.4, wind: 0.9 }, spores: { n: 300, c: 0xb6ff9a, size: 0.2, op: 0.8, vy: 0.5, wind: 0.25 },
    ash: { n: 360, c: 0xcfc6bc, size: 0.14, op: 0.6, vy: -0.7, wind: 1.1 }, dust: { n: 340, c: 0xe8c890, size: 0.17, op: 0.5, vy: -0.05, wind: 3.2 },
    embers: { n: 340, c: 0xff8a3c, size: 0.17, op: 0.9, vy: 1.6, wind: 0.5 }, sulfur: { n: 300, c: 0xe4e070, size: 0.2, op: 0.7, vy: 0.7, wind: 0.4 },
    void: { n: 300, c: 0xc89cff, size: 0.2, op: 0.85, vy: 0.3, wind: 0.2 },
  };
  const NS = 560, snowPos = new Float32Array(NS * 3), snowVel = new Float32Array(NS * 3);
  for (let i = 0; i < NS; i++) { snowPos[i * 3] = (Math.random() - 0.5) * 70; snowPos[i * 3 + 1] = Math.random() * 20; snowPos[i * 3 + 2] = (Math.random() - 0.5) * 70; snowVel[i * 3] = (Math.random() - 0.5) * 0.8; snowVel[i * 3 + 1] = 0.5 + Math.random(); snowVel[i * 3 + 2] = (Math.random() - 0.5) * 0.8; }
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * 3), 3));
  const snowMat = new THREE.PointsMaterial({ map: tex.glow, color: 0xdfe9ff, size: 0.2, transparent: true, opacity: 0.75, depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending, fog: true });
  const snow = new THREE.Points(snowGeo, snowMat); snow.frustumCulled = false; snow.renderOrder = 6; scene.add(snow);
  let wind = 0.4, wcfg = WEATHER.none;
  function setWeather(kind) { wcfg = WEATHER[kind] || WEATHER.none; snowMat.color.set(wcfg.c || 0xffffff); snowMat.size = wcfg.size || 0.2; snowMat.opacity = wcfg.op || 0.7; snow.visible = wcfg.n > 0; snowGeo.setDrawRange(0, wcfg.n || 0); }

  function update(dt, G, time) {
    // fx
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.t += dt; const k = f.t / f.life;
      if (k >= 1) { release(f); fx.splice(i, 1); continue; }
      if (f.kind === 'ring') {
        const y = (f.y == null ? H(f.x, f.z) : f.y) + 0.18, e = 1 - Math.pow(1 - k, 2.4), s = f.r * (f.grow ? 0.25 + 0.75 * e : 1);
        f.m.position.set(f.x, y, f.z); f.m.scale.set(s, 1, s); f.m.material.opacity = 0.95 * (1 - k) * (1 - k * 0.3);
      } else if (f.kind === 'slash') {
        const u = f.m.material.uniforms; u.uHead.value = Math.min(1.05, k / 0.55); u.uFade.value = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
        f.m.position.y = f.y + 0.95;
      } else if (f.kind === 'bolt') {
        const fl = (Math.floor(f.t * 60) % 2) ? 1 : 0.55; f.halo.material.opacity = 0.4 * (1 - k) * fl; f.core.material.opacity = (1 - k * k) * fl;
      }
    }
    if (flashT > 0) { flashT -= dt; flash.intensity = flashI * Math.max(0, flashT / 0.25); } else flash.intensity = 0;
    // partikler
    for (let i = active - 1; i >= 0; i--) {
      const q = parts[i]; q.t += dt; if (q.t >= q.life) { parts[i] = parts[--active]; parts[active] = q; continue; }
      q.vy -= q.g * dt; const dr = Math.max(0, 1 - q.drag * dt); q.vx *= dr; q.vz *= dr; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      const gy = H(q.x, q.z) + 0.05; if (q.y < gy) { q.y = gy; q.vy *= -0.25; q.vx *= 0.6; q.vz *= 0.6; }
      const k = q.t / q.life, a = Math.pow(1 - k, 0.8); spriteC(q.x, q.y, q.z, q.size * (0.35 + 0.65 * (1 - k)), q.c, a);
    }
    // vær
    const p = G.p; wind += (Math.random() - 0.5) * dt; wind = Math.max(-0.2, Math.min(1.2, wind));
    if (wcfg.n) {
      const sp = snowGeo.attributes.position.array, wf = wcfg.wind;
      for (let i = 0; i < wcfg.n; i++) {
        const o = i * 3;
        snowPos[o] += (snowVel[o] + wind * wf) * dt; snowPos[o + 1] += wcfg.vy * snowVel[o + 1] * dt; snowPos[o + 2] += snowVel[o + 2] * dt * (0.5 + wf * 0.5);
        if (snowPos[o + 1] < 0) snowPos[o + 1] += 20; else if (snowPos[o + 1] > 20) snowPos[o + 1] -= 20;
        if (snowPos[o] > 35) snowPos[o] -= 70; else if (snowPos[o] < -35) snowPos[o] += 70; if (snowPos[o + 2] > 35) snowPos[o + 2] -= 70; else if (snowPos[o + 2] < -35) snowPos[o + 2] += 70;
        sp[o] = p.x + snowPos[o]; sp[o + 1] = p.y - 3 + snowPos[o + 1]; sp[o + 2] = p.z + snowPos[o + 2];
      }
      snowGeo.attributes.position.needsUpdate = true;
    }
  }
  function begin() { sn = 0; }
  function end() { sMesh.count = sn; sMesh.instanceMatrix.needsUpdate = true; sMesh.instanceColor.needsUpdate = true; }

  return { reset, setWeather, tex, sprite, spriteC, burst, emit, ring, slash, bolt, boom, update, begin, end, crescentGeo, arcOf };
}
