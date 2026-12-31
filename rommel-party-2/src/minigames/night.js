import {MiniGame,V} from './engine.js';
import {THREE as T,prim} from '../gfx.js';
import {sfx} from '../audio.js';
const tau=2*Math.PI,red='#ff2958',gold='#ffca49',mint='#42ffcd';
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const polar=(a,r)=>new V(Math.sin(a)*r,0,Math.cos(a)*r);
class Ring extends MiniGame{
 build(){
  this.v=this.constructor.variant;
  const id=this.constructor.id;
  const ice=id==='drift',hot=['meteors','cross','lob','rim'].includes(id);
  this.arena(ice?'ice':hot?'lava':['take','chain','spear','bounce','catch'].includes(id)?'canyon':'cave',{floor:-6,r:18});
  const edge=ice?'#b5f6ff':hot?'#ff993a':this.v===1?mint:gold;
  const base=ice?'#3b809e':hot?'#552c41':['#11485a','#463265','#24355b'][this.v];
  const deck=(x,z,w,d,c=base)=>this.platform(x,0,z,w,d,c,{trim:edge,h:.95});
  const layout={
    beam:[17,15,11],cross:[16,12,9],pendulum:[19,16,7],
    spear:[18,14,12],lob:[17,17,9],boomerang:[18,13,13],
    skyloot:[16,14,12],chain:[17,13,11],chase:[16,16,10],
    meteors:[16,16,14],risk:[18,15,10],catch:[17,14,11],
    take:[16,14,12],throne:[15,15,13],rim:[17,13,9],
    drift:[18,16,12],bounce:[16,12,12],zig:[17,14,10]
  }[id];
  if(!layout){this.platform(0,0,0,17,17,base,{round:true,trim:gold});this.skirt(8.5);this.hoop(8.23,gold)}
  else{
   const [wide,waist,tip]=layout;
   for(let j=-2;j<=2;j++){
    const width=[wide,waist,tip][Math.abs(j)];
    deck(0,j*3.2,width,3.2,j%2?new T.Color(base).multiplyScalar(1.52):base);
    for(const k of [-1,1]){
     const post=this.shape(new T.CylinderGeometry(.34,.62,6,8),base,-3,.05);
     post.position.set(k*(width/2-.52),-3,j*3.2);
     const strip=this.shape(new T.BoxGeometry(.1,.04,2.96),edge,.025,.74);
     strip.position.set(k*(width/2-.18),.025,j*3.2);
    }
   }
   if(['spear','lob','take','boomerang','throne'].includes(id)){
    for(let j=0;j<(id==='lob'?6:4);j++){
     const p=polar(j*tau/(id==='lob'?6:4)+this.v*.65+.7,id==='take'?5:3.9);
     const pillar=this.shape(new T.CylinderGeometry(.67,.82,1.42,8),base,.71,.12);pillar.position.set(p.x,.71,p.z);
     const cap=this.hoop(.63,edge);cap.position.set(p.x,1.43,p.z);this.solid(p.x,p.z,.71,pillar);
    }
   }
   if(id==='drift'||id==='rim'){this.hoop(5,mint);this.hoop(6.65,edge)}
  }
  this.actors.forEach((a,i)=>{a.pos.copy(polar(tau*i/this.actors.length,5));a.yaw=Math.atan2(-a.pos.x,-a.pos.z)})
 }
 shape(geo,color,y,light=.42){
  const o=prim(geo,color,{emissive:light});this.scene.add(o);o.position.y=y;return o
 }
 hoop(r,c){const m=this.shape(new T.TorusGeometry(r,.068,6,64),c,.09);m.rotation.x=Math.PI/2;return m}
 camTarget(){return{at:new V(),off:new V(0,[22,25,19][this.v]||21,[14,8,18][this.v]||15)}}
 onFall(a){a.pos.set(0,2,0);a.vel.set(0,0,0);a.score=Math.max(0,a.score-3);a.stun=.35;a.invul=.8}
 onAction(a){
  a.cool=1.05;this.fx.burst(a.pos.clone().setY(.8),[a.p.color,'#ffffff'],14,5,3,.35);
  for(const b of this.actors)if(a!==b&&a.pos.distanceTo(b.pos)<2.6){
   const d=b.pos.clone().sub(a.pos).normalize();this.knock(b,d.x*11,d.z*11,4,.4)
  }
 }
 go(a,p){a.wish.act=this.actors.some(b=>b!==a&&dist(a.pos,b.pos)<2.25)&&Math.random()<this.skill;return this.steer(a,p.x,p.z)}
 rank(a){return a.score}
 tally(a){return Math.floor(a.score)}
 describe(a){return this.tally(a)+' poeng'}
 award(a,n){a.score+=n;this.say('+'+n,a.p.color,a.pos.clone().setY(1.9),.64);sfx('key');this.fx.burst(a.pos.clone().setY(1.2),[gold,a.p.color],14,4,5,.5)}
 hurt(a,x,z){if(a.invul>0)return;this.knock(a,x,z,4,.38);a.invul=1.1;a.score=Math.max(0,a.score-(this.constructor.id==="meteors"?1.25:4))}
}
class Sweep extends Ring{
 rank(a){return a.score-(a.hitsTaken||0)*.0001}
 describe(a){return super.describe(a)+" · "+(a.hitsTaken||0)+" treff"}
 build(){super.build();this.bars=Array.from({length:this.v===1?2:1},()=>this.shape(new T.BoxGeometry(16.7,.22,.22),red,.47,1));this.safe=this.hoop(3,mint);this.core=this.shape(new T.CylinderGeometry(.36,.6,.8,10),gold,.4)}
 rules(dt){
  this.safe.position.x=this.v===2?4*Math.sin(this.t*.96):this.v===1?3*Math.cos(this.t*.7):0;
  this.safe.position.z=this.v===1?3*Math.sin(this.t*.7):0;
  this.bars.forEach((m,i)=>{
   const angle=(i?-1:1)*this.t*(.88+this.t*.017)+i*Math.PI/2;
   m.rotation.y=angle;
   m.position.z=this.v===2?Math.sin(this.t*1.7)*4:0;
   this.core.position.z=m.position.z;
   if(this.v===0)m.scale.x=.78+.22*Math.cos(this.t*2);
   for(const a of this.actors){
    const p=a.pos;
    if(!a.invul&&p.y<.64&&Math.abs(p.x*Math.sin(angle)+(p.z-m.position.z)*Math.cos(angle))<.48&&Math.abs(p.x*Math.cos(angle)-(p.z-m.position.z)*Math.sin(angle))<8.5*m.scale.x){const prev=a.score;a.hitsTaken=(a.hitsTaken||0)+1;this.hurt(a,Math.sin(angle)*7,Math.cos(angle)*7);a.score=Math.max(0,prev-2)}
   }
  });
  for(const a of this.actors)if(!a.invul&&a.pos.y>=0)a.score+=dt*(dist(a.pos,this.safe.position)<3?3:1)
 }
 bot(a){this.go(a,polar(a.i*2+this.t*.23,1.5).add(this.safe.position));a.wish.jump=this.bars.some(m=>Math.abs(a.pos.x*Math.sin(m.rotation.y)+(a.pos.z-m.position.z)*Math.cos(m.rotation.y))<1.45)}
}
class Toss extends Ring{
 build(){super.build();this.sights=this.actors.map(a=>{const h=this.hoop(this.v===1?2.94:.46,a.p.color);h.visible=false;return h});
  this.shots=this.actors.map(a=>{
  const m=this.shape(this.v===0?new T.ConeGeometry(.16,1.5,8):this.v===1?new T.IcosahedronGeometry(.37):new T.TorusGeometry(.39,.1,6,18),a.p.color,1,.85);
  m.visible=false;return m
 })}
 onAction(a){
  const m=this.shots[a.i];if(m.visible)return;
  const dir=Math.hypot(a.input.x,a.input.z)>.35?new V(a.input.x,0,a.input.z).normalize():new V(Math.sin(a.yaw),0,Math.cos(a.yaw));
  const target=this.actors.filter(b=>b!==a).sort((b,c)=>dist(b.pos,a.pos)-dist(c.pos,a.pos)).find(b=>b.pos.clone().sub(a.pos).setY(0).normalize().dot(dir)>.76);
  if(target){
    const lead=dist(target.pos,a.pos)/(this.v===0?17:12);
    dir.copy(target.pos).addScaledVector(target.vel,Math.min(.23,lead*.65)).sub(a.pos).setY(0).normalize();
  }
  m.position.copy(a.pos).setY(1);m.visible=true;m.life=0;m.bank=false;m.dir=dir;m.hit=new Set();m.quaternion.setFromUnitVectors(new V(0,1,0),dir);a.cool=.85;sfx('click')
 }
 rules(dt){
  this.shots.forEach((m,i)=>{
   this.sights[i].visible=false;if(!m.visible)return;
   const owner=this.actors[i];m.life+=dt;
   if(this.v===2&&m.life>.52)m.dir.copy(owner.pos).sub(m.position).setY(0).normalize();
   m.position.addScaledVector(m.dir,dt*(this.v===0?17:12));
   if(this.v===2)m.rotation.z+=dt*14;
   const sight=this.sights[i];sight.visible=true;sight.position.copy(m.position).setY(.09);
   if(this.v===0){
    const s=this.solids.find(s=>Math.hypot(s.x-m.position.x,s.z-m.position.z)<.86);
    if(s&&!m.bank){
     m.bank=true;m.dir.reflect(m.position.clone().sub(s.obj.position).setY(0).normalize());
     m.quaternion.setFromUnitVectors(new V(0,1,0),m.dir);this.fx.burst(m.position,[gold],12,4,4);
    }
   }
   if(this.v===1){sight.position.addScaledVector(m.dir,(.72-m.life)*12);m.position.y=.8+2.4*Math.sin(m.life*Math.PI/.72);if(m.life<.72)return}
   for(const b of this.actors)if(b!==owner&&!m.hit.has(b)&&!b.invul&&b.pos.y<1.12&&dist(m.position,b.pos)<(this.v===1?3:.94)){
    this.knock(b,m.dir.x*7,m.dir.z*7,4,.4);b.invul=.6;m.hit.add(b);this.award(owner,m.bank?6:this.v===2&&m.life>.52?5:3);
    if(this.v===0){m.visible=false;break}
   }
   if(this.v===1){this.fx.burst(m.position,[red,gold],38,9,5,.6);m.visible=false}
   if(m.life>1.55||this.v===2&&m.life>.52&&dist(m.position,owner.pos)<.6)m.visible=false
  })
 }
 bot(a){
  const b=this.actors.filter(b=>b!==a).sort((b,c)=>dist(a.pos,b.pos)-dist(a.pos,c.pos))[0];
  const d=this.steer(a,b.pos.x,b.pos.z,.25);a.wish.act=!a.cool&&d<12&&Math.random()<.7;
  if(this.v===1&&d<7){a.wish.x*=-1;a.wish.z*=-1;if(a.pos.length()>6)this.steer(a,0,0)}
  if(this.v!==1&&d<3&&!a.wish.act){a.wish.x*= -1;a.wish.z*= -1}a.wish.jump=Math.random()<.08
 }
}
class Vault extends Ring{
 build(){
  super.build();this.target=this.hoop(1.4,mint);this.gem=this.shape(new T.OctahedronGeometry(.42),gold,1);
  this.preview=this.hoop(.68,gold);this.next();this.actors.forEach(a=>a.chain=0)
 }
 next(){this.point=this.upcoming||polar(this.rand()*tau,5);this.upcoming=polar(this.rand()*tau,3+this.rand()*3.3);this.preview.position.copy(this.upcoming).setY(.09);this.timeout=this.t+4;this.origin=this.point.clone()}
 rules(dt){
  if(this.v===1)this.point.copy(this.origin).applyAxisAngle(new V(0,1,0),(this.timeout-this.t)*.75);
  if(this.timeout<this.t)this.next();
  this.preview.scale.setScalar(.83+.17*Math.sin(this.t*7));
  if(this.v===2)this.point.x=this.origin.x+.78*Math.sin(this.t*3);
  this.target.position.copy(this.point).y=.12;this.gem.position.copy(this.point).y=this.v===2?1.85:.85;this.gem.rotation.y+=dt*4;
  const a=this.actors.find(a=>dist(a.pos,this.point)<1.24&&a.pos.y>=(this.v===2?1:0));
  if(a){this.actors.forEach(b=>b.chain=b===a?Math.min(4,b.chain+1):0);this.award(a,this.v===0?a.chain:this.v===1&&this.timeout-this.t>2.5?4:this.v===2&&a.vel.y<0?4:2);this.next()}
 }
 bot(a){const d=this.go(a,this.point);a.wish.jump=this.v===2&&d<2.6}
}
class Rain extends Ring{
 build(){super.build();this.pods=Array.from({length:9},(_,i)=>{
  const danger=this.v===0||this.v===1&&i%2===0;
  const m=this.shape(danger?new T.IcosahedronGeometry(.55):new T.OctahedronGeometry(.45),danger?red:gold,8);
  const h=this.hoop(danger?1.55:.95,danger?red:gold);
  const wave=this.hoop(.5,danger?red:gold);wave.visible=false;
  return {m,h,wave,danger,due:1.4+i*.38,point:polar(tau*i/9,5)}
 })}
 rules(dt){
  for(const p of this.pods){
   const age=this.t-(p.impact??-9);
   p.wave.visible=age<.85;
   if(p.wave.visible){
    p.wave.scale.setScalar(.5+age*7);
    if(p.danger&&this.v===0)for(const a of this.actors)if(!p.struck.has(a)&&a.pos.y<.52&&Math.abs(dist(a.pos,p.wave.position)-p.wave.scale.x*.5)<.23){p.struck.add(a);this.hurt(a,3,3)}
   }
   p.h.position.copy(p.point).y=.09;p.m.position.copy(p.point).y=Math.max(.1,(p.due-this.t)*4);
   p.m.rotation.y+=dt*4;p.h.visible=p.due-this.t<1.6;
   p.h.scale.setScalar(.15+.85*Math.max(0,1-(p.due-this.t)/1.6));
   if(this.t<p.due)continue;
   p.impact=this.t;p.struck=new Set();p.wave.position.copy(p.point).setY(.14);
   for(const a of this.actors)if(dist(a.pos,p.point)<(p.danger?1.65:1.3)){
    if(p.danger)this.hurt(a,5,-5);else this.award(a,this.v===2&&a.pos.y>.6?5:this.v===1&&dist(a.pos,p.point)<.5?6:2)
   }
   this.fx.burst(p.m.position,[p.danger?red:gold],12,4,3,.5);
   p.due=this.t+2.35-this.t*.033+this.rand()*1.5;
   p.point=p.danger&&this.rand()<.7?this.actors[Math.floor(this.rand()*this.actors.length)].pos.clone().setY(0).clampLength(0,7):polar(this.rand()*tau,this.rand()*7)
  }
  if(this.v!==2)for(const a of this.actors)if(!a.invul)a.score+=dt*1.7
 }
 bot(a){
  const danger=this.pods.find(p=>p.danger&&p.due-this.t<1&&dist(p.point,a.pos)<2.1);
  const loot=this.pods.filter(p=>!p.danger&&dist(a.pos,p.point)<(p.due-this.t)*6).sort((a,b)=>a.due-b.due)[0];
  const d=this.go(a,danger?polar(this.t+a.i,4):loot?.point||polar(this.t*.6+a.i,3));a.wish.jump=!!(this.v===0&&danger&&danger.due-this.t<.32||this.v===2&&d<1&&loot&&loot.due-this.t<.43)
 }
}
class Crown extends Ring{
 build(){super.build();this.crown=this.shape(new T.CylinderGeometry(.53,.34,.42,8),gold,.7,1);this.throne=this.hoop(this.v===2?5:2.6,mint);this.change=0;this.since=0;for(let j=0;j<6;j++){const p=prim(new T.ConeGeometry(.17,.46,5),gold);p.position.set(.4*Math.cos(j*tau/6),.32,.4*Math.sin(j*tau/6));this.crown.add(p)}}
 rules(dt){
  const m=this.crown;m.rotation.y+=dt*3;
  if(this.v===1)this.throne.position.copy(polar(this.t*.83,2.8)).setY(.1);
  if(this.lastKing!==this.king){this.lastKing=this.king;this.since=this.t}
  if(this.king){
   const a=this.king;
   m.position.copy(a.pos).y+=2.95;
   if(a.pos.y<-.4||a.stun>0){this.king=null;m.position.set(0,.7,0);this.change=this.t+.5;return}
   if(this.v===0||this.v===1&&dist(a.pos,this.throne.position)<2.6||this.v===2&&a.pos.length()>5)a.score+=dt*(this.v===0&&this.t-this.since>2?8:this.v===2&&a.pos.length()>6.6?9:4);
   const thief=this.actors.find(b=>a!==b&&dist(b.pos,a.pos)<1.15&&b.pos.y>=0);
   if(thief&&this.t>this.change){this.king=thief;this.change=this.t+1.25;sfx('key')}
  }else if(this.t>this.change){
   this.king=this.actors.find(a=>dist(a.pos,m.position)<1.2&&a.pos.y>=0);
   if(this.king)this.change=this.t+1
  }
 }
 bot(a){this.go(a,this.king===a&&this.v===1?this.throne.position:this.king===a?polar(this.t*(this.v===1?2:1),[4,2,6][this.v]):this.crown.position)}
}
class Track extends Ring{
 rank(a){return a.score+(28-(a.gateTime||28))*.001}
 describe(a){return super.describe(a)+(a.gateTime?' · siste port '+a.gateTime.toFixed(2)+' s':'')}
 build(){
  super.build();this.gates=Array.from({length:8},(_,i)=>{
   const m=this.hoop(1.36,i===0?gold:mint);m.position.copy(polar(i*tau/8,5.5)).y=.1;
   const post=this.shape(new T.CylinderGeometry(.095,.095,1.2,8),gold,.6);
   post.position.copy(polar(i*tau/8,7)).y=.6;
   m.post=post;return m
  });
  this.actors.forEach((a,i)=>{
   a.gate=Math.round(i*8/this.actors.length+1)%8;
   a.flag=this.shape(new T.ConeGeometry(.22,.55,6),a.p.color,1.7,1);a.flag.rotation.x=Math.PI
  });
  if(this.v===1)this.friction=4
 }
 onAction(a){if(this.v===1){a.boost=.45;a.cool=1.4}else super.onAction(a)}
 rules(){
  this.gates.forEach((g,j)=>{
    const angle=j*tau/8+(this.v===1?this.t*.19:0),r=5.4+Math.sin(j*2+this.t*1.65)*(this.v===0?1.65:.5);
    g.position.copy(polar(angle,r)).setY(.1);
    if(g.post)g.post.position.copy(polar(angle,r+1.42)).setY(.6);
  });
  for(const a of this.actors){
   const p=this.gates[a.gate].position;
   a.flag.position.copy(p).y=1.6+Math.sin(this.t*4+a.i)*.16;
   if(dist(a.pos,p)<1.45&&a.pos.y>=(this.v===2?.6:0)){
    const bonus=this.v===1?a.boost>0:this.v===2?a.vel.y<0:this.t-(a.gateTime||0)<1.8;
    a.gateTime=this.t;this.award(a,bonus?3:1);if(this.v===2)a.boost=.55;a.gate=(a.gate+(this.v===0?3:1))%8
   }
  }
 }
 bot(a){const d=this.go(a,this.gates[a.gate].position);a.wish.jump=this.v===2&&d<2.6;if(this.v===1)a.wish.act=d>2&&a.pos.length()<6.6&&Math.random()<this.skill}
}
function game(Base,variant,id,title,goal,controls){
 return class extends Base{static variant=variant;static id=id;static title=title;static goal=goal;static controls=controls;static time=28}
}
const shove='Handling dytter. Fall koster tre poeng.',shoot='Løp i skuddretningen og trykk handling. Hopp unna!',beam='Hopp over rødt. Treff koster 2. Dytt med handling.';
export const NIGHT=[
 game(Sweep,0,'beam','Silketråden','Hold sentrum for trippel poeng.',beam),
 game(Toss,0,'spear','Spydsalongen','Sprett spydet på søylene for doble poeng.',shoot),
 game(Vault,2,'skyloot','Luftkuppet','Treff krystallen på vei ned for dobbelt.',shove),
 game(Rain,0,'meteors','Meteorvarsel','Unngå nedslag og hopp over sjokkbølgene.',shove),
 game(Crown,0,'take','Kronetyven','Hold kronen i to sekunder for dobbelt. Berør for å stjele.',shove),
 game(Track,1,'drift','Isrally','Turbo gjennom egen port gir trippelt.','Handling gir turbo. Brems før kanten!'),
 game(Sweep,1,'cross','Kryssilden','Unngå begge bommene. Følg den grønne ringen for trippelt.',beam),
 game(Toss,1,'lob','Kruttfest','Treff med eksplosjoner åtte meter unna.',shoot),
 game(Vault,0,'chain','Diamantrekken','Ta flere diamanter på rad for kombopoeng.',shove),
 game(Rain,1,'risk','Gull eller grus','Midt i gullet gir seks. Unngå rødt.',shove),
 game(Crown,1,'throne','Tronran','Bær kronen inne i den grønne ringen.','Berør bæreren for å stjele. Handling dytter.'),
 game(Track,2,'bounce','Sprettrunden','Land i egen port for trippelt og fart.',shove),
 game(Sweep,2,'pendulum','Pendelen','Unngå vandrende laser og følg den grønne ringen.',beam),
 game(Toss,2,'boomerang','Returpost','Treff på returen gir fem poeng.',shoot),
 game(Vault,1,'chase','Rubinjakt','Fang rubinen innen 1,5 sekunder for dobbelt.',shove),
 game(Rain,2,'catch','Stjerneregn','Fang stjerner ved nedslag. Hopp gir fem poeng.',shove),
 game(Crown,2,'rim','På kanten','Hold kronen utenfor grønt. Ytterst gir mest.','Berør bæreren for å stjele. Handling dytter.'),
 game(Track,0,'zig','Sikksakk','Nå neste port innen 1,8 sekunder for trippelt.',shove)
];

export class Lounge extends Ring{
 static id='clubhouse';static title='Rømmelklubben';static time=30;
 static goal='Utforsk klubben før første runde.';static controls='Hopp på bordet. Handling dytter eller vinker.';
 build(){
  this.scene.background?.dispose?.();this.scene.background=new T.Color('#160e24');this.scene.fog.color.set('#371331');
  this.platform(0,0,0,21,17,'#60203c',{trim:gold});
  this.platform(0,.86,0,6.5,6.5,'#098168',{round:true,trim:gold,h:.86});
  for(const r of [2.75,3.15,6.7])this.hoop(r,gold).position.y=r<4?.91:.06;
  for(let i=0;i<20;i++){
   const ang=i*tau/20,p=polar(ang,3);
   const chip=this.shape(new T.CylinderGeometry(.15,.15,.12,12),[mint,red,gold][i%3],.96);
   chip.position.set(p.x,.96,p.z)
  }
  for(let i=-5;i<=5;i++){
   const x=i*2;
   const curtain=this.shape(new T.CylinderGeometry(1.36,1.45,10,12),i%2?'#46162d':'#65112d',4,0);
   curtain.position.set(x,4,-9.5);
   if(i%2===0){
    const rod=this.shape(new T.CylinderGeometry(.115,.115,9,10),gold,4);rod.position.set(x,4,-8);
    const globe=this.shape(new T.SphereGeometry(.43,12,10),gold,4,1.2);globe.position.set(x,3.7,-7.9)
   }
  }
  for(const s of [-1,1])for(let i=-3;i<=3;i++){
   const seat=this.shape(new T.CylinderGeometry(.72,.61,.86,12),'#32152f',.43,0);
   seat.position.set(s*9,.43,i*2.2);this.solid(s*9,i*2.2,.68,seat);
   const cushion=this.shape(new T.CylinderGeometry(.75,.75,.16,16),i%2?mint:red,.9);cushion.position.set(s*9,.93,i*2.2)
  }
  this.actors.forEach((a,i)=>{a.pos.copy(polar(tau*i/this.actors.length,5));a.wave=0})
 }
 camTarget(){return {at:new V(0,.6,0),off:new V(0,19,20)}}
 onAction(a){super.onAction(a);a.wave=.6}
 bot(a){this.go(a,polar(a.i*2.4+this.t*.8,4+2.5*Math.sin(a.i+this.t)));a.wish.jump=a.pos.length()<4}
 rules(dt){for(const a of this.actors){
  a.wave-=dt;a.toon.mode=a.wave>0?'victory':'idle';
  a.pos.x=T.MathUtils.clamp(a.pos.x,-9.8,9.8);a.pos.z=T.MathUtils.clamp(a.pos.z,-7.6,7.6)
 }}
 isOver(){return this.skip||super.isOver()}
 tally(){return '♣'}
}
