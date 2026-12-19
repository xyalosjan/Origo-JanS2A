const CART={
 cat:['..k...','.kwk..','.kwwkk','.kwwww','.kwkww','.kwwwr','..kwww','.kkrrr','.kwwee','.kwwwe','.kwwww','..kkkk'],
 food:['..kkkk','.kWWWW','.kgggg','.krrrr','.krwrr','.krrrr','.kyyyy','.kyyyy','.kgggg','..kkkk'],
 fcoin:['...kkk','..keee','.keEEe','.keEee','keeeee','keeeek','keeeek','.keeee','.keeee','..keee','...kkk'],
 shoe:['..kk..','.kWWk.','.kWgk.','.kWdk.','.kWgk.','.kWgkk','.kWdgg','..kWgg','...kWW','....kk'],
 pepper:['.....k','....kn','..kkGG','.kLLGG','.kLGGG','.kLGGG','.kLGGG','..kGGG','..kGGG','...kGG','....kG','.....k'],
 d4:['.kkkkk','kwwwww','kwrrww','kwrrww','kwwwww','kwwwrr','kwwwrr','kwwwww','kwrrww','kwrrww','kwwwww','.kkkkk'],
 clover:['.kkk.k','kLLGkG','kLGGGG','.kGGGG','..kGGG','..kGGG','.kGGGG','kLGGGG','kLLGkG','.kkk.k','....kn','....kn'],
 bellp:['....kk','...kee','..keEe','..keEe','.keEee','.keeee','.keeee','keeeee','kkkkkk','...kdd','....kk'],
 purse:['..kkkk','..k...','..k...','.kkkkk','kppPPP','kpppPP','kpppPP','kpppee','kpppee','kpppPP','.kkkkk'],
 hamsa:['....kk','..k.kb','..kbkb','.kkbkb','.kbbbb','.kbbbb','.kbwww','.kbwkk','.kbwww','..kbbb','...kbb','....kk'],
 rhamsa:['...kkk','..kbbb','.kbwww','kbwBBB','kbwBkk','kbwBkk','kbwBBB','.kbwww','..kbbb','...kkk'],
 skullc:['..kkkk','.kwwww','kwwwww','kwkkww','kwkkww','kwwwkk','.kwwww','..kwkw','...kkk'],
 ring:['..kkkk','.kCCBB','..kBBB','...kBB','....kk','.keee.','ke....','ke....','ke....','.keeee','..kkkk'],
 basket:['....nn','...n..','..n...','.krr..','kRrrr.','krrrr.','.kkk..','kkkkkk','knNnNn','kNnNnN','knNnNn','.kkkkk']
};
const _gridCache={};
function charmGrid(id){if(_gridCache[id])return _gridCache[id];const half=CART[id]||CART.fcoin;const rows=half.map(r=>r+r.split('').reverse().join(''));const top=Math.floor((12-rows.length)/2);const out=[];for(let i=0;i<top;i++)out.push('.'.repeat(12));rows.forEach(r=>out.push(r));while(out.length<12)out.push('.'.repeat(12));return _gridCache[id]=out;}
function drawPix(g,id,x,y,s){const rows=charmGrid(id);for(let j=0;j<12;j++)for(let i=0;i<12;i++){const ch=rows[j][i];if(ch!=='.'){g.fillStyle=CPAL[ch];g.fillRect(x+i*s,y+j*s,s,s);}}}
const RAR=c=>{if(c&&typeof c==='object'){if(c.r!=null&&window.RTIERS)return[RTIERS[c.r].c,RTIERS[c.r].n];c=c.cost;}return RAR0(c);};const RAR0=c=>c>=5?['#ffd24a','Legendarisk']:c>=4?['#5aa8ff','Sjelden']:c>=3?['#6ad46a','Uvanlig']:['#9aa48a','Vanlig'];
const _iconC={},_iconU={};
function charmCanvas(id){if(_iconC[id])return _iconC[id];const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');const col=RAR(cInfo(id))[0];
 const gr=g.createLinearGradient(0,0,0,96);gr.addColorStop(0,'#2a1a3a');gr.addColorStop(1,'#0e0814');g.fillStyle=gr;g.fillRect(4,4,88,88);
 const rg=g.createRadialGradient(48,44,6,48,48,52);rg.addColorStop(0,col+'66');rg.addColorStop(1,col+'00');g.fillStyle=rg;g.fillRect(4,4,88,88);
 g.fillStyle='rgba(0,0,0,.5)';g.beginPath();g.ellipse(48,82,24,5,0,0,Math.PI*2);g.fill();
 drawPix(g,id,12,8,6);
 g.fillStyle='rgba(255,255,255,.13)';g.beginPath();g.moveTo(4,4);g.lineTo(50,4);g.lineTo(4,50);g.fill();
 g.strokeStyle=col;g.lineWidth=4;g.strokeRect(4,4,88,88);g.strokeStyle='#000';g.lineWidth=2;g.strokeRect(2,2,92,92);
 g.fillStyle='#fff';g.fillRect(79,8,2,8);g.fillRect(76,11,8,2);
 return _iconC[id]=c;}
function charmURL(id){return _iconU[id]||(_iconU[id]=charmCanvas(id).toDataURL());}
const PNAME={row:'Rader',col:'Kolonner',diag:'Diagonaler'};
const pkind=idx=>idx<3?'row':idx<6?'col':'diag';
const lineMult=idx=>st.pm[pkind(idx)];
const TIERS=[null,['BIG WIN','#ffd24a',22],['MEGA WIN','#ff9af0',45],['JACKPOT!!','#7dff9a',90]];
const coinG=new THREE.CylinderGeometry(.06,.06,.02,6);
function coinRain(n){for(let i=0;i<n;i++){const m=new THREE.Mesh(coinG,coinM);m.position.set(rnd(-1.3,1.3),rnd(3,3.3),rnd(-3,3));scene.add(m);parts.push({m,v:new THREE.Vector3(rnd(-.4,.4),rnd(-1,0),rnd(-.4,.4)),life:2.6});}}
function showBanner(t,col){const b=$('banner');b.textContent=t;b.style.color=col;b.style.display='block';b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');clearTimeout(showBanner.t);showBanner.t=setTimeout(()=>{b.style.display='none';},2600);}
async function bigWin(t){const T=TIERS[t],txt=T[0],col=T[1],n=T[2];showBanner(txt,col);winFlash=2.2+t;for(let i=0;i<=t;i++)setTimeout(sfx.big,i*260);coinRain(n*2);shake=Math.max(shake,.05+t*.03);for(let i=0;i<4+t*2;i++){flash(.5,i%2?col:'#ffffff');await sleep(120);}}
let ACTIVE_MAX=6;const STASH_MAX=8;
const owns=id=>st.charms.includes(id)||st.stash.includes(id);
const sellPrice=id=>Math.max(1,Math.floor(cInfo(id).cost/2));
function sellCharm(id,from){const a=st[from],i=a.indexOf(id);if(i<0)return;a.splice(i,1);st.tickets+=sellPrice(id);sfx.coin();toast('Solgte '+cInfo(id).n+' for '+sellPrice(id)+' billetter',2200);rebuildDesk();hud();}
function stashCharm(id){const i=st.charms.indexOf(id);if(i<0||st.stash.length>=STASH_MAX)return;st.charms.splice(i,1);st.stash.push(id);sfx.click();rebuildDesk();hud();}
function unstashCharm(id){const i=st.stash.indexOf(id);if(i<0||st.charms.length>=ACTIVE_MAX)return;st.stash.splice(i,1);st.charms.push(id);sfx.charm();rebuildDesk();hud();}
function charmCard(id,btns){const c=cInfo(id),r=RAR(c);const d=document.createElement('div');d.className='card';d.style.display='flex';d.style.gap='10px';d.style.alignItems='center';d.style.borderColor=r[0];
 d.innerHTML='<img src="'+charmURL(id)+'" style="width:72px;height:72px;image-rendering:pixelated;flex:none"><div style="flex:1"><b>'+c.n+'</b> <span style="color:'+r[0]+';font-size:12px">'+r[1]+'</span><br><span style="font-size:13px;color:#b8a98a">'+c.d+'</span></div>';
 const col=document.createElement('div');col.style.display='flex';col.style.flexDirection='column';
 btns.forEach(b=>{const x=document.createElement('button');x.className='btn';x.textContent=b.t;x.disabled=!!b.off;x.onclick=b.f;col.appendChild(x);});d.appendChild(col);return d;}
function openShop(){
 if(st.busy||st.duel||st.over)return;
 renderShop();
}
function renderShop(){
 panel('<h2 style="color:#ffb347">BUTIKKEN</h2><p>\ud83c\udf9f\ufe0f Billetter: <b>'+st.tickets+'</b> \u00b7 Aktive sjarmer: '+st.charms.length+'/'+ACTIVE_MAX+' \u00b7 Skuffer: '+st.stash.length+'/'+STASH_MAX+'</p><h3>Til salgs</h3><div id="offers"></div><button class="btn" id="rr">Bytt utvalg (1 \ud83c\udf9f\ufe0f)</button><h3>M\u00f8nsteroppgraderinger \u2013 linjemultiplikator</h3><div id="pat"></div><h3>Dine sjarmer \u2013 selg for halv pris</h3><div id="mine"></div><button class="btn" id="cl">Lukk (Esc)</button>');
 const full=st.charms.length+st.stash.length>=ACTIVE_MAX+STASH_MAX;
 st.offers.forEach(id=>{const c=cInfo(id);$('offers').appendChild(charmCard(id,[{t:'Kj\u00f8p '+c.cost+' \ud83c\udf9f\ufe0f',off:st.tickets<c.cost||full,f:()=>{st.tickets-=c.cost;if(st.charms.length<ACTIVE_MAX)st.charms.push(id);else{st.stash.push(id);toast('Aktive sjarmer er fulle \u2013 lagt i skuffene',2400);}st.offers=st.offers.filter(x=>x!==id);sfx.buy();rebuildDesk();drawStore();hud();renderShop();}}]));});
 ['row','col','diag'].forEach(k=>{const lv=st.pu[k],tier=lv>=5?3:lv>=3?2:lv>=1?1:0;const rc=['#9aa48a','#6ad46a','#5aa8ff','#ffd24a'][tier],rn=['Vanlig','Uvanlig','Sjelden','Legendarisk'][tier];const cost=3+2*lv,maxed=lv>=6;
  const d=document.createElement('div');d.className='card';d.style.borderColor=rc;d.style.display='flex';d.style.gap='10px';d.style.alignItems='center';
  d.innerHTML='<div style="width:72px;height:72px;flex:none;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:bold;color:'+rc+';border:3px solid '+rc+';background:#140c1c">\u00d7'+st.pm[k]+'</div><div style="flex:1"><b>'+PNAME[k]+'</b> <span style="color:'+rc+';font-size:12px">'+rn+' \u00b7 niv\u00e5 '+lv+'/6</span><br><span style="font-size:13px;color:#b8a98a">Alle '+PNAME[k].toLowerCase()+' betaler \u00d7'+st.pm[k]+'. Neste niv\u00e5: \u00d7'+(st.pm[k]+1)+'.</span></div>';
  const b=document.createElement('button');b.className='btn';b.textContent=maxed?'Maks':'Oppgrader '+cost+' \ud83c\udf9f\ufe0f';b.disabled=maxed||st.tickets<cost;b.onclick=()=>{st.tickets-=cost;st.pm[k]++;st.pu[k]++;sfx.buy();hud();renderShop();};d.appendChild(b);$('pat').appendChild(d);});
 if(!st.offers.length)$('offers').innerHTML='<p>Utsolgt. Nytt utvalg etter neste frist.</p>';
 st.charms.forEach(id=>$('mine').appendChild(charmCard(id,[{t:'Selg +'+sellPrice(id)+' \ud83c\udf9f\ufe0f',f:()=>{sellCharm(id,'charms');renderShop();}}])));
 st.stash.forEach(id=>$('mine').appendChild(charmCard(id,[{t:'Selg +'+sellPrice(id)+' \ud83c\udf9f\ufe0f',f:()=>{sellCharm(id,'stash');renderShop();}}])));
 if(!st.charms.length&&!st.stash.length)$('mine').innerHTML='<p style="color:#8a7a60">Du har ingen sjarmer \u00e5 selge.</p>';
 $('rr').disabled=st.tickets<1;$('rr').onclick=()=>{st.tickets--;restock();sfx.click();hud();renderShop();};
 $('cl').onclick=()=>closePanel();
}
function openCharms(){renderCharms();}
function renderCharms(){
 panel('<h2 style="color:#ffd24a">SKUFFENE</h2><p>Aktive sjarmer: <b>'+st.charms.length+'/'+ACTIVE_MAX+'</b> \u00b7 I skuffene: <b>'+st.stash.length+'/'+STASH_MAX+'</b><br><span style="font-size:13px;color:#8a7a60">Bare aktive sjarmer virker. Legg dem i skuffen for \u00e5 spare dem, eller selg dem for billetter.</span></p><h3>Aktive</h3><div id="act"></div><h3>I skuffene</h3><div id="stash"></div><button class="btn" id="cl">Lukk (Esc)</button>');
 st.charms.forEach(id=>$('act').appendChild(charmCard(id,[{t:'Legg i skuff',off:st.stash.length>=STASH_MAX,f:()=>{stashCharm(id);renderCharms();}},{t:'Selg +'+sellPrice(id)+' \ud83c\udf9f\ufe0f',f:()=>{sellCharm(id,'charms');renderCharms();}}])));
 st.stash.forEach(id=>$('stash').appendChild(charmCard(id,[{t:'Ta frem',off:st.charms.length>=ACTIVE_MAX,f:()=>{unstashCharm(id);renderCharms();}},{t:'Selg +'+sellPrice(id)+' \ud83c\udf9f\ufe0f',f:()=>{sellCharm(id,'stash');renderCharms();}}])));
 if(!st.charms.length)$('act').innerHTML='<p style="color:#8a7a60">Ingen aktive sjarmer.</p>';
 if(!st.stash.length)$('stash').innerHTML='<p style="color:#8a7a60">Skuffene er tomme.</p>';
 $('cl').onclick=()=>closePanel();
}

const tileTex=(rx,ry,dark)=>ctex(64,64,(gg,w,h)=>{gg.fillStyle=dark?'#3a3d38':'#8a9088';gg.fillRect(0,0,w,h);
 for(let i=0;i<500;i++){const s=Math.floor(Math.random()*40-20);gg.fillStyle='rgba('+(120+s)+','+(126+s)+','+(116+s)+','+(dark?.15:.4)+')';gg.fillRect(Math.random()*w,Math.random()*h,2,2);}
 gg.strokeStyle='#2c2f2a';gg.lineWidth=2;gg.strokeRect(0,0,w,h);gg.beginPath();gg.moveTo(w/2,0);gg.lineTo(w/2,h);gg.moveTo(0,h/2);gg.lineTo(w,h/2);gg.stroke();
 for(let y=Math.floor(h*.55);y<h;y++){gg.fillStyle='rgba(20,22,10,'+((y-h*.55)/h*.9)+')';gg.fillRect(0,y,w,1);}},rx,ry);
const Z0=HL+.1,ZC=9.1,ZE=13.2;
box(.2,3.4,8.2,M(tileTex(4,1.6)),-HW-.1,1.7,ZC);box(.2,3.4,8.2,M(tileTex(4,1.6)),HW+.1,1.7,ZC);box(2*HW+.4,3.4,.2,M(tileTex(2.6,1.6)),0,1.7,ZE);
const fl2=plane(2*HW,8.2,M(tileTex(3,5,true)),0,0,ZC);fl2.rotation.x=-Math.PI/2;
const ce2=plane(2*HW,8.2,M(concrete(3,4),0x777777),0,3.4,ZC);ce2.rotation.x=Math.PI/2;
const duelLight=new THREE.PointLight(0xff5a30,0,9,2);duelLight.position.set(0,2.7,8.3);scene.add(duelLight);
const tubeLight=new THREE.PointLight(0xb8ffd0,0,7,2);tubeLight.position.set(0,3.0,7.0);scene.add(tubeLight);
box(1.2,.1,.4,B(0xcfffe0),0,3.35,7.0);
const tableG=grp(0,0,8.3,0);
box(1.9,.1,1.3,M(metal('#4a3320')),0,.88,0,tableG);box(.12,.88,.12,L(0x2a1c10),-.85,.44,-.55,tableG);box(.12,.88,.12,L(0x2a1c10),.85,.44,-.55,tableG);box(.12,.88,.12,L(0x2a1c10),-.85,.44,.55,tableG);box(.12,.88,.12,L(0x2a1c10),.85,.44,.55,tableG);
box(.6,.08,.6,L(0x2a2218),0,.45,-1.6);box(.6,.8,.08,L(0x2a2218),0,.85,-1.9);box(.08,.45,.08,L(0x1a1410),-.25,.22,-1.35);box(.08,.45,.08,L(0x1a1410),.25,.22,-1.35);
const gunG=grp(0,.97,8.3,Math.PI/2);
{const bar=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.1,8),L(0x2a2a2a));bar.rotation.x=Math.PI/2;bar.position.set(0,0,.55);gunG.add(bar);
 const tube=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.8,8),L(0x3a3a3a));tube.rotation.x=Math.PI/2;tube.position.set(0,-.05,.4);gunG.add(tube);
 box(.1,.12,.5,L(0x5a3a1c),0,-.02,-.2,gunG);box(.12,.09,.3,L(0x4a2f16),0,-.07,.38,gunG);box(.08,.1,.2,L(0x2a2a2a),0,0,.05,gunG);gunG.userData.tag='gun';}
const muzzle=new THREE.PointLight(0xffc060,0,6,2);muzzle.position.set(0,.2,1.2);gunG.add(muzzle);
const dealerG=grp(0,0,9.9,Math.PI);
box(.9,.95,.42,L(0x151515),0,1.1,0,dealerG);box(.3,.5,.12,L(0xd8d4c8),0,1.2,.22,dealerG);box(.2,.2,.2,L(0xcfc8b8),0,1.65,0,dealerG);
const dHead=new THREE.Group();dHead.position.set(0,1.85,0);dealerG.add(dHead);
box(.5,.58,.46,L(0xd8d2c4),0,0,0,dHead);
const mask=canvasPlane(.5,.58,64,72,0,0,.235,0,dHead);
{const gg=mask.c.getContext('2d');gg.fillStyle='#e6e0d0';gg.fillRect(0,0,64,72);gg.fillStyle='#050505';gg.fillRect(11,16,16,14);gg.fillRect(37,16,16,14);gg.fillStyle='#ff2a1a';gg.fillRect(17,22,4,4);gg.fillRect(43,22,4,4);
 gg.fillStyle='#050505';gg.beginPath();gg.moveTo(8,44);gg.quadraticCurveTo(32,66,56,44);gg.lineTo(56,50);gg.quadraticCurveTo(32,72,8,50);gg.fill();gg.fillStyle='#fff';for(let k=0;k<7;k++){gg.fillRect(11+k*7,47+(k===0||k===6?-1:Math.sin(k/6*Math.PI)*5),4,4);}mask.t.needsUpdate=true;}
box(.16,.14,.7,L(0xd8d2c4),-.3,1.0,.6,dealerG);box(.16,.14,.7,L(0xd8d2c4),.3,1.0,.6,dealerG);
const hpL={p:[],d:[]};
for(let k=0;k<4;k++){['p','d'].forEach(w=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.06,8,6),new THREE.MeshBasicMaterial({color:0x22ff66}));m.position.set(w==='p'?-.82:.82,.98,w==='p'?8.3-.5+k*.22:8.3+.5-k*.22);scene.add(m);hpL[w].push(m);});}
const ITM={lupe:{e:'\ud83d\udd0d',n:'Lupe',d:'viser om neste skall er live eller blank'},beer:{e:'\ud83c\udf7a',n:'\u00d8l',d:'kaster ut neste skall uten \u00e5 skyte'},cig:{e:'\ud83d\udeac',n:'Sigarett',d:'gir deg +1 ladning'},cuffs:{e:'\u26d3\ufe0f',n:'H\u00e5ndjern',d:'dealeren hopper over neste tur'},saw:{e:'\ud83e\ude9a',n:'Sag',d:'neste skudd gj\u00f8r dobbel skade'}};
const ITK=Object.keys(ITM);
let itemSp={p:[],d:[]},shellSp=[];
const raycaster=new THREE.Raycaster();
let gunYaw=Math.PI/2,gunTarget=Math.PI/2,doorT=0,doorTarget=0,dFlinch=0,dDead=0;
const doorMesh=doorM;

let musicT=null,mStep=0;
function kick(){beep(130,.2,'sine',.14,-100);}
function musicStart(){if(musicT||!AC)return;mStep=0;
 musicT=setInterval(()=>{const s=mStep++%32;
  if(s%4===0)kick();if(s%8===4){noise(.12,.05);}if(s%2===1)noise(.02,.025);
  const bass=[55,55,65.4,55,49,49,58.3,46.2];if(s%2===0)beep(bass[(s>>1)%8],.22,'sawtooth',.05);
  const arp=[440,523.3,659.3,622.3,587.3,523.3,415.3,392];if(s%4===2)beep(arp[(s>>2)%8]/2,.28,'triangle',.022);
  if(s===0)beep(41.2,2.0,'sawtooth',.03);
 },135);}
function musicStop(){if(musicT){clearInterval(musicT);musicT=null;}}
function weightedHP(){return [2,3,4][D.round-1];}
function lampsUpdate(){['p','d'].forEach(w=>hpL[w].forEach((m,i)=>{m.visible=i<D.max;m.material.color.set(i<D[w]?0x22ff66:0x551010);}));}
function itemsUpdate(){['p','d'].forEach(w=>{itemSp[w].forEach(s=>scene.remove(s));itemSp[w]=[];
 D.items[w].forEach((id,i)=>{const s=emojiSprite(ITM[id].e,.32);const x=w==='p'?-.45+i*.2:.55-i*.2,z=w==='p'?8.3-.4:8.3+.4;s.position.set(x,1.12,z);s.userData={tag:'item',id,idx:i};itemSp[w].push(s);});});}
async function glide(tx,ty,tz,tyaw,tpitch,ms){
 const p0=camera.position.clone(),y0=yaw,pt0=pitch,t0=performance.now();let k=0;
 while(k<1){k=Math.min(1,(performance.now()-t0)/ms);const e=k*k*(3-2*k);camera.position.set(p0.x+(tx-p0.x)*e,p0.y+(ty-p0.y)*e,p0.z+(tz-p0.z)*e);yaw=y0+(tyaw-y0)*e;pitch=pt0+(tpitch-pt0)*e;await sleep(16);}
}
const SAY=['Sitt. Spillet er enkelt.','Din tur.','Hm... la oss se.','Heldig? Kanskje.','Ikke r\u00f8r hagla uten grunn.','Ett skudd om gangen.'];
function duelHudHTML(){if(D)return 'Pott <b>'+D.pot+'</b><br>Mynter <b>'+st.coins+'</b>';if(!D)return '';return 'Runde <b>'+D.round+'/3</b><br>Du <b>'+'\u26a1'.repeat(Math.max(D.p,0))+'</b><br>Dealer <b>'+'\u26a1'.repeat(Math.max(D.d,0))+'</b><br>Skudd igjen <b>'+D.mag.length+'</b>'+(D.known===null?'':' (kjent)')+(D.sawed?'<br>\ud83e\ude9a Sagd av':'')+'<br>Pott <b>'+D.pot+'</b>';}

