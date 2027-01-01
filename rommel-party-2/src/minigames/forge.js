import {MiniGame,V,clamp} from './engine.js';
import {THREE as T,prim} from '../gfx.js';
import {sfx} from '../audio.js';

// Each impact moves exactly one station. All seats share the same obstacle clock.
const line=hits=>3.7-3.95*hits;
export class Smelteverket extends MiniGame{
 static id='forge';static title='Valseverket';static time=55;static featured=true;
 static goal='Siste spiller på brettet vinner. Fire treff og du faller ut!';
 static controls='W / Space hopper over turkis. Hold S / Shift for å dukke under gull.';
 build(){
  this.scene.background=new T.Color('#1c1124');this.scene.fog=null;
  this.platform(0,0,0,20,10,'#433648',{h:1.4});
  this.water('#ef4419',-1.4);
  const box=(x,y,z,w,h,d,c,l=0)=>{
   const m=prim(new T.BoxGeometry(w,h,d),c,{emissive:l,shadow:false});m.position.set(x,y,z);this.scene.add(m);return m
  };
  for(let i=-5;i<=5;i++){
   box(i*3,-.2,-7,2.95,13,1,'#372131');
   box(i*3,2,-6.35,1.8,4.4,.25,'#a73122',.5);
   for(let j=-1;j<2;j++)box(i*3+j*.56,2,-6.1,.18,4.7,.35,'#21192a');
   box(i*3,4.5,-6.05,2.25,.3,.4,'#ff8f47',1.3);
   box(i*3+1.5,2,-6,.44,10,.55,'#181622');
  }
  for(const z of [-5,5]){
   box(0,-.25,z,20,.45,.24,'#181827');
   box(0,-.07,z,20,.09,.25,'#ffad58',1);
  }
  for(let j=0;j<4;j++){
   const x=line(j),tone=['#82f4bf','#bbace1','#ffa54e','#ff454b'][j];
   box(x,.009,0,.13,.018,9.96,tone,.7);
   for(const z of [-5,5]){
    box(x,-.25,z,.92,.44,.28,'#221528');
    for(let n=0;n<4-j;n++)box(x+(n-(3-j)/2)*.19,-.2,z*1.032,.115,.23,.045,tone,1);
   }
  }
  const spacing=Math.min(2.1,9.6/this.actors.length);
  for(const x of [-9.8,9.8])box(x,.02,0,.18,.04,10,'#ff502a',1);
  this.actors.forEach((a,i)=>{
   a.lane=(i-(this.actors.length-1)/2)*spacing;
   a.pos.set(line(0),0,a.lane);a.face=1.32;a.duck=0;a.hits=0;a.score=4;
   a.push=0;a.lastHit=0;a.cleared=0;
  });
  this.dist=0;this.next=8;this.count=0;this.speed=5;
  this.bars=Array.from({length:5},()=>{const root=new T.Group();this.scene.add(root);root.visible=false;return {root,x:-30,seen:new Set()}});
  this.camAt.set(0,.9,0);this.camPos.set(0,9,16);
 }
 spawn(b){
  const i=this.count++,high=i===0?false:i===1?true:this.rand()<.49;
  b.serial=i;
  b.high=high;b.seen.clear();b.x=12;b.root.visible=true;
  const c=high?'#ffb637':'#20ecfd';
  if(!b.parts){
   b.parts=[];
   for(let j=0;j<10;j++){
    const g=new T.Group();g.position.z=j-4.5;b.root.add(g);
    const drum=prim(new T.CylinderGeometry(.31,.31,.99,10),'#251d38',{shadow:false});
    drum.rotation.x=Math.PI/2;g.add(drum);
    const trim=prim(new T.TorusGeometry(.32,.064,5,12),c,{emissive:1,shadow:false});
    trim.position.z=.39;g.add(trim);
    const teeth=new T.InstancedMesh(new T.ConeGeometry(.16,.28,5),trim.material,6);
    teeth.userData.own=true;
    const m=new T.Object3D();
    for(let k=0;k<6;k++){let a=k*Math.PI/3;m.position.set(-.43*Math.sin(a),.43*Math.cos(a),0);m.rotation.z=a;m.updateMatrix();teeth.setMatrixAt(k,m.matrix)}
    g.add(teeth);b.parts.push({g,trim,teeth});
   }
  }
  for(const {g,trim} of b.parts){
   trim.material.color.set(c);trim.material.emissive.set(c);
  }
  this.next+=this.speed*(i<2?2.15:1.62-.52*Math.min(1,this.t/50)+this.rand()*.24);
 }
 control(){return [0,0]}
 physics(a,dt){
  a.vel.x=a.vel.z=0;
  a.pos.z=a.lane;
  if(a.push>0){
   a.push=Math.max(0,a.push-dt);
   const t=1-a.push/.38;
   a.pos.x=line(a.hits-1)-3.95*(1-(1-t)**3);
  }else a.pos.x=line(a.hits);
  if(!a.score){a.input.jump=a.input.act=false;a.buffer=0}
  super.physics(a,dt);
  if(!a.alive)return;
  a.duck+=((a.input.act&&a.grounded&&!a.push?1:0)-a.duck)*(1-Math.exp(-24*dt));
  a.toon.root.scale.y=1.12*(1-.54*a.duck);
  a.tag.position.y-=a.duck*.9;
  if(!a.score){
   a.toon.root.rotation.z+=dt*5;
   if(a.pos.y< -1.45)this.eliminate(a,'UT!');
  }
 }
 hit(a){
  a.hits++;a.score=4-a.hits;a.lastHit=this.t;
  a.push=.38;a.stun=.32;a.grounded=false;a.air=a.buffer=0;
  a.vel.y=a.score?4.2:5;a.toon.hit();
  this.fx.burst(a.pos.clone().setY(1),['#ff6949','#ffe499'],12,4,4);
  if(a.p.seat!=null)this.shake.add(.14);
 }
 rules(dt){
  this.speed=5+Math.min(5,this.t*.098);
  this.dist+=dt*this.speed;
  if(this.dist>=this.next){const spare=this.bars.find(b=>!b.root.visible);if(spare)this.spawn(spare)}
  let impact=false;
  for(const b of this.bars){
   if(!b.root.visible)continue;
   b.x-=this.speed*dt;b.root.position.set(b.x,b.high?1.62:.5,0);b.root.rotation.z+=dt*this.speed*1.6;
   if(b.x<-12)b.root.visible=false;
   for(const a of this.actors){
    if(!a.alive||!a.score||b.seen.has(a.i))continue;
    const dx=b.x-a.pos.x;
    if(dx<-.53){
     b.seen.add(a.i);a.cleared++;
    }else if(dx<.53&&(b.high?!(a.grounded&&a.input.act):a.pos.y<.91)){
     b.seen.add(a.i);this.hit(a);impact=true;
    }
   }
  }
  if(impact)sfx('hit');
 }
 bot(a){
  const w=a.wish;
  const b=this.bars.filter(b=>b.root.visible&&!b.seen.has(a.i)&&b.x>a.pos.x-.55).sort((j,k)=>j.x-k.x)[0];
  if(!b||!a.score)return;
  const t=(b.x-a.pos.x)/this.speed;
  if(a.attempt!==b.serial){
   a.attempt=b.serial;
   a.miss=Math.random()<(.23-.21*this.skill);
  }
  if(a.miss)return;
  if(b.high)w.act=t<.51;
  else w.jump=t<.47&&t>.09&&a.grounded;
 }
 isOver(){
  // Let the whole knockback and fall finish before the victory camera cuts in.
  if(this.actors.some(a=>a.alive&&(!a.score||a.push>0)))return false;
  return this.lastStanding(this.constructor.time)
 }
 rank(a){return a.score*10000+(a.score?a.cleared:0)*100+a.lastHit}
 camTarget(){
  // Hold the lens near the rollers. Fit the 20 m deck at the nearest edge.
  const aspect=this.camera.view?.enabled?16/9:this.camera.aspect||1.6;
  const fov=2*Math.atan(Math.max(.41,.71/aspect))*180/Math.PI;
  if(this.camera.fov!==fov){this.camera.fov=fov;this.camera.updateProjectionMatrix()}
  return {at:new V(0,.85,0),off:new V(0,12,21).multiplyScalar(aspect<1?1/1.6:1)}
 }
 describe(a){return a.score?a.score+' av 4 liv':'Ute etter '+a.out.toFixed(1)+' s'}
 dispose(){for(const b of this.bars)for(const p of b.parts||[])p.teeth.dispose();super.dispose()}
}
