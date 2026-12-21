// Tegning: three.js. Leser spilltilstand fra sim, endrer den aldri.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { animMat, animTime, ANIM_KIND } from './anim.js';
import { analyzeLegs } from './legs.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { makeWeapon, makeGear, paintTexture } from './gear.js';
import { ENEMIES, RARITY, SHRINES, AFFIXES } from '../data/defs.js';
import { PROP_KINDS } from '../data/props.js';
import { rockBlock, pillarGeo } from './rockgeo.js';
import { crystalCluster, stalactiteGeo, ceilingGeo } from './caveGeo.js';
import { buildLandmark } from './landmarks.js';
import { makeTree, makeBush, makeTuft, treeMaterial, TREE_STYLES, GROUND_COVER } from './treegeo.js';
import { SURVIVORS } from '../data/survivors.js';
import { H, T as TERR, vnoise, dipWeight, surfAt, caveCeil as caveCeilFn } from '../core/terrain.js';
import { createVfx } from './vfx.js';
import { chestCost, shrineCost, solidAt, TP_R } from '../game/sim.js';
import { rngMake, clamp } from '../core/util.js';

const TAU = Math.PI * 2;
const dummy = new THREE.Object3D(); dummy.rotation.order = 'YXZ';
const col = new THREE.Color();

// ---------- modeller ----------
const ANIMS = {};
let _base = '', _manifest = { models: {}, heroes: {} }, _loader = null; const _loading = new Set();
export async function loadModels(base, manifest) {
  const loader = new GLTFLoader(), out = {}; loader.setMeshoptDecoder(MeshoptDecoder);
  _base = base; _manifest = manifest; _loader = loader;
  const ids = Object.keys(manifest.models || {});
  await Promise.all(ids.map(id => new Promise(res => {
    const to = setTimeout(() => res(), 9000);
    loader.load(base + manifest.models[id] + '?v=49', g => { clearTimeout(to); out[id] = g.scene; if (g.animations && g.animations.length) ANIMS[id] = g.animations; res(); }, undefined, () => { clearTimeout(to); res(); });
  })));
  return out;
}

// meshopt/quantization gir heltallsattributter (normalisert). applyMatrix4 på dem klipper til [-1,1], så vi gjør dem om til flyttall først
function cloneF(src) {
  const g = src.clone();
  for (const k of ['position', 'normal', 'tangent', 'uv', 'uv1']) {
    const a = g.attributes[k]; if (!a || a.array instanceof Float32Array) continue;
    const n = a.count, sz = a.itemSize, arr = new Float32Array(n * sz);
    for (let i = 0; i < n; i++) { arr[i * sz] = a.getX(i); if (sz > 1) arr[i * sz + 1] = a.getY(i); if (sz > 2) arr[i * sz + 2] = a.getZ(i); if (sz > 3) arr[i * sz + 3] = a.getW(i); }
    g.setAttribute(k, new THREE.BufferAttribute(arr, sz));
  }
  return g;
}
function mergedGeo(root) {
  root.updateMatrixWorld(true);
  const geos = [];
  root.traverse(o => {
    if (!o.isMesh) return;
    const g = cloneF(o.geometry); g.applyMatrix4(o.matrixWorld);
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
  root.traverse(o => { if (!r && o.isMesh) { const g = cloneF(o.geometry); g.applyMatrix4(o.matrixWorld); if (!g.attributes.normal) g.computeVertexNormals(); g.computeBoundingBox(); const m = Array.isArray(o.material) ? o.material[0] : o.material; r = { geo: g, mat: m }; } });
  return r;
}
// tregeometri med vertexfarger, uten UV
function colorGeo(root) {
  if (!root) return null; root.updateMatrixWorld(true); const geos = [];
  root.traverse(o => { if (!o.isMesh) return; let g = cloneF(o.geometry); g.applyMatrix4(o.matrixWorld); if (g.index) g = g.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals();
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
const POSE_ALIAS = { n_beetle: 'draug', n_queen: 'draug', n_lemurian: 'jernvarg', n_wisp: 'myling', n_jellyfish: 'rotesopp', n_imp: 'svartalv', n_vulture: 'vulture', n_bison: 'bison', n_golem: 'skogtroll', n_titan: 'angerboda', n_mithrix: 'angerboda', n_hermit: 'bison', n_templar: 'skogtroll', n_sniper: 'svartalv', n_healer: 'myling', n_diver: 'myling', n_summoner: 'draug', n_burrower: 'draug', n_spitter: 'rotesopp', n_vagrant: 'svartalv', n_grove: 'angerboda', n_scav: 'angerboda', n_wyrm: 'draug', n_fenrir: 'bison', n_surtr: 'angerboda', n_troll: 'skogtroll', n_draugr: 'draug', n_hel: 'angerboda', n_nidhogg: 'vulture' };
function enemyPose(type, e, t, out) {
  type = POSE_ALIAS[type] || type;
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
function makeBall(sv) {
  const g = new THREE.Group(), col = new THREE.Color(sv.tint || '#e8b040');
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.28, metalness: 0.4, roughness: 0.45 })); body.castShadow = true; g.add(body);
  const dark = new THREE.MeshStandardMaterial({ color: 0x23201c, metalness: 0.7, roughness: 0.5 });
  for (const r of [[0, 0, 0], [Math.PI / 2, 0, 0], [0, 0, Math.PI / 2]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(1.005, 0.045, 8, 40), dark); t.rotation.set(...r); g.add(t); }
  const red = new THREE.MeshStandardMaterial({ color: 0xb02a22, metalness: 0.4, roughness: 0.5 });
  for (const d of [[1, 0.2, 0.3], [-0.6, 0.8, 0.2], [0.1, -0.4, 0.9], [-0.3, -0.7, -0.6]]) { const v = new THREE.Vector3(...d).normalize(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 14), red); m.position.copy(v).multiplyScalar(1.0); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); g.add(m); }
  const eye = new THREE.MeshBasicMaterial({ color: 0xffc040 }); const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), eye); e.position.set(0.0, 0.2, 0.98); g.add(e);
  g.userData.rot = new THREE.Quaternion(); g.userData.sq = 0; return g;
}
const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qc = new THREE.Quaternion(), _ea = new THREE.Euler();
// kantlys (fresnel) gir figurene avstand fra bakgrunnen
function rimMat(m, col = 0x9cc4ff, k = 0.55, pw = 2.6) {
  const c = new THREE.Color(col);
  m.onBeforeCompile = sh => {
    sh.uniforms.uRim = { value: c };
    sh.fragmentShader = 'uniform vec3 uRim;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `{ float rf = pow(1.0 - clamp(dot(normal * inversesqrt(max(dot(normal, normal), 1e-6)), vViewPosition * inversesqrt(max(dot(vViewPosition, vViewPosition), 1e-6))), 0.0, 1.0), ${pw.toFixed(1)}); outgoingLight += uRim * rf * ${k.toFixed(2)}; }\n#include <opaque_fragment>`);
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
const SAFE = { // fjerner NaN/Inf og ekstreme HDR-verdier før bloom (ellers kan lyseffekter gi svarte flekker)
  uniforms: { tDiffuse: { value: null }, uPx: { value: new THREE.Vector2(1 / 1280, 1 / 720) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uPx; varying vec2 vUv;
    bool bad(vec3 c){ return !(c.r == c.r) || !(c.g == c.g) || !(c.b == c.b) || c.r > 60000.0 || c.g > 60000.0 || c.b > 60000.0; }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (bad(c)) { // fyll fra naboer i stedet for svart
        vec3 s = vec3(0.0); float n = 0.0;
        for (int i = 1; i <= 3; i++) { float d = float(i) * 2.0;
          vec3 a = texture2D(tDiffuse, vUv + vec2(d, 0.0) * uPx).rgb; if (!bad(a)) { s += a; n += 1.0; }
          vec3 b = texture2D(tDiffuse, vUv - vec2(d, 0.0) * uPx).rgb; if (!bad(b)) { s += b; n += 1.0; }
          vec3 e = texture2D(tDiffuse, vUv + vec2(0.0, d) * uPx).rgb; if (!bad(e)) { s += e; n += 1.0; }
          vec3 f = texture2D(tDiffuse, vUv - vec2(0.0, d) * uPx).rgb; if (!bad(f)) { s += f; n += 1.0; } }
        c = n > 0.0 ? s / n : vec3(0.0); }
      gl_FragColor = vec4(clamp(c, vec3(0.0), vec3(6.0)), 1.0); }`
};
const _pose = { y: 0, rx: 0, rz: 0, sy: 1, sxz: 1 };

export function createView(canvas, models) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let dprCap = 1.5; const dprNow = () => Math.min(devicePixelRatio || 1, dprCap);
  renderer.setPixelRatio(dprNow());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8dbbd8);
  scene.fog = new THREE.FogExp2(0x8dbbd8, 0.0045);
  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 700);
  // lys: sol som nøkkel, himmelfarge som fyll og kjølig kantlys (settes per bane)
  const hemi = new THREE.HemisphereLight(0xbcd8f4, 0x6d7a45, 1.1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d0, 3.4); const sunOff = new THREE.Vector3(-24, 28, 14); sun.position.copy(sunOff); scene.add(sun); scene.add(sun.target);
  { const small = Math.min(innerWidth, innerHeight) < 600; sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); const sc = sun.shadow.camera; sc.left = -46; sc.right = 46; sc.top = 46; sc.bottom = -46; sc.near = 1; sc.far = 130; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.06; sun.shadow.radius = 3; }
  const rimL = new THREE.DirectionalLight(0x9cc8ff, 0.7); rimL.position.set(22, 9, -18); scene.add(rimL); scene.add(rimL.target);

  // etterbehandling: bloom, tonemapping, fargegradering + vignett
  let composer = null, bloom = null, safePass = null;
  function initComposer() {
    try {
      const w = innerWidth, h = innerHeight, dpr = renderer.getPixelRatio();
      const rt = new THREE.WebGLRenderTarget(w * dpr, h * dpr, { type: THREE.HalfFloatType, samples: 2 });
      composer = new EffectComposer(renderer, rt); composer.setPixelRatio(dpr); composer.setSize(w, h);
      composer.addPass(new RenderPass(scene, camera)); safePass = new ShaderPass(SAFE); safePass.uniforms.uPx.value.set(1 / (w * dpr), 1 / (h * dpr)); composer.addPass(safePass);
      bloom = new UnrealBloomPass(new THREE.Vector2(w >> 1, h >> 1), 0.32, 0.55, 0.92); composer.addPass(bloom);
      composer.addPass(new OutputPass());
      composer.addPass(new ShaderPass(GRADE));
    } catch (err) { console.warn('post av', err); composer = null; }
  }
  initComposer();

  // ---------- himmel ----------
  const skyU = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 uTop, uHor, uSun, uSunCol; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float h = clamp(d.y, 0.0, 1.0); vec3 c = mix(uHor, uTop, pow(h, 0.5));
        float s = max(dot(d, normalize(uSun)), 0.0); c += uSunCol * (pow(s, 1200.0) * 8.0 + pow(s, 48.0) * 0.45 + pow(s, 5.0) * 0.1);
        c = mix(c, uHor * 0.85, smoothstep(0.0, -0.25, d.y)); gl_FragColor = vec4(c, 1.0); }`,
  }));
  sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
  const starGeo = new THREE.BufferGeometry(); { const n = 900, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, t = Math.random() * TAU, r = Math.sqrt(1 - u * u); a[i * 3] = r * Math.cos(t) * 480; a[i * 3 + 1] = Math.abs(u) * 480 * 0.9 + 20; a[i * 3 + 2] = r * Math.sin(t) * 480; } starGeo.setAttribute('position', new THREE.BufferAttribute(a, 3)); }
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9, depthWrite: false })); stars.frustumCulled = false; stars.visible = false; scene.add(stars);

  // ---------- terreng ----------
  const tl = new THREE.TextureLoader(), TB = 'fimbulnatt/assets/tex/';
  const ltex = (f, srgb) => { const t = tl.load(TB + f); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const tmat = new THREE.MeshStandardMaterial({ vertexColors: true, map: ltex('fg_diff.jpg', true), normalMap: ltex('fg_nor_gl.jpg'), roughnessMap: ltex('fg_rough.jpg'), roughness: 1, metalness: 0 });
  // teksturen gir bare detalj (lysstyrke); fargen kommer fra banens palett i vertexfargene
  tmat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP\n vec4 sdc = texture2D( map, vMapUv ); float lum = dot(sdc.rgb, vec3(0.299, 0.587, 0.114)); diffuseColor.rgb *= vec3(clamp(lum * 2.4, 0.45, 1.6));\n#endif`); };
  let terrain = null, liquid = null, liqMat = null, terrain_colAt = null;
  function buildTerrain(G) {
    if (terrain) { scene.remove(terrain); terrain.children.forEach(c => c.geometry.dispose()); terrain.userData.tg && terrain.userData.tg.dispose(); terrain = null; }
    if (liquid) { scene.remove(liquid); liquid.geometry.dispose(); liquid = null; }
    const st = G.stage, R = G.R, SIZE = (R + 70) * 2, SEG = R > 170 ? 260 : R > 100 ? 190 : 130;
    const tg = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); tg.rotateX(-Math.PI / 2);
    const p = tg.attributes.position, n = p.count, cs = new Float32Array(n * 3), uv = tg.attributes.uv, REP = 6;
    const hs = new Float32Array(n); let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i), h = H(x, z); hs[i] = h; p.setY(i, h); uv.setXY(i, x / REP, z / REP); if (Math.hypot(x, z) < R - 6) { lo = Math.min(lo, h); hi = Math.max(hi, h); } }
    const cL = new THREE.Color(st.ground[0]), cM = new THREE.Color(st.ground[1]), cH = new THREE.Color(st.ground[2]), c = new THREE.Color(), rock = new THREE.Color().lerpColors(cH, new THREE.Color(0x777777), 0.55);
    const caveFl = rock.clone().multiplyScalar(0.5).lerp(new THREE.Color(st.ground[0]), 0.25), span = Math.max(2, hi - lo), step = SIZE / SEG, charC = new THREE.Color(0x0b0504), wetC = new THREE.Color(st.ground[0]).lerp(new THREE.Color(0x222a22), 0.35);
    const colAt = (x, z, h, slope, noDip) => { const r = Math.hypot(x, z);
      let t = clamp((h - lo) / span, 0, 1);
      const n1 = vnoise(x * 0.07 + 50, z * 0.07), n2 = vnoise(x * 0.5, z * 0.5);
      t = clamp(t + (n1 - 0.5) * 0.5, 0, 1);
      if (t < 0.5) c.lerpColors(cL, cM, t * 2); else c.lerpColors(cM, cH, (t - 0.5) * 2);
      c.lerp(rock, clamp((slope - 0.55) * 1.6, 0, 0.8));
      if (!noDip && TERR.dips.length) { const dw = dipWeight(x, z); if (dw > 0.02) { c.lerp(caveFl, clamp(dw * 1.25, 0, 0.9)); } }
      c.multiplyScalar(0.84 + n2 * 0.3);
      { // store flekker i en litt annen nyanse, så flatene ikke blir ensfargede
        const n3 = vnoise(x * 0.021 + 200, z * 0.021 - 90), n4 = vnoise(x * 0.045 - 30, z * 0.045 + 140);
        c.offsetHSL((n3 - 0.5) * 0.07, (n4 - 0.5) * 0.12, (n3 - 0.5) * 0.09 + (n4 - 0.5) * 0.05);
      }
      if (TERR.water > -50) {
        const dw = h - TERR.water;
        if (TERR.liq === 'lava') { const k = clamp(1 - (dw - 0.1) / 1.6, 0, 1); if (k > 0) { c.lerp(charC, k * 0.7); } if (dw < 0.9) { const g = clamp(1 - dw / 0.9, 0, 1); c.r += g * g * 0.35; c.g += g * g * 0.08; } }
        else if (dw < 1.1) { const k = clamp(1 - (dw + 0.3) / 1.4, 0, 1); c.lerp(wetC, k * 0.45); c.multiplyScalar(1 - k * 0.22); }
      }
      if (r > R - 5) c.multiplyScalar(clamp(1 - (r - (R - 5)) / 30, 0.35, 1));

      return c; };
    terrain_colAt = colAt;
    for (let i = 0; i < n; i++) {
      const x = p.getX(i), z = p.getZ(i), h = hs[i];
      const gx = H(x + step, z) - H(x - step, z), gz = H(x, z + step) - H(x, z - step), slope = Math.hypot(gx, gz) / (2 * step);
      colAt(x, z, h, slope);
      cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b;
    }
    tg.setAttribute('color', new THREE.BufferAttribute(cs, 3)); tg.computeVertexNormals();
    // terrenget deles i fliser med egen avgrensning, slik at kamera og sol hopper over det som ikke er i nærheten
    terrain = new THREE.Group(); terrain.userData.tg = tg;
    { const NT = SEG > 150 ? 10 : 6, per = Math.ceil(SEG / NT), ia = tg.index.array;
      for (let ty = 0; ty < NT; ty++) for (let tx = 0; tx < NT; tx++) {
        const ix0 = tx * per, ix1 = Math.min(SEG, ix0 + per), iy0 = ty * per, iy1 = Math.min(SEG, iy0 + per); if (ix0 >= SEG || iy0 >= SEG) continue;
        const arr = new Uint32Array((ix1 - ix0) * (iy1 - iy0) * 6); let o = 0;
        for (let iy = iy0; iy < iy1; iy++) for (let ix = ix0; ix < ix1; ix++) { const q = (iy * SEG + ix) * 6; for (let k = 0; k < 6; k++) arr[o++] = ia[q + k]; }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', tg.attributes.position); g.setAttribute('normal', tg.attributes.normal); g.setAttribute('uv', tg.attributes.uv); g.setAttribute('color', tg.attributes.color); g.setIndex(new THREE.BufferAttribute(arr, 1)); { let ylo = 1e9, yhi = -1e9; for (let iy = iy0; iy <= iy1; iy++) for (let ix = ix0; ix <= ix1; ix++) { const h = hs[iy * (SEG + 1) + ix]; if (h < ylo) ylo = h; if (h > yhi) yhi = h; }
          const x0 = -SIZE / 2 + ix0 * step, x1 = -SIZE / 2 + ix1 * step, z0 = -SIZE / 2 + iy0 * step, z1 = -SIZE / 2 + iy1 * step;
          g.boundingBox = new THREE.Box3(new THREE.Vector3(x0, ylo, z0), new THREE.Vector3(x1, yhi, z1)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); }
        const m = new THREE.Mesh(g, tmat); m.receiveShadow = true; terrain.add(m);
      } }
    scene.add(terrain);
    if (TERR.water > -50) {
      // væske: eget rutenett med dybde per punkt. Kystlinjen blir glatt (alt over vann forkastes i fragmentet), med skum, farge etter dybde og bølger.
      const kind = TERR.liq || 'water', lava = kind === 'lava', col = new THREE.Color((st.terrain && st.terrain.liqCol) || st.liqCol || '#3a7a90');
      const lg = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); lg.rotateX(-Math.PI / 2);
      const lp = lg.attributes.position, dep = new Float32Array(lp.count);
      for (let i = 0; i < lp.count; i++) { dep[i] = TERR.water - hs[i]; lp.setY(i, TERR.water); }
      lg.setAttribute('aDepth', new THREE.BufferAttribute(dep, 1));
      { const ia = lg.index.array, keep = []; for (let q = 0; q < ia.length; q += 3) { if (dep[ia[q]] > -0.6 || dep[ia[q + 1]] > -0.6 || dep[ia[q + 2]] > -0.6) keep.push(ia[q], ia[q + 1], ia[q + 2]); } lg.setIndex(keep); }
      lg.computeBoundingSphere(); lg.computeBoundingBox();
      liqMat = new THREE.ShaderMaterial({
        uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uCol: { value: col }, uKind: { value: lava ? 1 : kind === 'tar' ? 2 : kind === 'sulfur' ? 3 : 0 }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() }, uSky: { value: new THREE.Color() } }]),
        fog: true, transparent: true, depthWrite: false, toneMapped: !lava,
        vertexShader: `attribute float aDepth; varying float vD; varying vec3 vW;
          #include <fog_pars_vertex>
          void main(){ vD = aDepth; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
          }`,
        fragmentShader: `uniform float uTime; uniform vec3 uCol, uSun, uSunCol, uAmb, uSky; uniform float uKind; varying float vD; varying vec3 vW;
          #include <fog_pars_fragment>
          float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
          float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
          float fb(vec2 p){ return vn(p) * 0.6 + vn(p * 2.13 + 7.0) * 0.4; }
          void main(){
            float d = vD; if (d < 0.0) discard;
            vec2 p = vW.xz; float t = uTime;
            vec3 col; float a;
            if (uKind > 0.5 && uKind < 1.5) {
              // lava: glødende strøm med mørk skorpe som driver sakte, tykkere skorpe langs kanten
              vec2 q = p * 0.16 + vec2(t * 0.025, t * 0.012);
              float f = fb(q + fb(q * 1.7 + t * 0.03) * 1.2);
              float crust = smoothstep(0.50, 0.68, f) + smoothstep(0.9, 0.0, d) * 0.85;
              crust = clamp(crust, 0.0, 1.0);
              float pulse = 0.88 + 0.12 * sin(t * 1.3 + f * 9.0);
              vec3 hot = mix(uCol * 1.5, vec3(1.0, 0.82, 0.3), smoothstep(0.55, 0.2, f)) * pulse;
              col = mix(hot, vec3(0.09, 0.025, 0.015) + uCol * 0.05, crust * 0.92);
              col += uCol * 0.55 * smoothstep(0.7, 0.3, crust) * (0.5 + 0.5 * sin(t * 0.9 + p.x * 0.3 + p.y * 0.2));
              a = 1.0;
            } else {
              vec2 e = vec2(0.35, 0.0);
              float sp = uKind > 2.5 ? 0.6 : 1.0;
              float w0 = fb(p * 0.55 * sp + vec2(t * 0.11, t * 0.07));
              float wx = fb((p + e.xy) * 0.55 * sp + vec2(t * 0.11, t * 0.07)), wz = fb((p + e.yx) * 0.55 * sp + vec2(t * 0.11, t * 0.07));
              vec3 N = normalize(vec3((w0 - wx) * (uKind > 1.5 && uKind < 2.5 ? 0.9 : 2.2), 1.0, (w0 - wz) * (uKind > 1.5 && uKind < 2.5 ? 0.9 : 2.2)));
              vec3 V = normalize(cameraPosition - vW);
              float fr = pow(1.0 - max(dot(N, V), 0.0), 3.0);
              float deepK = smoothstep(0.1, 3.2, d);
              vec3 shallow = uCol * 1.45 + uSky * 0.06, deep = uCol * 0.55;
              col = mix(shallow, deep, deepK) * (0.8 + 0.4 * w0);
              col *= clamp(uAmb + uSunCol * 0.12, 0.28, 1.35);
              col = mix(col, uSky * (0.55 + 0.5 * w0), fr * (uKind > 1.5 && uKind < 2.5 ? 0.18 : 0.5));
              vec3 R = reflect(-V, N); float sg = pow(max(dot(R, normalize(uSun)), 0.0), uKind > 1.5 && uKind < 2.5 ? 40.0 : 90.0);
              col += uSunCol * sg * 0.55;
              if (uKind > 2.5) col += uCol * 0.35 * (0.6 + 0.4 * sin(t * 0.8 + w0 * 8.0));
              float foam = smoothstep(0.55, 0.0, d) * (0.45 + 0.55 * fb(p * 1.3 + t * 0.35)) + smoothstep(0.07, 0.0, abs(fb(p * 0.9 - t * 0.12) - 0.55)) * smoothstep(1.4, 0.2, d) * 0.35;
              if (uKind > 1.5 && uKind < 2.5) foam *= 0.25;
              col = mix(col, clamp(uSky * 0.6 + vec3(0.55), 0.0, 1.0) * clamp(uAmb + 0.25, 0.5, 1.1), clamp(foam, 0.0, 0.85));
              a = (uKind > 1.5 && uKind < 2.5) ? 0.97 : mix(0.5, 0.93, smoothstep(0.0, 1.6, d));
              a = max(a, clamp(foam, 0.0, 0.85));
              a *= smoothstep(0.0, 0.12, d);
            }
            gl_FragColor = vec4(col, a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            #include <fog_fragment>
          }`,
      });
      liqMat.userData.lava = lava; liqMat.userData.base = col.clone();
      liquid = new THREE.Mesh(lg, liqMat); liquid.renderOrder = 2; liquid.frustumCulled = false; scene.add(liquid);
    }
  }

  // automatisk benfinning: samme analyse brukes for instanserte monstre og elite/boss-kopier av samme modell
  const legMemo = {};
  function legInfo(key, kind) {
    if (key in legMemo) return legMemo[key]; const src = models[key]; let info = null;
    if (src && (kind === 1 || kind === 2)) { try { const g = mergedGeo(src); info = analyzeLegs(g.attributes.position.array, kind, key); } catch (err) { info = null; } }
    return (legMemo[key] = info);
  }
  function addLegAttr(geo, info, relM) {
    if (!info || geo.attributes.aLeg) return; const pa = geo.attributes.position, n = pa.count, P = new Float32Array(n * 3), v = new THREE.Vector3();
    for (let i = 0; i < n; i++) { v.fromBufferAttribute(pa, i); if (relM) v.applyMatrix4(relM); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
    geo.setAttribute('aLeg', new THREE.BufferAttribute(info.weights(P), 4));
  }
  // ---------- fiender (instansiert) ----------
  // enemyer (instansiert)
  const etypes = {};
  for (const id in ENEMIES) {
    const d = ENEMIES[id]; const src = models[d.model];
    const tp = src && d.tex ? texturedPart(src) : null; // nye Hyper3D-monstre: teksturert, ett materiale per type
    let geo = tp ? tp.geo : (src ? mergedGeo(src) : null); if (!geo) geo = fallbackGeo(d.col, 1.3);
    const emat = tp ? rimMat(tp.mat.clone(), 0xaed0ff, 0.35) : rimMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.05 }));
    const ak = ANIM_KIND[d.model];
    if (ak && src) { geo.computeBoundingBox(); geo.setAttribute('aAnim', new THREE.InstancedBufferAttribute(new Float32Array(1400 * 4), 4).setUsage(THREE.DynamicDrawUsage)); const li = legInfo(d.model, ak); addLegAttr(geo, li, null); animMat(emat, ak, geo.boundingBox, true, null, li); }
    const mesh = new THREE.InstancedMesh(geo, emat, 1400);
    mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(1400 * 3).fill(1), 3);
    mesh.frustumCulled = false; mesh.castShadow = true; mesh.count = 0; scene.add(mesh); etypes[id] = { mesh, n: 0 };
  }
  const specials = new Map();
  function makeSpecial(e) {
    const key = e.model, src = models[key];
    let o;
    if (src) { o = src.clone(true); o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); { const dd = e.def; if (dd && dd.col && !dd.tex) m.material.color.lerp(new THREE.Color(dd.col), 0.45); } } }); }
    else { o = new THREE.Mesh(fallbackGeo(e.boss ? '#5a2a50' : '#7a3a2a', 2.2), new THREE.MeshLambertMaterial({ vertexColors: true })); }
    o.traverse(m => { if (m.isMesh) m.castShadow = true; }); const g = new THREE.Group(); g.add(o); g.userData.inner = o;
    g.userData.anims = [];
    { const ak = ANIM_KIND[key]; if (src && ak) { o.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(o), inv = new THREE.Matrix4().copy(o.matrixWorld).invert(); o.traverse(m => { if (m.isMesh) { const rel = inv.clone().multiply(m.matrixWorld), li = legInfo(key, ak); addLegAttr(m.geometry, li, rel); animMat(m.material, ak, box, false, rel, li); g.userData.anims.push(m.material.userData.uA); } }); } }
    if (e.affix) {
      const ac = new THREE.Color(AFFIXES[e.affix].col); g.userData.aff = ac;
      o.traverse(m => { if (m.isMesh && m.material.color) m.material.color.lerp(ac, 0.28); });
      const rm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: vfx.tex.ring, color: ac, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0.8 }));
      rm.position.y = 0.12; rm.scale.setScalar(2.0); rm.renderOrder = 8; g.add(rm); g.userData.ring = rm;
      if (e.affix === 'is') { const am = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: vfx.tex.disc, color: ac, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0.22 })); am.position.y = 0.1; am.scale.setScalar(6 / (e.scale || 1)); am.renderOrder = 7; g.add(am); }
    }
    scene.add(g); return g;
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
  const SH_MODEL = { blod: 'sh_blood', lykke: 'sh_chance', kamp: 'sh_combat', berg: 'sh_mountain', storm: 'sh_mountain', dyp: 'sh_mountain', utstyr: 'sh_barrel', maane: 'sh_lunar', skriver1: 'sh_printer', skriver2: 'sh_printer', kjel1: 'sh_cauldron', kjel2: 'sh_cauldron' };
  function makeShrine(s) {
    const g = new THREE.Group(), cc = new THREE.Color(SHRINES[s.kind].col);
    const dk = SHRINES[s.kind].drone;
    const shm = SH_MODEL[s.kind] && models[SH_MODEL[s.kind]];
    if (shm) {
      const o = shm.clone(true); o.scale.setScalar(1.3);
      o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.material = m.material.clone(); if (m.material.color) m.material.color.lerp(cc, 0.16); m.material.emissive = cc.clone(); if (m.material.map) m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = 0.3; (g.userData.shm || (g.userData.shm = [])).push(m.material); } });
      g.add(o);
      const rg = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.45, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: cc, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      rg.position.y = 0.06; g.add(rg);
    } else if (dk && models['d' + dk]) {
      const o = models['d' + dk].clone(true); o.scale.setScalar(1.7); o.rotation.set(0.45, 0.6, 0.3); o.position.y = 0.15;
      o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.material = m.material.clone(); if (m.material.color) m.material.color.multiplyScalar(0.55); if (m.material.emissive) m.material.emissiveIntensity = 0.25; } });
      g.add(o);
    } else if (models.altar) {
      const o = models.altar.clone(true); o.scale.setScalar(1.35);
      o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; if (m.name.startsWith('gem') || m.name.startsWith('rune')) { m.material = m.material.clone(); m.material.color.copy(cc); m.material.emissive = cc.clone(); m.material.emissiveIntensity = 2.4; if (m.name.startsWith('gem')) g.userData.gem = m; } } });
      g.add(o);
    } else g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.9, 1.6, 8), new THREE.MeshStandardMaterial({ color: 0x6b7078 })));
    const shp = shm ? null : SHRINES[s.kind].shape;
    if (shp) {
      const em = new THREE.MeshStandardMaterial({ color: cc.clone().multiplyScalar(0.5), emissive: cc, emissiveIntensity: 1.3, roughness: 0.4, metalness: 0.3 }), dk2 = new THREE.MeshStandardMaterial({ color: 0x2c3138, roughness: 0.6, metalness: 0.6 });
      const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
      if (shp === 'cube') { add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.9), dk2), 0, 2.1, 0); add(new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.12, 0.94), em), 0, 2.45, 0); add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 1.4, 10), em), 0, 2.1, 0).rotation.z = Math.PI / 2; }
      else if (shp === 'orb') { const o = add(new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), em), 0, 2.3, 0); o.scale.set(1, 1.25, 1); g.userData.spin = o; add(new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.07, 8, 28), em), 0, 2.3, 0).rotation.x = 1.2; }
      else if (shp === 'printer') { add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 1.5), dk2), 0, 1.75, 0); add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.0, 0.2), dk2), -0.6, 2.4, -0.6); add(new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.0, 0.2), dk2), 0.6, 2.4, -0.6); add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.3), em), 0, 2.9, -0.6); const hd = add(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 8), em), 0, 2.4, 0.1); hd.rotation.x = Math.PI; g.userData.spin = hd; }
      else if (shp === 'cauldron') { add(new THREE.Mesh(new THREE.SphereGeometry(0.95, 18, 12, 0, TAU, Math.PI / 2, Math.PI / 2), dk2), 0, 2.1, 0).scale.set(1, 0.9, 1); add(new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 8, 26), dk2), 0, 2.1, 0).rotation.x = Math.PI / 2; add(new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), em), 0, 2.05, 0).rotation.x = -Math.PI / 2; }
    }
    const prog = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: vfx.tex.disc, color: cc, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0 }));
    prog.position.y = 0.12; prog.renderOrder = 8; g.add(prog); g.userData.prog = prog; g.userData.col = cc;
    scene.add(g); return g;
  }

  // ---------- trær, steiner og bygg ----------
  const treeGeos = ['tree_a', 'tree_b', 'tree_c'].map(k => colorGeo(models[k]));
  const solidGeo = (() => {
    const t = new THREE.CylinderGeometry(0.14, 0.22, 1.4, 5); t.translate(0, 0.7, 0);
    const f1 = new THREE.ConeGeometry(1.15, 2.2, 6); f1.translate(0, 2.0, 0);
    const f2 = new THREE.ConeGeometry(0.85, 1.9, 6); f2.translate(0, 3.1, 0);
    const f3 = new THREE.ConeGeometry(0.5, 1.4, 6); f3.translate(0, 4.0, 0);
    const parts = [[t, [0.2, 0.12, 0.07]], [f1, [0.06, 0.2, 0.12]], [f2, [0.07, 0.24, 0.14]], [f3, [0.1, 0.28, 0.16]]].map(([g, c]) => { g = g.toNonIndexed(); g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; });
    const sg = mergeGeometries(parts); sg.setAttribute('fol', new THREE.BufferAttribute(new Float32Array(sg.attributes.position.count).fill(1), 1)); return sg;
  })();
  const treeMat = treeMaterial(animTime);
  const procMemo = {}; const procTree = (style, seed) => { const k = style + seed; if (!procMemo[k]) { const g = makeTree(style, seed); procMemo[k] = g; } return procMemo[k]; };
  const bushMemo = {}; const procBush = (st, seed) => bushMemo[st + seed] || (bushMemo[st + seed] = makeBush(st, seed)); let tuftG = null;
  const phMemo = {}; const phPart = id => phMemo[id] || (phMemo[id] = phPart0(id)); const phPart0 = id => { const q = texturedPart(models[id]); if (!q) return null; const m = q.mat.clone(); const b = q.geo.boundingBox, sz = new THREE.Vector3(); b.getSize(sz); return { geo: q.geo, mat: m, size: Math.max(sz.x, sz.z), h: sz.y }; };
  const phRock = phPart('ph_boulder'), phStump = phPart('ph_stump'), phLog = phPart('ph_log');
  // prosedyrelt stein-materiale (banens farge ganger inn via instansfarge)
  const stoneU = { uTop: { value: new THREE.Color('#6f7f3c') } };
  function stoneMat(cap, vc) {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, vertexColors: !!vc });
    m.onBeforeCompile = sh => {
      sh.uniforms.uTop = stoneU.uTop;
      sh.vertexShader = 'varying vec3 vWP; varying vec3 vWN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);');
      sh.fragmentShader = `varying vec3 vWP; varying vec3 vWN; uniform vec3 uTop;
        float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
        ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { float nn = n3(vWP * 0.7) * 0.55 + n3(vWP * 2.3) * 0.3 + n3(vWP * 7.0) * 0.15;
          float strata = 0.5 + 0.5 * sin(vWP.y * 2.6 + n3(vWP * 0.35) * 5.0);
          vec3 st = diffuseColor.rgb * (0.55 + 0.75 * nn) * (0.86 + 0.14 * strata);
          float blk = smoothstep(0.93, 1.0, fract(vWP.y * 0.45)); st *= 1.0 - 0.28 * blk * (1.0 - abs(vWN.y));
          ${cap ? 'if (vWN.y > 0.7) st = uTop * (0.55 + 0.8 * nn);' : ''}
          diffuseColor.rgb = st; }`);
    };
    m.customProgramCacheKey = () => 'stone' + cap + (vc ? 'v' : '');
    return m;
  }
  const matMesa = stoneMat(true), matPillar = stoneMat(false), matMesaV = stoneMat(true, true), matStoneV = stoneMat(false, true);
  const boxG = new THREE.BoxGeometry(1, 1, 1), cylG = new THREE.CylinderGeometry(0.82, 1, 1, 10, 1);
  let worldMeshes = [], tpGroup = null, lodMeshes = [], caveCeil = null; const caveGlowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), glowCache = {};
  const tpParts = {};
  function buildWorld(G) {
    caveCeil = null;
    for (const m of worldMeshes) { scene.remove(m); if (m.dispose) m.dispose(); } worldMeshes = []; lodMeshes = [];
    for (const [, g] of chestObjs) scene.remove(g); chestObjs.clear();
    for (const [, g] of shrineObjs) scene.remove(g); shrineObjs.clear();
    for (const [, g] of droneObjs) scene.remove(g); droneObjs.clear();
    for (const [, g] of specials) scene.remove(g); specials.clear();
    for (const [, o] of zoneObjs) { scene.remove(o.g); } zoneObjs.clear();
    const st = G.stage;
    buildTerrain(G);
    // himmel, tåke og lys fra banens tema
    const fogC = new THREE.Color(st.fog); scene.background.copy(fogC); scene.fog.color.copy(fogC); scene.fog.density = st.fogD * ((G.mv && G.mv.fog) || 1); if (G.mv && G.mv.fogCol) { const mc = new THREE.Color(G.mv.fogCol); fogC.lerp(mc, 0.55); scene.background.copy(fogC); scene.fog.color.copy(fogC); }
    skyU.uTop.value.set(st.sky); skyU.uHor.value.copy(fogC);
    hemi.color.set(st.hemi[0]); hemi.groundColor.set(st.hemi[1]); hemi.intensity = st.hemi[2];
    sun.color.set(st.sun[0]); sun.intensity = st.sun[1]; sunOff.set(...st.sun[2]).multiplyScalar(1.1);
    skyU.uSun.value.copy(sunOff).normalize(); skyU.uSunCol.value.set(st.sun[0]);
    rimL.color.copy(new THREE.Color(st.sky).lerp(new THREE.Color(0xffffff), 0.4));
    stars.visible = !!st.stars; vfx.setWeather(st.particles || 'none');
    stoneU.uTop.value.set(st.ground[1]);
    const stoneC = new THREE.Color(st.ground[2]).lerp(new THREE.Color(0x8a8a86), 0.55);
    const CELL = 48;
    // del store instansgrupper i ruter, slik at kamera- og skyggebeskjæring kan hoppe over det som ikke er i nærheten
    const add = (m, lo) => {
      if (m.isInstancedMesh && m.count > 6) {
        const a = m.instanceMatrix.array, ca = m.instanceColor ? m.instanceColor.array : null, cells = new Map();
        for (let i = 0; i < m.count; i++) { const k = Math.floor(a[i * 16 + 12] / CELL) + ',' + Math.floor(a[i * 16 + 14] / CELL); let l = cells.get(k); if (!l) cells.set(k, l = []); l.push(i); }
        for (const [ck, l] of cells) {
          const c = new THREE.InstancedMesh(m.geometry, m.material, l.length);
          if (lo) { const [ci, cj] = ck.split(',').map(Number); c.userData.lod = { hi: m.geometry, lo, x: (ci + 0.5) * CELL, z: (cj + 0.5) * CELL }; lodMeshes.push(c); }
          l.forEach((src, j) => { c.instanceMatrix.array.set(a.subarray(src * 16, src * 16 + 16), j * 16); if (ca) { if (!c.instanceColor) c.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(l.length * 3), 3); c.instanceColor.array.set(ca.subarray(src * 3, src * 3 + 3), j * 3); } });
          c.instanceMatrix.needsUpdate = true; if (c.instanceColor) c.instanceColor.needsUpdate = true;
          c.castShadow = true; c.receiveShadow = true; c.computeBoundingSphere(); scene.add(c); worldMeshes.push(c);
        }
        m.dispose(); return m;
      }
      m.castShadow = true; m.receiveShadow = true; scene.add(m); worldMeshes.push(m); return m;
    };
    const rr = rngMake(G.seed + 7 + G.stageNo * 31);
    const tint = new THREE.Color(st.trees.tint);
    // trær
    const styles = TREE_STYLES[st.id];
    const groups = [[], [], []]; G.trees.forEach(t => groups[(t.k | 0) % 3].push(t));
    groups.forEach((arr, v) => {
      if (!arr.length) return;
      if (!styles) { // reserve: gamle modeller
        const geo = treeGeos[v] || solidGeo, real = !!treeGeos[v];
        const im = new THREE.InstancedMesh(geo, treeMat, arr.length);
        arr.forEach((t, i) => { dummy.position.set(t.x, t.y0 - 0.1, t.z); dummy.rotation.set(0, rr() * TAU, 0); const s = (real ? t.s * 0.52 : t.s * 0.7); dummy.scale.set(s, s * (0.9 + rr() * 0.3), s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.copy(tint).multiplyScalar(0.78 + rr() * 0.4); im.setColorAt(i, col); });
        add(im); return;
      }
      for (let sub = 0; sub < 2; sub++) {
        const part = arr.filter((_, i) => (i & 1) === sub); if (!part.length) continue;
        const im = new THREE.InstancedMesh(procTree(styles[v], v * 2 + sub + 1), treeMat, part.length);
        part.forEach((t, i) => { dummy.position.set(t.x, t.y0 - 0.15, t.z); dummy.rotation.set(0, rr() * TAU, 0); const s = t.s * 0.88; dummy.scale.set(s * (0.92 + rr() * 0.2), s * (0.88 + rr() * 0.3), s * (0.92 + rr() * 0.2)); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.copy(tint).multiplyScalar(0.8 + rr() * 0.4); if (rr() < 0.25) col.offsetHSL((rr() - 0.5) * 0.06, 0, 0); im.setColorAt(i, col); });
        add(im);
      }
    });
    // busker og gresstuster (kun pynt, ingen kollisjon)
    const gc = GROUND_COVER[st.id];
    if (gc && styles && G.trees.length) {
      const Rr = st.R, ground = new THREE.Color(st.ground[1]);
      const spots = (n, d0) => { const out = []; for (let i = 0; i < n * 3 && out.length < n; i++) { const a = rr() * TAU, d = d0 + Math.sqrt(rr()) * (Rr - 12 - d0), x = Math.cos(a) * d, z = Math.sin(a) * d, y = H(x, z); if (TERR.water > -50 && y < TERR.water + 0.6) continue; out.push([x, y, z]); } return out; };
      const bt = new THREE.Color(st.trees.tint).lerp(new THREE.Color(0xffffff), gc.s === 'snow' ? 0.5 : 0.1);
      const bp = spots(gc.b, 6);
      for (let sub = 0; sub < 2; sub++) { const arr = bp.filter((_, i) => (i & 1) === sub); if (!arr.length) continue; const im = new THREE.InstancedMesh(procBush(gc.s, sub), treeMat, arr.length); arr.forEach((q, i) => { const sc = 0.8 + rr() * 1.1; dummy.position.set(q[0], q[1] - 0.1, q[2]); dummy.rotation.set(0, rr() * TAU, 0); dummy.scale.set(sc, sc * (0.8 + rr() * 0.4), sc); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.copy(bt).multiplyScalar(0.8 + rr() * 0.35); im.setColorAt(i, col); }); add(im); }
      if (!tuftG) tuftG = [makeTuft(1, false), makeTuft(2, true)];
      const tt = new THREE.Color(st.trees.tint).lerp(ground, gc.s === 'dry' ? 0.65 : 0.25).lerp(new THREE.Color(0xffffff), gc.s === 'snow' ? 0.35 : 0);
      const tp = spots(gc.t, 4);
      const ti = new THREE.InstancedMesh(tuftG[gc.s === 'dry' ? 1 : 0], treeMat, tp.length);
      tp.forEach((q, i) => { const sc = 0.8 + rr() * 1.2; dummy.position.set(q[0], q[1] - 0.05, q[2]); dummy.rotation.set(0, rr() * TAU, 0); dummy.scale.set(sc, sc * (0.7 + rr() * 0.8), sc); dummy.updateMatrix(); ti.setMatrixAt(i, dummy.matrix); col.copy(tt).multiplyScalar(0.8 + rr() * 0.5); ti.setColorAt(i, col); });
      ti.castShadow = false; add(ti);
    }
    // steiner
    if (G.rocks.length) {
      const rockTint = new THREE.Color().lerpColors(new THREE.Color(0x9a9890), new THREE.Color(st.ground[1]), 0.3);
      const themedRock = G.rockSet ? phPart('pr_rock_' + G.rockSet) : null, rk = themedRock || phRock;
      if (rk) {
        const im = new THREE.InstancedMesh(rk.geo, rk.mat, G.rocks.length);
        const rkLo = phPart((G.rockSet && themedRock ? 'pr_rock_' + G.rockSet : 'ph_boulder') + '_lo');
        G.rocks.forEach((t, i) => { const sxz = t.r * (themedRock ? 1.9 : 2.1) / rk.size, sy = (t.hgt * (themedRock ? 1.05 : 1.15)) / rk.h; dummy.position.set(t.x, t.y0 + 0.1, t.z); dummy.rotation.set(0, t.rot || 0, 0); dummy.scale.set(sxz, sy, sxz); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); if (themedRock) col.setScalar(0.85 + rr() * 0.3); else col.copy(rockTint).multiplyScalar(0.8 + rr() * 0.4); im.setColorAt(i, col); });
        add(im, rkLo && rkLo.geo);
      } else {
        const rg = new THREE.DodecahedronGeometry(1, 0);
        const im = new THREE.InstancedMesh(rg, new THREE.MeshStandardMaterial({ roughness: 1 }), G.rocks.length);
        G.rocks.forEach((t, i) => { dummy.position.set(t.x, t.y0 + t.hgt * 0.4, t.z); dummy.rotation.set(rr() * 3, rr() * 3, rr() * 3); dummy.scale.set(t.r, t.hgt * 0.6, t.r); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); im.setColorAt(i, rockTint); });
        add(im);
      }
    }
    // småstein og grus (kun pynt): tettest rundt startområdet, så de flate flatene får noe å lese størrelse og fart av
    {
      const rk2 = phPart((G.rockSet ? 'pr_rock_' + G.rockSet : 'ph_boulder') + '_lo') || (G.rockSet ? phPart('pr_rock_' + G.rockSet) : null) || phRock;
      if (rk2) {
        const Rr = st.R, N = Math.round(80 + Rr * 0.6), pts = [];
        for (let i = 0; i < N * 3 && pts.length < N; i++) {
          const near = i % 5 < 2, a = rr() * TAU, d = near ? 4 + Math.sqrt(rr()) * 34 : 6 + Math.sqrt(rr()) * (Rr - 14), x = Math.cos(a) * d, z = Math.sin(a) * d, y = H(x, z);
          if (TERR.water > -50 && y < TERR.water + 0.5) continue; pts.push([x, y, z]);
        }
        const im = new THREE.InstancedMesh(rk2.geo, rk2.mat, pts.length), tintP = new THREE.Color().lerpColors(new THREE.Color(0x9a9890), new THREE.Color(st.ground[1]), 0.35);
        pts.forEach((q, i) => { const w = 0.3 + rr() * rr() * 0.9; dummy.position.set(q[0], q[1] - w * 0.12, q[2]); dummy.rotation.set((rr() - 0.5) * 0.4, rr() * TAU, (rr() - 0.5) * 0.4); dummy.scale.set(w / rk2.size * 1.4, w * (0.45 + rr() * 0.3) / rk2.h * 1.4, w / rk2.size * 1.4 * (0.8 + rr() * 0.4)); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); if (G.rockSet) col.setScalar(0.95 + rr() * 0.5); else col.copy(tintP).multiplyScalar(0.95 + rr() * 0.6); im.setColorAt(i, col); });
        add(im);
      }
    }
    // miljørekvisitter (Hyper3D-modeller)
    if (G.props && G.props.length) {
      const by = {}; for (const o of G.props) (by[o.k] || (by[o.k] = [])).push(o);
      for (const [k, arr] of Object.entries(by)) {
        const pp = phPart('pr_' + k); if (!pp) continue;
        const im = new THREE.InstancedMesh(pp.geo, pp.mat, arr.length);
        arr.forEach((o, i) => { const sc = o.s * PROP_KINDS[k].h / pp.h; dummy.position.set(o.x, o.y0 - (PROP_KINDS[k].sink || 0) * PROP_KINDS[k].h * o.s, o.z); dummy.rotation.set(0, o.rot, 0); dummy.scale.setScalar(sc); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.setScalar(0.88 + rr() * 0.24); im.setColorAt(i, col); });
        const lp = phPart('pr_' + k + '_lo'); add(im, lp && lp.geo);
      }
    }
    // mesaer, murer, søyler, buer (stein med prosedyrelt mønster)
    const boxes = G.objs.filter(o => o.kind === 'mesa' || o.kind === 'step' || o.kind === 'wall' || o.kind === 'lintel');
    const pills = G.objs.filter(o => o.kind === 'pillar');
    if (boxes.length || pills.length) {
      // avrundede, forvitrede blokker og søyler (egen geometri per del; slått sammen per rute). Nedfalne steiner ligger rundt foten.
      const byCell = new Map(), rubble = [];
      const put = (o, geo, k) => {
        const c = geo.attributes.color, tn = stoneC; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * tn.r * k, c.getY(i) * tn.g * k, c.getZ(i) * tn.b * k);
        const key = Math.floor(o.x / CELL) + ',' + Math.floor(o.z / CELL), cap = o.kind === 'mesa' ? 'm' : 's';
        const kk = key + cap; let e = byCell.get(kk); if (!e) byCell.set(kk, e = { cap: o.kind === 'mesa', geos: [] }); e.geos.push(geo);
      };
      boxes.forEach((o, n) => {
        const h = (o.rtop != null ? o.rtop : o.top) - o.y0, rot = o.rot || 0, k = o.cave ? 0.5 + rr() * 0.14 : o.kind === 'mesa' ? 1.0 : 0.9 + rr() * 0.2;
        const g = rockBlock(o.hx * 2, h, o.hz * 2, n + 1 + G.stageNo * 3, o.cave ? 'mesa' : o.kind === 'lintel' ? 'lintel' : o.kind); g.rotateY(-rot); g.translate(o.x, o.y0 + h / 2, o.z); put(o, g, k);
        if (o.kind === 'mesa' || (o.kind === 'step' && h > 1.2)) {
          const cnt = Math.round(3 + (o.hx + o.hz) * 0.55);
          for (let j = 0; j < cnt; j++) { const a = rr() * TAU, ex = Math.cos(a) * (o.hx + 0.6 + rr() * 1.4), ez = Math.sin(a) * (o.hz + 0.6 + rr() * 1.4); rubble.push({ x: o.x + ex, z: o.z + ez, w: 0.9 + rr() * (o.kind === 'mesa' ? 2.2 : 1.1), rot: rr() * TAU }); }
        }
      });
      pills.forEach((o, n) => { const h = o.top - o.y0; const g = pillarGeo(o.r, h, n + 5); g.translate(o.x, o.y0, o.z); put(o, g, 0.88 + rr() * 0.2); });
      for (const e of byCell.values()) {
        const m = new THREE.InstancedMesh(mergeGeometries(e.geos), e.cap ? matMesaV : matStoneV, 1); m.setMatrixAt(0, new THREE.Matrix4()); m.instanceMatrix.needsUpdate = true; add(m);
      }
      const rb = (G.rockSet ? phPart('pr_rock_' + G.rockSet) : null) || phRock;
      if (rb && rubble.length) {
        const im = new THREE.InstancedMesh(rb.geo, rb.mat, rubble.length);
        rubble.forEach((q, i) => { dummy.position.set(q.x, q.y != null ? q.y : H(q.x, q.z) - 0.18, q.z); dummy.rotation.set((rr() - 0.5) * 0.3, q.rot, (rr() - 0.5) * 0.3); dummy.scale.set(q.w / rb.size, q.w * 0.6 / rb.h, q.w / rb.size); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.setScalar((G.rockSet ? 0.85 + rr() * 0.3 : 0.5 + rr() * 0.35) * (q.dark ? 0.6 : 1)); col.multiply(G.rockSet ? new THREE.Color(1, 1, 1) : stoneC); im.setColorAt(i, col); });
        const lo = phPart((G.rockSet ? 'pr_rock_' + G.rockSet : 'ph_boulder') + '_lo'); add(im, lo && lo.geo);
      }
    }
    // landemerke: ett stort monument per bane
    if (G.lm) {
      const L = buildLandmark({ k: G.lm.k }), pos = new THREE.Vector3(G.lm.x, G.lm.y0, G.lm.z), rotY = -G.lm.rot;
      if (L.stone) { const im = new THREE.InstancedMesh(L.stone, matStoneV, 1); im.setMatrixAt(0, new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rotY, 0)), new THREE.Vector3(1, 1, 1))); im.castShadow = true; im.receiveShadow = true; scene.add(im); worldMeshes.push(im); }
      for (const [geo, mat] of [[L.org, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.05, flatShading: true })], [L.glow, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })]]) {
        if (!geo) continue; const m = new THREE.Mesh(geo, mat); m.position.copy(pos); m.rotation.y = rotY; m.castShadow = mat.isMeshStandardMaterial; m.receiveShadow = mat.isMeshStandardMaterial; scene.add(m); worldMeshes.push(m);
      }
    }
    // huler: glødende krystallklynger, hengende stein under takene og (i hule-banen) et stort tak av stein
    if (G.glowX && G.glowX.length) {
      const im = new THREE.InstancedMesh(crystalCluster(), caveGlowMat, G.glowX.length);
      G.glowX.forEach((o, i) => { dummy.position.set(o.x, o.y, o.z); dummy.rotation.set((rr() - 0.5) * 0.2, o.rot, (rr() - 0.5) * 0.2); dummy.scale.setScalar(o.s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.set(o.col).multiplyScalar(1.0 + rr() * 0.5); im.setColorAt(i, col); });
      add(im);
    }
    if (G.caves && G.caves.length && terrain_colAt) {
      // fjellet over hulen: en jevn flate som har bakkens egen tekstur og farge (lokk), og en mørk steinflate under (taket i kammeret)
      const lidG = [], ceilG = [], hang = [], ST = 1.3;
      for (const cv of G.caves) {
        const NN = Math.ceil(cv.rm / ST) + 1, W = NN * 2 + 1, idx = (i, j) => (j + NN) * W + (i + NN);
        const Sy = new Float32Array(W * W), Cy = new Float32Array(W * W), In = new Uint8Array(W * W);
        for (let j = -NN; j <= NN; j++) for (let i = -NN; i <= NN; i++) {
          const x = cv.x + i * ST, z = cv.z + j * ST, k = idx(i, j); In[k] = Math.hypot(i * ST, j * ST) <= cv.rm ? 1 : 0;
          Sy[k] = surfAt(x, z); Cy[k] = caveCeilFn(cv, x, z);
        }
        const Nr = new Uint8Array(W * W);
        for (let j = -NN; j <= NN; j++) for (let i = -NN; i <= NN; i++) { const k = idx(i, j); if (Sy[k] - H(cv.x + i * ST, cv.z + j * ST) > 0.12 || Cy[k] < Infinity) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const ii = i + a, jj = j + b; if (ii >= -NN && ii <= NN && jj >= -NN && jj <= NN) Nr[idx(ii, jj)] = 1; } }
        const pos = [], col = [], uvs = [], ind = [], cpos = [], ccol = [], vmap = new Map();
        const vtx = (i, j) => { const k = idx(i, j); let v = vmap.get(k); if (v != null) return v; const x = cv.x + i * ST, z = cv.z + j * ST, y = Sy[k] + 0.03;
          const gx = (Sy[idx(Math.min(NN, i + 1), j)] - Sy[idx(Math.max(-NN, i - 1), j)]) / (2 * ST), gz = (Sy[idx(i, Math.min(NN, j + 1))] - Sy[idx(i, Math.max(-NN, j - 1))]) / (2 * ST);
          const c2 = terrain_colAt(x, z, y, Math.hypot(gx, gz), true); v = pos.length / 3; pos.push(x, y, z); col.push(c2.r, c2.g, c2.b); uvs.push(x / 6, z / 6); vmap.set(k, v); return v; };
        for (let j = -NN; j < NN; j++) for (let i = -NN; i < NN; i++) {
          const k00 = idx(i, j), k10 = idx(i + 1, j), k01 = idx(i, j + 1), k11 = idx(i + 1, j + 1);
          if (!(In[k00] && In[k10] && In[k01] && In[k11])) continue;
          const thin = [k00, k10, k01, k11].every(k => Cy[k] < Infinity && Sy[k] - Cy[k] < 0.1);
          if (thin || ![k00, k10, k01, k11].some(k => Nr[k])) continue;
          const a = vtx(i, j), b = vtx(i + 1, j), c3 = vtx(i, j + 1), d3 = vtx(i + 1, j + 1); ind.push(a, c3, b, b, c3, d3);
        }
        if (ind.length) {
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(ind); g.computeVertexNormals(); lidG.push(g);
        }
        // taket: kun der det er åpent rom, aldri høyere enn fjellflaten
        const cmap = new Map(), cind = [];
        const cvx = (i, j) => { const k = idx(i, j); let v = cmap.get(k); if (v != null) return v; const x = cv.x + i * ST, z = cv.z + j * ST, y = Math.min(Cy[k], Sy[k] - 0.02);
          const h = vnoise(x * 0.5 + 9, z * 0.5) * 0.14 + vnoise(x * 0.13, z * 0.13 + 4) * 0.2, kk = 0.36 + h * 0.8; v = cpos.length / 3; cpos.push(x, y, z); ccol.push(kk * 1.1, kk * 0.95, kk * 1.3); cmap.set(k, v); return v; };
        for (let j = -NN; j < NN; j++) for (let i = -NN; i < NN; i++) {
          const ks = [idx(i, j), idx(i + 1, j), idx(i, j + 1), idx(i + 1, j + 1)]; if (!ks.every(k => In[k] && Cy[k] < Infinity) || ks.every(k => Sy[k] - Cy[k] < 0.1)) continue;
          const a0 = cvx(i, j), b0 = cvx(i + 1, j), c0 = cvx(i, j + 1), d0 = cvx(i + 1, j + 1); cind.push(a0, b0, c0, b0, d0, c0);
        }
        if (cpos.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(cpos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(ccol, 3)); g.setIndex(cind); g.computeVertexNormals(); ceilG.push(g); }
        // dryppstein som henger fra taket
        let made = 0;
        for (let t = 0; t < 900 && made < 70; t++) {
          const a = rr() * TAU, dd = Math.sqrt(rr()) * (cv.rc * 0.95), x = cv.x + Math.cos(a) * dd, z = cv.z + Math.sin(a) * dd, cy = caveCeilFn(cv, x, z);
          if (cy === Infinity || surfAt(x, z) - cy < 0.8 || H(x, z) > cy - 3.2) continue;
          hang.push({ x, y: cy + 0.35, z, w: 0.35 + rr() * 0.6, h: 0.9 + rr() * rr() * 3.4 }); made++;
        }
      }
      if (lidG.length) { const lm = new THREE.Mesh(mergeGeometries(lidG), tmat); lm.receiveShadow = true; add(lm); }
      if (ceilG.length) { const m = new THREE.InstancedMesh(mergeGeometries(ceilG), matStoneV, 1); m.setMatrixAt(0, new THREE.Matrix4()); m.instanceMatrix.needsUpdate = true; m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; add(m); }
      if (hang.length) {
        const im = new THREE.InstancedMesh(stalactiteGeo(), matStoneV, hang.length);
        hang.forEach((q, i) => { dummy.position.set(q.x, q.y, q.z); dummy.rotation.set(0, rr() * TAU, 0); dummy.scale.set(q.w, q.h, q.w); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.copy(stoneC).multiplyScalar(0.55 + rr() * 0.2); im.setColorAt(i, col); });
        add(im);
      }
    }
    if (st.cavern) {
      const cg = ceilingGeo(st.R); caveCeil = cg;
      const g = cg.geo, c = g.attributes.color, tn = new THREE.Color(st.ground[2]).lerp(new THREE.Color(0x60606c), 0.5);
      for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * tn.r * 1.5, c.getY(i) * tn.g * 1.5, c.getZ(i) * tn.b * 1.5);
      const m = new THREE.InstancedMesh(g, matStoneV, 1); m.setMatrixAt(0, new THREE.Matrix4()); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; scene.add(m); worldMeshes.push(m);
      const hang = [], R2 = st.R * 1.04;
      for (let i = 0; i < 260; i++) { const a = rr() * TAU, d = Math.sqrt(rr()) * R2, x = Math.cos(a) * d, z = Math.sin(a) * d; hang.push({ x, z, y: cg.ceilY(x, z) + 0.7, w: 0.7 + rr() * 1.6, h: 3 + rr() * rr() * 13 }); }
      const im = new THREE.InstancedMesh(stalactiteGeo(), matStoneV, hang.length);
      hang.forEach((q, i) => { dummy.position.set(q.x, q.y, q.z); dummy.rotation.set(0, rr() * TAU, 0); dummy.scale.set(q.w, q.h, q.w); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.copy(tn).multiplyScalar(1.1 + rr() * 0.4); im.setColorAt(i, col); });
      im.frustumCulled = false; im.castShadow = false; scene.add(im); worldMeshes.push(im);
    }
    // stubber og stammer (pynt)
    const scatter = (part, every, off, scl) => { if (!part || !G.trees.length) return; const pts = G.trees.filter((_, i) => i % every === off); if (!pts.length) return; const im = new THREE.InstancedMesh(part.geo, part.mat, pts.length);
      pts.forEach((t, i) => { const a = rr() * TAU, d = 2 + rr() * 2, x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d, s = scl * (0.8 + rr() * 0.5) / part.size; dummy.position.set(x, H(x, z) - 0.05, z); dummy.rotation.set(0, rr() * TAU, 0); dummy.scale.setScalar(s); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); add(im); };
    if (st.trees.n >= 60 && !G.rockSet) { scatter(phStump, 9, 3, 1.1); scatter(phLog, 14, 5, 3.4); }
    // hoppeputer
    for (const pd of G.pads) {
      const g = new THREE.Group(); g.position.set(pd.x, pd.y + 0.05, pd.z);
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(pd.r, pd.r * 1.1, 0.25, 20), new THREE.MeshStandardMaterial({ color: 0x1f3a46, emissive: 0x39d7ff, emissiveIntensity: 0.9, roughness: 0.4, metalness: 0.5 })); disc.position.y = 0.1;
      const rg = new THREE.Mesh(new THREE.RingGeometry(pd.r * 0.55, pd.r * 0.8, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9aeaff, toneMapped: false })); rg.position.y = 0.25;
      g.add(disc, rg); g.userData.pad = pd; scene.add(g); worldMeshes.push(g);
    }
    // fjern horisont: store silhuetter i tåken rundt kartet (buer, spir, mesaer, krystaller) slik RoR2-banene har
    {
      const sty = (st.terrain && st.terrain.style) || 'hills', rs = rngMake(G.seed + 991 + G.stageNo * 13);
      const kind = { hills: 'arch', plateaus: 'spire', terraces: 'mesa', dunes: 'arch', swamp: 'dome', canyon: 'mesa', crater: 'crystal', island: 'spire', arena: 'mesa' }[sty] || 'mesa';
      const geo = skylineGeo(kind), N = kind === 'arch' ? 9 : 16, items = [];
      for (let i = 0; i < N; i++) {
        const a = (i + rs() * 0.7) / N * TAU, d = G.R + 12 + rs() * 14, x = Math.cos(a) * d, z = Math.sin(a) * d;
        const big = 0.7 + rs() * 0.7, y = H(x, z) - 6;
        const w = kind === 'arch' ? 70 * big : kind === 'spire' ? 20 * big : kind === 'crystal' ? 11 * big : kind === 'dome' ? 38 * big : 34 * big;
        const hh = kind === 'arch' ? 48 * big : kind === 'spire' ? 150 * big : kind === 'crystal' ? 50 * big : kind === 'dome' ? 20 * big : 30 * big;
        items.push({ x, y, z, a, w, hh });
      }
      const im = new THREE.InstancedMesh(geo, matMesa, items.length);
      items.forEach((q, i) => { dummy.position.set(q.x, q.y, q.z); dummy.rotation.set(0, kind === 'arch' ? Math.PI / 2 - q.a : rs() * TAU, 0); dummy.scale.set(q.w, q.hh, kind === 'arch' ? q.w * 0.18 : q.w); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.copy(stoneC).multiplyScalar(0.8 + rs() * 0.3); im.setColorAt(i, col); });
      add(im);
    }
    buildTeleporter(G);
  }
  const _sk = {};
  function skylineGeo(kind) {
    if (_sk[kind]) return _sk[kind];
    let g;
    if (kind === 'arch') { const b = (x, y, w, h) => new THREE.BoxGeometry(w, h, 1).translate(x, y, 0); g = mergeGeometries([b(-0.42, 0.5, 0.2, 1.0), b(0.42, 0.5, 0.2, 1.0), b(0, 0.96, 1.04, 0.2), b(0, 1.02, 0.7, 0.12)].map(x => x.toNonIndexed())); g.translate(0, 0, 0); }
    else if (kind === 'spire') g = new THREE.CylinderGeometry(0.32, 1, 1, 7, 1).translate(0, 0.5, 0);
    else if (kind === 'crystal') g = new THREE.ConeGeometry(1, 1, 5, 1).translate(0, 0.5, 0);
    else if (kind === 'dome') g = new THREE.SphereGeometry(1, 10, 5, 0, TAU, 0, Math.PI / 2);
    else g = new THREE.CylinderGeometry(0.78, 1, 1, 8, 1).translate(0, 0.5, 0);
    return (_sk[kind] = g);
  }
  function buildTeleporter(G) {
    if (tpGroup) { scene.remove(tpGroup); tpGroup = null; }
    if (G.tp.state === 'none') return;
    const g = new THREE.Group();
    const stone = new THREE.MeshStandardMaterial({ color: 0x4a4e5a, roughness: 0.8, metalness: 0.2 }), dark = new THREE.MeshStandardMaterial({ color: 0x23262e, roughness: 0.5, metalness: 0.7 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.9, 0.7, 10), stone); base.position.y = 0.2; base.receiveShadow = true; base.castShadow = true; g.add(base);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3.0, 0.2, 10), dark); top.position.y = 0.65; g.add(top);
    const ringM = new THREE.MeshStandardMaterial({ color: 0x8a6cff, emissive: 0x8a6cff, emissiveIntensity: 1.0, roughness: 0.3, metalness: 0.4 });
    const arms = [];
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.6, 0.55), stone); arm.position.set(Math.cos(a) * 2.7, 2.9, Math.sin(a) * 2.7); arm.rotation.z = Math.cos(a) * 0.22; arm.rotation.x = -Math.sin(a) * 0.22; arm.castShadow = true; g.add(arm);
      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), ringM); cap.position.set(Math.cos(a) * 2.35, 5.4, Math.sin(a) * 2.35); g.add(cap); arms.push(cap); }
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), ringM); core.position.y = 2.7; core.scale.y = 1.5; g.add(core);
    const light = new THREE.PointLight(0x8a6cff, 0, 40, 1.6); light.position.y = 3; g.add(light);
    const rg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: vfx.tex.ring, color: 0x8a6cff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.55, fog: false }));
    rg.scale.setScalar(TP_R); rg.position.y = 0.2; rg.renderOrder = 3; g.add(rg);
    // kuppel (fresnel)
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, TAU, 0, Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uCol: { value: new THREE.Color(0x8a6cff) }, uA: { value: 0.3 } }, fog: false,
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uCol; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(uCol * (0.15 + f), (0.05 + f * 0.9) * uA); }' }));
    dome.scale.setScalar(TP_R); dome.renderOrder = 4; g.add(dome);
    g.position.set(G.tp.x, G.tp.y, G.tp.z); scene.add(g); tpGroup = g; Object.assign(tpParts, { ringM, core, arms, light, rg, dome });
  }
  // ---------- hjelten (RoR2-overlevende: kropp + tint + rekvisitt) ----------
  let hero = null, rig = {}, heroId = null;
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false })); blob.rotation.x = -Math.PI / 2; scene.add(blob);
  const glowM = (c, i) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i, roughness: 0.3, metalness: 0.2 });
  const darkM = new THREE.MeshStandardMaterial({ color: 0x1c2330, roughness: 0.4, metalness: 0.8 });
  function makeProp(kind, tint) {
    const g = new THREE.Group(), cy = glowM(tint, 2.0);
    if (kind === 'gun') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.15, 0.62), darkM); body.position.set(0, 0.02, 0.2);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 8).rotateX(Math.PI / 2), darkM); bar.position.set(0, 0.05, 0.62);
      const mag = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.1), darkM); mag.position.set(0, -0.15, 0.22);
      const lt = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.03, 0.2), cy); lt.position.set(0, 0.095, 0.2);
      g.add(body, bar, mag, lt);
    } else if (kind === 'bow') {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.7, 0.06), new THREE.Vector3(0, -0.34, 0.2), new THREE.Vector3(0, 0, 0.24), new THREE.Vector3(0, 0.34, 0.2), new THREE.Vector3(0, 0.7, 0.06)]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.03, 6), cy));
      const str = new THREE.Mesh(new THREE.BoxGeometry(0.008, 1.4, 0.008), new THREE.MeshBasicMaterial({ color: 0xffffff })); str.position.z = 0.06; g.add(str);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 8), darkM); grip.position.z = 0.24; g.add(grip);
    } else if (kind === 'blade') {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.03), cy); blade.position.y = 0.6;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 4), cy); tip.position.y = 1.17; tip.rotation.y = Math.PI / 4; tip.scale.z = 0.3;
      const grd = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.08), darkM); grd.position.y = 0.14;
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 8), darkM);
      g.add(blade, tip, grd, hilt);
    }
    g.traverse(m => { m.userData.fx = true; });
    return g;
  }
  const GEAR_OFF = {};
  const _paintCache = {};
  function paintHero(sv, inner) {
    const key = sv.id + ':' + sv.body;
    inner.traverse(m => {
      if (!m.isMesh || !m.material || !m.material.map || !m.material.map.image) return;
      if (!_paintCache[key]) { try { _paintCache[key] = paintTexture(m.material.map.image, sv.paint); } catch (e) { _paintCache[key] = null; } }
      if (_paintCache[key]) { m.material.map = _paintCache[key]; m.material.needsUpdate = true; }
    });
  }
  // egne våpenmodeller (Hyper3D): lastes ved behov, klones per helt. Per-helt-justering av grep (x,y,z, rotasjon) i WOFF.
  const WPNS = {}, WLOAD = new Set(), WOFF = {}, WPIV = { arti: [0, 0.25, 0.1] }, WSC = { bandit: 1.4, adventurer: 1.4, operative: 1.45, redcoat: 1.4, engi: 1.1, captain: 1.1, commando: 1.1, arti: 1.2 };
  function wpnModel(id) {
    const f = _manifest.weapons && _manifest.weapons[id]; if (!f) return null;
    if (WPNS[id]) { const c = WPNS[id].clone(true); c.traverse(m => { if (m.isMesh) m.frustumCulled = false; }); return c; }
    if (_loader && !WLOAD.has(id)) {
      WLOAD.add(id);
      _loader.load(_base + f + '?v=49', g => { WPNS[id] = g.scene; if (heroId === id) setHero(id); }, undefined, () => {});
    }
    return null;
  }
  function setHero(id) {
    if (hero) scene.remove(hero);
    const sv = SURVIVORS[id] || SURVIVORS.commando; heroId = sv.id;
    const b = buildHeroRig(sv); hero = b.hero; rig = b.rig; V.mixer = rig.skin ? rig.skin.mixer : null;
    hero.userData.sv = sv;
    hero.traverse(m => { if (m.isMesh) m.castShadow = true; }); scene.add(hero); V.hero = hero; V.rig = rig;
  }
  // retter hodet på modeller der nakken står bakoverlent i animasjonene: dreier hodet (og litt av nakken) fremover rundt heltens sideakse
  const _hq = new THREE.Quaternion(), _hs = new THREE.Vector3(), _hr = new THREE.Quaternion();
  function headFix(K, root) {
    if (!K || !K.hfix || !K.head) return;
    root.getWorldQuaternion(_hr); const bones = K.neck ? [[K.neck, 0.35], [K.head, 0.65]] : [[K.head, 1]];
    for (const [b, w] of bones) {
      let st = b.userData._hf; // hvis animasjonen ikke styrer benet, må forrige rettelse først angres
      if (st && b.quaternion.equals(st.applied)) b.quaternion.copy(st.pre); else if (!st) st = b.userData._hf = { pre: new THREE.Quaternion(), applied: new THREE.Quaternion() };
      st.pre.copy(b.quaternion); b.updateWorldMatrix(true, false); b.getWorldQuaternion(_hq); _hs.set(1, 0, 0).applyQuaternion(_hr).applyQuaternion(_hq.invert()); b.quaternion.multiply(_hq.setFromAxisAngle(_hs, K.hfix * w)); st.applied.copy(b.quaternion);
    }
  }
  // senker skuldrene: dreier Shoulder-beina rundt heltens fremoverakse (venstre/høyre dreies motsatt vei) slik at armene henger mer naturlig
  const _ri = new THREE.Quaternion(), _sq = new THREE.Quaternion(), _sa = new THREE.Vector3(), _sp = new THREE.Vector3(), _rp = new THREE.Vector3();
  function shoulderFix(K, root) {
    if (!K || !K.sfix || !K.sh) return;
    root.getWorldQuaternion(_hr); root.getWorldPosition(_rp); const rinv = _ri.copy(_hr).invert();
    for (const b of K.sh) {
      let st = b.userData._sf;
      if (st && b.quaternion.equals(st.applied)) b.quaternion.copy(st.pre); else if (!st) st = b.userData._sf = { pre: new THREE.Quaternion(), applied: new THREE.Quaternion() };
      st.pre.copy(b.quaternion); b.updateWorldMatrix(true, false); b.getWorldPosition(_sp);
      const side = _sp.sub(_rp).applyQuaternion(rinv).x >= 0 ? -1 : 1; // +x i helteromrisset = senk ved negativ vinkel
      b.getWorldQuaternion(_sq); _sa.set(0, 0, 1).applyQuaternion(_hr).applyQuaternion(_sq.invert());
      b.quaternion.multiply(_sq.setFromAxisAngle(_sa, K.sfix * side)); st.applied.copy(b.quaternion);
    }
  }

  // ---------- armer: to-bens IK slik at hendene faktisk holder våpenet ----------
  // Rodin-kroppene bruker Quaternius-animasjoner som lar armene henge. For skytterne tvinges hendene til våpenets grep.
  // Mål angis i armlengder (L) relativt til skulderleddet, i heltens egne akser (+x = heltens venstre, +z = frem).
  const ARM_POSE = {
    '2h': { R: [0.14, -0.42, 0.66], L: 'fore', fore: 0.62 },
    '1h': { R: [0.08, -0.40, 0.78], L: [0.10, -0.84, 0.10] },
    'orb': { R: [0.04, -0.52, 0.62], L: [-0.10, -0.84, 0.10] },
  };
  const _ia = { S: new THREE.Vector3(), E: new THREE.Vector3(), W: new THREE.Vector3(), T: new THREE.Vector3(), P: new THREE.Vector3(), d: new THREE.Vector3(), n: new THREE.Vector3(), E2: new THREE.Vector3(), q1: new THREE.Quaternion(), q2: new THREE.Quaternion(), q3: new THREE.Quaternion(), hq: new THREE.Quaternion(), v: new THREE.Vector3(), w: new THREE.Vector3(), f: new THREE.Vector3(), pq: new THREE.Quaternion() };
  function pointBone(b, child, target, keep) { // roterer b slik at retningen mot child peker mot target (verdensrom)
    const a = _ia; b.updateWorldMatrix(true, false); child.updateWorldMatrix(true, false);
    b.getWorldPosition(a.v); child.getWorldPosition(a.w); const cur = a.w.sub(a.v).normalize(), want = a.d.copy(target).sub(a.v).normalize();
    a.q1.setFromUnitVectors(cur, want); b.getWorldQuaternion(a.q2); a.q2.premultiply(a.q1); b.parent.getWorldQuaternion(a.pq); b.quaternion.copy(a.pq.invert().multiply(a.q2));
    b.updateWorldMatrix(false, true);
  }
  function solveArm(up, lo, wr, T, pole) {
    const a = _ia; up.updateWorldMatrix(true, true); up.getWorldPosition(a.S); lo.getWorldPosition(a.E); wr.getWorldPosition(a.W);
    const l1 = a.S.distanceTo(a.E), l2 = a.E.distanceTo(a.W); a.d.copy(T).sub(a.S); let D = a.d.length(); if (D < 1e-4) return; a.d.divideScalar(D);
    D = Math.min(D, (l1 + l2) * 0.985); D = Math.max(D, Math.abs(l1 - l2) + 0.02);
    const cosA = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    a.n.copy(pole).addScaledVector(a.d, -pole.dot(a.d)); if (a.n.lengthSq() < 1e-6) a.n.set(0, -1, 0).addScaledVector(a.d, a.d.y); a.n.normalize();
    a.E2.copy(a.S).addScaledVector(a.d, cosA * l1).addScaledVector(a.n, sinA * l1);
    const tgt = a.T.copy(a.S).addScaledVector(a.d, D);
    pointBone(up, lo, a.E2); pointBone(lo, wr, tgt);
  }
  function armIK(K, root, pitch) {
    if (!K || !K.arms || !K.ik) return;
    const cfg = ARM_POSE[K.arms]; if (!cfg) return;
    const a = _ia, want = K.cur === 'Death' || K.cur === 'Roll' ? 0 : 1; K.ikW = (K.ikW == null ? want : K.ikW + (want - K.ikW) * 0.35);
    // angre forrige IK-rettelse hvis animasjonen ikke overskrev benet
    for (const b of K.ik.all) { const st = b.userData._ik; if (st && b.quaternion.equals(st.applied)) b.quaternion.copy(st.pre); else if (!st) b.userData._ik = { pre: new THREE.Quaternion(), applied: new THREE.Quaternion() }; b.userData._ik.pre.copy(b.quaternion); }
    if (K.ikW < 0.02) return;
    root.updateMatrixWorld(true); root.getWorldQuaternion(a.hq); const hq = a.hq.clone(), pit = clamp(pitch || 0, -0.6, 0.8) * 0.7;
    const Lh = K.ik.len, tgt = (side, rel) => { const sh = K.ik[side].up; sh.getWorldPosition(a.S); a.f.set(rel[0], rel[1], rel[2]).multiplyScalar(Lh); if (side === 'L') a.f.x = -a.f.x; // tabellens +x = innover mot kroppens midtlinje
      a.f.applyAxisAngle(_ax, -pit).applyQuaternion(hq).multiplyScalar(root.scale.y).add(a.S); return a.f.clone(); };
    const fwd = _fw.set(0, 0, 1).applyAxisAngle(_ax, -pit).applyQuaternion(hq).normalize();
    const poleR = _pr.set(-0.8, -1, -0.25).applyQuaternion(hq), poleL = _pl.set(0.8, -1, -0.25).applyQuaternion(hq);
    const tR = tgt('R', cfg.R); let tL;
    if (cfg.L === 'fore') { tL = tR.clone().addScaledVector(fwd, cfg.fore * Lh * root.scale.y); tL.addScaledVector(_up.set(0, 1, 0).applyQuaternion(hq), -0.04 * Lh * root.scale.y); } else tL = tgt('L', cfg.L);
    const t = performance.now() / 1000, br = Math.sin(t * 1.9) * 0.012 * Lh * root.scale.y; tR.y += br; tL.y += br;
    solveArm(K.ik.R.up, K.ik.R.lo, K.ik.R.wr, tR, poleR); solveArm(K.ik.L.up, K.ik.L.lo, K.ik.L.wr, tL, poleL);
    for (const b of K.ik.all) { const st = b.userData._ik; if (K.ikW < 0.999) b.quaternion.slerpQuaternions(st.pre, b.quaternion, K.ikW); st.applied.copy(b.quaternion); }
  }
  const _pv = new THREE.Vector3(), _ax = new THREE.Vector3(1, 0, 0), _fw = new THREE.Vector3(), _pr = new THREE.Vector3(), _pl = new THREE.Vector3(), _up = new THREE.Vector3();
  function buildHeroRig(sv) {
    const want = sv.body, own = !!(_manifest.heroes && _manifest.heroes[want]);
    if (own && !models[want] && _loader && !_loading.has(want)) {
      _loading.add(want);
      _loader.load(_base + _manifest.heroes[want] + '?v=49', g => { models[want] = g.scene; if (g.animations && g.animations.length) ANIMS[want] = g.animations; _loading.delete(want); if (heroId === sv.id) setHero(sv.id); V.ghostDirty = true; }, undefined, () => { _loading.delete(want); });
    }
    const bodyId = models[want] ? want : (models.asa ? 'asa' : 'eirik'), src = models[bodyId], ownBody = own && bodyId === want;
    const animSrc = ANIMS[bodyId] || ANIMS.asa || ANIMS.eirik;
    const rig = {}; const hero = new THREE.Group(); hero.rotation.order = 'YXZ';
    if (src && animSrc) {
      const inner = skClone(src); hero.add(inner);
      const tc = new THREE.Color(sv.tint);
      inner.traverse(m => { if (m.isMesh) { m.material = rimMat(m.material.clone(), 0xaed0ff, ownBody ? 0.22 : 0.3); m.frustumCulled = false; if (!ownBody && m.material.color) m.material.color.lerp(tc, 0.42); } });
      const mixer = new THREE.AnimationMixer(inner), act = {};
      for (const c of animSrc) act[c.name] = mixer.clipAction(c);
      for (const n of ['Sword_Slash', 'Gun_Shoot', 'Roll', 'Death']) if (act[n]) { act[n].setLoop(THREE.LoopOnce, 1); act[n].clampWhenFinished = true; }
      const wr = findNode(inner, 'WristR'), wl = findNode(inner, 'WristL');
      inner.updateMatrixWorld(true);
      const fixScale = (b, g, k = 1) => { const s = new THREE.Vector3(); b.getWorldScale(s); g.scale.setScalar((1 / (s.x || 1)) * k); };
      const tcol = tc.clone().lerp(new THREE.Color(0xffffff), 0.35);
      const wk = sv.wpn || sv.prop, WR = wr, WL = wl;
      // egne riggede kropper (Rodin) har andre akser i håndledd/hode/bryst enn Quaternius-skjelettet: fix-kvaternionen i GLB-en retter dem
      const mount = (bone, obj) => { const f = bone.userData && bone.userData.fix; if (!f) { bone.add(obj); return obj; } const h = new THREE.Group(); h.quaternion.fromArray(f); bone.add(h); h.add(obj); return h; };
      if (ownBody && sv.paint) paintHero(sv, inner);
      if (ownBody && wk && wk !== 'none') {
        const left = wk === 'bow';
        const bone = left ? WL : WR;
        if (bone) {
          const wm = wpnModel(sv.id); const p = wm || makeWeapon(wk, tcol); const hd = mount(bone, p); fixScale(bone, hd);
          if (wk === 'bow') p.rotation.set(0, Math.PI / 2, 0); else if (wk === 'blade') p.rotation.set(Math.PI - 0.35, 0, 0); else if (wk === 'staff') p.rotation.set(Math.PI - 0.12, 0, 0); else p.rotation.set(0.1, 0, 0);
          if (wm && WSC[sv.id]) p.scale.multiplyScalar(WSC[sv.id]);
          const wo = wm && WOFF[sv.id]; if (wo) { p.position.set(wo[0] || 0, wo[1] || 0, wo[2] || 0); if (wo[3] !== undefined) p.rotation.set(wo[3], wo[4] || 0, wo[5] || 0); }
          rig.aimProp = !!wm && wk !== 'blade' && wk !== 'staff'; rig.prop = p; if (wm && WPIV[sv.id]) rig.pivot = new THREE.Vector3().fromArray(WPIV[sv.id]); // flytende våpen (kule): midten av modellen svever over hånden
        }
      } else if (!ownBody) {
        if (sv.prop === 'gun' && wr) { const p = makeProp('gun', tcol); wr.add(p); fixScale(wr, p); p.rotation.set(0.1, 0, 0); p.position.set(0, 0, 0); rig.prop = p; }
        else if (sv.prop === 'bow' && wl) { const p = makeProp('bow', tcol); wl.add(p); fixScale(wl, p); p.rotation.set(0, Math.PI / 2, 0); rig.prop = p; }
        else if (sv.prop === 'blade' && wr) { const p = makeProp('blade', tcol); wr.add(p); fixScale(wr, p); p.rotation.set(Math.PI - 0.35, 0, 0); rig.prop = p; }
      }
      if (ownBody && sv.gear) {
        const BONE = { helmet: 'Head', visor: 'Head', brim: 'Head', hood: 'Head', horns: 'Head', halo: 'Head', antenna: 'Head', pauldrons: 'Chest', backpack: 'Chest', tanks: 'Chest' };
        for (const gr of sv.gear) {
          if (gr.k === 'fist' || gr.k === 'claws') {
            for (const nm of ['WristR', 'WristL']) { const bn = findNode(inner, nm); if (!bn) continue; const o = makeGear(gr.k, gr.c, sv.tint); const hd = mount(bn, o); fixScale(bn, hd); }
            continue;
          }
          const bn = findNode(inner, BONE[gr.k] || 'Chest'); if (!bn) continue;
          const o = makeGear(gr.k, gr.c, sv.tint); const hd = mount(bn, o); fixScale(bn, hd, gr.s || 1);
          const off = GEAR_OFF[gr.k]; if (off) { o.position.set(off[0], off[1], off[2]); if (off[3] !== undefined) o.rotation.set(off[3], off[4] || 0, off[5] || 0); }
        }
      }
      rig.skin = { head: findNode(inner, 'Head'), neck: findNode(inner, 'Neck'), hfix: sv.headFix || 0, sfix: sv.shFix || 0, sh: (() => { const a = []; inner.traverse(o => { if (o.isBone && /^Shoulder\.?[LR]$/.test(o.name)) a.push(o); }); return a; })(), mixer, act, cur: null, arms: sv.arms || null, ik: sv.arms ? (() => { const g = n => findNode(inner, n); const R = { up: g('UpperArmR'), lo: g('LowerArmR'), wr: g('WristR') }, L = { up: g('UpperArmL'), lo: g('LowerArmL'), wr: g('WristL') }; if (!R.up || !R.lo || !R.wr || !L.up || !L.lo || !L.wr) return null; inner.updateMatrixWorld(true); const a = new THREE.Vector3(), b = new THREE.Vector3(); R.up.getWorldPosition(a); R.lo.getWorldPosition(b); const l1 = a.distanceTo(b); R.wr.getWorldPosition(a); const l2 = a.distanceTo(b); return { R, L, len: l1 + l2, all: [R.up, R.lo, L.up, L.lo] }; })() : null, melee: sv.prop === 'blade' || sv.prop === 'none', unarmed: sv.prop === 'none' };
      V.mixer = mixer;
    } else {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 0.9, 4, 8), new THREE.MeshLambertMaterial({ color: sv.tint })); m.position.y = 0.8; hero.add(m);
    }
    return { hero, rig };
  }
  const mkInst = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
  const bMat = o => new THREE.MeshBasicMaterial(Object.assign({ vertexColors: true, toneMapped: false }, o || {}));
  const tracerGeo = P(new THREE.BoxGeometry(0.07, 0.07, 1.0), 1, 1, 1);
  const tracerMesh = mkInst(tracerGeo, bMat(), 700);
  const ballMesh = mkInst(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped: false }), 300);
  const eprojMesh = mkInst(new THREE.IcosahedronGeometry(0.3, 1), new THREE.MeshBasicMaterial({ color: 0xff4bd8, toneMapped: false }), 260);
  const healMesh = mkInst(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff4a5a, toneMapped: false }), 40);
  const mineMesh = mkInst(new THREE.CylinderGeometry(0.4, 0.5, 0.25, 10), new THREE.MeshStandardMaterial({ color: 0x555a66, roughness: 0.5, metalness: 0.7 }), 60);
  const zonePool = [], domePool = [];
  const zoneObjs = new Map();
  const zoneMat = (c) => new THREE.MeshBasicMaterial({ map: vfx.tex.disc, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.4 });
  const domeGeo = new THREE.SphereGeometry(1, 28, 16);
  const domeMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uCol: { value: new THREE.Color(0x9ad8ff) }, uA: { value: 0.3 } }, fog: false,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uCol; uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0); gl_FragColor = vec4(uCol * (0.2 + f), (0.08 + f * 0.8) * uA); }' });

  // ---------- 2D-lag ----------
  const ov = document.getElementById('ov'), octx = ov.getContext('2d');
  const nums = [];
  const V = { yaw: 0, pitch: -0.12, renderer, scene, camera, H, setHero, buildWorld, nums, shake: 0, shoot: 0, swing: 0, fovK: 0, camD: 6.5, models, menu: false, cam: { ox: 0, oy: 0, oz: 0, dx: 0, dy: 0, dz: 1 } };
  V.look = (dx, dy, sens = 1, inv = false) => { V.yaw += dx * 0.0024 * sens; V.pitch = clamp(V.pitch - dy * 0.0024 * sens * (inv ? -1 : 1), -0.95, 0.55); };
  V.fwd = () => ({ x: -Math.sin(V.yaw), z: Math.cos(V.yaw) });
  V.partBox = id => { const p = phPart(id); if (!p) return null; const b = p.geo.boundingBox; return { y0: b.min.y, y1: b.max.y, w: Math.max(b.max.x - b.min.x, b.max.z - b.min.z), h: p.h }; };
  V.project = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, behind: v.z > 1 }; };
  V.menuShift = -3.0;
  // medspillere (flerspiller): egne heltemodeller som følger posisjonene som kommer over nettet
  V.ghosts = new Map();
  V.setGhosts = list => {
    const want = new Set(list.map(g => g.id));
    for (const [id, g] of V.ghosts) if (!want.has(id)) { scene.remove(g.obj); V.ghosts.delete(id); }
    for (const it of list) {
      let g = V.ghosts.get(it.id);
      if (!g || g.hero !== it.hero) {
        const sv = SURVIVORS[it.hero] || SURVIVORS.commando, b = buildHeroRig(sv);
        b.hero.traverse(m => { if (m.isMesh) m.castShadow = true; }); b.hero.userData.sv = sv; b.hero.visible = false; scene.add(b.hero);
        const old = g; if (old) scene.remove(old.obj);
        g = { id: it.id, name: it.name, hero: it.hero, obj: b.hero, rig: b.rig, tx: old ? old.tx : 0, ty: old ? old.ty : 0, tz: old ? old.tz : 0, fx: old ? old.fx : 0, fz: old ? old.fz : 1, hp: old ? old.hp : 1, show: old ? old.show : false, spd: 0, gr: true, init: false, fa: 0 };
        if (old && old.init) { b.hero.position.copy(old.obj.position); g.init = true; }
        V.ghosts.set(it.id, g);
      }
      g.name = it.name;
    }
  };
  // portrett (brukes av verktøyet som lager ikonene i assets/portraits): null til modellen er lastet
  V.portrait = (id, px) => {
    px = px || 256; const sv = SURVIVORS[id]; if (!sv) return null;
    if (_manifest.heroes && _manifest.heroes[sv.body] && !models[sv.body]) { buildHeroRig(sv); return null; }
    const b = buildHeroRig(sv), h = b.hero, K = b.rig.skin; if (!K) return null;
    const ps = new THREE.Scene(); ps.background = new THREE.Color(0x0d131b).lerp(new THREE.Color(sv.tint), 0.22);
    ps.add(new THREE.HemisphereLight(0xdfe9ff, 0x303846, 1.5));
    const key = new THREE.DirectionalLight(0xfff0dc, 2.6); key.position.set(2.2, 3, 3.5); ps.add(key);
    const rim = new THREE.DirectionalLight(new THREE.Color(sv.tint).lerp(new THREE.Color(0xffffff), 0.4), 2.0); rim.position.set(-3, 2, -2); ps.add(rim);
    ps.add(h); h.rotation.y = 0.35;
    const idle = K.melee ? (K.unarmed && K.act.Idle_Neutral ? 'Idle_Neutral' : 'Idle_Sword') : 'Idle_Gun'; if (K.act[idle]) K.act[idle].play(); K.mixer.update(0.3); headFix(K, h); shoulderFix(K, h); armIK(K, h, 0);
    h.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(h), hh = box.max.y - box.min.y;
    const hb = findNode(h, 'Head'), hp = new THREE.Vector3(); if (hb) hb.getWorldPosition(hp); else hp.set((box.min.x + box.max.x) / 2, box.max.y - hh * 0.1, (box.min.z + box.max.z) / 2);
    V.lastPortrait = { id, head: hp.toArray().map(v => +v.toFixed(2)), hh: +hh.toFixed(2) };
    const hy = Math.max(0.6, hp.y), c = hp.clone(); c.y = hy;
    const fov = 24, fh = hy * 0.5, dist = (fh / 2) / Math.tan(fov * Math.PI / 360), ty = hy - hy * 0.05;
    const cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 100); cam.position.set(c.x, ty + 0.03, c.z + dist); cam.lookAt(c.x, ty, c.z);
    const pr = renderer.getPixelRatio(), sz = renderer.getSize(new THREE.Vector2());
    renderer.setPixelRatio(1); renderer.setSize(px, px, false); renderer.render(ps, cam); const url = renderer.domElement.toDataURL('image/png');
    renderer.setPixelRatio(pr); renderer.setSize(sz.x, sz.y, false); ps.remove(h);
    return url;
  };
  // testverktøy: helkroppsbilde av en helt fra vilkårlig vinkel (anim: klippnavn, t: sekunder inn i klippet, sf: overstyr skulderfiks)
  V.bodyShot = (id, px, yaw, anim, t, sf) => {
    const sv = SURVIVORS[id]; if (!sv) return null; px = px || 512;
    if (_manifest.heroes && _manifest.heroes[sv.body] && !models[sv.body]) { buildHeroRig(sv); return null; }
    const b = buildHeroRig(sv), h = b.hero, K = b.rig.skin; if (!K) return null;
    if (sf !== undefined && sf !== null) K.sfix = sf;
    const ps = new THREE.Scene(); ps.background = new THREE.Color(0x56606c);
    ps.add(new THREE.HemisphereLight(0xdfe9ff, 0x606878, 2.0)); const key = new THREE.DirectionalLight(0xfff0dc, 2.2); key.position.set(2.2, 3, 3.5); ps.add(key);
    ps.add(h); h.rotation.y = yaw || 0;
    const an = anim || (K.melee ? 'Idle_Sword' : 'Idle_Gun'); if (K.act[an]) { K.act[an].play(); }
    K.mixer.update(t == null ? 0.3 : t); headFix(K, h); shoulderFix(K, h); K.cur = an; armIK(K, h, 0);
    h.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(h), hh = box.max.y - box.min.y, cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
    const fov = 28, dist = (hh * 0.62) / Math.tan(fov * Math.PI / 360), cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 100); cam.position.set(cx, box.min.y + hh * 0.5, cz + dist); cam.lookAt(cx, box.min.y + hh * 0.5, cz);
    const pr = renderer.getPixelRatio(), sz = renderer.getSize(new THREE.Vector2());
    renderer.setPixelRatio(1); renderer.setSize(px, px, false); renderer.render(ps, cam); const url = renderer.domElement.toDataURL('image/png');
    renderer.setPixelRatio(pr); renderer.setSize(sz.x, sz.y, false); ps.remove(h);
    return url;
  };
  V.ghostPos = id => { const g = V.ghosts.get(id); return g && g.init ? { x: g.obj.position.x, y: g.obj.position.y, z: g.obj.position.z } : null; };
  V.spec = null;
  V.ghostDrop = id => { const g = V.ghosts.get(id); if (g) { scene.remove(g.obj); V.ghosts.delete(id); } };
  V.ghostState = (id, st) => { const g = V.ghosts.get(id); if (!g) return; g.tx = st.x; g.ty = st.y; g.tz = st.z; g.fx = st.fx; g.fz = st.fz; g.hp = st.hp; g.show = !!st.same; g.spd = st.sp || 0; g.gr = st.gr !== false; if (!g.init) { g.obj.position.set(st.x, st.y, st.z); g.init = true; } };
  V.menuFace = 2.4; V.menuOrbit = on => { V.menu = !!on; if (on) { V.yaw = 0.35; V.pitch = -0.1; } };
  // kvalitetsnivåer: 0 høy, 1 middels, 2 lav (uten glød), 3 svært lav (uten skygger)
  const QDPR = [1.5, 1.1, 0.9, 0.7], QSH = [2048, 1024, 1024, 1024], QSR = [46, 46, 34, 30];
  const smallScr = Math.min(innerWidth, innerHeight) < 600;
  V.quality = 0; let pfN = 0, pfSum = 0, pfCool = 0; V.auto = true;
  V.setQuality = q => {
    q = Math.max(0, Math.min(3, q | 0)); V.quality = q; dprCap = QDPR[q];
    const sz = smallScr ? Math.min(1024, QSH[q]) : QSH[q];
    if (sun.shadow.mapSize.x !== sz) { sun.shadow.mapSize.set(sz, sz); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    const sc = sun.shadow.camera, r = QSR[q]; if (sc.right !== r) { sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.updateProjectionMatrix(); }
    sun.castShadow = q < 3; for (const k in etypes) etypes[k].mesh.castShadow = q < 2;
    renderer.setPixelRatio(dprNow()); V.resize(); pfN = 0; pfSum = 0; pfCool = 120;
  };
  // første valg: lagret nivå, ellers gjetning etter maskinvare (mobil og integrert grafikk starter lavere)
  V.initQuality = () => {
    let q = parseInt(localStorage.getItem('fn_q'), 10);
    if (!(q >= 0 && q <= 3)) {
      q = 0; let gpu = ''; try { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); gpu = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; } catch (e) { /* ingen info */ }
      const weak = /swiftshader|llvmpipe|mali|adreno|powervr|apple gpu a|intel.*(hd|uhd|iris)/i.test(gpu);
      if (smallScr || (navigator.hardwareConcurrency || 8) <= 4 || weak) q = 1;
      if (/swiftshader|llvmpipe/i.test(gpu)) q = 2;
    }
    V.setQuality(q);
  };
  // automatisk regulering: snittet av bildetidene over ca. 1,5 sekund; for tregt gir ett nivå ned, og valget huskes til neste gang
  V.perf = ms => {
    if (!V.auto || V.quality >= 3 || ms > 250) return;
    if (pfCool > 0) { pfCool--; return; }
    pfSum += ms; pfN++;
    if (pfN < 90) return;
    const avg = pfSum / pfN; pfN = 0; pfSum = 0;
    if (avg > 25) { V.setQuality(V.quality + 1); try { localStorage.setItem('fn_q', String(V.quality)); } catch (e) { /* fullt */ } if (V.onAuto) V.onAuto(V.quality); }
  };
  V.setGfx = g => { V.auto = g === 'auto' || g == null; if (V.auto) V.initQuality(); else { V.setQuality(+g); } };
  V.resize = () => {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); if (composer) { composer.setPixelRatio(dprNow()); composer.setSize(w, h); if (safePass) safePass.uniforms.uPx.value.set(1 / (w * dprNow()), 1 / (h * dprNow())); } camera.aspect = w / h; camera.updateProjectionMatrix();
    const dpr = dprNow(); ov.width = w * dpr; ov.height = h * dpr; ov.style.width = w + 'px'; ov.style.height = h + 'px'; octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  V.resize();
  // tredjepersonskamera over høyre skulder; krymper når terreng eller vegger er i veien
  const SHOULDER = 0.55, PIV = 1.7;
  V.camCalc = function (G, dt) {
    const p = V.spec || G.p, cy = Math.cos(V.yaw), sy = Math.sin(V.yaw), cp = Math.cos(V.pitch), sp = Math.sin(V.pitch);
    const dx = -sy * cp, dz = cy * cp, dy = sp; // høyre = (-Fz, Fx)
    const Rx = -dz / (cp || 1), Rz = dx / (cp || 1);
    const sh = V.menu ? V.menuShift : SHOULDER, piv = V.menu ? 1.2 : PIV, want = V.menu ? 5.2 : 6.5;
    const px = p.x + Rx * sh * 0, pz = p.z + Rz * sh * 0, py = p.y + piv;
    // ønsket posisjon: bak pivot langs -d, forskjøvet til høyre
    let t = want;
    for (let i = 1; i <= 14; i++) { const k = want * i / 14, x = px - dx * k + Rx * sh, y = py - dy * k, z = pz - dz * k + Rz * sh; if (solidAt(G, x, y, z)) { t = Math.max(0.9, k - 0.5); break; } }
    if (dt != null) { V.camD += (t - V.camD) * Math.min(1, dt * (t < V.camD ? 30 : 4)); } else V.camD = t;
    const d = Math.min(V.camD, t > V.camD ? V.camD : t);
    const ox = px - dx * d + Rx * sh, oy = py - dy * d, oz = pz - dz * d + Rz * sh;
    V.cam = { ox, oy, oz, dx, dy, dz }; return V.cam;
  };
  V.camRay = G => V.camCalc(G, null);

  const gemCol = v => v >= 10 ? [1, 0.82, 0.3] : [0.35, 0.65, 1];
  let time = 0;
  const popNum = (x, y, z, v, crit, color) => { if (nums.length < 70) nums.push({ x, y, z, v, crit, color, t: 0, ox: (Math.random() - 0.5) * 0.8 }); };
  const _v = new THREE.Vector3(), _c = new THREE.Color();
  const ehl = {}; // enemy tint cache
  const tintFor = e => { const k = e.type; if (!ehl[k]) { const d = ENEMIES[k]; ehl[k] = d ? new THREE.Color(1, 1, 1).lerp(new THREE.Color(d.col), 0.55).multiplyScalar(1.5) : new THREE.Color(1, 1, 1); } return ehl[k]; };

  // animasjonstilstand per fiende: gangsyklus følger faktisk fart, angrepsvekt glattes
  const animState = (e, dt) => {
    const raw = e._lx === undefined ? 0 : Math.min(Math.hypot(e.x - e._lx, e.z - e._lz) / Math.max(dt, 1e-3), (e.spd || 4) * 1.8);
    e._lx = e.x; e._lz = e.z;
    const tgt = Math.min(1.2, raw / Math.max(1, (e.def && e.def.spd) || 3));
    e._mv = (e._mv || 0) + (tgt - (e._mv || 0)) * Math.min(1, dt * 9);
    e._cy = (e._cy === undefined ? (e.id * 1.713) % 6.28 : e._cy) + dt * raw * (5.2 / Math.max(1, (e.h || 1.5) * (e.scale || 1)));
    const atk = e.st === 'wind' || e.st === 'fuse' || e.st === 'burst' || e.st === 'cast' || e.st === 'charge' ? 1 : 0;
    e._at = (e._at || 0) + (atk - (e._at || 0)) * Math.min(1, dt * 12);
    e._rn = e._rn === undefined ? ((e.id * 0.6180339) % 1) : e._rn;
    if (V.animForce) { e._cy = V.animForce.cy; e._mv = V.animForce.mv; }
  };
  V.render = function (G, dt, settings) {
    time += dt; animTime.value = time; const p = G.p; const labels = [];
    const cam = V.camCalc(G, dt);
    // ---------- hendelser ----------
    for (const e of G.ev) {
      switch (e.k) {
        case 'dmg': if (settings.dmgNums) popNum(e.x, e.y, e.z, e.v, e.crit); vfx.burst(e.x, e.y, e.z, e.crit ? 7 : 2, e.crit ? 0xffe066 : 0xfff2dc, 3, 0.1, 0.35); break;
        case 'gold': popNum(e.x, e.y + 0.4, e.z, '+' + e.v, false, '#ffd860'); break;
        case 'kill': { const big = e.big; vfx.burst(e.x, e.y + 0.6, e.z, big ? 26 : 7, big ? 0xff7a3c : 0xc9d6df, big ? 7 : 4, big ? 0.2 : 0.13, 0.6); if (big) { vfx.ring(e.x, e.z, 4, '#ff9a4a', 0.4, { y: e.y }); V.shake = Math.max(V.shake, 0.18); } break; }
        case 'arc': vfx.slash(e.x, e.z, e.ang, e.r, e.arc, e.big ? '#ffd9a0' : '#cfe8ff', 0.24, e.y); V.swing = 0.25; break;
        case 'ring': vfx.ring(e.x, e.z, e.r, e.col, e.life || 0.4, { disc: (e.life || 0.4) > 0.3, y: e.y }); break;
        case 'bolt': vfx.bolt(e.x, e.z, e.r, e.col, e.y); break;
        case 'boom': vfx.boom(e.x, e.z, e.r, e.col || '#ff7a3c', e.y); V.shake = Math.max(V.shake, Math.min(0.5, 0.1 + e.r * 0.03)); break;
        case 'beam': { const dx = e.x2 - e.x1, dy = e.y2 - e.y1, dz = e.z2 - e.z1, L = Math.hypot(dx, dy, dz), n = Math.min(40, Math.ceil(L / 0.7)); for (let i = 0; i <= n; i++) { const f = i / n; vfx.emit(e.x1 + dx * f, e.y1 + dy * f, e.z1 + dz * f, 0, 0, 0, e.col || '#ffe9b0', e.glaive ? 0.5 : 0.3, e.glaive ? 0.25 : 0.14, 0, 0); } break; }
        case 'dshot': { for (let i = 0; i <= 6; i++) { const f = i / 6; vfx.emit(e.x + (e.tx - e.x) * f, e.y + (e.ty - e.y) * f, e.z + (e.tz - e.z) * f, 0, 0, 0, e.col, 0.28, 0.16, 0, 0); } break; }
        case 'fire': V.shoot = 0.22; vfx.emit(cam.ox + cam.dx * 0.1, p.y + 1.35, cam.oz + cam.dz * 0.1, 0, 0, 0, '#ffe9b0', 0.01, 0.01); { const f = G.aim; vfx.emit(p.x + f.x * 0.8, p.y + 1.25, p.z + f.z * 0.8, 0, 0, 0, '#ffe9b0', 1.5, 0.07); } break;
        case 'flame': for (let i = 0; i < 6; i++) { const a = (e.ang || 0) + (Math.random() - 0.5) * (e.wide || 0.5), s = 7 + Math.random() * 5; vfx.emit(e.x, e.y, e.z, Math.cos(a) * s, (Math.random() - 0.3) * 1.5, Math.sin(a) * s, Math.random() < 0.5 ? '#ff7a2a' : '#ffd27a', 0.7, 0.35, 0.5, 1.2); } break;
        case 'smoke': for (let i = 0; i < 8; i++) vfx.emit(e.x + (Math.random() - 0.5) * e.r, e.y + 0.3, e.z + (Math.random() - 0.5) * e.r, (Math.random() - 0.5) * 1.5, 0.8, (Math.random() - 0.5) * 1.5, '#9aa3ac', 1.4, 1.2, -0.2, 1); break;
        case 'hurt': V.shake = Math.max(V.shake, 0.3); vfx.burst(p.x, p.y + 1.1, p.z, 10, 0xff4040, 4, 0.12, 0.5); break;
        case 'dash': vfx.burst(e.x, e.y + 0.3, e.z, 12, 0xbfd8ff, 3, 0.1, 0.4, 1); vfx.ring(e.x, e.z, 2.2, '#bfd8ff', 0.3, { y: e.y }); break;
        case 'jump': vfx.burst(e.x, e.y + 0.1, e.z, 5, 0xcfd8e6, 2, 0.09, 0.35, 0.8); break;
        case 'land': vfx.burst(e.x, e.y + 0.1, e.z, 8, 0xcfd8e6, 2.6, 0.1, 0.4, 0.8); V.land = 1; break;
        case 'walljump': case 'mantle': vfx.burst(e.x, e.y + 0.8, e.z, 8, 0xe0e8f0, 2.6, 0.1, 0.4, 1); break;
        case 'slide': vfx.burst(e.x, e.y + 0.1, e.z, 6, 0xcfd8e6, 2, 0.1, 0.4, 0.5); break;
        case 'pad': vfx.ring(e.x, e.z, 3, '#8af0ff', 0.5, { y: e.y, disc: true }); vfx.burst(e.x, e.y + 0.3, e.z, 14, 0x9aeaff, 5, 0.12, 0.6, 4); break;
        case 'shake': V.shake = Math.max(V.shake, e.v); break;
        case 'item': { const rc = RARITY[e.rar].col, big = e.rar >= 2, hy = p.y;
          vfx.ring(p.x, p.z, 4 + e.rar * 2, rc, 0.8, { disc: true, y: hy }); vfx.ring(p.x, p.z, 2.4, '#ffffff', 0.5, { y: hy });
          for (let i = 0; i < 26 + e.rar * 12; i++) { const a = Math.random() * TAU, s = 1 + Math.random() * 3; vfx.emit(p.x, hy + 0.4, p.z, Math.cos(a) * s, 3 + Math.random() * 6, Math.sin(a) * s, i % 3 ? rc : '#ffffff', 0.5 + Math.random() * 0.4, 0.8 + Math.random() * 0.8, 6, 1.2); }
          V.pillar = { x: p.x, y: hy, z: p.z, col: new THREE.Color(rc), t: 0, life: big ? 1.6 : 1.0 }; if (big) V.shake = Math.max(V.shake, 0.3); break; }
        case 'chest': { const tc = TIERC[e.tier].glow, cc2 = new THREE.Color(tc[0], tc[1], tc[2]); vfx.ring(e.x, e.z, 3 + e.tier, '#' + cc2.getHexString(), 0.5, { y: e.y }); for (let i = 0; i < 20; i++) { const a = Math.random() * TAU, s = 1 + Math.random() * 3; vfx.emit(e.x, e.y + 0.7, e.z, Math.cos(a) * s, 3 + Math.random() * 4, Math.sin(a) * s, '#' + cc2.getHexString(), 0.5, 0.9, 6, 1.2); } break; }
        case 'heal': for (let i = 0; i < 6; i++) vfx.emit(p.x + (Math.random() - 0.5), p.y + 0.4, p.z + (Math.random() - 0.5), 0, 2 + Math.random(), 0, '#ff7a8a', 0.5, 0.8, -1, 0.5); break;
        case 'altar': { const sc = SHRINES[e.kind] ? SHRINES[e.kind].col : '#ffffff'; vfx.boom(e.x, e.z, 5, sc, p.y); vfx.ring(e.x, e.z, 7, sc, 0.8, { disc: true, y: p.y }); V.shake = Math.max(V.shake, 0.25); break; }
        case 'deny': vfx.ring(e.x, e.z, 1.8, '#ff5a4a', 0.4, { y: p.y }); break;
        case 'level': vfx.ring(p.x, p.z, 5, '#ffe9a0', 0.8, { disc: true, y: p.y }); for (let i = 0; i < 24; i++) { const a = Math.random() * TAU, s = 1 + Math.random() * 3; vfx.emit(p.x, p.y + 0.4, p.z, Math.cos(a) * s, 3 + Math.random() * 5, Math.sin(a) * s, '#ffe9a0', 0.4, 1, 5, 1); } break;
      }
    }
    // ---------- kamera ----------
    const shk = settings.shake ? V.shake : 0; V.shake = Math.max(0, V.shake - dt * 1.6);
    camera.position.set(cam.ox + (Math.random() - 0.5) * shk, cam.oy + (Math.random() - 0.5) * shk, cam.oz + (Math.random() - 0.5) * shk);
    _v.set(cam.ox + cam.dx * 10, cam.oy + cam.dy * 10, cam.oz + cam.dz * 10); camera.lookAt(_v);
    const spr = p.sprint && p.moving ? 1 : 0; V.fovK += (spr * 7 + (p.slide > 0 ? 4 : 0) - V.fovK) * Math.min(1, dt * 5);
    const aspect = innerWidth / innerHeight, base = (settings.fov || 75) * 0.82 * (aspect < 0.9 ? 1.25 : 1);
    const wantFov = base + V.fovK; if (Math.abs(camera.fov - wantFov) > 0.05) { camera.fov = wantFov; camera.updateProjectionMatrix(); }
    { const q = V.spec || p; sun.target.position.set(q.x, q.y, q.z); sun.position.set(q.x + sunOff.x, q.y + sunOff.y, q.z + sunOff.z);
    rimL.target.position.set(q.x, q.y, q.z); rimL.position.set(q.x + 22, q.y + 9, q.z - 18); }
    sky.position.copy(camera.position); stars.position.copy(camera.position);
    if (liqMat) { const u = liqMat.uniforms; u.uTime.value = time; u.uSun.value.copy(skyU.uSun.value); u.uSunCol.value.copy(sun.color).multiplyScalar(Math.min(1, sun.intensity / 3)); u.uAmb.value.copy(hemi.color).lerp(hemi.groundColor, 0.35).multiplyScalar(Math.min(1.2, hemi.intensity * 0.85)); u.uSky.value.copy(skyU.uHor.value); }
    // ---------- hjelten ----------
    const hide = (V.camD < 1.7 && !V.menu) || !!p.dead;
    if (hero) {
      const sv = hero.userData.sv;
      hero.position.set(p.x, p.y, p.z);
      const fa = V.menu ? V.menuFace : Math.atan2(p.fx, p.fz); let dy = fa - hero.rotation.y; while (dy > Math.PI) dy -= TAU; while (dy < -Math.PI) dy += TAU; hero.rotation.y += dy * Math.min(1, dt * 16);
      const K = rig.skin, air = !p.grounded, sp = Math.hypot(p.vx, p.vz);
      V.swing = Math.max(0, V.swing - dt); V.shoot = Math.max(0, V.shoot - dt); V.land = Math.max(0, (V.land || 0) - dt * 5);
      if (K) {
        const mel = K.melee, shootN = mel ? 'Sword_Slash' : 'Gun_Shoot';
        const atk = mel ? V.swing > 0.18 : V.shoot > 0.14;
        const sliding = p.slide > 0 && !air;
        const idleN = mel ? (K.unarmed && K.act.Idle_Neutral ? 'Idle_Neutral' : 'Idle_Sword') : 'Idle_Gun';
        const want = p.hp <= 0 ? 'Death' : sliding ? 'Roll' : sp > 1.2 && !air ? (!mel && V.shoot > 0 ? 'Run_Shoot' : 'Run') : idleN;
        if (atk && !K.fireOn && K.act[shootN] && want !== 'Death' && (want === idleN || mel)) { K.fireOn = true; const a = K.act[shootN]; a.reset().setEffectiveWeight(1).fadeIn(0.04).play(); a.timeScale = mel ? 1.4 : 1.6; K.fireT = 0.4; }
        if (!atk) K.fireOn = false; K.fireT = Math.max(0, (K.fireT || 0) - dt);
        if (want !== K.cur && K.act[want]) { const n = K.act[want], o = K.act[K.cur]; n.reset().setEffectiveWeight(1).play(); if (o) o.crossFadeTo(n, 0.14, false); K.cur = want; }
        const cur = K.act[K.cur]; if (cur) { if (K.cur === 'Run' || K.cur === 'Run_Shoot') cur.timeScale = clamp(sp / 6.2, 0.6, 2.1); else if (K.cur === 'Roll') cur.timeScale = 0.35; else cur.timeScale = 1; }
        if (K.fireT <= 0 && K.act[shootN] && K.act[shootN].isRunning() && !atk) K.act[shootN].fadeOut(0.12);
        K.mixer.update(dt); headFix(K, hero); shoulderFix(K, hero); armIK(K, hero, V.pitch);
        if (rig.aimProp && rig.prop && rig.prop.parent) { // skytevåpen og bue peker alltid dit helten ser, uansett håndleddets vridning i animasjonen
          hero.updateMatrixWorld(true); rig.prop.parent.getWorldQuaternion(_qa); hero.getWorldQuaternion(_qb);
          _qb.multiply(_qc.setFromEuler(_ea.set(-clamp(V.pitch, -0.6, 0.8) * 0.8, 0, 0))); rig.prop.quaternion.copy(_qa.invert().multiply(_qb));
          if (rig.pivot) { const pr = rig.prop; pr.position.copy(rig.pivot).multiplyScalar(pr.scale.x).applyQuaternion(pr.quaternion).negate().add(_pv.set(0, 0.11, 0).applyQuaternion(_qa)); }
        }
        const flinch = p.hurtT > 0 ? Math.min(1, p.hurtT / 0.25) : 0;
        const st = air ? 1 + clamp(p.vy * 0.012, -0.06, 0.08) : 1 - V.land * 0.08, S = 1.15 * sv.scale;
        const bk = sv.bulk || 1; hero.scale.set(S * bk / Math.sqrt(st), S * st, S * bk / Math.sqrt(st));
        hero.rotation.x = sliding ? -0.35 : 0;
        hero.traverse(m => { if (m.isMesh && m.material && m.material.emissive && !m.userData.fx) { if (m.material.emissiveMap) { const k = 1 - flinch * 0.55; m.material.color.setRGB(1, k, k); } else m.material.emissive.setRGB(flinch * 0.35, 0, 0); } });
      }
      const rolling = !!p.rush && !p.dead;
      if (rolling && (!V.ball || V.ball.userData.svId !== sv.id)) { if (V.ball && V.ball.parent) V.ball.parent.remove(V.ball); V.ball = makeBall(sv); V.ball.userData.svId = sv.id; }
      if (V.ball) {
        const bl = V.ball, R0 = 0.82 * sv.scale;
        if (rolling) {
          if (!bl.parent) scene.add(bl);
          bl.position.set(p.x, p.y + R0, p.z);
          const hv = Math.hypot(p.vx, p.vz);
          if (hv > 0.2) { _ea.set(0, 0, 0); const ax = _pv.set(p.vz, 0, -p.vx).normalize(); bl.userData.rot.premultiply(_qc.setFromAxisAngle(ax, hv * dt / R0)); bl.quaternion.copy(bl.userData.rot); }
          bl.userData.sq = Math.min(1, (bl.userData.sq || 0) + dt * 8);
          bl.scale.setScalar(R0 * (0.35 + 0.65 * bl.userData.sq) * 1.0);
          if (hv > 2 && Math.random() < dt * 40) vfx.burst(p.x, p.y + 0.1, p.z, 1, 0xd9c9a0, 1.4, 0.1, 0.4, 0.8);
        } else { if (bl.parent) bl.parent.remove(bl); bl.userData.sq = 0; }
      }
      hero.visible = !hide && !rolling && !(p.cloakT > 0 && Math.sin(time * 40) > 0.2);
      // sprint-/glidestøv
      if (p.grounded && sp > 8 && Math.random() < dt * 14) vfx.burst(p.x, p.y + 0.05, p.z, 1, 0xb9c6d6, 1.1, 0.08, 0.35, 0.7);
    }
    if (V.ghostDirty) { V.ghostDirty = false; const l = [...V.ghosts.values()].map(g => ({ id: g.id, name: g.name, hero: g.hero })); for (const g of V.ghosts.values()) g.hero = null; V.setGhosts(l); }
    for (const g of V.ghosts.values()) {
      const o = g.obj; o.visible = g.show; if (!g.show) continue;
      const k = Math.min(1, dt * 10); o.position.x += (g.tx - o.position.x) * k; o.position.y += (g.ty - o.position.y) * k; o.position.z += (g.tz - o.position.z) * k;
      const fa = Math.atan2(g.fx, g.fz); let dyy = fa - o.rotation.y; while (dyy > Math.PI) dyy -= TAU; while (dyy < -Math.PI) dyy += TAU; o.rotation.y += dyy * Math.min(1, dt * 12);
      const sv = o.userData.sv, K = g.rig.skin, S = 1.15 * sv.scale, bk = sv.bulk || 1; o.scale.set(S * bk, S, S * bk);
      if (K) {
        const idleN = K.melee ? (K.unarmed && K.act.Idle_Neutral ? 'Idle_Neutral' : 'Idle_Sword') : 'Idle_Gun';
        const want = g.hp <= 0 ? 'Death' : g.spd > 1.2 && g.gr ? 'Run' : idleN;
        if (want !== K.cur && K.act[want]) { const n = K.act[want], old = K.act[K.cur]; n.reset().setEffectiveWeight(1).play(); if (old) old.crossFadeTo(n, 0.14, false); K.cur = want; }
        const cur = K.act[K.cur]; if (cur) cur.timeScale = K.cur === 'Run' ? clamp(g.spd / 6.2, 0.6, 2.1) : 1;
        K.mixer.update(dt); headFix(K, o); shoulderFix(K, o); armIK(K, o, 0);
      }
      labels.push({ x: o.position.x, y: o.position.y + 2.5 * sv.scale, z: o.position.z, t: g.hp <= 0 ? g.name + ' (nede)' : g.name, bar: Math.max(0, Math.min(1, g.hp)), col: '#9ad8ff' });
    }
    blob.visible = !hide; blob.position.set(p.x, Math.max(H(p.x, p.z), p.grounded ? p.y : H(p.x, p.z)) + 0.05, p.z); blob.scale.setScalar(clamp(1 - (p.y - H(p.x, p.z)) * 0.08, 0.3, 1));
    // ---------- fiender ----------
    for (const k in etypes) etypes[k].n = 0;
    const seen = new Set(); let elites = 0;
    for (const e of G.enemies) {
      if (e.dead) continue;
    
      const yy = e.y, fly = !!(e.def && e.def.fly);
      if (e.elite || e.boss) {
        let g = specials.get(e.id); if (!g) { g = makeSpecial(e); specials.set(e.id, g); }
        seen.add(e.id); g.rotation.y = e.face; const sc = e.scale; g.scale.setScalar(sc);
        animState(e, dt);
        { const ps = enemyPose(e.model || e.type, e, time, _pose); g.position.set(e.x, yy + (fly ? Math.sin(time * 2 + e.id) * 0.2 : ps.y * sc), e.z); g.userData.inner.rotation.set(ps.rx, 0, ps.rz); }
        for (const ua of g.userData.anims) ua.value.set(e._cy, e._mv, e._at, e._rn);
        { const ac = g.userData.aff, pu = 0.2 + 0.1 * Math.sin(time * 4 + e.id);
          g.userData.inner.traverse(m => { if (m.isMesh && m.material.emissive) { if (e.flash > 0) m.material.emissive.setScalar(0.6); else if (ac) m.material.emissive.setRGB(ac.r * pu, ac.g * pu, ac.b * pu); else m.material.emissive.setScalar(0); } });
          if (ac) {
            g.userData.ring.rotation.y = time * 0.6; g.userData.ring.scale.setScalar(2.0 * (1 + Math.sin(time * 3 + e.id) * 0.06));
            vfx.sprite(e.x, yy + 1.2 * sc, e.z, 3.2 * sc, ac.r * 0.35, ac.g * 0.35, ac.b * 0.35);
            if (Math.random() < dt * 14) vfx.emit(e.x + (Math.random() - 0.5) * sc, yy + 0.4, e.z + (Math.random() - 0.5) * sc, 0, 1.6 + Math.random() * 2, 0, '#' + ac.getHexString(), 0.5, 0.9, -0.5, 0.3);
          }
          const dd = Math.hypot(e.x - p.x, e.z - p.z);
          if (e.boss || (dd < 40 && elites < 5)) { if (!e.boss) elites++; labels.push({ x: e.x, y: yy + e.h * sc + 0.5, z: e.z, t: (ac && e.affix ? AFFIXES[e.affix].name + ' ' : '') + e.def.name, bar: Math.max(0, e.hp / e.max), col: ac ? '#' + ac.getHexString() : '#ffd0a0' }); }
        }
        continue;
      }
      const T = etypes[e.type]; if (!T || T.n >= 1400) continue;
      const i = T.n++;
      { const aa = T.mesh.geometry.attributes.aAnim; if (aa) { animState(e, dt); aa.setXYZW(i, e._cy, e._mv, e._at, e._rn); } }
      const ps = enemyPose(e.model || e.type, e, time, _pose), spawn = e.st === 'hide' ? 0.001 : e.age != null && e.age < 0.35 ? 0.4 + 0.6 * (e.age / 0.35) : 1;
      dummy.position.set(e.x, yy + (fly ? Math.sin(time * 2 + e.id) * 0.2 : ps.y), e.z); dummy.rotation.set(ps.rx, e.face, ps.rz);
      const sq = e.flash > 0 ? 1.12 : 1, wd = e.st === 'wind' || e.st === 'fuse' || e.st === 'burst' ? 0.9 + Math.sin(time * 40) * 0.08 : sq;
      dummy.scale.set(e.scale * sq * ps.sxz * spawn, e.scale * wd * ps.sy * spawn, e.scale * sq * ps.sxz * spawn); dummy.updateMatrix();
      T.mesh.setMatrixAt(i, dummy.matrix);
      if (e.flash > 0) col.setRGB(3, 3, 3); else if (e.burn > 0) col.setRGB(1.8, 0.9, 0.4); else if (e.frost > 0) col.setRGB(0.6, 0.95, 1.6); else if (e.mark > 0) col.setRGB(1.5, 0.6, 0.6); else if (e.def.tint) col.setRGB(e.def.tint[0], e.def.tint[1], e.def.tint[2]); else col.copy(tintFor(e));
      T.mesh.setColorAt(i, col);
      if (e.hurtT > 0 && e.hp < e.max && e.st !== 'hide') labels.push({ x: e.x, y: yy + e.h * e.scale + 0.4, z: e.z, bar: Math.max(0, e.hp / e.max), col: '#ff6a5a', small: true });
    }
    for (const k in etypes) { const T = etypes[k]; T.mesh.count = T.n; T.mesh.instanceMatrix.needsUpdate = true; { const aa = T.mesh.geometry.attributes.aAnim; if (aa) aa.needsUpdate = true; } if (T.mesh.instanceColor) T.mesh.instanceColor.needsUpdate = true; }
    for (const [id, g] of specials) if (!seen.has(id)) { scene.remove(g); specials.delete(id); }
    // ---------- prosjektiler ----------
    vfx.begin();
    let nt = 0, nb = 0; const pc = new THREE.Color();
    for (const b of G.projs) {
      const sp = Math.hypot(b.vx, b.vy || 0, b.vz) || 1; pc.set(b.col);
      if (b.kind === 'bullet') {
        if (nt < 700) { dummy.position.set(b.x, b.y, b.z); dummy.lookAt(b.x + b.vx, b.y + (b.vy || 0), b.z + b.vz); dummy.scale.set(1 + b.r, 1 + b.r, 1.0 + Math.min(2.5, sp * 0.06)); dummy.updateMatrix(); tracerMesh.setMatrixAt(nt, dummy.matrix); tracerMesh.setColorAt(nt++, col.setRGB(pc.r * 1.6 + 0.4, pc.g * 1.6 + 0.4, pc.b * 1.6 + 0.4)); }
        vfx.sprite(b.x, b.y, b.z, 0.55 + b.r, pc.r * 0.7, pc.g * 0.7, pc.b * 0.7);
        for (let k = 1; k <= 3; k++) vfx.sprite(b.x - b.vx / sp * k * 0.5, b.y - (b.vy || 0) / sp * k * 0.5, b.z - b.vz / sp * k * 0.5, 0.45 - k * 0.1, pc.r * 0.4 / k, pc.g * 0.4 / k, pc.b * 0.4 / k);
      } else {
        if (nb < 300) { dummy.position.set(b.x, b.y, b.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(Math.max(0.18, b.r * (b.kind === 'grenade' ? 0.8 : 0.9))); dummy.updateMatrix(); ballMesh.setMatrixAt(nb, dummy.matrix); ballMesh.setColorAt(nb++, col.setRGB(pc.r * 1.5 + 0.2, pc.g * 1.5 + 0.2, pc.b * 1.5 + 0.2)); }
        vfx.sprite(b.x, b.y, b.z, 1.2 + b.r * 2, pc.r * 0.8, pc.g * 0.8, pc.b * 0.8);
        if (Math.random() < dt * 45) vfx.emit(b.x, b.y, b.z, (Math.random() - 0.5) * 1.2, (Math.random() - 0.3) * 1.2, (Math.random() - 0.5) * 1.2, b.col, 0.3, 0.4, 0, 1);
      }
    }
    for (const [m, c] of [[tracerMesh, nt], [ballMesh, nb]]) { m.count = c; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    let n = 0;
    for (const b of G.eprojs) { if (n >= 260) break; dummy.position.set(b.x, b.y, b.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1 + Math.sin(time * 20 + n) * 0.12); dummy.updateMatrix(); eprojMesh.setMatrixAt(n++, dummy.matrix); vfx.sprite(b.x, b.y, b.z, 1.5, 0.9, 0.2, 0.75); vfx.sprite(b.x - b.vx * 0.04, b.y - (b.vy || 0) * 0.04, b.z - b.vz * 0.04, 0.9, 0.6, 0.1, 0.5); }
    eprojMesh.count = n; eprojMesh.instanceMatrix.needsUpdate = true;
    let nh = 0;
    for (const k of G.pickups) { const y = k.y + 0.6 + Math.sin(time * 5 + k.x) * 0.1; if (nh < 40) { dummy.position.set(k.x, y, k.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1 + Math.sin(time * 6) * 0.1); dummy.updateMatrix(); healMesh.setMatrixAt(nh++, dummy.matrix); } vfx.sprite(k.x, y, k.z, 1.9, 1, 0.2, 0.3); }
    healMesh.count = nh; healMesh.instanceMatrix.needsUpdate = true;
    // miner
    n = 0; for (const m of G.mines) { if (n >= 60) break; dummy.position.set(m.x, m.y + 0.15, m.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); mineMesh.setMatrixAt(n++, dummy.matrix); vfx.sprite(m.x, m.y + 0.35, m.z, 0.8, m.arm > 0 ? 0.3 : 1, m.arm > 0 ? 0.3 : 0.2, 0.1); }
    mineMesh.count = n; mineMesh.instanceMatrix.needsUpdate = true;
    // soner (gass, frost, nedslag)
    G.zones.forEach((z, i) => {
      let m = zonePool[i]; if (!m) { m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), zoneMat(0xffffff)); m.renderOrder = 4; scene.add(m); zonePool[i] = m; }
      m.visible = true; m.position.set(z.x, (z.y != null ? z.y : H(z.x, z.z)) + 0.15, z.z); m.scale.setScalar(z.r); m.material.color.set(z.col || '#ffffff');
      const fade = z.strike ? 0.2 + 0.5 * (z.t / Math.max(0.1, z.dur)) : 0.28 + Math.sin(time * 5 + i) * 0.06; m.material.opacity = fade; m.rotation.y = time * 0.4;
      if (z.strike) { const f = z.t / Math.max(0.1, z.dur); vfx.sprite(z.x, m.position.y + 3 * f, z.z, z.r * 1.2, f * 0.9, f * 0.7, f * 0.4); }
      else if (Math.random() < dt * 10) vfx.emit(z.x + (Math.random() - 0.5) * z.r * 1.4, m.position.y + 0.3, z.z + (Math.random() - 0.5) * z.r * 1.4, 0, 1 + Math.random(), 0, z.col || '#ffffff', 0.5, 0.9, -0.3, 0.4);
    });
    for (let i = G.zones.length; i < zonePool.length; i++) zonePool[i].visible = false;
    G.domes.forEach((d, i) => {
      let m = domePool[i]; if (!m) { m = new THREE.Mesh(domeGeo, domeMat()); m.renderOrder = 5; scene.add(m); domePool[i] = m; }
      m.visible = true; m.position.set(d.x, d.y, d.z); m.scale.setScalar(d.r); m.material.uniforms.uA.value = 0.35 * clamp(d.t / 0.6, 0, 1);
    });
    for (let i = G.domes.length; i < domePool.length; i++) domePool[i].visible = false;
    // ---------- kister ----------
    const seenC = new Set();
    for (const c of G.chests) {
      const dd = Math.hypot(c.x - p.x, c.z - p.z), cy = c.y; let g = chestObjs.get(c.id);
      if (dd > (c.secret ? 48 : 90)) { if (g) g.visible = false; seenC.add(c.id); continue; }
      if (!g) { g = makeChest(c); chestObjs.set(c.id, g); } g.visible = true; seenC.add(c.id);
      const T = TIERC[Math.min(2, c.tier)], gl = T.glow;
      g.position.set(c.x, cy, c.z); g.rotation.y = Math.atan2(-c.x, -c.z) + Math.sin(c.id * 3.1) * 0.4;
      const open = c.open, lid = g.userData.lid;
      if (lid) { const k = open ? Math.min(1, c.t / 0.45) : 0, e = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.12; lid.rotation.x = -1.95 * e; }
      g.scale.setScalar(open && c.t > 5.4 ? Math.max(0.01, (6 - c.t) / 0.6) : 1);
      if (!open) {
        const pulse = 0.75 + Math.sin(time * 2.5 + c.id) * 0.25;
        vfx.sprite(c.x, cy + 0.6, c.z, c.secret ? 2.4 : c.free ? 4.2 : 2.6 + c.tier, gl[0] * 0.45 * pulse, gl[1] * 0.45 * pulse, gl[2] * 0.45 * pulse);
        if ((c.tier >= 1 || c.free) && !c.secret) { const hgt = c.free ? 9 : c.tier >= 2 ? 7 : 4; for (let i = 0; i < hgt; i++) vfx.sprite(c.x, cy + 1 + i * 0.9, c.z, 1.5 - i * 0.07, gl[0] * 0.2, gl[1] * 0.2, gl[2] * 0.2); }
        if (c.tier >= 1 && Math.random() < dt * 3) vfx.emit(c.x + (Math.random() - 0.5) * 1.2, cy + 0.6, c.z + (Math.random() - 0.5) * 0.8, 0, 1.2, 0, c.tier >= 2 ? '#ffe9a0' : '#cfe8ff', 0.4, 1.1, -0.4, 0.3);
        if (dd < 18) { const cost = chestCost(G, c); labels.push({ x: c.x, y: cy + 1.9, z: c.z, t: c.secret ? 'Skjult skatt' : ['Trekiste', 'Jernkiste', 'Gullkiste'][Math.min(2, c.tier)], s: cost ? cost + ' gull' : 'Gratis', col: G.silver >= cost ? '#ffe9a0' : '#ff7a6a' }); }
      } else if (c.t < 1.1) { const f = 1 - c.t / 1.1; vfx.sprite(c.x, cy + 0.8, c.z, 5 * f, gl[0] * f, gl[1] * f, gl[2] * f); for (let i = 0; i < 8; i++) vfx.sprite(c.x, cy + 1 + i * 1.1 * (1 + c.t), c.z, 1.5 * f, gl[0] * 0.35 * f, gl[1] * 0.35 * f, gl[2] * 0.35 * f); }
    }
    for (const [id, g] of chestObjs) if (!seenC.has(id)) { scene.remove(g); chestObjs.delete(id); }
    if (V.pillar) { const pl = V.pillar; pl.t += dt; const f = 1 - pl.t / pl.life; if (f <= 0) V.pillar = null; else for (let i = 0; i < 12; i++) vfx.sprite(pl.x, pl.y + 0.5 + i * 1.1, pl.z, 2.2 * f + 0.4, pl.col.r * 0.6 * f, pl.col.g * 0.6 * f, pl.col.b * 0.6 * f); }
    // ---------- altere ----------
    let nearS = null, nd = 1e9;
    for (const s of G.shrines) {
      const dd = Math.hypot(s.x - p.x, s.z - p.z), sy = s.y; let g = shrineObjs.get(s.id);
      if (dd > 90) { if (g) g.visible = false; continue; }
      if (!g) { g = makeShrine(s); shrineObjs.set(s.id, g); } g.visible = true; g.position.set(s.x, sy, s.z); g.rotation.y = s.id * 1.3;
      const cc = g.userData.col, gem = g.userData.gem;
      if (gem) { if (gem.userData.y0 == null) gem.userData.y0 = gem.position.y; gem.position.y = gem.userData.y0 + Math.sin(time * 1.6 + s.id) * 0.12 - (s.used ? 0.3 : 0); gem.rotation.y = time * 1.4; gem.material.emissiveIntensity = s.used ? 0.15 : 2.4 + Math.sin(time * 3) * 0.5; if (s.used) gem.scale.setScalar(0.7); }
      g.userData.prog.material.opacity = 0; if (g.userData.shm) for (const mt of g.userData.shm) mt.emissiveIntensity = s.used ? 0.04 : 0.3 + Math.sin(time * 2 + s.id) * 0.1;
      if (g.userData.spin) g.userData.spin.rotation.y = time * 1.5;
      if (!s.used) {
        vfx.sprite(s.x, sy + 2.9, s.z, 3.4 + Math.sin(time * 3 + s.id) * 0.4, cc.r * 0.7, cc.g * 0.7, cc.b * 0.7); vfx.sprite(s.x, sy + 0.4, s.z, 4.5, cc.r * 0.18, cc.g * 0.18, cc.b * 0.18);
        if (Math.random() < dt * 8) vfx.emit(s.x + (Math.random() - 0.5) * 1.2, sy + 1.2, s.z + (Math.random() - 0.5) * 1.2, 0, 1.4, 0, '#' + cc.getHexString(), 0.45, 1.2, -0.3, 0.3);
        if (dd < nd) { nd = dd; nearS = s; }
        if (dd < 20) { const cst = shrineCost(G, s); labels.push({ x: s.x, y: sy + 4.1, z: s.z, t: SHRINES[s.kind].name, s: cst ? cst + ' gull' : 'Gratis', col: G.silver >= cst ? '#' + cc.getHexString() : '#ff7a6a' }); }
      } else if (g.userData.gem) vfx.sprite(s.x, sy + 2.2, s.z, 1.2, cc.r * 0.1, cc.g * 0.1, cc.b * 0.1);
    }
    if (nearS && nd < 22) { const cc = shrineObjs.get(nearS.id).userData.col; shrineLight.color.copy(cc); shrineLight.position.set(nearS.x, nearS.y + 3, nearS.z); shrineLight.intensity = 26; } else shrineLight.intensity = 0;
    // ---------- droner ----------
    { const seenD = new Set();
      G.drones.forEach((d, i) => {
        seenD.add(d.id); let g = droneObjs.get(d.id);
        if (!g) { const src = models['d' + (d.type === 'turret' ? 'gun' : d.type)]; g = new THREE.Group(); if (src) { const o = src.clone(true); o.scale.setScalar(d.type === 'turret' ? 1.3 : 1.0); o.traverse(m => { if (m.isMesh) m.castShadow = true; }); g.add(o); } else g.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshStandardMaterial({ color: 0x9aa3b2 }))); scene.add(g); droneObjs.set(d.id, g); }
        const hy = d.y + (d.type === 'turret' ? 0.6 : 1.3 + Math.sin(time * 2.4 + i * 1.7) * 0.12);
        g.position.set(d.x, hy, d.z); g.rotation.y = Math.atan2(p.x - d.x, p.z - d.z) + Math.sin(time + i) * 0.1; g.rotation.z = Math.sin(time * 1.7 + i) * 0.08;
        const dc = d.type === 'gun' || d.type === 'turret' ? [1, 0.8, 0.25] : d.type === 'heal' ? [0.3, 1, 0.5] : d.type === 'mis' ? [1, 0.45, 0.35] : [1, 0.6, 0.2];
        vfx.sprite(d.x, hy + 0.35, d.z, 0.9, dc[0] * 0.5, dc[1] * 0.5, dc[2] * 0.5);
      });
      for (const [id, g] of droneObjs) if (!seenD.has(id)) { scene.remove(g); droneObjs.delete(id); } }
    // ---------- telegrafer ----------
    const live = new Set();
    for (const t of G.tele) {
      live.add(t.id); const o = teleObj(t); const pr = clamp(t.t / t.dur, 0, 1); const y = H(t.x, t.z) + 0.2;
      for (const m of [o.outer, o.inner]) m.position.set(t.x, y, t.z);
      if (t.shape === 'circle') { o.outer.scale.set(t.r, 1, t.r); o.inner.scale.set(t.r * pr, 1, t.r * pr); o.edge.position.set(t.x, y, t.z); o.edge.scale.set(t.r, 1, t.r); o.edge.rotation.y = time * 0.8; o.edge.material.opacity = 0.6 + 0.4 * Math.sin(time * 14 + pr * 8) * pr; if (pr > 0.7) vfx.sprite(t.x, y + 0.4, t.z, t.r * 1.2, 0.4 * pr, 0.1 * pr, 0.05 * pr); }
      else if (t.shape === 'cone') { o.outer.rotation.y = o.inner.rotation.y = -t.ang; o.outer.scale.set(t.r, 1, t.r); o.inner.scale.set(t.r * pr, 1, t.r * pr); }
      else { o.outer.rotation.y = o.inner.rotation.y = -t.ang; o.outer.scale.set(t.len, 1, t.w); o.inner.scale.set(t.len * pr, 1, t.w); }
      o.inner.material.opacity = 0.25 + 0.3 * pr;
    }
    for (const [id, o] of teles) if (!live.has(id)) { scene.remove(o.outer); scene.remove(o.inner); if (o.edge) scene.remove(o.edge); o.outer.material.dispose(); o.inner.material.dispose(); teles.delete(id); }
    // ---------- teleporter ----------
    if (tpGroup && G.tp.state !== 'none') {
      const tp = G.tp, st = tp.state, lit = st === 'charging', rdy = st === 'ready';
      const cc = rdy ? _c.set(0x6dff9a) : lit ? _c.set(0xb08aff) : _c.set(0x6a5ca8);
      tpParts.ringM.color.copy(cc); tpParts.ringM.emissive.copy(cc); tpParts.ringM.emissiveIntensity = rdy ? 2.4 : lit ? 1.8 + Math.sin(time * 8) * 0.4 : 0.5;
      tpParts.core.rotation.y = time * (lit ? 3 : rdy ? 1.2 : 0.5); tpParts.core.position.y = 2.7 + Math.sin(time * 1.8) * 0.15;
      tpParts.arms.forEach((a, i) => { a.rotation.y = time * 2 + i; a.position.y = 5.4 + Math.sin(time * 2 + i * 2) * 0.12; });
      tpParts.light.color.copy(cc); tpParts.light.intensity = rdy ? 80 : lit ? 60 + Math.sin(time * 10) * 10 : 8;
      tpParts.rg.material.color.copy(cc); tpParts.rg.material.opacity = lit ? (tp.inside ? 0.7 : 0.35) : rdy ? 0.3 : 0.12; tpParts.rg.rotation.y = time * 0.3;
      tpParts.dome.visible = lit || rdy; tpParts.dome.material.uniforms.uCol.value.copy(cc); tpParts.dome.material.uniforms.uA.value = lit ? (tp.inside ? 0.45 : 0.3) : 0.18;
      if (lit || rdy) { vfx.sprite(tp.x, tp.y + 2.8, tp.z, 7 + Math.sin(time * 6), cc.r * 0.7, cc.g * 0.7, cc.b * 0.7); if (Math.random() < dt * 30) vfx.emit(tp.x + (Math.random() - 0.5) * 4, tp.y + 0.5, tp.z + (Math.random() - 0.5) * 4, 0, 3 + Math.random() * 3, 0, '#' + cc.getHexString(), 0.5, 1.4, -0.3, 0.2); }
      else vfx.sprite(tp.x, tp.y + 2.8, tp.z, 4, cc.r * 0.3, cc.g * 0.3, cc.b * 0.3);
    }
    // glød fra krystaller og hulene
    if (G.glowX && G.glowX.length) {
      const cx = camera.position.x, cz = camera.position.z;
      for (const o of G.glowX) { const dx = o.x - cx, dz = o.z - cz; if (dx * dx + dz * dz > 3600) continue; const c = glowCache[o.col] || (glowCache[o.col] = new THREE.Color(o.col)), k = 0.42 + 0.1 * Math.sin(time * 1.7 + o.x * 0.7 + o.z); vfx.sprite(o.x, o.y + 0.9 * o.s + 0.4, o.z, 3.4 * o.s + 1.6, c.r * k, c.g * k, c.b * k); }
    }
    if (G.props && G.props.length) {
      const cx = camera.position.x, cz = camera.position.z;
      for (const o of G.props) { if (o.k !== 'crystal') continue; const dx = o.x - cx, dz = o.z - cz; if (dx * dx + dz * dz > 2500) continue; const cs = o.glow || '#b060ff', c = glowCache[cs] || (glowCache[cs] = new THREE.Color(cs)), k = 0.34 + 0.08 * Math.sin(time * 1.9 + o.x); vfx.sprite(o.x, o.y0 + o.hgt * 0.5, o.z, 2.6 + o.hgt * 0.7, c.r * k, c.g * k, c.b * k); }
    }
    // hoppeputer pulserer
    // avstandsdetalj: fjerne rute-grupper med steiner og rekvisitter bruker enklere geometri
    for (const m of lodMeshes) { const L = m.userData.lod, dx = L.x - camera.position.x, dz = L.z - camera.position.z, far = dx * dx + dz * dz > 60 * 60; const g = far ? L.lo : L.hi; if (m.geometry !== g) { m.geometry = g; m.computeBoundingSphere(); } }
    for (const m of worldMeshes) if (m.userData.pad) { const pd = m.userData.pad; vfx.sprite(pd.x, pd.y + 0.6, pd.z, pd.r * 1.6 + Math.sin(time * 4) * 0.3, 0.2, 0.7, 0.9); }
    // sprites, partikler og vær
    vfx.update(dt, G, time); vfx.end();
    if (composer && settings.post !== false && V.quality < 2) composer.render(dt); else renderer.render(scene, camera);
    // ---------- 2D-lag ----------
    octx.clearRect(0, 0, innerWidth, innerHeight);
    octx.textAlign = 'center'; octx.lineJoin = 'round';
    for (let i = nums.length - 1; i >= 0; i--) {
      const d = nums[i]; d.t += dt; if (d.t > 0.85) { nums.splice(i, 1); continue; }
      const s = V.project(d.x + d.ox, d.y + d.t * 1.5, d.z); if (s.behind) continue;
      octx.globalAlpha = 1 - d.t / 0.85; octx.font = (d.crit ? '800 ' + 26 : '700 ' + 17) + 'px Inter, sans-serif'; octx.lineWidth = 4; octx.strokeStyle = 'rgba(0,0,0,.85)'; octx.fillStyle = d.color || (d.crit ? '#ffe066' : '#ffffff');
      octx.strokeText(d.v, s.x, s.y); octx.fillText(d.v, s.x, s.y);
    }
    octx.globalAlpha = 1;
    for (const l of labels) {
      const s = V.project(l.x, l.y, l.z); if (s.behind) continue;
      octx.textAlign = 'center'; octx.lineJoin = 'round'; octx.lineWidth = 4; octx.strokeStyle = 'rgba(0,0,0,.85)';
      if (l.t) { octx.font = '700 13px Inter, sans-serif'; octx.fillStyle = l.col; octx.strokeText(l.t, s.x, s.y); octx.fillText(l.t, s.x, s.y); }
      if (l.s) { octx.font = '600 12px Inter, sans-serif'; octx.fillStyle = '#e8edf2'; octx.strokeText(l.s, s.x, s.y + 15); octx.fillText(l.s, s.x, s.y + 15); }
      if (l.bar != null) { const w = l.small ? 40 : 60, oy = l.t ? 5 : 0; octx.fillStyle = 'rgba(0,0,0,.7)'; octx.fillRect(s.x - w / 2, s.y + oy, w, 6); octx.fillStyle = l.col; octx.fillRect(s.x - w / 2 + 1, s.y + oy + 1, (w - 2) * l.bar, 4); }
    }
  };
  return V;
}
