// 3D board: meadow island, tiles, players, goblet, traps, troll and item effects.
import {THREE,makeStage,model,hero,scatter,outline,Toon,Particles,textSprite,disposeSprite,popText,Shake,prim,tween,wait,aberrate,slowmo} from './gfx.js';

const V=THREE.Vector3;
const TILE={start:['#8fd14f','p_flag'],plain:['#d9c9a3',null],key:['#ffcc33','p_key'],item:['#ff8a3d','p_gift'],chest:['#b77a45','p_chest'],
  shop:['#2fc4b2','p_shop'],hazard:['#ef4b5a','p_skull'],mini:['#9b62e0','p_pad'],heal:['#4fd07a','p_heart']};
const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();

export class BoardView{
  constructor(G){
    this.G=G;this.st=makeStage({fog:[75,210],shadow:20});
    const {scene,camera}=this.st;this.scene=scene;this.camera=camera;
    this.shake=new Shake();this.fx=new Particles(scene);this.overview=false;this.t=0;this.focus=0;this.cine=null;
    this.camPos=new V(0,40,40);this.camAt=new V();camera.position.copy(this.camPos);
    this.pos=new Map(G.board.nodes.map(n=>[n.id,this.place(n.x,n.y)]));
    this.buildWorld();this.buildBoard();
    this.toons=G.players.map((p,i)=>{const t=new Toon(i,1.12,p.char);scene.add(t.root);
      const ring=prim(new THREE.RingGeometry(.52,.72,28),p.color,{emissive:1,shadow:false});ring.rotation.x=-Math.PI/2;ring.position.y=.03;t.root.add(ring);return t});
    this.tags=G.players.map(p=>{const s=textSprite(p.name,p.color,.42);scene.add(s);return s});
    this.moving=new Set();
    this.arrow=prim(new THREE.ConeGeometry(.28,.5,4),'#ffe24a',{emissive:.7});this.arrow.rotation.x=Math.PI;scene.add(this.arrow);
    this.goblet=outline(model('p_goblet',1.15));scene.add(this.goblet);
    this.halo=prim(new THREE.TorusGeometry(1.15,.07,8,48),'#ffe24a',{emissive:2,shadow:false});this.halo.rotation.x=Math.PI/2;scene.add(this.halo);
    this.trapObjs=new Map();this.trollObjs=new Map();
    for(const p of G.players)this.snap(p);
  }
  place(x,y){return new V((x-5.5)*3.3+Math.sin(y*1.1)*.9,.25,(y-4)*3.3+Math.sin(x*.9)*1.1)}
  buildWorld(){
    const s=this.scene;
    const geo=new THREE.PlaneGeometry(170,150,150,130);geo.rotateX(-Math.PI/2);
    const P=geo.attributes.position,col=new Float32Array(P.count*3),c=new THREE.Color(),g1=new THREE.Color('#69b84a'),g2=new THREE.Color('#9fd65a'),sand=new THREE.Color('#ecd48f'),dirt=new THREE.Color('#c9a262');
    const pts=[...this.pos.values()];
    const height=(x,z)=>{const e=Math.hypot(x/29,z/22);if(e>1)return -Math.min(2.2,(e-1)*7);const n=Math.sin(x*.21)*Math.cos(z*.17)+Math.sin(x*.07+z*.11);return Math.max(0,e-.82)*-.5+n*.06};
    this.height=height;
    for(let i=0;i<P.count;i++){
      const x=P.getX(i),z=P.getZ(i),h=height(x,z);P.setY(i,h);
      let d=1e9;for(const p of pts)d=Math.min(d,(p.x-x)**2+(p.z-z)**2);
      c.copy(g1).lerp(g2,.5+.5*Math.sin(x*.33+Math.sin(z*.27)*2)*Math.cos(z*.21));
      if(d<5.5)c.lerp(dirt,.55*(1-d/5.5)+.2);
      if(h<-.3)c.lerp(sand,Math.min(1,(-h-.3)*2));
      col.set([c.r,c.g,c.b],i*3);
    }
    geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();
    const ground=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.25}));ground.receiveShadow=true;ground.userData.own=true;s.add(ground);
    this.water=prim(new THREE.PlaneGeometry(600,600),'#2fa8e0',{rough:.15,shadow:false});this.water.rotation.x=-Math.PI/2;this.water.position.y=-.9;s.add(this.water);
    this.foam=prim(new THREE.RingGeometry(1,1.035,96),'#ffffff',{emissive:.25,shadow:false});this.foam.rotation.x=-Math.PI/2;this.foam.scale.set(31.6,24,1);this.foam.position.y=-.86;s.add(this.foam);
    const free=(x,z,r)=>pts.every(p=>(p.x-x)**2+(p.z-z)**2>r*r);
    const spread=(n,r,min,max,edge=false)=>{const out=[];let guard=0;while(out.length<n&&guard++<6000){const x=(rnd()-.5)*56,z=(rnd()-.5)*42,e=Math.hypot(x/29,z/22);if(e>.95||(edge&&e<.7)||!free(x,z,r))continue;out.push({p:[x,height(x,z),z],r:rnd()*6.3,s:min+rnd()*(max-min)})}return out};
    scatter(s,'p_tuft',spread(520,1.7,.7,1.4),false);
    scatter(s,'p_flower',spread(90,1.7,.8,1.3),false);scatter(s,'p_flower2',spread(90,1.7,.8,1.3),false);
    scatter(s,'p_pine',spread(55,3,.8,1.6,true));scatter(s,'p_birch',spread(22,3,.7,1.15,true));
    scatter(s,'p_rock',spread(30,2.4,.4,1.2));scatter(s,'p_mushroom',spread(14,2.2,.5,1));
    for(const [n,x,z,r,sc] of [['p_cabin',-8,-5,.5,1.4],['p_stabbur',8,7,-.6,1.3],['p_cabin',9,-7,-.4,1.1],['p_troll',-9,7,.7,1.5],['p_sheep',-6,6,2,1],['p_sheep',-7.5,4.5,-1,1],['p_sheep',8,3,.3,1],['p_lantern',-3,-9,0,1.3],['p_lantern',3,9,3,1.3],['p_fence',-9,8.8,0,1.3],['p_fence',-6.4,8.8,0,1.3]]){
      const m=model(n,sc);m.position.set(x,height(x,z),z);m.rotation.y=r;s.add(m);
    }
    for(const [n,h,x,z,r] of [['statue',5,-10.5,1.5,1],['chance',4,10.5,-1.5,-1.2],['cauldron',2.2,-2.5,6.5,.4],['crystal',3,12.5,9,0],['crystal',2.2,-17,-6,2],['mushroom',3,-13,11,1],['mushroom',2.4,14,-10,0],['column',3,-18,3,.6],['column',2.6,19,4,2],['crates',2,6.5,-6.5,.3],['glowplant',2,2.5,-7,0],['glowplant',1.8,-3,-5.5,1]]){
      if(!free(x,z,2))continue;
      const m=hero(n,h);m.position.set(x,height(x,z),z);m.rotation.y=r;s.add(m);
    }
    for(let i=0;i<14;i++){const a=i/14*6.283+.2,m=model('p_peak',2.4+rnd()*3);m.position.set(Math.cos(a)*(75+rnd()*20),-2,Math.sin(a)*(68+rnd()*18));m.rotation.y=rnd()*6;m.traverse(o=>o.castShadow=false);s.add(m)}
    this.clouds=[];for(let i=0;i<10;i++){const m=model('p_cloud',1.5+rnd()*2);m.position.set((rnd()-.5)*140,16+rnd()*10,-30-rnd()*45);m.traverse(o=>o.castShadow=false);s.add(m);this.clouds.push(m)}
  }
  buildBoard(){
    const s=this.scene,B=this.G.board;
    const rim=new THREE.CylinderGeometry(1.2,1.34,.3,32),top=new THREE.CylinderGeometry(1,1.02,.1,32),dot=new THREE.CylinderGeometry(.19,.21,.14,12);
    this.icons=[];
    for(const n of B.nodes){
      const p=this.pos.get(n.id),[color,icon]=TILE[n.t];
      const a=prim(rim,'#e6d3a6',{rough:.45});a.position.set(p.x,.05,p.z);s.add(a);
      const b=prim(top,color,{rough:.35});b.position.set(p.x,.22,p.z);s.add(b);
      if(icon){const m=outline(model(icon,n.t==='shop'?.85:.8));m.position.set(p.x-.0,.3,p.z-.72);m.scale.multiplyScalar(.82);s.add(m);this.icons.push(m)}
      for(const nx of n.next){
        const q=this.pos.get(nx),d=q.clone().sub(p),len=d.length(),count=Math.max(1,Math.round((len-2.4)/.55));
        for(let i=0;i<count;i++){const k=(1.25+(len-2.5)*(i+.5)/count)/len;const m=prim(dot,'#fff1c9');m.position.copy(p).lerp(q,k);m.position.y=.08;s.add(m)}
      }
    }
  }
  /** Where player p stands on a node; players sharing a tile spread out in a ring. */
  slot(p,node){
    const at=this.pos.get(node).clone(),here=this.G.players.filter(q=>q===p||q.node===node||q.id===p.id).filter((q,i,l)=>l.findIndex(o=>o.id===q.id)===i);
    at.y=.3;
    if(here.length<2){at.z+=.2;return at}
    // the active player stands nearest the camera, the others fan out ahead of them
    const next=this.pos.get(this.G.board.next(node)[0]),dir=next.clone().sub(this.pos.get(node)).setY(0).normalize();
    const lead=this.G.currentId??0;
    if(p.id===lead)return at.addScaledVector(dir,-.75);
    const rest=here.filter(q=>q.id!==lead).sort((a,b)=>a.id-b.id),k=rest.findIndex(q=>q.id===p.id);
    const side=(k%2?1:-1)*(.85+Math.floor(k/4)*.2),fwd=Math.floor(k/2)*.75-.1;
    return at.addScaledVector(dir,fwd).add(new V(-dir.z*side,0,dir.x*side));
  }
  snap(p){this.toons[p.id].root.position.copy(this.slot(p,p.node))}
  head(id){return this.toons[id].root.position.clone().add(new V(0,2.45,0))}
  async move(p,to){
    const t=this.toons[p.id],a=t.root.position.clone(),b=this.slot({...p,node:to,id:p.id},to);
    this.moving.add(p.id);
    const d=b.clone().sub(a);t.root.rotation.y=Math.atan2(d.x,d.z);
    t.squash(-2.5);t.air=true;
    await tween(.26,k=>{t.root.position.lerpVectors(a,b,k);t.root.position.y+=Math.sin(k*Math.PI)*1.15});
    t.air=false;t.squash(-4.5);this.moving.delete(p.id);
    this.fx.burst(b,['#fff1c9','#d9b877'],9,3,2,.8);this.ring(b,'#fff1c9',.9);
  }
  ring(pos,color,size=1.6){
    const r=prim(new THREE.TorusGeometry(.5,.06,6,32),color,{emissive:1,shadow:false});r.rotation.x=Math.PI/2;r.position.copy(pos);r.position.y+=.08;r.material.transparent=true;this.scene.add(r);
    tween(.45,k=>{r.scale.setScalar(.3+k*size*2);r.material.opacity=1-k}).then(()=>{r.removeFromParent();r.geometry.dispose();r.material.dispose()});
  }
  float(target,text,color='#fff'){
    const at=typeof target==='number'?this.pos.get(target).clone().add(new V(0,2,0)):this.head(target.id);
    popText(this.scene,at,text,color);
  }
  async dice(n){
    const id=this.G.currentId??0;
    const faces=[1,2,3,4,5,6].map(v=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fffaf0';x.fillRect(0,0,128,128);x.strokeStyle='#ff4f6d';x.lineWidth=10;x.strokeRect(6,6,116,116);x.fillStyle='#2a1533';x.font='900 82px Trebuchet MS';x.textAlign='center';x.textBaseline='middle';x.fillText(v,64,70);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t});
    const mats=faces.map(map=>new THREE.MeshStandardMaterial({map,roughness:.35}));
    const die=new THREE.Mesh(new THREE.BoxGeometry(.9,.9,.9),mats);die.castShadow=true;this.scene.add(die);outline(die);
    const base=this.head(id).add(new V(0,.9,0));
    await tween(.7,k=>{die.position.copy(base);die.position.y+=Math.abs(Math.sin(k*Math.PI*2.5))*(1-k)*1.6;die.rotation.set((1-k)*14,(1-k)*11,(1-k)*7);die.scale.setScalar(k<.15?k/.15:1)});
    // face order of BoxGeometry is +x,-x,+y,-y,+z,-z: turn the rolled face toward the camera
    const rot=[[0,-Math.PI/2,0],[0,Math.PI/2,0],[Math.PI/2,0,0],[-Math.PI/2,0,0],[0,0,0],[0,Math.PI,0]][n-1];
    die.rotation.set(...rot);const yaw=Math.atan2(this.camera.position.x-base.x,this.camera.position.z-base.z);
    die.rotation.order='YXZ';die.rotation.y+=yaw;die.rotation.x-=.35;
    this.fx.burst(die.position,['#ffe24a','#fff'],18,4,4);this.float(this.G.players[id],String(n),'#ffe24a');
    await wait(.55);die.removeFromParent();die.geometry.dispose();mats.forEach(m=>{m.map.dispose();m.dispose()});
  }
  /** Fly an item model from a to b along an arc. */
  async lob(name,a,b,{h=3,time=.55,spin=10,scale=1.3,trail='#fff'}={}){
    const m=outline(model(name,scale));this.scene.add(m);let acc=0;
    await tween(time,k=>{m.position.lerpVectors(a,b,k);m.position.y+=Math.sin(k*Math.PI)*h;m.rotation.x=k*spin;m.rotation.y=k*spin*.6;if(++acc%2===0)this.fx.burst(m.position,[trail],1,.4,.5,.8)});
    m.removeFromParent();
  }
  async showItem(p,id){
    const m=outline(model('i_'+id,1.5)),at=this.head(p.id);this.scene.add(m);this.cine={at:this.toons[p.id].root.position.clone(),dist:6};
    this.toons[p.id].squash(4);
    await tween(.75,k=>{const e=Math.min(1,k*3);m.position.copy(at);m.position.y+=e*.5;m.scale.setScalar(1.5*e*(1+Math.sin(e*Math.PI)*.3));m.rotation.y=k*6});
    m.removeFromParent();this.cine=null;
  }
  async impact(p,color='#ffe24a',power=.5){
    const t=this.toons[p.id],at=t.root.position.clone();at.y+=1;
    this.shake.add(power);aberrate(power);t.hit();
    this.fx.burst(at,[color,'#fff','#ff8a3d'],Math.round(20+power*50),6,7,1.2);this.ring(t.root.position,color,2);
    await wait(.09);
    if(power>.55){const y=at.y-1;t.air=true;await tween(.55,k=>{t.root.position.y=y+Math.sin(k*Math.PI)*2.2;t.body.rotation.y=k*12.57});t.body.rotation.y=0;t.air=false;t.squash(-6)}
  }
  async explode(node,radius=1){
    const at=this.pos.get(node).clone();at.y+=.6;this.shake.add(.8);aberrate(1);slowmo(.35);
    this.fx.burst(at,['#ffb02e','#ff4f4f','#ffe24a','#55505f'],110,9,11,2);this.ring(at,'#ffb02e',3+radius);
    const ball=prim(new THREE.IcosahedronGeometry(1,2),'#ffb02e',{emissive:2.2,shadow:false});ball.material.transparent=true;ball.position.copy(at);this.scene.add(ball);
    await tween(.45,k=>{ball.scale.setScalar(.4+k*(1.6+radius*1.6));ball.material.opacity=1-k});
    ball.removeFromParent();ball.geometry.dispose();ball.material.dispose();
  }
  async strike(p){
    const at=this.toons[p.id].root.position.clone(),m=outline(model('i_bjelle',3.2));this.scene.add(m);this.cine={at,dist:11};
    const mark=prim(new THREE.RingGeometry(1,1.35,32),'#ff4f6d',{emissive:1.5,shadow:false});mark.rotation.x=-Math.PI/2;mark.position.copy(at).y+=.1;this.scene.add(mark);
    await tween(.6,k=>{mark.scale.setScalar(1.6-k*.6+Math.sin(k*30)*.07);m.position.set(at.x,at.y+14,at.z)});
    await tween(.25,k=>{m.position.y=at.y+14*(1-k*k)});
    this.impact(p,'#ffd54a',.95);await wait(.4);
    m.removeFromParent();mark.removeFromParent();this.cine=null;
  }
  async laser(p){
    const at=this.toons[p.id].root.position.clone();this.cine={at,dist:11};
    const beam=prim(new THREE.CylinderGeometry(.7,.7,40,20,1,true),'#6ffff0',{emissive:3,shadow:false});beam.material.transparent=true;beam.position.copy(at).y+=20;this.scene.add(beam);
    slowmo(.5);this.shake.add(1);aberrate(1.2);
    await tween(.9,k=>{beam.scale.set(1.4*Math.sin(k*Math.PI)+.05,1,1.4*Math.sin(k*Math.PI)+.05);beam.material.color.setHSL(.45+k*.35,1,.6);beam.material.emissive.copy(beam.material.color);if(k<.7)this.fx.burst(at,['#6ffff0','#b77bff'],4,5,9,1.4)});
    beam.removeFromParent();beam.geometry.dispose();beam.material.dispose();this.cine=null;
  }
  async confetti(pos){for(let i=0;i<4;i++){this.fx.burst(pos,['#ff4f6d','#ffe24a','#5fd35f','#3fa9f5','#b77bff'],70,6,10,1.1);await wait(.18)}}
  syncObjects(){
    const G=this.G;
    const sync=(map,list,name,scale,off)=>{
      for(const [k,o] of map)if(!list.includes(k)){o.removeFromParent();map.delete(k)}
      for(const it of list){
        let o=map.get(it);if(!o){o=outline(model(name,scale));this.scene.add(o);map.set(it,o)}
        o.position.copy(this.pos.get(it.node)).add(off);
      }
    };
    sync(this.trapObjs,G.traps,'i_musefelle',1.3,this.trapOff||(this.trapOff=new V(.55,.05,.45)));
    sync(this.trollObjs,G.monsters,'p_troll',.85,this.trollOff||(this.trollOff=new V(-.75,.05,-.3)));
  }
  update(dt){
    this.t+=dt;const G=this.G,t=this.t;
    this.syncObjects();
    G.players.forEach((p,i)=>{
      const toon=this.toons[i];
      if(!this.moving.has(i)&&!toon.air){
        const to=this.slot(p,p.node),r=toon.root.position;
        if(r.distanceToSquared(to)>40)r.copy(to);else r.lerp(to,1-Math.exp(-8*dt));
        const next=this.pos.get(G.board.next(p.node)[0]);
        const want=i===G.currentId&&!this.cine?Math.atan2(next.x-r.x,next.z-r.z):0;
        let d=want-toon.root.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));toon.root.rotation.y+=d*(1-Math.exp(-6*dt));
      }
      if(toon.mode!=='victory')toon.mode=p.hp<=0?'defeat':'idle';
      toon.update(dt);
      this.tags[i].position.copy(toon.root.position).y+=2.3;
    });
    const gp=this.pos.get(G.goblet);
    this.goblet.position.set(gp.x,1.55+Math.sin(t*2)*.18,gp.z-.6);this.goblet.rotation.y=t;
    this.halo.position.set(gp.x,.36,gp.z);this.halo.scale.setScalar(1+Math.sin(t*4)*.05);
    for(const m of this.icons)m.rotation.y=Math.sin(t*1.5+m.position.x)*.25;
    for(const c of this.clouds){c.position.x+=dt*.6;if(c.position.x>80)c.position.x=-80}
    this.water.position.y=-.9+Math.sin(t*.8)*.05;this.foam.scale.set(31.6+Math.sin(t*1.2)*.3,24+Math.sin(t*1.2)*.25,1);
    this.arrow.position.copy(this.head(G.currentId??0)).y+=.75+Math.sin(t*5)*.14;this.arrow.rotation.y=t*3;
    this.fx.update(dt);this.updateCamera(dt);
  }
  updateCamera(dt){
    const G=this.G,id=this.cine?null:G.currentId??0;
    let pos,at;
    const portrait=this.camera.aspect<1?1.45:1;
    if(this.overview){pos=new V(0,44*portrait,27*portrait);at=new V(0,0,1)}
    else if(this.cine){at=this.cine.at.clone().add(new V(0,1,0));const d=this.cine.dist*portrait;pos=at.clone().add(new V(d*.35,d*.55,d*.8))}
    else{
      // behind the shoulder of the active player, looking along the path
      const r=this.toons[id].root.position,p=G.players[id],n1=this.pos.get(G.board.next(p.node)[0]);
      const n2=this.pos.get(G.board.next(G.board.next(p.node)[0])[0]);
      const dir=n1.clone().add(n2).multiplyScalar(.5).sub(this.pos.get(p.node)).setY(0).normalize();
      pos=r.clone().addScaledVector(dir,-6.6*portrait);pos.y=r.y+5*portrait;
      at=r.clone().addScaledVector(dir,3.2);at.y=r.y+.7;
    }
    const k=1-Math.exp(-3.2*dt);this.camPos.lerp(pos,k);this.camAt.lerp(at,1-Math.exp(-5*dt));
    this.camera.position.copy(this.camPos);this.camera.lookAt(this.camAt);this.shake.apply(this.camera,dt);
    this.st.follow(this.camAt);
  }
  dispose(){this.tags.forEach(disposeSprite)}
}
