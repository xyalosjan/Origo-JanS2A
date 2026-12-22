// Third-person shootout, paint battle and crate bombing. Game randomness uses this.rand only
// (bots use Math.random), so online guests can replay the host's inputs.
import {MiniGame,V,clamp} from './engine.js';
import {THREE,prim,textSprite,disposeSprite} from '../gfx.js';
import {sfx} from '../audio.js';
import {setAim} from '../input.js';
import {props,ring} from '../scenery.js';

const wrap=d=>Math.atan2(Math.sin(d),Math.cos(d));

/* Third-person shooter in an old barn. */
const HALF=12,COVER=[[-5,-4],[-5,-2.8],[5,3],[5,4.2],[-6,6],[6,-6],[0,0],[0,-7.5],[1.2,-7.5],[-1,7.5],[8,0],[-8.5,-1]];
export class Skytestuen extends MiniGame{
  static id='shooter';static title='Skytestuen';static goal='Flest treff vinner!';static controls='Mus eller A/D snur, W/S går. Venstreklikk skyter.';static time=50;
  build(){
    this.arena('barn',{floor:-.6,r:26});
    this.platform(0,0,0,HALF*2+1,HALF*2+1,'#8a6440',{h:.6});
    const wood=[],beam=[];
    for(let i=-HALF;i<=HALF;i+=2.6){wood.push([i,0,-HALF-.4,1,0],[i,0,HALF+.4,1,0],[-HALF-.4,0,i,1,1.571],[HALF+.4,0,i,1,1.571])}
    props(this.scene,'barn','wall',wood);
    for(const x of [-HALF,-4,4,HALF])for(const z of [-HALF,-4,4,HALF])if(Math.abs(x)===HALF||Math.abs(z)===HALF)beam.push([x,0,z,1,0]);
    props(this.scene,'barn','post',beam);
    for(const [x,z] of [[-7,-8],[7,8],[0,3]]){const l=new THREE.PointLight('#ffb65c',30,14,1.6);l.position.set(x,4,z);this.scene.add(l);const o=prim(new THREE.OctahedronGeometry(.22),'#ffd27a',{emissive:3,shadow:false});o.position.copy(l.position);this.scene.add(o)}
    props(this.scene,'barn','crate',COVER.map(([x,z],i)=>[x,0,z,1.25,i*.3]));
    for(const [x,z] of COVER)this.solid(x,z,.75,null);
    props(this.scene,'barn','crate',COVER.filter((_,i)=>i%3===0).map(([x,z])=>[x,1.4,z,.8,.6]));
    this.tracers=[];
    this.actors.forEach((a,i)=>{this.spawn(a,i/this.actors.length);a.kills=0});
    const me=this.actors.filter(a=>a.p.kind==='human'&&a.p.seat!=null);
    this.me=me.length===1?me[0]:null;
    if(this.me){setAim(true);this.cross=textSprite('+','#ffffff',.6);this.scene.add(this.cross)}
  }
  spawn(a,k){const g=k*6.283;a.pos.set(Math.cos(g)*9.5,0,Math.sin(g)*9.5);a.vel.set(0,0,0);a.head=Math.atan2(-a.pos.x,-a.pos.z);a.yaw=a.head;a.toon.root.rotation.y=a.head;a.hp=100;a.invul=1.2;a.down=0}
  control(a,x,z,dt){
    if(this.stage0==='intro'||this.done||a.down>0){a.face=a.head;return[0,0]}
    a.head=wrap(a.head-x*2.8*dt);a.face=a.head;
    const f=-z*(z>0?.6:.9);return[Math.sin(a.head)*f,Math.cos(a.head)*f];
  }
  blocked(x0,z0,x1,z1){
    for(const s of this.solids){const dx=x1-x0,dz=z1-z0,k=clamp(((s.x-x0)*dx+(s.z-z0)*dz)/(dx*dx+dz*dz||1),0,1);if(Math.hypot(x0+dx*k-s.x,z0+dz*k-s.z)<s.r*.85)return k}
    return null;
  }
  onAction(a){
    if(a.down>0)return;
    a.cool=.45;a.toon.squash(-1.5);sfx('whoosh');
    const fx=Math.sin(a.head),fz=Math.cos(a.head);
    let hit=null,best=1e9;
    for(const o of this.alive){
      if(o===a||o.down>0)continue;
      const dx=o.pos.x-a.pos.x,dz=o.pos.z-a.pos.z,d=Math.hypot(dx,dz),along=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);
      if(along>0&&side<.7+d*.04&&d<best&&this.blocked(a.pos.x,a.pos.z,o.pos.x,o.pos.z)==null){best=d;hit=o}
    }
    let len=hit?best:22;if(!hit){const k=this.blocked(a.pos.x,a.pos.z,a.pos.x+fx*len,a.pos.z+fz*len);if(k!=null)len*=k}
    const tx=hit?hit.pos.x:a.pos.x+fx*len,tz=hit?hit.pos.z:a.pos.z+fz*len,l=Math.hypot(tx-a.pos.x,tz-a.pos.z);
    const m=prim(new THREE.BoxGeometry(.07,.07,l),a.p.color,{emissive:3,shadow:false});m.position.set((a.pos.x+tx)/2,1.1,(a.pos.z+tz)/2);m.rotation.y=Math.atan2(tx-a.pos.x,tz-a.pos.z);this.scene.add(m);this.tracers.push({m,t:.09});
    this.fx.burst(new V(a.pos.x+fx*.8,1.2,a.pos.z+fz*.8),['#ffe9a0'],5,2,2,.5);
    if(!hit||hit.invul>0)return;
    hit.hp-=34;hit.toon.hit();this.fx.burst(hit.pos.clone().setY(1.2),['#ff3b3b','#ffd0d0'],14,4,4,.8);sfx('hit');
    if(hit.hp<=0){
      a.score+=100;hit.down=2.2;hit.toon.mode='defeat';hit.invul=0;sfx('die');
      this.say(`${a.p.name} tok ${hit.p.name}`,a.p.color,hit.pos.clone().setY(2.8),.8);
    }
  }
  rules(dt){
    for(const a of this.actors){
      a.pos.x=clamp(a.pos.x,-HALF,HALF);a.pos.z=clamp(a.pos.z,-HALF,HALF);
      if(a.down>0){a.down-=dt;if(a.down<=0){a.toon.mode='idle';this.spawn(a,this.rand())}}
    }
    for(let i=this.tracers.length-1;i>=0;i--){const t=this.tracers[i];if((t.t-=dt)<=0){t.m.removeFromParent();t.m.geometry.dispose();t.m.material.dispose();this.tracers.splice(i,1)}}
  }
  bot(a){
    a.noise=0;a.think=.05;
    if(a.down>0)return;
    const foes=this.alive.filter(o=>o!==a&&o.down<=0);if(!foes.length){a.wish.x=a.wish.z=0;return}
    const t=foes.reduce((m,o)=>a.pos.distanceToSquared(o.pos)<a.pos.distanceToSquared(m.pos)?o:m);
    const d=a.pos.distanceTo(t.pos),clear=this.blocked(a.pos.x,a.pos.z,t.pos.x,t.pos.z)==null;
    let turn=wrap(Math.atan2(t.pos.x-a.pos.x,t.pos.z-a.pos.z)-a.head);
    if(!clear)turn=wrap(turn+(a.i%2?1:-1)*.9);
    a.wish.x=clamp(-turn*2.5,-1,1);a.wish.z=d>5||!clear?-1:0;
    if(clear&&Math.abs(turn)<.16&&Math.random()<.05+this.skill*.12)a.wish.act=true;
  }
  view(dt){
    const a=this.me;
    if(!a||this.done||this.camera.aspect<.7)return super.view(dt);
    const fx=Math.sin(a.head),fz=Math.cos(a.head),rx=-fz,rz=fx,k=1-Math.exp(-9*dt);
    this.camPos.lerp(new V(a.pos.x-fx*4.6+rx*1.1,3.4,a.pos.z-fz*4.6+rz*1.1),k);
    this.camAt.lerp(new V(a.pos.x+fx*6+rx*.5,1,a.pos.z+fz*6+rz*.5),k);
    this.camera.position.copy(this.camPos);this.camera.lookAt(this.camAt);this.shake.apply(this.camera,dt);this.st.follow(a.pos);
    this.cross.position.set(a.pos.x+fx*7,1.15,a.pos.z+fz*7);a.tag.visible=false;
  }
  camTarget(){return{at:new V(0,0,0),off:new V(0,23,15)}}
  rank(a){return a.score}
  describe(a){return `${a.score} poeng`}
  dispose(){setAim(false);if(this.cross)disposeSprite(this.cross);super.dispose()}
}

/* Paint battle on a floating stone square. */
const SIZE=16,N=48;
export class Malekamp extends MiniGame{
  static id='paint';static title='Malekampen';static goal='Mal mest mulig av banen!';static controls='Løp for å male. Handling lager stor klatt. Ta stjernen for bred pensel.';static time=45;
  build(){
    this.arena('space',{floor:-14,r:16});
    this.platform(0,0,0,SIZE,SIZE,'#b9a27c',{h:2.4,trim:'#e8d9b8'});
    const c=document.createElement('canvas');c.width=c.height=N*10;this.ctx=c.getContext('2d');
    this.ctx.fillStyle='#b9a27c';this.ctx.fillRect(0,0,c.width,c.height);
    for(let i=0;i<900;i++){this.ctx.fillStyle=i%2?'#a8916c':'#c8b38e';this.ctx.fillRect(Math.random()*480,Math.random()*480,7,7)}
    this.tex=new THREE.CanvasTexture(c);this.tex.colorSpace=THREE.SRGBColorSpace;
    const top=new THREE.Mesh(new THREE.PlaneGeometry(SIZE,SIZE),new THREE.MeshStandardMaterial({map:this.tex,roughness:.75,envMapIntensity:.2}));top.rotation.x=-Math.PI/2;top.position.y=.02;top.receiveShadow=true;top.userData.own=true;this.scene.add(top);
    const wall=[];for(let i=-SIZE/2;i<=SIZE/2;i+=1.14)wall.push([i,0,-SIZE/2-.45,.7,0],[i,0,SIZE/2+.45,.7,0],[-SIZE/2-.45,0,i,.7,0],[SIZE/2+.45,0,i,.7,0]);
    props(this.scene,'space','pebble',wall.map(([x,y,z])=>[x,0,z,2.4,x+z]));
    this.actors.forEach((a,i)=>{const g=(i+.5)/this.actors.length*6.283;a.pos.set(Math.cos(g)*6,0,Math.sin(g)*6);
      const l=prim(new THREE.BoxGeometry(1.7,.3,1.7),a.p.color,{emissive:.9});l.position.set(Math.sign(Math.cos(g))*(SIZE/2+1.6),.1,Math.sin(g)*6);this.scene.add(l)});
    this.own=new Int8Array(N*N).fill(-1);this.count=this.actors.map(()=>0);this.star=null;this.next=7;
  }
  stamp(a,r){
    const cell=SIZE/N,cx=(a.pos.x+SIZE/2)/cell,cz=(a.pos.z+SIZE/2)/cell,rc=r/cell;let changed=false;
    for(let i=Math.max(0,Math.floor(cx-rc));i<=Math.min(N-1,Math.ceil(cx+rc));i++)for(let j=Math.max(0,Math.floor(cz-rc));j<=Math.min(N-1,Math.ceil(cz+rc));j++){
      const k=j*N+i;if(this.own[k]===a.i||(i+.5-cx)**2+(j+.5-cz)**2>rc*rc)continue;
      if(this.own[k]>=0)this.count[this.own[k]]--;this.own[k]=a.i;this.count[a.i]++;changed=true;
      this.ctx.fillStyle=a.p.color;this.ctx.beginPath();this.ctx.arc((i+.5)*10,(j+.5)*10,7.4,0,7);this.ctx.fill();
    }
    if(changed)this.tex.needsUpdate=true;
  }
  onAction(a){a.cool=4;this.stamp(a,2.1);sfx('rakfisk');this.fx.burst(a.pos.clone().setY(.5),[a.p.color,'#fff'],36,6,5,1.1);a.toon.squash(-4)}
  rules(dt){
    const lim=SIZE/2-.35;
    for(const a of this.actors){a.pos.x=clamp(a.pos.x,-lim,lim);a.pos.z=clamp(a.pos.z,-lim,lim);a.wide=Math.max(0,(a.wide||0)-dt);
      if(a.pos.y<.25&&a.stun<=0)this.stamp(a,a.wide>0?1.3:.62);a.score=this.count[a.i]}
    this.next-=dt;
    if(!this.star&&this.next<=0){this.star=prim(new THREE.OctahedronGeometry(.55),'#ffe24a',{emissive:2});this.star.position.set((this.rand()-.5)*12,.9,(this.rand()-.5)*12);this.scene.add(this.star)}
    if(this.star){this.star.rotation.y+=dt*3;const p=this.star.position,a=this.alive.find(o=>Math.hypot(o.pos.x-p.x,o.pos.z-p.z)<.9);
      if(a){a.wide=6;a.boost=3;sfx('goblet');this.say('BRED PENSEL!',a.p.color,a.pos.clone().setY(2.6),.8);this.star.removeFromParent();this.star=null;this.next=8}}
  }
  onTouch(a,b){const dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,d=Math.hypot(dx,dz)||1;a.vel.x-=dx/d*2;a.vel.z-=dz/d*2;b.vel.x+=dx/d*2;b.vel.z+=dz/d*2}
  bot(a){
    if(this.star){this.steer(a,this.star.position.x,this.star.position.z,0);return}
    if(!a.goal||a.pos.distanceTo(a.goal)<1||Math.random()<.03){
      let best=null,s=-1e9;
      for(let n=0;n<14;n++){const x=(Math.random()-.5)*14.5,z=(Math.random()-.5)*14.5,i=Math.floor((x+8)/16*N),j=Math.floor((z+8)/16*N),o=this.own[j*N+i];
        const v=(o===a.i?0:o<0?5:7)-Math.hypot(x-a.pos.x,z-a.pos.z)*.45;if(v>s){s=v;best=new V(x,0,z)}}
      a.goal=best;
    }
    this.steer(a,a.goal.x,a.goal.z,.3);
    if(a.cool<=0&&Math.random()<this.skill*.06)a.wish.act=true;
  }
  camTarget(){return{at:new V(0,0,.4),off:new V(0,19,12.5)}}
  rank(a){return this.count[a.i]}
  tally(a){return `${Math.round(this.count[a.i]/(N*N)*100)}%`}
  describe(a){return `${this.tally(a)} malt`}
  dispose(){this.tex.dispose();super.dispose()}
}

/* Crate maze with bombs and power-ups. */
const W=13,H=11,C=1.35,DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
const POW=[['#ff5a3c','+1 BOMBE'],['#ffd23c','STØRRE SMELL'],['#4fd0ff','FART']];
export class Bombekrig extends MiniGame{
  static id='boxes';static title='Bombekrigen';static goal='Spreng kassene og ta ut de andre!';static controls='Handling legger bombe. Plukk opp kraftene i kassene.';static time=80;
  build(){
    this.arena('cave',{floor:-5,r:15});this.noJump=true;
    const w=W*C,h=H*C;
    this.platform(0,0,0,w+.4,h+.4,'#4d6b46',{h:1.4,trim:'#8fe06a'});
    this.grid=new Array(W*H).fill(0);this.meshes=new Map();this.bombs=new Map();this.items=new Map();this.flames=[];
    const rocks=[],spawn=[[0,0],[W-1,H-1],[W-1,0],[0,H-1],[6,0],[6,H-1],[0,5],[W-1,5]];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const wx=this.wx(x),wz=this.wz(y);
      if(x%2&&y%2){this.grid[y*W+x]=2;rocks.push([wx,0,wz,.78,x+y]);this.solid(wx,wz,.6,null)}
      else if(!spawn.some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<=1)&&this.rand()<.72){
        this.grid[y*W+x]=1;const m=prim(new THREE.BoxGeometry(1.1,1.1,1.1),'#9a6a38');m.position.set(wx,.55,wz);
        const band=prim(new THREE.BoxGeometry(1.18,.16,1.18),'#4e2f1f');m.add(band);this.scene.add(m);
        this.meshes.set(y*W+x,{m,s:this.solid(wx,wz,.6,m)});
      }
    }
    props(this.scene,'cave','rock',rocks);
    for(let x=-1;x<=W;x+=2)for(const y of [-1,H]){const t=prim(new THREE.OctahedronGeometry(.2),'#ffb02e',{emissive:3,shadow:false});t.position.set(this.wx(x),1,this.wz(y));this.scene.add(t)}
    ring(this.scene,'cave','grass',40,10.5,13,-.2,1,2);
    this.actors.forEach((a,i)=>{const [x,y]=spawn[i%8];a.pos.set(this.wx(x),0,this.wz(y));a.max=1;a.range=2;a.laid=0;a.fast=0});
  }
  wx(x){return(x-(W-1)/2)*C}
  wz(y){return(y-(H-1)/2)*C}
  cell(a){return[clamp(Math.round(a.pos.x/C+(W-1)/2),0,W-1),clamp(Math.round(a.pos.z/C+(H-1)/2),0,H-1)]}
  onAction(a){
    const [x,y]=this.cell(a),k=y*W+x;
    if(this.bombs.has(k)||a.laid>=a.max||this.grid[k])return;
    const m=new THREE.Group(),body=prim(new THREE.IcosahedronGeometry(.45,1),'#23181c',{flat:true}),spark=prim(new THREE.OctahedronGeometry(.16),a.p.color,{emissive:3,shadow:false});
    spark.position.y=.58;m.add(body,spark);m.position.set(this.wx(x),.45,this.wz(y));this.scene.add(m);
    this.bombs.set(k,{x,y,m,t:2.3,range:a.range,from:a});a.laid++;a.cool=.25;sfx('click');
  }
  /** Cells a blast from (x,y) reaches. */
  reach(x,y,range){
    const out=[y*W+x];
    for(const [dx,dy] of DIRS)for(let i=1;i<=range;i++){const X=x+dx*i,Y=y+dy*i;if(X<0||Y<0||X>=W||Y>=H||this.grid[Y*W+X]===2)break;out.push(Y*W+X);if(this.grid[Y*W+X]===1)break}
    return out;
  }
  blow(k){
    const b=this.bombs.get(k);if(!b)return;
    this.bombs.delete(k);b.m.removeFromParent();b.from.laid--;sfx('boom');this.shake.add(.4);
    for(const c of this.reach(b.x,b.y,b.range)){
      const x=c%W,y=Math.floor(c/W),p=new V(this.wx(x),.6,this.wz(y));
      const f=prim(new THREE.BoxGeometry(C*.85,.7,C*.85),'#ff8a1a',{emissive:2.6,shadow:false});f.position.copy(p);this.scene.add(f);
      this.flames.push({m:f,c,t:.45,from:b.from});this.fx.burst(p,['#ffb02e','#ffe24a','#ff4f2a'],6,3,4,.9);
      if(this.grid[c]===1){
        this.grid[c]=0;const o=this.meshes.get(c);o.m.removeFromParent();o.s.on=false;b.from.score+=10;
        this.fx.burst(p,['#9a6a38','#4e2f1f'],18,4,6,1.3);
        if(this.rand()<.38){const kind=Math.floor(this.rand()*3),m=prim(new THREE.OctahedronGeometry(.36),POW[kind][0],{emissive:1.8});m.position.set(p.x,.55,p.z);this.scene.add(m);this.items.set(c,{m,kind,safe:.5})}
      }
      if(this.bombs.has(c))this.blow(c);
    }
  }
  rules(dt){
    const lx=this.wx(W-1)+.2,lz=this.wz(H-1)+.2;
    for(const a of this.actors){a.pos.x=clamp(a.pos.x,-lx,lx);a.pos.z=clamp(a.pos.z,-lz,lz);if(a.fast)a.boost=0,a.pos.x+=a.input.x*dt*a.fast,a.pos.z+=a.input.z*dt*a.fast}
    for(const [k,b] of [...this.bombs]){b.t-=dt;const s=1+Math.sin(this.t*(8+(2.3-b.t)*8))*.1;b.m.scale.setScalar(s);if(b.t<=0)this.blow(k)}
    for(let i=this.flames.length-1;i>=0;i--){
      const f=this.flames[i];f.t-=dt;f.m.scale.setScalar(Math.max(.1,f.t/.45));
      for(const a of this.alive){const [x,y]=this.cell(a);if(y*W+x===f.c){if(f.from!==a)f.from.score+=100;this.eliminate(a,'BOOM!')}}
      if(f.t<=0){f.m.removeFromParent();f.m.geometry.dispose();f.m.material.dispose();this.flames.splice(i,1)}
    }
    for(const [k,it] of this.items){
      it.m.rotation.y+=dt*3;it.safe-=dt;if(it.safe>0)continue;
      const a=this.alive.find(o=>Math.hypot(o.pos.x-it.m.position.x,o.pos.z-it.m.position.z)<.75);if(!a)continue;
      if(it.kind===0)a.max++;else if(it.kind===1)a.range++;else a.fast=Math.min(2.4,a.fast+1.2);
      sfx('key');this.say(POW[it.kind][1],a.p.color,a.pos.clone().setY(2.4),.7);it.m.removeFromParent();this.items.delete(k);
    }
  }
  /** Breadth-first walk over free cells; returns the first step towards the nearest cell matching goal. */
  path(start,goal,avoid){
    const q=[[start,null]],seen=new Set([start]);
    while(q.length){
      const [c,first]=q.shift();if(goal(c))return first??c;
      const x=c%W,y=Math.floor(c/W);
      for(const [dx,dy] of DIRS){const X=x+dx,Y=y+dy,n=Y*W+X;if(X<0||Y<0||X>=W||Y>=H||seen.has(n)||this.grid[n]||this.bombs.has(n)||avoid?.has(n))continue;seen.add(n);q.push([n,first??n])}
    }
    return null;
  }
  bot(a){
    a.noise=0;a.think=.06;
    const [x,y]=this.cell(a),here=y*W+x,danger=new Set(this.flames.map(f=>f.c));
    for(const b of this.bombs.values())for(const c of this.reach(b.x,b.y,b.range))danger.add(c);
    let next;
    if(danger.has(here))next=this.path(here,c=>!danger.has(c));
    else{
      const foes=new Set(this.alive.filter(o=>o!==a).map(o=>{const [i,j]=this.cell(o);return j*W+i}));
      const worth=c=>this.items.has(c)||this.reach(c%W,Math.floor(c/W),a.range).some(k=>this.grid[k]===1||foes.has(k));
      if(!this.items.has(here)&&worth(here)&&a.laid<a.max&&a.cool<=0){
        const blast=new Set([...danger,...this.reach(x,y,a.range)]);
        if(this.path(here,c=>!blast.has(c))!=null&&Math.random()<.25+this.skill*.5){a.wish.act=true}
      }
      next=this.path(here,c=>c!==here&&worth(c),danger)??this.path(here,c=>this.items.has(c),danger)??here;
    }
    if(next==null)next=here;
    this.steer(a,this.wx(next%W),this.wz(Math.floor(next/W)),.12);
  }
  isOver(){return this.lastStanding(80)}
  camTarget(){return{at:new V(0,0,.6),off:new V(0,18.5,10)}}
  tally(a){return a.score}
  describe(a){return `${a.alive?'Overlevde':'Ute'} · ${a.score} poeng`}
}
