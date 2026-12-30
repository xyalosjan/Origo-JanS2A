import {clubRig} from './club.js';
// Shared renderer, lighting, post-processing, models, character rig and effects.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone as cloneRig} from 'three/addons/utils/SkeletonUtils.js';
import {state} from './save.js';
import {CHARS,CHAR} from './chars.js';

export {THREE};

export const COLORS=['#ff4f6d','#3fa9f5','#5fd35f','#ffb02e','#b77bff','#ffe24a','#2dd4bf','#ff7ac6'];
let frozen=false;
/** Test hook: render one frame and stop the loop so a slow (software) browser can take a screenshot. */
export function freeze(v){frozen=v;if(v&&current)composer.render()}
let loader,renderer,composer,renderPass,bloom,lens,kit,envTex,current=null,last=0,slow=0;
const listeners=new Set();
export const speed=Math.max(1,+(new URLSearchParams(location.search).get('speed')||1));
export const norender=new URLSearchParams(location.search).has('norender');
export const mobile=matchMedia('(pointer:coarse)').matches;

const LensShader={uniforms:{tDiffuse:{value:null},amount:{value:0}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform float amount;varying vec2 v;
  void main(){vec2 d=v-.5;float r=dot(d,d);vec2 o=d*(.0016+amount*.012)*r*2.;
  vec3 c=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);
  c*=1.-smoothstep(.18,.62,r)*.42;gl_FragColor=vec4(c,1.);}`};

const HEROES=['pr_statue_lo','pr_mushroom_lo','pr_crystal_lo','pr_crates_lo','pr_column_lo','pr_glowplant_lo','sh_chance','sh_cauldron'];
const heroSrc=new Map();
/** Hyper3D (Rodin) model, scaled to a given height with its base at y=0. */
export function hero(name,height){
  const g=new THREE.Group(),m=heroSrc.get(name).clone(true);
  const b=new THREE.Box3().setFromObject(m),sz=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3()),k=height/sz.y;
  m.scale.multiplyScalar(k);m.position.set(-c.x*k,-b.min.y*k,-c.z*k);g.add(m);return g;
}
export async function initGfx(canvas){
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.25:1.75));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.86;
  const draco=new DRACOLoader().setDecoderPath('vendor/addons/libs/draco/gltf/');
  loader=new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder);
  const [g,hdr,...heroes]=await Promise.all([
    loader.loadAsync('assets/kit.glb'),
    new RGBELoader().loadAsync('assets/sky_1k.hdr'),
    ...HEROES.map(n=>loader.loadAsync(`assets/hyper3d/${n}.glb`))]);
  heroes.forEach((h,i)=>{
    h.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
    heroSrc.set(HEROES[i].replace(/^(pr|sh)_|_lo$/g,''),h.scene);
  });
  kit=g.scene;hdr.mapping=THREE.EquirectangularReflectionMapping;
  const pm=new THREE.PMREMGenerator(renderer);envTex=pm.fromEquirectangular(hdr).texture;hdr.dispose();pm.dispose();
  kit.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.material.envMapIntensity=.4}});
  composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(1,1,{samples:mobile?0:4,type:THREE.HalfFloatType}));
  renderPass=new RenderPass(new THREE.Scene(),new THREE.PerspectiveCamera());composer.addPass(renderPass);
  bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.28,.4,1.05);composer.addPass(bloom);
  composer.addPass(new OutputPass());lens=new ShaderPass(LensShader);composer.addPass(lens);
  addEventListener('resize',resize);resize();
  requestAnimationFrame(loop);
}
function resize(){
  renderer.setSize(innerWidth,innerHeight);composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight);
  if(current){current.camera.aspect=innerWidth/innerHeight;current.camera.updateProjectionMatrix()}
}
/** A stage is {scene,camera,update(dt)}. Only one is rendered at a time. */
export function setStage(s){current=s;if(s){renderPass.scene=s.scene;renderPass.camera=s.camera;resize()}}
export const getStage=()=>current;
export function onFrame(f){listeners.add(f);return()=>listeners.delete(f)}
export function aberrate(v){lens.uniforms.amount.value=Math.max(lens.uniforms.amount.value,v)}
export function slowmo(sec){slow=Math.max(slow,sec)}
function step(dt){
  for(const f of listeners)f(dt);
  current?.update?.(dt);
}
function loop(t){
  requestAnimationFrame(loop);
  if(frozen){last=t;return}
  const raw=Math.min(.05,(t-last)/1000||.016);last=t;
  let dt=raw;if(slow>0){slow-=raw;dt*=.35}
  for(let i=0;i<speed;i++)step(dt);
  lens.uniforms.amount.value*=Math.exp(-6*raw);
  if(current&&!norender)composer.render();
}
/** Game-time sleep: follows slow motion and the ?speed= test multiplier. */
export function wait(sec){
  return new Promise(res=>{let a=0;const off=onFrame(dt=>{a+=dt;if(a>=sec){off();res()}})});
}
export function tween(sec,fn){
  return new Promise(res=>{let a=0;const off=onFrame(dt=>{a+=dt;const k=Math.min(1,a/sec);fn(k);if(k>=1){off();res()}})});
}

export function model(name,scale=1){
  const src=kit.getObjectByName(name);
  if(!src)throw new Error('Mangler modell '+name);
  const m=src.clone(true);m.position.set(0,0,0);m.scale.setScalar(scale);m.visible=true;return m;
}
/** Instanced copies of a multi-material model. list: [{p:[x,y,z],r,s}] */
export function scatter(scene,name,list,shadow=true){
  const src=kit.getObjectByName(name);src.updateMatrixWorld(true);
  const inv=src.matrixWorld.clone().invert(),d=new THREE.Object3D(),m=new THREE.Matrix4();
  src.traverse(o=>{
    if(!o.isMesh)return;
    const rel=inv.clone().multiply(o.matrixWorld);
    const im=new THREE.InstancedMesh(o.geometry,o.material,list.length);
    im.castShadow=shadow;im.receiveShadow=true;
    list.forEach((it,i)=>{d.position.set(...it.p);d.rotation.set(0,it.r||0,0);d.scale.setScalar(it.s||1);d.updateMatrix();im.setMatrixAt(i,m.multiplyMatrices(d.matrix,rel))});
    im.computeBoundingSphere();scene.add(im);
  });
}

export function makeStage({sky=true,fog=[45,150],shadow=22}={}){
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.3,600);
  scene.environment=envTex;
  if(sky){
    const c=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#2f7fe0');g.addColorStop(.55,'#8fd0ff');g.addColorStop(1,'#ffe9c4');x.fillStyle=g;x.fillRect(0,0,4,256);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;scene.background=t;
  }
  scene.fog=new THREE.Fog('#a9d6ff',...fog);
  scene.add(new THREE.HemisphereLight('#cfe8ff','#4d6a38',.42));
  const sun=new THREE.DirectionalLight('#ffe2b0',2.3);sun.castShadow=true;
  sun.shadow.mapSize.setScalar(mobile?1024:2048);
  Object.assign(sun.shadow.camera,{left:-shadow,right:shadow,top:shadow,bottom:-shadow,near:1,far:120});
  sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=3;
  scene.add(sun,sun.target);
  const rim=new THREE.DirectionalLight('#8fb8ff',.8);rim.position.set(-20,14,-24);scene.add(rim);
  const follow=p=>{sun.position.set(p.x+18,p.y+30,p.z+14);sun.target.position.copy(p)};
  follow(new THREE.Vector3());
  return{scene,camera,sun,follow};
}

const outlineMat=new THREE.MeshBasicMaterial({color:'#2a1533',side:THREE.BackSide});
outlineMat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*0.022;')};
export function outline(obj){
  const add=[];obj.traverse(o=>{if(o.isMesh&&!o.userData.outline)add.push(o)});
  for(const o of add){const h=new THREE.Mesh(o.geometry,outlineMat);h.userData.outline=true;o.add(h)}
  return obj;
}

const rigs=new Map(),loading=new Map();
/** Loads the animated (Hyper3D) characters that are actually picked. */
export function loadChars(ids){
  return Promise.all(ids.filter(id=>CHAR[id]?.file).map(id=>{
    if(!loading.has(id))loading.set(id,loader.loadAsync(`assets/chars/${CHAR[id].file}.glb`).then(g=>{
      g.scene.updateMatrixWorld(true);
      const box=new THREE.Box3().setFromObject(g.scene,true);
      rigs.set(id,{scene:g.scene,clips:g.animations,height:box.max.y-box.min.y,minY:box.min.y});
    }).catch(e=>{loading.delete(id);throw e}));
    return loading.get(id);
  }));
}
function toyRig(hat,color){
  const rig=model('char'),tm=new THREE.Color(color),mats=new Map();
  for(let i=0;i<8;i++){const h=rig.getObjectByName('hat'+i);if(!h)continue;if(i!==hat)h.parent.remove(h);else h.visible=true}
  rig.traverse(o=>{
    if(!o.isMesh)return;const n=o.material.name;
    if(n==='rp_team'||n==='rp_teamdark'){
      if(!mats.has(n)){const m=o.material.clone();m.color.copy(tm);if(n==='rp_teamdark')m.color.multiplyScalar(.6);mats.set(n,m)}
      o.material=mats.get(n);
    }
    o.visible=true;
  });
  return rig;
}

/** A playable character: idle, run, air, hit, victory, defeat. Toys animate procedurally, heroes use their clips. */
export class Toon{
  constructor(idx,scale=1,char='toy'+idx%8){
    this.root=new THREE.Group();this.body=new THREE.Group();this.root.add(this.body);
    const c=CHAR[char]||CHARS[idx%8],src=c.file&&rigs.get(c.id);
    if(c.mask!=null){this.parts=clubRig(this.body,c.mask,COLORS[idx%8],c.unlock)}else if(src){
      const m=cloneRig(src.scene),k=2.12/src.height;m.scale.multiplyScalar(k);m.position.y=-src.minY*k;
      m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}});
      this.body.add(m);this.mixer=new THREE.AnimationMixer(m);
      this.acts=Object.fromEntries(src.clips.map(a=>[a.name,this.mixer.clipAction(a)]));
      this.play('Idle_Neutral',0);this.mixer.update(idx*.37);
    }else{
      const rig=toyRig(c.hat??idx%8,COLORS[idx]);this.parts={};
      for(const n of ['c_head','c_body','c_armL','c_armR','c_legL','c_legR'])this.parts[n.slice(2)]=rig.getObjectByName(n);
      outline(rig);rig.scale.setScalar(.9);this.body.add(rig);
    }
    this.root.scale.setScalar(scale);
    this.t=idx*1.7;this.mode='idle';this.run=0;this.air=false;this.sq=0;this.sqv=0;this.hitT=0;this.fall=0;
  }
  squash(v){this.sqv+=v}
  hit(){this.hitT=.55;this.twist=5;this.squash(-5)}
  play(name,fade=.15){
    const next=this.acts[name];if(!next||next===this.cur)return;
    const once=name==='Death'||name==='HitRecieve';
    next.reset();next.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat);next.clampWhenFinished=once;
    next.fadeIn(fade).play();this.cur?.fadeOut(fade);this.cur=next;
  }
  update(dt){
    this.t+=dt;
    this.sqv+=(-this.sq*700-this.sqv*18)*dt;this.sq+=this.sqv*dt;
    const sq=THREE.MathUtils.clamp(this.sq,-.35,.35);
    this.body.scale.set(1-sq*.5,1+sq,1-sq*.5);
    if(this.hitT>0)this.hitT-=dt;
    if(this.mixer){
      this.play(this.mode==='defeat'?'Death':this.hitT>0?'HitRecieve':this.mode==='victory'?'Wave':this.air?'Roll':this.run>.05?'Run':'Idle_Neutral');
      this.body.position.y=this.mode==='victory'?Math.abs(Math.sin(this.t*6))*.4:0;
      this.mixer.update(dt);return;
    }
    const P=this.parts,t=this.t;this.twist=(this.twist||0)*Math.exp(-5*dt);
    let sw=0,al=0,ar=0,az=.12,bob=Math.sin(t*3)*.025,tilt=0;
    if(this.air){al=ar=-.6;az=1.1;sw=.5}
    else if(this.run>.05){const c=Math.sin(t*13);sw=c*.85*this.run;al=-c*this.run;ar=c*this.run;bob=Math.abs(Math.cos(t*13))*.09*this.run;tilt=.14*this.run}
    if(this.mode==='victory'){const j=Math.abs(Math.sin(t*6));bob=j*.55;al=ar=-2.7+Math.sin(t*12)*.25;az=.35}
    if(this.hitT>0){tilt=-.45*this.hitT*2;sw=Math.sin(t*22)*.9;al=-1+Math.cos(t*24);ar=-1-Math.cos(t*24);az=1.3;this.body.rotation.z=Math.sin(t*40)*.18*this.hitT}else this.body.rotation.z=0;
    const down=this.mode==='defeat'?1:0;this.fall+=(down-this.fall)*(1-Math.exp(-10*dt));
    this.body.rotation.y=Math.sin(this.twist)*this.twist*.36;this.body.rotation.x=tilt-this.fall*1.45;
    this.body.position.y=bob+this.fall*.3;
    P.legL.rotation.x=sw;P.legR.rotation.x=-sw;
    P.armL.rotation.set(al,0,-az);P.armR.rotation.set(ar,0,az);
    P.head.rotation.set(Math.sin(t*2.2)*.04,Math.sin(t*.9)*.12*(this.run>.05?0:1),0);
  }
}

/** Portrait images (data URLs) for the character picker, rendered once with a small separate renderer. */
const portraitCache=new Map();
export async function portraits(color='#ff4f6d'){
  if(portraitCache.size===CHARS.length)return portraitCache;
  await loadChars(CHARS.map(c=>c.id));
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setSize(192,192);r.toneMapping=THREE.ACESFilmicToneMapping;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,50);cam.position.set(.9,1.7,5);cam.lookAt(0,1.08,0);
  scene.add(new THREE.HemisphereLight('#fff','#7a6a90',1.9));const d=new THREE.DirectionalLight('#ffe8c0',2);d.position.set(2,4,4);scene.add(d);
  CHARS.forEach((c,i)=>{
    const t=new Toon(i%8,1,c.id);t.update(.016);scene.add(t.root);
    // heroes are tall and slim: frame head and torso so faces are readable
    if(c.file){cam.position.set(.55,1.7,3);cam.lookAt(0,1.45,0)}else{cam.position.set(.9,1.7,5);cam.lookAt(0,1.08,0)}
    r.render(scene,cam);
    portraitCache.set(c.id,r.domElement.toDataURL());scene.remove(t.root);
  });
  r.dispose();r.forceContextLoss();return portraitCache;
}

/** Pooled particles (one InstancedMesh, no per-frame allocation). */
export class Particles{
  constructor(scene,max=420){
    this.max=max;this.i=0;this.d=new THREE.Object3D();this.c=new THREE.Color();
    this.mesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.13,0),new THREE.MeshBasicMaterial({toneMapped:false}),max);
    this.mesh.frustumCulled=false;this.p=new Float32Array(max*9);
    const z=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<max;i++){this.mesh.setMatrixAt(i,z);this.mesh.setColorAt(i,this.c.set('#fff'))}
    scene.add(this.mesh);
  }
  burst(pos,colors,n=24,power=5,up=4,size=1){
    for(let k=0;k<n;k++){
      const i=this.i=(this.i+1)%this.max,o=i*9,a=Math.random()*6.283,r=Math.random()*power,p=this.p;
      p[o]=pos.x;p[o+1]=pos.y;p[o+2]=pos.z;p[o+3]=Math.cos(a)*r;p[o+4]=Math.random()*up+1;p[o+5]=Math.sin(a)*r;
      p[o+6]=p[o+7]=.6+Math.random()*.6;p[o+8]=size*(.6+Math.random()*.9);
      this.mesh.setColorAt(i,this.c.set(colors[k%colors.length]));
    }
    this.mesh.instanceColor.needsUpdate=true;
  }
  update(dt){
    const p=this.p,d=this.d;
    for(let i=0;i<this.max;i++){
      const o=i*9;if(p[o+6]<=0)continue;
      p[o+6]-=dt;p[o+4]-=14*dt;p[o]+=p[o+3]*dt;p[o+1]+=p[o+4]*dt;p[o+2]+=p[o+5]*dt;
      const s=p[o+6]>0?p[o+8]*p[o+6]/p[o+7]:0;
      d.position.set(p[o],p[o+1],p[o+2]);d.scale.setScalar(s);d.rotation.set(p[o+6]*7,p[o+6]*5,0);d.updateMatrix();this.mesh.setMatrixAt(i,d.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate=true;
  }
}

export function textSprite(text,color='#fff',size=1){
  const c=document.createElement('canvas'),x=c.getContext('2d'),font='900 72px "Trebuchet MS",sans-serif';
  x.font=font;c.width=Math.ceil(x.measureText(text).width)+40;c.height=110;
  x.font=font;x.textBaseline='middle';x.textAlign='center';x.lineJoin='round';
  x.lineWidth=16;x.strokeStyle='#24102f';x.strokeText(text,c.width/2,58);x.fillStyle=color;x.fillText(text,c.width/2,58);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));
  s.scale.set(size*c.width/c.height,size,1);s.renderOrder=20;return s;
}
export function disposeSprite(s){s.removeFromParent();s.material.map.dispose();s.material.dispose()}
export function popText(scene,pos,text,color,size=.9){
  const s=textSprite(text,color,size),w=s.scale.x,h=s.scale.y;s.position.copy(pos);scene.add(s);
  tween(1.25,k=>{const e=k<.18?k/.18*1.35:k<.3?1.35-(k-.18)/.12*.35:1;s.scale.set(w*e,h*e,1);s.position.y=pos.y+k*1.3;s.material.opacity=k>.75?(1-k)*4:1}).then(()=>disposeSprite(s));
}
/** Trauma-based camera shake, applied after the gameplay camera is placed. */
export class Shake{
  constructor(){this.v=0;this.t=0}
  add(a){if(state.settings.shake!==false)this.v=Math.min(1,this.v+a)}
  apply(cam,dt){
    this.t+=dt*38;this.v=Math.max(0,this.v-dt*1.4);const s=this.v*this.v*.7;
    cam.position.x+=Math.sin(this.t*1.3)*s;cam.position.y+=Math.sin(this.t*1.9+2)*s;cam.rotation.z+=Math.sin(this.t*1.1+4)*s*.04;
  }
}
export function disposeStage(st){
  st.scene.traverse(o=>{if(o.isSprite){o.material.map?.dispose();o.material.dispose()}else if(o.userData.own){o.geometry.dispose();o.material.dispose()}else if(o.isInstancedMesh)o.dispose()});
  st.scene.background?.dispose?.();
  st.sun.shadow.map?.dispose();
}
/** Mesh with its own geometry/material, tracked for disposal. */
export function prim(geo,color,{rough=.7,emissive=0,flat=false,shadow=true}={}){
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color,roughness:rough,emissive:emissive?color:'#000',emissiveIntensity:emissive,flatShading:flat,envMapIntensity:.4}));
  m.castShadow=shadow;m.receiveShadow=true;m.userData.own=true;return m;
}
