import {MiniGame,V,clamp} from './engine.js';
import {THREE as T,prim} from '../gfx.js';
import {sfx} from '../audio.js';

// A side-on conveyor. Distances are measured along one shared, seeded clock.
export class Smelteverket extends MiniGame{
 static id='forge';static title='Valseverket';static time=55;static featured=true;
 static goal='Passer flest valser. Fem på rad gir to ekstra poeng.';
 static controls='Hopp over turkis. Hold handling for å dukke under gull. Gå inn i åpne felt for bonus.';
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
  this.lines=Array.from({length:20},(_,i)=>box(i-10,.006,0,.035,.01,9.9,'#8b7380'));
  for(const x of [-9.8,9.8])box(x,.02,0,.18,.04,10,'#ff502a',1);
  this.actors.forEach((a,i)=>{
   a.pos.set(-3.6+2.25*(i%4),.1,((i*3)%8-3.5)*1.07);a.face=1.32;a.chain=0;a.duck=0;
  });
  this.dist=0;this.next=8;this.count=0;this.speed=5;
  this.bars=Array.from({length:5},()=>{const root=new T.Group();this.scene.add(root);root.visible=false;return {root,x:-30,seen:new Set()}});
  this.camAt.set(0,.9,0);this.camPos.set(0,9,16);
 }
 spawn(b){
  const i=this.count++,high=i===0?false:i===1?true:this.rand()<.49;
  b.gap=i%4===3?(Math.floor(this.rand()*3)-1)*3:null;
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
   g.visible=b.gap==null||Math.abs(g.position.z-b.gap)>1;
   trim.material.color.set(c);trim.material.emissive.set(c);
  }
  this.next+=this.speed*(i<2?2.15:1.62-.52*Math.min(1,this.t/50)+this.rand()*.24);
 }
 control(a,x,z){return a.input.act?[x*.68,z*.68]:[x,z]}
 rules(dt){
  this.speed=5+Math.min(5,this.t*.098);
  this.dist+=dt*this.speed;
  for(let i=0;i<20;i++)this.lines[i].position.x=i-9-this.dist%1;
  if(this.dist>=this.next){const spare=this.bars.find(b=>!b.root.visible);if(spare)this.spawn(spare)}
  for(const a of this.actors){
   a.pos.x=clamp(a.pos.x,-8.5,7.5);a.pos.z=clamp(a.pos.z,-4.5,4.5);
   a.duck+=((a.input.act&&a.grounded?1:0)-a.duck)*(1-Math.exp(-24*dt));
   a.toon.root.scale.y=1.12*(1-.54*a.duck);a.tag.position.y-=a.duck*.9;
  }
  for(const b of this.bars){
   if(!b.root.visible)continue;
   b.x-=this.speed*dt;b.root.position.set(b.x,b.high?1.62:.5,0);b.root.rotation.z+=dt*this.speed*1.6;
   if(b.x<-12)b.root.visible=false;
   for(const a of this.actors){
    if(b.seen.has(a.i))continue;
    const dx=b.x-a.pos.x,gap=b.gap!=null&&Math.abs(a.pos.z-b.gap)<.78;
    if(dx<-.53){
     b.seen.add(a.i);a.chain++;a.score+=gap?2:1;
     if(a.chain%5===0){a.score+=2;this.say('5 PÅ RAD · +2',a.p.color,a.pos.clone().setY(3),.8)}
    }else if(dx<.53&&!gap&&(b.high?!(a.grounded&&a.input.act):a.pos.y<.91)){
     b.seen.add(a.i);a.chain=0;a.stun=.19;a.vel.x=-5;a.invul=.43;
     this.fx.burst(a.pos.clone().setY(1),['#ff6949','#ffe499'],12,4,4);
     if(a.p.seat!=null){sfx('hit');this.shake.add(.14)}
    }
   }
  }
 }
 bot(a){
  const w=a.wish;
  const b=this.bars.filter(b=>b.root.visible&&b.x>a.pos.x-.55).sort((j,k)=>j.x-k.x)[0];
  const t=b?(b.x-a.pos.x)/this.speed:9;
  const lane=b?.gap??((a.i*3)%8-3.5)*1.07;
  w.z=clamp((lane-a.pos.z)*1.4,-1,1);
  w.x=t>.65?clamp((a.i%4*1.8-3-a.pos.x)*.6,-.65,.65):0;
  if(!b||b.gap!=null&&Math.abs(lane-a.pos.z)<.65)return;
  if(b.high)w.act=t<.51;
  else w.jump=t<.47&&t>.09&&a.grounded;
 }
 camTarget(){
  // Hold the lens near the rollers. Fit the 20 m deck at the nearest edge.
  const aspect=this.camera.view?.enabled?16/9:this.camera.aspect||1.6;
  const fov=2*Math.atan(Math.max(.41,.71/aspect))*180/Math.PI;
  if(this.camera.fov!==fov){this.camera.fov=fov;this.camera.updateProjectionMatrix()}
  return {at:new V(0,.85,0),off:new V(0,12,21).multiplyScalar(aspect<1?1/1.6:1)}
 }
 describe(a){return a.score+' poeng'}
 dispose(){for(const b of this.bars)for(const p of b.parts||[])p.teeth.dispose();super.dispose()}
}
