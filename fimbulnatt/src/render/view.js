// Tegning: three.js. Leser spilltilstand fra sim, endrer den aldri.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ENEMIES, WORLD_R } from '../data/defs.js';
import { rngMake, clamp } from '../core/util.js';

const TAU = Math.PI * 2;
const dummy = new THREE.Object3D();
const col = new THREE.Color();

// ---------- støy / terreng ----------
function hash2(ix, iz) { let h = (ix * 374761393 + iz * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, z) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
export function H(x, z) {
  const r = Math.hypot(x, z), f = clamp((r - 3) / 14, 0, 1);
  return ((vnoise(x * 0.045, z * 0.045) - 0.5) * 3.2 + (vnoise(x * 0.14, z * 0.14) - 0.5) * 0.7) * f * f * (3 - 2 * f);
}

// ---------- modeller ----------
export async function loadModels(base, manifest) {
  const loader = new GLTFLoader(), out = {};
  const ids = Object.keys(manifest.models || {});
  await Promise.all(ids.map(id => new Promise(res => {
    const to = setTimeout(() => res(), 9000);
    loader.load(base + manifest.models[id], g => { clearTimeout(to); out[id] = g.scene; res(); }, undefined, () => { clearTimeout(to); res(); });
  })));
  return out;
}

function mergedGeo(root) {
  root.updateMatrixWorld(true);
  const geos = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    const n = g.attributes.position.count, arr = new Float32Array(n * 3);
    const c = m.color || new THREE.Color(1, 1, 1), em = m.emissive, ei = m.emissiveIntensity || 1;
    const er = em ? em.r * ei : 0, eg = em ? em.g * ei : 0, eb = em ? em.b * ei : 0;
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r + er * 1.5; arr[i * 3 + 1] = c.g + eg * 1.5; arr[i * 3 + 2] = c.b + eb * 1.5; }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    geos.push(g.index ? g.toNonIndexed() : g);
  });
  return geos.length ? mergeGeometries(geos) : null;
}

// første mesh med eget (teksturert) materiale, bakt til verdensrom
function texturedPart(root) {
  if (!root) return null; root.updateMatrixWorld(true); let r = null;
  root.traverse(o => { if (!r && o.isMesh) { const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); if (!g.attributes.normal) g.computeVertexNormals(); g.computeBoundingBox(); const m = Array.isArray(o.material) ? o.material[0] : o.material; r = { geo: g, mat: m }; } });
  return r;
}
// tregeometri med vertexfarger, uten UV
function colorGeo(root) {
  if (!root) return null; root.updateMatrixWorld(true); const geos = [];
  root.traverse(o => { if (!o.isMesh) return; let g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); if (g.index) g = g.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position.count; if (!g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    else if (g.attributes.color.itemSize === 4) { const c4 = g.attributes.color, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c4.getX(i); a[i * 3 + 1] = c4.getY(i); a[i * 3 + 2] = c4.getZ(i); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); geos.push(g); });
  if (!geos.length) return null; const g = mergeGeometries(geos); g.computeBoundingBox(); return g;
}

function fallbackGeo(hex, h) {
  const g = new THREE.CylinderGeometry(0.4, 0.5, h, 6); g.translate(0, h / 2, 0);
  const c = new THREE.Color(hex); const n = g.attributes.position.count, arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3)); return g.toNonIndexed();
}

function findNode(root, name) { let f = null; const re = new RegExp('^' + name + '(\\.\\d+)?$'); root.traverse(o => { if (!f && re.test(o.name)) f = o; }); return f; }

function sectorGeo(arc, seg = 24) {
  const pos = [0, 0, 0];
  for (let i = 0; i <= seg; i++) { const a = -arc / 2 + arc * i / seg; pos.push(Math.cos(a), 0, Math.sin(a)); }
  const idx = []; for (let i = 1; i <= seg; i++) idx.push(0, i + 1, i);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}

export function createView(canvas, models) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1018);
  scene.fog = new THREE.FogExp2(0x0a1018, 0.016);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 220);
  const hemi = new THREE.HemisphereLight(0x9fb4d8, 0x22301f, 0.95); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xb8c8ff, 1.9); const moonOff = new THREE.Vector3(-18, 30, 14); moon.position.copy(moonOff); scene.add(moon); scene.add(moon.target);
  { const small = Math.min(innerWidth, innerHeight) < 600; moon.castShadow = true; moon.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); const sc = moon.shadow.camera; sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 90; moon.shadow.bias = -0.0005; moon.shadow.normalBias = 0.05; }
  const torch = new THREE.PointLight(0xffa860, 4, 12, 2); scene.add(torch);

  // terreng (Poly Haven forrest_ground_01, CC0)
  const SEG = 150, SIZE = (WORLD_R + 40) * 2;
  const tg = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); tg.rotateX(-Math.PI / 2);
  { const p = tg.attributes.position, n = p.count, cs = new Float32Array(n * 3), c = new THREE.Color(), uv = tg.attributes.uv, REP = 7;
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), z = p.getZ(i), h = H(x, z); p.setY(i, h); uv.setXY(i, x / REP, z / REP);
      const n1 = vnoise(x * 0.09 + 50, z * 0.09), n2 = vnoise(x * 0.4, z * 0.4), r = Math.hypot(x, z);
      c.setRGB(0.6 + n2 * 0.16, 0.66 + n1 * 0.12, 0.86 + n2 * 0.1); // kald tone over teksturen
      if (n1 > 0.6) c.lerp(new THREE.Color(1.5, 1.6, 1.8), clamp((n1 - 0.6) * 3.2, 0, 0.75)); // snøflekker
      if (h > 0.8) c.lerp(new THREE.Color(0.9, 0.9, 1), 0.3);
      if (r > WORLD_R) c.multiplyScalar(0.55);
      cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b;
    }
    tg.setAttribute('color', new THREE.BufferAttribute(cs, 3)); tg.computeVertexNormals(); }
  const tl = new THREE.TextureLoader(), TB = 'fimbulnatt/assets/tex/';
  const ltex = (f, srgb) => { const t = tl.load(TB + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const tmat = new THREE.MeshStandardMaterial({ vertexColors: true, map: ltex('fg_diff.jpg', true), normalMap: ltex('fg_nor_gl.jpg'), roughnessMap: ltex('fg_rough.jpg'), roughness: 1, metalness: 0 });
  const terrain = new THREE.Mesh(tg, tmat); terrain.receiveShadow = true; scene.add(terrain);

  // enemyer (instansiert)
  const etypes = {};
  for (const id in ENEMIES) {
    const d = ENEMIES[id]; const src = models[id];
    let geo = src ? mergedGeo(src) : null; if (!geo) geo = fallbackGeo(d.col, 1.3);
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.05 }), 520);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(520 * 3).fill(1), 3);
    mesh.frustumCulled = false; mesh.castShadow = true; mesh.count = 0; scene.add(mesh); etypes[id] = { mesh, n: 0 };
  }
  const specials = new Map();
  function makeSpecial(e) {
    const key = e.model, src = models[key];
    let o;
    if (src) { o = src.clone(true); o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); if (e.chief) m.material.color.multiplyScalar(0.8).lerp(new THREE.Color(0.5, 0.1, 0.05), 0.25); } }); }
    else { o = new THREE.Mesh(fallbackGeo(e.boss ? '#5a2a50' : '#7a3a2a', 2.2), new THREE.MeshLambertMaterial({ vertexColors: true })); }
    o.traverse(m => { if (m.isMesh) m.castShadow = true; }); const g = new THREE.Group(); g.add(o); g.userData.inner = o; scene.add(g); return g;
  }

  // trær og stein
  const treeGeos = ['tree_a', 'tree_b', 'tree_c'].map(k => colorGeo(models[k]));
  const solidGeo = (() => {
    const t = new THREE.CylinderGeometry(0.14, 0.22, 1.4, 5); t.translate(0, 0.7, 0);
    const f1 = new THREE.ConeGeometry(1.15, 2.2, 6); f1.translate(0, 2.0, 0);
    const f2 = new THREE.ConeGeometry(0.85, 1.9, 6); f2.translate(0, 3.1, 0);
    const f3 = new THREE.ConeGeometry(0.5, 1.4, 6); f3.translate(0, 4.0, 0);
    const parts = [[t, [0.2, 0.12, 0.07]], [f1, [0.06, 0.2, 0.12]], [f2, [0.07, 0.24, 0.14]], [f3, [0.1, 0.28, 0.16]]].map(([g, c]) => { g = g.toNonIndexed(); g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; });
    return mergeGeometries(parts);
  })();
  const treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
  const phPart = id => { const q = texturedPart(models[id]); if (!q) return null; const m = q.mat.clone(); m.color.multiply(new THREE.Color(0.8, 0.9, 1.05)); const b = q.geo.boundingBox, sz = new THREE.Vector3(); b.getSize(sz); return { geo: q.geo, mat: m, size: Math.max(sz.x, sz.y, sz.z), h: sz.y }; };
  const phRock = phPart('ph_boulder'), phStump = phPart('ph_stump'), phLog = phPart('ph_log');
  let worldMeshes = [];
  function buildWorld(G) {
    for (const m of worldMeshes) scene.remove(m); worldMeshes = [];
    const add = m => { m.castShadow = true; m.receiveShadow = true; scene.add(m); worldMeshes.push(m); return m; };
    const rr = rngMake(G.seed + 7);
    // trær: tre varianter
    const groups = [[], [], []]; G.trees.forEach(t => groups[(t.k | 0) % 3].push(t));
    groups.forEach((arr, v) => {
      const geo = treeGeos[v] || solidGeo, real = !!treeGeos[v];
      const im = new THREE.InstancedMesh(geo, treeMat, Math.max(1, arr.length)); im.count = arr.length;
      arr.forEach((t, i) => { dummy.position.set(t.x, H(t.x, t.z) - 0.1, t.z); dummy.rotation.set(0, rr() * TAU, 0); const s = real ? t.s * 0.7 : t.s * 0.9; dummy.scale.set(s, s * (0.9 + rr() * 0.3), s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.setHSL(0.33 + (rr() - 0.5) * 0.06, 0.15, 0.85 + rr() * 0.25); im.setColorAt(i, col); });
      add(im);
    });
    // steiner (fotoskannet Poly Haven-bolder)
    if (phRock) {
      const im = new THREE.InstancedMesh(phRock.geo, phRock.mat, G.rocks.length);
      G.rocks.forEach((t, i) => { const s = t.r * 2.2 / phRock.size; dummy.position.set(t.x, H(t.x, t.z) - 0.1, t.z); dummy.rotation.set(0, rr() * TAU, 0); dummy.scale.set(s * (0.9 + rr() * 0.3), s * (0.8 + rr() * 0.3), s * (0.9 + rr() * 0.3)); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
      add(im);
    } else {
      const rg = new THREE.DodecahedronGeometry(1, 0); const n = rg.attributes.position.count; rg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(0.28), 3));
      const im = new THREE.InstancedMesh(rg, new THREE.MeshLambertMaterial({ vertexColors: true }), G.rocks.length);
      G.rocks.forEach((t, i) => { dummy.position.set(t.x, H(t.x, t.z) + t.r * 0.25, t.z); dummy.rotation.set(rr() * 3, rr() * 3, rr() * 3); dummy.scale.set(t.r * 1.05, t.r * 0.8, t.r * 1.05); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
      add(im);
    }
    // stubber og fallne stammer, spredt ved enkelte trær (kun pynt)
    const scatter = (part, every, off, scl, tilt) => { if (!part) return; const pts = G.trees.filter((_, i) => i % every === off); const im = new THREE.InstancedMesh(part.geo, part.mat, Math.max(1, pts.length)); im.count = pts.length;
      pts.forEach((t, i) => { const a = rr() * TAU, d = 2 + rr() * 2, x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d, s = scl * (0.8 + rr() * 0.5) / part.size; dummy.position.set(x, H(x, z) - 0.05, z); dummy.rotation.set(0, rr() * TAU, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); add(im); };
    scatter(phStump, 9, 3, 1.1, 0); scatter(phLog, 14, 5, 3.4, 0);
  }

  // hjelte
  let hero = null, rig = {}, heroId = null;
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45, depthWrite: false })); blob.rotation.x = -Math.PI / 2; scene.add(blob);
  function setHero(id) {
    if (hero) scene.remove(hero);
    heroId = id; const src = models[id];
    if (src) { hero = new THREE.Group(); const inner = src.clone(true); hero.add(inner); rig = { legL: findNode(inner, 'leg_L'), legR: findNode(inner, 'leg_R'), armL: findNode(inner, 'arm_L'), armR: findNode(inner, 'arm_R'), body: findNode(inner, 'body'), head: findNode(inner, 'head'), weapon: findNode(inner, 'weapon') }; }
    else { hero = new THREE.Group(); const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.9, 4, 8), new THREE.MeshLambertMaterial({ color: id === 'eirik' ? 0x3f6a47 : 0x3b5f8f })); m.position.y = 0.8; hero.add(m); rig = {}; }
    hero.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(hero);
  }

  // dekaler
  const matDecal = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const gCircle = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
  const gRing = new THREE.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2);
  const gLine = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0.5, 0, 0);
  const sectors = new Map(); const sec = arc => { const k = Math.round(arc * 20); if (!sectors.has(k)) sectors.set(k, sectorGeo(k / 20)); return sectors.get(k); };
  const teles = new Map();
  function teleObj(t) {
    let o = teles.get(t.id); if (o) return o;
    const geo = t.shape === 'circle' ? gCircle : t.shape === 'cone' ? sec(t.arc) : gLine;
    const c = t.dmg > 0 ? 0xff3b2f : 0xffa23c;
    const outer = new THREE.Mesh(geo, matDecal(c, 0.2)), inner = new THREE.Mesh(geo, matDecal(c, 0.4));
    const edge = t.shape === 'circle' ? new THREE.Mesh(gRing, matDecal(c, 0.9)) : null;
    outer.renderOrder = 4; inner.renderOrder = 5; scene.add(outer); scene.add(inner); if (edge) { edge.renderOrder = 6; scene.add(edge); }
    o = { outer, inner, edge }; teles.set(t.id, o); return o;
  }
  const fxs = [];
  function addFx(kind, x, z, o) { const m = new THREE.Mesh(kind === 'ring' ? gRing : kind === 'sector' ? sec(o.arc) : new THREE.CylinderGeometry(0.2, 0.2, 14, 6), matDecal(new THREE.Color(o.col), 0.8)); m.renderOrder = 7; scene.add(m); fxs.push({ m, kind, x, z, o, t: 0, life: o.life || 0.25 }); }

  // prosjektiler, edelstener, partikler
  const projGeo = new THREE.SphereGeometry(1, 6, 4);
  const projMesh = new THREE.InstancedMesh(projGeo, new THREE.MeshBasicMaterial(), 700); projMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(700 * 3).fill(1), 3); projMesh.frustumCulled = false; scene.add(projMesh);
  const eprojMesh = new THREE.InstancedMesh(projGeo, new THREE.MeshBasicMaterial({ color: 0xff4bd8 }), 260); eprojMesh.frustumCulled = false; scene.add(eprojMesh);
  const orbMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: 0xff9a3c }), 40); orbMesh.frustumCulled = false; scene.add(orbMesh);
  const gemMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial(), 340); gemMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(340 * 3).fill(1), 3); gemMesh.frustumCulled = false; scene.add(gemMesh);
  const pickMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.25, 8, 6), new THREE.MeshBasicMaterial(), 80); pickMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(80 * 3).fill(1), 3); pickMesh.frustumCulled = false; scene.add(pickMesh);
  const partMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), 800); partMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(800 * 3).fill(1), 3); partMesh.frustumCulled = false; scene.add(partMesh);
  const parts = [];
  function burst(x, y, z, n, hex, spd = 4, size = 0.12, life = 0.5, up = 3) { for (let i = 0; i < n && parts.length < 800; i++) { const a = Math.random() * TAU, s = spd * (0.4 + Math.random()); parts.push({ x, y, z, vx: Math.cos(a) * s, vy: up * (0.4 + Math.random()), vz: Math.sin(a) * s, t: 0, life: life * (0.6 + Math.random() * 0.8), size, c: new THREE.Color(hex) }); } }
  const trapMeshes = []; const chestMeshes = [];
  const trapGeo = new THREE.TorusGeometry(0.55, 0.1, 5, 10).rotateX(Math.PI / 2);

  // varde
  const varde = new THREE.Group();
  { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 2.4, 6), new THREE.MeshLambertMaterial({ color: 0x4a4e58, flatShading: true })); st.position.y = 1.2; varde.add(st);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.8, 6), new THREE.MeshBasicMaterial({ color: 0xff8a3c })); fl.position.y = 3.3; fl.name = 'flame'; varde.add(fl);
    const pl = new THREE.PointLight(0xff8a3c, 0, 30, 1.5); pl.position.y = 3.2; pl.name = 'light'; varde.add(pl); }
  varde.visible = false; scene.add(varde);
  const vRing = new THREE.Mesh(gRing, matDecal(0xffa23c, 0.5)); vRing.renderOrder = 3; vRing.scale.setScalar(14); vRing.visible = false; scene.add(vRing);
  const vProg = new THREE.Mesh(new THREE.RingGeometry(0.0, 1, 48, 1, 0, TAU).rotateX(-Math.PI / 2), matDecal(0xffd86a, 0.12)); vProg.renderOrder = 2; vProg.visible = false; scene.add(vProg);

  // damagenumre (2D)
  const ov = document.getElementById('ov'), octx = ov.getContext('2d');
  const nums = [];
  const V = { renderer, scene, camera, H, setHero, buildWorld, nums, shake: 0, swing: 0, dashFx: 0, camPos: new THREE.Vector3(), models };
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
  V.screenToGround = (mx, my) => { ndc.set(mx / innerWidth * 2 - 1, -(my / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, z: hit.z } : null; };
  V.project = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, behind: v.z > 1 }; };
  V.resize = () => {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 62 : 50; camera.updateProjectionMatrix();
    const dpr = Math.min(devicePixelRatio || 1, 2); ov.width = w * dpr; ov.height = h * dpr; ov.style.width = w + 'px'; ov.style.height = h + 'px'; octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  V.resize();

  const gemCol = v => v >= 10 ? [1, 0.82, 0.3] : v >= 3 ? [0.3, 0.95, 0.85] : [0.35, 0.65, 1];
  let time = 0;

  V.render = function (G, dt, settings) {
    time += dt; const p = G.p; const hh = H(p.x, p.z);
    // hendelser
    for (const e of G.ev) {
      switch (e.k) {
        case 'dmg': if (settings.dmgNums && nums.length < 70) nums.push({ x: e.x, z: e.z, y: 1.6, v: e.v, crit: e.crit, t: 0, ox: (Math.random() - 0.5) * 0.8 }); burst(e.x, H(e.x, e.z) + 0.9, e.z, e.crit ? 5 : 2, e.crit ? 0xffe066 : 0xffffff, 3, 0.1, 0.35); break;
        case 'kill': burst(e.x, H(e.x, e.z) + 0.6, e.z, e.big ? 22 : 7, e.big ? 0xff7a3c : 0xc9d6df, e.big ? 7 : 4, e.big ? 0.2 : 0.13, 0.6); break;
        case 'arc': addFx('sector', e.x, e.z, { arc: e.arc, a: e.a, r: e.range, col: e.col, life: 0.22 }); V.swing = 0.25; break;
        case 'ring': addFx('ring', e.x, e.z, { r: e.r, col: e.col, life: e.life || 0.4 }); break;
        case 'bolt': addFx('bolt', e.x, e.z, { r: e.r, col: e.col, life: 0.25 }); addFx('ring', e.x, e.z, { r: e.r, col: e.col, life: 0.3 }); burst(e.x, H(e.x, e.z) + 0.3, e.z, 8, 0xfff08a, 5, 0.12, 0.4); break;
        case 'boom': addFx('ring', e.x, e.z, { r: e.r, col: '#ff6a3c', life: 0.35 }); burst(e.x, H(e.x, e.z) + 0.4, e.z, 18, 0xff8a3c, 6, 0.18, 0.6, 5); V.shake = Math.max(V.shake, 0.25); break;
        case 'hurt': V.shake = Math.max(V.shake, 0.3); burst(p.x, hh + 1, p.z, 8, 0xff4040, 4, 0.12, 0.5); break;
        case 'dash': burst(e.x, H(e.x, e.z) + 0.3, e.z, 10, 0xbfd8ff, 3, 0.1, 0.4, 1); break;
        case 'shake': V.shake = Math.max(V.shake, e.v); break;
      }
    }
    // kamera
    const sh = settings.shake ? V.shake : 0; V.shake = Math.max(0, V.shake - dt * 1.6);
    const tx = p.x, tz = p.z, ty = hh;
    V.camPos.lerp(new THREE.Vector3(tx, ty, tz), 1 - Math.pow(0.0005, dt));
    const pitch = 57 * Math.PI / 180, dist = camera.fov > 55 ? 24 : 20;
    camera.position.set(V.camPos.x + (Math.random() - 0.5) * sh, V.camPos.y + Math.sin(pitch) * dist + (Math.random() - 0.5) * sh, V.camPos.z + Math.cos(pitch) * dist);
    camera.lookAt(V.camPos.x, V.camPos.y + 0.6, V.camPos.z);
    torch.position.set(p.x, hh + 3.2, p.z);
    moon.target.position.set(p.x, hh, p.z); moon.position.set(p.x + moonOff.x, hh + moonOff.y, p.z + moonOff.z);
    // hjelte
    if (hero) {
      hero.position.set(p.x, hh + p.jy, p.z); hero.scale.setScalar(1.25);
      const fa = Math.atan2(G.aim.x, G.aim.z); let dy = fa - hero.rotation.y; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU; hero.rotation.y += dy * Math.min(1, dt * 14);
      const sw = p.moving ? Math.sin(time * 11) * 0.8 : 0;
      if (rig.legL) { rig.legL.rotation.x = sw; rig.legR.rotation.x = -sw; }
      if (rig.armL) rig.armL.rotation.x = -sw * 0.7;
      if (rig.armR) { V.swing = Math.max(0, V.swing - dt); const s = V.swing > 0 ? Math.sin((1 - V.swing / 0.25) * Math.PI) * -1.6 : 0; rig.armR.rotation.x = sw * 0.7 + s; if (rig.weapon && heroId === 'eirik') rig.weapon.rotation.x = 0; }
      hero.rotation.x = p.dashT > 0 ? 0.5 : 0;
      hero.visible = true;
    }
    blob.position.set(p.x, hh + 0.05, p.z); blob.scale.setScalar(1 - Math.min(0.5, p.jy * 0.25));
    // fiender
    for (const k in etypes) etypes[k].n = 0;
    const seen = new Set();
    for (const e of G.enemies) {
      const h = H(e.x, e.z);
      if (e.elite || e.boss) {
        let g = specials.get(e.id); if (!g) { g = makeSpecial(e); specials.set(e.id, g); }
        seen.add(e.id); g.position.set(e.x, h, e.z); g.rotation.y = e.face; const sc = e.scale; g.scale.setScalar(sc);
        g.userData.inner.rotation.z = Math.sin(time * 6) * 0.03;
        g.userData.inner.traverse(m => { if (m.isMesh && m.material.emissive) m.material.emissive.setScalar(e.flash > 0 ? 0.6 : 0); });
        continue;
      }
      const T = etypes[e.type]; if (!T || T.n >= 520) continue;
      const i = T.n++;
      const hop = e.type === 'myling' || e.type === 'rotesopp' ? Math.abs(Math.sin(time * 9 + e.phase)) * 0.12 : 0;
      dummy.position.set(e.x, h + hop, e.z); dummy.rotation.set(0, e.face, Math.sin(time * 7 + e.phase) * 0.06);
      const sq = e.flash > 0 ? 1.12 : 1; dummy.scale.set(e.scale * sq, e.scale * (e.st === 'wind' || e.st === 'fuse' ? 0.9 + Math.sin(time * 40) * 0.08 : sq), e.scale * sq); dummy.updateMatrix();
      T.mesh.setMatrixAt(i, dummy.matrix);
      if (e.flash > 0) col.setRGB(3, 3, 3); else if (e.burn > 0) col.setRGB(1.8, 0.9, 0.4); else if (e.frost > 0) col.setRGB(0.6, 0.95, 1.6); else if (e.mark > 0) col.setRGB(1.5, 0.6, 0.6); else col.setRGB(1, 1, 1);
      T.mesh.setColorAt(i, col);
    }
    for (const k in etypes) { const T = etypes[k]; T.mesh.count = T.n; T.mesh.instanceMatrix.needsUpdate = true; if (T.mesh.instanceColor) T.mesh.instanceColor.needsUpdate = true; }
    for (const [id, g] of specials) if (!seen.has(id)) { scene.remove(g); specials.delete(id); }
    // prosjektiler
    let n = 0;
    for (const b of G.projs) { if (n >= 700) break; const h = H(b.x, b.z) + 0.9; const ang = Math.atan2(b.vx, b.vz); dummy.position.set(b.x, h, b.z); dummy.rotation.set(0, ang, 0);
      if (b.kind === 'arrow') dummy.scale.set(0.07, 0.07, 0.6); else if (b.kind === 'knife') dummy.scale.set(0.05, 0.03, 0.35); else if (b.kind === 'frost') dummy.scale.setScalar(0.38); else if (b.kind === 'ravn') dummy.scale.set(0.2, 0.14, 0.4); else dummy.scale.set(0.15, 0.1, 0.9);
      if (b.kind === 'wave') dummy.scale.set(1.3, 0.08, 0.2);
      dummy.updateMatrix(); projMesh.setMatrixAt(n, dummy.matrix); col.set(b.col); projMesh.setColorAt(n, col); n++; }
    projMesh.count = n; projMesh.instanceMatrix.needsUpdate = true; if (projMesh.instanceColor) projMesh.instanceColor.needsUpdate = true;
    n = 0; for (const b of G.eprojs) { if (n >= 260) break; dummy.position.set(b.x, H(b.x, b.z) + 0.9, b.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(0.28 + Math.sin(time * 20 + n) * 0.04); dummy.updateMatrix(); eprojMesh.setMatrixAt(n++, dummy.matrix); } eprojMesh.count = n; eprojMesh.instanceMatrix.needsUpdate = true;
    n = 0; for (const w of G.weapons) if (w.orbs) for (const o of w.orbs) { if (n >= 40) break; dummy.position.set(o.x, H(o.x, o.z) + 0.9, o.z); dummy.rotation.set(time * 3, time * 2, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); orbMesh.setMatrixAt(n++, dummy.matrix); } orbMesh.count = n; orbMesh.instanceMatrix.needsUpdate = true;
    n = 0; for (const g of G.gems) { if (n >= 340) break; dummy.position.set(g.x, H(g.x, g.z) + 0.45 + Math.sin(time * 4 + g.x) * 0.08, g.z); dummy.rotation.set(0, time * 2 + g.x, 0); dummy.scale.setScalar(g.v >= 10 ? 1.5 : g.v >= 3 ? 1.2 : 1); dummy.updateMatrix(); gemMesh.setMatrixAt(n, dummy.matrix); const c = gemCol(g.v); col.setRGB(c[0], c[1], c[2]); gemMesh.setColorAt(n, col); n++; }
    gemMesh.count = n; gemMesh.instanceMatrix.needsUpdate = true; if (gemMesh.instanceColor) gemMesh.instanceColor.needsUpdate = true;
    n = 0; let ci = 0;
    for (const k of G.pickups) {
      if (k.kind === 'chest') { let m = chestMeshes[ci]; if (!m) { m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 0.8), new THREE.MeshLambertMaterial({ color: 0x8a5a2a, emissive: 0x553300 })); chestMeshes.push(m); scene.add(m); } m.visible = true; m.position.set(k.x, H(k.x, k.z) + 0.5 + Math.sin(time * 3) * 0.1, k.z); m.rotation.y = time; ci++; continue; }
      if (n >= 80) continue; dummy.position.set(k.x, H(k.x, k.z) + 0.5 + Math.sin(time * 5 + k.x) * 0.1, k.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(k.kind === 'heal' ? 1.3 : 0.8); dummy.updateMatrix(); pickMesh.setMatrixAt(n, dummy.matrix); if (k.kind === 'heal') col.setRGB(1, 0.25, 0.3); else col.setRGB(1, 0.85, 0.35); pickMesh.setColorAt(n, col); n++;
    }
    for (let i = ci; i < chestMeshes.length; i++) chestMeshes[i].visible = false;
    pickMesh.count = n; pickMesh.instanceMatrix.needsUpdate = true; if (pickMesh.instanceColor) pickMesh.instanceColor.needsUpdate = true;
    // feller
    G.traps.forEach((t, i) => { let m = trapMeshes[i]; if (!m) { m = new THREE.Mesh(trapGeo, new THREE.MeshLambertMaterial({ color: 0x9a9488 })); trapMeshes.push(m); scene.add(m); } m.visible = true; m.position.set(t.x, H(t.x, t.z) + 0.1, t.z); m.scale.setScalar(t.r / 0.55 * 0.8); });
    for (let i = G.traps.length; i < trapMeshes.length; i++) trapMeshes[i].visible = false;
    // telegrafer
    const live = new Set();
    for (const t of G.tele) {
      live.add(t.id); const o = teleObj(t); const pr = clamp(t.t / t.dur, 0, 1); const y = H(t.x, t.z) + 0.15;
      for (const m of [o.outer, o.inner]) { m.position.set(t.x, y, t.z); }
      if (t.shape === 'circle') { o.outer.scale.set(t.r, 1, t.r); o.inner.scale.set(t.r * pr, 1, t.r * pr); o.edge.position.set(t.x, y, t.z); o.edge.scale.set(t.r, 1, t.r); }
      else if (t.shape === 'cone') { o.outer.rotation.y = o.inner.rotation.y = -t.ang; o.outer.scale.set(t.r, 1, t.r); o.inner.scale.set(t.r * pr, 1, t.r * pr); }
      else { o.outer.rotation.y = o.inner.rotation.y = -t.ang; o.outer.scale.set(t.len, 1, t.w); o.inner.scale.set(t.len * pr, 1, t.w); }
      o.inner.material.opacity = 0.25 + 0.3 * pr;
    }
    for (const [id, o] of teles) if (!live.has(id)) { scene.remove(o.outer); scene.remove(o.inner); if (o.edge) scene.remove(o.edge); o.outer.material.dispose(); o.inner.material.dispose(); teles.delete(id); }
    // varde
    const v = G.varde;
    varde.visible = v.state !== 'hidden'; vRing.visible = v.state === 'charging' || v.state === 'idle';
    if (varde.visible) {
      varde.position.set(v.x, H(v.x, v.z), v.z); const lit = v.state === 'charging' || v.state === 'boss';
      const fl = varde.getObjectByName('flame'), li = varde.getObjectByName('light'); fl.visible = lit; li.intensity = lit ? 60 + Math.sin(time * 12) * 12 : 0; fl.scale.set(1 + Math.sin(time * 14) * 0.1, 1 + Math.sin(time * 11) * 0.2, 1);
      vRing.position.set(v.x, H(v.x, v.z) + 0.12, v.z); vRing.scale.setScalar(v.state === 'charging' ? 14 : 3.2); vRing.material.opacity = v.state === 'charging' ? (v.inside ? 0.6 : 0.25) : 0.35;
      vProg.visible = v.state === 'charging'; if (vProg.visible) { vProg.position.set(v.x, H(v.x, v.z) + 0.1, v.z); vProg.scale.setScalar(14 * clamp(v.charge / 60, 0, 1)); }
    } else vProg.visible = false;
    // fx
    for (let i = fxs.length - 1; i >= 0; i--) {
      const f = fxs[i]; f.t += dt; const k = f.t / f.life, y = H(f.x, f.z) + 0.2;
      if (k >= 1) { scene.remove(f.m); f.m.material.dispose(); if (f.kind === 'bolt') f.m.geometry.dispose(); fxs.splice(i, 1); continue; }
      f.m.material.opacity = 0.8 * (1 - k);
      if (f.kind === 'sector') { f.m.position.set(f.x, y, f.z); f.m.rotation.y = -f.o.a; f.m.scale.set(f.o.r, 1, f.o.r); }
      else if (f.kind === 'ring') { f.m.position.set(f.x, y, f.z); const s = f.o.r * (0.3 + 0.7 * k); f.m.scale.set(s, 1, s); }
      else { f.m.position.set(f.x, y + 7, f.z); f.m.scale.set(1 - k * 0.5, 1, 1 - k * 0.5); }
    }
    // partikler
    n = 0;
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i]; q.t += dt; if (q.t >= q.life) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
      q.vy -= 14 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const gy = H(q.x, q.z) + 0.05; if (q.y < gy) { q.y = gy; q.vy *= -0.3; q.vx *= 0.7; q.vz *= 0.7; }
    }
    for (const q of parts) { dummy.position.set(q.x, q.y, q.z); dummy.rotation.set(q.t * 5, q.t * 4, 0); dummy.scale.setScalar(q.size * (1 - q.t / q.life)); dummy.updateMatrix(); partMesh.setMatrixAt(n, dummy.matrix); partMesh.setColorAt(n, q.c); n++; }
    partMesh.count = n; partMesh.instanceMatrix.needsUpdate = true; if (partMesh.instanceColor) partMesh.instanceColor.needsUpdate = true;
    // vær: fimbulstorm
    const tgtFog = G.stormOn ? 0.034 : 0.016; scene.fog.density += (tgtFog - scene.fog.density) * Math.min(1, dt * 0.8);
    scene.fog.color.lerp(new THREE.Color(G.stormOn ? 0x1a2230 : 0x0a1018), Math.min(1, dt)); scene.background.copy(scene.fog.color);
    renderer.render(scene, camera);
    // 2D-lag: skadetall
    octx.clearRect(0, 0, innerWidth, innerHeight);
    octx.textAlign = 'center'; octx.lineJoin = 'round';
    for (let i = nums.length - 1; i >= 0; i--) {
      const d = nums[i]; d.t += dt; if (d.t > 0.8) { nums.splice(i, 1); continue; }
      const s = V.project(d.x + d.ox, H(d.x, d.z) + d.y + d.t * 1.4, d.z); if (s.behind) continue;
      octx.globalAlpha = 1 - d.t / 0.8; octx.font = (d.crit ? '800 ' + 26 : '700 ' + 17) + 'px Inter, sans-serif'; octx.lineWidth = 4; octx.strokeStyle = 'rgba(0,0,0,.85)'; octx.fillStyle = d.crit ? '#ffe066' : '#ffffff';
      octx.strokeText(d.v, s.x, s.y); octx.fillText(d.v, s.x, s.y);
    }
    octx.globalAlpha = 1;
  };
  return V;
}
