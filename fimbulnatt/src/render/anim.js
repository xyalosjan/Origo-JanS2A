// Prosedyre-animasjon i vertex-shaderen: gange, armsving, vingeslag, svev og sluring for alle monstre.
// Fungerer på instansierte meshes (aAnim per instans) og på enkeltmodeller (uA) uten skjelett.
import * as THREE from 'three';

export const animTime = { value: 0 };

// type -> kind. 1 firbent, 2 tobent, 3 flyvende (vingeslag), 4 svevende (puls og slepende deler), 5 slange/orm
export const ANIM_KIND = {
  n_beetle: 1, n_bison: 1, n_hermit: 1, n_summoner: 1, n_queen: 1, n_fenrir: 1,
  n_spitter: 2, n_burrower: 2,
  n_lemurian: 2, n_imp: 2, n_golem: 2, n_templar: 2, n_sniper: 2, n_titan: 2, n_grove: 2, n_scav: 2, n_mithrix: 2, n_draugr: 2, n_troll: 2, n_surtr: 2, n_hel: 2,
  n_vulture: 3, n_diver: 3, n_nidhogg: 3,
  n_wisp: 4, n_jellyfish: 4, n_healer: 4, n_vagrant: 4,
  n_wyrm: 5,
};

const GLSL_DECL = `
uniform vec3 uBmin; uniform vec3 uBsize; uniform float uTime; uniform float uKind;
uniform mat4 uM; uniform mat3 uMi;
#ifdef ANIM_INST
attribute vec4 aAnim;
#else
uniform vec4 uA;
#endif
#ifdef ANIM_LEGS
attribute vec4 aLeg; uniform vec2 uLegP[8]; uniform vec3 uArmP[2]; uniform float uHipY; uniform float uLegLen;
vec3 legDisp(vec3 rp, float cy, float mv) {
  vec3 d = vec3(0.0);
  float A = (uKind < 1.5 ? 0.5 : 0.6) * mv;
  if (aLeg.y > 0.0) {
    vec2 lp = uLegP[int(aLeg.x + 0.5)];
    float g = cy + lp.y; float th = -A * sin(g);
    float dy = rp.y - uHipY, dz = rp.z - lp.x;
    float ny = dy * cos(th) - dz * sin(th), nz = dy * sin(th) + dz * cos(th);
    d.y += (ny - dy) * aLeg.y + max(0.0, cos(g)) * 0.1 * uLegLen * aLeg.y * mv;
    d.z += (nz - dz) * aLeg.y;
  }
  if (aLeg.w > 0.0) {
    vec3 ap = uArmP[int(aLeg.z + 0.5) - 1];
    float g = cy + ap.z; float th = -0.5 * mv * sin(g);
    float dy = rp.y - ap.y, dz = rp.z - ap.x;
    float ny = dy * cos(th) - dz * sin(th), nz = dy * sin(th) + dz * cos(th);
    d.y += (ny - dy) * aLeg.w; d.z += (nz - dz) * aLeg.w;
  }
  return d;
}
#endif
const float PI_ = 3.14159265;
vec3 animDisp(vec3 rp, vec4 A) {
  vec3 n = (rp - uBmin) / uBsize;
  float h = clamp(n.y, 0.0, 1.0);
  float cx = (n.x - 0.5) * 2.0, cz = (n.z - 0.5) * 2.0;
  float cy = A.x, mv = A.y, at = A.z, rn = A.w, t = uTime;
  vec3 d = vec3(0.0);
  float sx = uBsize.x, sy = uBsize.y, sz = uBsize.z;
  if (uKind < 1.5) {
    // firbent: diagonal gange, bein svinger frem og tilbake, kroppen duver
    float leg = (1.0 - smoothstep(0.0, 0.5, h)) * smoothstep(0.08, 0.4, length(vec2(cx, cz)));
    float g = cy + PI_ * (step(0.0, cx) + step(0.0, cz));
#ifdef ANIM_LEGS
    d += legDisp(rp, cy, mv);
#else
    d.z += sin(g) * 0.11 * sz * leg * mv;
    d.y += max(0.0, cos(g)) * 0.09 * sy * leg * mv;
#endif
    d.y += abs(sin(cy)) * 0.025 * sy * mv;
    d.x += sin(cy) * 0.02 * sx * h * mv;
    d.y += sin(t * 1.9 + rn) * 0.012 * sy * h * (1.0 - mv);
    d.z += sin(t * 1.3 + rn) * 0.01 * sz * h * (1.0 - mv);
  } else if (uKind < 2.5) {
    // tobent: bein og armer svinger i motfase, overkroppen vrir seg, pust i hvile
    float legW = (1.0 - smoothstep(0.0, 0.5, h)) * smoothstep(0.04, 0.28, abs(cx));
    float g = cy + PI_ * step(0.0, cx);
    float arm = smoothstep(0.35, 0.65, abs(cx)) * smoothstep(0.3, 0.5, h) * (1.0 - smoothstep(0.85, 1.0, h));
#ifdef ANIM_LEGS
    d += legDisp(rp, cy, mv);
#else
    d.z += sin(g) * 0.15 * sz * legW * mv;
    d.y += max(0.0, cos(g)) * 0.07 * sy * legW * mv;
    float g2 = cy + PI_ * step(0.0, -cx);
    d.z += sin(g2) * 0.12 * sz * arm * mv;
#endif
    d.y += sin(t * 1.7 + rn) * 0.012 * sy * arm * (1.0 - mv);
    d.x += sin(cy) * 0.035 * sx * smoothstep(0.4, 0.8, h) * mv;
    d.y += abs(sin(cy)) * 0.025 * sy * h * mv;
    d.y += sin(t * 1.8 + rn) * 0.014 * sy * h * (1.0 - mv);
    d.x += sin(t * 0.9 + rn) * 0.01 * sx * h * (1.0 - mv);
  } else if (uKind < 3.5) {
    // flyvende: vingene slår, kroppen svever
    float wing = smoothstep(0.22, 0.95, abs(cx));
    float f = t * (13.0 + mv * 3.0) + rn * 6.0;
    float flap = sin(f);
    d.y += flap * 0.24 * sy * wing;
    d.x -= sign(cx) * abs(flap) * 0.05 * sx * wing;
    d.y += sin(t * 2.6 + rn) * 0.03 * sy;
    d.z += mv * 0.03 * sz * (cz - 0.0) * 0.5;
  } else if (uKind < 4.5) {
    // svevende: puls i kroppen, slepende deler bølger
    float low = (1.0 - h) * (1.0 - h);
    float pu = sin(t * 3.1 + rn * 6.0);
    d.x += cx * 0.5 * sx * pu * 0.045;
    d.z += cz * 0.5 * sz * pu * 0.045;
    d.y += pu * 0.035 * sy * h;
    d.x += sin(t * 4.0 + h * 8.0 + rn * 6.0) * 0.07 * sx * low;
    d.z += cos(t * 3.3 + h * 7.0 + rn * 6.0) * 0.07 * sz * low;
  } else {
    // orm: bølge langs kroppen
    float w = t * 3.4 - n.z * 9.0 + rn * 6.0;
    d.x += sin(w) * 0.08 * sx * (0.45 + mv);
    d.y += sin(w + 1.6) * 0.035 * sy * (0.45 + mv);
  }
  // angrep: reiser seg og lener frem, skjelver
  d.z += at * 0.13 * sz * smoothstep(0.25, 1.0, h);
  d.y += at * 0.07 * sy * h;
  d.x += sin(t * 55.0 + rn * 9.0) * 0.012 * sx * at;
  return d;
}
`;

// m: materiale (kan allerede ha onBeforeCompile fra rimMat), box: Box3 i modellens rotrom,
// inst: true for InstancedMesh (aAnim), ellers uniformen uA settes av kaller via m.userData.uA
export function animMat(m, kind, box, inst, relM, legs) {
  const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey ? m.customProgramCacheKey.bind(m) : () => '';
  const bmin = box.min.clone(), bsize = box.getSize(new THREE.Vector3()).max(new THREE.Vector3(0.05, 0.05, 0.05));
  const M = relM ? relM.clone() : new THREE.Matrix4();
  const Mi = new THREE.Matrix3().setFromMatrix4(M).invert();
  const uA = { value: new THREE.Vector4(0, 0, 0, 0) }; m.userData.uA = uA;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(m, sh, r);
    sh.uniforms.uBmin = { value: bmin }; sh.uniforms.uBsize = { value: bsize }; sh.uniforms.uTime = animTime; sh.uniforms.uKind = { value: kind };
    sh.uniforms.uM = { value: M }; sh.uniforms.uMi = { value: Mi }; if (!inst) sh.uniforms.uA = uA;
    if (legs) {
      const lp = []; for (let i = 0; i < 8; i++) { const c = legs.comps[i]; lp.push(c ? new THREE.Vector2(c.hz, c.phase) : new THREE.Vector2()); }
      const ap = [0, 1].map(i => { const a = legs.arms && legs.arms[i]; return a ? new THREE.Vector3(a.pz, a.py, a.phase) : new THREE.Vector3(); });
      sh.uniforms.uLegP = { value: lp }; sh.uniforms.uArmP = { value: ap }; sh.uniforms.uHipY = { value: legs.hipY }; sh.uniforms.uLegLen = { value: legs.legLen };
    }
    sh.vertexShader = (inst ? '#define ANIM_INST\n' : '') + (legs ? '#define ANIM_LEGS\n' : '') + GLSL_DECL + sh.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>\n{ vec3 rp_ = (uM * vec4(transformed, 1.0)).xyz; vec4 A_ = ${inst ? 'aAnim' : 'uA'}; transformed += uMi * animDisp(rp_, A_); }`);
  };
  m.customProgramCacheKey = () => prevKey() + '|an' + kind + (inst ? 'i' : 'u') + (legs ? 'L' : '');
  m.needsUpdate = true;
  return m;
}
