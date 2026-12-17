box(1.2,2.1,.9,M(metal('#3a2a4a')),0,1.05,0,storeG);
box(1.0,.95,.06,L(0x0a0610),0,1.35,.46,storeG);
const stS=canvasPlane(.9,.85,96,88,0,1.35,.5,0,storeG);const storeC=stS.c,storeT=stS.t;
box(1.0,.12,.5,L(0x111111),0,.5,.5,storeG);
const sl2=label('BUTIKK','#ffb347',1.2);sl2.position.set(1.7,2.35,-3.0);
const stLight=new THREE.PointLight(0xffa040,3,4,2);stLight.position.set(1.3,1.6,-3.0);scene.add(stLight);
function drawStore(){const g=storeC.getContext('2d');g.fillStyle='#1a0f24';g.fillRect(0,0,96,88);g.textAlign='center';
 for(let i=0;i<3;i++){const o=st.offers[i];g.fillStyle='#2a1a3a';g.fillRect(4+i*30,6,28,52);
  if(o){g.strokeStyle=RAR(cInfo(o).cost)[0];g.lineWidth=1;g.strokeRect(4.5+i*30,6.5,27,51);drawPix(g,o,6+i*30,12,2);g.fillStyle='#ffd24a';g.font='bold 9px Courier New';g.fillText(cInfo(o).cost+'\ud83c\udf9f',18+i*30,54);}}
 g.fillStyle='#ffd24a';g.font='bold 10px Courier New';g.fillText('E = HANDLE',48,78);storeT.needsUpdate=true;}

const drG=grp(2.15,0,-.5,-Math.PI/2);
box(1.1,.95,.7,M(metal('#4a3a28')),0,.48,0,drG);
for(let i=0;i<4;i++){box(1.0,.2,.05,M(metal('#6a5a3c')),0,.14+i*.22,.36,drG);box(.22,.04,.05,L(0x111111),0,.14+i*.22,.4,drG);}
const dl=label('SKUFFER','#ffd24a',1.1);dl.position.set(1.8,1.75,-.5);
let deskSprites=[];
function rebuildDesk(){deskSprites.forEach(s=>scene.remove(s));deskSprites=[];
 st.charms.forEach((id,i)=>{const t=new THREE.CanvasTexture(charmCanvas(id));t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));s.scale.set(.27,.27,1);scene.add(s);
  const by=1.12+Math.floor(i/3)*.3;s.position.set(2.0,by,-.8+(i%3)*.3);s.userData={id,base:by,pop:0};deskSprites.push(s);});}

const phG=grp(2.5,1.5,2.0,-Math.PI/2);
box(.34,.42,.12,L(0x141414),0,0,0,phG);
const dial=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.03,10),L(0x777766));dial.rotation.x=Math.PI/2;dial.position.set(0,-.02,.08);phG.add(dial);
box(.42,.07,.07,L(0x0c0c0c),0,.26,.04,phG);
const phL=label('TELEFON','#bbbbbb',.9);phL.position.set(2.1,2.05,2.0);

const toiletG=grp(-1.9,0,-4.5,0);
const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.24,.17,.4,8),M(metal('#8a8a80')));bowl.position.set(0,.25,.05);toiletG.add(bowl);
box(.5,.55,.2,M(metal('#8a8a80')),0,.6,-.25,toiletG);

const doorM=box(1.5,2.5,.12,M(metal('#3a3028')),0,1.25,HL-.05);
box(.5,.14,.04,B(0x0a0a0a),0,.65,-.07,doorM);
const exitL=label('UTGANG','#ff5a4a',1.0);exitL.position.set(0,2.8,HL-.3);
const doorLamp=new THREE.PointLight(0xff2010,0,5,2);doorLamp.position.set(0,2.5,HL-.8);scene.add(doorLamp);

const symB=canvasPlane(1.3,1.3,160,160,-.75,1.7,-HL+.02);
const patB=canvasPlane(1.3,1.3,160,160,.75,1.7,-HL+.02);
function weights(luck){return KEYS.map(k=>{let w=SYM[k].w;if(k==='b'&&has('bellp'))w+=3;if(k==='c'&&has('basket'))w+=4;if(k==='k'&&has('skullc'))w+=3;if('vbds'.includes(k))w*=1+.12*(luck||0);return w;});}
function drawBoards(){
 let g=symB.c.getContext('2d');g.fillStyle='#0c0a08';g.fillRect(0,0,160,160);g.strokeStyle='#b8862b';g.lineWidth=2;g.strokeRect(2,2,156,156);
 g.fillStyle='#ffd24a';g.font='bold 13px Courier New';g.textAlign='center';g.fillText('SYMBOLER',80,17);
 const w=weights(0),tot=w.reduce((a,b)=>a+b,0);g.textAlign='left';g.font='bold 12px Courier New';
 KEYS.forEach((k,i)=>{const y=34+i*19;sprite(g,k,22,y,1.5);g.fillStyle='#e7dccb';g.fillText(k==='k'?'BUCK':'x'+symVal(k),42,y+4);g.fillStyle='#8a7a60';g.fillText(Math.round(w[i]/tot*100)+'%',112,y+4);});
 symB.t.needsUpdate=true;
 g=patB.c.getContext('2d');g.fillStyle='#0c0a08';g.fillRect(0,0,160,160);g.strokeStyle='#b8862b';g.lineWidth=2;g.strokeRect(2,2,156,156);
 g.fillStyle='#ffd24a';g.font='bold 13px Courier New';g.textAlign='center';g.fillText('MØNSTRE',80,17);
 LINES.forEach((ln,i)=>{const ox=12+(i%4)*37,oy=30+Math.floor(i/4)*60;for(let c=0;c<9;c++){g.fillStyle=ln.includes(c)?'#ffd24a':'#2a2018';g.fillRect(ox+(c%3)*10,oy+Math.floor(c/3)*10,9,9);}g.fillStyle=lineMult(i)>1?'#ffd24a':'#8a7a60';g.font='bold 11px Courier New';g.fillText('x'+lineMult(i),ox+15,oy+42);});
 patB.t.needsUpdate=true;
}

const things=[
 {p:new THREE.Vector3(-1.6,1.2,-1.5),t:()=>st.spinsLeft>0?'E: Trekk i spaken ('+st.spinsLeft+' spinn igjen)':'Ingen spinn igjen',a:()=>pull()},
 {p:new THREE.Vector3(-1.7,1.2,2.5),t:()=>'E: Betal inn gjeld ('+Math.max(0,st.debt-st.paid)+' mangler)',a:()=>deposit()},
 {p:new THREE.Vector3(1.6,1.2,-3.0),t:()=>'E: Åpne butikken',a:()=>openShop()},
 {p:new THREE.Vector3(1.7,1.0,-.5),t:()=>'E: Se sjarmene dine',a:()=>openCharms()},
 {p:new THREE.Vector3(2.2,1.5,2.0),t:()=>st.phoneUsed?'Telefonen er stille':'E: Ring (gratis nytt butikkutvalg)',a:()=>usePhone()}
];

const parts=[],floaters=[];
const coinM=new THREE.MeshBasicMaterial({color:0xffd24a});
function spawnCoins(n){for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.02,6),coinM);m.position.set(-1.5,.8,-1.5+rnd(-.2,.2));scene.add(m);parts.push({m,v:new THREE.Vector3(rnd(.8,2.4),rnd(1.5,3.2),rnd(-1.2,1.2)),life:1.6});}}
function floatText(t,color,x,y,z){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.font='bold 40px Courier New';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#000';g.strokeText(t,128,46);g.fillStyle=color;g.fillText(t,128,46);
 const tx=new THREE.CanvasTexture(c);tx.magFilter=THREE.NearestFilter;tx.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false,fog:false}));s.scale.set(1.4,.35,1);s.position.set(x,y,z);scene.add(s);floaters.push({s,life:1.5});}
let SK=[];let shake=0;let winFlash=0;function flash(a,col){const f=$('flash');f.style.background=col||'#ffd24a';f.style.opacity=a;}

let shownLines=[],popups=[];
const LCOL=['#ffd24a','#ff6b5a','#7dff9a','#6ad4ff','#ff9af0','#ffffff','#ffa24a','#b49cff'];
const cc=c=>[(c%3)*85+43,40+Math.floor(c/3)*72+36];
function drawScreen(){
 const g=sc.getContext('2d');g.fillStyle='#0d0710';g.fillRect(0,0,256,256);
 g.fillStyle='#1c0f14';g.fillRect(0,0,256,38);g.fillStyle='#ffb347';g.font='bold 20px Courier New';g.textAlign='center';g.fillText('SPINN '+st.spinsLeft+'   RUNDE '+Math.min(st.round,3)+'/3',128,25);
 for(let i=0;i<9;i++){const x=(i%3)*85+1,y=40+Math.floor(i/3)*72;const w=winCells.includes(i);
  g.fillStyle=w&&pulse%2?'#6a4d08':(w?'#4a3606':'#1d1222');g.fillRect(x+2,y+2,81,68);
  g.strokeStyle=w?'#ffd24a':'#4a3050';g.lineWidth=3;g.strokeRect(x+2,y+2,81,68);
  sprite(g,grid[i],x+42,y+36,w&&pulse%2?7:6);}
 g.save();g.lineCap='round';g.lineJoin='round';
 shownLines.forEach(idx=>{const ln=LINES[idx],col=SK.includes(idx)?'#ff2a1a':LCOL[idx],p=ln.map(cc);
  g.shadowColor=col;g.shadowBlur=14;g.strokeStyle=col;g.lineWidth=7;g.beginPath();g.moveTo(p[0][0],p[0][1]);g.lineTo(p[1][0],p[1][1]);g.lineTo(p[2][0],p[2][1]);g.stroke();
  g.shadowBlur=0;g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(p[0][0],p[0][1]);g.lineTo(p[1][0],p[1][1]);g.lineTo(p[2][0],p[2][1]);g.stroke();
  const tt=(pulse%6)/5,sg=tt<.5?[p[0],p[1],tt*2]:[p[1],p[2],tt*2-1];const sx2=sg[0][0]+(sg[1][0]-sg[0][0])*sg[2],sy2=sg[0][1]+(sg[1][1]-sg[0][1])*sg[2];g.fillStyle='#fff';g.shadowColor='#fff';g.shadowBlur=16;g.beginPath();g.arc(sx2,sy2,5,0,6.3);g.fill();g.shadowBlur=0;});
 g.restore();
 const now=performance.now();popups=popups.filter(q=>now-q.t0<1100);
 popups.forEach(q=>{const k=(now-q.t0)/1100;g.font='bold 26px Courier New';g.textAlign='center';g.lineWidth=5;g.strokeStyle='#000';g.fillStyle=q.col;g.globalAlpha=1-k*k;g.strokeText(q.text,q.x,q.y-k*30);g.fillText(q.text,q.x,q.y-k*30);g.globalAlpha=1;});
 g.fillStyle='rgba(0,0,0,.22)';for(let y=0;y<256;y+=3)g.fillRect(0,y,256,1);
 stex.needsUpdate=true;
}

function gen(luck){
 const t=weights(luck),tot=t.reduce((a,b)=>a+b,0);
 return Array.from({length:9},()=>{let r=Math.random()*tot;for(let i=0;i<KEYS.length;i++){if((r-=t[i])<0)return KEYS[i];}return 'c';});
}
function evaluate(res){
 let total=0,count=0,buck=false;const cells=new Set(),lines=[];
 LINES.forEach((ln,idx)=>{const [a,b,c]=ln;
  if(res[a]===res[b]&&res[b]===res[c]){
   if(res[a]==='k'){buck=true;ln.forEach(i=>cells.add(i));lines.push({ln,idx,val:0,buck:true});}
   else{const v=symVal(res[a])*lineMult(idx);total+=v;count++;ln.forEach(i=>cells.add(i));lines.push({ln,idx,val:v});}
  }else if(res[a]==='c'&&res[b]==='c'){total+=1;}
 });
 let jackpot=false;if(res[0]!=='k'&&res.every(x=>x===res[0])){jackpot=true;total+=symVal(res[0])*10;}
 return{total,count,buck,cells,lines,jackpot};
}
function charmFx(id){const c=cInfo(id);toast('\u2605 '+c.n+'!',1400);sfx.charm();const s=deskSprites.find(x=>x.userData.id===id);if(s)s.userData.pop=.6;}
function trig(id,p){if(!has(id))return false;if(Math.random()<Math.min(1,p*(has('shoe')?2:1))){charmFx(id);return true;}return false;}

async function pull(){
 if(st.busy||st.duel||st.over||st.falling||panelOpen())return;
 if(st.spinsLeft<=0){sfx.no();toast(st.final?'Betal gjelden i minibanken!':'Ingen spinn igjen.');return;}
 st.busy=true;st.spinsLeft--;st.spinNo++;const first=st.spinNo===1,last=st.spinsLeft===0;
 let luck=0;
 if(trig('fcoin',.10)){st.spinsLeft++;luck+=4;}
 if(trig('pepper',.15))luck+=7;
 if(last&&has('rhamsa')){luck+=7;charmFx('rhamsa');}
 hud();winCells=[];shownLines=[];popups=[];SK=[];toast('',1);sfx.lever();
 for(let t=0;t<10;t++){leverP.rotation.x=Math.min(1,t/6)*1.0;await sleep(18);}
 if(luck>0){sfx.luck();floatText('LUCK +'+luck,'#7dff9a',-1.3,2.3,-1.5);spawnCoins(6);}
 const res=gen(luck);const stop=[500,850,1200];const t0=performance.now();spinning=[true,true,true];
 while(performance.now()-t0<1250){
  for(let col=0;col<3;col++){if(spinning[col]&&performance.now()-t0>stop[col]){spinning[col]=false;[col,col+3,col+6].forEach(i=>grid[i]=res[i]);sfx.thud();shake=Math.max(shake,.012);}
   else if(spinning[col])[col,col+3,col+6].forEach(i=>grid[i]=KEYS[Math.floor(Math.random()*6)]);}
  sfx.tick();drawScreen();await sleep(60);
  if(!spinning.some(x=>x))break;
 }
 grid=res.slice();
 for(let t=10;t>=0;t--){leverP.rotation.x=Math.max(0,t/10)*1.0;await sleep(12);}
 let ev=evaluate(res);
 if(trig('d4',.30)){const r2=res.map((x,i)=>ev.cells.has(i)?x:gen(luck)[i]);grid=r2.slice();ev=evaluate(r2);drawScreen();await sleep(250);}
 let total=ev.total,mul=1;
 if(first&&has('hamsa')&&total>0){charmFx('hamsa');total*=2;mul=2;}
 if(has('cat')&&ev.count>=3){charmFx('cat');total+=interest();}
 if(ev.count>=2)total=Math.round(total*(1+.5*(ev.count-1)));
 st.coins+=total;winCells=[];shownLines=[];SK=[];
 if(ev.lines.length){
  for(let i=0;i<ev.lines.length;i++){const Lq=ev.lines[i];shownLines.push(Lq.idx);Lq.ln.forEach(c=>{if(!winCells.includes(c))winCells.push(c);});
   if(Lq.buck){SK.push(Lq.idx);sfx.shot();shake=Math.max(shake,.05);}
   else{const v=Lq.val*mul,mid=cc(Lq.ln[1]);beep(520+i*100,.14,'triangle',.05);beep(780+i*100,.1,'square',.03,0,.05);
    popups.push({x:mid[0],y:mid[1],text:'+'+v,col:LCOL[Lq.idx],t0:performance.now()});floatText('+'+v,LCOL[Lq.idx],-1.3,1.55+i*.22,-1.5+(i%2?.35:-.35));
    spawnCoins(Math.min(8,2+v));shake=Math.max(shake,.012+Math.min(.04,v*.0008));}
   for(let k=0;k<6;k++){pulse=k;drawScreen();await sleep(60);}}
 }
 if(total>0){
  sfx.win(ev.count);setTimeout(sfx.coin,250);spawnCoins(Math.min(24,3+total));
  floatText('+'+total,'#ffd24a',-1.3,2.0,-1.5);
  if(ev.count>=2){floatText('KOMBO x'+(1+.5*(ev.count-1)).toFixed(1)+'!','#ff9af0',-1.3,2.45,-1.5);sfx.big();flash(.5,'#ff9af0');shake=Math.max(shake,.07);}
  const tier=ev.jackpot?3:total>=200?3:total>=80?2:total>=30?1:0;
  if(tier>0)bigWin(tier);
  for(let i=0;i<5;i++){pulse=i;drawScreen();await sleep(100);}
  toast(ev.count+' mønster'+(ev.count===1?'':'e')+': +'+total+' mynter',2000);
 }else if(ev.lines.length){drawScreen();await sleep(500);}else{drawScreen();toast('Ingen mønstre.',1400);}
 hud();
 if(ev.buck){await sleep(900);await startDuel();}
 st.busy=false;
 if(st.spinsLeft<=0&&!st.duel)endRound();
}
function endRound(){
 if(st.final||st.over)return;
 const i=interest();st.coins+=i;st.tickets+=2;
 toast('Runde '+st.round+' ferdig. Rente +'+i+' · +2 billetter',2600);sfx.coin();
 if(i>0)floatText('Rente +'+i,'#7dff9a',-1.2,1.9,2.5);
 if(st.round>=3){
  st.final=true;
  if(st.paid>=st.debt){clearDeadline();return;}
  if(st.coins+st.paid>=st.debt){st.count=25;toast('SISTE FRIST! Betal gjelden i minibanken!',3000);}
  else{st.count=4;toast('Du klarer ikke gjelden...',3000);}
 }else{st.round++;st.spinNo=0;st.spinsLeft=roundSpins();}
 hud();drawScreen();
}
function deposit(){
 if(st.busy||st.duel||st.over||st.falling||panelOpen())return;
 const need=st.debt-st.paid;
 if(st.coins<=0){sfx.no();toast('Du har ingen mynter å betale inn.');return;}
 const amt=Math.min(st.coins,need);st.coins-=amt;st.paid+=amt;sfx.coin();floatText('-'+amt,'#ff8a7a',-1.2,1.9,2.5);
 if(st.paid>=st.debt)clearDeadline();else toast('Betalte '+amt+'. Mangler '+(st.debt-st.paid)+'.');
 hud();
}
function clearDeadline(){
 const skipped=st.final?0:(3-st.round);
 const tk=3+4*skipped,cb=10;st.tickets+=tk;st.coins+=cb;
 toast('FRIST KLART! +'+cb+' mynter, +'+tk+' billetter'+(skipped?' ('+skipped+' hoppet over runde'+(skipped>1?'r':'')+')':''),3500);
 sfx.ring();phoneRing=2.2;flash(.35,'#ffffff');shake=.08;
 st.deadline++;st.round=1;st.spinNo=0;st.spinsLeft=roundSpins();st.debt=debtFor(st.deadline);st.paid=0;st.final=false;st.count=0;st.phoneUsed=false;
 if(st.deadline>hi())localStorage.setItem('s2a_hi',st.deadline);
 restock();hud();drawScreen();
}
function usePhone(){
 if(st.busy||st.duel||st.over||panelOpen())return;
 if(st.phoneUsed){sfx.no();toast('Ingen svarer.');return;}
 st.phoneUsed=true;restock();sfx.ring();toast('Telefonen: nytt utvalg i butikken!',2500);
}
const RW=c=>c>=5?5:c>=4?15:c>=3?30:50;
function restock(){const p=CHARMS.filter(c=>!owns(c.id));const out=[];while(out.length<3&&p.length){const tot=p.reduce((a,c)=>a+RW(c.cost),0);let r=Math.random()*tot,i=0;for(;i<p.length;i++){r-=RW(p[i].cost);if(r<0)break;}i=Math.min(i,p.length-1);out.push(p.splice(i,1)[0].id);}st.offers=out;drawStore();}
function gameOver(){
 st.over=true;st.falling=true;const d=st.deadline;if(d>hi())localStorage.setItem('s2a_hi',d);
 sfx.fall();toast('Gitteret gir etter...',2000);$('count').style.display='none';floorM.visible=false;
 setTimeout(()=>{st.falling=false;panel('<h1 style="color:#c0392b">GJELDEN VANT</h1><p>Du nådde frist '+d+'. Rekord: frist '+hi()+'.</p><button class="btn" id="again">PRØV IGJEN</button>');$('again').onclick=()=>{newRun();closePanel(true);};},1500);
}

const CPAL={k:'#1a1218',w:'#f2f2ea',W:'#c8c8c0',g:'#8a8a84',d:'#3a3a40',r:'#d8261c',R:'#ff8a7a',o:'#e08a1a',y:'#f2d21b',Y:'#fff39a',e:'#e8b923',E:'#fff0a0',G:'#2f9e2f',L:'#86e886',b:'#1d6fa5',B:'#6ad4ff',c:'#2fc4e8',C:'#c4f4ff',p:'#8a3ab0',P:'#ff9af0',n:'#7a4a22',N:'#c8944a'};

