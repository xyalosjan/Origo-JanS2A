import {MiniGame,V,clamp} from './engine.js';
import {THREE,prim} from '../gfx.js';
import {sfx} from '../audio.js';

const STEP=1.26, EDGE=13;
const bands=['#53edff','#50fbc2','#c891ff','#ffdc69'];

export class Prism extends MiniGame{
  static id='prism';static title='Prismepress';static time=42;
  static goal='Hold deg over lysflommen. Siste spiller igjen vinner!';
  static controls='Styr sidelengs og hopp oppover. Hold handling for å skyte i retningen du ser. Treff skyver rivaler.';
  build(){
    const scene=this.scene;
    scene.background?.dispose?.();scene.background=new THREE.Color('#161235');
    scene.fog=new THREE.Fog('#161235',32,85);
    const put=(geo,c,x,y,z,light=0)=>{
      const m=prim(geo,c,{emissive:light,flat:true,shadow:false});
      m.position.set(x,y,z);scene.add(m);return m;
    };
    // A faceted backdrop sits entirely behind the one-way ledges.
    for(let i=-12;i<=12;i++){
      const h=3+this.rand()*9;
      const shard=put(new THREE.OctahedronGeometry(1),i%2?'#393171':'#214061',i*1.8,-4,-9-this.rand()*6);
      shard.scale.set(1.9,h,2);shard.rotation.z=i*.018;
    }
    for(let i=0;i<5;i++){
      const halo=put(new THREE.TorusGeometry(6+i*2,.05,6,4),'#6245ae',0,3,-8,.5);
      halo.rotation.z=i*.12;
    }
    for(const [x,level,w] of [[0,0,26],[-7.5,1,9],[7.5,1,9],[0,2,12],[-5,3,5.5],[5,3,5.5]]){
      const p=this.platform(x,level*STEP,0,w,1.05,'#30365a',{h:.32,trim:bands[level]});
      p.mesh.position.z=-.39;
    }
    this.flood=put(new THREE.BoxGeometry(60,12,6),'#e52a71',0,-8,0,.42);
    this.line=put(new THREE.BoxGeometry(60,.085,6.05),'#ffb272',0,-2,0,1.5);
    this.level=-2;this.shots=[];
    for(const a of this.actors){
      const side=a.i%2?1:-1;
      a.pos.set(side*(8.9-2.4*Math.floor(a.i/2)),0,0);
      a.dir=-side;a.face=a.dir*Math.PI/2;
      for(let i=0;i<2;i++){
        const disc=put(new THREE.TorusGeometry(.22,.085,6,12),a.p.color,0,0,0,1.2);
        disc.add(prim(new THREE.OctahedronGeometry(.16),'#fff7cd',{emissive:1,shadow:false}));
        disc.visible=false;this.shots.push({owner:a,disc});
      }
    }
  }
  control(a,x){
    a.pos.z=a.vel.z=0;
    if(Math.abs(x)>.15&&a.stun<=0)a.dir=Math.sign(x);
    a.face=a.dir*Math.PI/2;
    a.actHeld=false;
    return [x,0];
  }
  onAction(a){
    if(this.done||this.stage0==='intro')return;
    const q=this.shots.find(s=>s.owner===a&&!s.disc.visible);
    if(!q)return;
    a.cool=.88;q.v=a.dir*16;q.disc.visible=true;
    q.disc.position.set(a.pos.x+a.dir*.32,a.pos.y+.73,.44);
    sfx('step');
  }
  rules(dt){
    this.level=Math.min(3.6,-2+this.t*.143);
    this.line.position.y=this.level;this.flood.position.y=this.level-6;
    for(const q of this.shots){
      if(!q.disc.visible)continue;
      const p=q.disc.position,from=p.x;
      p.x+=dt*q.v;q.disc.rotation.z+=dt*q.v;
      if(p.y<this.level){q.disc.visible=false;continue}
      // Swept X interval keeps fast discs from skipping a target on long frames.
      let victim=null,nearest=Infinity;
      for(const a of this.actors){
        if(!a.alive||a===q.owner||a.invul>0||Math.abs(a.pos.y+.73-p.y)>.79)continue;
        const d=(a.pos.x-from)*Math.sign(q.v);
        if(d>=-.52&&d<=Math.abs(q.v*dt)+.52&&d<nearest){victim=a;nearest=d}
      }
      if(victim){
        this.knock(victim,Math.sign(q.v)*9,0,4.5,.24);
        victim.invul=.68;q.owner.score++;q.disc.visible=false;
      }else if(Math.abs(p.x)>EDGE+.6)q.disc.visible=false;
    }
    for(const a of this.alive){
      if(a.pos.y<this.level)this.eliminate(a,'UTE!');
    }
  }
  bot(a){
    const {x,y}=a.pos,w=a.wish;
    const side=Math.sign(x)||1,level=clamp(Math.round(y/STEP),0,3);
    const foe=this.alive.filter(b=>b!==a&&Math.abs(b.pos.y-y)<.8)
      .sort((b,c)=>Math.abs(b.pos.x-x)-Math.abs(c.pos.x-x))[0];
    const target=[side*6.1,side*4.35,side*4.45,side*5][level];
    w.z=0;w.x=Math.abs(x-target)>.32?Math.sign(target-x):0;
    const climb=level<3&&(this.level>y-1.5||!foe);
    if(climb&&a.grounded&&!a.jumpHeld&&Math.abs(x-target)<1.15)w.jump=true;
    if(!climb&&foe&&a.cool<=.12&&Math.abs(x-target)<1.4&&!w.jump){
      w.x=Math.sign(foe.pos.x-x);w.act=true;
    }
  }
  isOver(){return this.lastStanding(Prism.time)}
  describe(a){return (a.alive?'Overlevde':a.out.toFixed(1)+' s')+' · '+a.score+' treff'}
  // X/Y duel, looking down from +Z. MiniGame.view applies its .82 and portrait multipliers.
  camTarget(){return {at:new V(0,2.45,0),off:new V(0,3.8,34)}}
}


