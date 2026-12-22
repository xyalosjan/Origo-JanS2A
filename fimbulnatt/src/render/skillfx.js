// Ferdighetseffekter: egne 3D-modeller og effekter for soner, miner, kupler, tårn, forsyningsdrop, flammer og røyk.
// Alt er prosedyrebasert (ingen eksterne filer), instansert der det er mange, og bruker de samme sprite- og partikkelsystemene som resten av spillet.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
const UP = new THREE.Vector3(0, 1, 0);
const rnd = Math.random;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ease = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
export const DROP_T = 2.2;
export const dropOff = c => (c.drop > 0 ? 38 * Math.pow(c.drop / DROP_T, 1.7) : 0);

// ---------- geometri-hjelpere ----------
function paint(geo, hex) {
  const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo;
}
function part(geo, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  if (rx) geo.rotateX(rx); if (rz) geo.rotateZ(rz); if (ry) geo.rotateY(ry); geo.translate(x, y, z); return paint(geo, hex);
}
const _q = new THREE.Quaternion(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3();
function rod(ax, ay, az, bx, by, bz, r, hex, seg = 5) {
  _a.set(ax, ay, az); _b.set(bx, by, bz); _d.subVectors(_b, _a); const L = _d.length(); _d.normalize();
  const g = new THREE.CylinderGeometry(r, r, L, seg); g.applyQuaternion(_q.setFromUnitVectors(UP, _d)); g.translate((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); return paint(g, hex);
}
const merge = parts => mergeGeometries(parts.map(g => (g.index ? g : g.toNonIndexed())), false);

// ---------- teksturer for symboler på bakken ----------
function canvasTex(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function sigilTex(kind) {
  return canvasTex(256, (g, s) => {
    const c = s / 2; g.translate(c, c); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineCap = 'round'; g.lineJoin = 'round';
    const circle = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
    const line = (a, r0, r1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); };
    if (kind === 'reticle') {
      circle(120, 6); circle(100, 2);
      for (let i = 0; i < 36; i++) line(i / 36 * TAU, 104, i % 3 ? 112 : 118, 2);
      for (let i = 0; i < 4; i++) line(i * TAU / 4, 52, 96, 6);
      for (let i = 0; i < 4; i++) line(i * TAU / 4 + TAU / 8, 30, 46, 3);
      g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill();
    } else if (kind === 'holy') {
      circle(122, 5); circle(106, 2); circle(44, 3);
      g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU - Math.PI / 2, r = i % 2 ? 46 : 104; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.stroke();
      for (let i = 0; i < 48; i++) line(i / 48 * TAU, 110, i % 2 ? 116 : 120, 2);
      line(0, -30, 30, 4); g.beginPath(); g.moveTo(0, -34); g.lineTo(0, 34); g.stroke();
    } else if (kind === 'frost') {
      circle(120, 4); circle(112, 1.5);
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU; line(a, 0, 104, 5);
        for (const r of [46, 74]) for (const sgn of [-1, 1]) { const b = a + sgn * 0.9, x = Math.cos(a) * r, y = Math.sin(a) * r; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * 24, y + Math.sin(b) * 24); g.stroke(); }
        g.beginPath(); g.arc(Math.cos(a) * 108, Math.sin(a) * 108, 5, 0, TAU); g.fill();
      }
    } else { // rune
      circle(120, 5); circle(64, 2);
      for (let k = 0; k < 2; k++) { g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + k * Math.PI / 3 - Math.PI / 2; g.lineTo(Math.cos(a) * 104, Math.sin(a) * 104); } g.closePath(); g.stroke(); }
      for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(Math.cos(i / 12 * TAU) * 112, Math.sin(i / 12 * TAU) * 112, 3, 0, TAU); g.fill(); }
    }
  });
}

export function createSkillFx({ scene, camera, vfx, H }) {
  const dummy = new THREE.Object3D(); dummy.rotation.order = 'YXZ';
  const col = new THREE.Color();
  const sigils = {}; const sigil = k => sigils[k] || (sigils[k] = sigilTex(k));

  // ---------- instansierte pooler ----------
  function pool(geo, mat, max, colored = true) {
    const m = new THREE.InstancedMesh(geo, mat, max); m.frustumCulled = false; m.count = 0; m.castShadow = false; m.receiveShadow = false;
    if (colored) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
    scene.add(m); let n = 0;
    return {
      m, get n() { return n; }, begin() { n = 0; },
      put(r, g, b) { if (n >= max) return false; dummy.updateMatrix(); m.setMatrixAt(n, dummy.matrix); if (r != null && m.instanceColor) m.instanceColor.setXYZ(n, r, g, b); n++; return true; },
      end() { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; },
    };
  }
  const std = (o = {}) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.6, metalness: 0.4 }, o));
  const dir = (x, y, z) => { _d.set(x, y, z).normalize(); return dummy.quaternion.setFromUnitVectors(UP, _d); };

  // ---------- røyk (vanlig blanding, myke bakgrunnspuff) ----------
  const SMAX = 1500;
  const smokeMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: { map: { value: vfx.tex.glow } },
    vertexShader: 'attribute vec4 aCol; varying vec4 vC; varying vec2 vU; void main(){ vC = aCol; vU = uv; gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D map; varying vec4 vC; varying vec2 vU; void main(){ float a = texture2D(map, vU).a * vC.a; if (a < 0.004) discard; gl_FragColor = vec4(vC.rgb, a); }',
  });
  const smokeGeo = new THREE.PlaneGeometry(1, 1); const smokeAttr = new THREE.InstancedBufferAttribute(new Float32Array(SMAX * 4), 4); smokeGeo.setAttribute('aCol', smokeAttr);
  const smokeMesh = new THREE.InstancedMesh(smokeGeo, smokeMat, SMAX); smokeMesh.frustumCulled = false; smokeMesh.renderOrder = 10; smokeMesh.count = 0; scene.add(smokeMesh);
  let sn = 0; const puffs = [];
  function drawPuff(x, y, z, size, r, g, b, a) {
    if (sn >= SMAX || !(size > 0) || !(a > 0.004) || !Number.isFinite(x + y + z + size)) return;
    dummy.position.set(x, y, z); dummy.quaternion.copy(camera.quaternion); dummy.scale.set(size, size, 1); dummy.updateMatrix();
    smokeMesh.setMatrixAt(sn, dummy.matrix); smokeAttr.setXYZW(sn, r, g, b, a); sn++;
  }
  function puff(x, y, z, s0, s1, life, r, g, b, a, vx = 0, vy = 0, vz = 0, drag = 0.8) {
    if (puffs.length > 900) return; puffs.push({ x, y, z, s0, s1, life, t: 0, r, g, b, a, vx, vy, vz, drag });
  }
  const flashes = [];
  const flash = (x, y, z, size, life, r, g, b) => flashes.push({ x, y, z, size, life, t: 0, r, g, b });

  // ---------- kolonner (lyssøyler / stråler) ----------
  const colGeo = new THREE.CylinderGeometry(1, 1, 1, 18, 1, true).translate(0, 0.5, 0);
  const colMats = []; let cn = 0; const colMeshes = [];
  function mkColMesh() {
    const m = new THREE.Mesh(colGeo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, uniforms: { uCol: { value: new THREE.Color() }, uA: { value: 1 }, uG: { value: 1 } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = position.y; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uCol; uniform float uA; uniform float uG; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 0.7); float g = mix(1.0, pow(1.0 - vY, 0.55), uG); gl_FragColor = vec4(uCol * (0.6 + e), uA * e * (0.15 + 0.85 * g)); }',
    }));
    m.renderOrder = 12; m.visible = false; m.frustumCulled = false; scene.add(m); colMeshes.push(m); return m;
  }
  function column(x, y, z, rad, h, hex, a) {
    if (cn >= 64 || a <= 0.003) return; const m = colMeshes[cn] || mkColMesh(); cn++;
    m.visible = true; m.quaternion.identity(); m.position.set(x, y, z); m.scale.set(rad, h, rad); m.material.uniforms.uCol.value.set(hex); m.material.uniforms.uA.value = a; m.material.uniforms.uG.value = 1;
  }
  function seg(x1, y1, z1, x2, y2, z2, rad, hex, a) {
    if (cn >= 64 || a <= 0.003) return; _d.set(x2 - x1, y2 - y1, z2 - z1); const L = _d.length(); if (L < 0.01) return; _d.divideScalar(L);
    const m = colMeshes[cn] || mkColMesh(); cn++; m.visible = true; m.position.set(x1, y1, z1); m.quaternion.setFromUnitVectors(UP, _d); m.scale.set(rad, L, rad);
    m.material.uniforms.uCol.value.set(hex); m.material.uniforms.uA.value = a; m.material.uniforms.uG.value = 0;
  }
  const beams = [];
  function addBeam(x1, y1, z1, x2, y2, z2, rad, hex, life, zig) {
    const b = { pts: [], rad, hex, life, t: 0 };
    if (zig) { const n = 6; for (let i = 0; i <= n; i++) { const f = i / n, j = i === 0 || i === n ? 0 : zig; b.pts.push([x1 + (x2 - x1) * f + (rnd() - 0.5) * j, y1 + (y2 - y1) * f + (rnd() - 0.5) * j, z1 + (z2 - z1) * f + (rnd() - 0.5) * j]); } }
    else b.pts.push([x1, y1, z1], [x2, y2, z2]);
    beams.push(b);
  }
  const colFx = []; let seq = 0, lastBlink = null, lastG = null;

  // ---------- modeller ----------
  const G_ARROW = merge([
    part(new THREE.CylinderGeometry(0.02, 0.02, 1.3, 5), 0x9a6a38, 0, 0.65, 0),
    part(new THREE.ConeGeometry(0.07, 0.26, 5), 0xdfe6ee, 0, 1.43, 0),
    ...[0, 1, 2].map(i => part(new THREE.BoxGeometry(0.11, 0.26, 0.006), 0xd23c3c, 0, 0.2, 0, 0, i * Math.PI / 3)),
  ]);
  const G_ROCKET = merge([
    part(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 8), 0x6f7d4c, 0, 0.45, 0),
    part(new THREE.ConeGeometry(0.11, 0.34, 8), 0xd0402c, 0, 1.07, 0),
    part(new THREE.CylinderGeometry(0.116, 0.116, 0.08, 8), 0xe8c030, 0, 0.62, 0),
    part(new THREE.CylinderGeometry(0.075, 0.095, 0.1, 8), 0x2a2c30, 0, -0.03, 0),
    ...[0, 1, 2, 3].map(i => part(new THREE.BoxGeometry(0.34, 0.3, 0.02), 0x3a3f48, 0, 0.12, 0, 0, i * Math.PI / 2 + Math.PI / 4)),
  ]);
  const G_BALL = merge([part(new THREE.SphereGeometry(0.3, 12, 9), 0x2a2d33), part(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 5), 0x7a5a30, 0, 0.32, 0)]);
  const G_VINE = (() => { const g = new THREE.ConeGeometry(0.14, 1, 6, 1).translate(0, 0.5, 0); const p = g.attributes.position, n = p.count, a = new Float32Array(n * 3), c0 = new THREE.Color(0x22461a), c1 = new THREE.Color(0x5a9a30); for (let i = 0; i < n; i++) { const k = p.getY(i); col.copy(c0).lerp(c1, k); a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; })();
  const G_THORN = merge([part(new THREE.ConeGeometry(0.045, 0.24, 4), 0x9aa84a, 0, 0.11, 0, 0, 0, -Math.PI / 2)]);
  const G_BULB = paint(new THREE.IcosahedronGeometry(0.13, 1), 0xb060ff);
  const G_CRYSTAL = merge([part(new THREE.CylinderGeometry(0.2, 0.24, 0.5, 6), 0xbfe8ff, 0, 0.25, 0), part(new THREE.ConeGeometry(0.2, 1.0, 6), 0xe4f6ff, 0, 1.0, 0)]);
  const G_MINE = merge([
    part(new THREE.CylinderGeometry(0.5, 0.52, 0.06, 14), 0xe0b020, 0, 0.03, 0),
    part(new THREE.CylinderGeometry(0.44, 0.48, 0.14, 14), 0x3a3f48, 0, 0.12, 0),
    part(new THREE.CylinderGeometry(0.34, 0.4, 0.1, 14), 0x586070, 0, 0.24, 0),
    part(new THREE.SphereGeometry(0.28, 14, 6, 0, TAU, 0, Math.PI / 2), 0x6c7686, 0, 0.29, 0),
    ...[0, 1, 2, 3, 4, 5].map(i => part(new THREE.ConeGeometry(0.05, 0.22, 5), 0xd8d8d8, Math.cos(i * TAU / 6) * 0.42, 0.3, Math.sin(i * TAU / 6) * 0.42, Math.sin(i * TAU / 6) * 0.5, 0, -Math.cos(i * TAU / 6) * 0.5)),
  ]);
  const G_SPIDER = merge([
    part(new THREE.SphereGeometry(0.22, 10, 7), 0x4a2a2a, 0, 0.3, 0),
    part(new THREE.SphereGeometry(0.14, 8, 6), 0x6a3a30, 0.17, 0.34, 0),
    ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * TAU / 6 + 0.3, cx = Math.cos(a), cz = Math.sin(a); return rod(cx * 0.16, 0.34, cz * 0.16, cx * 0.5, 0.2, cz * 0.5, 0.022, 0x2a2a2e); }),
    ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * TAU / 6 + 0.3, cx = Math.cos(a), cz = Math.sin(a); return rod(cx * 0.5, 0.2, cz * 0.5, cx * 0.62, 0.0, cz * 0.62, 0.018, 0x2a2a2e); }),
  ]);
  const G_PYLON = merge([
    ...[0, 1, 2].map(i => { const a = i * TAU / 3 + 0.4; return rod(Math.cos(a) * 0.5, 0.0, Math.sin(a) * 0.5, Math.cos(a) * 0.1, 0.75, Math.sin(a) * 0.1, 0.035, 0x8a96a6); }),
    part(new THREE.CylinderGeometry(0.1, 0.14, 0.5, 8), 0x586070, 0, 0.75, 0),
    part(new THREE.TorusGeometry(0.24, 0.035, 6, 16), 0x9ad8ff, 0, 1.12, 0, Math.PI / 2),
    part(new THREE.SphereGeometry(0.15, 10, 8), 0xd8f6ff, 0, 1.12, 0),
    part(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 4), 0x8a96a6, 0, 1.45, 0),
  ]);
  const G_CHUTE = (() => {
    const canopy = new THREE.SphereGeometry(1.7, 16, 8, 0, TAU, 0, Math.PI / 2).toNonIndexed(), pos = canopy.attributes.position, n = pos.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const ang = Math.atan2(pos.getZ(i), pos.getX(i)), sec = Math.floor(((ang + Math.PI) / TAU) * 12) % 2; col.set(sec ? 0xf2efe6 : 0xe85a1c); a[i * 3] = col.r; a[i * 3 + 1] = col.g; a[i * 3 + 2] = col.b; }
    canopy.setAttribute('color', new THREE.BufferAttribute(a, 3)); canopy.deleteAttribute('uv');
    const parts = [canopy]; for (let i = 0; i < 8; i++) { const an = i * TAU / 8; parts.push(rod(Math.cos(an) * 1.7, 0, Math.sin(an) * 1.7, 0, -3.1, 0, 0.012, 0x2a2a2a, 3).toNonIndexed()); }
    for (const g of parts) { if (g.attributes.uv) g.deleteAttribute('uv'); }
    return mergeGeometries(parts.map(g => { const x = g.index ? g.toNonIndexed() : g; if (x.attributes.uv) x.deleteAttribute('uv'); return x; }), false);
  })();
  const G_GREN = merge([
    part(new THREE.CylinderGeometry(0.12, 0.12, 0.3, 10), 0x5a6a34, 0, 0, 0), part(new THREE.SphereGeometry(0.12, 10, 6, 0, TAU, 0, Math.PI / 2), 0x5a6a34, 0, 0.15, 0),
    part(new THREE.CylinderGeometry(0.125, 0.125, 0.05, 10), 0xe0b020, 0, 0.02, 0), part(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 8), 0x2c3038, 0, -0.18, 0),
    part(new THREE.TorusGeometry(0.06, 0.012, 5, 10), 0xcfd6de, 0.07, 0.24, 0),
  ]);
  const G_PLATE = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const G_RING_MESH = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);

  const arrowP = pool(G_ARROW, std({ roughness: 0.5 }), 360, false);
  const rocketP = pool(G_ROCKET, std({ roughness: 0.45 }), 120, false);
  const ballP = pool(G_BALL, std({ roughness: 0.35, metalness: 0.9 }), 120, false);
  const vineP = pool(G_VINE, std({ roughness: 0.85, metalness: 0 }), 560, false);
  const thornP = pool(G_THORN, std({ roughness: 0.7, metalness: 0 }), 560, false);
  const bulbP = pool(G_BULB, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), 90, false);
  const crystalP = pool(G_CRYSTAL, std({ roughness: 0.12, metalness: 0.2, flatShading: true, transparent: true, opacity: 0.9, emissive: 0x3a8ac8, emissiveIntensity: 0.55 }), 80, false);
  const mineP = pool(G_MINE, std({ roughness: 0.45, metalness: 0.7 }), 80, false);
  const spiderP = pool(G_SPIDER, std({ roughness: 0.5, metalness: 0.6 }), 80, false);
  const ledP = pool(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), 160);
  const mineRingP = pool(G_RING_MESH, new THREE.MeshBasicMaterial({ map: vfx.tex.ring, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false, opacity: 1 }), 80);
  const pylonP = pool(G_PYLON, std({ roughness: 0.4, metalness: 0.7 }), 12, false);
  const grenP = pool(G_GREN, std({ roughness: 0.55, metalness: 0.5 }), 40, false);
  const chuteP = pool(G_CHUTE, std({ roughness: 0.9, metalness: 0, side: THREE.DoubleSide }), 8, false);
  for (const p of [mineRingP]) p.m.renderOrder = 4;
  for (const p of [arrowP, rocketP, ballP, vineP, thornP, bulbP, crystalP, mineP, spiderP, ledP, pylonP, chuteP, grenP]) p.m.castShadow = false;
  const allPools = [arrowP, rocketP, ballP, vineP, thornP, bulbP, crystalP, mineP, spiderP, ledP, mineRingP, pylonP, chuteP, grenP];

  // ---------- fallende prosjektiler (piler, raketter, kanonkuler) ----------
  const fall = [];
  const FD = new THREE.Vector3(0.2, -1, 0.1).normalize();
  function spawnFall(kind, z) {
    const a = rnd() * TAU, rr = Math.sqrt(rnd()) * z.r * 0.96, tx = z.x + Math.cos(a) * rr, tz = z.z + Math.sin(a) * rr, ty = H(tx, tz);
    const hgt = kind === 'arrow' ? 26 : 30, spd = kind === 'arrow' ? 58 : kind === 'rocket' ? 44 : 40, L = hgt / -FD.y;
    const d = kind === 'arrow' ? FD : new THREE.Vector3(0.12 + rnd() * 0.1, -1, rnd() * 0.1 - 0.05).normalize(), LL = hgt / -d.y;
    fall.push({ kind, x: tx - d.x * LL, y: ty - d.y * LL + rnd() * 3, z: tz - d.z * LL, vx: d.x * spd, vy: d.y * spd, vz: d.z * spd, dx: d.x, dy: d.y, dz: d.z, tx, ty, tz, st: 0, t: 0, spin: rnd() * TAU, tip: kind === 'arrow' ? 2.1 : kind === 'rocket' ? 1.6 : 0 });
  }
  function landFall(f) {
    const { tx: x, ty: y, tz: z } = f;
    if (f.kind === 'arrow') {
      f.st = 1; f.t = 0; f.x = x - f.dx * 1.75; f.y = y - f.dy * 1.75; f.z = z - f.dz * 1.75;
      puff(x, y + 0.15, z, 0.4, 1.4, 0.55, 0.62, 0.55, 0.42, 0.5, (rnd() - 0.5) * 1.4, 0.8, (rnd() - 0.5) * 1.4);
      if (rnd() < 0.5) vfx.emit(x, y + 0.2, z, (rnd() - 0.5) * 3, 2 + rnd() * 2, (rnd() - 0.5) * 3, '#d8c8a0', 0.22, 0.35, 12, 1);
      return;
    }
    f.st = 2;
    if (f.kind === 'rocket') {
      flash(x, y + 0.7, z, 5.2, 0.22, 1.6, 0.8, 0.3);
      for (let i = 0; i < 3; i++) puff(x + (rnd() - 0.5) * 1.2, y + 0.4, z + (rnd() - 0.5) * 1.2, 1.2, 3.8, 1.1, 0.26, 0.24, 0.24, 0.55, (rnd() - 0.5) * 2.4, 1.6 + rnd() * 1.2, (rnd() - 0.5) * 2.4);
      for (let i = 0; i < 7; i++) { const a = rnd() * TAU, s = 3 + rnd() * 5; vfx.emit(x, y + 0.3, z, Math.cos(a) * s, 3 + rnd() * 5, Math.sin(a) * s, i % 2 ? '#ffd27a' : '#ff7a3c', 0.4, 0.5, 12, 1.2); }
      if (rnd() < 0.35) vfx.ring(x, z, 2.6, '#ff9a4a', 0.32, { y });
    } else {
      flash(x, y + 0.9, z, 7, 0.28, 1.7, 0.85, 0.3);
      for (let i = 0; i < 4; i++) puff(x + (rnd() - 0.5) * 1.8, y + 0.5, z + (rnd() - 0.5) * 1.8, 1.8, 5.5, 1.5, 0.2, 0.19, 0.19, 0.6, (rnd() - 0.5) * 3, 1.8 + rnd() * 1.4, (rnd() - 0.5) * 3);
      for (let i = 0; i < 10; i++) { const a = rnd() * TAU, s = 3 + rnd() * 6; vfx.emit(x, y + 0.3, z, Math.cos(a) * s, 3 + rnd() * 6, Math.sin(a) * s, i % 3 ? '#8a6a48' : '#ffb04a', 0.45, 0.6, 14, 1); }
      vfx.ring(x, z, 3.4, '#ffb060', 0.4, { y });
    }
  }
  function updateFall(dt, time) {
    for (let i = fall.length - 1; i >= 0; i--) {
      const f = fall[i];
      if (f.st === 0) {
        f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt;
        if (f.kind === 'rocket') {
          if (rnd() < dt * 50) puff(f.x - f.dx * 0.8, f.y - f.dy * 0.8, f.z - f.dz * 0.8, 0.5, 1.7, 0.7, 0.7, 0.7, 0.72, 0.38);
          vfx.sprite(f.x - f.dx * 0.5, f.y - f.dy * 0.5, f.z - f.dz * 0.5, 1.3, 1.6, 0.8, 0.3);
        } else if (f.kind === 'ball') {
          if (rnd() < dt * 30) vfx.emit(f.x, f.y + 0.4, f.z, (rnd() - 0.5) * 0.8, 0.5, (rnd() - 0.5) * 0.8, '#ffb04a', 0.25, 0.3, 0, 1);
          vfx.sprite(f.x, f.y + 0.4, f.z, 0.7, 1.2, 0.6, 0.2);
        } else vfx.sprite(f.x - f.dx * 0.7, f.y - f.dy * 0.7, f.z - f.dz * 0.7, 0.55, 0.5, 0.5, 0.42);
        if (f.y + f.dy * f.tip <= f.ty) landFall(f);
      } else if (f.st === 1) { f.t += dt; if (f.t > 1.6) { fall.splice(i, 1); continue; } } else { fall.splice(i, 1); continue; }
    }
    for (const f of fall) {
      dummy.position.set(f.x, f.y, f.z); dummy.scale.setScalar(1);
      if (f.kind === 'arrow') { dir(f.dx, f.dy, f.dz); dummy.scale.setScalar(1.35); if (f.st === 1) { const k = f.t > 1.2 ? 1 - (f.t - 1.2) / 0.4 : 1; dummy.scale.setScalar(1.35 * Math.max(0.01, k)); } arrowP.put(); }
      else if (f.kind === 'rocket') { dir(f.dx, f.dy, f.dz); dummy.scale.setScalar(1.25); rocketP.put(); }
      else { dummy.quaternion.identity(); dummy.rotation.set(time * 3, f.spin, 0); dummy.scale.setScalar(1.1); ballP.put(); }
    }
  }

  // ---------- soner ----------
  const zoneTrack = tracker(), ghosts = [], seenV = new WeakSet(), zoneArr = [];
  const groundMat = (map, hex, op) => new THREE.MeshBasicMaterial({ map, color: hex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false, opacity: op });
  function groundMesh(map, hex) { const m = new THREE.Mesh(G_PLATE, groundMat(map, hex, 0)); m.renderOrder = 4; scene.add(m); return m; }
  const ZFX = {
    arrows: { rate: z => clamp(z.r * z.r * 0.55, 14, 80), sig: 'reticle', c: '#ffe0f0', rock: 0 },
    rockets: { rate: z => clamp(z.r * z.r * 0.2, 6, 30), sig: 'reticle', c: '#ff8a50' },
    cannon: { rate: z => clamp(z.r * 0.7, 3, 9), sig: 'reticle', c: '#ffb060' },
    vines: { sig: 'rune', c: '#7ad040' },
    frost: { sig: 'frost', c: '#b8f0ff' },
    orbital: { sig: 'reticle', c: '#ff6a40' },
    pillar: { sig: 'holy', c: '#fff0b8' },
    gas: { sig: 'rune', c: '#98d040' },
    rune: { sig: 'rune', c: '#ffffff' },
  };
  function zoneMk(z) {
    const fx = z.fx || (z.strike ? 'orbital' : z.poison ? 'gas' : 'rune'), cfg = ZFX[fx] || ZFX.rune;
    const st = { fx, cfg, acc: 0, seed: rnd(), disc: groundMesh(vfx.tex.disc, z.col || cfg.c), sig: groundMesh(sigil(cfg.sig), cfg.c), items: [], mistAcc: 0, born: 0 };
    if (fx === 'vines') {
      const n = clamp(Math.round(z.r * z.r * 0.55), 16, 52);
      for (let i = 0; i < n; i++) { const a = rnd() * TAU, rr = Math.sqrt(rnd()) * z.r * 0.95, x = z.x + Math.cos(a) * rr, zz = z.z + Math.sin(a) * rr, la = rnd() * TAU; st.items.push({ x, z: zz, y: H(x, zz), h: 1.8 + rnd() * 2.6, lx: Math.cos(la), lz: Math.sin(la), delay: rnd() * 0.5 + rr / z.r * 0.25, ph: rnd() * TAU, w: 0.8 + rnd() * 0.7, dust: false, bulb: rnd() < 0.35 }); }
    } else if (fx === 'frost') {
      const n = clamp(Math.round(z.r * z.r * 0.4), 12, 40);
      for (let i = 0; i < n; i++) { const a = rnd() * TAU, rr = Math.sqrt(rnd()) * z.r * 0.95, x = z.x + Math.cos(a) * rr, zz = z.z + Math.sin(a) * rr, ta = rnd() * TAU, edge = rr / z.r; st.items.push({ x, z: zz, y: H(x, zz), h: (0.9 + rnd() * 1.7) * (1.25 - edge * 0.5), tx: Math.cos(ta) * (0.1 + edge * 0.35), tz: Math.sin(ta) * (0.1 + edge * 0.35), delay: rnd() * 0.22 + edge * 0.12, w: 0.7 + rnd() * 0.8, ph: rnd() * TAU }); }
    }
    return st;
  }
  function zoneUpd(st, z, dt, time) {
    const k = z.dur > 0 ? clamp(z.t / z.dur, 0, 1) : 0, left = z.dur - z.t, fadeIn = clamp(z.t / 0.2, 0, 1), fadeOut = clamp(left / 0.35, 0, 1), vis = fadeIn * fadeOut, gy = (z.y != null ? z.y : H(z.x, z.z)) + 0.2;
    const r = z.r, fx = st.fx;
    st.disc.position.set(z.x, gy, z.z); st.disc.scale.setScalar(r); st.sig.position.set(z.x, gy + 0.02, z.z);
    st.disc.material.opacity = (fx === 'orbital' || fx === 'pillar' ? 0.16 + 0.26 * k : 0.17) * vis; st.disc.material.color.set(z.col || st.cfg.c);
    let sigScale = r * 1.0, sigRot = time * 0.35, so = 0.55;
    if (z.strike) { const f = clamp(z.t / Math.max(0.1, z.dur - 0.1), 0, 1); sigScale = r * (1.4 - 0.4 * ease(f)); sigRot = time * (0.6 + f * 4); so = 0.5 + 0.5 * f; st.sig.material.color.set(fx === 'orbital' ? (f > 0.65 ? '#ff4a30' : '#ffb060') : '#fff0b8'); }
    st.sig.scale.setScalar(sigScale); st.sig.rotation.y = sigRot; st.sig.material.opacity = so * vis;
    if (fx === 'arrows' || fx === 'rockets' || fx === 'cannon') {
      st.acc += dt * st.cfg.rate(z); let m = 0; const kind = fx === 'arrows' ? 'arrow' : fx === 'rockets' ? 'rocket' : 'ball';
      if (left > 0.25) while (st.acc >= 1 && m++ < 10) { st.acc -= 1; spawnFall(kind, z); } st.acc = Math.min(st.acc, 2);
    } else if (fx === 'vines') {
      for (const v of st.items) {
        const g = ease((z.t - v.delay) / 0.5) * clamp(left / 0.5, 0, 1); if (g <= 0.001) continue;
        const nv = clamp((Math.hypot(camera.position.x - v.x, camera.position.z - v.z) - 1.5) / 4.5, 0.2, 1); // ranker tett på kameraet krymper
        if (!v.dust && z.t > v.delay) { v.dust = true; puff(v.x, v.y + 0.1, v.z, 0.5, 1.6, 0.6, 0.38, 0.32, 0.22, 0.55, 0, 0.6, 0); }
        const sway = Math.sin(time * 1.8 + v.ph) * 0.1; let px = v.x, py = v.y - 0.05, pz = v.z; const segL = v.h * g * (0.3 + 0.7 * nv) / 4;
        for (let s = 0; s < 4; s++) {
          const lean = 0.05 + s * 0.3 + sway * (s + 1) * 0.35, dx = v.lx * lean, dz = v.lz * lean, dy = 1;
          dir(dx, dy, dz); dummy.position.set(px, py, pz); dummy.scale.set((v.w * nv) * (1 - s * 0.2), segL, (v.w * nv) * (1 - s * 0.2)); vineP.put();
          if (s === 1 || s === 3) { dummy.scale.setScalar((v.w * nv) * 0.9); for (let q = 0; q < 2; q++) { dummy.rotation.set(0, v.ph + q * Math.PI, 0); dummy.quaternion.setFromEuler(dummy.rotation); dummy.position.set(px + dx * segL * 0.3, py + segL * 0.55, pz + dz * segL * 0.3); thornP.put(); } }
          const L = Math.hypot(dx, dy, dz); px += dx / L * segL; py += dy / L * segL; pz += dz / L * segL;
        }
        if (v.bulb && g > 0.6) { dummy.quaternion.identity(); dummy.scale.setScalar(g * (0.9 + Math.sin(time * 3 + v.ph) * 0.12)); dummy.position.set(px, py + 0.1, pz); bulbP.put(); vfx.sprite(px, py + 0.1, pz, 1.0, 0.5, 0.2, 0.8); }
      }
      if (rnd() < dt * 8) vfx.emit(z.x + (rnd() - 0.5) * r * 1.6, gy + 0.2, z.z + (rnd() - 0.5) * r * 1.6, 0, 0.8 + rnd(), 0, '#b6ff6a', 0.3, 1.2, -0.2, 0.4);
    } else if (fx === 'frost') {
      for (const c of st.items) {
        const g = ease((z.t - c.delay) / 0.28) * (z.dur - z.t > 0.45 ? 1 : clamp((z.dur - z.t) / 0.45, 0, 1)); if (g <= 0.001) continue;
        const nr = clamp((Math.hypot(camera.position.x - c.x, camera.position.z - c.z) - 1.5) / 4.5, 0.18, 1); // krystaller tett på kameraet krymper så de ikke blokkerer sikten
        dir(c.tx, 1, c.tz); dummy.position.set(c.x, c.y - 0.1, c.z); dummy.scale.set(c.w * nr * (0.4 + 0.6 * g), c.h * g * (0.3 + 0.7 * nr), c.w * nr * (0.4 + 0.6 * g)); crystalP.put();
        if (g > 0.5 && ((c.ph * 7) | 0) % 4 === 0) vfx.sprite(c.x, c.y + c.h * 0.6 * g, c.z, 1.6, 0.1 + Math.sin(time * 4 + c.ph) * 0.04, 0.22, 0.3);
      }
      st.mistAcc += dt * 14 * clamp(1 - k * 0.5, 0.3, 1);
      while (st.mistAcc >= 1) { st.mistAcc -= 1; const a = rnd() * TAU, rr = Math.sqrt(rnd()) * r; puff(z.x + Math.cos(a) * rr, gy + 0.2, z.z + Math.sin(a) * rr, 2.2, 4.4, 1.5, 0.78, 0.92, 1, 0.24, 0, 0.5, 0); }
    } else if (z.strike) {
      const f = clamp(z.t / Math.max(0.1, z.dur - 0.1), 0, 1), flick = 0.7 + Math.sin(time * 40) * 0.3;
      if (fx === 'orbital') {
        column(z.x, gy, z.z, 0.06 + 0.22 * f, 60, f > 0.65 ? '#ff4a30' : '#ffc07a', (0.25 + 0.55 * f) * flick);
        vfx.sprite(z.x, gy + 0.3, z.z, r * (0.6 + f * 0.8), (0.3 + f) * 0.7, (0.1 + f * 0.2) * 0.5, 0.05);
      } else {
        column(z.x, gy, z.z, r * 0.18 + r * 0.2 * f, 50, '#fff0b8', 0.12 + 0.35 * f);
        const yy = gy + ((time * 3) % 1) * 7; vfx.sprite(z.x, yy, z.z, r * 0.7, 0.5 * f + 0.1, 0.42 * f + 0.1, 0.2 * f);
        if (rnd() < dt * 20) vfx.emit(z.x + (rnd() - 0.5) * r * 1.6, gy + 0.2, z.z + (rnd() - 0.5) * r * 1.6, 0, 3 + rnd() * 4, 0, '#fff0b8', 0.3, 1, 0, 0.3);
      }
    } else if (fx === 'gas') {
      st.mistAcc += dt * 9;
      while (st.mistAcc >= 1) { st.mistAcc -= 1; const a = rnd() * TAU, rr = Math.sqrt(rnd()) * r; puff(z.x + Math.cos(a) * rr, gy + 0.3, z.z + Math.sin(a) * rr, 1.8, 3.6, 1.6, 0.42, 0.62, 0.18, 0.3, 0, 0.5, 0); }
    } else if (rnd() < dt * 10) vfx.emit(z.x + (rnd() - 0.5) * r * 1.4, gy + 0.3, z.z + (rnd() - 0.5) * r * 1.4, 0, 1 + rnd(), 0, z.col || '#ffffff', 0.5, 0.9, -0.3, 0.4);
  }
  function zoneEnd(st, z) {
    scene.remove(st.disc); scene.remove(st.sig); st.disc.material.dispose(); st.sig.material.dispose();
    if (st.fx === 'frost') {
      for (const c of st.items) for (let i = 0; i < 3; i++) vfx.emit(c.x, c.y + c.h * (0.2 + rnd() * 0.5), c.z, (rnd() - 0.5) * 4, 1 + rnd() * 3, (rnd() - 0.5) * 4, i % 2 ? '#eaf8ff' : '#8ad4ff', 0.3, 0.7, 10, 1);
      puff(z.x, z.y + 0.5, z.z, z.r * 0.6, z.r * 1.8, 1.3, 0.85, 0.95, 1, 0.3);
    } else if (z.strike) {
      const gy = (z.y != null ? z.y : H(z.x, z.z));
      if (st.fx === 'orbital') { colFx.push({ x: z.x, y: gy, z: z.z, rad: z.r * 0.55, life: 0.55, t: 0, hex: '#ff6a40', core: '#ffffff' }); flash(z.x, gy + 1, z.z, z.r * 3.2, 0.3, 2, 0.9, 0.4);
        colFx.push({ x: z.x, y: gy, z: z.z, rad: z.r * 1.1, life: 0.3, t: 0, hex: '#ffb070', core: '#ffffff', h: 24 }); vfx.ring(z.x, z.z, z.r * 1.4, '#ff8a50', 0.5, { y: gy });
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + rnd() * 0.3; puff(z.x + Math.cos(a) * z.r * 0.4, gy + 0.3, z.z + Math.sin(a) * z.r * 0.4, 0.9, 3.2, 1.2, 0.4, 0.36, 0.32, 0.5, Math.cos(a) * z.r * 1.5, 0.7, Math.sin(a) * z.r * 1.5, 2.2); }
        for (let i = 0; i < 26; i++) { const a = rnd() * TAU, sp = 3 + rnd() * z.r * 1.4; vfx.emit(z.x, gy + 0.4, z.z, Math.cos(a) * sp, 5 + rnd() * 9, Math.sin(a) * sp, i % 3 ? '#ffb070' : '#6a5a48', 0.45, 0.8, 16, 0.8); } }
      else { colFx.push({ x: z.x, y: gy, z: z.z, rad: z.r * 0.7, life: 0.65, t: 0, hex: '#ffe9a0', core: '#ffffff' }); flash(z.x, gy + 1, z.z, z.r * 3.2, 0.3, 1.6, 1.4, 0.8); }
      for (let i = 0; i < 3; i++) puff(z.x + (rnd() - 0.5) * z.r * 0.5, gy + 0.5, z.z + (rnd() - 0.5) * z.r * 0.5, z.r * 0.4, z.r * 1.2, 1.6, st.fx === 'orbital' ? 0.3 : 0.9, st.fx === 'orbital' ? 0.26 : 0.86, st.fx === 'orbital' ? 0.24 : 0.7, 0.4, 0, 1.2, 0);
    }
  }

  // ---------- miner ----------
  function minesFrame(G, time) {
    for (const m of G.mines) {
      const k = m.arm > 0 ? 1 - m.arm / 0.9 : 1, rise = ease(k), armed = m.arm <= 0, spider = !!m.spider, sc = spider ? 1 : 1;
      const wob = spider && armed ? Math.sin(time * 6 + m.x) * 0.02 : 0;
      dummy.quaternion.identity(); dummy.rotation.set(0, m.x * 3.7, 0); dummy.quaternion.setFromEuler(dummy.rotation); dummy.scale.setScalar(sc);
      dummy.position.set(m.x, m.y - 0.2 * (1 - rise) + wob, m.z); (spider ? spiderP : mineP).put();
      const blink = armed ? (Math.sin(time * 7 + m.x * 2) > 0.2 ? 1 : 0.15) : 0.7;
      dummy.scale.setScalar(1); dummy.quaternion.identity(); dummy.position.set(m.x, m.y + (spider ? 0.58 : 0.5) - 0.2 * (1 - rise), m.z);
      ledP.put(armed ? 1.6 * blink : 1.2, armed ? 0.12 * blink : 0.9, armed ? 0.08 * blink : 0.1);
      if (armed && blink > 0.5) vfx.sprite(m.x, m.y + 0.55, m.z, 1.1, 0.9, 0.12, 0.08);
      if (armed) { dummy.position.set(m.x, m.y + 0.12, m.z); dummy.scale.setScalar(m.r * (0.96 + 0.04 * Math.sin(time * 3 + m.z))); dummy.rotation.set(0, time * 0.3, 0); dummy.quaternion.setFromEuler(dummy.rotation); const f = 0.1 + 0.05 * Math.sin(time * 4 + m.x); mineRingP.put(1 * f * 3, 0.55 * f * 3, 0.2 * f * 3); }
      else { dummy.position.set(m.x, m.y + 0.12, m.z); dummy.scale.setScalar(0.8 + k * 0.9); dummy.rotation.set(0, 0, 0); dummy.quaternion.setFromEuler(dummy.rotation); mineRingP.put(0.5 * (1 - k), 0.4 * (1 - k), 0.1); }
      if (!armed && rnd() < 0.2) puff(m.x, m.y + 0.1, m.z, 0.4, 1.1, 0.5, 0.45, 0.38, 0.28, 0.4, (rnd() - 0.5) * 1.2, 0.7, (rnd() - 0.5) * 1.2);
    }
  }

  // ---------- kupler ----------
  const domeGeo = new THREE.SphereGeometry(1, 40, 20, 0, TAU, 0, Math.PI / 2);
  const domeTrack = tracker();
  function hexMat(hex) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false,
      uniforms: { uCol: { value: new THREE.Color(hex) }, uA: { value: 1 }, uT: { value: 0 } },
      vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform vec3 uCol; uniform float uA; uniform float uT; varying vec3 vP; varying vec3 vN; varying vec3 vV;
      float hexd(vec2 p){ p = abs(p); return max(dot(p, vec2(0.8660254, 0.5)), p.y); }
      vec4 hexc(vec2 uv){ vec2 s = vec2(1.0, 1.7320508); vec4 hC = floor(vec4(uv, uv - vec2(0.5, 1.0)) / s.xyxy) + 0.5; vec4 h = vec4(uv - hC.xy * s, uv - (hC.zw + 0.5) * s); return dot(h.xy, h.xy) < dot(h.zw, h.zw) ? vec4(h.xy, hC.xy) : vec4(h.zw, hC.zw + 0.5); }
      float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
      void main(){
        vec3 n = normalize(vP); vec2 uv = n.xz / (1.0 + n.y + 0.02) * 10.0; vec4 h = hexc(uv);
        float e = hexd(h.xy); float edge = smoothstep(0.41, 0.5, e);
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
        float w = pow(max(0.0, sin(n.y * 7.0 - uT * 2.6)), 10.0);
        float hs = hash(h.zw); float tw = pow(0.5 + 0.5 * sin(uT * 1.4 + hs * 6.283), 6.0);
        float rim = smoothstep(0.25, 0.0, n.y);
        vec3 c = uCol * (0.12 + edge * 1.0 + f * 0.9 + w * 0.6 + tw * (1.0 - edge) * 0.55 + rim * 0.8);
        float a = (0.05 + edge * 0.4 + f * 0.5 + w * 0.12 + tw * 0.12 + rim * 0.3) * uA;
        gl_FragColor = vec4(c, a);
      }`,
    });
  }
  function domeMk(d) {
    const holy = d.fx === 'holy', hex = holy ? '#ffe49a' : '#7ad8ff';
    const st = { holy, hex, mesh: new THREE.Mesh(domeGeo, hexMat(hex)), sig: groundMesh(sigil(holy ? 'holy' : 'rune'), hex), disc: groundMesh(vfx.tex.disc, hex), mote: 0 };
    st.mesh.renderOrder = 5; scene.add(st.mesh); return st;
  }
  function domeUpd(st, d, dt, time, G) {
    const grow = ease((d.max - d.t) / 0.4), fade = clamp(d.t / 0.6, 0, 1), blinkOut = d.t < 1.5 ? 0.6 + 0.4 * Math.sin(time * 18) : 1, A = fade * blinkOut * grow;
    const gy = d.y + 0.05;
    st.mesh.position.set(d.x, gy, d.z); st.mesh.scale.setScalar(Math.max(0.01, d.r * (0.2 + 0.8 * grow))); const insd = 1 - 0.5 * clamp((d.r - Math.hypot(camera.position.x - d.x, camera.position.z - d.z)) / (d.r * 0.3), 0, 1); // kameraet inne i kuppelen: dempet mønster
    st.mesh.material.uniforms.uA.value = (st.holy ? 0.7 : 1.1) * A * insd; st.mesh.material.uniforms.uT.value = time;
    st.disc.position.set(d.x, gy + 0.15, d.z); st.disc.scale.setScalar(d.r); st.disc.material.opacity = 0.13 * A;
    st.sig.position.set(d.x, gy + 0.18, d.z); st.sig.scale.setScalar(d.r * 0.98); st.sig.rotation.y = time * (st.holy ? 0.25 : -0.2); st.sig.material.opacity = 0.5 * A;
    if (st.holy) {
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + time * 0.1, x = d.x + Math.cos(a) * d.r * 0.92, z = d.z + Math.sin(a) * d.r * 0.92; column(x, H(x, z), z, 0.22, 11 + Math.sin(time * 2 + i) * 1.5, '#ffe9a0', 0.4 * A); }
      column(d.x, gy, d.z, 0.5, 16, '#fff3c8', 0.3 * A);
      if (rnd() < dt * 18) vfx.emit(d.x + (rnd() - 0.5) * d.r * 1.6, gy + 0.2, d.z + (rnd() - 0.5) * d.r * 1.6, 0, 2 + rnd() * 2, 0, '#ffe9a0', 0.3, 1.3, 0, 0.3);
    } else {
      dummy.position.set(d.x, gy, d.z); dummy.quaternion.identity(); dummy.rotation.set(0, d.x, 0); dummy.quaternion.setFromEuler(dummy.rotation); dummy.scale.setScalar(Math.max(0.01, grow)); pylonP.put();
      const pl = 0.8 + Math.sin(time * 5) * 0.2; vfx.sprite(d.x, gy + 1.12, d.z, 2.0, 0.25 * pl, 0.6 * pl, 0.9 * pl * A);
      if (rnd() < dt * 12) { const a = rnd() * TAU; vfx.emit(d.x + Math.cos(a) * d.r * 0.9, gy + 0.2, d.z + Math.sin(a) * d.r * 0.9, 0, 1.5 + rnd() * 2, 0, '#9ae4ff', 0.26, 0.9, 0, 0.3); }
    }
  }
  function domeEnd(st, d) {
    for (const o of [st.mesh, st.sig, st.disc]) { scene.remove(o); o.material.dispose(); }
    for (let i = 0; i < 26; i++) { const a = rnd() * TAU, e = rnd(), r = d.r * (0.4 + 0.6 * e), s = 1 + rnd() * 3; vfx.emit(d.x + Math.cos(a) * r, d.y + 0.5 + Math.sin(e * 1.5) * d.r * 0.6 * (1 - e * 0.5), d.z + Math.sin(a) * r, Math.cos(a) * s, 1 + rnd() * 3, Math.sin(a) * s, st.hex, 0.4, 0.8, 8, 0.8); }
    vfx.ring(d.x, d.z, d.r, st.hex, 0.5, { y: d.y });
  }

  // ---------- tårn ----------
  const turTrack = tracker(), tm = {
    metal: new THREE.MeshStandardMaterial({ color: 0x6e7684, roughness: 0.45, metalness: 0.75 }), dark: new THREE.MeshStandardMaterial({ color: 0x2c3038, roughness: 0.5, metalness: 0.8 }),
    olive: new THREE.MeshStandardMaterial({ color: 0x5c6a3c, roughness: 0.7, metalness: 0.3 }), yellow: new THREE.MeshStandardMaterial({ color: 0xe0b020, roughness: 0.5, metalness: 0.3 }),
    coil: new THREE.MeshStandardMaterial({ color: 0x66c8ff, emissive: 0x2a9aff, emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.3 }),
  };
  function turretMk(d) {
    const g = new THREE.Group(), add = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; m.rotation.z = rz; m.castShadow = true; parent.add(m); return m; };
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5, leg = add(g, new THREE.CylinderGeometry(0.045, 0.06, 1.0, 6), tm.dark, Math.cos(a) * 0.38, 0.4, Math.sin(a) * 0.38); leg.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); add(g, new THREE.CylinderGeometry(0.14, 0.16, 0.04, 8), tm.dark, Math.cos(a) * 0.62, 0.02, Math.sin(a) * 0.62); }
    add(g, new THREE.CylinderGeometry(0.2, 0.26, 0.2, 10), tm.metal, 0, 0.8, 0); add(g, new THREE.CylinderGeometry(0.12, 0.14, 0.28, 8), tm.dark, 0, 1.0, 0);
    const yaw = new THREE.Group(); yaw.position.y = 1.15; g.add(yaw); const head = new THREE.Group(); yaw.add(head);
    add(head, new THREE.BoxGeometry(0.48, 0.36, 0.7), tm.metal, 0, 0.12, -0.02); add(head, new THREE.BoxGeometry(0.5, 0.06, 0.4), tm.yellow, 0, 0.32, -0.05);
    add(head, new THREE.BoxGeometry(0.16, 0.28, 0.34), tm.olive, d.twin ? 0 : 0.34, 0.08, -0.12).visible = !d.twin;
    add(head, new THREE.BoxGeometry(0.2, 0.18, 0.16), tm.dark, 0, 0.36, 0.1);
    const barrels = [], mk = bx => { const b = new THREE.Group(); b.position.set(bx, 0.12, 0.33); head.add(b); add(b, new THREE.CylinderGeometry(0.045, 0.05, 1.0, 8), tm.dark, 0, 0, 0.5, Math.PI / 2); add(b, new THREE.CylinderGeometry(0.07, 0.07, 0.14, 8), tm.dark, 0, 0, 1.02, Math.PI / 2);
      if (!d.twin) for (let i = 0; i < 3; i++) add(b, new THREE.TorusGeometry(0.075, 0.016, 6, 12), tm.coil, 0, 0, 0.35 + i * 0.22).rotation.set(0, 0, 0);
      barrels.push(b); };
    if (d.twin) { mk(-0.16); mk(0.16); } else mk(0);
    const ant = add(head, new THREE.CylinderGeometry(0.012, 0.012, 0.5, 4), tm.dark, -0.2, 0.55, -0.2);
    g.userData = { yaw, head, barrels, ant, recoil: 0, flash: 0, ang: 0, pitch: 0, scan: rnd() * TAU }; scene.add(g);
    return { g };
  }
  function turretUpd(st, d, dt, time, G) {
    const g = st.g, u = g.userData; g.position.set(d.x, d.y, d.z);
    let tx = null, best = 900; for (const e of G.enemies) { if (e.dead) continue; const dx = e.x - d.x, dz = e.z - d.z, q = dx * dx + dz * dz; if (q < best) { best = q; tx = e; } }
    let wantYaw, wantPitch = 0;
    if (tx) { wantYaw = Math.atan2(tx.x - d.x, tx.z - d.z); wantPitch = -Math.atan2(tx.y + tx.h * 0.5 - (d.y + 1.4), Math.sqrt(best)); } else { u.scan += dt * 0.6; wantYaw = Math.sin(u.scan) * 1.1 + u.baseYaw0; wantPitch = 0.05; }
    if (u.baseYaw0 == null) { u.baseYaw0 = Math.atan2(G.p.x - d.x, G.p.z - d.z); wantYaw = u.baseYaw0; u.ang = wantYaw; }
    let da = wantYaw - u.ang; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; u.ang += da * Math.min(1, dt * 9);
    u.pitch += (wantPitch - u.pitch) * Math.min(1, dt * 9); u.yaw.rotation.y = u.ang; u.head.rotation.x = clamp(u.pitch, -0.9, 0.5);
    u.recoil = Math.max(0, u.recoil - dt * 8); u.flash = Math.max(0, u.flash - dt);
    for (const b of u.barrels) b.position.z = 0.33 - u.recoil * 0.12;
    u.ant.rotation.z = Math.sin(time * 9) * 0.03 * u.recoil;
    const low = d.dur < 6, led = (low ? Math.sin(time * 14) > 0 : true) ? (tx ? [1, 0.25, 0.1] : [0.2, 1, 0.4]) : [0, 0, 0];
    g.updateMatrixWorld(true);
    _a.set(0, 0.5, -0.2); u.head.localToWorld(_a); vfx.sprite(_a.x, _a.y, _a.z, 0.5, led[0] * 0.9, led[1] * 0.9, led[2] * 0.9);
    if (u.flash > 0) for (let i = 0; i < u.barrels.length; i++) { _a.set(0, 0, 1.12); u.barrels[i].localToWorld(_a); vfx.sprite(_a.x, _a.y, _a.z, 1.4 + rnd() * 0.5, 1.8, 1.2, 0.4); vfx.sprite(_a.x, _a.y, _a.z, 0.6, 2, 2, 1.5); }
    st.d = d;
  }
  function turretEnd(st, d) {
    scene.remove(st.g); st.g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    flash(d.x, d.y + 1, d.z, 4, 0.25, 1.4, 0.8, 0.3); for (let i = 0; i < 3; i++) puff(d.x, d.y + 1, d.z, 1, 3, 1.2, 0.3, 0.3, 0.3, 0.5, (rnd() - 0.5) * 2, 1.5, (rnd() - 0.5) * 2);
    for (let i = 0; i < 12; i++) { const a = rnd() * TAU, s = 2 + rnd() * 4; vfx.emit(d.x, d.y + 1, d.z, Math.cos(a) * s, 2 + rnd() * 4, Math.sin(a) * s, i % 2 ? '#ffd27a' : '#9aa3b2', 0.35, 0.6, 12, 1); }
  }

  // ---------- røykskyer ----------
  const clouds = [];
  function addCloud(e) {
    const n = Math.round(12 + e.r * 2.2), c = { x: e.x, y: e.y, z: e.z, r: e.r, t: 0, dur: (e.dur || 3) + 1.2, ps: [] };
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, rr = Math.sqrt(rnd()) * e.r * 0.9; c.ps.push({ ox: Math.cos(a) * rr, oz: Math.sin(a) * rr, oy: rnd() * e.r * 0.28, s: 2.6 + rnd() * 2.6, ph: rnd() * TAU, d: rnd() * 0.5 }); }
    clouds.push(c); flash(e.x, e.y + 0.5, e.z, e.r * 1.2, 0.2, 0.7, 0.8, 0.9);
    for (let i = 0; i < 14; i++) { const a = rnd() * TAU, s = 3 + rnd() * 5; vfx.emit(e.x, e.y + 0.4, e.z, Math.cos(a) * s, 1 + rnd() * 2, Math.sin(a) * s, '#cfd8e0', 0.5, 0.6, 2, 1.2); }
  }
  function cloudsFrame(dt, time) {
    for (let i = clouds.length - 1; i >= 0; i--) {
      const c = clouds[i]; c.t += dt; if (c.t >= c.dur) { clouds.splice(i, 1); continue; }
      const fin = ease(c.t / 0.5), fout = clamp((c.dur - c.t) / 1.2, 0, 1);
      for (const p of c.ps) {
        const k = Math.min(1, fin * 1.2) * fout, sw = Math.sin(time * 0.8 + p.ph);
        drawPuff(c.x + p.ox * (0.5 + 0.5 * fin) + sw * 0.4, c.y + 0.8 + p.oy + c.t * 0.12, c.z + p.oz * (0.5 + 0.5 * fin) + Math.cos(time * 0.7 + p.ph) * 0.4, p.s * (0.7 + 0.5 * fin), 0.62, 0.67, 0.73, 0.5 * k);
      }
    }
  }

  // ---------- forsyningsdrop ----------
  function chestsFrame(G, dt, time) {
    for (const c of G.chests) {
      if (c.drop > 0) {
        const off = dropOff(c), sway = Math.sin(time * 2.2 + c.id) * 0.12, k = c.drop / DROP_T;
        dummy.position.set(c.x, c.y + off + 3.6, c.z); dummy.quaternion.identity(); dummy.rotation.set(sway, c.id, -sway); dummy.quaternion.setFromEuler(dummy.rotation); dummy.scale.set(1, 0.5 + 0.5 * clamp(k * 1.4, 0, 1), 1); chuteP.put();
      }
      if (c.flare > 0 && !c.open) {
        const off = dropOff(c); if (rnd() < dt * 22) puff(c.x + (rnd() - 0.5) * 0.3, c.y + off + 0.9, c.z + (rnd() - 0.5) * 0.3, 0.7, 3.6, 3.2, 1, 0.22, 0.14, 0.5 * clamp(c.flare / 2, 0, 1), (rnd() - 0.5) * 0.4, 3.4, (rnd() - 0.5) * 0.4, 0.2);
        vfx.sprite(c.x, c.y + off + 1, c.z, 1.1, 1.2, 0.15, 0.1);
      }
    }
  }

  // ---------- flammer og gass ----------
  function onFlame(e) {
    const a0 = Math.atan2(e.dz, e.dx), R = e.r;
    if (e.gas) {
      for (let i = 0; i < 6; i++) { const a = rnd() * TAU, s = R * (0.5 + rnd() * 0.5); puff(e.x, e.y - 0.4, e.z, 1.2, 4.2, 1.1, 0.42, 0.66, 0.16, 0.38, Math.cos(a) * s, 0.5 + rnd(), Math.sin(a) * s, 1.8); }
      for (let i = 0; i < 6; i++) { const a = rnd() * TAU, s = R * (0.4 + rnd() * 0.6); vfx.emit(e.x, e.y - 0.5, e.z, Math.cos(a) * s, rnd() * 2, Math.sin(a) * s, i % 2 ? '#b6ff6a' : '#6ec020', 0.45, 0.7, -0.5, 1.6); }
      if (rnd() < 0.3) vfx.ring(e.x, e.z, R, '#98d040', 0.5, { y: e.y - 1.2 });
      return;
    }
    const spread = Math.max(0.15, e.ang || 0.45), cols = ['#fff3c0', '#ffc050', '#ff7a2a', '#ff5a18'];
    for (let i = 0; i < 16; i++) {
      const a = a0 + (rnd() - 0.5) * spread * 1.6, s = R * (1.6 + rnd() * 1.3), c = cols[(rnd() * 4) | 0];
      vfx.emit(e.x + Math.cos(a0) * 0.8, e.y - 0.15, e.z + Math.sin(a0) * 0.8, Math.cos(a) * s, (rnd() - 0.4) * 1.6, Math.sin(a) * s, c, 1.25, 0.36 + rnd() * 0.12, -0.6, 3.2);
    }
    if (rnd() < 0.6) { const a = a0 + (rnd() - 0.5) * spread, s = R * 1.1; puff(e.x + Math.cos(a0) * 1.2, e.y, e.z + Math.sin(a0) * 1.2, 0.8, 3.4, 1.1, 0.16, 0.14, 0.13, 0.4, Math.cos(a) * s, 1.8 + rnd(), Math.sin(a) * s, 2.2); }
    flash(e.x + Math.cos(a0) * 1.0, e.y, e.z + Math.sin(a0) * 1.0, 2.6 + rnd() * 0.6, 0.12, 1.8, 0.8, 0.25);
    flash(e.x + Math.cos(a0) * R * 0.5, e.y - 0.3, e.z + Math.sin(a0) * R * 0.5, 4, 0.12, 0.5, 0.2, 0.05);
  }

  // ---------- hendelser ----------
  function event(e) {
    switch (e.k) {
      case 'smoke': addCloud(e); return true;
      case 'flame': onFlame(e); return true;
      case 'supply': {
        flash(e.x, e.y + 0.5, e.z, 6, 0.25, 0.9, 0.9, 1);
        for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + rnd(); puff(e.x, e.y + 0.2, e.z, 0.8, 3, 1, 0.6, 0.55, 0.45, 0.55, Math.cos(a) * 3.6, 0.5, Math.sin(a) * 3.6, 2); }
        vfx.ring(e.x, e.z, 3.2, '#ffe0a0', 0.4, { y: e.y }); for (let i = 0; i < 10; i++) { const a = rnd() * TAU, s = 2 + rnd() * 3; vfx.emit(e.x, e.y + 0.3, e.z, Math.cos(a) * s, 2 + rnd() * 3, Math.sin(a) * s, '#d8c8a0', 0.3, 0.6, 10, 1); }
        return true;
      }
      case 'beam': {
        if (e.glaive) { addBeam(e.x1, e.y1, e.z1, e.x2, e.y2, e.z2, 0.07, e.col || '#bfe8ff', 0.2, 0.9); flash(e.x2, e.y2, e.z2, 2.2, 0.15, 0.8, 1.2, 1.6); return true; }
        const hook = e.col === '#ffcf50'; addBeam(e.x1, e.y1, e.z1, e.x2, e.y2, e.z2, hook ? 0.05 : 0.08, e.col || '#ffe9b0', hook ? 0.3 : 0.22, 0);
        flash(e.x2, e.y2, e.z2, hook ? 1.8 : 3, 0.18, 1.4, 1.2, 0.8); flash(e.x1, e.y1, e.z1, 1.6, 0.08, 1.4, 1.2, 0.9);
        for (let i = 0; i < 5; i++) { const a = rnd() * TAU, s = 2 + rnd() * 4; vfx.emit(e.x2, e.y2, e.z2, Math.cos(a) * s, rnd() * 4, Math.sin(a) * s, '#ffe9b0', 0.25, 0.3, 10, 1); }
        return true;
      }
      case 'dash': {
        if (e.blink) {
          colFx.push({ x: e.x, y: e.y, z: e.z, rad: 0.75, life: 0.4, t: 0, hex: '#9ad8ff', core: '#ffffff', h: 7 }); flash(e.x, e.y + 1, e.z, 3.4, 0.2, 0.6, 1, 1.5);
          if (lastBlink && lastBlink.seq === seq) addBeam(lastBlink.x, lastBlink.y + 1.1, lastBlink.z, e.x, e.y + 1.1, e.z, 0.16, '#9ad8ff', 0.3, 0);
          lastBlink = { x: e.x, y: e.y, z: e.z, seq };
        } else { flash(e.x, e.y + 0.8, e.z, 2.4, 0.15, 0.8, 0.9, 1.1); for (let i = 0; i < 5; i++) puff(e.x + (rnd() - 0.5), e.y + 0.2, e.z + (rnd() - 0.5), 0.5, 1.8, 0.6, 0.62, 0.55, 0.45, 0.4, (rnd() - 0.5) * 3, 0.5, (rnd() - 0.5) * 3); }
        return false;
      }
      case 'nova': {
        const R = e.r;
        if (e.whirl) { for (let k = 0; k < 3; k++) vfx.ring(e.x, e.z, R * (0.5 + k * 0.25), '#cfe8ff', 0.25 + k * 0.08, { y: e.y + 0.6 + k * 0.5 }); for (let i = 0; i < 24; i++) { const a = i * TAU / 24 + rnd() * 0.3; puff(e.x + Math.cos(a) * 1, e.y + 0.4, e.z + Math.sin(a) * 1, 1.2, 3.6, 0.9, 0.7, 0.64, 0.54, 0.7, Math.cos(a) * R * 1.8, 0.5, Math.sin(a) * R * 1.8, 2.4); } for (let i = 0; i < 20; i++) { const a = rnd() * TAU, s = R * (0.6 + rnd() * 1.2); vfx.emit(e.x, e.y + 1, e.z, Math.cos(a) * s, rnd() * 2, Math.sin(a) * s, i % 2 ? '#cfe8ff' : '#ffffff', 0.35, 0.4, 0, 1.4); } }
        else {
          colFx.push({ x: e.x, y: e.y, z: e.z, rad: 1.1, life: 0.55, t: 0, hex: '#ffe9a0', core: '#ffffff', h: 16 }); flash(e.x, e.y + 1, e.z, R * 1.6, 0.3, 1.3, 1.1, 0.7);
          for (let i = 0; i < 18; i++) { const a = i * TAU / 18, s = R * 1.7; vfx.emit(e.x, e.y + 0.9, e.z, Math.cos(a) * s, 0.5, Math.sin(a) * s, i % 2 ? '#fff0c0' : '#ffd070', 0.5, 0.45, 0, 2); }
          vfx.ring(e.x, e.z, R * 0.7, '#fff0c0', 0.45, { y: e.y });
        }
        return false;
      }
      case 'slam': {
        const R = e.r;
        for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + rnd() * 0.2; puff(e.x + Math.cos(a), e.y + 0.3, e.z + Math.sin(a), 1.2, 4.2, 1.3, 0.5, 0.45, 0.38, 0.55, Math.cos(a) * R * 1.6, 0.8, Math.sin(a) * R * 1.6, 2.2); }
        for (let i = 0; i < 24; i++) { const a = rnd() * TAU, s = 3 + rnd() * R * 0.9; vfx.emit(e.x, e.y + 0.3, e.z, Math.cos(a) * s, 4 + rnd() * 7, Math.sin(a) * s, i % 3 ? '#8a7a60' : '#ffd070', 0.5, 0.7, 16, 0.8); }
        colFx.push({ x: e.x, y: e.y, z: e.z, rad: 1.2, life: 0.35, t: 0, hex: '#ffd070', core: '#ffffff', h: 9 }); flash(e.x, e.y + 0.8, e.z, R * 1.2, 0.25, 1.6, 1.1, 0.5);
        return false;
      }
      case 'acid': {
        for (let i = 0; i < 8; i++) { const a = rnd() * TAU, s = e.r * (0.3 + rnd() * 0.7); puff(e.x, e.y + 0.3, e.z, 0.8, 2.8, 0.9, 0.42, 0.6, 0.16, 0.45, Math.cos(a) * s, 1 + rnd(), Math.sin(a) * s, 1.8); }
        for (let i = 0; i < 20; i++) { const a = rnd() * TAU, s = 3 + rnd() * e.r; vfx.emit(e.x, e.y + 0.3, e.z, Math.cos(a) * s, 3 + rnd() * 6, Math.sin(a) * s, i % 2 ? '#b6ff6a' : '#6ec020', 0.4, 0.7, 16, 0.8); }
        flash(e.x, e.y + 0.6, e.z, e.r * 1.3, 0.25, 0.5, 1.1, 0.2);
        return false;
      }
      case 'dshot': {
        for (const st of turTrack.list) { const d = st.d; if (d && Math.abs(d.x - e.x) < 0.2 && Math.abs(d.z - e.z) < 0.2) { const u = st.g.userData; u.recoil = 1; u.flash = 0.06; break; } }
        return false;
      }
    }
    return false;
  }

  // ---------- spiller: hook-line, dash, slam, buff, rush ----------
  function playerFrame(G, dt, time) {
    const p = G.p; if (!p || p.dead) return; const cy = p.y + 1.1;
    if (p.hook) { const h = p.hook; seg(p.x, cy + 0.2, p.z, h.x, h.y, h.z, 0.045, '#d8d0b0', 0.9); seg(p.x, cy + 0.2, p.z, h.x, h.y, h.z, 0.14, '#ffcf50', 0.25); flash(h.x, h.y, h.z, 1.8, 0.05, 1.4, 1.1, 0.5); }
    if (p.dash) { const d = p.dash; for (let i = 1; i <= 4; i++) vfx.sprite(p.x - d.dx * i * 0.7, cy, p.z - d.dz * i * 0.7, 1.5 - i * 0.25, 0.5 / i, 0.7 / i, 1 / i); if (rnd() < dt * 45) puff(p.x - d.dx * 0.6, p.y + 0.2, p.z - d.dz * 0.6, 0.5, 1.5, 0.5, 0.62, 0.58, 0.5, 0.35, 0, 0.5, 0); }
    if (p.slam && !p.grounded) { for (let i = 1; i <= 5; i++) vfx.sprite(p.x, cy + i * 0.9, p.z, 1.5 - i * 0.2, 1.2 / i, 0.8 / i, 0.3 / i); if (rnd() < dt * 40) vfx.emit(p.x + (rnd() - 0.5), cy + 1, p.z + (rnd() - 0.5), 0, 6, 0, '#ffd070', 0.3, 0.3, 0, 1); }
    if (p.rush) {
      const sp = Math.hypot(p.vx, p.vz) || 1, bx = -p.vx / sp, bz = -p.vz / sp;
      if (rnd() < dt * 40) puff(p.x + bx * 0.5, p.y + 0.15, p.z + bz * 0.5, 0.8, 2.6, 0.7, 0.62, 0.55, 0.42, 0.45, bx * 2, 0.5, bz * 2);
      for (let i = 0; i < 3; i++) { const a = time * 14 + i * TAU / 3; vfx.sprite(p.x + Math.cos(a) * 0.9, p.y + 0.5, p.z + Math.sin(a) * 0.9, 0.6, 1.6, 0.7, 0.2); }
      if (rnd() < dt * 50) vfx.emit(p.x + bx * 0.4, p.y + 0.2, p.z + bz * 0.4, bx * 4 + (rnd() - 0.5) * 3, 2 + rnd() * 3, bz * 4 + (rnd() - 0.5) * 3, '#ffb04a', 0.3, 0.4, 14, 1);
    } else if (p.buffT > 0 && p.buffFx) {
      const c = new THREE.Color(p.buffFx);
      for (let i = 0; i < 2; i++) { const a = time * 5 + i * Math.PI, h = (time * 1.4 + i * 0.5) % 1; vfx.sprite(p.x + Math.cos(a) * 0.7, p.y + h * 2, p.z + Math.sin(a) * 0.7, 0.4, c.r * 1.3, c.g * 1.3, c.b * 1.3); }
      vfx.sprite(p.x, p.y + 1.0, p.z, 3.2 + Math.sin(time * 9) * 0.3, c.r * 0.28, c.g * 0.28, c.b * 0.28);
      if (rnd() < dt * 18) vfx.emit(p.x + (rnd() - 0.5) * 1.2, p.y + 0.1, p.z + (rnd() - 0.5) * 1.2, 0, 2.5, 0, p.buffFx, 0.3, 0.6, 0, 0.3);
    }
  }

  // ---------- prosjektiler med egen utforming ----------
  const _r = new THREE.Vector3(), _u = new THREE.Vector3();
  function proj(b, dt, time) {
    const sp = Math.hypot(b.vx, b.vy || 0, b.vz) || 1, nx = b.vx / sp, ny = (b.vy || 0) / sp, nz = b.vz / sp;
    camera.updateMatrixWorld(); _r.setFromMatrixColumn(camera.matrixWorld, 0); _u.setFromMatrixColumn(camera.matrixWorld, 1);
    switch (b.kind) {
      case 'rocket':
        dir(nx, ny, nz); dummy.position.set(b.x, b.y, b.z); dummy.scale.setScalar(1.05); rocketP.put();
        if (rnd() < dt * 70) puff(b.x - nx * 0.9, b.y - ny * 0.9, b.z - nz * 0.9, 0.4, 1.8, 0.9, 0.72, 0.72, 0.75, 0.4, 0, 0.2, 0);
        vfx.sprite(b.x - nx * 0.7, b.y - ny * 0.7, b.z - nz * 0.7, 1.5, 1.6, 0.8, 0.3); vfx.sprite(b.x - nx * 1.3, b.y - ny * 1.3, b.z - nz * 1.3, 0.9, 1.2, 0.5, 0.15);
        if (rnd() < dt * 40) vfx.emit(b.x - nx * 0.8, b.y - ny * 0.8, b.z - nz * 0.8, -nx * 3 + (rnd() - 0.5), -ny * 3 + (rnd() - 0.5), -nz * 3 + (rnd() - 0.5), '#ffb04a', 0.3, 0.3, 0, 1);
        return true;
      case 'grenade': {
        dummy.quaternion.identity(); dummy.rotation.set(time * 9 + b.x, time * 7 + b.z, 0); dummy.position.set(b.x, b.y, b.z); dummy.scale.setScalar(1.3); grenP.put();
        const bl = Math.sin(time * 22) > 0 ? 1 : 0.2; vfx.sprite(b.x, b.y + 0.2, b.z, 0.8, 1.4 * bl, 0.2 * bl, 0.1 * bl);
        return true;
      }
      case 'nano': {
        const R = 0.5 + b.r * 0.35;
        vfx.sprite(b.x, b.y, b.z, 3.4 + b.r * 0.4, 0.3, 0.9, 1.4);
        for (let i = 0; i < 6; i++) { const a = time * 8 + i * TAU / 6, rr = R * (0.8 + 0.25 * Math.sin(time * 5 + i)); vfx.sprite(b.x + (_r.x * Math.cos(a) + _u.x * Math.sin(a)) * rr, b.y + (_r.y * Math.cos(a) + _u.y * Math.sin(a)) * rr, b.z + (_r.z * Math.cos(a) + _u.z * Math.sin(a)) * rr, 0.45, 0.4, 1.2, 1.8); }
        if (rnd() < dt * 50) vfx.emit(b.x + (rnd() - 0.5) * R, b.y + (rnd() - 0.5) * R, b.z + (rnd() - 0.5) * R, -nx * 4, -ny * 4 + 1, -nz * 4, '#70e0ff', 0.28, 0.4, 0, 1);
        return false;
      }
      case 'tazer':
        for (let i = 0; i < 4; i++) { const a = rnd() * TAU, rr = 0.3 + rnd() * 0.7; vfx.sprite(b.x + (_r.x * Math.cos(a) + _u.x * Math.sin(a)) * rr, b.y + (_r.y * Math.cos(a) + _u.y * Math.sin(a)) * rr, b.z + (_r.z * Math.cos(a) + _u.z * Math.sin(a)) * rr, 0.3 + rnd() * 0.3, 1.2, 1.7, 2); }
        if (rnd() < dt * 30) vfx.emit(b.x, b.y, b.z, (rnd() - 0.5) * 6, (rnd() - 0.5) * 6, (rnd() - 0.5) * 6, '#bfe8ff', 0.3, 0.18, 0, 2);
        return false;
      case 'holy':
        for (let k = -5; k <= 5; k++) { const f = 1 - Math.abs(k) / 6, d = k * 0.28; vfx.sprite(b.x + _r.x * d, b.y + _r.y * d, b.z + _r.z * d, 0.6 * f + 0.15, 1.1 * f, 1.0 * f, 0.8 * f); vfx.sprite(b.x + _u.x * d * 0.8, b.y + _u.y * d * 0.8, b.z + _u.z * d * 0.8, 0.5 * f + 0.1, 0.9 * f, 0.85 * f, 0.7 * f); }
        if (rnd() < dt * 50) vfx.emit(b.x, b.y, b.z, -nx * 2 + (rnd() - 0.5) * 2, -ny * 2 + (rnd() - 0.5) * 2, -nz * 2 + (rnd() - 0.5) * 2, '#fff0c8', 0.26, 0.5, 0, 1);
        return false;
      case 'seed':
        if (rnd() < dt * 40) vfx.emit(b.x, b.y, b.z, (rnd() - 0.5) * 2, (rnd() - 0.5) * 2, (rnd() - 0.5) * 2, rnd() < 0.5 ? '#80ff80' : '#e0ff90', 0.3, 0.5, 4, 1);
        return false;
      case 'spit':
        if (rnd() < dt * 40) vfx.emit(b.x, b.y - 0.1, b.z, (rnd() - 0.5), -0.5, (rnd() - 0.5), '#98d040', 0.3, 0.5, 10, 0.5);
        if (rnd() < dt * 12) puff(b.x, b.y, b.z, 0.5, 1.6, 0.8, 0.42, 0.6, 0.18, 0.3);
        return false;
      default:
        if (rnd() < dt * 30) puff(b.x, b.y, b.z, 0.5, 1.5, 0.6, 0.2, 0.18, 0.17, 0.3, 0, 0.5, 0);
        return false;
    }
  }
  function begin() { for (const p of allPools) p.begin(); sn = 0; cn = 0; }

  // ---------- hovedløkke ----------
  function frame(G, dt, time) {
    dt = Math.min(dt, 0.1); seq++;
    if (G !== lastG) { lastG = G; puffs.length = 0; clouds.length = 0; ghosts.length = 0; colFx.length = 0; beams.length = 0; lastBlink = null; }
    // soner (+ kun visuelle ekko, f.eks. frysing som varer lenger enn selve skaden)
    zoneArr.length = 0;
    for (const z of G.zones) { if (z.vdur && !seenV.has(z)) { seenV.add(z); ghosts.push({ x: z.x, z: z.z, y: z.y, r: z.r, t: 0, dur: z.vdur, col: z.col, fx: z.fx, ghost: true }); } if (!z.vdur) zoneArr.push(z); }
    for (let i = ghosts.length - 1; i >= 0; i--) { const g = ghosts[i]; g.t += dt; if (g.t >= g.dur) ghosts.splice(i, 1); else zoneArr.push(g); }
    zoneTrack.run(zoneArr, zoneMk, (s, z) => zoneUpd(s, z, dt, time), zoneEnd);
    // kolonne-effekter fra slag
    for (let i = colFx.length - 1; i >= 0; i--) {
      const c = colFx[i]; c.t += dt; const k = c.t / c.life; if (k >= 1) { colFx.splice(i, 1); continue; }
      const rad = c.rad * (1 - k * 0.55), a = Math.pow(1 - k, 1.6);
      column(c.x, c.y, c.z, rad, c.h || 70, c.hex, 1.3 * a); column(c.x, c.y, c.z, rad * 0.4, c.h || 70, c.core, 1.6 * a);
    }
    updateFall(dt, time);
    minesFrame(G, time);
    domeTrack.run(G.domes, domeMk, (s, d) => domeUpd(s, d, dt, time, G), domeEnd);
    turTrack.run(G.drones.filter(d => d.type === 'turret'), turretMk, (s, d) => turretUpd(s, d, dt, time, G), turretEnd);
    chestsFrame(G, dt, time);
    cloudsFrame(dt, time);
    playerFrame(G, dt, time);
    for (let i = beams.length - 1; i >= 0; i--) { const b = beams[i]; b.t += dt; const k = b.t / b.life; if (k >= 1) { beams.splice(i, 1); continue; } const a = Math.pow(1 - k, 1.4); for (let j = 0; j < b.pts.length - 1; j++) { const A = b.pts[j], B = b.pts[j + 1]; seg(A[0], A[1], A[2], B[0], B[1], B[2], b.rad * 3.2, b.hex, 0.7 * a); seg(A[0], A[1], A[2], B[0], B[1], B[2], b.rad, '#ffffff', 1.6 * a); } }
    // persistente røykpuff
    for (let i = puffs.length - 1; i >= 0; i--) {
      const q = puffs[i]; q.t += dt; if (q.t >= q.life) { puffs[i] = puffs[puffs.length - 1]; puffs.pop(); continue; }
      const dr = Math.max(0, 1 - q.drag * dt); q.vx *= dr; q.vy *= dr; q.vz *= dr; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
      const k = q.t / q.life; drawPuff(q.x, q.y, q.z, q.s0 + (q.s1 - q.s0) * ease(k * 1.4), q.r, q.g, q.b, q.a * Math.min(1, k * 10) * Math.pow(1 - k, 1.3));
    }
    for (let i = flashes.length - 1; i >= 0; i--) { const f = flashes[i]; f.t += dt; if (f.t >= f.life) { flashes.splice(i, 1); continue; } const k = 1 - f.t / f.life; vfx.sprite(f.x, f.y, f.z, f.size * (0.6 + 0.4 * k), f.r * k, f.g * k, f.b * k); }
    for (const p of allPools) p.end();
    smokeMesh.count = sn; smokeMesh.instanceMatrix.needsUpdate = true; smokeAttr.needsUpdate = true;
    for (let i = cn; i < colMeshes.length; i++) colMeshes[i].visible = false;
  }

  return { begin, frame, event, proj, dropOff };
}

function tracker() {
  const map = new WeakMap(), list = [];
  return {
    list,
    run(arr, mk, upd, end) {
      for (const o of arr) { let s = map.get(o); if (!s) { s = mk(o); s.o = o; map.set(o, s); list.push(s); } s.seen = true; upd(s, o); }
      for (let i = list.length - 1; i >= 0; i--) { const s = list[i]; if (!s.seen) { end(s, s.o); list.splice(i, 1); } else s.seen = false; }
    },
  };
}
