import {MiniGame,V,clamp} from './engine.js';
import {THREE,prim} from '../gfx.js';
import {sfx} from '../audio.js';

// Coordinates in the course table measure distance from the start along -Z.
export class Roofs extends MiniGame{
  static id='roofs';static title='Takraset';static time=54;
  static goal='Først over takene! Unngå snøballene.';
  static controls='Hopp fra kanten. Trykk Handling i hoppet for turbo over turkise piler. Sidetak er tryggere.';
  build(){
    const cream='#fff2bf',mint='#42ffde',brick='#b64748',slate='#365881';
    this.scene.background?.dispose?.();this.scene.background=new THREE.Color('#ffbd92');
    if(this.scene.fog)this.scene.fog.color.copy(this.scene.background);
    this.water('#64547c',-12);
    const cubes=[];
    const block=(x,y,z,w,h,d,color,turn=0)=>{
      const m=new THREE.Object3D();m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=turn;m.updateMatrix();
      cubes.push([m.matrix,color]);
    };
    // A single batch for the skyline, lit windows, cornices and route markings.
    for(const side of [-1,1])for(let i=0;i<25;i++){
      const x=side*(13+this.rand()*5),z=8-i*5,h=9+this.rand()*10;
      block(x,h/2-12,z,4,h,4,i%2?'#6a5478':'#4d5377');
      block(x,h-12,z,4.3,.25,4.3,'#ffe5da');
      block(x+1,h-11.2,z, .7,1.6,.7,brick);
      for(let j=0;j<4;j++)for(const dz of [-1,0,1])if(this.rand()<.68)
        block(x-side*2,h-13.4-j*1.7,z+dz,.05,.85,.55,cream);
    }
    this.goal=-97;
    this.roofs=[];this.balls=[];
    const layout=[[0,0,12],[10,0,5],[19,-1,9],[34,0,9],[44,2,7],[54,1,9],[69,-1,9],[79,-2,6],[88,0,7],[99,0,10]];
    layout.forEach(([s,x,d],i)=>{
      const fork=i===2||i===5,w=i===4||i===7?8:11.5;
      const p=this.platform(x,0,-s,w,d,i%2?brick:slate,{trim:cream});
      this.roofs.push(p);p.index=i;
      block(x,-6.4,-s,w-.4,12,d-.4,'#543a59');
      for(let j=-2;j<=2;j++)for(let y of [-1.6,-3.6])
        block(x+j*w/6,y,-s+d/2-.2,.65,1,.05,cream);
      block(x,.014,-s-d/2+.18,w,.028,.24,cream);
      if(fork){
        const side=i===2?1:-1;
        this.platform(side*3.6,0,-s-7.5,5,3.2,'#c17943',{trim:cream});
        block(side*3.6,-6.4,-s-7.5,4.7,12,3,'#583d5b');
        for(const dir of [-1,1])for(let k=0;k<3;k++)
          block(dir*.53,.028,-s-3.6+k,1.4,.05,.32,mint,dir*-.6);
        this.prop('p_flag',side*3,0,-s,1.5);
      }
      if(i===3||i===6||i===8){
        const mesh=prim(new THREE.IcosahedronGeometry(.82,1),'#dcf5ff');
        this.scene.add(mesh);mesh.position.set(-4,.82,-s);
        this.balls.push({mesh,x,phase:i*2});
        block(x,.02,-s,w,.04,.12,'#ff934f');
      }
    });
    for(let j=0;j<23;j++)for(let r=0;r<2;r++)
      block(j*.5-5.5,.03,this.goal+r*.5,.5,.06,.5,(j+r)%2?cream:'#222038');
    for(const x of [-5,5])this.prop('p_flag',x,0,this.goal,2);
    this.prop('p_goblet',0,0,-103,2);
    const city=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial(),cubes.length);
    cubes.forEach(([m,c],i)=>{city.setMatrixAt(i,m);city.setColorAt(i,new THREE.Color(c))});
    this.scene.add(city);this.city=city;
    this.actors.forEach((a,i)=>{
      a.check=0;a.yaw=a.toon.root.rotation.y=Math.PI;
      a.pos.set((i-(this.actors.length-1)/2)*1.35,0,2);
    });
  }
  dispose(){this.city.geometry.dispose();this.city.material.dispose();super.dispose()}
  onAction(a){
    if(a.finished||a.pos.y<-.35)return;
    a.boost=.73;a.cool=2.6;a.vel.z=-11.5;
    this.fx.burst(a.pos.clone(),['#48ffe0','#fff'],14,4,3);
    if(a.p.seat!=null)sfx('rocket');
  }
  onStand(a,p){
    if(p.index>a.check){a.check=p.index;if(p.index===2||p.index===5)a.cool=0}
  }
  onFall(a){
    const p=this.roofs[a.check];
    a.pos.set(p.x+(a.i%4-1.5)*1.55,.25,p.z+p.d/2-1.15-Math.floor(a.i/4)*1.35);
    a.vel.set(0,0,0);a.boost=a.cool=a.stun=a.buffer=a.air=0;a.invul=.85;
    if(a.p.seat!=null)sfx('die');
  }
  control(a,x,z){return a.finished?[0,0]:[x,z]}
  rules(){
    for(const {mesh,x,phase} of this.balls){
      mesh.position.x=x+5.65*Math.sin(this.t*1.9+phase);
      mesh.rotation.z=-mesh.position.x/.82;
      for(const a of this.actors)if(!a.finished&&!a.invul&&a.pos.y<1.45&&a.pos.y>-.1&&
        Math.hypot(a.pos.z-mesh.position.z,a.pos.x-mesh.position.x)<1.1){
        a.boost=0;this.knock(a,0,2,3,.32);a.invul=.85;
      }
    }
    for(const a of this.actors){
      if(a.finished){
        a.pos.set((a.i-(this.actors.length-1)/2)*1.35,0,-101);
        a.vel.set(0,0,0);continue;
      }
      if(a.grounded&&a.pos.z<=this.goal){
        a.finished=this.t;this.firstAt??=this.t;a.toon.mode='victory';a.boost=0;
        this.fx.burst(a.pos.clone(),[a.p.color,'#ffde55'],24,4,6);sfx('key');
      }
    }
  }
  bot(a){
    if(a.finished){a.wish.x=a.wish.z=0;return}
    const next=this.roofs[a.check+1],here=a.standing;
    const dx=(next?.x||0)+(a.i%4-1.5)*1.28-a.pos.x;
    a.wish.x=clamp(dx*.38,-.7,.7);a.wish.z=-.81-this.skill*.19;
    a.think=Math.min(a.think,.1);
    if(here&&next&&a.pos.z-here.z+here.d/2<.92){
      a.wish.jump=true;
      a.wish.act=(a.check===2||a.check===5||a.check===8)&&!a.cool;
    }
  }
  camTarget(){
    const racing=this.actors.filter(a=>!a.finished),humans=racing.filter(a=>a.p.kind==='human');
    const z=(humans.length?humans:racing).map(a=>a.pos.z);
    if(!z.length)z.push(this.goal);
    const first=Math.min(...z),last=Math.max(...z),span=last-first;
    return {at:new V(0,0,(first+last)/2-2),off:new V(0,15+span*1.55,12+span*.46)};
  }
  isOver(){return this.t>=Roofs.time||this.actors.every(a=>a.finished)||(this.firstAt!=null&&this.t-this.firstAt>14)}
  rank(a){return a.finished?1000-a.finished:-a.pos.z}
  describe(a){return a.finished?a.finished.toFixed(2)+' s':Math.max(1,Math.ceil(a.pos.z-this.goal))+' m igjen'}
  tally(a){return a.finished?'MÅL':Math.max(1,Math.ceil(a.pos.z-this.goal))+' m '+(a.cool>0?'':'⚡')}
}

