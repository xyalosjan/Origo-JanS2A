// Single-zero roulette. Payouts include the stake, all in fictional coins.
const sequence = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const red = n => sequence.indexOf(n) % 2 === 1;
const ink = n => !n ? '#157c54' : red(n) ? '#ba3343' : '#152237';
const pi = Math.PI, tau = 2*pi, step = tau/37;
const mod = a => ((a%tau)+tau)%tau;
const brass = '#e7af53', cream = '#fff2cd', wood = '#612c21';

export function roulette({T,root,box,cylinder,print,hit,stake,pay,settle,status}){
  const group = (p,x,y,z) => {
    const g = new T.Group(); g.position.set(x,y,z); p.add(g); return g;
  };
  // Draw directly onto the felt and the turning metal rotor. No DOM overlay.
  function enamel(parent,geometry,x,y,z,w,h,draw){
    const canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h; draw(canvas.getContext('2d'));
    const map = new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace; map.anisotropy=4;
    const surface=new T.Mesh(geometry,new T.MeshBasicMaterial({map,toneMapped:false}));
    surface.position.set(x,y,z); surface.rotation.x=-pi/2; parent.add(surface);
  }
  function ring(parent,y,r,t,color){
    const mesh = new T.Mesh(new T.TorusGeometry(r,t,8,96),
      new T.MeshStandardMaterial({color,roughness:.35,metalness:.3}));
    mesh.rotation.x=-pi/2;mesh.position.y=y;parent.add(mesh);return mesh;
  }
  const well=group(root,-1.035,0,-.195);
  cylinder(well,wood,0,.05,0,.67,.098);
  ring(well,.102,.631,.044,wood);
  ring(well,.145,.63,.008,brass);
  ring(well,.122,.598,.008,brass);
  const rotor=group(well,0,.101,0);
  const face= .544;
  enamel(rotor,new T.CircleGeometry(face,148),0,0,0,1024,1024,c=>{
    c.translate(512,512); c.textAlign='center'; c.textBaseline='middle';
    c.font='bold 43px Georgia';
    for(const n of sequence){
      c.fillStyle=ink(n); c.beginPath(); c.moveTo(0,0);
      c.arc(0,0,514,-pi/2-step/2,-pi/2+step/2); c.closePath(); c.fill();
      c.strokeStyle='#e6c590'; c.lineWidth=2; c.stroke();
      c.fillStyle=cream; c.fillText(String(n),0,-464,66);
      c.rotate(step);
    }
  });
  ring(rotor,.005,.544,.006,brass);
  ring(rotor,.006,.442,.005,brass);
  ring(rotor,.008,.357,.009,brass);
  // Pocket dividers move with the numbered wheel, independently of the outer rim.
  const fins=new T.InstancedMesh(new T.BoxGeometry(.005,.018,.084),new T.MeshStandardMaterial({color:brass}),37);
  const transform=new T.Object3D();
  for(let i=0;i<37;i++){
    const a=(i+.5)*step;
    transform.position.set(.4*Math.sin(a),.009,-.4*Math.cos(a));
    transform.rotation.y=-a; transform.updateMatrix(); fins.setMatrixAt(i,transform.matrix);
  }
  rotor.add(fins);
  cylinder(rotor,wood,0,.016,0,.346,.03);
  cylinder(rotor,'#202637',0,.037,0,.293,.015);
  ring(rotor,.046,.276,.007,brass);ring(rotor,.046,.245,.003,brass);
  cylinder(rotor,brass,0,.06,0,.125,.038);
  cylinder(rotor,wood,0,.115,0,.045,.11);
  const knob=cylinder(rotor,brass,0,.18,0,.067,.041);
  for(let s of [-1,1]){
    box(rotor,brass,0,.144,0,.414,.018,.025).rotation.y=s*pi/4;
    for(let j of [-1,1])cylinder(rotor,cream,.146*s,.144,.146*j,.027,.035);
  }
  const ball=new T.Mesh(new T.SphereGeometry(.024,16,12),new T.MeshStandardMaterial({color:'#fffdef',roughness:.22}));
  ball.position.set(0,.127,-.401);well.add(ball);

  const marker=group(root,0,0,0);marker.visible=false;
  cylinder(marker,brass,0,.014,0,.061,.024);
  cylinder(marker,'#1e426d',0,.029,0,.06,.015);
  ring(marker,.038,.047,.005,cream);
  cylinder(marker,brass,0,.039,0,.021,.009);
  const matLeft=-.279,matTop=-.867,cw=.154,ch=.203;
  const zones=[];
  function tile(col,row,w,h,label,color,multi,wins){
    zones.push({col,row,w,h,label,color,multi,wins,x:matLeft+(col+w/2)*cw,z:matTop+(row+h/2)*ch});
  }
  tile(0,0,1,3,'0',ink(0),36,n=>n===0);
  for(let n=1;n<=36;n++)tile(Math.ceil(n/3),2-(n-1)%3,1,1,String(n),ink(n),36,value=>value===n);
  for(let i=0;i<3;i++)tile(i*4+1,3,4,1,(1+i*12)+'–'+(12+i*12),'#18574c',3,n=>n>i*12&&n<=12+i*12);
  const outside=[
    ['1–18',n=>n<=18],['Partall',n=>n%2===0],['Rød',red],['Svart',n=>!red(n)],['Oddetall',n=>n%2===1],['19–36',n=>n>=19]
  ];
  outside.forEach(([label,test],i)=>tile(i*2+1,4,2,1,label,i===2?ink(1):i===3?ink(2):'#12483e',2,n=>n!==0&&test(n)));
  enamel(root,new T.PlaneGeometry(13*cw,5*ch),matLeft+6.5*cw,.007,matTop+2.5*ch,1560,800,c=>{
    c.fillStyle='#e9c77d'; c.fillRect(0,0,1560,800);
    c.textAlign='center'; c.textBaseline='middle';
    for(const {col,row,w,h,label,color} of zones){
      c.fillStyle=color;c.fillRect(col*120+2,row*160+2,w*120-4,h*160-4);
      c.fillStyle=cream;c.font=w===1?'bold 64px Georgia':'bold 49px Georgia';
      c.fillText(label,(col+w/2)*120,(row+h/2)*160,w*120-20);
    }
    c.fillStyle='#194338'; c.font='bold 68px Georgia'; c.fillText('✦',60,640);
  });
  const targetMaterial=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
  const targetGeometry=new T.PlaneGeometry(1,1);
  let choice=null,round=null,elapsed=0,rotation=0,rest=0,dead=false,bounce=0;
  for(const zone of zones){
    const target=new T.Mesh(targetGeometry,targetMaterial);
    target.position.set(zone.x,.009,zone.z);target.rotation.x=-pi/2;target.scale.set(zone.w*cw,zone.h*ch,1);root.add(target);
    hit(target,()=>{
      if(dead||round)return;
      choice=zone;marker.visible=true;marker.position.set(zone.x,.09,zone.z+.035);bounce=.2;
      status(zone.label+'   ·   '+zone.multi+'× ved treff   ·   Snurr');
    });
  }
  const plaque=print(root,'Tall 36×    ·    Dusin 3×    ·    Ute 2×',.355,.011,.34,1.23,.145,'#12483e',cream);
  plaque.rotation.x=-pi/2;
  box(root,brass,1.37,.028,.34,.66,.054,.257);
  const lever=group(root,1.37,.057,.34);
  const button=box(lever,'#b62835',0,.017,0,.62,.048,.221);
  const letters=print(lever,'SNURR',0,.043,0,.56,.172,'#b62835',cream);
  letters.rotation.x=-pi/2;
  function spin(){
    if(round||dead)return;
    if(!choice){status('Velg et felt på duken først');return}
    if(stake()<=0)return;
    const amount=pay();
    if(!amount)return;
    const slot=Math.floor(Math.random()*37),number=sequence[slot];
    // Bring the winning pocket to the front at rest. The ball approaches it counterclockwise.
    const turn=2*tau+mod(pi-slot*step-rotation);
    round={number,turn,slot,travel:4*tau+mod(rest-slot*step),payout:choice.wins(number)?amount*choice.multi:0};
    elapsed=0;status('Kulen ruller   ·   '+choice.label+'   ·   '+amount+' mynter');
  }
  hit(knob,spin);hit(button,spin);hit(letters,spin);
  function complete(){
    if(!round)return;
    const {payout,number,slot,turn}=round;round=null;
    rest=slot*step;rotation=mod(rotation+turn);rotor.rotation.y=-rotation;
    ball.position.set(0,.127,.4);lever.position.y=.057;
    settle(payout,number+' '+(!number?'grønn':red(number)?'rød':'svart'));
  }
  function update(t,dt){
    if(dead)return;
    if(bounce>0){bounce=Math.max(0,bounce-dt);marker.position.y=.008+2*bounce*bounce}
    if(!round)return;
    elapsed+=dt;
    const p=Math.min(1,elapsed/4.1),q=Math.min(1,p/.8);
    const theta=rotation+round.turn*(1-(1-p)**2);
    const phase=theta+rest-round.travel*(1-(1-q)**1.65);
    const fall=Math.max(0,Math.min(1,(p-.48)/.31)),radius=.574-.174*fall*fall;
    rotor.rotation.y=-theta;
    const hop=.027*Math.abs(Math.sin(4*pi*fall));
    ball.position.set(radius*Math.sin(phase),.127+hop+.016*(1-fall),-radius*Math.cos(phase));
    lever.position.y=.057-.027*Math.max(0,1-elapsed/.22);
    if(p>=1)complete();
  }
  status('Velg en sjetong og et felt på duken');
  return {update,press:spin,dispose(){dead=true;complete()}};
}
