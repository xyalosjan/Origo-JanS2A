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
    dummy.position.set(x, y, z); dummy.quaternion.copy(camera.quaternion); dummy.scale.set(size, size, 1); dummy.updateMatrix();
    sMesh.setMatrixAt(sn, dummy.matrix); sMesh.instanceColor.setXYZ(sn, r, g, b); sn++;
  }
  const spriteC = (x, y, z, size, c, k = 1) => sprite(x, y, z, size, c.r * k, c.g * k, c.b * k);

  // ---------- partikler ----------
  const parts = [];
  function burst(x, y, z, n, hex, spd = 4, size = 0.12, life = 0.5, up = 3) {
    const c = new THREE.Color(hex);
    for (let i = 0; i < n && parts.length < 1100; i++) {
      const a = Math.random() * TAU, s = spd * (0.35 + Math.random());
      parts.push({ x, y, z, vx: Math.cos(a) * s, vy: up * (0.3 + Math.random()), vz: Math.sin(a) * s, t: 0, life: life * (0.6 + Math.random() * 0.8), size: size * 3.2, c, g: 12, drag: 1.2 });
    }
  }
  function emit(x, y, z, vx, vy, vz, hex, size, life, g = 0, drag = 0.5) {
    if (parts.length >= 1100) return; parts.push({ x, y, z, vx, vy, vz, t: 0, life, size, c: new THREE.Color(hex), g, drag });
  }

  // ---------- bakkeringer ----------
  const ringGeo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const fx = [];
  function ring(x, z, r, hex, life = 0.4, o = {}) {
    const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ map: o.disc ? tex.disc : tex.ring, color: new THREE.Color(hex), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, fog: false, opacity: 0.9 }));
    m.renderOrder = 8; scene.add(m); fx.push({ kind: 'ring', m, x, z, r, t: 0, life, y: o.y, grow: o.grow == null ? 1 : o.grow });
  }

  // ---------- sveipehugg ----------
  const arcCache = new Map(); const arcOf = arc => { const k = Math.round(arc * 20); if (!arcCache.has(k)) arcCache.set(k, crescentGeo(k / 20, 0.52)); return arcCache.get(k); };
  let swingDir = 1;
  function slash(x, z, a, range, arc, hex, life = 0.24) {
    const mat = new THREE.ShaderMaterial({ vertexShader: SLASH_VS, fragmentShader: SLASH_FS, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uCol: { value: new THREE.Color(hex) }, uHead: { value: 0 }, uDir: { value: swingDir }, uFade: { value: 1 } } });
    const m = new THREE.Mesh(arcOf(arc), mat); m.renderOrder = 9; m.position.set(x, H(x, z) + 0.95, z); m.rotation.y = -a; m.scale.set(range, 1, range); scene.add(m);
    fx.push({ kind: 'slash', m, x, z, a, range, arc, t: 0, life, dir: swingDir, c: new THREE.Color(hex) }); swingDir = -swingDir;
    // gnister langs eggen
    for (let i = 0; i < 6; i++) { const aa = a + (Math.random() - 0.5) * arc, rr = range * (0.7 + Math.random() * 0.3); emit(x + Math.cos(aa) * rr, H(x, z) + 0.95, z + Math.sin(aa) * rr, Math.cos(aa) * 2.2, 0.8 + Math.random() * 1.2, Math.sin(aa) * 2.2, hex, 0.3, 0.3 + Math.random() * 0.2, 4, 2); }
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
  function bolt(x, z, r, hex) {
    const gy = H(x, z), top = gy + 17; const main = jag(x + (Math.random() - 0.5) * 3, top, z + (Math.random() - 0.5) * 3, x, gy + 0.05, z, 11, 2.2);
    const group = new THREE.Group(); const c = new THREE.Color(hex);
    const mk = (pts, w, color, op) => { const m = new THREE.Mesh(ribbon(pts, w), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })); m.renderOrder = 11; group.add(m); return m; };
    const halo = mk(main, 0.3, c, 0.4), core = mk(main, 0.08, 0xffffff, 1);
    for (let b = 0; b < 2; b++) { const k = 3 + ((Math.random() * 5) | 0), p0 = main[k], br = jag(p0.x, p0.y, p0.z, p0.x + (Math.random() - 0.5) * 6, p0.y - 4 - Math.random() * 4, p0.z + (Math.random() - 0.5) * 6, 4, 1.2); mk(br, 0.07, 0xffffff, 0.9); mk(br, 0.25, c, 0.35); }
    scene.add(group); fx.push({ kind: 'bolt', m: group, halo, core, t: 0, life: 0.3 });
    ring(x, z, Math.max(1.4, r), hex, 0.35, { disc: true });
    sprite(x, gy + 0.5, z, r * 2.6, c.r * 1.2, c.g * 1.2, c.b * 1.2);
    flash.color.set(hex); flash.position.set(x, gy + 3, z); flashI = 90; flashT = 0.22;
    for (let i = 0; i < 12; i++) { const a = Math.random() * TAU, s = 3 + Math.random() * 5; emit(x, gy + 0.3, z, Math.cos(a) * s, 2 + Math.random() * 4, Math.sin(a) * s, i % 3 ? 0xfff6c8 : hex, 0.35, 0.35 + Math.random() * 0.3, 14, 1); }
  }

  // ---------- boom og andre kraftige effekter ----------
  function boom(x, z, r, hex = '#ff7a3c') {
    ring(x, z, r, hex, 0.45, { disc: true }); ring(x, z, r * 0.7, '#ffe6a8', 0.3);
    const gy = H(x, z), c = new THREE.Color(hex);
    sprite(x, gy + 0.6, z, r * 2.2, c.r, c.g * 0.8, c.b * 0.6);
    for (let i = 0; i < 18; i++) { const a = Math.random() * TAU, s = 2 + Math.random() * r * 1.6; emit(x, gy + 0.4, z, Math.cos(a) * s, 2 + Math.random() * 5, Math.sin(a) * s, i % 2 ? '#ffd27a' : hex, 0.5, 0.5 + Math.random() * 0.4, 12, 1.2); }
    flash.color.set(hex); flash.position.set(x, gy + 2, z); flashI = Math.max(flashI, 40); flashT = 0.25;
  }

  // ---------- snø og aske i lufta ----------
  const NS = 520, snowPos = new Float32Array(NS * 3), snowVel = new Float32Array(NS * 3);
  for (let i = 0; i < NS; i++) { snowPos[i * 3] = (Math.random() - 0.5) * 60; snowPos[i * 3 + 1] = Math.random() * 18; snowPos[i * 3 + 2] = (Math.random() - 0.5) * 60; snowVel[i * 3] = (Math.random() - 0.5) * 0.8; snowVel[i * 3 + 1] = -(0.8 + Math.random() * 1.3); snowVel[i * 3 + 2] = (Math.random() - 0.5) * 0.8; }
  const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NS * 3), 3));
  const snowMat = new THREE.PointsMaterial({ map: tex.glow, color: 0xdfe9ff, size: 0.2, transparent: true, opacity: 0.75, depthWrite: false, sizeAttenuation: true, blending: THREE.AdditiveBlending, fog: true });
  const snow = new THREE.Points(snowGeo, snowMat); snow.frustumCulled = false; snow.renderOrder = 6; scene.add(snow);
  let wind = 0.4;

  function update(dt, G, time) {
    // fx
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.t += dt; const k = f.t / f.life;
      if (k >= 1) { scene.remove(f.m); f.m.traverse(o => { if (o.material) o.material.dispose(); if (o.geometry && (f.kind === 'bolt')) o.geometry.dispose(); }); fx.splice(i, 1); continue; }
      if (f.kind === 'ring') {
        const y = (f.y == null ? H(f.x, f.z) : f.y) + 0.18, e = 1 - Math.pow(1 - k, 2.4), s = f.r * (f.grow ? 0.25 + 0.75 * e : 1);
        f.m.position.set(f.x, y, f.z); f.m.scale.set(s, 1, s); f.m.material.opacity = 0.95 * (1 - k) * (1 - k * 0.3);
      } else if (f.kind === 'slash') {
        const u = f.m.material.uniforms; u.uHead.value = Math.min(1.05, k / 0.55); u.uFade.value = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
        f.m.position.y = H(f.x, f.z) + 0.95;
      } else if (f.kind === 'bolt') {
        const fl = (Math.floor(f.t * 60) % 2) ? 1 : 0.55; f.halo.material.opacity = 0.4 * (1 - k) * fl; f.core.material.opacity = (1 - k * k) * fl;
      }
    }
    if (flashT > 0) { flashT -= dt; flash.intensity = flashI * Math.max(0, flashT / 0.25); } else flash.intensity = 0;
    // partikler
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i]; q.t += dt; if (q.t >= q.life) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
      q.vy -= q.g * dt; const dr = Math.max(0, 1 - q.drag * dt); q.vx *= dr; q.vz *= dr; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      const gy = H(q.x, q.z) + 0.05; if (q.y < gy) { q.y = gy; q.vy *= -0.25; q.vx *= 0.6; q.vz *= 0.6; }
      const k = q.t / q.life, a = Math.pow(1 - k, 0.8); spriteC(q.x, q.y, q.z, q.size * (0.35 + 0.65 * (1 - k)), q.c, a);
    }
    // snø
    const p = G.p, st = G.stormOn ? 2.6 : 1; wind += (Math.random() - 0.5) * dt; wind = Math.max(-0.2, Math.min(1.2, wind));
    const sp = snowGeo.attributes.position.array;
    for (let i = 0; i < NS; i++) {
      const o = i * 3;
      snowPos[o] += (snowVel[o] + wind * st * 1.6) * dt * st; snowPos[o + 1] += snowVel[o + 1] * dt * (0.8 + st * 0.3); snowPos[o + 2] += snowVel[o + 2] * dt * st;
      if (snowPos[o + 1] < 0) snowPos[o + 1] = 18; if (snowPos[o] > 30) snowPos[o] -= 60; else if (snowPos[o] < -30) snowPos[o] += 60; if (snowPos[o + 2] > 30) snowPos[o + 2] -= 60; else if (snowPos[o + 2] < -30) snowPos[o + 2] += 60;
      sp[o] = p.x + snowPos[o]; sp[o + 1] = H(p.x, p.z) + snowPos[o + 1]; sp[o + 2] = p.z + snowPos[o + 2];
    }
    snowGeo.attributes.position.needsUpdate = true; snowMat.opacity = G.stormOn ? 0.95 : 0.7; snowMat.size = G.stormOn ? 0.28 : 0.2;
  }
  function begin() { sn = 0; }
  function end() { sMesh.count = sn; sMesh.instanceMatrix.needsUpdate = true; sMesh.instanceColor.needsUpdate = true; }

  return { tex, sprite, spriteC, burst, emit, ring, slash, bolt, boom, update, begin, end, crescentGeo, arcOf };
}
