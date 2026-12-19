const $=id=>document.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=(a,b)=>a+Math.random()*(b-a);

let AC=null;
function beep(f,d=.1,type='square',v=.04,slide=0,delay=0){
 if(!AC)return;try{const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
 if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d);}catch(e){}
}
function noise(d=.3,v=.15){
 if(!AC)return;try{const n=AC.sampleRate*d,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);
 for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
 const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(AC.destination);s.start();}catch(e){}
}
const sfx={
 tick:()=>beep(220+Math.random()*80,.05,'square',.025),
 coin:()=>{beep(988,.08,'square',.04);beep(1319,.15,'square',.04,0,.07);},
 win:n=>{for(let i=0;i<Math.min(6,2+n);i++)beep(520+i*110,.12,'triangle',.05,0,i*.07);},
 big:()=>{for(let i=0;i<8;i++)beep(440+i*90,.15,'square',.05,0,i*.06);},
 thud:()=>{beep(70,.4,'sawtooth',.12,-40);noise(.25,.12);},
 charm:()=>{beep(784,.1,'triangle',.05);beep(1175,.2,'triangle',.05,0,.09);},
 buy:()=>{beep(660,.08,'square',.04);beep(880,.12,'square',.04,0,.08);},
 no:()=>beep(130,.2,'sawtooth',.06),
 lever:()=>{beep(180,.25,'sawtooth',.04,120);noise(.12,.08);},
 luck:()=>{beep(1568,.1,'triangle',.05);beep(2093,.18,'triangle',.05,0,.08);},
 shot:()=>{noise(.35,.3);beep(90,.3,'sawtooth',.1,-50);},
 click:()=>beep(1500,.02,'square',.03),
 ring:()=>{for(let i=0;i<6;i++){beep(1400,.07,'square',.04,0,i*.12);beep(1100,.07,'square',.04,0,i*.12+.06);}},
 fall:()=>beep(600,1.2,'sawtooth',.07,-560)
};

const SYM={c:{w:12,v:3},l:{w:10,v:5},v:{w:7,v:8},b:{w:5,v:12},d:{w:3,v:25},s:{w:2,v:50},k:{w:2.5,v:0}};
const KEYS=Object.keys(SYM);
const PAL={r:'#d8261c',R:'#ff8a7a',g:'#2f9e2f',G:'#86e886',y:'#f2d21b',Y:'#fff39a',o:'#e08a1a',e:'#e8b923',E:'#fff0a0',c:'#2fc4e8',C:'#c4f4ff',b:'#1d6fa5',w:'#f2f2ea',k:'#1a1218'};
const ART={
 c:['....gg..','...g.g..','..g..g..','.rr..rr.','rRr.rRr.','rrr.rrr.','.rr..rr.','........'],
 l:['........','..yyyy..','.yYyyyy.','yYyyyyyy','yyyyyyoy','.yyyyoy.','..yyyy..','........'],
 v:['.gg..gg.','gGGggGGg','.gggggg.','..gGGg..','.gggggg.','gGGggGGg','.gg..gg.','...gg...'],
 b:['...ee...','..eeee..','.eEeeee.','.eEeeee.','.eeeeee.','eeeeeeee','eeeeeeee','...ee...'],
 d:['..cccc..','.cCwcbc.','cCwcccbc','.cccccb.','..cccb..','...cb...','........','........'],
 s:['rrrrrrrr','RRRRRrrr','.....rr.','....rr..','...rr...','..rr....','..rr....','..rr....'],
 k:['..wwww..','.wwwwww.','wwwwwwww','wkkwwkkw','wkkwwkkw','.wwkkww.','.wwwwww.','..w.w.w.']
};
function sprite(g,k,cx,cy,s){
 const a=ART[k],x0=cx-4*s,y0=cy-4*s;g.fillStyle=PAL.k;
 for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(a[y][x]!=='.')[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>g.fillRect(x0+(x+dx)*s,y0+(y+dy)*s,s,s));
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){const ch=a[y][x];if(ch!=='.'){g.fillStyle=PAL[ch];g.fillRect(x0+x*s,y0+y*s,s,s);}}
}
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
window.RTIERS=[{n:'Vanlig',c:'#9aa48a'},{n:'Uvanlig',c:'#6ad46a'},{n:'Sjelden',c:'#5aa8ff'},{n:'Legendarisk',c:'#ffd24a'},{n:'Mystisk',c:'#d05aff'}];
const CHARMS=[
 {id:'cat',e:'🐱',n:'Lucky Cat',cost:1,r:0,d:'Når 3+ mønstre treffer i ett spinn, tjener du mynter lik renten din.'},
 {id:'food',e:'🥫',n:'Kattemat',cost:4,r:1,d:'+2 spinn per runde.'},
 {id:'fcoin',e:'🪙',n:'Falsk mynt',cost:1,r:0,d:'Tilfeldig (10 %): +1 ekstra spinn og Luck +4 i det spinnet.'},
 {id:'shoe',e:'🐴',n:'Hestesko',cost:3,r:0,d:'Sjarmer som utløses tilfeldig, utløses dobbelt så ofte.'},
 {id:'pepper',e:'🌶️',n:'Grønn pepper',cost:2,r:0,d:'Tilfeldig (15 %): Luck +7 i dette spinnet.'},
 {id:'d4',e:'🎲',n:'D4',cost:2,r:0,d:'Tilfeldig (30 %): omkast alle symboler utenfor mønstre.'},
 {id:'clover',e:'🍀',n:'Kløverbilde',cost:3,r:1,d:'Kløver er permanent verdt +2 mer.'},
 {id:'bellp',e:'🔔',n:'Klokkebilde',cost:3,r:1,d:'Bjeller dukker opp oftere.'},
 {id:'purse',e:'👛',n:'Bestemors pung',cost:2,r:0,d:'Renten øker med +5 prosentpoeng.'},
 {id:'hamsa',e:'🪬',n:'Hamsa',cost:2,r:1,d:'Mønstre utløses to ganger i første spinn av hver runde.'},
 {id:'rhamsa',e:'🧿',n:'Snudd Hamsa',cost:3,r:0,d:'Luck +7 i siste spinn av hver runde.'},
 {id:'skullc',e:'☠️',n:'Dødningehodet',cost:3,r:1,d:'Hodeskallen dukker opp oftere. Tre på rad starter Dealerens runde.'},
 {id:'ring',e:'💍',n:'Diamantring',cost:4,r:2,d:'Diamanter er verdt dobbelt.'},
 {id:'basket',e:'🧺',n:'Kirsebærkurv',cost:2,r:0,d:'Kirsebær dukker opp oftere og er verdt +1.'}
];
const cInfo=id=>CHARMS.find(c=>c.id===id)||CHARMS.find(c=>c.id===String(id).split('~')[0]);
const debtFor=n=>[40,80,140,230,370,580,900][n-1]||Math.round(900*Math.pow(1.6,n-7));

let st,D,grid=['c','l','v','b','d','c','l','v','b'],winCells=[],spinning=[false,false,false],pulse=0;
const hi=()=>+localStorage.getItem('s2a_hi')||1;
const has=id=>st.charms.some(x=>x===id||String(x).split('~')[0]===id);
const roundSpins=()=>7+(has('food')?2:0);
const rate=()=>.07+(has('purse')?.05:0);
const interest=()=>Math.min(12,Math.floor(st.coins*rate()));
function symVal(k){let v=SYM[k].v;if(k==='v'&&has('clover'))v+=2;if(k==='c'&&has('basket'))v+=1;if(k==='d'&&has('ring'))v*=2;return v;}
function newState(){return{deadline:1,round:1,spinNo:0,spinsLeft:7,debt:debtFor(1),paid:0,coins:25,tickets:4,charms:[],offers:[],busy:false,duel:false,over:false,final:false,count:0,falling:false,phoneUsed:false,seated:false,stash:[],pm:{row:1,col:1,diag:2},pu:{row:0,col:0,diag:0}};}

let toastT=0;
function toast(t,ms=2400){$('toast').textContent=t;toastT=performance.now()+ms;}
function hud(){
 $('hud').innerHTML=(st.duel&&D)?duelHudHTML():'🪙 Mynter <b>'+st.coins+'</b><br>🎟️ Billetter <b>'+st.tickets+'</b><br>Spinn igjen <b>'+st.spinsLeft+'</b><br>Rente <b>'+Math.round(rate()*100)+'%</b> (+'+interest()+')';
 $('debt').innerHTML='Frist <b>'+st.deadline+'</b> · Runde <b>'+Math.min(st.round,3)+'/3</b><br>Gjeld <b>'+st.debt+'</b><br>Innbetalt <b>'+st.paid+'</b><br><span style="color:#8a7a60">Rekord: frist '+hi()+'</span>';
 drawATM();drawBoards();
}

const cv=$('gl');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:false});
function resize(){const RS=Math.max(1.5,innerWidth/1280),w=Math.max(320,Math.floor(innerWidth/RS)),h=Math.max(200,Math.floor(innerHeight/RS));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
const scene=new THREE.Scene();scene.background=new THREE.Color(0x070504);scene.fog=new THREE.Fog(0x070504,2.5,11);
const camera=new THREE.PerspectiveCamera(75,1,.1,40);camera.rotation.order='YXZ';camera.position.set(0,1.6,0);
addEventListener('resize',resize);resize();

const SNAP=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n gl_Position.xy=floor(gl_Position.xy/gl_Position.w*vec2(800.,450.)+.5)/vec2(800.,450.)*gl_Position.w;');};return m;};
function ctex(w,h,fn,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn(g,w,h);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;return t;}
const rust=(rx,ry)=>ctex(128,128,(g,w,h)=>{
 g.fillStyle='#4a3626';g.fillRect(0,0,w,h);
 const cols=['#5a4130','#3a2a1e','#6a4a2c','#2e2218','#7a4a22'];
 for(let i=0;i<1600;i++){g.fillStyle=cols[Math.floor(Math.random()*5)];g.fillRect(Math.random()*w,Math.random()*h,2,2);}
 for(let i=0;i<16;i++){g.fillStyle='rgba(170,80,20,'+rnd(.2,.45)+')';g.fillRect(Math.random()*w,0,rnd(2,7),rnd(30,128));}
 for(let i=0;i<5;i++){g.fillStyle='rgba(20,14,8,.35)';g.fillRect(Math.random()*w,Math.random()*h,rnd(8,26),rnd(4,12));}
 g.fillStyle='#1c130c';g.fillRect(0,0,w,3);g.fillRect(0,0,3,h);g.fillRect(0,h/2-1,w,2);
 [[10,10],[w-14,10],[10,h/2+8],[w-14,h/2+8],[10,h-14],[w-14,h-14]].forEach(([x,y])=>{g.fillStyle='#8a6a44';g.fillRect(x,y,5,5);g.fillStyle='#1c130c';g.fillRect(x+3,y+3,2,2);});
 for(let y=70;y<h;y++){g.fillStyle='rgba(0,0,0,'+((y-70)/120)+')';g.fillRect(0,y,w,1);}
},rx,ry);
const concrete=(rx,ry)=>ctex(128,128,(g,w,h)=>{g.fillStyle='#3e3b35';g.fillRect(0,0,w,h);
 for(let i=0;i<1500;i++){const s=Math.floor(Math.random()*30-15);g.fillStyle='rgb('+(66+s)+','+(62+s)+','+(54+s)+')';g.fillRect(Math.random()*w,Math.random()*h,2,2);}
 for(let i=0;i<8;i++){g.fillStyle='rgba(20,16,12,'+rnd(.2,.4)+')';g.fillRect(Math.random()*w,Math.random()*h,rnd(10,40),rnd(6,20));}},rx,ry);
const metal=(col)=>ctex(64,64,(g,w,h)=>{g.fillStyle=col;g.fillRect(0,0,w,h);for(let i=0;i<160;i++){g.fillStyle='rgba(255,255,255,'+rnd(.02,.09)+')';g.fillRect(Math.random()*w,Math.random()*h,rnd(2,14),1);}
 for(let i=0;i<50;i++){g.fillStyle='rgba(120,50,10,'+rnd(.1,.35)+')';g.fillRect(Math.random()*w,Math.random()*h,rnd(1,5),rnd(2,12));}
 g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,h-6,w,6);});
const grate=ctex(32,32,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#3d372c';g.fillRect(0,0,w,5);g.fillRect(0,0,5,h);g.fillStyle='#74643f';g.fillRect(0,0,w,2);g.fillRect(0,0,2,h);g.fillStyle='rgba(160,70,20,.6)';g.fillRect(0,3,w,1);g.fillRect(3,0,1,h);},5,10);
const M=(map,col)=>SNAP(new THREE.MeshLambertMaterial({map,color:col||0xffffff}));
const B=col=>SNAP(new THREE.MeshBasicMaterial({color:col}));
const L=col=>SNAP(new THREE.MeshLambertMaterial({color:col}));
function box(w,h,d,m,x,y,z,parent){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);(parent||scene).add(b);return b;}
function plane(w,h,m,x,y,z,parent){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(x,y,z);(parent||scene).add(p);return p;}
function grp(x,y,z,ry){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;scene.add(g);return g;}
function label(text,color,w=1.8){const c=document.createElement('canvas');c.width=256;c.height=48;const g=c.getContext('2d');g.fillStyle=color;g.font='bold 30px Courier New';g.textAlign='center';g.fillText(text,128,34);
 const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,fog:false}));s.scale.set(w,w*48/256,1);scene.add(s);return s;}
function emojiSprite(e,s=.35){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.font='46px serif';g.textAlign='center';g.textBaseline='middle';g.fillText(e,32,36);
 const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));sp.scale.set(s,s,1);scene.add(sp);return sp;}
function canvasPlane(w,h,cw,ch,x,y,z,ry,parent){const c=document.createElement('canvas');c.width=cw;c.height=ch;const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;
 const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),B(0xffffff));p.material.map=t;p.position.set(x,y,z);if(ry)p.rotation.y=ry;(parent||scene).add(p);return{c,t,p};}

scene.add(new THREE.AmbientLight(0x5a4a3a,.7));
const bulbG=new THREE.Group();bulbG.position.set(0,3.4,0);scene.add(bulbG);
const bulb=new THREE.PointLight(0xffc47a,24,13,2);bulb.position.set(0,-.6,0);bulbG.add(bulb);
const bm=new THREE.Mesh(new THREE.SphereGeometry(.09,6,5),new THREE.MeshBasicMaterial({color:0xffe2a8}));bm.position.set(0,-.6,0);bulbG.add(bm);
box(.02,.55,.02,new THREE.MeshBasicMaterial({color:0x111111}),0,-.3,0,bulbG);
const pitLight=new THREE.PointLight(0xff3a12,9,9,2);pitLight.position.set(0,-1.4,0);scene.add(pitLight);

const HW=2.6,HL=5;
const wallR=M(rust(5,1.6)),wallL=M(rust(5,1.6)),wallN=M(rust(2.6,1.6)),wallS=M(rust(2.6,1.6));
box(.2,3.4,2*HL,wallL,-HW-.1,1.7,0);box(.2,3.4,2*HL,wallR,HW+.1,1.7,0);
box(2*HW+.4,3.4,.2,wallN,0,1.7,-HL-.1);box(2.05,3.4,.2,wallS,-1.775,1.7,HL+.1);box(2.05,3.4,.2,wallS,1.775,1.7,HL+.1);box(1.5,.9,.2,wallS,0,2.95,HL+.1);
const ce=plane(2*HW,2*HL,M(concrete(3,5),0xbbbbbb),0,3.4,0);ce.rotation.x=Math.PI/2;
const floorM=new THREE.Mesh(new THREE.PlaneGeometry(2*HW,2*HL),SNAP(new THREE.MeshLambertMaterial({map:grate,transparent:true,alphaTest:.5,side:THREE.DoubleSide})));floorM.rotation.x=-Math.PI/2;floorM.position.y=0;scene.add(floorM);
const pit1=plane(2*HW,2*HL,B(0x240804),0,-1.3,0);pit1.rotation.x=-Math.PI/2;
const pit2=plane(2*HW,2*HL,B(0x6a1a08),0,-2.6,0);pit2.rotation.x=-Math.PI/2;
const pipeM=L(0x5a3418);
[[-2.35,3.1,0,10,'z'],[2.35,3.1,0,10,'z'],[-2.0,2.8,0,10,'z']].forEach(([x,y,z,l])=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,l,6),pipeM);p.position.set(x,y,z);p.rotation.x=Math.PI/2;scene.add(p);});
box(5.2,.18,.18,pipeM,0,3.0,-3.2);box(5.2,.18,.18,pipeM,0,3.0,3.0);

const slotG=grp(-2.1,0,-1.5,Math.PI/2);
box(1.5,.3,1.1,M(metal('#2a1010')),0,.15,0,slotG);
box(1.4,1.9,.95,M(metal('#7a1414')),0,1.25,0,slotG);
box(1.25,1.25,.08,L(0x1a1210),0,1.55,.5,slotG);
box(1.7,.55,1.05,M(metal('#2c2622')),0,2.45,0,slotG);
box(1.45,.07,.1,M(metal('#b8a050')),0,.98,.5,slotG);
box(1.0,.2,.45,L(0x0e0a08),0,.72,.55,slotG);
box(.12,.9,.9,M(metal('#5a1010')),-.76,1.2,0,slotG);box(.12,.9,.9,M(metal('#5a1010')),.76,1.2,0,slotG);
const marq=canvasPlane(1.55,.42,160,44,0,2.45,.54,0,slotG);
{const g=marq.c.getContext('2d');g.fillStyle='#120c0a';g.fillRect(0,0,160,44);g.strokeStyle='#e8b923';g.lineWidth=3;g.strokeRect(2,2,156,40);g.fillStyle='#ffd24a';g.font='bold 30px Courier New';g.textAlign='center';g.fillText('S2A SLOTS',80,32);marq.t.needsUpdate=true;}
const bulbs=[];for(let i=0;i<9;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.045,5,4),new THREE.MeshBasicMaterial({color:0xffd24a}));b.position.set(-.8+i*.2,2.14,.56);slotG.add(b);bulbs.push(b);}
const scr=canvasPlane(1.1,1.1,256,256,0,1.55,.545,0,slotG);const sc=scr.c;const stex=scr.t;
const slotLight=new THREE.PointLight(0xff5a3a,5,5,2);slotLight.position.set(-1.0,1.7,-1.5);scene.add(slotLight);
const leverP=new THREE.Group();leverP.position.set(.86,1.35,.1);slotG.add(leverP);
box(.12,.12,.22,L(0x888888),0,0,0,leverP);
const stick=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.85,6),L(0xb0b0b0));stick.position.set(0,.42,0);leverP.add(stick);
const knob=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),SNAP(new THREE.MeshLambertMaterial({color:0xcc1111,emissive:0x440000})));knob.position.set(0,.88,0);leverP.add(knob);

const atmG=grp(-2.15,0,2.5,Math.PI/2);
box(.95,1.85,.7,M(metal('#2f3a2a')),0,.92,0,atmG);
box(.8,.6,.06,L(0x0a0a0a),0,1.38,.36,atmG);
const atmS=canvasPlane(.7,.5,128,96,0,1.38,.4,0,atmG);const atmC=atmS.c,atmT=atmS.t;
box(.5,.18,.06,L(0x222222),0,.96,.37,atmG);box(.4,.06,.04,L(0x000000),0,.7,.37,atmG);box(.4,.04,.04,L(0x55ff77),0,.6,.38,atmG);
const al=label('MINIBANK','#7dff9a',1.3);al.position.set(-1.6,2.1,2.5);
const atmLight=new THREE.PointLight(0x55ff77,3,4,2);atmLight.position.set(-1.2,1.6,2.5);scene.add(atmLight);
function drawATM(){const g=atmC.getContext('2d');g.fillStyle='#021a07';g.fillRect(0,0,128,96);g.fillStyle='#4dff7a';g.font='bold 11px Courier New';
 const T=['FRIST '+st.deadline+'  RUNDE '+Math.min(st.round,3)+'/3','GJELD   '+st.debt,'INNBETALT '+st.paid,'MANGLER '+Math.max(0,st.debt-st.paid),'RENTE '+Math.round(rate()*100)+'% (+'+interest()+')',st.final?'DØDSNEDTELLING!':'E = BETAL INN'];
 T.forEach((t,i)=>g.fillText(t,6,16+i*14));atmT.needsUpdate=true;}

const storeG=grp(2.1,0,-3.0,-Math.PI/2);

