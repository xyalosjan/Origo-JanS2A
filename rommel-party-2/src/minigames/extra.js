import {setShiftRuns} from '../input.js';
// Light trails and the lava ring. All game randomness uses this.rand so online replays match.
import {MiniGame,V,clamp} from './engine.js';
import {THREE,prim} from '../gfx.js';
import {sfx} from '../audio.js';


const RAD=16,STEP=.34,MAX=700,LIFE=4.5,RUN=1.05,SPRINT=1.45,TURN=8;

/* 6 · Never stop moving; the glowing trail behind everyone is deadly. */
export class Lysormene extends MiniGame{
  static id='trail';static title='Neonslangen';static goal='Ett skjold mot spor. Veggen slår deg ut.';static controls='Du løper av deg selv – styr med WASD. Hold Shift (eller venstreklikk) for å spurte, mellomrom hopper over spor. Sporene forsvinner etter noen sekunder.';static time=60;
  build(){
    this.arena('cave',{floor:-5,r:21});
    this.platform(0,0,0,RAD*2+1,RAD*2+1,'#1d2b33',{round:true,h:1,trim:'#4fd9ff'});this.skirt(RAD+.5,5);
    const wall=prim(new THREE.TorusGeometry(RAD,.1,6,72),'#6ffff0',{emissive:2,shadow:false});wall.rotation.x=Math.PI/2;wall.position.y=.15;this.scene.add(wall);
    for(const z of [-1,1]){const rail=prim(new THREE.BoxGeometry(RAD*2,.06,.14),'#59636d',{shadow:false});rail.position.set(0,.02,z*.55);this.scene.add(rail)}
    for(let x=-RAD+1;x<RAD;x+=1.1){const tie=prim(new THREE.BoxGeometry(.35,.04,1.8),'#3b2a1e',{shadow:false});tie.position.set(x,.01,0);this.scene.add(tie)}
    this.grid=new Map();
    const seg=new THREE.BoxGeometry(.2,.34,STEP*1.35),n=this.actors.length;
    this.actors.forEach((a,i)=>{
      const g=i/n*6.283;a.pos.set(Math.cos(g)*9.5,0,Math.sin(g)*9.5);
      a.head=g+Math.PI/2;a.head=Math.atan2(-Math.sin(g),Math.cos(g));a.yaw=a.head;a.toon.root.rotation.y=a.head;
      const m=new THREE.InstancedMesh(seg,new THREE.MeshBasicMaterial({color:new THREE.Color(a.p.color).multiplyScalar(2.6),toneMapped:false}),MAX);m.count=0;m.frustumCulled=false;this.scene.add(m);
      a.trail=m;a.drop=a.pos.clone();a.made=0;a.points=[];
    });
    this.dummy=new THREE.Object3D();setShiftRuns(true);
  }
  control(a,x,z,dt){
    if(this.stage0==='intro'||this.done)return[0,0];
    if(Math.hypot(x,z)>.2){let d=Math.atan2(x,z)-a.head;d=Math.atan2(Math.sin(d),Math.cos(d));a.head+=clamp(d,-TURN*dt,TURN*dt)}
    a.energy=Math.min(1,(a.energy??1)+(a.input.act?-.52:.29)*dt);
    if(a.energy<=0){a.tired=true;a.energy=0}
    if(a.energy>.48)a.tired=false;
    const v=a.input.act&&!a.tired?SPRINT:RUN;a.boost=0;a.face=a.head;
    // the engine clamps input to length 1, so extra speed goes through boost
    if(v>1){a.boost=dt*2;return[Math.sin(a.head)*v/1.8,Math.cos(a.head)*v/1.8]}
    return[Math.sin(a.head)*v,Math.cos(a.head)*v];
  }
  tally(a){return (a.broken?'':'◆ ')+(a.tired?'HVIL':Math.round((a.energy??1)*100)+'%')}
  onAction(a){sfx('whoosh')}
  place(a,q){
    const o=this.dummy,left=clamp(LIFE-(this.t-q.t),0,1);
    o.position.set(q.mx,.2*left,q.mz);o.rotation.set(0,q.r,0);o.scale.set(left,left,left?q.len:0);o.updateMatrix();
    a.trail.setMatrixAt(q.n%MAX,o.matrix);a.trail.instanceMatrix.needsUpdate=true;
  }
  /** Old light walls sink and vanish, so the arena opens up again. */
  fade(a){
    for(const q of a.points){
      if(this.t-q.t<LIFE-1)break;
      this.place(a,q);
    }
    while(a.points.length&&this.t-a.points[0].t>=LIFE){
      const q=a.points.shift(),l=this.grid.get(q.k);if(l){const i=l.indexOf(q);if(i>=0)l.splice(i,1)}
    }
  }
  near(x,z,a,skip){
    const cx=Math.floor(x),cz=Math.floor(z);
    for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++)for(const q of this.grid.get(i+','+j)||[])
      if((q.x-x)**2+(q.z-z)**2<.3&&!(q.o===a&&a.made-q.n<skip))return q;
    return null;
  }
  rules(){
    for(const a of this.actors)this.fade(a);
    for(const a of this.alive){
      if(a.pos.y<.55){
        if(Math.hypot(a.pos.x,a.pos.z)>RAD-.25){this.eliminate(a,'KRÆSJ!');continue}
        const q=a.invul>0?null:this.near(a.pos.x,a.pos.z,a,6);
        if(q&&!a.broken){a.broken=true;a.invul=1.05;this.fx.burst(a.pos.clone(),[a.p.color,'#fff'],20,6,5);sfx('shield');this.say('SKJOLD BRUTT',a.p.color,a.pos.clone().setY(2),.74)}
        else if(q){if(q.o!==a&&q.o.alive)q.o.score++;this.eliminate(a,'ZAPP!');sfx('zap');continue}
      }
      const d=Math.hypot(a.pos.x-a.drop.x,a.pos.z-a.drop.z);
      if(d>=STEP){
        // lay the deadly point just behind the runner
        const q={x:a.drop.x,z:a.drop.z,o:a,n:a.made++,t:this.t,mx:(a.pos.x+a.drop.x)/2,mz:(a.pos.z+a.drop.z)/2,r:Math.atan2(a.pos.x-a.drop.x,a.pos.z-a.drop.z),len:Math.max(1,d/STEP)};
        q.k=Math.floor(q.x)+','+Math.floor(q.z);
        this.place(a,q);a.trail.count=Math.min(MAX,a.made);a.points.push(q);
        if(a.pos.y<.55){let l=this.grid.get(q.k);if(!l)this.grid.set(q.k,l=[]);l.push(q)}
        a.drop.copy(a.pos);
      }
    }
  }
  bot(a){
    // probe a fan of headings and take the one with the most free room
    let best=0,score=-1;
    for(const turn of [0,.5,-.5,1.1,-1.1,1.8,-1.8]){
      const h=a.head+turn;let k=1;
      for(;k<=12;k++){const x=a.pos.x+Math.sin(h)*k*.42,z=a.pos.z+Math.cos(h)*k*.42;if(Math.hypot(x,z)>RAD-.6||this.near(x,z,a,10))break}
      const s=k-Math.abs(turn)*.4+Math.random()*(1-this.skill)*4;
      if(s>score){score=s;best=h}
    }
    a.noise=0;a.think=Math.min(a.think,.08);a.wish.x=Math.sin(best);a.wish.z=Math.cos(best);
    a.wish.act=score>11&&Math.random()<this.skill*.25;
  }
  isOver(){return this.lastStanding(60)}
  camTarget(){return{at:new V(0,0,.5),off:new V(0,46,11)}}
  describe(a){return `${a.alive?'Overlevde':`Ute etter ${a.out.toFixed(1)} s`} · ${a.score} fanget`}
  dispose(){setShiftRuns(false);for(const a of this.actors)a.trail.material.dispose();super.dispose()}
}

/* 7 · A cracked rock in a sea of lava: dodge the flame balls and do not get knocked in. */
export class Lavaringen extends MiniGame{
  static id='lava';static title='Flammekulene';static goal='Ikke bli slått ut i lavaen!';static controls='Hopp over eller unna ildkulene. Handling dytter og sender ildkuler tilbake.';static time=60;
  build(){
    this.arena('lava',{floor:-4,r:16});this.friction=9;
    this.floe=this.platform(0,0,0,21,21,'#5a3a32',{round:true,h:1,trim:'#ffb02e'});this.rockSkirt=this.skirt(10.5,5);
    this.runes=new THREE.Group();this.runes.position.y=.04;this.scene.add(this.runes);
    for(const [a,b] of [[2.6,2.85],[4.1,4.25]]){const m=prim(new THREE.RingGeometry(a,b,48),'#ff3b1f',{emissive:1.6,shadow:false});m.rotation.x=-Math.PI/2;this.runes.add(m)}
    for(let i=0;i<3;i++){const m=prim(new THREE.BoxGeometry(5.4,.03,.14),'#ff3b1f',{emissive:1.6,shadow:false});m.rotation.y=i*1.047;this.runes.add(m)}
    this.pillars=[0,1,2,3].map(i=>{const g=i*1.571+.785,x=Math.cos(g)*8.1,z=Math.sin(g)*8.1,m=prim(new THREE.CylinderGeometry(.62,.8,3,8),'#6b3a2c',{flat:true});m.position.set(x,1.5,z);this.scene.add(m);
      const f=prim(new THREE.OctahedronGeometry(.42),'#ffd54a',{emissive:3,shadow:false});f.position.y=1.9;m.add(f);this.solid(x,z,.8,m);return{x,z,f}});
    this.balls=[];this.next=1.5;
    this.actors.forEach((a,i)=>{const g=i/this.actors.length*6.283;a.pos.set(Math.cos(g)*5.8,0,Math.sin(g)*5.8);a.hits=0});
  }
  onAction(a){
    for(const b of this.balls)if(a.pos.distanceTo(b.m.position)<2.6){
      b.vx*=-1.34;b.vz*=-1.34;b.owner=a;b.t=2;
      a.invul=.28;this.fx.burst(b.m.position.clone(),['#93fffa'],15,4,4);sfx('zap')
    }
    a.cool=.9;a.toon.squash(-3);sfx('whoosh');
    for(const o of this.alive)if(o!==a&&o.invul<=0){const dx=o.pos.x-a.pos.x,dz=o.pos.z-a.pos.z,d=Math.hypot(dx,dz);if(d<1.9&&(dx*Math.sin(a.yaw)+dz*Math.cos(a.yaw))/(d||1)>.35){this.knock(o,dx/d*10,dz/d*10,4,.4);o.last=a}}
  }
  onFall(a){if(a.last?.alive)a.last.score++;this.eliminate(a,'SVIDD!')}
  rules(dt){
    this.runes.rotation.y+=dt*.3;
    const shrink=clamp((this.t-20)/35,0,1),d=21-shrink*8;this.floe.w=this.floe.d=d;this.floe.mesh.scale.set(d/21,1,d/21);this.rockSkirt.scale.set(d/21,1,d/21);
    this.next-=dt;
    if(this.next<=0){
      this.next=Math.max(.35,1.4-this.t*.022);
      const L=this.alive,t=L[Math.floor(this.rand()*L.length)],p=this.pillars[Math.floor(this.rand()*4)];
      if(t){
        const dx=t.pos.x-p.x+(this.rand()-.5)*3,dz=t.pos.z-p.z+(this.rand()-.5)*3,l=Math.hypot(dx,dz)||1,v=5.5+Math.min(5,this.t*.09);
        const m=prim(new THREE.IcosahedronGeometry(.5,1),'#ff7a1a',{emissive:2.6,flat:true,shadow:false});m.position.set(p.x+dx/l,.6,p.z+dz/l);this.scene.add(m);
        this.balls.push({m,vx:dx/l*v,vz:dz/l*v,t:4});sfx('whoosh');
      }
    }
    for(let i=this.balls.length-1;i>=0;i--){
      const b=this.balls[i],p=b.m.position;b.t-=dt;p.x+=b.vx*dt;p.z+=b.vz*dt;b.m.rotation.x+=dt*9;
      this.fx.burst(p,['#ffb02e','#ff4f2a'],1,.6,1.2,.9);
      let gone=b.t<=0;
      for(const a of this.alive)if(!gone&&a.invul<=0&&a.pos.y<.9&&Math.hypot(p.x-a.pos.x,p.z-a.pos.z)<.9){
        gone=true;if(b.owner&&b.owner!==a)a.last=b.owner;a.hits++;const k=(8+a.hits*2.2)/Math.hypot(b.vx,b.vz);this.knock(a,b.vx*k,b.vz*k,5,.45);a.invul=.6;sfx('boom');this.fx.burst(p,['#ffe24a','#ff4f2a'],30,6,6,1.2);
      }
      if(gone){b.m.removeFromParent();b.m.geometry.dispose();b.m.material.dispose();this.balls.splice(i,1)}
    }
  }
  bot(a){
    const r=Math.hypot(a.pos.x,a.pos.z),edge=this.floe.w/2;
    let threat=null;for(const b of this.balls){const dx=a.pos.x-b.m.position.x,dz=a.pos.z-b.m.position.z,d=Math.hypot(dx,dz);if(d<3.2&&dx*b.vx+dz*b.vz>0){threat=b;break}}
    if(threat){
      if(Math.random()<this.skill*.55)a.wish.jump=true;
      const s=Math.sign((a.pos.x-threat.m.position.x)*threat.vz-(a.pos.z-threat.m.position.z)*threat.vx)||1,l=Math.hypot(threat.vx,threat.vz);
      a.wish.x=s*threat.vz/l;a.wish.z=-s*threat.vx/l;
    }else{const g=a.i*2.4+this.t*.35;this.steer(a,Math.cos(g)*3,Math.sin(g)*3,.4)}
    if(r>edge-1.8){a.wish.x=-a.pos.x/r;a.wish.z=-a.pos.z/r}
    const foe=this.alive.find(o=>o!==a&&a.pos.distanceTo(o.pos)<1.7);
    if(foe&&Math.random()<this.skill*.25){a.yaw=Math.atan2(foe.pos.x-a.pos.x,foe.pos.z-a.pos.z);a.wish.act=true}
  }
  isOver(){return this.lastStanding(60)}
  camTarget(){return{at:new V(0,0,.5),off:new V(0,26,15).multiplyScalar(.55+.45*this.floe.w/21)}}
  describe(a){return `${a.alive?'Overlevde':`Ute etter ${a.out.toFixed(1)} s`} · ${a.score} utslått`}
}

