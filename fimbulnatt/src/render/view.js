// Tegning: three.js. Leser spilltilstand fra sim, endrer den aldri.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { ENEMIES, WORLD_R, RARITY, SHRINES, AFFIXES } from '../data/defs.js';
import { createVfx } from './vfx.js';
import { chestCost, shrineCost } from '../game/sim.js';
import { rngMake, clamp } from '../core/util.js';

const TAU = Math.PI * 2;
const dummy = new THREE.Object3D(); dummy.rotation.order = 'YXZ';
const col = new THREE.Color();

// ---------- støy / terreng ----------
function hash2(ix, iz) { let h = (ix * 374761393 + iz * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, z) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
export function H(x, z) {
  const r = Math.hypot(x, z), f = clamp((r - 3) / 14, 0, 1);
  return ((vnoise(x * 0.045, z * 0.045) - 0.5) * 3.2 + (vnoise(x * 0.14, z * 0.14) - 0.5) * 0.7) * f * f * (3 - 2 * f);
}

// ---------- modeller ----------
const ANIMS = {};
export async function loadModels(base, manifest) {
  const loader = new GLTFLoader(), out = {};
  const ids = Object.keys(manifest.models || {});
  await Promise.all(ids.map(id => new Promise(res => {
    const to = setTimeout(() => res(), 9000);
    loader.load(base + manifest.models[id], g => { clearTimeout(to); out[id] = g.scene; if (g.animations && g.animations.length) ANIMS[id] = g.animations; res(); }, undefined, () => { clearTimeout(to); res(); });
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
    const vc = g.attributes.color, vs = vc ? vc.itemSize : 0; // malt AO fra Blender (COLOR_0) mørkner kroker og undersider
    for (let i = 0; i < n; i++) { const k = vc ? vc.getX(i) : 1; arr[i * 3] = c.r * k + er * 1.5; arr[i * 3 + 1] = c.g * k + eg * 1.5; arr[i * 3 + 2] = c.b * k + eb * 1.5; }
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

function findNode(root, name) { let f = null; const re = new RegExp('^' + name + '\\.?\\d*$'); root.traverse(o => { if (!f && re.test(o.name)) f = o; }); return f; }

function sectorGeo(arc, seg = 24) {
  const pos = [0, 0, 0];
  for (let i = 0; i <= seg; i++) { const a = -arc / 2 + arc * i / seg; pos.push(Math.cos(a), 0, Math.sin(a)); }
  const idx = []; for (let i = 1; i <= seg; i++) idx.push(0, i + 1, i);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}

// kroppsbevegelse per fiendetype (hele figuren beveger seg som én kropp)
function enemyPose(type, e, t, out) {
  const ph = e.phase || 0; let y = 0, rx = 0, rz = 0, sy = 1, sxz = 1;
  switch (type) {
    case 'myling': y = 0.18 + Math.sin(t * 3 + ph) * 0.1; rz = Math.sin(t * 5 + ph) * 0.14; rx = 0.18; break;
    case 'draug': { const w = t * 4.6 + ph; y = Math.abs(Math.sin(w)) * 0.07; rz = Math.sin(w) * 0.11; rx = 0.1 + Math.sin(w * 2) * 0.03; break; }
    case 'jernvarg': { const w = t * 12 + ph; y = Math.abs(Math.sin(w)) * 0.2; rx = Math.sin(w) * 0.14; sy = 1 + Math.sin(w * 2) * 0.03; break; }
    case 'svartalv': y = 0.22 + Math.sin(t * 2.4 + ph) * 0.13; rz = Math.sin(t * 1.7 + ph) * 0.07; rx = 0.06; break;
    case 'rotesopp': { const b = Math.abs(Math.sin(t * 7.5 + ph)); y = b * 0.32; sy = 0.82 + b * 0.3; sxz = 1.12 - b * 0.14; break; }
    case 'vulture': y = 2.0 + Math.sin(t * 2.2 + ph) * 0.25; rz = Math.sin(t * 1.6 + ph) * 0.12; rx = 0.1; sxz = 1 + Math.sin(t * 11 + ph) * 0.05; break;
    case 'bison': { const w = t * 6 + ph; y = Math.abs(Math.sin(w)) * 0.1; rx = Math.sin(w) * 0.05; rz = Math.sin(w * 0.5) * 0.03; break; }
    case 'skogtroll': case 'angerboda': { const w = t * 3.2 + ph; y = Math.abs(Math.sin(w)) * 0.06; rz = Math.sin(w) * 0.06; rx = 0.04; sy = 1 + Math.sin(t * 1.6) * 0.012; break; }
    default: y = Math.abs(Math.sin(t * 5 + ph)) * 0.06; rz = Math.sin(t * 5 + ph) * 0.08;
  }
  out.y = y; out.rx = rx; out.rz = rz; out.sy = sy; out.sxz = sxz; return out;
}
const BOW_X = 0;
// kantlys (fresnel) gir figurene avstand fra bakgrunnen
function rimMat(m, col = 0x9cc4ff, k = 0.55, pw = 2.6) {
  const c = new THREE.Color(col);
  m.onBeforeCompile = sh => {
    sh.uniforms.uRim = { value: c };
    sh.fragmentShader = 'uniform vec3 uRim;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{ float rf = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), ${pw.toFixed(1)}); outgoingLight += uRim * rf * ${k.toFixed(2)}; }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'rim' + col + k + pw;
  return m;
}
const GRADE = {
  uniforms: { tDiffuse: { value: null }, uSat: { value: 1.22 }, uCon: { value: 1.08 }, uVig: { value: 0.42 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uSat, uCon, uVig; varying vec2 vUv;
    void main(){ vec4 t = texture2D(tDiffuse, vUv); vec3 c = t.rgb; float l = dot(c, vec3(0.299, 0.587, 0.114));
      c = mix(vec3(l), c, uSat); c = (c - 0.5) * uCon + 0.5;
      c += vec3(-0.012, 0.004, 0.02) * (1.0 - l) + vec3(0.025, 0.012, -0.01) * l * l;
      vec2 d = vUv - 0.5; float v = smoothstep(0.85, 0.2, length(d * vec2(1.0, 0.9))); c *= mix(1.0 - uVig, 1.0, v);
      gl_FragColor = vec4(clamp(c, 0.0, 1.0), t.a); }`
};
const _pose = { y: 0, rx: 0, rz: 0, sy: 1, sxz: 1 };

export function createView(canvas, models) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  const FOG_DAY = 0x8dbbd8, FOG_STORM = 0x7a5a48;
  scene.background = new THREE.Color(FOG_DAY);
  scene.fog = new THREE.FogExp2(FOG_DAY, 0.0085);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 260);
  // lys: kald måne som nøkkel, varm kontralys fra motsatt side (RoR2-aktig farge-kontrast)
  const hemi = new THREE.HemisphereLight(0xbcd8f4, 0x6d7a45, 1.1); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xfff0d0, 3.4); const moonOff = new THREE.Vector3(-20, 26, 12); moon.position.copy(moonOff); scene.add(moon); scene.add(moon.target);
  { const small = Math.min(innerWidth, innerHeight) < 600; moon.castShadow = true; moon.shadow.mapSize.set(small ? 1024 : 3072, small ? 1024 : 3072); const sc = moon.shadow.camera; sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 90; moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.05; moon.shadow.radius = 3; }
  const rimL = new THREE.DirectionalLight(0x9cc8ff, 0.9); rimL.position.set(22, 9, -18); scene.add(rimL); scene.add(rimL.target);
  const torch = new THREE.PointLight(0xffa860, 5, 13, 2); scene.add(torch);

  // etterbehandling: bloom, tonemapping, fargegradering + vignett
  let composer = null, bloom = null;
  function initComposer() {
    try {
      const w = innerWidth, h = innerHeight, dpr = renderer.getPixelRatio();
      const rt = new THREE.WebGLRenderTarget(w * dpr, h * dpr, { type: THREE.HalfFloatType, samples: 4 });
      composer = new EffectComposer(renderer, rt); composer.setPixelRatio(dpr); composer.setSize(w, h);
      composer.addPass(new RenderPass(scene, camera));
      bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.32, 0.55, 0.92); composer.addPass(bloom);
      composer.addPass(new OutputPass());
      composer.addPass(new ShaderPass(GRADE));
    } catch (err) { console.warn('post av', err); composer = null; }
  }
  initComposer();

  // terreng (Poly Haven forrest_ground_01, CC0)
  const SEG = 150, SIZE = (WORLD_R + 40) * 2;
  const tg = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); tg.rotateX(-Math.PI / 2);
  { const p = tg.attributes.position, n = p.count, cs = new Float32Array(n * 3), c = new THREE.Color(), uv = tg.attributes.uv, REP = 7;
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), z = p.getZ(i), h = H(x, z); p.setY(i, h); uv.setXY(i, x / REP, z / REP);
      const n1 = vnoise(x * 0.09 + 50, z * 0.09), n2 = vnoise(x * 0.4, z * 0.4), r = Math.hypot(x, z);
      c.setRGB(0.82 + n2 * 0.2, 1.0 + n1 * 0.22, 0.6 + n2 * 0.12); c.multiplyScalar(0.75 + vnoise(x * 0.018 + 9, z * 0.018) * 0.5); // frisk mose-grønn base
      if (vnoise(x * 0.05 + 200, z * 0.05 + 90) > 0.58) c.lerp(new THREE.Color(1.3, 0.95, 0.6), 0.6); // tørr jord/oker
      if (n1 > 0.6) c.lerp(new THREE.Color(1.5, 1.35, 1.0), clamp((n1 - 0.62) * 3.2, 0, 0.7)); // snøflekker
      if (h > 0.8) c.lerp(new THREE.Color(1.1, 1.0, 0.8), 0.3);
      if (r > WORLD_R) c.multiplyScalar(0.5);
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
    const mesh = new THREE.InstancedMesh(geo, rimMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.05 })), 520);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(520 * 3).fill(1), 3);
    mesh.frustumCulled = false; mesh.castShadow = true; mesh.count = 0; scene.add(mesh); etypes[id] = { mesh, n: 0 };
  }
  const specials = new Map();
  function makeSpecial(e) {
    const key = e.model, src = models[key];
    let o;
    if (src) { o = src.clone(true); o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); if (e.chief) m.material.color.multiplyScalar(0.8).lerp(new THREE.Color(0.5, 0.1, 0.05), 0.25); } }); }
    else { o = new THREE.Mesh(fallbackGeo(e.boss ? '#5a2a50' : '#7a3a2a', 2.2), new THREE.MeshLambertMaterial({ vertexColors: true })); }
    o.traverse(m => { if (m.isMesh) m.castShadow = true; }); const g = new THREE.Group(); g.add(o); g.userData.inner = o;
    if (e.affix) {
      const ac = new THREE.Color(AFFIXES[e.affix].col); g.userData.aff = ac;
      o.traverse(m => { if (m.isMesh && m.material.color) m.material.color.lerp(ac, 0.28); });
      const rm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: vfx.tex.ring, color: ac, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0.8 }));
      rm.position.y = 0.12; rm.scale.setScalar(2.0); rm.renderOrder = 8; g.add(rm); g.userData.ring = rm;
      if (e.affix === 'is') { const am = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: vfx.tex.disc, color: ac, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0.22 })); am.position.y = 0.1; am.scale.setScalar(6 / (e.scale || 1)); am.renderOrder = 7; g.add(am); }
    }
    scene.add(g); return g;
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
  const fadeU = { uHero: { value: new THREE.Vector3() }, uCam: { value: new THREE.Vector3() } };
  treeMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, fadeU);
    sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vWP; uniform vec3 uHero; uniform vec3 uCam;\n' + sh.fragmentShader.replace('void main() {', `void main() {
      { vec3 ab = uCam - uHero; float tt = clamp(dot(vWP - uHero, ab) / dot(ab, ab), 0.0, 1.0); vec3 cp = uHero + ab * tt; float d = length(vWP - cp);
        float lim = 4.2 * (0.35 + 0.65 * tt); float a = smoothstep(lim * 0.55, lim, d); a = mix(1.0, a, step(0.04, tt));
        float dth = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (a < dth) discard; }`);
  };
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
      arr.forEach((t, i) => { dummy.position.set(t.x, H(t.x, t.z) - 0.1, t.z); dummy.rotation.set(0, rr() * TAU, 0); const s = real ? t.s * 0.52 : t.s * 0.7; dummy.scale.set(s, s * (0.9 + rr() * 0.3), s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.setHSL(0.33 + (rr() - 0.5) * 0.06, 0.15, 0.85 + rr() * 0.25); im.setColorAt(i, col); });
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
  const heroRing = new THREE.Mesh(new THREE.RingGeometry(0.78, 0.9, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7ff3ff, transparent: true, opacity: 0.85, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending })); heroRing.renderOrder = 20; scene.add(heroRing);
  function setHero(id) {
    if (hero) scene.remove(hero);
    heroId = id; const src = models[id];
    rig = {}; V.mixer = null;
    if (src && ANIMS[id]) {
      hero = new THREE.Group(); const inner = skClone(src); hero.add(inner);
      inner.traverse(m => { if (m.isMesh) { m.material = rimMat(m.material.clone(), 0xaed0ff, 0.3); m.frustumCulled = false; } });
      const mixer = new THREE.AnimationMixer(inner), act = {};
      for (const c of ANIMS[id]) act[c.name] = mixer.clipAction(c);
      for (const n of ['Sword_Slash', 'Gun_Shoot', 'Roll', 'Death']) if (act[n]) { act[n].setLoop(THREE.LoopOnce, 1); act[n].clampWhenFinished = true; }
      const wr = findNode(inner, 'WristR'), wl = findNode(inner, 'WristL');
      const glow = (c, i) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.3, metalness: 0.2 });
      const wp = new THREE.Group();
      if (id === 'asa') {
        const cy = glow(0x7ff3ff, 2.2), dk = new THREE.MeshStandardMaterial({ color: 0x1c2a44, roughness: 0.4, metalness: 0.8 });
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.03), cy); blade.position.y = 0.57;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 4), cy); tip.position.y = 1.1; tip.rotation.y = Math.PI / 4; tip.scale.z = 0.3;
        const grd = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.07), dk); grd.position.y = 0.14;
        const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 8), dk); hilt.position.y = 0;
        wp.add(blade, tip, grd, hilt); wp.add(new THREE.PointLight(0x7ff3ff, 0.6, 3));
        if (wr) wr.add(wp);
        if (wl) { const sh = new THREE.Group(); const hexm = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 6), new THREE.MeshStandardMaterial({ color: 0x14284a, roughness: 0.35, metalness: 0.8 })); const core = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.07, 6), glow(0x59e6ff, 1.8)); sh.add(hexm, core); sh.rotation.z = Math.PI / 2; sh.position.set(0.12, 0.22, 0); const g2 = new THREE.Group(); g2.add(sh); wl.add(g2); rig.shield = g2; }
      } else {
        const cy = glow(0x7ff3ff, 2.2), dk = new THREE.MeshStandardMaterial({ color: 0x1c2a44, roughness: 0.4, metalness: 0.8 });
        const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.62, 0.06), new THREE.Vector3(0, -0.3, 0.17), new THREE.Vector3(0, 0, 0.2), new THREE.Vector3(0, 0.3, 0.17), new THREE.Vector3(0, 0.62, 0.06)]);
        wp.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.028, 6), cy));
        const str = new THREE.Mesh(new THREE.BoxGeometry(0.008, 1.24, 0.008), new THREE.MeshBasicMaterial({ color: 0xcffaff })); str.position.z = 0.06; wp.add(str);
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 8), dk); grip.position.z = 0.2; wp.add(grip);
        wp.add(new THREE.PointLight(0x7ff3ff, 0.5, 3));
        if (wl) wl.add(wp);
      }
      { inner.updateMatrixWorld(true); const sv = new THREE.Vector3(); for (const [b, g] of [[wr, wp], [wl, rig.shield]]) if (b && g) { b.getWorldScale(sv); g.scale.setScalar((1 / sv.x) * (g === rig.shield ? 0.72 : 1)); }
      if (id === 'asa') wp.rotation.set(Math.PI - 0.35, 0, 0); else wp.rotation.set(0, Math.PI / 2, 0); }
      wp.userData.weapon = true; rig.weaponG = wp; wp.traverse(m => { m.userData.fx = true; }); if (rig.shield) rig.shield.traverse(m => { m.userData.fx = true; });
      rig.skin = { mixer, act, cur: null, wr, wl };
      V.mixer = mixer; V.ph = 0; V.mv = 0; V.shoot = 0; V.land = 0; V.lastJy = 0; V.step = 0;
    }
    else if (src) {
      hero = new THREE.Group(); const inner = src.clone(true); hero.add(inner);
      inner.traverse(m => { if (m.isMesh) m.material = rimMat(m.material.clone(), 0xaed0ff, 0.38); });
      rig = { legL: findNode(inner, 'leg_L'), legR: findNode(inner, 'leg_R'), armL: findNode(inner, 'arm_L'), armR: findNode(inner, 'arm_R'), body: findNode(inner, 'body'), head: findNode(inner, 'head'), weapon: findNode(inner, 'weapon') };
      // overkropp-pivot i hoften slik at kroppen kan lene og vri seg
      const up = new THREE.Group(); up.position.set(0, 0.88, 0); inner.add(up); inner.updateMatrixWorld(true);
      for (const k of ['body', 'head', 'armL', 'armR']) if (rig[k]) up.attach(rig[k]);
      rig.up = up; rig.rest = {}; for (const k of ['armL', 'armR', 'head', 'legL', 'legR']) if (rig[k]) rig.rest[k] = rig[k].position.clone();
      V.ph = 0; V.mv = 0; V.shoot = 0; V.land = 0; V.lastJy = 0; V.step = 0;
    }
    else { hero = new THREE.Group(); const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.9, 4, 8), new THREE.MeshLambertMaterial({ color: id === 'eirik' ? 0x3f6a47 : 0x3b5f8f })); m.position.y = 0.8; hero.add(m); rig = {}; }
    hero.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(hero); V.hero = hero; V.rig = rig;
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
    const cc = t.col ? new THREE.Color(t.col) : new THREE.Color(c);
    const outer = new THREE.Mesh(geo, matDecal(cc, 0.2)), inner = new THREE.Mesh(geo, matDecal(cc, 0.4));
    let edge = null;
    if (t.shape === 'circle') { outer.material.map = inner.material.map = vfx.tex.disc; outer.material.blending = inner.material.blending = THREE.AdditiveBlending; outer.material.opacity = 0.5; edge = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), matDecal(cc, 0.9)); edge.material.map = vfx.tex.ring; edge.material.blending = THREE.AdditiveBlending; }
    outer.renderOrder = 4; inner.renderOrder = 5; scene.add(outer); scene.add(inner); if (edge) { edge.renderOrder = 6; scene.add(edge); }
    o = { outer, inner, edge }; teles.set(t.id, o); return o;
  }
  // ---------- effekter, prosjektiler og plukk ----------
  const vfx = createVfx(scene, camera, H);
  const burst = vfx.burst;
  const P = (g, r, gg, b) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); if (!g.attributes.normal) g.computeVertexNormals(); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = r; a[i * 3 + 1] = gg; a[i * 3 + 2] = b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const triGeo = (pts) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return g; };
  const arrowGeo = mergeGeometries([
    P(new THREE.CylinderGeometry(0.028, 0.028, 0.78, 6).rotateX(Math.PI / 2), 0.55, 0.4, 0.25),
    P(new THREE.ConeGeometry(0.085, 0.26, 6).rotateX(Math.PI / 2).translate(0, 0, 0.5), 0.92, 0.95, 1.0),
    P(new THREE.BoxGeometry(0.22, 0.012, 0.17).translate(0, 0, -0.34), 0.55, 0.9, 0.4),
    P(new THREE.BoxGeometry(0.012, 0.22, 0.17).translate(0, 0, -0.34), 0.55, 0.9, 0.4)]);
  const knifeGeo = mergeGeometries([
    P(new THREE.ConeGeometry(0.08, 0.55, 4).rotateX(Math.PI / 2).scale(1, 0.22, 1).translate(0, 0, 0.12), 0.92, 0.95, 1.0),
    P(new THREE.BoxGeometry(0.05, 0.05, 0.2).translate(0, 0, -0.26), 0.5, 0.33, 0.2),
    P(new THREE.BoxGeometry(0.16, 0.03, 0.04).translate(0, 0, -0.16), 0.8, 0.7, 0.4)]);
  const frostGeo = mergeGeometries([P(new THREE.OctahedronGeometry(1, 0).scale(0.2, 0.2, 0.62), 0.75, 0.95, 1.25), P(new THREE.OctahedronGeometry(1, 0).scale(0.12, 0.12, 0.9), 1.3, 1.5, 1.7)]);
  const ravnGeo = mergeGeometries([
    P(new THREE.OctahedronGeometry(1, 0).scale(0.1, 0.09, 0.3), 0.12, 0.1, 0.2),
    P(triGeo([0, 0, 0.1, -0.55, 0.08, -0.14, -0.04, 0, -0.24]), 0.08, 0.07, 0.15), P(triGeo([0, 0, 0.1, -0.04, 0, -0.24, -0.55, 0.08, -0.14]), 0.08, 0.07, 0.15),
    P(triGeo([0, 0, 0.1, 0.04, 0, -0.24, 0.55, 0.08, -0.14]), 0.08, 0.07, 0.15), P(triGeo([0, 0, 0.1, 0.55, 0.08, -0.14, 0.04, 0, -0.24]), 0.08, 0.07, 0.15),
    P(triGeo([0, 0, -0.2, 0.08, 0, -0.55, -0.08, 0, -0.55]), 0.1, 0.09, 0.18), P(triGeo([0, 0, -0.2, -0.08, 0, -0.55, 0.08, 0, -0.55]), 0.1, 0.09, 0.18),
    P(new THREE.ConeGeometry(0.035, 0.14, 4).rotateX(Math.PI / 2).translate(0, 0, 0.36), 0.9, 0.7, 0.3)]);
  const waveGeo = (() => { const g = vfx.crescentGeo(1.5, 0.55, 20, 3).rotateY(-Math.PI / 2); for (const k of ['aT', 'aR']) g.deleteAttribute(k); const n = g.attributes.position.count, a = new Float32Array(n * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return g; })();
  const coinGeo = mergeGeometries([P(new THREE.CylinderGeometry(0.26, 0.26, 0.07, 14).rotateX(Math.PI / 2), 1, 0.78, 0.22), P(new THREE.CylinderGeometry(0.18, 0.18, 0.09, 12).rotateX(Math.PI / 2), 1.2, 0.95, 0.4)]);
  const trapGeo = (() => { const parts = [P(new THREE.TorusGeometry(0.55, 0.07, 6, 16).rotateX(Math.PI / 2), 0.55, 0.52, 0.48)]; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; const c = new THREE.ConeGeometry(0.075, 0.34, 5); c.rotateZ(Math.PI / 2 * 0.0); c.translate(0, 0.17, 0); c.rotateZ(-Math.cos(a) * 0.5); c.rotateX(Math.sin(a) * 0.5); c.translate(Math.cos(a) * 0.52, 0, Math.sin(a) * 0.52); parts.push(P(c, 0.72, 0.7, 0.66)); } return mergeGeometries(parts); })();
  const mkInst = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
  const bMat = o => new THREE.MeshBasicMaterial(Object.assign({ vertexColors: true, toneMapped: false }, o || {}));
  const arrowMesh = mkInst(arrowGeo, bMat(), 500), knifeMesh = mkInst(knifeGeo, bMat(), 400), frostMesh = mkInst(frostGeo, bMat(), 200), ravnMesh = mkInst(ravnGeo, bMat({ side: THREE.DoubleSide }), 100);
  const waveMesh = mkInst(waveGeo, bMat({ side: THREE.DoubleSide, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }), 60);
  const eprojMesh = mkInst(new THREE.IcosahedronGeometry(0.28, 1), new THREE.MeshBasicMaterial({ color: 0xff4bd8, toneMapped: false }), 260);
  const orbMesh = mkInst(new THREE.IcosahedronGeometry(0.42, 1), new THREE.MeshBasicMaterial({ color: 0xffb04a, toneMapped: false }), 40);
  const gemMesh = mkInst(new THREE.OctahedronGeometry(0.24, 0).scale(1, 1.4, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), 340);
  const coinMesh = mkInst(coinGeo, bMat(), 120), healMesh = mkInst(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff4a5a, toneMapped: false }), 40);
  const trapMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.7 }); const trapMeshes = [];

  // kister (Blender: chest.glb) og altere (altar.glb)
  const TIERC = [{ metal: '#6f6458', emis: 0, glow: [1, 0.7, 0.35] }, { metal: '#c3d2e6', emis: 0.05, glow: [0.5, 0.8, 1] }, { metal: '#f2c14a', emis: 0.4, glow: [1, 0.82, 0.3] }];
  const metalMats = TIERC.map(t => new THREE.MeshStandardMaterial({ color: t.metal, metalness: 0.85, roughness: 0.32, emissive: t.metal, emissiveIntensity: t.emis }));
  const chestObjs = new Map(), shrineObjs = new Map(), droneObjs = new Map();
  function makeChest(c) {
    const g = new THREE.Group();
    if (models.chest) {
      const o = models.chest.clone(true); o.scale.setScalar(1.25);
      o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; if (m.name.startsWith('metal')) m.material = metalMats[c.tier]; } });
      g.add(o); g.userData.lid = findNode(o, 'lid');
    } else { g.add(new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.7, 0.8), new THREE.MeshStandardMaterial({ color: 0x6a4526 }))); }
    scene.add(g); return g;
  }
  const shrineLight = new THREE.PointLight(0xffffff, 0, 24, 1.5); scene.add(shrineLight);
  function makeShrine(s) {
    const g = new THREE.Group(), cc = new THREE.Color(SHRINES[s.kind].col);
    const dk = SHRINES[s.kind].drone;
    if (dk && models['d' + dk]) {
      const o = models['d' + dk].clone(true); o.scale.setScalar(1.7); o.rotation.set(0.45, 0.6, 0.3); o.position.y = 0.15;
      o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.material = m.material.clone(); if (m.material.color) m.material.color.multiplyScalar(0.55); if (m.material.emissive) m.material.emissiveIntensity = 0.25; } });
      g.add(o);
    } else if (models.altar) {
      const o = models.altar.clone(true); o.scale.setScalar(1.35);
      o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; if (m.name.startsWith('gem') || m.name.startsWith('rune')) { m.material = m.material.clone(); m.material.color.copy(cc); m.material.emissive = cc.clone(); m.material.emissiveIntensity = 2.4; if (m.name.startsWith('gem')) g.userData.gem = m; } } });
      g.add(o);
    } else g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 1.6, 8), new THREE.MeshStandardMaterial({ color: 0x6b7078 })));
    const prog = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: vfx.tex.disc, color: cc, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0 }));
    prog.position.y = 0.12; prog.renderOrder = 8; g.add(prog); g.userData.prog = prog; g.userData.col = cc;
    scene.add(g); return g;
  }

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
  const V = { zoom: 1, zoomT: 1, renderer, scene, camera, H, setHero, buildWorld, nums, shake: 0, swing: 0, dashFx: 0, camPos: new THREE.Vector3(), models };
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2(), hit = new THREE.Vector3();
  V.screenToGround = (mx, my) => { ndc.set(mx / innerWidth * 2 - 1, -(my / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, z: hit.z } : null; };
  V.project = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, behind: v.z > 1 }; };
  V.resize = () => {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); if (composer) { composer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); composer.setSize(w, h); } camera.aspect = w / h; camera.fov = w / h < 0.8 ? 62 : 50; camera.updateProjectionMatrix();
    const dpr = Math.min(devicePixelRatio || 1, 2); ov.width = w * dpr; ov.height = h * dpr; ov.style.width = w + 'px'; ov.style.height = h + 'px'; octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  V.resize();
  addEventListener('wheel', e => { if (e.target && e.target.closest && e.target.closest('.card,.sheet,.panel,#screen .box')) return; V.zoomT = clamp(V.zoomT * (e.deltaY > 0 ? 1.1 : 0.9), 0.55, 1.5); }, { passive: true });

  const gemCol = v => v >= 10 ? [1, 0.82, 0.3] : v >= 3 ? [0.3, 0.95, 0.85] : [0.35, 0.65, 1];
  let time = 0; const _fogT = new THREE.Color();

  V.render = function (G, dt, settings) {
    time += dt; const p = G.p; const hh = H(p.x, p.z); const labels = [];
    // hendelser
    for (const e of G.ev) {
      switch (e.k) {
        case 'dmg': if (settings.dmgNums && nums.length < 70) nums.push({ x: e.x, z: e.z, y: 1.6, v: e.v, crit: e.crit, t: 0, ox: (Math.random() - 0.5) * 0.8 }); burst(e.x, H(e.x, e.z) + 0.9, e.z, e.crit ? 7 : 2, e.crit ? 0xffe066 : 0xfff2dc, 3, 0.1, 0.35); if (e.crit) vfx.sprite(e.x, H(e.x, e.z) + 1.1, e.z, 1.5, 1.2, 0.95, 0.35); break;
        case 'kill': {
          const y0 = H(e.x, e.z);
          burst(e.x, y0 + 0.6, e.z, e.big ? 26 : 7, e.big ? 0xff7a3c : 0xc9d6df, e.big ? 7 : 4, e.big ? 0.2 : 0.13, 0.6);
          vfx.emit(e.x, y0 + 0.8, e.z, (Math.random() - 0.5) * 0.6, 1.6, (Math.random() - 0.5) * 0.6, e.big ? 0xffc27a : 0x9fe8ff, e.big ? 1.6 : 0.7, e.big ? 1.2 : 0.8, -0.4, 0.2);
          if (e.big) { vfx.ring(e.x, e.z, 4, '#ff9a4a', 0.4); V.shake = Math.max(V.shake, 0.18); }
          break; }
        case 'arc': vfx.slash(e.x, e.z, e.a, e.range, e.arc, e.col, 0.24); V.swing = 0.25; break;
        case 'ring': vfx.ring(e.x, e.z, e.r, e.col, e.life || 0.4, { disc: (e.life || 0.4) > 0.3 }); break;
        case 'bolt': vfx.bolt(e.x, e.z, e.r, e.col); break;
        case 'dshot': { const y1 = H(e.x, e.z) + 1.6, y2 = H(e.tx, e.tz) + 0.9; for (let i = 0; i <= 7; i++) { const f = i / 7; vfx.emit(e.x + (e.tx - e.x) * f, y1 + (y2 - y1) * f, e.z + (e.tz - e.z) * f, 0, 0, 0, e.col, 0.28, 0.16, 0, 0); } break; }
        case 'boom': vfx.boom(e.x, e.z, e.r, e.col || '#ff7a3c'); V.shake = Math.max(V.shake, 0.22); break;
        case 'hurt': V.shake = Math.max(V.shake, 0.3); burst(p.x, hh + 1, p.z, 10, 0xff4040, 4, 0.12, 0.5); vfx.sprite(p.x, hh + 1, p.z, 2.4, 1.2, 0.2, 0.2); break;
        case 'dash': burst(e.x, H(e.x, e.z) + 0.3, e.z, 12, 0xbfd8ff, 3, 0.1, 0.4, 1); vfx.ring(e.x, e.z, 2.2, '#bfd8ff', 0.3); break;
        case 'fire': V.shoot = 0.22; vfx.emit(p.x + G.aim.x * 0.9, hh + 1.15, p.z + G.aim.z * 0.9, 0, 0, 0, '#ffe9b0', 1.6, 0.09); break;
        case 'shake': V.shake = Math.max(V.shake, e.v); break;
        case 'item': {
          const rc = RARITY[e.rar].col, big = e.rar >= 2;
          vfx.ring(p.x, p.z, 4 + e.rar * 2, rc, 0.8, { disc: true }); vfx.ring(p.x, p.z, 2.4, '#ffffff', 0.5);
          for (let i = 0; i < 26 + e.rar * 12; i++) { const a = Math.random() * TAU, s = 1 + Math.random() * 3; vfx.emit(p.x, hh + 0.4, p.z, Math.cos(a) * s, 3 + Math.random() * 6, Math.sin(a) * s, i % 3 ? rc : '#ffffff', 0.5 + Math.random() * 0.4, 0.8 + Math.random() * 0.8, 6, 1.2); }
          V.pillar = { x: p.x, z: p.z, col: new THREE.Color(rc), t: 0, life: big ? 1.6 : 1.0 }; if (big) V.shake = Math.max(V.shake, 0.3);
          break; }
        case 'chest': { const tc = TIERC[e.tier].glow, cc2 = new THREE.Color(tc[0], tc[1], tc[2]); vfx.ring(e.x, e.z, 3 + e.tier, '#' + cc2.getHexString(), 0.5); for (let i = 0; i < 20; i++) { const a = Math.random() * TAU, s = 1 + Math.random() * 3; vfx.emit(e.x, H(e.x, e.z) + 0.7, e.z, Math.cos(a) * s, 3 + Math.random() * 4, Math.sin(a) * s, i % 2 ? '#ffe9a0' : '#' + cc2.getHexString(), 0.4, 0.8, 9, 1); } break; }
        case 'heal': for (let i = 0; i < 6; i++) vfx.emit(p.x + (Math.random() - 0.5), hh + 0.4, p.z + (Math.random() - 0.5), 0, 2 + Math.random(), 0, '#ff7a8a', 0.5, 0.8, -1, 0.5); break;
        case 'altar': { const sc = SHRINES[e.kind].col; vfx.boom(e.x, e.z, 5, sc); vfx.ring(e.x, e.z, 7, sc, 0.8, { disc: true }); V.shake = Math.max(V.shake, 0.25); break; }
        case 'deny': vfx.ring(e.x, e.z, 1.8, '#ff5a4a', 0.4); break;
      }
    }
    // kamera
    const sh = settings.shake ? V.shake : 0; V.shake = Math.max(0, V.shake - dt * 1.6);
    const tx = p.x, tz = p.z, ty = hh;
    V.camPos.lerp(new THREE.Vector3(tx, ty, tz), 1 - Math.pow(0.0005, dt));
    V.zoomT = clamp(V.zoomT, 0.55, 1.5); V.zoom += (V.zoomT - V.zoom) * Math.min(1, dt * 8 + 0.0001);
    const pitch = (44 + 8 * V.zoom) * Math.PI / 180, dist = (camera.fov > 55 ? 15.5 : 12) * V.zoom;
    camera.position.set(V.camPos.x + (Math.random() - 0.5) * sh, V.camPos.y + Math.sin(pitch) * dist + (Math.random() - 0.5) * sh, V.camPos.z + Math.cos(pitch) * dist);
    camera.lookAt(V.camPos.x, V.camPos.y + 0.6, V.camPos.z);
    fadeU.uHero.value.set(V.camPos.x, V.camPos.y + 1.0, V.camPos.z); fadeU.uCam.value.copy(camera.position);
    torch.position.set(p.x, hh + 3.2, p.z);
    moon.target.position.set(p.x, hh, p.z); moon.position.set(p.x + moonOff.x, hh + moonOff.y, p.z + moonOff.z);
    // hjelte
    if (hero) {
      hero.position.set(p.x, hh + p.jy, p.z);
      const fa = Math.atan2(G.aim.x, G.aim.z); let dy = fa - hero.rotation.y; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU; hero.rotation.y += dy * Math.min(1, dt * 14);
      const eir = heroId === 'eirik', up = rig.up;
      if (rig.skin) {
        const K = rig.skin; V.mv += ((p.moving ? 1 : 0) - V.mv) * Math.min(1, dt * 9);
        V.swing = Math.max(0, V.swing - dt); V.shoot = Math.max(0, V.shoot - dt);
        const idleN = eir ? 'Idle_Gun' : 'Idle_Sword', air = p.jy > 0.04;
        const want = p.hp <= 0 ? 'Death' : p.dashT > 0 ? 'Roll' : V.mv > 0.35 ? (eir && V.shoot > 0 ? 'Run_Shoot' : 'Run') : idleN;
        const fire = eir ? 'Gun_Shoot' : 'Sword_Slash', atk = eir ? V.shoot > 0.14 : V.swing > 0.18;
        if (atk && !K.fireOn && K.act[fire] && want !== 'Death') { K.fireOn = true; const a = K.act[fire]; a.reset().setEffectiveWeight(1).fadeIn(0.04).play(); a.timeScale = eir ? 1.6 : 1.25; K.fireT = 0.45; }
        if (!atk) K.fireOn = false;
        K.fireT = Math.max(0, (K.fireT || 0) - dt);
        if (want !== K.cur && K.act[want]) { const n = K.act[want], o = K.act[K.cur]; n.reset().setEffectiveWeight(1).play(); if (o) o.crossFadeTo(n, 0.14, false); K.cur = want; n.timeScale = want === 'Run' || want === 'Run_Shoot' ? 1.05 + 0.2 * (G.mods ? G.mods.speed : 1) : want === 'Roll' ? 1.6 : 1; }
        if (K.fireT <= 0 && K.act[fire] && K.act[fire].isRunning() && !atk) K.act[fire].fadeOut(0.12);
        K.mixer.update(dt);
        const flinch = p.hurtT > 0 ? p.hurtT / 0.25 : 0;
        hero.position.y += 0;
        const st = air ? 1 + clamp(p.jv * 0.015, -0.06, 0.08) : 1;
        hero.scale.set(1.15 / Math.sqrt(st), 1.15 * st, 1.15 / Math.sqrt(st));
        hero.traverse(m => { if (m.isMesh && m.material && m.material.emissive && !m.userData.fx) m.material.emissive.setRGB(flinch * 0.3, 0, 0); });
        hero.visible = true;
      } else {
      V.mv += ((p.moving ? 1 : 0) - V.mv) * Math.min(1, dt * 9);
      const run = V.mv; if (dt > 0) V.ph += dt * (10 + (G.mods ? G.mods.speed : 1) * 2) * run;
      const sn = Math.sin(V.ph), idle = 1 - run, air = p.jy > 0.04;
      V.swing = Math.max(0, V.swing - dt); V.shoot = Math.max(0, V.shoot - dt);
      const sk = V.swing > 0 ? 1 - V.swing / 0.25 : 1;          // 0..1 gjennom et hugg
      const sh = V.shoot > 0 ? 1 - V.shoot / 0.22 : 1;
      const flinch = p.hurtT > 0 ? p.hurtT / 0.25 : 0, dash = p.dashT > 0 ? 1 : 0;
      // landing: klem sammen
      if (V.lastJy > 0.04 && !air) { V.land = 1; burst(p.x, hh + 0.05, p.z, 8, 0xcfd8e6, 2.2, 0.1, 0.4, 1); }
      V.lastJy = p.jy; V.land = Math.max(0, V.land - dt * 5);
      // fotsteg-støv
      const sg = sn > 0 ? 1 : -1; if (sg !== V.step) { V.step = sg; if (run > 0.6 && !air) burst(p.x - G.aim.x * 0.2, hh + 0.05, p.z - G.aim.z * 0.2, 2, 0xb9c6d6, 1.1, 0.08, 0.35, 0.7); }
      if (dash) burst(p.x, hh + 0.4, p.z, 1, 0xbfd8ff, 0.8, 0.12, 0.3, 0.2);
      const bob = Math.abs(sn) * 0.075 * run + Math.sin(time * 2.1) * 0.012 * idle - V.land * 0.09;
      const lean = 0.14 * run + 0.5 * dash - 0.32 * flinch + (air ? -0.08 : 0) + (sk < 1 ? 0.18 * Math.sin(sk * Math.PI) : 0) + (sh < 1 ? -0.1 * Math.sin(sh * Math.PI) : 0);
      const twist = sn * 0.2 * run + (sk < 1 ? (-0.55 + 1.1 * sk) : 0) * (eir ? 0.3 : 1);
      if (up) { up.position.y = 0.88 + bob; up.rotation.set(lean, twist, Math.sin(time * 1.3) * 0.015 * idle + sn * 0.04 * run); }
      // ben
      if (rig.legL) {
        const k = air ? 1 : 0;
        rig.legL.rotation.x = sn * 0.95 * run * (1 - k) + k * -0.9 + (dash ? 0.6 : 0);
        rig.legR.rotation.x = -sn * 0.95 * run * (1 - k) + k * 0.35 - (dash ? 0.6 : 0);
        rig.legL.position.y = rig.rest.legL.y + Math.max(0, -Math.cos(V.ph)) * 0.05 * run; rig.legR.position.y = rig.rest.legR.y + Math.max(0, Math.cos(V.ph)) * 0.05 * run;
      }
      // armer
      const aS = -sn * 0.8 * run;
      if (rig.armL) { let x = aS * 0.8 - 0.05 * Math.sin(time * 1.7) * idle, z = 0.06 * idle + (air ? 0.7 : 0.04);
        if (eir) { x = -1.35 + (sh < 1 ? 0.0 : 0) + Math.sin(time * 3) * 0.02; z = 0.08; }            // buen holdes frem
        else { x += -0.45 * Math.sin(Math.min(1, sk * 2) * Math.PI) * (sk < 1 ? 1 : 0) - 0.25; }      // skjoldet løftes litt
        rig.armL.rotation.x = x; rig.armL.rotation.z = z;
        if (eir && rig.weapon) rig.weapon.rotation.x = BOW_X - x; }
      if (rig.armR) { let x = -aS * 0.8 + 0.05 * Math.sin(time * 1.7 + 1) * idle, z = -(0.05 + (air ? 0.7 : 0));
        if (eir) { x = sh < 1 ? -1.2 + 0.2 * sh : -0.55 - 0.1 * Math.sin(time * 2) * idle; z = -0.3; }  // trekker strengen
        else if (sk < 1) { const e = 1 - Math.pow(1 - Math.min(1, sk / 0.7), 3); x = 1.0 - 2.9 * e; z = -0.1 - 0.5 * (1 - e); }
        else x += -0.35;
        rig.armR.rotation.x = x; rig.armR.rotation.z = z;
        if (!eir && rig.weapon) { // håndleddet holder bladet foran nevene: svinger opp og bakover, så fram og ned
          let tb = 1.05 + 0.04 * Math.sin(time * 1.7) * idle - 0.25 * Math.abs(sn) * run;
          if (sk < 1) { const e = 1 - Math.pow(1 - Math.min(1, sk / 0.7), 3); V.wb = -0.9 + 3.2 * e; } else V.wb = (V.wb === undefined ? tb : V.wb + (tb - V.wb) * Math.min(1, dt * 14));
          rig.weapon.rotation.x = V.wb - x; } }
      if (rig.head) { rig.head.rotation.x = -lean * 0.55 + Math.sin(time * 1.5) * 0.02 * idle + Math.abs(sn) * 0.03 * run; rig.head.rotation.y = -twist * 0.7; }
      // strekk og klem
      const st = air ? 1 + clamp(p.jv * 0.015, -0.06, 0.08) : 1 - V.land * 0.12;
      hero.scale.set(1.25 / Math.sqrt(st), 1.25 * st, 1.25 / Math.sqrt(st));
      if (flinch > 0) hero.traverse(m => { if (m.isMesh && m.material && m.material.emissive) m.material.emissive.setRGB(flinch * 0.3, 0, 0); });
      else if (V.wasFl) hero.traverse(m => { if (m.isMesh && m.material && m.material.emissive) m.material.emissive.setRGB(0, 0, 0); });
      V.wasFl = flinch > 0;
      hero.visible = true;
      }
    }
    heroRing.position.set(p.x, hh + p.jy * 0.2 + 0.08, p.z);
    blob.position.set(p.x, hh + 0.05, p.z); blob.scale.setScalar(1 - Math.min(0.5, p.jy * 0.25));
    // fiender
    for (const k in etypes) etypes[k].n = 0;
    const seen = new Set(); let elites = 0;
    for (const e of G.enemies) {
      const h = H(e.x, e.z);
      if (e.elite || e.boss) {
        let g = specials.get(e.id); if (!g) { g = makeSpecial(e); specials.set(e.id, g); }
        seen.add(e.id); g.position.set(e.x, h, e.z); g.rotation.y = e.face; const sc = e.scale; g.scale.setScalar(sc);
        { const ps = enemyPose(e.model || e.type, e, time, _pose); g.position.y = h + ps.y * sc; g.userData.inner.rotation.set(ps.rx, 0, ps.rz); }
        { const ac = g.userData.aff, pu = 0.2 + 0.1 * Math.sin(time * 4 + e.id);
          g.userData.inner.traverse(m => { if (m.isMesh && m.material.emissive) { if (e.flash > 0) m.material.emissive.setScalar(0.6); else if (ac) m.material.emissive.setRGB(ac.r * pu, ac.g * pu, ac.b * pu); else m.material.emissive.setScalar(0); } });
          if (ac) {
            g.userData.ring.rotation.y = time * 0.6; const k = 1 + Math.sin(time * 3 + e.id) * 0.06; g.userData.ring.scale.setScalar(2.0 * k);
            vfx.sprite(e.x, h + 1.2 * sc, e.z, 3.2 * sc, ac.r * 0.35, ac.g * 0.35, ac.b * 0.35);
            if (Math.random() < dt * 14) { if (e.affix === 'brann') vfx.emit(e.x + (Math.random() - 0.5) * sc, h + 0.4, e.z + (Math.random() - 0.5) * sc, 0, 2 + Math.random() * 2, 0, Math.random() < 0.5 ? '#ff7a2a' : '#ffd27a', 0.5, 0.9, -0.5, 0.3); else if (e.affix === 'is') vfx.emit(e.x + (Math.random() - 0.5) * 4, h + 0.3, e.z + (Math.random() - 0.5) * 4, 0, 0.8, 0, '#bfeaff', 0.4, 1.0, -0.2, 0.2); else if (e.affix === 'lyn') vfx.emit(e.x + (Math.random() - 0.5) * sc, h + 0.4 + Math.random() * sc, e.z + (Math.random() - 0.5) * sc, (Math.random() - 0.5) * 6, 1, (Math.random() - 0.5) * 6, '#fff6a0', 0.4, 0.25, 0, 3); }
            if (!e.boss && Math.hypot(e.x - p.x, e.z - p.z) < 34 && elites < 4) { elites++; labels.push({ x: e.x, y: h + 2.4 * sc + 0.4, z: e.z, t: AFFIXES[e.affix].name + ' ' + e.def.name, bar: Math.max(0, e.hp / e.max), col: '#' + ac.getHexString() }); }
          } }
        continue;
      }
      const T = etypes[e.type]; if (!T || T.n >= 520) continue;
      const i = T.n++;
      const ps = enemyPose(e.type, e, time, _pose), spawn = e.age != null && e.age < 0.35 ? 0.4 + 0.6 * (e.age / 0.35) : 1;
      dummy.position.set(e.x, h + ps.y, e.z); dummy.rotation.set(ps.rx, e.face, ps.rz);
      const sq = e.flash > 0 ? 1.12 : 1, wd = e.st === 'wind' || e.st === 'fuse' ? 0.9 + Math.sin(time * 40) * 0.08 : sq;
      dummy.scale.set(e.scale * sq * ps.sxz * spawn, e.scale * wd * ps.sy * spawn, e.scale * sq * ps.sxz * spawn); dummy.updateMatrix();
      T.mesh.setMatrixAt(i, dummy.matrix);
      if (e.flash > 0) col.setRGB(3, 3, 3); else if (e.burn > 0) col.setRGB(1.8, 0.9, 0.4); else if (e.frost > 0) col.setRGB(0.6, 0.95, 1.6); else if (e.mark > 0) col.setRGB(1.5, 0.6, 0.6); else col.setRGB(1, 1, 1);
      T.mesh.setColorAt(i, col);
    }
    for (const k in etypes) { const T = etypes[k]; T.mesh.count = T.n; T.mesh.instanceMatrix.needsUpdate = true; if (T.mesh.instanceColor) T.mesh.instanceColor.needsUpdate = true; }
    for (const [id, g] of specials) if (!seen.has(id)) { scene.remove(g); specials.delete(id); }
    // ---- prosjektiler ----
    vfx.begin();
    let na = 0, nk = 0, nf = 0, nr = 0, nw = 0; const pc = new THREE.Color();
    for (const b of G.projs) {
      const y = H(b.x, b.z) + 0.9, ang = Math.atan2(b.vx, b.vz), sp = Math.hypot(b.vx, b.vz) || 1, ux = b.vx / sp, uz = b.vz / sp; pc.set(b.col);
      if (b.kind === 'arrow') {
        if (na < 500) { dummy.position.set(b.x, y, b.z); dummy.rotation.set(0, ang, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); arrowMesh.setMatrixAt(na, dummy.matrix); arrowMesh.setColorAt(na++, col.setRGB(1, 1, 1)); }
        for (let k = 1; k <= 4; k++) vfx.sprite(b.x - ux * k * 0.45, y, b.z - uz * k * 0.45, 0.75 - k * 0.12, pc.r * 0.55 / k, pc.g * 0.55 / k, pc.b * 0.55 / k);
        vfx.sprite(b.x + ux * 0.4, y, b.z + uz * 0.4, 0.7, 0.9, 1, 0.8);
      } else if (b.kind === 'knife') {
        if (nk < 400) { dummy.position.set(b.x, y, b.z); dummy.rotation.set(0, ang, time * 26 + b.x); dummy.scale.setScalar(1); dummy.updateMatrix(); knifeMesh.setMatrixAt(nk, dummy.matrix); knifeMesh.setColorAt(nk++, col.setRGB(1, 1, 1)); }
        for (let k = 1; k <= 3; k++) vfx.sprite(b.x - ux * k * 0.35, y, b.z - uz * k * 0.35, 0.5 - k * 0.1, 0.5 / k, 0.55 / k, 0.7 / k);
      } else if (b.kind === 'frost') {
        if (nf < 200) { dummy.position.set(b.x, y, b.z); dummy.rotation.set(0, ang, time * 5); dummy.scale.setScalar(1.5); dummy.updateMatrix(); frostMesh.setMatrixAt(nf, dummy.matrix); frostMesh.setColorAt(nf++, col.setRGB(1, 1, 1)); }
        vfx.sprite(b.x, y, b.z, 2.1, 0.35, 0.7, 1.0); for (let k = 1; k <= 4; k++) vfx.sprite(b.x - ux * k * 0.5, y, b.z - uz * k * 0.5, 1.3 - k * 0.22, 0.2 / k * 2, 0.45 / k * 2, 0.7 / k * 2);
        if (Math.random() < dt * 40) vfx.emit(b.x, y, b.z, (Math.random() - 0.5) * 1.5, (Math.random() - 0.2) * 1.5, (Math.random() - 0.5) * 1.5, '#cfeeff', 0.38, 0.5, 2, 1);
      } else if (b.kind === 'ravn') {
        if (nr < 100) { dummy.position.set(b.x, y + Math.sin(time * 9 + b.x) * 0.12, b.z); dummy.rotation.set(0, ang, Math.sin(time * 18 + b.z) * 0.65); dummy.scale.setScalar(1.15); dummy.updateMatrix(); ravnMesh.setMatrixAt(nr, dummy.matrix); ravnMesh.setColorAt(nr++, col.setRGB(1, 1, 1)); }
        for (let k = 1; k <= 3; k++) vfx.sprite(b.x - ux * k * 0.4, y, b.z - uz * k * 0.4, 0.8 - k * 0.15, 0.35 / k, 0.2 / k, 0.6 / k);
      } else if (b.kind === 'wave') {
        if (nw < 60) { dummy.position.set(b.x, y - 0.15, b.z); dummy.rotation.set(0, ang, 0); dummy.scale.setScalar(1.5); dummy.updateMatrix(); waveMesh.setMatrixAt(nw, dummy.matrix); waveMesh.setColorAt(nw++, col.setRGB(pc.r * 1.4, pc.g * 1.4, pc.b * 1.4)); }
        vfx.sprite(b.x, y, b.z, 2.2, pc.r * 0.5, pc.g * 0.5, pc.b * 0.5);
      } else { vfx.sprite(b.x, y, b.z, 1.0, pc.r, pc.g, pc.b); }
    }
    for (const [m, c] of [[arrowMesh, na], [knifeMesh, nk], [frostMesh, nf], [ravnMesh, nr], [waveMesh, nw]]) { m.count = c; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    let n = 0;
    for (const b of G.eprojs) { if (n >= 260) break; const y = H(b.x, b.z) + 0.9; dummy.position.set(b.x, y, b.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1 + Math.sin(time * 20 + n) * 0.12); dummy.updateMatrix(); eprojMesh.setMatrixAt(n++, dummy.matrix); vfx.sprite(b.x, y, b.z, 1.5, 0.9, 0.2, 0.75); vfx.sprite(b.x - b.vx * 0.04, y, b.z - b.vz * 0.04, 0.9, 0.6, 0.1, 0.5); }
    eprojMesh.count = n; eprojMesh.instanceMatrix.needsUpdate = true;
    n = 0; for (const w of G.weapons) if (w.orbs) for (const o of w.orbs) { if (n >= 40) break; const y = H(o.x, o.z) + 0.9; dummy.position.set(o.x, y, o.z); dummy.rotation.set(time * 3, time * 2, 0); dummy.scale.setScalar(1 + Math.sin(time * 14 + n) * 0.08); dummy.updateMatrix(); orbMesh.setMatrixAt(n++, dummy.matrix);
      vfx.sprite(o.x, y, o.z, 2.6, 1.0, 0.5, 0.15); vfx.sprite(o.x, y, o.z, 1.3, 1.2, 0.9, 0.5);
      if (Math.random() < dt * 50) vfx.emit(o.x, y, o.z, (Math.random() - 0.5) * 1.2, 1.2 + Math.random(), (Math.random() - 0.5) * 1.2, Math.random() < 0.5 ? '#ff8a3c' : '#ffd27a', 0.5, 0.5, -1.5, 0.5); }
    orbMesh.count = n; orbMesh.instanceMatrix.needsUpdate = true;
    n = 0; for (const g of G.gems) { if (n >= 340) break; const y = H(g.x, g.z) + 0.5 + Math.sin(time * 4 + g.x) * 0.08; dummy.position.set(g.x, y, g.z); dummy.rotation.set(0, time * 2 + g.x, 0); dummy.scale.setScalar(g.v >= 10 ? 1.6 : g.v >= 3 ? 1.25 : 1); dummy.updateMatrix(); gemMesh.setMatrixAt(n, dummy.matrix); const c = gemCol(g.v); gemMesh.setColorAt(n, col.setRGB(c[0] * 1.5, c[1] * 1.5, c[2] * 1.5)); n++;
      if (((p.x - g.x) ** 2 + (p.z - g.z) ** 2) < 900) vfx.sprite(g.x, y, g.z, g.v >= 10 ? 1.9 : 1.1, c[0] * 0.5, c[1] * 0.5, c[2] * 0.5); }
    gemMesh.count = n; gemMesh.instanceMatrix.needsUpdate = true; if (gemMesh.instanceColor) gemMesh.instanceColor.needsUpdate = true;
    n = 0; let nh = 0;
    for (const k of G.pickups) {
      const y = H(k.x, k.z) + 0.55 + Math.sin(time * 5 + k.x) * 0.1;
      if (k.kind === 'heal') { if (nh < 40) { dummy.position.set(k.x, y, k.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1 + Math.sin(time * 6) * 0.1); dummy.updateMatrix(); healMesh.setMatrixAt(nh++, dummy.matrix); } vfx.sprite(k.x, y, k.z, 1.9, 1, 0.2, 0.3); continue; }
      if (n >= 120) continue; dummy.position.set(k.x, y, k.z); dummy.rotation.set(0, time * 3 + k.x, 0.2); dummy.scale.setScalar(1); dummy.updateMatrix(); coinMesh.setMatrixAt(n, dummy.matrix); coinMesh.setColorAt(n, col.setRGB(1, 1, 1)); n++;
      vfx.sprite(k.x, y, k.z, 1.2, 0.8, 0.6, 0.15);
    }
    coinMesh.count = n; coinMesh.instanceMatrix.needsUpdate = true; if (coinMesh.instanceColor) coinMesh.instanceColor.needsUpdate = true; healMesh.count = nh; healMesh.instanceMatrix.needsUpdate = true;
    // ---- kister ----
    const seenC = new Set();
    for (const c of G.chests) {
      const dd = Math.hypot(c.x - p.x, c.z - p.z), cy = H(c.x, c.z); let g = chestObjs.get(c.id);
      if (dd > 75) { if (g) g.visible = false; seenC.add(c.id); continue; }
      if (!g) { g = makeChest(c); chestObjs.set(c.id, g); } g.visible = true; seenC.add(c.id);
      const T = TIERC[c.tier], gl = T.glow;
      g.position.set(c.x, cy, c.z); g.rotation.y = Math.atan2(-c.x, -c.z) + Math.sin(c.id * 3.1) * 0.4;
      const open = c.open, lid = g.userData.lid;
      if (lid) { const k = open ? Math.min(1, c.t / 0.45) : 0, e = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.12; lid.rotation.x = -1.95 * e; }
      g.scale.setScalar(open && c.t > 5.4 ? Math.max(0.01, (6 - c.t) / 0.6) : 1);
      if (!open) {
        const pulse = 0.75 + Math.sin(time * 2.5 + c.id) * 0.25;
        vfx.sprite(c.x, cy + 0.6, c.z, c.free ? 4.2 : 2.6 + c.tier, gl[0] * 0.45 * pulse, gl[1] * 0.45 * pulse, gl[2] * 0.45 * pulse);
        if (c.tier >= 1 || c.free) { const hgt = c.free ? 9 : c.tier === 2 ? 7 : 4; for (let i = 0; i < hgt; i++) vfx.sprite(c.x, cy + 1 + i * 0.9, c.z, 1.5 - i * 0.07, gl[0] * 0.2, gl[1] * 0.2, gl[2] * 0.2); }
        if (c.tier >= 1 && Math.random() < dt * 3) vfx.emit(c.x + (Math.random() - 0.5) * 1.2, cy + 0.6, c.z + (Math.random() - 0.5) * 0.8, 0, 1.2, 0, c.tier === 2 ? '#ffe9a0' : '#cfe8ff', 0.4, 1.1, -0.4, 0.3);
        if (dd < 16) { const cost = chestCost(G, c); labels.push({ x: c.x, y: cy + 1.9, z: c.z, t: ['Trekiste', 'Jernkiste', 'Gullkiste'][c.tier], s: cost ? cost + ' sølv' : 'Gratis', col: G.silver >= cost ? '#ffe9a0' : '#ff7a6a' }); }
      } else if (c.t < 1.1) { const f = 1 - c.t / 1.1; vfx.sprite(c.x, cy + 0.8, c.z, 5 * f, gl[0] * f, gl[1] * f, gl[2] * f); for (let i = 0; i < 8; i++) vfx.sprite(c.x, cy + 1 + i * 1.1 * (1 + c.t), c.z, 1.5 * f, gl[0] * 0.35 * f, gl[1] * 0.35 * f, gl[2] * 0.35 * f); }
    }
    for (const [id, g] of chestObjs) if (!seenC.has(id)) { scene.remove(g); chestObjs.delete(id); }
    // lysstolpe når en gave tas imot
    if (V.pillar) { const pl = V.pillar; pl.t += dt; const f = 1 - pl.t / pl.life; if (f <= 0) V.pillar = null; else for (let i = 0; i < 12; i++) vfx.sprite(pl.x, H(pl.x, pl.z) + 0.5 + i * 1.1, pl.z, 2.2 * f + 0.4, pl.col.r * 0.6 * f, pl.col.g * 0.6 * f, pl.col.b * 0.6 * f); }
    // ---- altere ----
    let nearS = null, nd = 1e9;
    for (const s of G.shrines) {
      const dd = Math.hypot(s.x - p.x, s.z - p.z), sy = H(s.x, s.z); let g = shrineObjs.get(s.id);
      if (dd > 80) { if (g) g.visible = false; continue; }
      if (!g) { g = makeShrine(s); shrineObjs.set(s.id, g); } g.visible = true; g.position.set(s.x, sy, s.z); g.rotation.y = s.id * 1.3;
      const cc = g.userData.col, gem = g.userData.gem;
      if (gem) { if (gem.userData.y0 == null) gem.userData.y0 = gem.position.y; gem.position.y = gem.userData.y0 + Math.sin(time * 1.6 + s.id) * 0.12 - (s.used ? 0.3 : 0); gem.rotation.y = time * 1.4; gem.material.emissiveIntensity = s.used ? 0.15 : 2.4 + Math.sin(time * 3) * 0.5; if (s.used) gem.scale.setScalar(0.7); }
      const pr = g.userData.prog; pr.material.opacity = s.hold > 0 ? 0.35 + 0.5 * (s.hold / 0.8) : 0; pr.scale.setScalar(2.4 + 1.6 * (s.hold / 0.8));
      if (!s.used) {
        vfx.sprite(s.x, sy + 2.9, s.z, 3.4 + Math.sin(time * 3 + s.id) * 0.4, cc.r * 0.7, cc.g * 0.7, cc.b * 0.7); vfx.sprite(s.x, sy + 0.4, s.z, 4.5, cc.r * 0.18, cc.g * 0.18, cc.b * 0.18);
        if (Math.random() < dt * 8) vfx.emit(s.x + (Math.random() - 0.5) * 1.2, sy + 1.2, s.z + (Math.random() - 0.5) * 1.2, 0, 1.4, 0, '#' + cc.getHexString(), 0.45, 1.2, -0.3, 0.3);
        if (dd < nd) { nd = dd; nearS = s; }
        if (dd < 18) { const cst = shrineCost(G, s); labels.push({ x: s.x, y: sy + 4.1, z: s.z, t: SHRINES[s.kind].name, s: cst ? cst + ' sølv' : (s.kind === 'kamp' ? 'Hold F: kall på eliter' : 'Hold F: ofre blod'), col: G.silver >= cst ? '#' + cc.getHexString() : '#ff7a6a' }); }
      } else if (g.userData.gem) vfx.sprite(s.x, sy + 2.2, s.z, 1.2, cc.r * 0.1, cc.g * 0.1, cc.b * 0.1);
    }
    if (nearS && nd < 22) { const cc = shrineObjs.get(nearS.id).userData.col; shrineLight.color.copy(cc); shrineLight.position.set(nearS.x, H(nearS.x, nearS.z) + 3, nearS.z); shrineLight.intensity = 26; } else shrineLight.intensity = 0;
    // droner
    { const seenD = new Set();
      G.drones.forEach((d, i) => {
        seenD.add(d.id); let g = droneObjs.get(d.id);
        if (!g) { const src = models['d' + d.type]; g = new THREE.Group(); if (src) { const o = src.clone(true); o.scale.setScalar(1.0); o.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.add(o); } else g.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshStandardMaterial({ color: 0x9aa3b2 }))); scene.add(g); droneObjs.set(d.id, g); }
        const hy = H(d.x, d.z) + 1.25 + Math.sin(time * 2.4 + i * 1.7) * 0.12;
        g.position.set(d.x, hy, d.z); g.rotation.y = d.face = Math.atan2(p.x - d.x, p.z - d.z) + Math.PI + Math.sin(time + i) * 0.1; g.rotation.z = Math.sin(time * 1.7 + i) * 0.08;
        const dc = d.type === 'gun' ? [1, 0.8, 0.25] : d.type === 'heal' ? [0.3, 1, 0.5] : d.type === 'mis' ? [1, 0.45, 0.35] : [1, 0.6, 0.2];
        vfx.sprite(d.x, hy + 0.35, d.z, 0.9, dc[0] * 0.5, dc[1] * 0.5, dc[2] * 0.5);
        if (d.type === 'inc' && Math.random() < dt * 14) vfx.emit(d.x + (Math.random() - 0.5) * 0.3, hy, d.z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 2, 0.5, (Math.random() - 0.5) * 2, '#ff9a2a', 0.7, 0.5, 0.3, 0.2);
      });
      for (const [id, g] of droneObjs) if (!seenD.has(id)) { scene.remove(g); droneObjs.delete(id); } }
    // feller
    G.traps.forEach((t, i) => { let m = trapMeshes[i]; if (!m) { m = new THREE.Mesh(trapGeo, trapMat); m.castShadow = true; trapMeshes.push(m); scene.add(m); } m.visible = true; m.position.set(t.x, H(t.x, t.z) + 0.1, t.z); m.scale.setScalar(t.r / 0.55 * 0.8); vfx.sprite(t.x, H(t.x, t.z) + 0.2, t.z, t.r * 1.5, 0.28, 0.26, 0.2); });
    for (let i = G.traps.length; i < trapMeshes.length; i++) trapMeshes[i].visible = false;
    // telegrafer
    const live = new Set();
    for (const t of G.tele) {
      live.add(t.id); const o = teleObj(t); const pr = clamp(t.t / t.dur, 0, 1); const y = H(t.x, t.z) + 0.15;
      for (const m of [o.outer, o.inner]) { m.position.set(t.x, y, t.z); }
      if (t.shape === 'circle') { o.outer.scale.set(t.r, 1, t.r); o.inner.scale.set(t.r * pr, 1, t.r * pr); o.edge.position.set(t.x, y, t.z); o.edge.scale.set(t.r, 1, t.r); o.edge.rotation.y = time * 0.8; o.edge.material.opacity = 0.6 + 0.4 * Math.sin(time * 14 + pr * 8) * pr; if (pr > 0.7) vfx.sprite(t.x, y + 0.4, t.z, t.r * 1.2, 0.4 * pr, 0.1 * pr, 0.05 * pr); }
      else if (t.shape === 'cone') { o.outer.rotation.y = o.inner.rotation.y = -t.ang; o.outer.scale.set(t.r, 1, t.r); o.inner.scale.set(t.r * pr, 1, t.r * pr); }
      else { o.outer.rotation.y = o.inner.rotation.y = -t.ang; o.outer.scale.set(t.len, 1, t.w); o.inner.scale.set(t.len * pr, 1, t.w); }
      o.inner.material.opacity = 0.25 + 0.3 * pr;
    }
    for (const [id, o] of teles) if (!live.has(id)) { scene.remove(o.outer); scene.remove(o.inner); if (o.edge) scene.remove(o.edge); o.outer.material.dispose(); o.inner.material.dispose(); teles.delete(id); }
    // varde
    const v = G.varde;
    varde.visible = v.state !== 'hidden'; vRing.visible = v.state === 'charging' || v.state === 'idle';
    if (varde.visible) {
      varde.position.set(v.x, H(v.x, v.z), v.z); const lit = v.state === 'charging' || v.state === 'boss', vy = H(v.x, v.z);
      const fl = varde.getObjectByName('flame'), li = varde.getObjectByName('light'); fl.visible = lit; li.intensity = lit ? 60 + Math.sin(time * 12) * 12 : 0; fl.scale.set(0.7 + Math.sin(time * 14) * 0.08, 0.9 + Math.sin(time * 11) * 0.2, 0.7);
      if (lit) { vfx.sprite(v.x, vy + 3.4, v.z, 8 + Math.sin(time * 9) * 1, 1, 0.5, 0.12); vfx.sprite(v.x, vy + 3.2, v.z, 4.5, 1, 0.8, 0.35); vfx.sprite(v.x, vy + 5.2 + Math.sin(time * 7) * 0.3, v.z, 3.2, 0.9, 0.35, 0.08); if (Math.random() < dt * 40) vfx.emit(v.x + (Math.random() - 0.5), vy + 3.8, v.z + (Math.random() - 0.5), (Math.random() - 0.5) * 1.2, 2.5 + Math.random() * 2, (Math.random() - 0.5) * 1.2, Math.random() < 0.5 ? '#ff8a3c' : '#ffd27a', 0.55, 1.2, -0.6, 0.3); }
      else if (v.state === 'idle') vfx.sprite(v.x, vy + 2.7, v.z, 3, 0.35 + Math.sin(time * 3) * 0.1, 0.18, 0.05);
      vRing.position.set(v.x, vy + 0.12, v.z); vRing.scale.setScalar(v.state === 'charging' ? 14 : 3.2); vRing.material.opacity = v.state === 'charging' ? (v.inside ? 0.6 : 0.25) : 0.35;
      vProg.visible = v.state === 'charging'; if (vProg.visible) { vProg.position.set(v.x, vy + 0.1, v.z); vProg.scale.setScalar(14 * clamp(v.charge / 60, 0, 1)); }
    } else vProg.visible = false;
    // sprites, partikler, snø, lyn
    vfx.update(dt, G, time); vfx.end();
    // vær: fimbulstorm
    const tgtFog = G.stormOn ? 0.026 : 0.0085; scene.fog.density += (tgtFog - scene.fog.density) * Math.min(1, dt * 0.8);
    scene.fog.color.lerp(_fogT.set(G.stormOn ? FOG_STORM : FOG_DAY), Math.min(1, dt)); scene.background.copy(scene.fog.color);
    if (composer && settings.post !== false) composer.render(dt); else renderer.render(scene, camera);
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
    for (const l of labels) {
      const s = V.project(l.x, l.y, l.z); if (s.behind) continue;
      octx.textAlign = 'center'; octx.lineJoin = 'round'; octx.lineWidth = 4; octx.strokeStyle = 'rgba(0,0,0,.85)';
      octx.font = '700 13px Inter, sans-serif'; octx.fillStyle = l.col; octx.strokeText(l.t, s.x, s.y); octx.fillText(l.t, s.x, s.y);
      if (l.s) { octx.font = '600 12px Inter, sans-serif'; octx.fillStyle = '#e8edf2'; octx.strokeText(l.s, s.x, s.y + 15); octx.fillText(l.s, s.x, s.y + 15); }
      if (l.bar != null) { octx.fillStyle = 'rgba(0,0,0,.7)'; octx.fillRect(s.x - 30, s.y + 5, 60, 6); octx.fillStyle = l.col; octx.fillRect(s.x - 29, s.y + 6, 58 * l.bar, 4); }
    }
  };
  return V;
}
