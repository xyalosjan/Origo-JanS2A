// Shared 3D minigame framework: init(players) → start() → update(dt) → end() → getResults().
import {THREE,makeStage,model,Toon,Particles,Shake,textSprite,popText,prim,disposeStage,disposeSprite,aberrate,slowmo,mobile} from '../gfx.js';
import {mood,props,ring,PALETTES} from '../scenery.js';
import {read} from '../input.js';
import {sfx} from '../audio.js';

export const V=THREE.Vector3;
export const clamp=THREE.MathUtils.clamp;
export function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const SPEED=6.4,GRAV=24,JUMP=8.8,R=.45;

export class MiniGame{
  static id='';static title='';static goal='';static controls='';static time=60;
  constructor(seed,skill=.6){this.rand=rng(seed);this.skill=skill;this.t=0;this.done=false;this.finishT=0}
  /** players: [{id,name,color,kind,seat}] */
  init(players){
    this.st=makeStage({fog:[40,110],shadow:18});this.scene=this.st.scene;this.camera=this.st.camera;
    this.fx=new Particles(this.scene);this.shake=new Shake();this.platforms=[];this.hazards=[];this.camAt=new V();this.camPos=new V(0,16,16);
    this.actors=players.map((p,i)=>{
      const toon=new Toon(p.id,1.12,p.char);this.scene.add(toon.root);
      const tag=textSprite(p.name,p.color,.62);this.scene.add(tag);
      const ring=prim(new THREE.RingGeometry(.56,.76,28),p.color,{emissive:.9,shadow:false});ring.rotation.x=-Math.PI/2;this.scene.add(ring);
      return{i,p,toon,tag,ring,pos:toon.root.position,vel:new V(),yaw:0,grounded:false,alive:true,score:0,stun:0,cool:0,air:0,buffer:0,jumpHeld:false,actHeld:false,
        input:{x:0,z:0,jump:false,act:false},wish:{x:0,z:0,jump:false,act:false},think:0,noise:0,out:0,finished:0,standing:null};
    });
    this.build();
    this.camera.position.copy(this.camPos);
  }
  build(){}
  start(){this.started=true}
  // ---- world helpers ----
  platform(x,y,z,w,d,color,{h=.6,round=false,move=null,kind=null,trim:edge=null}={}){
    const geo=round?new THREE.CylinderGeometry(w/2,w/2*.94,h,40):new THREE.BoxGeometry(w,h,d);
    const mesh=prim(geo,color);mesh.position.set(x,y-h/2,z);this.scene.add(mesh);
    const trim=prim(round?new THREE.CylinderGeometry(w/2+.06,w/2+.06,.12,40,1,true):new THREE.BoxGeometry(w+.12,.12,d+.12),edge||PALETTES[this.theme||'canyon'].woodDark,{shadow:false});trim.position.y=h/2-.1;mesh.add(trim);
    const P={x,y,z,w,d,h,round,move,kind,mesh,on:true,dx:0,dz:0,fall:0};this.platforms.push(P);return P;
  }
  solid(x,z,r,obj){const s={x,z,r,obj,on:true,hp:3};(this.solids||(this.solids=[])).push(s);return s}
  prop(name,x,y,z,s=1,r=0){const m=model(name,s);m.position.set(x,y,z);m.rotation.y=r;this.scene.add(m);return m}
  ground(x,z,feet){
    let best=null;
    for(const P of this.platforms){
      if(!P.on||P.y>feet+.45)continue;
      const inside=P.round?(x-P.x)**2+(z-P.z)**2<=(P.w/2+.15)**2:Math.abs(x-P.x)<=P.w/2+.22&&Math.abs(z-P.z)<=P.d/2+.22;
      if(inside&&(!best||P.y>best.y))best=P;
    }
    return best;
  }
  knock(a,x,z,up=6,stun=.45){
    if(!a.alive||a.invul>0)return;
    a.vel.x=x;a.vel.z=z;a.vel.y=up;a.stun=stun;a.grounded=false;a.toon.hit();this.shake.add(.35);aberrate(.25);sfx('hit');
    this.fx.burst(a.pos.clone().setY(a.pos.y+1),['#ffe24a','#fff'],16,5,5);
  }
  eliminate(a,why=''){
    if(!a.alive)return;
    a.alive=false;a.out=this.t;sfx('die');this.shake.add(.5);slowmo(.4);
    this.fx.burst(a.pos.clone().setY(Math.max(a.pos.y,0)+.8),[a.p.color,'#fff'],50,7,8,1.3);
    popText(this.scene,a.pos.clone().setY(Math.max(a.pos.y,0)+2),why||'UTE!',a.p.color,1);
    a.toon.root.visible=a.tag.visible=a.ring.visible=false;
  }
  say(text,color='#fff',pos=null,size=1.3){popText(this.scene,pos||this.camAt.clone().setY(3),text,color,size)}
  get alive(){return this.actors.filter(a=>a.alive)}
  lastStanding(limit){const n=this.alive.length;return n<=(this.actors.length>1?1:0)||this.t>=limit}

  // ---- bots ----
  steer(a,x,z,stop=.25){const dx=x-a.pos.x,dz=z-a.pos.z,d=Math.hypot(dx,dz);if(d<stop){a.wish.x=a.wish.z=0}else{a.wish.x=dx/d;a.wish.z=dz/d}return d}
  bot(a){}
  onAction(a){}
  onFall(a){this.eliminate(a,'PLASK!')}
  rules(dt){}
  camTarget(){
    const list=this.alive;let x=0,z=0;for(const a of list){x+=a.pos.x;z+=a.pos.z}
    const n=list.length||1;return{at:new V(x/n*.35,0,z/n*.35),off:new V(0,17,14)};
  }

  update(dt){
    if(this.stage0==='intro')return this.idle(dt);
    if(!this.replay)return this.step(dt);
    // guest: run exactly the frames the host ran (catching up if we fell behind)
    const q=this.replay;let n=q.length>4?q.length-2:Math.min(1,q.length);
    if(!n)this.view(dt);
    while(n--){const f=q.shift();this.frame=f;this.step(f.d);if(f.c)this.correct(f.c)}
  }
  correct(list){
    list.forEach(([x,y,z,score,alive],i)=>{const a=this.actors[i];a.pos.set(x,y,z);a.score=score;if(!alive&&a.alive)this.eliminate(a)});
  }
  step(dt){
    this.t+=dt;
    for(const P of this.platforms){
      P.dx=P.dz=0;
      if(P.move){const ox=P.x,oz=P.z;P.move(P,this.t,dt);P.dx=P.x-ox;P.dz=P.z-oz;P.mesh.position.x=P.x;P.mesh.position.z=P.z}
    }
    if(this.done){this.finishT+=dt}
    for(const a of this.actors){
      if(!a.alive){a.toon.update(dt);continue}
      if(this.replay){const r=this.frame.i[a.i];a.input.x=r[0];a.input.z=r[1];a.input.jump=!!r[2];a.input.act=!!r[3];a.yaw=r[4];a.input.aim=r[5]||null;this.physics(a,dt);continue}
      const net=a.p.net&&a.p.net!=='host'&&this.netIn;
      const human=a.p.kind==='human'&&a.p.seat!=null;
      if(this.done){a.input.x=a.input.z=0;a.input.jump=a.input.act=false}
      else if(net){const r=this.netIn[a.p.net]||{};a.input.aim=r.aim||null;a.input.x=r.x||0;a.input.z=r.z||0;a.input.jump=!!(r.jump||r.jl);a.input.act=!!(r.act||r.al);r.jl=r.al=false}
      else if(human)read(a.p.seat,a.input,this.constructor.id);
      else{
        a.think-=dt;
        if(a.think<=0){
          // lower skill = slower reactions and sloppier steering
          a.think=.08+(1-this.skill)*.28*(.5+Math.random());a.noise=(Math.random()-.5)*(1-this.skill)*1.3;a.wish.jump=a.wish.act=false;this.bot(a);
        }
        const c=Math.cos(a.noise),s=Math.sin(a.noise),w=a.wish;
        a.input.x=w.x*c-w.z*s;a.input.z=w.x*s+w.z*c;a.input.jump=w.jump;a.input.act=w.act;
      }
      if(this.record)this.record[a.i]=[a.input.x,a.input.z,+a.input.jump,+a.input.act,a.yaw,a.input.aim||null];
      this.physics(a,dt);
    }
    // bodies push each other
    const L=this.noBodyPush?[]:this.alive;
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){
      const a=L[i],b=L[j],dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,d=Math.hypot(dx,dz);
      if(d<R*2&&d>.001&&Math.abs(a.pos.y-b.pos.y)<1.2){const k=(R*2-d)/2/d;a.pos.x-=dx*k;a.pos.z-=dz*k;b.pos.x+=dx*k;b.pos.z+=dz*k;this.onTouch?.(a,b)}
    }
    if(!this.done){
      this.rules(dt);
      for(const a of this.actors)if(a.score!==a.previousScore){a.previousScore=a.score;a.reached=this.t}
      if(this.isOver()){
        const order=this.standings(),tie=order.length>1&&this.rank(order[0])===this.rank(order[1]);
        if(tie&&this.t>=this.constructor.time&&this.t<this.constructor.time+6&&this.alive.length>1&&!['kiln','wake','clubhouse','hammer'].includes(this.constructor.id)){
          if(!this.extraTime){this.extraTime=true;this.say('FORLENGELSE','#ffdf71');sfx('reveal')}
        }else this.end()
      }
    }
    this.fx.update(dt);this.view(dt);
    this.onStep?.(dt);
  }
  /** Runs while the intro card and countdown are shown: bodies settle, nothing else happens. */
  idle(dt){
    this.introT=(this.introT||0)+dt;
    for(const a of this.actors){a.input.x=a.input.z=0;a.input.jump=a.input.act=false;this.physics(a,dt)}
    this.fx.update(dt);this.view(dt);
  }
  view(dt){
    // In the gallery setViewOffset + zoom already frame the 16:9 preview.
    const aspect=this.camera.view?.enabled?16/9:this.camera.aspect;
    const {at,off}=this.camTarget(),portrait=aspect<1?1.6:1;
    // Keep the horizontal field of view wide enough when a tall window crops the edges.
    if(!this.done&&!this.constructor.featured)off.multiplyScalar(Math.max(1,1.19/aspect/portrait));
    if(this.done){const w=this.getResults()[0].actor;at.copy(w.pos);off.set(Math.sin(this.finishT*.8)*5,3.5,Math.cos(this.finishT*.8)*5)}
    else off.multiplyScalar(portrait*.82);
    // intro swoop
    const intro=Math.max(0,1-this.introT/1.6)||0;off.y+=intro*9;off.z+=intro*10;off.x+=intro*8;
    this.camAt.lerp(at,1-Math.exp(-4*dt));this.camPos.lerp(at.clone().add(off),1-Math.exp(-3*dt));
    this.camera.position.copy(this.camPos);this.camera.lookAt(this.camAt);this.shake.apply(this.camera,dt);
    this.st.follow(this.camAt);
  }
  physics(a,dt){
    const I=a.input;
    a.stun=Math.max(0,a.stun-dt);a.cool=Math.max(0,a.cool-dt);a.invul=Math.max(0,(a.invul||0)-dt);
    let [x,z]=this.control(a,I.x,I.z,dt);const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}
    const ice=this.friction??14;
    if(a.stun<=0){
      const k=1-Math.exp(-(a.grounded?ice:ice*.4)*dt),boost=a.boost>0?1.8:1;
      a.vel.x+=(x*SPEED*boost-a.vel.x)*k;a.vel.z+=(z*SPEED*boost-a.vel.z)*k;
    }
    a.boost=Math.max(0,(a.boost||0)-dt);
    a.air=a.grounded?.12:Math.max(0,a.air-dt);                       // coyote time
    a.buffer=I.jump&&!this.noJump&&!a.jumpHeld?.12:Math.max(0,a.buffer-dt);        // jump buffer
    a.jumpHeld=I.jump;
    if(a.buffer>0&&a.air>0&&a.stun<=0){a.vel.y=this.jumpSpeed??JUMP;a.grounded=false;a.air=a.buffer=0;a.toon.squash(4);sfx('step')}
    if(I.act&&!a.actHeld&&a.cool<=0&&a.stun<=0)this.onAction(a);
    a.actHeld=I.act;
    a.vel.y-=GRAV*dt;
    const P0=a.standing;if(a.grounded&&P0){a.pos.x+=P0.dx;a.pos.z+=P0.dz}
    a.pos.x+=a.vel.x*dt;a.pos.z+=a.vel.z*dt;
    for(const s of this.solids||[]){
      if(!s.on||a.pos.y>1.1)continue;
      const dx=a.pos.x-s.x,dz=a.pos.z-s.z,d=Math.hypot(dx,dz);
      if(d<s.r+R&&d>.001){a.pos.x=s.x+dx/d*(s.r+R);a.pos.z=s.z+dz/d*(s.r+R)}
    }
    const before=a.pos.y;a.pos.y+=a.vel.y*dt;
    const P=this.ground(a.pos.x,a.pos.z,before);
    if(P&&a.vel.y<=0&&a.pos.y<=P.y){
      if(!a.grounded&&a.vel.y<-5){a.toon.squash(-4);this.fx.burst(a.pos.clone().setY(P.y),['#fff6de'],6,2.5,1.5,.7)}
      a.pos.y=P.y;a.vel.y=0;a.grounded=true;a.standing=P;this.onStand?.(a,P,dt);
    }else{a.grounded=false;a.standing=null}
    if(a.pos.y<-4)this.onFall(a);
    const sp=Math.hypot(a.vel.x,a.vel.z);
    if(a.face!=null)a.yaw=a.face;else if(l>.2&&a.stun<=0)a.yaw=Math.atan2(x,z);
    let d=a.yaw-a.toon.root.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));a.toon.root.rotation.y+=d*(1-Math.exp(-16*dt));
    a.toon.run=a.grounded?clamp(sp/SPEED,0,1):0;a.toon.air=!a.grounded;a.toon.update(dt);
    a.tag.position.set(a.pos.x,a.pos.y+2.6,a.pos.z);
    a.ring.position.set(a.pos.x,(a.standing?a.standing.y:a.pos.y)+.04,a.pos.z);a.ring.visible=a.alive&&!!this.ground(a.pos.x,a.pos.z,a.pos.y);
    if(a.invul>0)a.toon.root.visible=Math.sin(this.t*40)>0;else if(a.alive)a.toon.root.visible=true;
  }
  isOver(){return this.t>=this.constructor.time}
  end(){
    this.done=true;sfx('win');slowmo(.7);
    const w=this.getResults()[0].actor;w.toon.mode='victory';w.toon.root.visible=true;w.toon.run=0;w.toon.air=false;
    for(const a of this.actors)if(a!==w&&a.alive)a.toon.mode='idle';
    const at=w.pos.clone().setY(w.pos.y+2.4);this.say('SEIER!',w.p.color,at,1.4);
    for(let i=0;i<3;i++)this.fx.burst(at,['#ff4f6d','#ffe24a','#5fd35f','#3fa9f5','#b77bff'],70,7,9,1.1);
  }
  rank(a){return a.alive?1e6+a.score*100:a.out*100+a.score}
  describe(a){return a.alive?'Overlevde':`Ute etter ${a.out.toFixed(1)} s`}
  standings(){return this.actors.slice().sort((a,b)=>this.rank(b)-this.rank(a)||(a.reached??0)-(b.reached??0))}
  getResults(){return this.standings().map(a=>({actor:a,player:a.p.ref,score:this.describe(a),detail:''}))}
  water(color='#2fa8e0',y=-3){const w=prim(new THREE.PlaneGeometry(300,300),color,{rough:.2,shadow:false,emissive:.12});w.rotation.x=-Math.PI/2;w.position.y=y;this.scene.add(w);return w}
  /** Themed surroundings: mood, liquid or ground far below, cliffs and props all around. */
  arena(theme,{floor=-4,r=17}={}){
    this.theme=theme;const m=mood(this.st,theme,[42,105]),lava=theme==='lava';
    const w=prim(new THREE.PlaneGeometry(300,300),m.floor,{rough:lava?.6:.3,shadow:false,emissive:lava?.85:0});w.rotation.x=-Math.PI/2;w.position.y=floor;this.scene.add(w);
    const flo=[];for(let i=0;i<70;i++){const a=this.rand()*6.283,d=r*.75+this.rand()*r*1.2;flo.push([Math.cos(a)*d,floor-.15,Math.sin(a)*d,.5+this.rand()*1.4,this.rand()*6])}
    props(this.scene,theme,'rock',flo,false);
    ring(this.scene,theme,'mesa',24,r+9,r+16,floor,.9,1.8);ring(this.scene,theme,'spire',26,r+5,r+12,floor,.7,1.7);
    ring(this.scene,theme,'mesa',18,r+22,r+34,floor,2,3.2);
    if(theme==='canyon'||theme==='cave')ring(this.scene,theme,'ruin',6,r+8,r+12,floor,1,1.6);
    if(theme==='cave')ring(this.scene,theme,'deadTree',20,r+1,r+6,floor,1.2,2.4);
    this.embers=theme;
  }
  /** Jagged rock column under a round platform. */
  skirt(radius,h=5){
    const g=new THREE.CylinderGeometry(radius*.97,radius*.7,h,13,3).toNonIndexed(),P=g.attributes.position;
    for(let i=0;i<P.count;i++){const a=Math.atan2(P.getZ(i),P.getX(i)),y=P.getY(i);if(y<h/2-.1){const k=1+Math.sin(a*5+y*3)*.08+Math.sin(a*9)*.05;P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k)}}
    g.computeVertexNormals();const m=prim(g,PALETTES[this.theme].rock,{flat:true,rough:.95});m.position.y=-h/2-.5;this.scene.add(m);return m;
  }
  /** Steering hook: games may turn raw input into another movement. */
  control(a,x,z){return[x,z]}
  tally(a){return a.score}
  backdrop(){
    for(let i=0;i<16;i++){const a=i/16*6.283,r=34+this.rand()*16;this.prop(i%3?'p_pine':'p_rock',Math.cos(a)*r,-3,Math.sin(a)*r,3+this.rand()*2)}
    for(let i=0;i<6;i++)this.prop('p_peak',-50+i*20,-6,-62-this.rand()*14,3+this.rand()*2);
    for(let i=0;i<5;i++)this.prop('p_cloud',-30+i*16,12+this.rand()*6,-34,2);
  }
  dispose(){for(const a of this.actors)disposeSprite(a.tag);disposeStage(this.st)}
}
