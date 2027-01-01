// The jetty and stall stay in the harbor scene. All moving parts use the
// interaction root so leaving can discard them without changing world props.
const species = [
  ['Sild',4,0x86cce1,.40],['Makrell',7,0x399b86,.69],
  ['Torsk',11,0xc5a374,.87],['Sjøørret',18,0xef856b,.97],
  ['Gullkveite',35,0xffc832,1]
];
const gold=0xe4a54c,iron=0x213748,wood=0x895038,cream=0xffefc0;
const {sin,cos,PI}=Math;

export function pier(api,mode){
  const {T,root,cam,focus,print,box,cylinder,hit,notify,bank}=api;
  const purse=window.harborPurse;
  let alive=true;
  const vec=(...a)=>new T.Vector3(...a);
  const group=(parent,x=0,y=0,z=0)=>{
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  };
  const sphere=new T.IcosahedronGeometry(1,1),fin=new T.OctahedronGeometry();
  function mesh(p,geo,color,x,y,z,sx,sy,sz,bright=false){
    const mat=bright?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,flatShading:true});
    const o=new T.Mesh(geo,mat);p.add(o);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o;
  }
  function makeFish(parent,i){
    const g=group(parent),c=species[i][2];
    const tail=group(g,-.255);
    for(const side of [-1,1]){
      mesh(tail,fin,c,-.064,side*.046,0,.096,.055,.025).rotation.z=-.61*side;
      mesh(g,fin,c,.04,-.025,side*.061,.081,.047,.043).rotation.z=.38;
      mesh(g,sphere,cream,.174,.025,side*.055,.025,.025,.012);
      mesh(g,sphere,iron,.179,.028,side*.065,.016,.016,.007);
    }
    mesh(g,sphere,c,0,0,0,.264,.108,.074);
    mesh(g,sphere,cream,.02,-.042,0,.216,.074,.069);
    mesh(g,fin,c,-.028,.101,0,.105,.051,.018);
    for(let j=0;j<4;j++)mesh(g,fin,iron,-.133+j*.057,.06,.053,.013,.03,.009).rotation.z=.47;
    g.userData.tail=tail;return g;
  }
  function fit(fov,ratio){
    return Math.max(fov,2*Math.atan(ratio/Math.max(.3,cam.aspect))*180/PI);
  }
  function mark(p,text,x,y,z,w,h){
    const plaque=box(p,wood,x,y,z,w+.018,h+.018,.038);
    const face=print(p,text,x,y,z+.021,w,h,'#153f43','#ffedb7');
    return [plaque,face];
  }
  function dispose(){alive=false}

  if(mode==='market'){
    root.position.set(-10.28,1.535,7.95);root.rotation.y=PI/2;
    focus(-8.39,3.02,7.95,-10.28,1.80,7.95,fit(53,1.025));
    box(root,wood,0,-.02,0,2.81,.081,1.25);
    const trays=[],bell=group(root,.94,.055,.32);
    let elapsed=0,lastSale=-10;
    const coins=Array.from({length:7},(_,i)=>cylinder(root,gold,.83+i*.035,.14,.57,.06,.017));
    function sync(){
      trays.forEach(({fish,empty},i)=>{
        const count=purse.get().fish[i];
        fish.visible=count>0;empty.visible=!count;
      });
    }
    function sell(index){
      if(!alive)return;
      let n=0,sum=0;
      purse.update(d=>{
        d.fish.forEach((count,i)=>{
          if(index!==undefined&&index!==i)return;
          n+=count;sum+=count*species[i][1];d.fish[i]=0;
        });
        if(!n)return false;
        d.coins+=sum;
      });
      if(n){lastSale=elapsed;notify('Solgt '+n+' fisk · +'+sum+' mynter')}
      else notify(index===undefined?'Kurven er tom':'Ingen '+species[index][0].toLowerCase()+' i kurven');
      sync();
    }
    for(let i=0;i<5;i++){
      const tray=group(root,i%3*.93-.93,i<3?.264:.055,i<3?-.314:.31);
      box(tray,iron,0,0,0,.889,.05,.57);
      for(const side of [-1,1]){
        box(tray,wood,side*.42,.075,0,.043,.15,.568);
        box(tray,wood,0,.057,side*.265,.837,.113,.04);
      }
      if(i<3)box(tray,wood,0,-.12,0,.87,.22,.54);const fish=makeFish(tray,i);fish.position.set(0,.133,0);fish.rotation.x=-.83;
      fish.rotation.y=-.15;fish.scale.setScalar(1.17);
      const empty=print(tray,'Tomt',0,.036,0,.41,.165,'#183643','#978572');
      empty.rotation.x=-PI/2;
      const [name,price]=species[i];
      mark(tray,name+' · '+price,0,.07,.304,.75,.128);
      tray.traverse(o=>{if(o.isMesh)hit(o,()=>{if(fish.visible)sell(i)})});
      trays.push({fish,empty});
    }
    cylinder(bell,iron,0,.033,0,.206,.066);
    mesh(bell,sphere,gold,0,.093,0,.182,.168,.182);
    cylinder(bell,iron,0,.254,0,.021,.07);
    cylinder(bell,gold,0,.289,0,.061,.032);
    mark(bell,'Selg alt',0,.068,.277,.58,.128);
    const press=()=>sell();
    bell.traverse(o=>{if(o.isMesh)hit(o,press)});
    notify(bank.inventory()?'Velg en kasse eller ring i bjella for å selge alt':'Fisk ved brygga før du kommer hit');
    sync();
    function update(t,dt){
      elapsed+=dt;const age=elapsed-lastSale;
      bell.rotation.z=sin(age*38)*.18*Math.exp(-age*6);
      coins.forEach((coin,j)=>{
        const u=(age-j*.043)/.74;
        coin.visible=u>=0&&u<=1;
        if(coin.visible){coin.position.y=.19+sin(u*PI)*.4;coin.rotation.x=u*8}
      });
    }
    return {press,update,dispose};
  }

  root.position.set(0,0,25.62);root.rotation.y=PI;
  focus(0,1.7,25.06,0,.47,28.2,fit(54,.42));
  const grip=group(root,.257,1.175,-.129);
  const axis=vec(0,1,0);
  function align(o,a,b){
    const delta=b.clone().sub(a);
    o.position.copy(a).lerp(b,.5);o.scale.y=delta.length();
    o.quaternion.setFromUnitVectors(axis,delta.normalize());
  }
  function segment(p,col,a,b,r){
    const part=mesh(p,new T.CylinderGeometry(r,r,1,8),col,0,0,0,1,1,1);
    align(part,a,b);return part;
  }
  const tip=vec(.158,.42,-2.51);
  segment(grip,wood,vec(-.02,-.064,.26),vec(.031,.064,-.36),.041);
  const reel=group(grip,-.053,.008,-.296);
  for(let j=-1;j<=1;j++){
    cylinder(reel,gold,j*.036,0,0,.085,.015).rotation.z=PI/2;
  }
  cylinder(reel,iron,0,0,0,.068,.07).rotation.z=PI/2;
  box(reel,gold,-.054,.048,0,.015,.113,.019);
  cylinder(reel,wood,-.09,.103,0,.019,.073).rotation.z=PI/2;
  for(let j=1;j<=6;j++){
    const end=tip.clone().multiplyScalar(j/6);
    segment(grip,iron,tip.clone().multiplyScalar((j-1)/6),end,.024-.0027*j);
    segment(grip,gold,tip.clone().multiplyScalar(j/6-.016),end,.028-.0027*j);
  }
  const bob=group(root),ball=mesh(bob,sphere,0xf33b31,0,0,0,.12,.149,.12,true);
  cylinder(bob,cream,0,0,0,.122,.052);
  cylinder(bob,iron,0,.15,0,.018,.17);
  mesh(bob,sphere,0xffd658,0,.252,0,.043,.064,.043,true);
  const line=segment(root,cream,tip,vec(),.004);
  const rings=Array.from({length:3},()=>{
    const r=mesh(root,new T.TorusGeometry(1,.014,5,40),0xb3ffec,0,-.448,0,1,1,1,true);
    r.rotation.x=PI/2;return r;
  });
  const school=species.map((_,i)=>makeFish(root,i));
  let phase='idle',age=0,kind=0,round=0,delay=0,time=0;
  const enter=next=>{phase=next;age=0};
  function press(){
    if(!alive)return;
    if(phase==='idle'){
      const roll=Math.random();
      kind=species.findIndex(row=>roll<row[3]);round=0;
      delay=1.3+Math.random()*1.55;enter('cast');return;
    }
    if(phase==='wait'){
      enter('idle');notify('For tidlig! Vent på grønn dupp.');return;
    }
    if(phase!=='bite')return;
    if(!round){
      round=1;delay=.87+Math.random()*.76;enter('wait');
      notify('Kroken sitter! Vent på grønt igjen.');return;
    }
    enter('land');
    const xp=6+kind*3;
    purse.update(d=>{d.fish[kind]++;d.xp+=xp});
    notify(species[kind][0]+' · +'+xp+' XP · Verdt '+species[kind][1]+' mynter');
  }
  for(const o of [grip,bob,...school])o.traverse(child=>{if(child.isMesh)hit(child,press)});
  for(const ring of rings)hit(ring,press);
  notify('E · Kast ut og napp to ganger på grønt');
  function update(t,dt){
    time+=dt;age+=dt;
    if(phase==='cast'&&age>.69)enter('wait');
    if(phase==='wait'&&age>=delay)enter('bite');
    if(phase==='bite'&&age>1.42-.09*kind-.12*round+Math.min(bank.level()-1,5)*.034){
      enter('idle');notify('Fisken slapp unna. E for nytt kast.');
    }
    if(phase==='land'&&age>2.14)enter('idle');
    const idle=phase==='idle',bite=phase==='bite',landing=phase==='land';
    const cast=phase==='cast'?Math.min(age/.69,1):idle?0:1;
    const reelIn=landing?Math.min(1,age/1.19):0;
    const water=cast*(1-reelIn);
    const pull=round&&phase==='wait'?Math.min(age/.48,1):round;
    bob.position.set(.15+water*(-.28+sin(time*1.5)*.13),.74-water*1.1+sin(cast*PI)*1.18+sin(reelIn*PI)*.89+.034*sin(time*4),-2.51-water*(2.62-pull*1.32));
    bob.rotation.z=sin(time*3)*.1;
    if(bite){bob.position.y+=.077*sin(age*22);bob.rotation.z+=.46*sin(age*14)}
    ball.material.color.setHex(bite?0x48ff78:0xf33b31);
    grip.rotation.x=.023*sin(time*2)+.33*sin(cast*PI)-.177*water+(bite?.056*sin(age*20):0)+.115*reelIn;
    reel.rotation.x=(cast+pull+reelIn)*PI*7;
    align(line,tip.clone().applyQuaternion(grip.quaternion).add(grip.position),bob.position.clone().add(vec(0,.28,0)));
    rings.forEach((r,i)=>{
      r.visible=bite||phase==='wait';
      r.material.color.setHex(bite?0x6cff9c:0xffefbe);
      r.position.x=bob.position.x;r.position.z=bob.position.z;
      r.scale.setScalar(.16+((age*(bite?1.65:.59)+i/3)%1)*(bite?.83:.35));
    });
    school.forEach((o,i)=>{
      o.visible=i===kind&&(landing||bite);
      if(!o.visible)return;
      o.position.copy(bob.position);
      o.position.x-=.25;o.position.y+=landing?-.14:sin(age*PI*2)*.13;
      o.rotation.z=landing?.5+.24*sin(age*7):-.09;
      o.userData.tail.rotation.y=sin(age*25)*.59;
      o.scale.setScalar(1.4);
    });
  }
  update(0,0);
  return {press,update,dispose};
}
