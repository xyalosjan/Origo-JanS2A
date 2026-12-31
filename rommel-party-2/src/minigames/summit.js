import {MiniGame,V} from './engine.js';
import {THREE,prim} from '../gfx.js';
import {sfx} from '../audio.js';

class Summit extends MiniGame{
 build(){
  this.arena(this.constructor.theme,{floor:-5,r:15});
  this.platform(0,0,0,17,17,'#30475f',{round:true,trim:'#ffcb61'});
  this.skirt(8.5);
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16;
   const rim=prim(new THREE.BoxGeometry(.78,.14,.23),i%4?'#88ffdc':'#ffd154',{emissive:.65});
   rim.position.set(Math.sin(a)*8.25,.04,Math.cos(a)*8.25);rim.rotation.y=a;this.scene.add(rim)
  }
  for(const a of this.actors){
   const t=a.i*Math.PI*2/this.actors.length;
   a.pos.set(Math.sin(t)*5,.1,Math.cos(t)*5)
  }
 }
 camTarget(){return{at:new V(0,0,0),off:new V(0,17,14)}}
 onFall(a){a.pos.set(0,2,0);a.vel.set(0,0,0);a.stun=.55;a.score=Math.max(0,a.score-2)}
 onAction(a){
  a.cool=1.3;
  this.fx.burst(a.pos.clone().setY(.7),[a.p.color,'#fff'],18,6,2,.4);
  for(const o of this.alive){
   if(o===a||a.pos.distanceTo(o.pos)>2.65)continue;
   const d=o.pos.clone().sub(a.pos).normalize();
   this.knock(o,d.x*9,d.z*9,4,.34)
  }
 }
 seek(a,p){
  this.steer(a,p.x,p.z,.25);
  a.wish.act=this.alive.some(o=>o!==a&&o.pos.distanceTo(a.pos)<2.4)&&Math.random()<this.skill
 }
 rank(a){return a.score}
 describe(a){return this.tally(a)+' poeng'}
 tally(a){return Math.floor(a.score)}
}
export class Fyrvakt extends Summit{
 static id='fyr';static theme='cave';static title='Fyrvakt';static time=32;
 static goal='Hold lyssirkelen. Kjernen gir dobbelt.';
 static controls='Løp etter fyret. Handling dytter rivaler. Fall koster to poeng.';
 build(){
  super.build();
  this.beacon=new THREE.Group();this.scene.add(this.beacon);
  const lamp=prim(new THREE.TorusGeometry(2.15,.095,8,56),'#ffe373',{emissive:1});
  lamp.rotation.x=Math.PI/2;this.beacon.add(lamp);
  this.inner=prim(new THREE.TorusGeometry(.85,.06,8,36),'#72ffeb',{emissive:1});this.inner.rotation.x=Math.PI/2;this.inner.position.y=.08;this.beacon.add(this.inner);
  const pool=prim(new THREE.CylinderGeometry(2.1,2.1,.025,48),'#be7929');this.beacon.add(pool);
  this.star=prim(new THREE.OctahedronGeometry(.47),'#ffdc46',{emissive:.8});this.beacon.add(this.star)
 }
 rules(dt){
  this.beacon.position.set(5.1*Math.sin(this.t*.66),.07,4.5*Math.sin(this.t*.92));
  this.star.position.y=2.9+.2*Math.sin(this.t*4);this.star.rotation.y+=dt*3;
  for(const a of this.alive)if(Math.hypot(a.pos.x-this.beacon.position.x,a.pos.z-this.beacon.position.z)<=2.15)a.score+=dt*(a.pos.distanceTo(this.beacon.position)<.85?10:5)
 }
 bot(a){this.seek(a,this.beacon.position)}
}
export class Myntkupp extends Summit{
 static id='kupp';static theme='canyon';static title='Myntkupp';static time=35;
 static goal='Hent gull og lever det i hvelvet i midten.';
 static controls='Full sekk med tre gir fem poeng. Handling dytter rivaler. Du mister lasten hvis du faller.';
 build(){
  super.build();
  this.platform(0,.12,0,3.6,3.6,'#45d6a0',{round:true,trim:'#fcfcef'});
  this.coins=[];
  for(let j=0;j<12;j++){
   const m=prim(new THREE.CylinderGeometry(.42,.42,.16,12),'#ffcb3d',{emissive:.6});
   m.rotation.x=Math.PI/2;this.scene.add(m);this.coins.push(m);
   const a=j*Math.PI/6,r=j%2?4:6.6;m.position.set(r*Math.cos(a),.65,r*Math.sin(a));m.ready=0
  }
  for(const a of this.actors){
   a.load=0;a.bag=prim(new THREE.OctahedronGeometry(.32),'#ffe384',{emissive:1});a.bag.visible=false;this.scene.add(a.bag)
  }
 }
 onFall(a){super.onFall(a);a.load=0}
 rules(dt){
  for(const m of this.coins){
   m.visible=m.ready<=this.t;m.rotation.y+=dt*3;
   if(!m.visible)continue;
   const a=this.alive.find(a=>a.load<3&&a.pos.distanceTo(m.position)<1.12);
   if(a){a.load++;m.ready=this.t+3;m.visible=false;sfx('click')}
  }
  for(const a of this.alive){
   if(a.load&&Math.hypot(a.pos.x,a.pos.z)<1.85){
    const amount=a.load===3?5:a.load;
    this.say('+'+amount,a.p.color,a.pos.clone().setY(2),.9);a.score+=amount;a.load=0;sfx('key');
    this.fx.burst(a.pos.clone().setY(1),['#ffda56','#ffffff'],22,4,6,1)
   }
   a.bag.visible=!!a.load;a.bag.position.copy(a.pos);a.bag.position.y+=1.85;a.bag.scale.setScalar(.55+a.load*.28)
  }
 }
 bot(a){
  const near=this.coins.filter(m=>m.visible).sort((x,y)=>a.pos.distanceTo(x.position)-a.pos.distanceTo(y.position))[0];
  this.seek(a,a.load>=3||!near||this.t>32&&a.load?new V():near.position)
 }
 tally(a){return a.score+' (+'+a.load+')'}
 describe(a){return a.score+' levert'}
}
