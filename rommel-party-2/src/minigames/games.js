import {Smelteverket} from './forge.js?v=forge18';
import {Roofs} from './roofs.js?v=forge18';
import {Prism} from './prism.js?v=forge18';
import {FEATURE} from './feature.js';
import {NIGHT} from './night.js';
import {Fyrvakt,Myntkupp} from './summit.js';
// The first five Rømmel Party 2 minigames.
import {MiniGame,V,clamp} from './engine.js';
import {THREE,outline,model,hero,prim,popText,disposeSprite,textSprite} from '../gfx.js';
import {ring} from '../scenery.js';
import {Lysormene,Lavaringen} from './extra.js';
import {Skytestuen,Malekamp,Bombekrig} from './party.js';
import {sfx} from '../audio.js';

/* 1 · Racing: sprint over gaps, moving rafts, boost pads and swinging hammers. */
class Hammerloypa extends MiniGame{
  static id='hammer';static title='Hammerløypa';static goal='Førstemann i mål!';static controls='Hopp over hull. Handling gir luftstøt. Flagg lader det opp.';static time=75;
  build(){
    this.arena('lava',{floor:-5,r:40});
    const cols=['#8a5b3f','#a06a45','#75503e','#96613c','#84584a'];
    const P=(z,d,c,w=9,x=0,o)=>this.platform(x,0,z,w,d,cols[c%5],o);
    P(3,9,0);P(-6,7,1);                                  // start, hammer 1
    P(-13.5,5,2,4.1,0,{move:(q,t)=>q.x=Math.sin(t*1.1)*2.1});   // raft
    P(-21,7,3);                                           // hammer 2
    P(-28.4,5,4,3,-2.2);P(-28.4,5,4,3,2.2);           // split lanes
    P(-36,7,0);                                           // hammer 3
    P(-43.2,4.6,2,4.1,0,{move:(q,t)=>q.x=Math.sin(t*1.4+2)*2.3});
    P(-51,8,1);P(-62,11,3);                               // goal
    this.pads=[[0,-2.9],[-1.8,-33.2],[1.8,-48]];
    for(const [x,z] of this.pads){const m=prim(new THREE.BoxGeometry(1.6,.08,1.2),'#6ffff0',{emissive:1.4,shadow:false});m.position.set(x,.05,z);this.scene.add(m)}
    this.hammers=[[-6,0,1.7],[-21,2,2],[-36,4,2.3],[-51,1,2.1]].map(([z,ph,sp])=>{
      const g=new THREE.Group();g.position.set(0,3.6,z);const m=outline(model('p_hammer',1.25));g.add(m);this.scene.add(g);
      for(const s of [-5.3,5.3]){const post=prim(new THREE.CylinderGeometry(.22,.3,8,10),'#8a5a34');post.position.set(s,0,z);this.scene.add(post)}
      const bar=prim(new THREE.BoxGeometry(11,.35,.35),'#8a5a34');bar.position.set(0,3.9,z);this.scene.add(bar);
      return{g,z,ph,sp,x:0,y:0};
    });
    this.checks=[3,-21,-36,-51];
    for(const z of this.checks.slice(1))this.prop('p_flag',-3.2,0,z+2.6,1.4);
    for(const x of [-3,-1.5,0,1.5,3])this.prop('p_flag',x,0,-64,1.6);
    this.prop('p_goblet',0,0,-66,1.6);
    this.goal=-60;
    for(let i=0;i<18;i++)for(let row=0;row<2;row++){
      const mark=prim(new THREE.BoxGeometry(.5,.04,.45),(i+row)%2?'#ffefc1':'#30293a',{shadow:false});
      mark.position.set(i*.5-4.25,.02,this.goal+.225-row*.45);this.scene.add(mark);
    }
    this.actors.forEach((a,i)=>{a.pos.set((i-(this.actors.length-1)/2)*1.11,0,3.6);a.check=0;a.yaw=Math.PI;a.toon.root.rotation.y=Math.PI});
  }
  onAction(a){
    if(a.finished)return;
    a.cool=2.8;a.vel.z=-13;a.vel.y=Math.max(a.vel.y,3.2);a.stun=.19;a.grounded=false;
    this.fx.burst(a.pos.clone(),[a.p.color,'#aaffff'],18,4,4);sfx('whoosh')
  }
  tally(a){return a.finished?'MÅL':Math.max(0,Math.ceil(a.pos.z-this.goal))+' m'}
  onFall(a){const z=this.checks[a.check];a.pos.set((a.i%4-1.5)*1.65,3,z+.9+Math.floor(a.i/4)*1.3);a.vel.set(0,0,0);a.invul=1.4;sfx('die');this.say('PLASK!','#8fe3ff',new V(a.pos.x,1,z),.8)}
  rules(){
    for(const h of this.hammers){
      const ang=Math.sin(this.t*h.sp+h.ph)*1.15;h.g.rotation.z=ang;
      h.x=Math.sin(ang)*2.95;h.y=3.6-Math.cos(ang)*2.95;
      for(const a of this.alive){
        if(a.finished||a.invul>0||a.stun>0)continue;
        if(Math.abs(a.pos.z-h.z)<.85&&Math.abs(a.pos.x-h.x)<1.05&&Math.abs(a.pos.y+.7-h.y)<1.3){
          const dir=Math.sign(Math.cos(this.t*h.sp+h.ph))||1;this.knock(a,dir*11,2,7,.7);
        }
      }
    }
    for(const a of this.alive){
      for(let i=a.check+1;i<this.checks.length;i++)if(a.pos.z<this.checks[i]+2&&a.grounded){
        a.check=i;a.cool=0;
        this.fx.burst(a.pos.clone(),[a.p.color,'#7dffef'],12,3,3);
        if(a.p.seat!=null){this.say('KLAR!',a.p.color,a.pos.clone().setY(2),.65);sfx('key')}
      }
      for(const [x,z] of this.pads)if(a.grounded&&Math.abs(a.pos.x-x)<1&&Math.abs(a.pos.z-z)<.9&&!a.boost){a.boost=1.1;sfx('rocket')}
      if(!a.finished&&a.pos.z<this.goal&&a.grounded){a.finished=this.t;this.firstAt??=this.t;a.toon.mode='victory';sfx('key');this.say(`${a.p.name} I MÅL!`,a.p.color,a.pos.clone().setY(2.6),.8)}
    }
  }
  bot(a){
    if(a.finished){a.wish.x=a.wish.z=0;return}
    let tx=clamp(a.pos.x,-2,2)*.6,go=true;
    const next=this.platforms.filter(p=>p.z<a.pos.z-1&&p.z+p.d/2<=a.pos.z+.2).sort((p,q)=>q.z-p.z)[0];
    const here=a.standing;
    if(next){
      tx=next.w<4.5?next.x+(a.i%3-1)*.52:next.x+(a.i%4-1.5)*1.4;
      if(next.w<3.5){const lanes=this.platforms.filter(p=>p.z===next.z);tx=(lanes[a.i%lanes.length]||next).x}
    }
    if(here){
      const edge=here.z-here.d/2;
      if(a.pos.z-edge<1.3&&next&&edge-(next.z+next.d/2)>.4){
        const ahead=Math.abs(next.x-a.pos.x)<next.w/2+(next.move?-.25:.4);
        if(!ahead&&next.move){go=a.pos.z-edge>1;tx=next.x}
        else if(a.pos.z-edge<.55+(1-this.skill)*.9)a.wish.jump=true;
      }
    }
    // wait for the hammer to swing clear
    for(const h of this.hammers){
      const dz=a.pos.z-h.z;
      if(dz>.9&&dz<2.4){const later=Math.sin((this.t+.3)*h.sp+h.ph)*1.15;if(Math.abs(Math.sin(later)*2.95-a.pos.x)<1.7&&Math.random()<this.skill+.2)go=false}
    }
    if(!a.grounded)go=true;
    const dx=tx-a.pos.x,len=Math.hypot(dx,2);a.wish.x=go?dx/len:dx*.3;a.wish.z=go?-2/len:0;
  }
  camTarget(){
    const racing=this.alive.filter(a=>!a.finished),humans=racing.filter(a=>a.p.kind==='human'),list=humans.length?humans:racing;
    let front=1e9,back=-1e9;for(const a of list){front=Math.min(front,a.pos.z);back=Math.max(back,a.pos.z)}
    if(!list.length){front=back=this.goal}
    const span=back-front,z=(front+back)/2+span*.12;
    return{at:new V(0,0,z-2.1),off:new V(0,14+span*1.59,11+span*.48)};
  }
  isOver(){
    const humans=this.actors.filter(a=>a.p.kind==='human');
    return this.t>=75||this.actors.every(a=>a.finished)||(this.firstAt&&this.t-this.firstAt>10)||(humans.length>0&&humans.every(a=>a.finished));
  }
  rank(a){return a.finished?1e6-a.finished:-a.pos.z}
  describe(a){return a.finished?`${a.finished.toFixed(1)} s`:`${Math.max(0,Math.round(a.pos.z-this.goal))} m igjen`}
}

/* 2 · Arena: roll as a giant snowball and ram the others off the shrinking floe. */
class Snoballkrigen extends MiniGame{
  static id='snow';static title='Snøkulerull';static goal='Tre liv på isen. Dytt rivalene over kanten!';static controls='Styr og trykk handling for turbo. Turkise ringer lader den straks.';static time=60;
  build(){
    this.arena('ice',{floor:-6,r:17});this.friction=2.1;
    this.streams=[-1,1].map(sign=>{
     const m=prim(new THREE.TorusGeometry(.96,.09,8,32),'#64fff3',{emissive:1});m.rotation.x=Math.PI/2;
     this.scene.add(m);return m
    });
    ring(this.scene,'ice','pine',60,19,30,0,.8,1.8);ring(this.scene,'ice','mesa',22,21,27,-6,1.5,1.9);
    this.floe=this.platform(0,0,0,23,23,'#4f86b4',{round:true,h:1,trim:'#e4f2ff'});this.rockSkirt=this.skirt(11.5,6);
    this.actors.forEach((a,i)=>{const g=i/this.actors.length*6.283;a.lives=3;a.pos.set(Math.cos(g)*8,0,Math.sin(g)*8);a.yaw=Math.atan2(-a.pos.x,-a.pos.z);a.toon.root.rotation.y=a.yaw;
      a.ball=prim(new THREE.IcosahedronGeometry(.82,1),'#c3d4e6',{flat:true,rough:.9});this.scene.add(a.ball);
      if(a.p.seat!=null){
        const arrow=a.pointer=new THREE.Group();
        for(const sign of [-1,1]){
          const bar=prim(new THREE.BoxGeometry(.16,.09,.76),'#7cfff1',{emissive:.65});
          bar.position.set(sign*.24,0,1.53);bar.rotation.y=-sign*.78;arrow.add(bar);
        }
        this.scene.add(arrow);
      }
    });
  }
  onAction(a){
    const {x,z}=a.input;
    if(Math.hypot(x,z)>.2)a.yaw=Math.atan2(x,z);
    a.cool=1.6;a.vel.x+=Math.sin(a.yaw)*11;a.vel.z+=Math.cos(a.yaw)*11;a.toon.squash(-4);sfx('whoosh');this.fx.burst(a.pos.clone().setY(a.pos.y+.4),['#fff','#cdefff'],16,3,3,.9)}
  onTouch(a,b){
    const dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,d=Math.hypot(dx,dz)||1,nx=dx/d,nz=dz/d,hit=(a.vel.x-b.vel.x)*nx+(a.vel.z-b.vel.z)*nz;
    if(hit<=.5||a.invul>0||b.invul>0)return;
    const sa=a.vel.x*nx+a.vel.z*nz,sb=-(b.vel.x*nx+b.vel.z*nz);
    // An even head-on charge should bounce both players, independent of seat order.
    if(Math.abs(sa-sb)<.65){
      const recoil=hit*.94;
      a.vel.x-=nx*recoil;a.vel.z-=nz*recoil;b.vel.x+=nx*recoil;b.vel.z+=nz*recoil;
      if(hit>6){
        for(const player of [a,b]){player.stun=.16;player.last=player===a?b:a;player.hitTime=this.t}
        this.fx.burst(a.pos.clone().lerp(b.pos,.5).setY(1),['#fff','#6cffff'],18,4,5);sfx('hit')
      }
      return;
    }
    const win=sa>=sb?a:b,lose=win===a?b:a,dir=win===a?1:-1;
    lose.vel.x+=nx*dir*hit*1.25;lose.vel.z+=nz*dir*hit*1.25;win.vel.x-=nx*dir*hit*.45;win.vel.z-=nz*dir*hit*.45;
    if(hit>6){lose.stun=.3;lose.vel.y=3.5;lose.grounded=false;lose.last=win;lose.hitTime=this.t;this.shake.add(.3);sfx('hit');this.fx.burst(lose.pos.clone().setY(1),['#fff','#cdefff'],24,5,5)}
  }
  onFall(a){
    if(a.last&&this.t-a.hitTime<3)a.last.score++;
    if(--a.lives<=0){this.eliminate(a,'PLASK!');return}
    a.last=null;a.vel.set(0,0,0);a.pos.set(2*Math.cos(a.i*2.4),2,2*Math.sin(a.i*2.4));
    a.invul=1.15;a.stun=a.boost=a.cool=0;
    this.say(a.lives+' LIV',a.p.color,a.pos.clone(),.78);sfx('shield');
  }
  rank(a){return a.alive?1e6+a.lives*1000+a.score:super.rank(a)}
  tally(a){return '♥ '+a.lives+' · '+a.score}
  rules(dt){
    this.streams.forEach((m,i)=>{
      const theta=this.t*.89+i*Math.PI,r=this.floe.w*.32;
      m.position.set(r*Math.sin(theta),.12,r*Math.cos(theta));
      for(const a of this.alive)if(a.pos.distanceTo(m.position)<1&&!a.boost&&this.t>=(a.iceTime||0)){
        a.boost=1.3;a.iceTime=this.t+2;a.cool=0;sfx('key');this.fx.burst(a.pos.clone(),['#6cffff'],10,3,4)
      }
    });
    const shrink=clamp((this.t-8)/45,0,1),d=23-shrink*16;this.floe.w=this.floe.d=d;this.floe.mesh.scale.set(d/23,1,d/23);this.rockSkirt.scale.set(d/23,1,d/23);
  }
  view(dt){
    super.view(dt);
    this.fx.burst(new V((Math.random()-.5)*26,9,(Math.random()-.5)*20),['#ffffff'],1,.6,.2,.45);
    for(const a of this.actors){const b=a.ball;if(!b)continue;if(a.pointer){
      a.pointer.visible=a.alive&&a.cool<=0&&a.stun<=0;
      a.pointer.position.set(a.pos.x,Math.max(.16,a.pos.y+.16),a.pos.z);
      a.pointer.rotation.y=a.yaw;
    }
    b.visible=a.alive;if(!a.alive)continue;b.position.set(a.pos.x,a.pos.y+.55,a.pos.z);b.rotation.x+=a.vel.z*dt*1.2;b.rotation.z-=a.vel.x*dt*1.2;a.tag.position.y=a.pos.y+2.9}
  }
  bot(a){
    const foes=this.alive.filter(o=>o!==a);if(!foes.length)return;
    const t=foes.reduce((m,o)=>a.pos.distanceToSquared(o.pos)<a.pos.distanceToSquared(m.pos)?o:m);
    const r=Math.hypot(a.pos.x,a.pos.z),edge=this.floe.w/2;
    const outward=(a.pos.x*a.vel.x+a.pos.z*a.vel.z)/(r||1);
    if(r>edge-1.5-Math.max(0,outward)*.22){
      this.steer(a,0,0);
      if(outward>4&&r>edge-1&&a.cool<=0&&Math.random()<this.skill)a.wish.act=true;
      return;
    }
    this.steer(a,t.pos.x,t.pos.z,0);
    if(a.pos.distanceTo(t.pos)<4&&a.cool<=0&&Math.random()<this.skill*.35){a.yaw=Math.atan2(t.pos.x-a.pos.x,t.pos.z-a.pos.z);a.wish.act=true}
  }
  isOver(){return this.lastStanding(60)}
  camTarget(){return{at:new V(0,0,.5),off:new V(0,29,15).multiplyScalar(.54+.46*this.floe.w/23)}}
  describe(a){return `${a.lives} liv · ${a.score} utdytt`}
}

/* 3 · Memory: remember where the colours are before they vanish. */
const SYMBOLS=[['#e8274a','RØD','Trekant'],['#1f7fe0','BLÅ','Firkant'],['#2fae3a','GRØNN','Sekskant'],['#f5bd00','GUL','Sirkel']];
class Flisminnet extends MiniGame{
  static id='memory';static title='Flisminnet';static goal='Husk fargene – stå riktig når gulvet faller!';static controls='Feil flis faller ned. Dytt med handling.';static time=75;
  build(){
    this.arena('lava',{floor:-5,r:16});
    this.tiles=[];for(let i=0;i<5;i++)for(let j=0;j<5;j++){const P=this.platform((i-2)*3.35,0,(j-2)*3.35,3.2,3.2,'#8f7a6a');P.col=0;
    P.icon=prim(new THREE.RingGeometry(.31,.53,3),'#fff2c9',{emissive:.34,shadow:false});P.icon.rotation.x=-Math.PI/2;P.icon.position.y=.35;P.icon.visible=false;P.mesh.add(P.icon);
    this.tiles.push(P)}
    this.actors.forEach((a,i)=>a.pos.set(((i%4)-2+(i%4>=2?1:0))*3.35,0,i<4?-3.35:3.35));
    this.round=0;this.phase='wait';this.left=1;
  }
  paint(show){
    for(const P of this.tiles){const s=SYMBOLS[P.col];P.icon.visible=show;
    if(show){P.icon.geometry.dispose();P.icon.geometry=new THREE.RingGeometry(.26,.56,[3,4,6,24][P.col])}
    P.mesh.material.color.set(show?s[0]:'#8f7a6a');P.mesh.material.emissive.set(show?s[0]:'#000');P.mesh.material.emissiveIntensity=show?.03:0}
  }
  rules(dt){
    this.fallTiles(dt);this.left-=dt;if(this.left>0)return;
    const speed=Math.max(.55,1-this.round*.08);
    if(this.phase==='wait'){
      // Six or seven of each colour, with a seeded shuffle shared by replays.
      this.round++;
      const bag=this.tiles.map((_,i)=>(i+this.round)%4);
      for(const P of this.tiles){
        P.on=true;P.mesh.visible=true;P.mesh.position.y=-.3;
        P.col=bag.splice(Math.floor(this.rand()*bag.length),1)[0];
      }
      this.paint(true);this.phase='show';this.left=3.6*speed;this.say('HUSK!','#fff');sfx('reveal');
    }else if(this.phase==='show'){
      this.paint(false);this.phase='hide';this.target=Math.floor(this.rand()*4);this.left=3.9*speed;
      const s=SYMBOLS[this.target];this.say(`${s[1]} · ${s[2]}`,s[0],null,2);sfx('countdown');
      this.bots=new Map();
    }else if(this.phase==='hide'){
      this.paint(true);this.phase='drop';this.left=1.6;for(const a of this.alive)if(a.standing?.col===this.target){a.score++;a.cool=0;this.fx.burst(a.pos.clone(),['#92ffbf'],7,3,2)}sfx('crash');this.shake.add(.5);
      for(const P of this.tiles)if(P.col!==this.target)P.on=false;
      for(const a of this.alive)if(a.standing&&!a.standing.on)a.grounded=false;
    }else{this.phase='wait';this.left=.7}
  }
  fallTiles(dt){if(this.phase==='drop')for(const P of this.tiles)if(!P.on){P.fall+=dt;P.mesh.position.y-=P.fall*14*dt}else P.fall=0;else for(const P of this.tiles)P.fall=0}
  onAction(a){
    a.cool=1;a.toon.squash(-3);sfx('whoosh');
    for(const o of this.alive)if(o!==a&&a.pos.distanceTo(o.pos)<1.6){const d=o.pos.clone().sub(a.pos).normalize();this.knock(o,d.x*8,d.z*8,3,.25)}
  }
  bot(a){
    if(this.phase==='wait'&&this.round>0){a.wish.x=a.wish.z=0;return}
    if(this.phase!=='hide'&&this.phase!=='drop'){const P=this.tiles[(a.i*7+this.round*3)%25];this.steer(a,P.x,P.z);return}
    let P=this.bots.get(a);
    if(!P){
      const good=this.tiles.filter(t=>t.col===this.target);
      const forget=Math.random()<(1-this.skill)*.3+Math.min(.25,this.round*.03);
      P=forget?this.tiles[Math.floor(Math.random()*25)]:good.reduce((m,t)=>(t.x-a.pos.x)**2+(t.z-a.pos.z)**2<(m.x-a.pos.x)**2+(m.z-a.pos.z)**2?t:m);
      this.bots.set(a,P);
    }
    this.steer(a,P.x+(a.i%2-.5)*.7,P.z+(a.i%3-1)*.6);
    if(a.cool<=0&&this.alive.some(o=>o!==a&&a.pos.distanceTo(o.pos)<1.55)&&Math.random()<this.skill*.25)a.wish.act=true;
  }
  isOver(){return this.lastStanding(75)}
  camTarget(){return{at:new V(0,0,0),off:new V(0,22.5,14)}}
}

/* 4 · Collection: grab the falling keys and shove them out of rivals. */
class Nokkelregnet extends MiniGame{
  static id='keys';static title='Nøkkelregnet';static goal='Samle flest nøkler på 40 sekunder!';static controls='Turkis ring gir magnet. Takle for å stjele.';static time=40;
  build(){
    this.arena('canyon',{floor:-6,r:17});
    this.platform(0,0,0,22,22,'#d29a5c',{round:true,h:1});this.skirt(11,6);
    for(const [x,z] of [[-4,-3],[4.5,2],[-2,5]]){const m=hero('mushroom',2.2);m.position.set(x,0,z);this.scene.add(m);this.solid(x,z,.8,m)}
    ring(this.scene,'canyon','pebble',34,9.8,10.8,0,.8,1.5);ring(this.scene,'canyon','grass',18,9.6,10.6,0,.8,1.2);
    this.items=[];this.next=0;this.labels=[];
    this.magnet=prim(new THREE.TorusGeometry(1.14,.09,8,30),'#33ffd4',{emissive:1});this.magnet.rotation.x=-Math.PI/2;this.scene.add(this.magnet);
    this.actors.forEach((a,i)=>{const g=i/this.actors.length*6.283;a.pos.set(Math.cos(g)*8,0,Math.sin(g)*8)});
  }
  drop(x,z,y=9,vx=0,vz=0,gold=false){
    const m=outline(model(gold?'p_goblet':'p_key',gold?.8:1));m.position.set(x,y,z);this.scene.add(m);
    this.items.push({m,vx,vz,vy:vx||vz?6:0,value:gold?5:1,lock:vx||vz?.6:0});
  }
  onFall(a){this.lose(a,2);a.pos.set((this.rand()-.5)*6,6,(this.rand()-.5)*6);a.vel.set(0,0,0);a.invul=1.2}
  lose(a,n){const k=Math.min(n,a.score);a.score-=k;for(let i=0;i<k;i++){const g=this.rand()*6.283;this.drop(a.pos.x,a.pos.z,1,Math.cos(g)*4,Math.sin(g)*4)}}
  onAction(a){
    const {x,z}=a.input;
    if(Math.hypot(x,z)>.2)a.yaw=Math.atan2(x,z);
    a.cool=1.1;a.vel.x+=Math.sin(a.yaw)*9;a.vel.z+=Math.cos(a.yaw)*9;a.stun=.18;
    a.tackleUntil=this.t+.18;a.toon.squash(-4);sfx('whoosh');
  }
  tackle(a){
    for(const o of this.alive)if(o!==a&&o.invul<=0){
      const dx=o.pos.x-a.pos.x,dz=o.pos.z-a.pos.z,d=Math.hypot(dx,dz);
      if(d<1.35&&Math.abs(a.pos.y-o.pos.y)<1.2&&(dx*Math.sin(a.yaw)+dz*Math.cos(a.yaw))>d*.4){
        this.knock(o,dx/d*9,dz/d*9,5,.5);this.lose(o,2);o.invul=.9;
        a.tackleUntil=o.tackleUntil=0;break
      }
    }
  }
  rules(dt){
    for(const a of this.alive)if(a.tackleUntil>this.t)this.tackle(a);
    this.magnet.position.set(7.1*Math.sin(this.t*.87),.1,7.1*Math.cos(this.t*.87));
    for(const a of this.alive)if(a.pos.distanceTo(this.magnet.position)<1.2)a.pull=this.t+1.65;
    this.next-=dt;
    if(this.next<=0){this.next=Math.max(.3,1.1-this.t*.02)*(8/(4+this.actors.length));const g=this.rand()*6.283,r=Math.sqrt(this.rand())*9.6;this.drop(Math.cos(g)*r,Math.sin(g)*r)}
    if(!this.cup&&this.t>24){this.cup=true;this.drop(0,0,14,0,0,true);this.say('GULLPOKAL +5!','#ffe24a',null,1.6);sfx('goblet')}
    for(let i=this.items.length-1;i>=0;i--){
      const k=this.items[i],p=k.m.position;if(k.lock<=0&&p.y<2.7){
       const magnet=this.alive.filter(a=>a.pull>this.t&&a.pos.distanceTo(p)<4).sort((a,b)=>a.pos.distanceTo(p)-b.pos.distanceTo(p))[0];
       if(magnet){p.x+=(magnet.pos.x-p.x)*dt*6;p.z+=(magnet.pos.z-p.z)*dt*6}
      }
      k.lock-=dt;k.vy-=18*dt;p.x+=k.vx*dt;p.z+=k.vz*dt;p.y+=k.vy*dt;
      const over=Math.hypot(p.x,p.z)<11;
      if(p.y<.1&&over){p.y=.1;k.vy=k.vy<-4?-k.vy*.35:0;k.vx*=.9;k.vz*=.9}
      k.m.rotation.y+=dt*4;
      let gone=p.y<-5;
      let winner=null,nearest=.8;
      if(!gone&&k.lock<=0)for(const a of this.alive){
        const d=Math.hypot(p.x-a.pos.x,p.z-a.pos.z);
        if(a.stun<=0&&d<nearest&&p.y>a.pos.y-.4&&p.y<a.pos.y+1.6){winner=a;nearest=d}
      }
      if(winner){const a=winner;gone=true;a.score+=k.value;sfx('key');this.say(`+${k.value}`,a.p.color,a.pos.clone().setY(2.2),.7);this.fx.burst(p,['#ffe24a'],10,2,4,.7)}
      if(gone){k.m.removeFromParent();this.items.splice(i,1)}
    }
    for(const a of this.actors){if(a.shown!==a.score){a.shown=a.score;a.tag.removeFromParent();disposeSprite(a.tag);a.tag=textSprite(`${a.p.name} ${a.score}`,a.p.color,.66);this.scene.add(a.tag)}}
  }
  bot(a){
    let best=null,bd=1e9;
    for(const k of this.items){const p=k.m.position;if(Math.hypot(p.x,p.z)>10.6)continue;const d=Math.hypot(p.x-a.pos.x,p.z-a.pos.z)/(k.value>1?4:1);if(d<bd){bd=d;best=p}}
    if(best)this.steer(a,best.x,best.z);else this.steer(a,0,2);
    const rich=this.alive.find(o=>o!==a&&o.score>0&&a.pos.distanceTo(o.pos)<1.9);
    if(rich&&a.cool<=0&&Math.random()<this.skill*.4){this.steer(a,rich.pos.x,rich.pos.z);a.yaw=Math.atan2(rich.pos.x-a.pos.x,rich.pos.z-a.pos.z);a.wish.act=true}
  }
  camTarget(){return{at:new V(0,0,0),off:new V(0,27,17)}}
  rank(a){return a.score}
  describe(a){return `${a.score} nøkler`}
}

/* 5 · Survival: pass the sputtering troll bomb before it blows. */
class Trollbomba extends MiniGame{
  static id='bomb';static title='Trollbomba';static goal='Bli kvitt bomba før den smeller!';static controls='Berør en rival når ringen blir oransje eller rød. Handling gir sprint!';static time=80;
  build(){
    this.arena('cave',{floor:-5,r:16});
    this.platform(0,0,0,20,20,'#5f7d55',{round:true,h:1,trim:'#8fe06a'});this.skirt(10,5);
    for(let i=0;i<8;i++){const g=i/8*6.283,l=prim(new THREE.OctahedronGeometry(.35),'#b8ff6a',{emissive:2.2,shadow:false});l.position.set(Math.cos(g)*10.6,.8,Math.sin(g)*10.6);this.scene.add(l)}
    for(let i=0;i<4;i++){const a=i/4*6.283+.8,x=Math.cos(a)*4,z=Math.sin(a)*4,m=hero('column',2.2);m.position.set(x,0,z);this.scene.add(m);this.solid(x,z,.55,m)}
    const t=model('p_troll',2.6);t.position.set(0,-1.5,-12.5);this.scene.add(t);
    this.bomb=outline(model('p_bomb',1));this.bomb.visible=false;this.scene.add(this.bomb);
    this.actors.forEach((a,i)=>{const g=i/this.actors.length*6.283;a.pos.set(Math.cos(g)*7.1,0,Math.sin(g)*7.1)});
    this.holder=null;this.delay=1;
    this.wick=prim(new THREE.TorusGeometry(.73,.083,8,40),'#ffb330',{emissive:1.3});this.wick.visible=false;this.scene.add(this.wick);
    // Draw complete cross sections in order around the fuse.
    const geo=this.wick.geometry,indices=[];
    for(let slice=0;slice<40;slice++)for(let side=0;side<8;side++){
      const offset=(side*40+slice)*6;
      for(let k=0;k<6;k++)indices.push(geo.index.getX(offset+k));
    }
    geo.setIndex(indices);
  }
  tally(a){return a===this.holder?'💣 '+Math.ceil(this.fuse):a.alive?'✓':'–'}
  onAction(a){
    // The carrier already runs faster. Give them a short, aimed lunge instead.
    if(a===this.holder){
      const {x,z}=a.input,angle=Math.hypot(x,z)>.2?Math.atan2(x,z):a.yaw;
      a.vel.x=16*Math.sin(angle);a.vel.z=16*Math.cos(angle);a.stun=.12;
    }else a.boost=.45;
    a.cool=3.5;a.toon.squash(3);sfx('whoosh');
    this.fx.burst(a.pos.clone(),[a.p.color],12,4,3)
  }
  arm(){
    const L=this.alive;this.holder=L[Math.floor(this.rand()*L.length)];this.fuse=this.fullFuse=6+this.rand()*4;this.lock=1;
    this.say(`${this.holder.p.name} har bomba!`,this.holder.p.color,null,1.2);sfx('summon');
  }
  onTouch(a,b){
    if(this.lock>0||this.done)return;
    const to=a===this.holder?b:b===this.holder?a:null;if(!to)return;
    this.holder=to;this.lock=.8;to.toon.hit();to.stun=.5;to.vel.set(0,3,0);sfx('zap');this.say('DIN TUR!',to.p.color,to.pos.clone().setY(2.6),.8);
  }
  rules(dt){
    if(!this.holder){this.delay-=dt;if(this.delay<=0&&this.alive.length>1)this.arm();this.bomb.visible=false;return}
    if(!this.holder.alive){this.holder=null;this.delay=.65;this.bomb.visible=this.wick.visible=false;return}
    this.lock-=dt;this.fuse-=dt;
    this.wick.visible=true;this.wick.position.copy(this.holder.pos).y+=2.15;
    this.wick.geometry.setDrawRange(0,Math.max(0,Math.ceil(40*this.fuse/this.fullFuse)*48));
    this.wick.material.color.set(this.lock>0?'#63fff4':this.fuse<2?'#ff352c':'#ffb330');
    const h=this.holder;h.boost=.05;
    const urgency=clamp(1-this.fuse/8,0,1);
    this.bomb.visible=true;this.bomb.position.set(h.pos.x,h.pos.y+2.15,h.pos.z);this.bomb.scale.setScalar(1+Math.sin(this.t*(6+urgency*24))*.14*(.4+urgency));
    this.tick=(this.tick||0)-dt;if(this.tick<=0){this.tick=.9-urgency*.75;sfx('click');this.fx.burst(this.bomb.position.clone().setY(this.bomb.position.y+1),['#ffe24a','#ff8a3d'],5,1.5,2,.6)}
    if(this.fuse<=0){
      this.shake.add(.9);sfx('boom');this.fx.burst(h.pos.clone().setY(1),['#ffb02e','#ff4f4f','#55505f'],120,10,11,2);
      for(const o of this.alive)if(o!==h&&o.pos.distanceTo(h.pos)<3.2){const d=o.pos.clone().sub(h.pos).normalize();this.knock(o,d.x*9,d.z*9,6,.4)}
      this.bomb.visible=this.wick.visible=false;this.eliminate(h,'BOOM!');this.holder=null;this.delay=1.6;
    }
  }
  bot(a){
    const h=this.holder;
    if(!h){this.steer(a,Math.cos(a.i)*5,Math.sin(a.i)*5);return}
    if(h===a){
      const t=this.alive.filter(o=>o!==a).reduce((m,o)=>!m||a.pos.distanceToSquared(o.pos)<a.pos.distanceToSquared(m.pos)?o:m,null);
      if(t){
        const d=this.steer(a,t.pos.x+t.vel.x*.12*this.skill,t.pos.z+t.vel.z*.12*this.skill,.05);
        if(t.pos.y>.5&&Math.random()<this.skill)a.wish.jump=true;
        if(this.lock<=0&&a.cool<=0&&d>2&&d<4&&Math.random()<this.skill*.45)a.wish.act=true;
      }return;
    }
    let x=a.pos.x-h.pos.x,z=a.pos.z-h.pos.z;const d=Math.hypot(x,z)||1,r=Math.hypot(a.pos.x,a.pos.z);
    x/=d;z/=d;
    if(r>7.4){const tx=-a.pos.z/r,tz=a.pos.x/r,s=Math.sign(x*tx+z*tz)||1;x=tx*s-a.pos.x/r*.5;z=tz*s-a.pos.z/r*.5}
    const l=Math.hypot(x,z);a.wish.x=x/l;a.wish.z=z/l;
    if(d<1.8&&Math.random()<this.skill*.6)a.wish.jump=true;
    else if(d<3.5&&r<4&&a.cool<=0&&Math.random()<this.skill*.32)a.wish.act=true;
  }
  camTarget(){return{at:new V(0,0,0),off:new V(0,25,16)}}
  isOver(){return this.lastStanding(80)}
}

Roofs.featured=true;
export const GAMES=[Smelteverket,Roofs,Prism,Skytestuen,Snoballkrigen,Lavaringen,Lysormene,Malekamp,Bombekrig,Hammerloypa,Flisminnet,Nokkelregnet,Trollbomba,Fyrvakt,Myntkupp,...FEATURE,...NIGHT];
/** The random rotation on the board: the eight main games. The rest can still be picked in the menu. */
export const ROTATION=[...GAMES.slice(0,9),...FEATURE];

