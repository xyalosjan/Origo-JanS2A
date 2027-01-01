import {MiniGame,V,clamp} from './engine.js';
import {THREE as T,prim} from '../gfx.js';
import {sfx} from '../audio.js';

const gold='#ffb62e', mint='#30ffcc', red='#ff3054', steel='#28344f', white='#fff6d9';
const {PI,sin,cos,abs}=Math;
function put(parent,obj,x,y,z){
  obj.position.set(x,y,z);parent.add(obj);return obj;
}
function part(parent,geo,c,x,y,z,light=0){
  return put(parent,prim(geo,c,{emissive:light,shadow:!light,rough:.38}),x,y,z);
}
function box(p,c,x,y,z,w,h,d,l=0){return part(p,new T.BoxGeometry(w,h,d),c,x,y,z,l)}
function wheel(p,c,x,y,z,r,h,l=0){return part(p,new T.CylinderGeometry(r,r,h,24),c,x,y,z,l)}
function hoop(p,c,x,y,z,r,t,l=0){return part(p,new T.TorusGeometry(r,t,8,40),c,x,y,z,l)}
function world(g,c){
  g.scene.background?.dispose?.();g.scene.background=new T.Color(c);g.scene.fog=new T.Fog(c,26,67);
}
function offset(g,y,z,ratio){
  return new V(0,y,z).multiplyScalar(Math.max(1,ratio/g.camera.aspect)/(g.camera.aspect<1?1.6:1));
}
function spark(g,a,text,c){
  const p=a.pos.clone();p.y+=1;
  g.fx.burst(p,[c,white],12,4,4);g.say(text,c,p,.8);sfx('key');
}

// Race to the crown. Only landings advance a player, never collectibles.
class Kiln extends MiniGame {
  static id='kiln';static title='Smelteverket';static time=40;
  static goal='Først opp på kronen vinner. Ved slutt teller høyeste etasje.';
  static controls='Styr med A / D. Hold W eller Space for å hoppe videre. Gull er sjekkpunkter.';
  build(){
    world(this,'#321830');this.scene.fog.near=34;this.scene.fog.far=90;
    this.rise=2.35;this.top=24;this.friction=30;this.jumpSpeed=11.75;this.noBodyPush=true;
    this.floor=-1.6;
    this.pool=this.water('#ff4711',this.floor);this.pool.material.emissiveIntensity=.94;
    this.gears=[];this.levels=[];this.vents=[];
    const s=this.scene;
    for(let i=-3;i<=3;i++){
      box(s,'#391f39',i*5,28,-8,4.94,76,2);
      box(s,'#9c4750',i*5-2,28,-6.6,.75,76,.8);
      box(s,'#ff5325',i*5-2,28,-6.12,.12,76,.1,1.5);
      for(let j=0;j<8;j++)box(s,'#672e40',i*5,9*j,-6.3,5,.38,1);
    }
    for(let i=0;i<13;i++){
      const p=put(s,new T.Group(),(i%2?1:-1)*8,i*4.8,-3.9);
      this.gears.push(p);
      hoop(p,'#9a5745',0,0,0,2.5,.36);wheel(p,steel,0,0,0,.93,.9).rotation.x=PI/2;
      hoop(p,gold,0,0,.5,.56,.11,1);
      for(let j=0;j<12;j++){
        const arm=put(p,new T.Group(),0,0,0);arm.rotation.z=j*PI/6;
        box(arm,'#ba7043',0,2.87,0,.6,.61,.58);
        if(j%2===0)box(arm,steel,0,1.5,0,.48,2,.55);
      }
    }
    const path=[0,3.2,6,3,0,-3.2,-6,-3,0,3.5,.35,-3.1,-6,-2.8,.5,3.8,6,2.7,-.6,-3.8,-6,-2.65,.7,4,1];
    for(let i=0;i<=this.top;i++){
      const x=path[i],y=i*this.rise,save=i%4===0,w=!i?15:i===this.top?7:save?5.75:i<9?4.9:4.35;
      const c=save?gold:mint;
      const p=this.platform(x,y,0,w,3.8,steel,{h:.39,trim:c});
      p.level=i;this.levels.push(p);
      box(p.mesh,c,0,-.04,1.91,w-.14,.07,.07,.9);
      for(const side of [-1,1])box(p.mesh,save?'#a76839':'#576583',side*(w/2-.19),-.04,0,.25,.46,3.85);
      // Lit chevrons indicate where to jump next.
      if(i<this.top){
        const dir=Math.sign(path[i+1]-x);
        for(const side of [-1,1])box(p.mesh,white,dir*(w/2-.9),side*.078,1.96,.31,.075,.06,.85).rotation.z=-dir*side*.55;
      }
    }
    const finish=this.levels[this.top];
    this.crown=put(s,new T.Group(),finish.x,finish.y+2.5,-1.7);
    hoop(this.crown,gold,0,0,-.1,1.65,.055,1);
    box(this.crown,gold,0,-.43,0,1.96,.3,.2,1);
    for(let i=-1;i<=1;i++)part(this.crown,new T.ConeGeometry(.51,i?1.05:1.55,4),gold,i*.68,i?.04:.26,0,.78);
    box(this.crown,mint,0,-.32,.19,.31,.31,.15,1).rotation.z=PI/4;
    for(let i=0;i<15;i++)this.vents.push(wheel(s,'#ffac21',0,0,0,.24+i%4*.11,.1,1));
    this.light=put(s,new T.PointLight(0xff5010,43,12),0,0,2);
    this.actors.forEach((a,i)=>{
      a.bias=((i*3)%8-3.5)*.24;
      a.pos.set((i%4-1.5)*1.1,0,a.p.seat!=null?1.25-.26*a.p.seat:(i%4-1.5)*.33+(i<4?.22:-.87));
      if(a.p.seat!=null)a.ring.scale.setScalar(1.25);
      a.check=0;a.launch=0;a.score=0;a.arrived=0;a.botDelay=.12+.08*(i%4);
    });
  }
  control(a,x){return [x,0]}
  physics(a,dt){
    if(this.done){a.toon.update(dt);return}
    if(a.grounded&&a.input.jump)a.jumpHeld=false;
    // Stay on the same depth plane without drifting off the rear of a step.
    a.vel.z=0;
    super.physics(a,dt);
    if(!a.grounded&&a.pos.y<a.score*this.rise-.08){
      a.score=Math.max(0,Math.floor(a.pos.y/this.rise));
    }
  }
  bot(a){
    const current=a.standing?.level??a.launch,goal=this.levels[Math.min(current+1,this.top)];
    const w=a.wish,dx=goal.x+a.bias-a.pos.x;
    w.x=clamp(dx*1.75,-1,1);
    if(a.grounded&&this.t<a.botDelay){w.x=0;return}
    if(a.grounded&&abs(dx)<4.8)w.jump=true;
  }
  onStand(a,p){
    if(a.launch!==p.level){
      a.launch=p.level;a.arrived=this.t;
      a.botDelay=this.t+.04+(1-this.skill)*(.24+Math.random()*.65+(a.i%4)*.13);
      if(p.level===this.top){a.finished=this.t;this.fx.burst(a.pos,[mint,gold],25,4,4)}
      else if(p.level%4===0&&p.level>a.check){
        a.check=p.level;
        if(a.p.seat!=null)spark(this,a,'Etasje '+p.level,gold)
      }
    }
    a.score=p.level;
  }
  rescue(a){
    const p=this.levels[a.check];
    a.pos.set(p.x,p.y,a.pos.z);a.vel.set(0,0,0);a.standing=p;a.grounded=true;
    a.launch=a.score=p.level;a.arrived=this.t;a.air=a.buffer=0;a.toon.squash(-3);
    this.fx.burst(a.pos,[gold,red],12,3,4);
    if(a.p.seat!=null)sfx('hit')
  }
  onFall(a){this.rescue(a)}
  rules(dt){
    this.pool.position.y=this.floor+.1*sin(this.t*2);
    this.gears.forEach((g,i)=>g.rotation.z=this.t*(i%2?.46:-.46));
    this.vents.forEach((p,i)=>p.position.set(9*sin(i*17),this.floor+.04+.1*sin(i+this.t*4),3*cos(i*7)));
    this.crown.position.y=this.top*this.rise+2.5+.17*sin(this.t*3);
    for(const a of this.actors){
      if(a.pos.y<this.levels[a.check].y-1.12)this.rescue(a);
    }
  }
  isOver(){return this.actors.some(a=>a.finished)||this.t>=Kiln.time}
  rank(a){return a.score*100-a.arrived}
  tally(a){return a.score+'/'+this.top}
  describe(a){return a.finished?'Topp på '+a.finished.toFixed(1)+' s':'Etasje '+a.score+' / '+this.top}
  camTarget(){
    const group=this.actors.filter(a=>a.p.seat!=null),focus=group.length?group:this.actors;
    const floors=focus.map(a=>a.score*this.rise),lo=Math.min(...floors),hi=Math.max(...floors);
    const dist=Math.max(25,(hi-lo+11)*1.55);
    return {at:new V(0,(hi+lo)/2+2.55,0),off:offset(this,3.2,dist,1.18)}
  }
}
// A travelling course, rendered in the flotilla's frame to keep the whole couch in view.
class Wake extends MiniGame {
  static id='wake';static title='Korallstrømmen';static time=39;
  static goal='Kjør gjennom ringene. Midt i ringen lader turbo. Hopp over røde bommer.';
  static controls='Styr i alle retninger. Hopp over bommer. Handling gir turbo i ett sekund.';
  build(){
    world(this,'#ffca9a');this.water('#07789a',-.12);
    this.platform(0,0,0,32,32,steel,{trim:gold}).mesh.visible=false;
    this.road=[];this.travel=0;
    for(let i=0;i<13;i++){
      const root=put(this.scene,new T.Group(),0,0,9-5*i);
      this.road.push(root);
      for(const side of [-1,1]){
        const p=put(root,new T.Group(),side*(14+this.rand()*4),0,0);
        part(p,new T.CylinderGeometry(1.7,3,4+i%4,7),i%2?'#b05356':'#e7835a',0,0,0);
        part(p,new T.CylinderGeometry(1.73,1.83,.45,7),'#68bb76',0,2+i%4*.5,0);
        if(i%3===0){
          const palm=put(p,new T.Group(),0,2+i%4*.5,0);palm.rotation.z=.22*side;
          wheel(palm,'#975938',0,1.5,0,.17,3);
          for(let j=0;j<6;j++){
            const leaf=put(palm,new T.Group(),0,3,0);leaf.rotation.y=j*PI/3;
            part(leaf,new T.OctahedronGeometry(1),j%2?'#21996b':'#97cd45',1,0,0).scale.set(1.6,.25,.58);
          }
        }
        wheel(root,i%2?red:white,side*11.4,.15,0,.32,.73,.22);
        for(let j=0;j<3;j++)box(root,'#65ebec',side*(1+this.rand()*9),-.105,this.rand()*4,.055,.025,.6+this.rand()*2,.26);
      }
    }
    this.gates=[];
    for(let i=0;i<4;i++){
      const root=put(this.scene,new T.Group(),0,0,0);
      const loop=put(root,new T.Group(),0,1.55,0);
      hoop(loop,steel,0,0,0,2.44,.22);
      const stripe=hoop(loop,mint,0,0,.15,2.44,.11,1.2);
      for(let j=0;j<8;j++)box(loop,white,2.45*cos(j*PI/4),2.45*sin(j*PI/4),.23,.36,.16,.14,.45).rotation.z=j*PI/4;
      const bar=put(root,new T.Group(),0,.5,0);
      box(bar,red,0,0,0,22,.48,.46,1);
      for(let j=-10;j<=10;j+=2)box(bar,white,j,0,.25,.36,.48,.03,.4).rotation.z=-.5;
      for(const x of [-11,11])wheel(bar,steel,x,0,0,.54,1.8);
      this.gates.push({root,loop,bar,stripe});this.resetGate(this.gates[i],i);
    }
    this.actors.forEach((a,i)=>{
      a.pos.set((i%4-(Math.min(4,this.actors.length)-1)/2)*3.6,0,i<4?.5:4.5);
      a.combo=0;a.face=PI;
      const b=a.boat=put(this.scene,new T.Group(),0,0,0);
      const hull=part(b,new T.SphereGeometry(1,16,10),a.p.color,0,-.08,0);hull.scale.set(.78,.34,1.56);
      box(b,steel,0,.02,.08,1.02,.17,1.88);
      for(const side of [-1,1]){
        box(b,white,side*.57,.09,.07,.11,.14,1.69);
        wheel(b,steel,side*.38,0,1.16,.23,.57).rotation.x=PI/2;
        box(b,mint,side*.38,.01,1.66,.21,.09,.81,1.1);
      }
      a.foam=put(this.scene,new T.Group(),0,0,0);
      for(const side of [-1,1])box(a.foam,'#affaff',side*.77,0,1.95,.13,.03,2.6,.44).rotation.y=side*.31;
    });
  }
  resetGate(g,n){
    g.n=n;g.distance=24+n*19;g.hurdle=n%3===2;g.double=n%6===4;
    g.loop.visible=!g.hurdle;g.bar.visible=g.hurdle;
    g.base=(n%2?1:-1)*(1+this.rand()*4.7);g.loop.position.x=g.base;
    g.root.position.z=this.travel-g.distance;
    g.stripe.material.color.set(g.double?gold:mint);
    g.stripe.material.emissive?.set(g.double?gold:mint);
    g.passed=new Set();
  }
  bot(a){
    const g=this.gates.filter(g=>!g.passed.has(a.i)).sort((a,b)=>a.distance-b.distance)[0];
    if(!g)return;
    const d=a.pos.z-g.root.position.z;
    const drift=(1-this.skill)*5.6*sin(g.n*57+a.i*11);
    this.steer(a,g.hurdle?a.pos.x:g.loop.position.x+drift,1+(a.i%3)*1.38,.35);
    a.wish.jump=g.hurdle&&d<5.6&&d>1;a.wish.act=(g.n+a.i)%3===0&&!g.hurdle&&d<8&&abs(a.pos.x-g.loop.position.x)<1.25;
  }
  onAction(a){a.cool=4.2;a.boost=1;sfx('step')}
  physics(a,dt){
    super.physics(a,dt);
    a.pos.x=clamp(a.pos.x,-10.5,10.5);a.pos.z=clamp(a.pos.z,-4.5,6.5);
    a.boat.position.copy(a.pos);a.boat.rotation.set(.05*sin(this.t*6+a.i)+a.vel.y*.028,-a.vel.x*.05,-a.vel.x*.036);
    a.ring.visible=!!a.boost;a.ring.scale.setScalar(1.5);a.foam.position.set(a.pos.x,-.07,a.pos.z);a.foam.visible=a.grounded;a.foam.scale.z=a.boost?1.65:1;
  }
  rules(dt){
    this.travel+=dt*(10+.21*this.t);
    this.road.forEach((p,i)=>p.position.z=10-((1+i*5-this.travel+650)%65));
    for(const g of this.gates){
      g.root.position.z=this.travel-g.distance;
      g.loop.position.x=g.base+(g.double?1.85*sin(this.t*2):0);
      g.loop.rotation.z=this.t*1.5;
      for(const a of this.actors){
        if(g.passed.has(a.i)||g.root.position.z<a.pos.z)continue;
        g.passed.add(a.i);
        if(g.hurdle?a.pos.y>.76:Math.hypot(a.pos.x-g.loop.position.x,a.pos.y-.55)<2.3){
          const precision=!g.hurdle&&abs(a.pos.x-g.loop.position.x)<.42;
          if(precision)a.cool=Math.max(0,a.cool-1.8);
          const pts=(precision?2:0)+(g.double?2:1)*(1+Math.min(3,a.combo++))+(a.boost?2:0);
          a.score+=pts;spark(this,a,'+'+pts,g.double?gold:mint);
        }else{
          a.combo=0;
          if(g.hurdle){a.boost=0;this.knock(a,0,6,4,.36)}
        }
      }
      if(g.root.position.z>10)this.resetGate(g,g.n+4);
    }
  }
  camTarget(){return {at:new V(0,.5,-3.2),off:offset(this,14.4,24.8,1.7)}}
  describe(a){return a.score+' poeng'}
}

// Pinball football. Ownership transfers on impact, including a deflection at the goal line.
class Bank extends MiniGame {
  static id='bankshot';static title='Bankskudd';static time=45;
  static goal='Spark ballen i et lysende mål. Siste berøring får poengene.';
  static controls='Løp mot ballen. Hold handling for kraft, slipp for skudd. Treff bevegelig støtfanger for bonus.';
  build(){
    world(this,'#190f36');this.bumpers=[];this.goals=[];this.balls=[];
    const s=this.scene;
    this.platform(0,0,0,26,16,'#134557',{trim:mint,h:1});
    this.water('#1e153b',-3);
    hoop(s,'#409897',0,.02,0,2.35,.045,.4).rotation.x=PI/2;
    box(s,'#409897',0,.019,0,.07,.02,16,.4);
    for(const sign of [-1,1]){
      box(s,steel,0,.24,8.18*sign,27,.58,.36);
      box(s,'#a856ff',0,.55,8.18*sign,27,.08,.19,.85);
      box(s,steel,13.27*sign,.1,0,.5,.25,16);
      const goal=put(s,new T.Group(),sign*13,0,0);this.goals.push(goal);
      for(const k of [-1,1]){
        wheel(goal,mint,0,.73,1.93*k,.16,1.46,1.3);
        box(goal,steel,sign*.6,.1,1.93*k,1.25,.22,.25);
      }
      box(goal,mint,0,1.49,0,.22,.2,4,1);
      for(let i=-4;i<=4;i++)box(goal,'#66ffce',sign*1,.65,i*.43,.06,1.25,.05,.4);
      for(let i=-4;i<=4;i++){
        const p=put(s,new T.Group(),i*3.2,0,sign*10.5);
        wheel(p,'#4e2672',0,-1.3,0,.9,3);
        wheel(p,i%2?gold:'#e051bb',0,.24,0,.94,.19,.77);
      }
      for(const k of [-1,1]){
        const p=put(s,new T.Group(),6.2*sign,0,k*4);
        wheel(p,steel,0,.36,0,1,.72);wheel(p,gold,0,.75,0,.86,.12,.7);
        hoop(p,white,0,.54,0,1,.07,1).rotation.x=PI/2;
        this.bumpers.push(p);
      }
    }
    for(let i=0;i<2;i++){
      const m=part(s,new T.IcosahedronGeometry(.55,1),white,0,.57,0,.28);
      hoop(m,steel,0,0,0,.54,.046);hoop(m,steel,0,0,0,.54,.046).rotation.x=PI/2;
      this.balls.push({m,p:m.position,v:new V(),bank:false,active:!i});m.visible=!i;
    }
    this.actors.forEach((a,i)=>{
      const angle=i*2*PI/this.actors.length;
      a.pos.set(4.55*cos(angle),0,4.55*sin(angle));a.charge=0;
      a.arrow=put(s,new T.Group(),0,0,0);box(a.arrow,a.p.color,0,0,1,.14,.1,2,1);
      part(a.arrow,new T.ConeGeometry(.28,.63,8),white,0,0,2,.6).rotation.x=PI/2;
    });
  }
  bot(a){
    const b=this.balls.filter(b=>b.active).sort((b,c)=>a.pos.distanceTo(b.p)-a.pos.distanceTo(c.p))[0];
    const goal=this.goals[b.p.x>0?1:0].position;
    const d=b.p.clone().sub(goal).setY(0).normalize();
    this.steer(a,b.p.x+d.x*.87,b.p.z+d.z*.87,.1);
    a.wish.act=a.charge<.39&&b.p.distanceTo(a.pos)<3.2;
  }
  physics(a,dt){
    super.physics(a,dt);a.pos.x=clamp(a.pos.x,-12.5,12.5);a.pos.z=clamp(a.pos.z,-7.5,7.5);
    for(const m of this.bumpers){
      const d=a.pos.clone().sub(m.position).setY(0);
      const distance=d.length();if(distance<1.42&&a.pos.y<.78)a.pos.addScaledVector(d.normalize(),1.42-distance);
    }
    a.arrow.visible=false;
    if(this.done)return;
    if(a.input.act&&!a.cool)a.charge=Math.min(1,a.charge+dt*1.35);
    if(!a.charge)return;
    const b=this.balls.filter(b=>b.active).sort((b,c)=>a.pos.distanceTo(b.p)-a.pos.distanceTo(c.p))[0];
    const d=b.p.clone().sub(a.pos).setY(0);
    const close=d.length()<2&&a.pos.y<1;
    a.arrow.visible=close;a.arrow.position.copy(b.p);a.arrow.rotation.y=Math.atan2(d.x,d.z);a.arrow.scale.z=.65+a.charge;
    if(!a.input.act){
      if(close){
        b.v.copy(d.normalize()).multiplyScalar(13+15*a.charge);b.owner=a;b.bank=false;b.m.material.color.set(a.p.color);
        this.fx.burst(b.p.clone(),[white,a.p.color],14,4,3);sfx('hit');a.toon.squash(3);a.cool=.38;
      }
      a.charge=0;a.arrow.visible=false;
    }
  }
  rules(dt){
    this.bumpers.forEach((m,i)=>{m.position.z=(i%2?1:-1)*(4+1.6*sin(this.t*1.75+i))});
    this.goals.forEach((g,i)=>g.position.z=(i?1:-1)*4.1*sin(this.t*.95));
    if(this.t>=(this.actors.length>5?12:25)&&!this.balls[1].active){
      const b=this.balls[1];b.active=b.m.visible=true;b.v.z=6;this.say('DOBBEL BALL',gold);
    }
    for(const b of this.balls){
      if(!b.active)continue;
      const {p,v,m}=b;
      v.multiplyScalar(Math.exp(-.41*dt));p.addScaledVector(v,dt);m.rotation.z-=v.x*dt*2;m.rotation.x+=v.z*dt*2;
      if(abs(p.z)>7.45){p.z=Math.sign(p.z)*7.45;v.z*=-1}
      if(abs(p.x)>12.5){
        if(b.owner&&abs(p.z-this.goals[p.x>0?1:0].position.z)<1.85){
          const pts=b.bank?3:2;b.owner.score+=pts;spark(this,b.owner,'MÅL +'+pts,gold);
          this.fx.burst(p.clone(),[mint,white,gold],45,6,5);this.shake.add(.19);
          p.set(0,.57,0);v.set(0,0,this.rand()<.5?-4:4);b.owner=null;b.bank=false;m.material.color.set(white);continue;
        }
        p.x=Math.sign(p.x)*12.5;v.x*=-1;
      }
      for(const o of [...this.bumpers,...this.actors]){
        if(o.pos&&o.pos.y>1)continue;
        const d=p.clone().sub(o.pos||o.position).setY(0),r=o.pos?1:1.55,len=d.length();
        if(len>=r)continue;
        if(!len)d.set(1,0,0);d.normalize();p.addScaledVector(d,r-len);
        const speed=v.dot(d);
        if(speed<0)v.addScaledVector(d,-1.84*speed);
        if(o.pos){
          v.addScaledVector(d,Math.max(0,o.vel.dot(d)*1.1)).clampLength(0,25);
          if(b.owner!==o)b.bank=false;
          b.owner=o;m.material.color.set(o.p.color);
        }else if(speed<0){
          b.bank=true;v.setLength(Math.max(12,v.length()));this.fx.burst(p.clone(),[gold],8,3,3);sfx('step');
        }
      }
    }
  }
  camTarget(){return {at:new V(),off:offset(this,29,13,1.47)}}
  describe(a){return a.score+' poeng'}
}
export const FEATURE=[Kiln,Wake,Bank];

for(const game of FEATURE)game.featured=true;

