'use strict';
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d');
const KEY='s2a-geometri-tarn-v1',RC=['#9fe6c7','#63c6ff','#d69bff','#ffc857'],RN=['Vanlig','Sjelden','Episk','Legendarisk'];
const GL={mg:'<path d="M12 42V16M20 42V8M28 42V8M36 42V16M10 42h28"/>',shotgun:'<path d="M24 42 8 12M24 42 16 8M24 42V6M24 42 32 8M24 42 40 12"/>',grenade:'<circle cx="24" cy="29" r="12"/><path d="M20 17v-7h8v7M28 10l6-4"/>',sniper:'<circle cx="24" cy="24" r="13"/><path d="M24 4v14M24 30v14M4 24h14M30 24h14"/>',zap:'<path d="M28 4 12 28h11l-3 16 16-25H25z"/>',laser:'<path d="M6 42 42 6"/><circle cx="12" cy="36" r="5"/><path d="M30 8l10 10"/>',orb:'<circle cx="24" cy="24" r="6"/><ellipse cx="24" cy="24" rx="19" ry="8" transform="rotate(-30 24 24)"/><circle cx="38" cy="14" r="3"/>',emp:'<circle cx="24" cy="24" r="4"/><circle cx="24" cy="24" r="11"/><circle cx="24" cy="24" r="19"/>',jets:'<path d="M24 4l6 20 14 8v4l-14-3-2 9h-8l-2-9-14 3v-4l14-8z"/>',hole:'<path d="M24 24a3 3 0 106 0 7 7 0 10-14 0 11 11 0 0022 0 15 15 0 00-30 0 19 19 0 0038 0"/>',atk:'<path d="M10 38 34 14M30 10h8v8M10 38l-3 3"/>',heart:'<path d="M24 41C12 33 5 26 5 18a9 9 0 0119-4 9 9 0 0119 4c0 8-7 15-19 23z"/>',star:'<path d="M24 5l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z"/>',plus:'<path d="M24 8v32M8 24h32"/>',coin:'<circle cx="24" cy="24" r="16"/><path d="M24 12v24M29 18c-1-2-3-3-5-3-3 0-5 2-5 4s2 3 5 4 5 2 5 4-2 4-5 4c-2 0-4-1-5-3"/>',up:'<path d="M24 40V10M12 22 24 10l12 12"/>',shield:'<path d="M24 5l15 6v11c0 10-7 16-15 20-8-4-15-10-15-20V11z"/>',box:'<path d="M6 16 24 7l18 9v18L24 43 6 34zM6 16l18 9 18-9M24 25v18"/>',lock:'<rect x="10" y="21" width="28" height="20" rx="3"/><path d="M16 21v-6a8 8 0 0116 0v6"/>',book:'<path d="M8 8h26a6 6 0 016 6v26H14a6 6 0 01-6-6zM14 40a6 6 0 010-12h26"/><path d="M22 14l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z"/>',ff:'<path d="M8 10l16 14L8 38zM24 10l16 14-16 14z"/>',pause:'<path d="M15 9v30M33 9v30"/>',play:'<path d="M14 8l26 16-26 16z"/>'};
const ci=n=>({dmg:'atk',rate:'zap',hp:'heart',crit:'star',regen:'plus',coin:'coin',xp:'up',armor:'shield'}[n]||n);
const svg=(n,c)=>`<svg class="ic" viewBox="0 0 48 48" fill="none" stroke="${c||'currentColor'}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GL[ci(n)]||GL.emp}</svg>`;
const tile=(n,s,l,c)=>`<div class="tile"><div class="tb" style="--c:${c||'#8a2a36'}">${svg(n,'#fff')}</div><div class="st">${'★'.repeat(s)}${'☆'.repeat(3-s)}</div><small>${l}</small></div>`;
const SK=[
{id:'mg',n:'Maskingevær',u:0,i:'mg',d:'Hovedvåpen som skyter automatisk. Oppgraderes med skade, flere kuler, gjennomtrengning og Metal Storm.',up:''},
{id:'emp',n:'EMP',u:1,i:'emp',d:'Pulser rundt tårnet: skade og nedbremsing.',up:'Mer skade, større radius, raskere puls'},
{id:'shotgun',n:'Hagle',u:2,i:'shotgun',d:'Splinter i vifte som feier nære fiender.',up:'Flere splinter og mer skade'},
{id:'grenade',n:'Granat',u:3,i:'grenade',d:'Kaster granater med områdeskade.',up:'Større eksplosjon og skade'},
{id:'laser',n:'Laser',u:4,i:'laser',d:'Stråle som treffer alt i en linje.',up:'Bredere stråle og mer skade'},
{id:'orb',n:'Strålingsorb',u:5,i:'orb',d:'Orber roterer rundt tårnet og skader alt de rører.',up:'Mer skade, nv 3 og 5 gir flere orber'},
{id:'zap',n:'Lyn',u:6,i:'zap',d:'Kjedelyn som hopper mellom fiender.',up:'Flere hopp og mer skade'},
{id:'jets',n:'Jagerfly',u:7,i:'jets',d:'Jagerfly sirkler rundt tårnet og skyter.',up:'Mer skade, nv 3 og 5 gir flere fly'},
{id:'sniper',n:'Snikskytter',u:8,i:'sniper',d:'Gjennomborende skudd mot sterkeste fiende.',up:'Mer skade og raskere lading'},
{id:'hole',n:'Svart hull',u:9,i:'hole',d:'Trekker fiender sammen og skader dem.',up:'Større, lengre og sterkere'}];
const SKC={mg:'#ffd75e',emp:'#a99bff',shotgun:'#ffa45e',grenade:'#ff8a3d',laser:'#ff6bd6',orb:'#8f7bff',zap:'#7fd8ff',jets:'#ffe27a',sniper:'#fff0a0',hole:'#b46bff'};
const COMBOS=[
{id:'storm',n:'Storm',a:'zap',b:'emp',i:'zap',d:'Lyn hopper 3 ganger til og bremser.'},
{id:'cluster',n:'Klase',a:'grenade',b:'shotgun',i:'grenade',d:'Granater spreder 6 splinter.'},
{id:'prism',n:'Prisme',a:'laser',b:'orb',i:'laser',d:'Laser +60 % skade og dobbel stråle.'},
{id:'squad',n:'Eskadrille',a:'jets',b:'mg',i:'jets',d:'+1 jagerfly og +20 % skade.'},
{id:'sing',n:'Singularitet',a:'hole',b:'emp',i:'hole',d:'Svart hull 50 % større og EMP ved kollaps.'},
{id:'rail',n:'Railgun',a:'sniper',b:'laser',i:'sniper',d:'Snikskytter +80 % skade.'}];
const LAB=[{k:'atk',n:'Angrep',d:'+6 % skade',b:20,m:50},{k:'hp',n:'Panser',d:'+8 % maks HP',b:20,m:50},{k:'rate',n:'Skuddtakt',d:'+3 % skuddtakt',b:25,m:40},{k:'crit',n:'Kritisk',d:'+1 % krit-sjanse',b:30,m:40},{k:'regen',n:'Reparasjon',d:'+0,4 HP/s',b:30,m:30},{k:'coin',n:'Innsamler',d:'+8 % mynter',b:35,m:40},{k:'xp',n:'Erfaring',d:'+6 % XP i runden',b:35,m:30},{k:'armor',n:'Skjold',d:'-1 % skade tatt (maks 30)',b:50,m:30}];
const CH=[{t:'dmg',n:'Skadebrikke',v:[.06,.12,.22,.4],u:'skade',p:1},{t:'rate',n:'Takt-brikke',v:[.05,.1,.18,.3],u:'skuddtakt',p:1},{t:'hp',n:'HP-brikke',v:[.08,.16,.3,.5],u:'HP',p:1},{t:'crit',n:'Krit-brikke',v:[.02,.04,.07,.12],u:'krit',p:1},{t:'regen',n:'Regen-brikke',v:[.05,.1,.2,.35],u:'HP/s ×10',p:0},{t:'coin',n:'Mynt-brikke',v:[.08,.16,.3,.5],u:'mynter',p:1},{t:'xp',n:'XP-brikke',v:[.06,.12,.22,.4],u:'XP',p:1}];
const ACH=[{k:'a1',n:'Første seier',d:'Fullfør kapittel 1',t:s=>s.stats.wins>=1},{k:'a2',n:'Kapittel 5',d:'Lås opp kapittel 5',t:s=>s.unl>=5},{k:'a3',n:'Kapittel 15',d:'Lås opp kapittel 15',t:s=>s.unl>=15},{k:'a4',n:'Slakter',d:'1000 drap',t:s=>s.stats.kills>=1000},{k:'a5',n:'Perfeksjonist',d:'Ti 3-stjerners kapitler',t:s=>Object.values(s.ch).filter(x=>x>=3).length>=10},{k:'a6',n:'Samler',d:'Eie 12 brikker',t:s=>s.chips.length>=12},{k:'a7',n:'Verkstedsjef',d:'Kjøp 30 verkstedoppgraderinger',t:s=>Object.values(s.lab).reduce((a,b)=>a+b,0)>=30},{k:'a8',n:'Veteran',d:'Spill 25 runder',t:s=>s.stats.runs>=25}];
const defSave=()=>({v:1,coins:80,gems:10,pl:{lvl:1,xp:0},lab:{},chips:[],eq:[],slots:4,nid:1,ch:{},unl:1,stats:{runs:0,kills:0,wins:0,best:0},ach:[],last:Date.now(),day:'',streak:0,sfx:1});
function load(s){const d=defSave();try{const j=s||JSON.parse(localStorage.getItem(KEY)||'null');if(j&&typeof j==='object')for(const k in d){if(j[k]!==undefined&&j[k]!==null&&typeof j[k]===typeof d[k])d[k]=j[k]}if(j&&j.stats)d.stats=Object.assign(defSave().stats,j.stats);d.pl=Object.assign({lvl:1,xp:0},d.pl)}catch(e){}return d}
let save=load(),run=null,mode='menu',tab='play',paused=false,speed=1,last=0,W=480,H=800,cx=240,cy=620,angle=-1.57,target=null,clock=0,enemies=[],bullets=[],fx=[],rings=[],gren=[],holes=[],dn=[],eb=[],DT=.016,ac;
function st(){save.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}}
function snd(f,d=.07,v=.025){if(!save.sfx)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),n=ac.createGain();o.type='square';o.frequency.value=f;n.gain.value=v;o.connect(n);n.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}}
const lab=k=>save.lab[k]||0,lcost=(d,l)=>Math.round(d.b*Math.pow(1.3,l));
function chipSum(t){let s=0;for(const id of save.eq){const c=save.chips.find(x=>x.id===id);if(c&&c.t===t)s+=CH.find(x=>x.t===t).v[c.r]}return s}
function pstats(){return{dmg:1+lab('atk')*.06+chipSum('dmg'),rate:1+lab('rate')*.03+chipSum('rate'),hp:100*(1+lab('hp')*.08+chipSum('hp')),crit:.05+lab('crit')*.01+chipSum('crit'),regen:lab('regen')*.4+chipSum('regen')*10,coin:1+lab('coin')*.08+chipSum('coin'),xp:1+lab('xp')*.06+chipSum('xp'),armor:Math.min(.3,lab('armor')*.01)}}
const plNeed=l=>50*l,hue=n=>[215,350,150,35,280,190][(n-1)%6],fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
const idleRate=()=>Math.round((6+save.unl*5)*pstats().coin);
/* ---------- UI ---------- */
function sheet(h,cls){$('sheet').className='sheet '+(cls||'');$('sheet').innerHTML=h;$('ov').hidden=false}
function close(){$('ov').hidden=true}
function hdr(){$('rC').textContent='◈ '+save.coins;$('rG').textContent='✦ '+save.gems;$('plI').style.width=save.pl.xp/plNeed(save.pl.lvl)*100+'%';$('plT').textContent='SPILLERNIVÅ '+save.pl.lvl}
const TABS=[['play','Kapitler'],['skills','Skills'],['chips','Brikker'],['lab','Verksted'],['more','Mer']];
function hub(){mode='menu';$('stage').classList.remove('on');$('home').style.display='';document.documentElement.style.setProperty('--h',215);hdr();$('nav').innerHTML=TABS.map(t=>`<button data-a="tab" data-v="${t[0]}" class="${tab===t[0]?'on':''}">${t[1]}</button>`).join('');$('view').innerHTML=({play:tPlay,skills:tSkills,chips:tChips,lab:tLab,more:tMore})[tab]()}
const statRow=()=>`<div class="stats"><div class="stat"><b>${save.stats.runs}</b><small>RUNDER</small></div><div class="stat"><b>${save.stats.kills}</b><small>DRAP</small></div><div class="stat"><b>${save.stats.wins}</b><small>SEIRE</small></div></div>`;
function tPlay(){let n=[];for(let i=1;i<=30;i++){const s=save.ch[i]||0,lk=i>save.unl;n.push(`<button class="node ${lk?'lock':''} ${i===save.unl?'cur':''}" data-a="ch" data-v="${i}" ${lk?'disabled':''}><b>${lk?svg('lock','#6f86ad'):i}</b><span>${'★'.repeat(s)}${'☆'.repeat(3-s)}</span></button>`)}
return `<section class="tab"><div class="hero"><h3>Kapittel ${save.unl}</h3><p>Overlev 10 bølger og beseir bossen. Velg oppgraderinger underveis. Inaktiv inntekt: ◈ ${idleRate()} per minutt.</p><button class="btn" data-a="go" data-v="${save.unl}">▶ Start kapittel ${save.unl}</button></div><h2>Kapitler <i>${Object.values(save.ch).reduce((a,b)=>a+b,0)}/90 ★</i></h2><div class="nodes">${n.join('')}</div><h2>Statistikk</h2>${statRow()}</section>`}
function tSkills(){return `<section class="tab"><h2>Skills <i>nivå ${save.pl.lvl}</i></h2>${SK.map(s=>`<div class="row ${s.u>save.pl.lvl-1?'lk':''}">${svg(s.i,s.u>save.pl.lvl-1?'#6f86ad':'#6fffd1')}<div><b>${s.n}${s.u>save.pl.lvl-1?' · låses opp på spillernivå '+(s.u+1):''}</b><small>${s.d}</small></div></div>`).join('')}<h2>Kombinasjoner</h2><p style="color:#8ea3c4;font-size:12px;margin:0 0 10px">Eie begge skills = 2 stjerner, begge på nivå 3 = 3 stjerner og bonus aktiveres.</p><div class="tiles">${COMBOS.map(c=>tile(c.i,0,c.n,SKC[c.a])).join('')}</div>${COMBOS.map(c=>`<div class="row">${svg(c.i,'#ffb3b8')}<div><b>${c.n}: ${nm(c.a)} + ${nm(c.b)}</b><small>${c.d}</small></div></div>`).join('')}</section>`}
const nm=id=>SK.find(s=>s.id===id).n;
function slotsGrid(inter){let c='';for(let i=0;i<12;i++){const id=save.eq[i],ch=id&&save.chips.find(x=>x.id===id);const sq=(i%3===1&&(i>2&&i<9))?'ci':'';
if(i>=save.slots)c+=`<div class="cell lock ${sq}">${svg('lock')}</div>`;else if(ch)c+=`<button class="cell ${sq}" style="border-color:${RC[ch.r]}" ${inter?`data-a="un" data-v="${ch.id}"`:''}>${svg(ch.t,RC[ch.r])}<em>${RN[ch.r][0]}</em></button>`;else c+=`<div class="cell ${sq}"></div>`}return `<div class="slots">${c}</div>`}
function tChips(){const free=save.chips.filter(c=>!save.eq.includes(c.id)).sort((a,b)=>b.r-a.r);
const sc=save.slots<12?Math.round(60*Math.pow(1.5,save.slots-4)):0;
return `<section class="tab"><h2>Utstyrte brikker <i>${save.eq.length}/${save.slots}</i></h2>${slotsGrid(1)}${sc?`<button class="btn g" style="margin-top:10px" data-a="slot" ${save.coins<sc?'disabled':''}>Lås opp plass ${save.slots+1} · ◈ ${sc}</button>`:''}<h2>Forsyningskasse</h2><div class="btns"><button class="btn" data-a="box" data-v="1" ${save.coins<40?'disabled':''}>${svg('box','#04231d')} ◈ 40</button><button class="btn y" data-a="box" data-v="5" ${save.coins<180?'disabled':''}>×5 · ◈ 180</button></div><button class="btn g" style="margin-top:10px" data-a="merge">Slå sammen 3 like → neste sjeldenhet</button><h2>Lager <i>${free.length}</i></h2>${free.length?`<div class="grid2">${free.map(c=>{const d=CH.find(x=>x.t===c.t);return `<button class="card" data-a="eq" data-v="${c.id}" style="border-color:${RC[c.r]}">${svg(c.t,RC[c.r])}<b>${d.n}</b><small class="r${c.r}">${RN[c.r]} · +${Math.round(d.v[c.r]*100)} % ${d.u}</small></button>`}).join('')}</div>`:'<p style="color:#8ea3c4;font-size:13px">Ingen brikker ennå. Åpne en kasse eller vinn kapitler.</p>'}</section>`}
function tLab(){return `<section class="tab"><h2>Verksted <i>◈ ${save.coins}</i></h2><div class="grid2">${LAB.map(d=>{const l=lab(d.k),c=lcost(d,l),mx=l>=d.m;return `<button class="card ${mx?'max':save.coins<c?'poor':''}" data-a="lab" data-v="${d.k}" ${mx?'disabled':''}>${svg(d.k,'#6fffd1')}<b>${d.n}</b><small>${d.d}</small><span class="l">NIVÅ ${l}/${d.m}</span><span class="p">${mx?'MAKS':'◈ '+c}</span></button>`}).join('')}</div></section>`}
function tMore(){return `<section class="tab"><h2>Prestasjoner <i>${save.ach.length}/${ACH.length}</i></h2>${ACH.map(a=>`<div class="row ${save.ach.includes(a.k)?'done':''}">${svg('star',save.ach.includes(a.k)?'#7dffd5':'#64809f')}<div><b>${a.n}</b><small>${a.d} · +3 ✦</small></div></div>`).join('')}<h2>Data</h2><button class="btn g" data-a="sfx">Lyd: ${save.sfx?'på':'av'}</button><div style="height:8px"></div><button class="btn g" data-a="exp">Eksporter lagring (kode)</button><div style="height:8px"></div><button class="btn g" data-a="imp">Importer lagring</button><div style="height:8px"></div><button class="btn g" data-a="reset">Nullstill alt</button></section>`}
function ach(){let n=0;for(const a of ACH)if(!save.ach.includes(a.k)&&a.t(save)){save.ach.push(a.k);save.gems+=3;n++}if(n)st();return n}
function chSheet(n){const hp=Math.pow(1.13,n-1).toFixed(1),s=save.ch[n]||0;sheet(`<h2>Kapittel ${n} ${'★'.repeat(s)}${'☆'.repeat(3-s)}</h2><p>10 bølger + boss. Fiender har ×${hp} HP. Belønning: ◈ ${30+n*12} + mynter fra drap${s?'':', ✦ 5 for første seier'}. Stjerner: 1 = seier, 2 = over 50 % HP, 3 = over 90 % HP.</p><div class="btns"><button class="btn g" data-a="close">Lukk</button><button class="btn" data-a="go" data-v="${n}">▶ Start</button></div>`)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)act(b.dataset.a,b.dataset.v)});
function act(a,v){switch(a){
case'tab':tab=v;hub();break;case'close':close();break;case'ch':chSheet(+v);break;
case'go':close();startChapter(+v);break;
case'lab':{const d=LAB.find(x=>x.k===v),l=lab(v),c=lcost(d,l);if(l<d.m&&save.coins>=c){save.coins-=c;save.lab[v]=l+1;st();ach();hub()}break}
case'slot':{const sc=Math.round(60*Math.pow(1.5,save.slots-4));if(save.slots<12&&save.coins>=sc){save.coins-=sc;save.slots++;st();hub()}break}
case'eq':if(save.eq.length<save.slots){save.eq.push(+v);st();hub()}break;
case'un':save.eq=save.eq.filter(x=>x!==+v);st();hub();break;
case'box':{const n=+v,c=n===1?40:180;if(save.coins>=c){save.coins-=c;for(let i=0;i<n;i++)addChip();st();ach();hub()}break}
case'merge':{let m=0;for(let r=0;r<3;r++)for(const d of CH){const same=save.chips.filter(c=>c.t===d.t&&c.r===r).sort((x,y)=>save.eq.includes(x.id)-save.eq.includes(y.id));while(same.length>=3){const rm=same.splice(0,3).map(c=>c.id);save.chips=save.chips.filter(c=>!rm.includes(c.id));save.eq=save.eq.filter(x=>!rm.includes(x));save.chips.push({id:save.nid++,t:d.t,r:r+1});m++;same.length=same.length}}st();hub();break}
case'sfx':save.sfx=save.sfx?0:1;st();hub();break;
case'exp':try{prompt('Kopier koden og lagre den et trygt sted:',btoa(unescape(encodeURIComponent(JSON.stringify(save)))))}catch(e){}break;
case'imp':{const c=prompt('Lim inn lagringskode:');if(c){try{save=load(JSON.parse(decodeURIComponent(escape(atob(c.trim())))));st();hub()}catch(e){alert('Ugyldig kode')}}break}
case'reset':if(confirm('Slette ALL progresjon?')){save=defSave();st();hub()}break;
case'giveup':close();finish(false);break;case'extra':extra();break;
case'pick':pick(+v);break;case'book':if(mode==='play'){paused=true;sheet(`<h2>Kombinasjonsliste</h2><div class="tiles">${COMBOS.map(c=>tile(c.i,cStars(c),c.n,SKC[c.a])).join('')}</div><div style="height:12px"></div>${COMBOS.map(c=>`<div class="row">${svg(c.i,'#ffb3b8')}<div><b>${c.n} · ${cStars(c)}/3 ★</b><small>${nm(c.a)} + ${nm(c.b)}: ${c.d}</small></div></div>`).join('')}<button class="btn" data-a="resume">Fortsett</button>`)}break;
case'resume':close();paused=false;break;case'quit':close();hub();break;case'again':close();startChapter(run.ch);break;
case'next':close();startChapter(Math.min(30,run.ch+1));break}}
function addChip(){const w=Math.random()*100,r=w<70?0:w<94?1:w<99.5?2:3,t=CH[Math.floor(Math.random()*CH.length)].t;save.chips.push({id:save.nid++,t,r})}
/* ---------- RUN ---------- */
const lv=id=>run.sk[id]||0,mgl=()=>Math.min(5,run.mgp.bul+run.mgp.pierce);
function cLv(id){return id==='mg'?mgl():lv(id)}
function cStars(c){if(!run)return 0;return (cLv(c.a)>0?1:0)+(cLv(c.b)>0?1:0)+(cLv(c.a)>=3&&cLv(c.b)>=3?1:0)}
function recalc(){run.cb={};for(const c of COMBOS)if(cStars(c)===3)run.cb[c.id]=1}
function startChapter(n){const ps=pstats();run={ch:n,ps,hp:ps.hp,max:ps.hp,time:0,wave:0,left:0,spawnT:0,gap:1,boss:null,minions:0,xp:0,lvl:1,need:7,kills:0,earned:0,sk:{},t:{},mgp:{dmg:1,bul:1,pierce:0,rate:1},rage:0,crit:ps.crit,regen:ps.regen,coinB:1,armor:ps.armor,revived:0,opts:[],pending:0,cd:0,cb:{}};
enemies=[];bullets=[];fx=[];rings=[];gren=[];holes=[];dn=[];eb=[];sbar.k='';target=null;speed=1;paused=false;save.stats.runs++;st();mode='play';document.documentElement.style.setProperty('--h',hue(n));$('home').style.display='none';$('stage').classList.add('on');$('bFf').firstElementChild&&0;resize();ban('KAPITTEL '+n);}
function ban(t){const b=$('banner');b.textContent=t;b.style.opacity=1;clearTimeout(ban.t);ban.t=setTimeout(()=>b.style.opacity=0,1800)}
const hpOf=w=>(9+w*5)*Math.pow(1.13,run.ch-1);
function nextWave(){run.wave++;run.left=5+run.wave*2+Math.floor(run.ch/3);run.gap=Math.max(.2,13/run.left);run.spawnT=.3;if(run.wave!==5&&run.wave!==10)ban('BØLGE '+run.wave);if(run.wave===5){spawnBoss(true);ban('⚠ '+BT[run.ch%5].n.toUpperCase())}if(run.wave===10){run.boss=spawnBoss(false);run.shake=12;snd(110,.3,.05);ban('⚠ '+BT[run.boss.bt].n.toUpperCase())}}
const ET=[{r:11,sp:22,h:1,col:'#52d7ff',s:4},{r:9,sp:30,h:.7,col:'#7dff9a',s:0},{r:10,sp:38,h:.55,col:'#c8d0e0',s:3},{r:17,sp:14,h:4,col:'#b893ff',s:6},{r:34,sp:8,h:48,col:'#ff5a6e',s:6},{r:10,sp:20,h:.8,col:'#ffb35e',s:5}];
const BT=[{n:'Bryteren',col:'#ff5a6e',s:6},{n:'Kallmesteren',col:'#c77dff',s:8},{n:'Kanonen',col:'#ffb347',s:5},{n:'Panseret',col:'#6fd3ff',s:4},{n:'Splitteren',col:'#7dff9a',s:3}];
function spawnAt(x,y,t){const d=ET[t],hp=hpOf(run.wave||1)*d.h;enemies.push({x,y,r:d.r,hp,max:hp,sp:d.sp*(1+run.wave*.03),t,slow:0,hit:0,atk:0,col:d.col,s:d.s,rot:Math.random()*6})}
function spawnBoss(mini){const bt=mini?run.ch%5:(run.ch-1)%5,B=BT[bt],hp=hpOf(run.wave)*(mini?14:48),e={x:cx+(Math.random()-.5)*80,y:desktopArena.matches?cy-597:-50,r:mini?24:34,hp,max:hp,sp:(mini?11:8)*(1+run.wave*.03),t:4,bt,mini,slow:0,hit:0,atk:0,col:B.col,s:B.s,rot:0,ph:0};if(bt===3){e.shMax=e.sh=hp*.4;e.shT=0}enemies.push(e);return e}
function ebShoot(e,a,m=1){eb.push({x:e.x,y:e.y,vx:Math.cos(a)*170,vy:Math.sin(a)*170,d:(3+run.ch*.6)*1.3*m,r:6,life:5})}
function ranger(e,dt,k,di,dx,dy){if(di>300){e.x+=dx/di*e.sp*dt*k;e.y+=dy/di*e.sp*dt*k;return 1}e.cd=(e.cd??1.2)-dt;if(e.cd<=0){e.cd=2.6;ebShoot(e,Math.atan2(dy,dx),.7)}return 1}
function bossAI(e,dt,k,di,dx,dy){const r=run,en=e.enr?1.35:1;e.ph+=dt;
if(e.bt===0){if(e.chg>0){e.chg-=dt;e.x+=e.dx*300*dt;e.y+=e.dy*300*dt;if(di<e.r+30||e.chg<=0){if(di<e.r+30){r.hp-=(5+r.ch*1.1)*(1-r.armor);r.shake=12;rings.push({x:cx,y:cy,r:20,max:90,life:.35,c:'#ff5d7d'});e.y-=50}e.chg=0}return 1}if(e.tel>0){e.tel-=dt;if(e.tel<=0){e.chg=.75;e.dx=dx/di;e.dy=dy/di}return 1}e.cd=(e.cd??4)-dt*en;if(e.cd<=0){e.cd=6;e.tel=.9}return 0}
if(e.bt===1){e.cd=(e.cd??3)-dt*en;if(e.cd<=0){e.cd=5;if(enemies.length<70){for(let i=0;i<4;i++){const a=i*1.571+e.ph;spawnAt(e.x+Math.cos(a)*(e.r+14),e.y+Math.sin(a)*(e.r+14),i%2?2:0)}rings.push({x:e.x,y:e.y,r:10,max:e.r*3,life:.4,c:e.col})}}return 0}
if(e.bt===2){if(di>270){e.x+=dx/di*e.sp*dt*k;e.y+=dy/di*e.sp*dt*k}e.cd=(e.cd??2)-dt*en;if(e.cd<=0){e.cd=e.mini?2.4:1.4;const a=Math.atan2(dy,dx),n=e.enr&&!e.mini?3:1;for(let i=0;i<n;i++)ebShoot(e,a+(i-(n-1)/2)*.22)}return 1}
if(e.bt===3){if(e.shT>0)e.shT-=dt;else if(e.sh<e.shMax)e.sh=Math.min(e.shMax,e.sh+e.shMax*.12*dt);return 0}
if(e.bt===4){for(const th of[.66,.33]){const key='s'+th;if(!e[key]&&e.hp<e.max*th){e[key]=1;for(let i=0;i<3;i++){const a=i*2.094+e.ph;spawnAt(e.x+Math.cos(a)*(e.r+16),e.y+Math.sin(a)*(e.r+16),3)}rings.push({x:e.x,y:e.y,r:10,max:e.r*3.5,life:.45,c:e.col});r.shake=8}}return 0}
return 0}
// Keep the encounter in the central play area even on ultrawide displays.
const desktopArena=matchMedia('(min-width:1000px) and (min-aspect-ratio:6/5)');
function autoAim(alive,priority){
 let best=null,score=Infinity;
 for(const e of alive){
  const d=Math.hypot(e.x-cx,e.y-cy);
  const rank=priority===1&&e.t===4?d-10000:priority===2?-e.hp:d;
  if(rank<score){score=rank;best=e}
 }
 return best
}
function spawn(t){if(t===undefined){const q=Math.random();t=q<.5?0:q<.72?1:q<.9?2:3;if(run.wave<3&&t===3)t=0;if(run.ch>=3&&run.wave>=4&&Math.random()<.1)t=5}const d=ET[t],a=-Math.PI+Math.random()*Math.PI,x=Math.max(10,Math.min(W-10,cx+Math.cos(a)*(desktopArena.matches?Math.min(435,W*.34):W*.7))),y=-20-Math.random()*50;const hp=hpOf(run.wave||1)*d.h;enemies.push({x:t===4?cx:x,y:t===4?-50:y,r:d.r,hp,max:hp,sp:d.sp*(1+run.wave*.03),t,slow:0,hit:0,atk:0,col:d.col,s:d.s,rot:Math.random()*6})}
function hurt(e,d){if(e.hp<=0)return;if(e.sh>0){const a=Math.min(e.sh,d);e.sh-=a;d-=a;e.shT=3.5;e.hit=.05;if(d<=0)return}e.hp-=d;e.hit=.07;if(e.hp<=0){run.kills++;save.stats.kills++;const b=e.t===4;run.earned+=b?25:1;run.xp+=(b?15:1)*run.ps.xp;for(let i=0;i<5&&fx.length<260;i++){const a=Math.random()*6.28;fx.push({x:e.x,y:e.y,vx:Math.cos(a)*70,vy:Math.sin(a)*70,life:.4,c:e.col})}if(target===e)target=null}}
const gm=()=>run.ps.dmg*(1+(run.rage?run.kills*.003:0));
function hit(e,d){const c=Math.random()<run.crit;if(c)d*=2;if(e.hp>0&&dn.length<34)dn.push({x:e.x+(Math.random()-.5)*12,y:e.y-e.r,v:d,c,life:.75});hurt(e,d)}
function blastAt(x,y,rad,d,slow,push,col){rings.push({x,y,r:8,max:rad,life:.45,c:col||'#8de9ff'});for(const e of enemies){const dx=e.x-x,dy=e.y-y,di=Math.hypot(dx,dy);if(di<rad+e.r){hit(e,d);if(slow)e.slow=slow;if(push&&di&&e.t!==4){e.x+=dx/di*push;e.y+=dy/di*push}}}}
function levelUp(){mode='upgrade';snd(660,.12);run.opts=roll();let h=`<h2>Nivå ${run.lvl}: velg oppgradering</h2>`+run.opts.map((o,i)=>`<button class="pick" data-a="pick" data-v="${i}"><span class="ib" style="--c:${o.col||RC[o.r]}">${svg(o.i,'#fff')}</span><div><b>${o.n}<span class="r${o.r}"> · ${RN[o.r]}</span></b><small>${o.d}</small></div></button>`).join('');sheet(h)}
function roll(){const r=run,P=[];for(const s of SK){if(s.id==='mg'||s.u>save.pl.lvl-1)continue;const l=lv(s.id);if(l>0&&l<5)P.push({w:1.7,col:SKC[s.id],n:s.n+' nv '+(l+1),i:s.i,r:l>=3?2:1,d:s.up,f:()=>{r.sk[s.id]=l+1}});if(!l&&Object.keys(r.sk).length<5)P.push({w:1.7,col:SKC[s.id],n:'Ny: '+s.n,i:s.i,r:1,d:s.d,f:()=>{r.sk[s.id]=1}})}
const G=[{n:'Tung ammunisjon',i:'mg',r:0,d:'+25 % MG-skade',f:()=>r.mgp.dmg*=1.25},{n:'Ekstra løp',i:'mg',r:1,d:'+1 kule i vifte (maks 4)',f:()=>r.mgp.bul++,ok:r.mgp.bul<4},{n:'Gjennomtrengning',i:'sniper',r:1,d:'MG-kuler treffer én til (maks 3)',f:()=>r.mgp.pierce++,ok:r.mgp.pierce<3},{n:'Metal Storm',i:'zap',r:1,d:'+20 % MG-skuddtakt',f:()=>r.mgp.rate*=1.2},{n:'Drapsraseri',i:'atk',r:2,d:'+0,3 % skade per drap hele runden',f:()=>r.rage=1,ok:!r.rage},{n:'Nødreparasjon',i:'heart',r:0,d:'Fyller 40 % HP',f:()=>r.hp=Math.min(r.max,r.hp+r.max*.4)},{n:'Nanoreparasjon',i:'plus',r:0,d:'+1 HP/s',f:()=>r.regen+=1},{n:'Forsterket skrog',i:'shield',r:0,d:'+25 % maks HP og HP',f:()=>{r.max*=1.25;r.hp*=1.25}},{n:'Kritisk matrise',i:'star',r:1,d:'+8 % krit-sjanse (maks 55 %)',f:()=>r.crit+=.08,ok:r.crit<.55},{n:'Plyndring',i:'coin',r:0,d:'+20 % mynter denne runden',f:()=>r.coinB+=.2},{n:'Pansring',i:'shield',r:1,d:'-8 % skade tatt (maks 5)',f:()=>r.armor=Math.min(.6,r.armor+.08),ok:r.armor<.58}];
for(const x of G)if(x.ok!==false)P.push(Object.assign({w:1},x));const out=[];while(out.length<3&&P.length){const tot=P.reduce((a,b)=>a+b.w,0);let n=Math.random()*tot,i=0;while(i<P.length-1&&n>P[i].w){n-=P[i].w;i++}out.push(P.splice(i,1)[0])}return out}
function pick(i){const o=run.opts[i];if(!o)return;o.f();recalc();run.pending--;if(run.pending>0)levelUp();else{mode='play';close()}}
function revive(){mode='revive';snd(180,.3,.05);const sk=['mg',...Object.keys(run.sk)];let cells='';for(let i=0;i<12;i++){const id=sk[i],s=id&&SK.find(x=>x.id===id),sq=(i%3===1&&i>2&&i<9)?'ci':'';cells+=s?`<div class="cell ${sq}">${svg(s.i,'#ffd0d4')}<em>${id==='mg'?mgl():lv(id)}</em></div>`:`<div class="cell ${sq}"></div>`}
sheet(`<div class="surp">Overraskelse!</div><div class="tiles">${COMBOS.slice(0,5).map(c=>tile(c.i,cStars(c),c.n,SKC[c.a])).join('')}</div><div class="two">${slotsGrid(0)}<div class="slots">${cells}</div></div><div class="btns"><button class="btn t" data-a="giveup">Gi opp</button><button class="btn y" data-a="extra">Få ekstra ▶</button></div>`,'red')}
function extra(){run.revived=1;run.hp=run.max*.6;enemies=enemies.filter(e=>e.t===4);rings.push({x:cx,y:cy,r:10,max:Math.max(W,H),life:.7,c:'#ffd75e'});close();mode='play';paused=false}
function finish(win){if(mode==='end')return;mode='end';const r=run,pc=Math.max(0,r.hp)/r.max,stars=win?(pc>=.9?3:pc>=.5?2:1):0,coins=Math.round(r.earned*r.ps.coin*r.coinB)+(win?30+r.ch*12:Math.round(r.wave*4));let gems=0;
if(win){save.stats.wins++;const old=save.ch[r.ch]||0;if(!old)gems+=5;if(stars>old){gems+=(stars-old)*2;save.ch[r.ch]=stars}if(r.ch===save.unl&&r.ch<30)save.unl++;addChip();if(Math.random()<.25)addChip()}
const score=r.wave*10+r.kills;save.stats.best=Math.max(save.stats.best,r.ch);save.coins+=coins;save.gems+=gems;const px=Math.round(30+r.ch*10+r.wave*6+(win?40:0));save.pl.xp+=px;let lu='';while(save.pl.xp>=plNeed(save.pl.lvl)){save.pl.xp-=plNeed(save.pl.lvl);save.pl.lvl++;save.gems+=2;const u=SK.find(s=>s.u===save.pl.lvl-1);lu+=`<p style="color:#7dffd5">Spillernivå ${save.pl.lvl}! +2 ✦${u?' · Ny skill: '+u.n:''}</p>`}
const am=ach();st();sheet(`<h2>${win?'Kapittel fullført!':'Forsvaret falt'}</h2><div class="tiles" style="margin:6px 0 12px;font-size:28px;color:#ffb83d">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</div><p>Bølge ${r.wave}/10 · ${r.kills} drap<br>+◈ ${coins}${gems?' · +✦ '+gems:''} · +${px} spiller-XP${win?'<br>Boss beseiret: du fikk en brikke!':''}</p>${lu}${am?`<p style="color:#ffd776">${am} ny prestasjon (+3 ✦ hver)</p>`:''}<div class="btns">${win&&r.ch<30?'<button class="btn" data-a="next">Neste ▶</button>':'<button class="btn" data-a="again">Igjen ↻</button>'}<button class="btn g" data-a="quit">Meny</button></div>`)}
/* ---------- UPDATE ---------- */
function update(dt){const r=run;DT=dt;clock+=dt;r.flash=Math.max(0,(r.flash||0)-dt);r.recoil=Math.max(0,(r.recoil||0)-dt*7);r.shake=(r.shake||0)*.9;for(const q of dn){q.y-=34*dt;q.life-=dt}dn=dn.filter(q=>q.life>0);r.time+=dt;r.cd=Math.max(0,r.cd-dt);r.hp=Math.min(r.max,r.hp+r.regen*dt);
if(r.wave<10&&r.time>=r.wave*18)nextWave();r.spawnT-=dt;if(r.left>0&&r.spawnT<=0){spawn();r.left--;r.spawnT=r.gap}
for(const e of enemies)if(e.t===4&&e.hp>0&&!e.enr&&e.hp<e.max*.5){e.enr=1;e.sp*=1.3;if(!e.mini)ban('⚠ RASERI');r.shake=8;for(let i=0;i<5;i++)spawnAt(e.x+(Math.random()-.5)*60,e.y+(Math.random()-.5)*60,Math.random()<.5?0:2)}
const alive=enemies.filter(e=>e.hp>0),T=(id,p)=>{r.t[id]=(r.t[id]===undefined?p*.4:r.t[id])-dt;if(r.t[id]<=0){r.t[id]=p;return 1}return 0};
if(target&&target.hp<=0)target=null;let tg=target||autoAim(alive,r.priority);if(tg)angle=Math.atan2(tg.y-cy,tg.x-cx);
const cb=r.cb,G=gm();let L;
if(tg&&T('mg',1/(3*r.ps.rate*r.mgp.rate))){r.flash=.07;r.recoil=1;for(let i=0;i<r.mgp.bul;i++){const a=angle+(i-(r.mgp.bul-1)/2)*.1;bullets.push({x:cx,y:cy,vx:Math.cos(a)*440,vy:Math.sin(a)*440,d:10*G*r.mgp.dmg*(cb.squad?1.2:1),life:2,hit:new Set(),left:1+r.mgp.pierce})}}
if((L=lv('shotgun'))&&tg&&T('sg',1.8-.1*L)){for(let i=0;i<3+L*2;i++){const a=angle+(Math.random()-.5)*.75;bullets.push({x:cx,y:cy,vx:Math.cos(a)*440,vy:Math.sin(a)*440,d:6*(1+.35*(L-1))*G,c:'#ffa45e',life:.4,hit:new Set(),left:1})}}
if((L=lv('grenade'))&&tg&&T('gr',2.6-.15*L))gren.push({x:cx,y:cy,tx:tg.x,ty:tg.y,t:0,L});
if((L=lv('sniper'))&&alive.length&&T('sn',3.6-.2*L)){let s=null;for(const e of alive)if(!s||e.hp>s.hp)s=e;const a=Math.atan2(s.y-cy,s.x-cx),ax=Math.cos(a),ay=Math.sin(a),d=55*(1+.6*(L-1))*G*(cb.rail?1.8:1);rings.push({beam:1,a,life:.25,c:'#ffe27a',w:4});for(const e of alive){const dx=e.x-cx,dy=e.y-cy;if(dx*ax+dy*ay>0&&Math.abs(dx*ay-dy*ax)<e.r+5)hit(e,d)}}
if((L=lv('zap'))&&tg&&T('zp',1.6)){let n=2+L+(cb.storm?3:0),d=14*(1+.45*(L-1))*G,cur=tg;const seen=new Set([cur]),pts=[{x:cx,y:cy},{x:cur.x,y:cur.y}];hit(cur,d);if(cb.storm)cur.slow=2;for(let i=0;i<n;i++){let nx=null,bd=130;for(const e of alive){if(e.hp<=0||seen.has(e))continue;const q=Math.hypot(e.x-cur.x,e.y-cur.y);if(q<bd){bd=q;nx=e}}if(!nx)break;seen.add(nx);hit(nx,d);if(cb.storm)nx.slow=2;pts.push({x:nx.x,y:nx.y});cur=nx}rings.push({bolt:pts,life:.2,c:SKC.zap})}
if((L=lv('laser'))&&tg&&T('ls',2.6-.1*L)){const as=cb.prism?[angle-.12,angle+.12]:[angle],d=16*(1+.5*(L-1))*G*(cb.prism?1.6:1);for(const a of as){const ax=Math.cos(a),ay=Math.sin(a);rings.push({beam:1,a,life:.22,c:'#ff6bd6',w:7+L});for(const e of alive){const dx=e.x-cx,dy=e.y-cy;if(dx*ax+dy*ay>0&&Math.abs(dx*ay-dy*ax)<e.r+6+L)hit(e,d)}}}
if((L=lv('emp'))&&T('em',5.4-.35*L))blastAt(cx,cy,110+16*L,9*L*G,2.2,0,'#a99bff');
if((L=lv('hole'))&&alive.length&&T('bh',10-.6*L)){const e=alive[Math.floor(Math.random()*alive.length)];holes.push({x:e.x,y:e.y,t:0,dur:2.6+.3*L,r:(80+6*L)*(cb.sing?1.5:1),L})}
const orbs=(L=lv('orb'))?(L>=5?3:L>=3?2:1):0;
for(const e of alive){if(e.hp<=0)continue;const dx=cx-e.x,dy=cy-e.y,di=Math.hypot(dx,dy);e.slow=Math.max(0,e.slow-dt);e.hit=Math.max(0,e.hit-dt);e.rot+=dt;const k=e.slow>0?.4:1;const hd=e.t===4?bossAI(e,dt,k,di,dx,dy):e.t===5?ranger(e,dt,k,di,dx,dy):0;
if(hd){}else if(di>e.r+24){e.x+=dx/di*e.sp*dt*k;e.y+=dy/di*e.sp*dt*k}else{e.atk-=dt;if(e.atk<=0){r.hp-=(3+r.ch*.6)*(e.t===4?3:e.t===3?1.8:1)*(1-r.armor);e.atk=.9;r.shake=Math.max(r.shake||0,e.t===4?8:3);rings.push({x:cx,y:cy,r:22,max:40,life:.25,c:'#ff5d7d'})}}
for(let i=0;i<orbs;i++){const a=clock*1.8+i*6.283/orbs;if(Math.hypot(e.x-(cx+Math.cos(a)*88),e.y-(cy+Math.sin(a)*88))<e.r+12)hurt(e,28*(1+.4*(L-1))*G*dt)}}
const jn=(L=lv('jets'))?1+(L>=3)+(L>=5)+(cb.squad?1:0):0;for(let i=0;i<jn;i++){const a=clock*1.5+i*6.283/jn,jx=cx+Math.cos(a)*130,jy=cy+Math.sin(a)*90;if(T('j'+i,.6)){let n=null,bd=300;for(const e of alive){const q=Math.hypot(e.x-jx,e.y-jy);if(q<bd){bd=q;n=e}}if(n){const b=Math.atan2(n.y-jy,n.x-jx);bullets.push({x:jx,y:jy,vx:Math.cos(b)*400,vy:Math.sin(b)*400,d:7*(1+.4*(L-1))*G,c:'#ffe27a',life:1,hit:new Set(),left:1})}}}
for(const q of gren){q.t+=dt;if(q.t>=.6){q.dead=1;blastAt(q.tx,q.ty,55+8*q.L,28*(1+.5*(q.L-1))*G,.8,0,'#ffb35e');if(cb.cluster)for(let i=0;i<6;i++){const a=i*1.047;bullets.push({x:q.tx,y:q.ty,vx:Math.cos(a)*300,vy:Math.sin(a)*300,d:8*G,c:'#ff8a3d',life:.4,hit:new Set(),left:1})}}}gren=gren.filter(q=>!q.dead);
for(const h of holes){h.t+=dt;for(const e of enemies){const dx=h.x-e.x,dy=h.y-e.y,di=Math.hypot(dx,dy);if(e.t!==4&&di<h.r*1.8&&di>2){e.x+=dx/di*90*dt;e.y+=dy/di*90*dt}if(di<h.r)hurt(e,12*h.L*G*dt)}if(h.t>=h.dur){h.dead=1;if(cb.sing)blastAt(h.x,h.y,h.r*1.3,25*h.L*G,2,0,'#a99bff')}}holes=holes.filter(h=>!h.dead);
for(const b of bullets){const ox=b.x,oy=b.y;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;const dx=b.x-ox,dy=b.y-oy;for(const e of alive){if(e.hp<=0||b.hit.has(e)||b.left<=0)continue;const t=Math.max(0,Math.min(1,((e.x-ox)*dx+(e.y-oy)*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(e.x-ox-dx*t,e.y-oy-dy*t)<e.r+3){b.hit.add(e);hit(e,b.d);b.left--}}}
for(const q of eb){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;for(const b of bullets){if(b.left>0&&Math.hypot(b.x-q.x,b.y-q.y)<q.r+4){b.left--;q.life=0}}for(let i=0;i<orbs;i++){const a=clock*1.8+i*6.283/orbs;if(Math.hypot(q.x-(cx+Math.cos(a)*88),q.y-(cy+Math.sin(a)*88))<q.r+11)q.life=0}if(Math.hypot(q.x-cx,q.y-cy)<30){q.life=0;r.hp-=q.d*(1-r.armor);r.shake=Math.max(r.shake||0,4);rings.push({x:cx,y:cy,r:20,max:44,life:.25,c:'#ff5d7d'})}}eb=eb.filter(q=>q.life>0);
bullets=bullets.filter(b=>b.life>0&&b.left>0);enemies=enemies.filter(e=>e.hp>0);for(const q of fx){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt}fx=fx.filter(q=>q.life>0);for(const q of rings){q.life-=dt;if(!q.beam&&!q.bolt)q.r+=(q.max-q.r)*dt*7}rings=rings.filter(q=>q.life>0);
if(r.hp<=0){if(!r.revived){revive()}else finish(false);return}if(r.boss&&r.boss.hp<=0&&!r.bossDown){r.bossDown=1;r.shake=14;for(let i=0;i<40;i++){const a=Math.random()*6.28,v=60+Math.random()*180;fx.push({x:r.boss.x,y:r.boss.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.9,c:'#ff5a6e'})}}
while(r.xp>=r.need){r.xp-=r.need;r.lvl++;r.need=Math.floor(r.need*1.2)+2;r.pending++}if(r.pending){levelUp();return}
if(!r.endless&&r.wave>=10&&r.boss&&r.boss.hp<=0&&!r.left&&!enemies.length)finish(true)}
/* ---------- DRAW ---------- */
const SPR={};
function mkc(w,h,fn){const d=w>1000?Math.min(2,Math.sqrt(5200000/(w*h))):2,c=document.createElement('canvas');c.width=Math.ceil(w*d);c.height=Math.ceil(h*d);const x=c.getContext('2d');x.scale(d,d);fn(x,w,h);return c}
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
const mixc=(c,t,k)=>{t=t==='#fff'?'#ffffff':t==='#000'?'#000000':t;const a=hx(c),b=hx(t);return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join(',')+')'};
function glow(c){return SPR['g'+c]||(SPR['g'+c]=mkc(64,64,x=>{const r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,c);r.addColorStop(.3,c+'99');r.addColorStop(1,c+'00');x.fillStyle=r;x.fillRect(0,0,64,64)}))}
// A single seeded landscape per sector. Only the reactor animates in combat.
const sectors=['Nordlysryggen','Glørnes dal','Krystallhavet','Solbruddet','Skyggebeltet','Siste horisont'];
const skies=[
 ['#06152e','#295c92','#f69b79','#ffe2a2','#65f4ff'],
 ['#201334','#9d405c','#fc8250','#ffdeb1','#ff946b'],
 ['#031933','#147275','#8de9bc','#ffffcc','#65ffba'],
 ['#231632','#a4523d','#ffc172','#fff7c1','#ffca68'],
 ['#110d33','#553b99','#ea86b3','#ffdeed','#cfa0ff'],
 ['#06132b','#1063ab','#57e9f8','#ddeaff','#89caff']
];
function landscape(c,zone,arena=false){
 const [night,sky,dusk,sun,ice]=skies[zone],x=c.getContext('2d'),w=c.width,h=c.height;
 let seed=927+zone*167;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const poly=(col,...p)=>{x.fillStyle=col;x.beginPath();for(let j=0;j<p.length;j+=2)x.lineTo(p[j],p[j+1]);x.closePath();x.fill()};
 const disk=(a,b,r,color)=>{x.fillStyle=color;x.beginPath();x.arc(a,b,r,0,Math.PI*2);x.fill()};
 const aura=(a,b,r,color)=>{let gr=x.createRadialGradient(a,b,0,a,b,r);gr.addColorStop(0,color);gr.addColorStop(1,color.slice(0,7)+'00');disk(a,b,r,gr)};
 const span=arena?500*w/h:1000;
 x.save();x.scale(w/span,h/500);
 const grad=x.createLinearGradient(0,0,0,500);
 [night,sky,dusk,night].forEach((v,i)=>grad.addColorStop([0,.34,.57,1][i],v));x.fillStyle=grad;x.fillRect(0,0,span,500);
 for(let j=0;j<.39*span;j++){x.globalAlpha=rng()*.82;disk(rng()*span,245*rng(),rng()*1.3,'#dcffff')}
 x.globalAlpha=1;
 const sx=arena?span/2:673;
 aura(sx,220,345,dusk+'aa');aura(sx,211,153,sun+'a8');
 x.save();x.translate(sx,211);if(!arena)x.scale(1,w/(2*h));
 disk(0,0,87,sun);
 for(let j=0;j<4;j++){x.strokeStyle=sun+'55';x.lineWidth=j?1:2;x.beginPath();x.arc(0,0,98+j*j*8,0,6.29);x.stroke()}
 x.rotate(-.34);x.strokeStyle=sun+'95';x.beginPath();x.ellipse(0,0,354,47,0,0,6.29);x.stroke();disk(226,36,4,'#ffffff');x.restore();
 for(let j=0;j<.086*span;j++){const a=rng()*(span+100),b=115+rng()*156;poly(sun+'24',a,b,a-170*rng(),b+3,a-12,b+4)}
 for(let layer=0;layer<5;layer++){
  let a=-80,b=280;
  const col=['#626082','#414d76','#24395c','#112642','#07172b'][layer];
  while(a<span+50){
   const t=a+20+rng()*78,u=270+layer*34-(30+layer*14)*rng()-Math.min(500,Math.abs(t-sx))*.16+Math.sin(t*.025)*18;
   poly(col,a-1,b,t,u,t,501,a-1,501);
   if((t<sx)===(b>u))poly((layer<2?sun:ice)+'32',a,b,t,u,t-12,u+36,a+(t-a)*.56,b+23);
   if(layer<3)poly('#ffeacc47',a,b,t,u,t-10,u+11,a+12,b+3);
   a=t;b=u
  }
 }
 for(let i=0;i<.09*span;i++){
  const a=rng()*span,b=342+rng()*88-Math.min(500,Math.abs(a-sx))*.12,d=4+rng()*22;
  x.fillStyle='#0b1930';x.fillRect(a,b,d,500-b);
  x.fillStyle=ice+'70';x.fillRect(a+2,b+4,2,7+rng()*12);
  if(i%5===0){x.fillRect(a+d/2,b-23,1,24);disk(a+d/2,b-23,2,sun)}
 }
 if(!arena){
  x.translate(sx,0);
  const slab=(y,r,d,top,left,right)=>{
   poly(left,-r,y,0,y+r*.21,0,y+r*.21+d,-r,y+d);
   poly(right,0,y+r*.21,r,y,r,y+d,0,y+r*.21+d);
   poly(top,-r,y,0,y-r*.21,r,y,0,y+r*.21)
  };
  for(let j=0;j<14;j++){
   let a=(rng()-.5)*530,b=400+Math.abs(a)*.24+rng()*55;
   x.save();x.translate(a,0);slab(b,43,150,'#344365','#101a32','#07172a');x.restore()
  }
  slab(363,150,160,'#50658b','#152341','#080f20');
  for(let j=0;j<3;j++){slab(350-j*16,126-j*12,19,'#7186a4','#182941','#0a1429');slab(351-j*16,125-j*12,3,ice,'#35adc9','#116889')}
  slab(254,65,70,'#97c6d9','#263f60','#111e36');
  for(let s of [-1,1]){
   poly('#08152b',s*42,314,s*87,280,s*90,204,s*74,220,s*64,266,s*39,279);
   poly('#457199',s*90,204,s*97,261,s*87,280);
   poly(ice,s*84,220,s*81,268,s*62,287,s*77,263);
   poly('#99bfd1',s*6,326,s*38,317,s*37,272,s*22,274);
   poly('#0b2338',s*11,322,s*32,316,s*33,275,s*26,277);
   poly(ice,s*22,316,s*28,310,s*31,280);
   for(let j=0;j<4;j++)poly(ice+'91',s*(15+j*29),406,s*(21+j*29),404,s*(21+j*29),429+j*4,s*(15+j*29),438+j*4)
  }
  slab(250,70,9,ice,'#193557','#102033');slab(245,60,6,'#112644','#88ddeb','#3794b2');
  aura(0,185,126,ice+'bf');
  for(let j=0;j<3;j++){x.strokeStyle=ice+'aa';x.lineWidth=1.4;x.beginPath();x.ellipse(0,191,83+j*22,19+j*5,-.27,0,6.29);x.stroke()}
  poly('#1b608a',0,106,43,178,0,235,-43,178);
  poly(ice,0,106,15,184,-43,178);poly('#ffffff',0,106,43,178,15,184);
  poly('#339acc',15,184,43,178,0,235);poly(ice,15,184,-13,180,0,235);
  aura(0,159,49,'#eaffffbb');x.translate(-sx,0);
  let veil=x.createLinearGradient(0,0,640,0);veil.addColorStop(0,'#071123f5');veil.addColorStop(.54,'#071123ba');veil.addColorStop(1,'#07112300');x.fillStyle=veil;x.fillRect(0,0,1000,500)
 }
 x.restore()
}
function facets(ctx,n,r,turn,fill,line,width=1){
 ctx.beginPath();
 for(let j=0;j<n;j++){
  const a=turn+Math.PI*2*j/n;
  ctx.lineTo(r*Math.cos(a),r*Math.sin(a))
 }
 ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke()}
}
function eSpr(e){
 const {t,r,col}=e,key=['drone',t,col,r,e.bt,e.arm,e.elite].join('/');
 if(SPR[key])return SPR[key];
 const size=r*2+20;
 return SPR[key]=mkc(size,size,(x,w)=>{
  x.translate(w/2,w/2);
  const boss=t===4,n=boss?[6,8,5,4,3][e.bt]||6:e.s||10;
  const p=(R,C,S,A=0,D=1)=>facets(x,n,r*R,A,C,S,D);
  x.shadowColor=col;x.shadowBlur=10;
  p(.97,'#08162c',col,0,1.5);x.shadowBlur=0;
  const fins=boss?n:t===1?2:n;
  for(let i=0;i<fins;i++){
   x.save();x.rotate(6.283*i/fins);
   const l=boss?r+8:r+2;
   x.beginPath();x.moveTo(.41*r,0);x.lineTo(.83*r,-.32*r);x.lineTo(l,0);x.lineTo(.78*r,.26*r);x.closePath();
   x.fillStyle=i%2?col:mixc(col,'#000',.34);x.fill();
   x.fillStyle='#efffff';x.fillRect(.76*r,-.65,l-r*.83,1.3);x.restore()
  }
  p(.64,'#0b1227',col,Math.PI/n);
  if(boss||e.arm)p(.49,mixc(col,'#000',.64),'#ffffff',0,1.6);
  if(boss){for(let i=0;i<n;i++){x.rotate(6.283/n);x.fillStyle='#ffffff';x.fillRect(r*.7,-1.5,3,3)}}
  facets(x,boss?4:6,r*.32,.1,col,'#ffffff');
  x.fillStyle='#ffffff';x.fillRect(-r*.16,-r*.1,r*.32,r*.2)
 })
}
let backdrop;
function bgFor(){
 const zone=Math.floor((run.ch-1)/5)%6,key=[W,H,zone].join('/');
 if(backdrop?.key===key)return backdrop.art;
 const art=mkc(W,H,x=>{
  let horizon=Math.min(H*.52,W*.54);
  const sky=document.createElement('canvas');sky.width=Math.min(6000,Math.round(W*1.7));sky.height=Math.round(sky.width*horizon/W);landscape(sky,zone,true);
  x.fillStyle='#071323';x.fillRect(0,0,W,H);x.drawImage(sky,0,0,W,horizon);
  const shade=x.createLinearGradient(0,0,0,horizon);
  shade.addColorStop(0,'#03081ada');shade.addColorStop(.43,'#050d216b');shade.addColorStop(1,'#071323');
  x.fillStyle=shade;x.fillRect(0,0,W,horizon);
  const tone=skies[zone][4];x.save();x.translate(cx,cy);
  const glow=x.createRadialGradient(0,0,0,0,0,Math.min(W*.62,H*1.08));
  glow.addColorStop(0,tone+'40');glow.addColorStop(1,tone+'00');
  x.fillStyle=glow;x.fillRect(-W,-H,W*2,H*2);
  for(let j=-11;j<=11;j++)for(let i=-Math.ceil(W/124)-1;i<=Math.ceil(W/124)+1;i++){
   const b=j*54,a=i*62.35+Math.abs(j%2)*31.175;
   if(cy+b<horizon*.82)continue;
   x.save();x.translate(a,b);facets(x,6,34,1.57,'#030b1a22',tone+'14');x.restore()
  }
  for(let j=1;j<=4;j++){
   x.setLineDash([2,7]);x.strokeStyle=tone+'52';x.beginPath();x.arc(0,0,77*j,0,6.284);x.stroke()
  }
  x.restore()
 });
 art.setAttribute('aria-hidden','true');art.style.pointerEvents='none';
 if(backdrop)backdrop.art.replaceWith(art);else cv.before(art);
 backdrop={key,art};return art
}
function tower(){
 const r=run,low=r.hp<r.max*.3,tint=low?'#ff546e':r.tone||'#74faff',tier=Math.min(3,1+Math.floor((r.lvl-1)/3));
 g.save();g.translate(cx,cy);
 g.drawImage(glow(tint),-91,-91,182,182);
 const plate=(R,fill,line,d=1)=>facets(g,6,R,Math.PI/6,fill,line,d);
 g.translate(0,6);plate(39,'#020916','#293d5a',2);g.translate(0,-6);
 plate(39,'#263d58',tint,1.5);plate(33,'#07101e','#7798b0',1);
 for(let j=0;j<6;j++){
  g.rotate(Math.PI/3);
  g.fillStyle='#112335';g.fillRect(27,-10,9,20);
  g.fillStyle=tint;g.fillRect(31,-7,2,14);
  if(tier>=2){g.fillStyle='#acc6e0';g.fillRect(35,-4,6,8)}
 }
 g.save();g.rotate(clock*.4);
 for(let j=0;j<3;j++){
  g.rotate(Math.PI*2/3);g.beginPath();g.arc(0,0,47,0,1.25);g.strokeStyle=tint;g.lineWidth=1.6;g.stroke();
  if(tier===3){g.fillStyle=tint;g.fillRect(44,-4,7,7)}
 }
 g.restore();
 g.rotate(angle);
 const L=54-7*(r.recoil||0);
 g.fillStyle='#031126';g.fillRect(-24,-12,L+23,24);
 for(const side of [-1,1]){
  g.fillStyle='#6a85a8';g.fillRect(10,side*7-3,L-9,6);
  g.fillStyle='#d9ecff';g.fillRect(15,side*7-3,L-15,2);
  g.fillStyle=tint;g.fillRect(21,side*4-1,L-19,2)
 }
 g.fillStyle='#101d30';g.fillRect(L-10,-12,7,24);
 g.fillStyle=tint;g.fillRect(L-6,-10,2,20);
 if(r.flash>0){g.drawImage(glow(tint),L-19,-24,48,48);g.fillStyle='white';g.fillRect(L,-2,16,4)}
 plate(23,'#3c546f','#d4ebff',1.4);plate(19,'#061123',tint,1.5);
 g.rotate(-angle+clock*.7);const R=12+Math.sin(clock*4)*1.1;
 for(let j=0;j<6;j++){
  g.rotate(Math.PI/3);g.fillStyle=j%3===0?'#ffffff':j%2?tint:mixc(tint,'#000',.25);
  g.beginPath();g.moveTo(2,0);g.lineTo(R,0);g.lineTo(R*.5,.866*R);g.fill()
 }
 g.restore()
}
const MOTES=Array.from({length:34},(_,i)=>({x:(i*97%100)/100,y:(i*53%100)/100,v:6+(i*7%12),s:1+(i%3)}));
function draw(){g.clearRect(0,0,W,H);if(!run)return;bgFor();const r=run;g.save();if(r.shake>.4)g.translate((Math.random()-.5)*r.shake,(Math.random()-.5)*r.shake);
g.globalCompositeOperation='lighter';for(const m of MOTES){g.globalAlpha=.25;g.fillStyle='#bfe6ff';const y=(m.y*H+clock*m.v)%H;g.fillRect(m.x*W+Math.sin(clock*.4+m.s)*6,y,m.s,m.s)}g.globalAlpha=1;g.globalCompositeOperation='source-over';
for(const q of holes){const k=Math.max(0,Math.min(1,q.t*3,(q.dur-q.t)*3));g.save();g.translate(q.x,q.y);g.globalCompositeOperation='lighter';g.globalAlpha=.75*k;g.drawImage(glow('#9a4bff'),-q.r*1.9,-q.r*1.9,q.r*3.8,q.r*3.8);g.globalCompositeOperation='source-over';g.rotate(clock*2.6);const cs=['#ffd9a8','#ff9ad0','#b48cff','#7fb2ff'];for(let i=0;i<4;i++){g.beginPath();g.ellipse(0,0,q.r*(1-i*.14),q.r*(.52-i*.07),i*.8,0,6.283);g.strokeStyle=cs[i];g.globalAlpha=k*(.85-i*.15);g.lineWidth=3.2-i*.5;g.stroke()}g.rotate(-clock*2.6);g.globalAlpha=k;g.beginPath();g.arc(0,0,q.r*.4,0,6.283);g.fillStyle='#000';g.fill();g.strokeStyle='#e8d9ff';g.lineWidth=2;g.stroke();g.restore()}
for(const e of enemies){const d=e,sp=eSpr(e),S=sp.width/2;g.save();g.translate(e.x,e.y);if(e.t===4){g.globalCompositeOperation='lighter';g.globalAlpha=.5+Math.sin(clock*4)*.15;g.drawImage(glow(e.col),-e.r*2.4,-e.r*2.4,e.r*4.8,e.r*4.8);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
g.rotate(e.t===1?0:e.rot*(e.t===3?-.6:1));g.drawImage(sp,-S/2,-S/2,S,S);g.rotate(e.t===1?0:-e.rot*(e.t===3?-.6:1));
if(e.hit>0){g.globalCompositeOperation='lighter';g.globalAlpha=.9;g.drawImage(glow('#ffffff'),-e.r*1.5,-e.r*1.5,e.r*3,e.r*3)}
if(e.slow>0){g.globalCompositeOperation='lighter';g.globalAlpha=.6;g.drawImage(glow('#6fb8ff'),-e.r*1.7,-e.r*1.7,e.r*3.4,e.r*3.4)}g.restore();
if(e.sh>0){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.35+.5*e.sh/e.shMax;g.strokeStyle='#8fe3ff';g.lineWidth=4;g.beginPath();g.arc(e.x,e.y,e.r+10,0,6.283);g.stroke();g.restore()}
if((e.t!==4||e.mini)&&e.hp<e.max){const w=e.r*2+4,y=e.y-e.r-10;g.fillStyle='#000b';g.fillRect(e.x-w/2-1,y-1,w+2,6);g.fillStyle=d.col;g.fillRect(e.x-w/2,y,w*Math.max(0,e.hp/e.max),4)}
if(target===e){g.save();g.translate(e.x,e.y);g.rotate(clock*2);g.setLineDash([6,6]);g.beginPath();g.arc(0,0,e.r+9,0,6.283);g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.restore()}}
g.globalCompositeOperation='lighter';
for(const b of bullets){const c=b.c||'#ffe9a8';g.globalAlpha=.55;g.drawImage(glow(c),b.x-9,b.y-9,18,18);g.globalAlpha=.9;g.strokeStyle=c;g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x-b.vx*.03,b.y-b.vy*.03);g.stroke();g.globalAlpha=1;g.fillStyle='#fff';g.beginPath();g.arc(b.x,b.y,1.6,0,6.283);g.fill()}
for(const e of enemies)if(e.tel>0){g.globalAlpha=.3+Math.sin(clock*30)*.12;g.strokeStyle='#ff4d5e';g.lineWidth=14;g.lineCap='round';g.beginPath();g.moveTo(e.x,e.y);g.lineTo(cx,cy);g.stroke()}
for(const q of eb){g.globalAlpha=.75;g.drawImage(glow('#ff5a4a'),q.x-15,q.y-15,30,30);g.globalAlpha=1;g.fillStyle='#fff';g.beginPath();g.arc(q.x,q.y,3,0,6.283);g.fill()}
for(const q of fx){const k=Math.min(1,q.life*2.2);g.globalAlpha=k;g.drawImage(glow(q.c),q.x-6,q.y-6,12,12)}
for(const q of rings){const al=Math.min(1,q.life*4);if(q.bolt){for(const [w,o,c] of [[8,.25,q.c||'#bfe9ff'],[4,.6,q.c||'#bfe9ff'],[1.6,1,'#fff']]){g.globalAlpha=al*o;g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.beginPath();q.bolt.forEach((p,i)=>i?g.lineTo(p.x+(Math.random()-.5)*7,p.y+(Math.random()-.5)*7):g.moveTo(p.x,p.y));g.stroke()}}
else if(q.beam){const a=q.a,x2=cx+Math.cos(a)*1500,y2=cy+Math.sin(a)*1500;for(const [w,o,c] of [[q.w*3.4,.2,q.c],[q.w*1.7,.5,q.c],[q.w*.55,1,'#fff']]){g.globalAlpha=al*o;g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(cx+Math.cos(a)*38,cy+Math.sin(a)*38);g.lineTo(x2,y2);g.stroke()}}
else{const c=q.c||'#8de9ff',rg=g.createRadialGradient(q.x,q.y,Math.max(1,q.r*.55),q.x,q.y,q.r);rg.addColorStop(0,c+'00');rg.addColorStop(1,c+'66');g.globalAlpha=al;g.fillStyle=rg;g.beginPath();g.arc(q.x,q.y,q.r,0,6.283);g.fill();g.strokeStyle=c;g.lineWidth=2.5;g.globalAlpha=al*.9;g.stroke()}}
g.globalAlpha=1;g.globalCompositeOperation='source-over';
for(const q of gren){const k=q.t/.6,x=cx+(q.tx-cx)*k,y=cy+(q.ty-cy)*k-Math.sin(k*3.14)*70;g.globalCompositeOperation='lighter';g.drawImage(glow('#ff8a3d'),x-14,y-14,28,28);g.globalCompositeOperation='source-over';const rg=g.createRadialGradient(x-2,y-2,1,x,y,6);rg.addColorStop(0,'#fff0cf');rg.addColorStop(1,'#d9561f');g.fillStyle=rg;g.beginPath();g.arc(x,y,6,0,6.283);g.fill()}
tower();
const L=lv('orb'),n=L?(L>=5?3:L>=3?2:1):0;for(let i=0;i<n;i++){const a=clock*1.8+i*6.283/n,x=cx+Math.cos(a)*88,y=cy+Math.sin(a)*88;g.globalCompositeOperation='lighter';g.drawImage(glow('#8f7bff'),x-24,y-24,48,48);g.globalCompositeOperation='source-over';const rg=g.createRadialGradient(x-3,y-3,1,x,y,10);rg.addColorStop(0,'#fff');rg.addColorStop(.4,'#b9a9ff');rg.addColorStop(1,'#4b3a9a');g.fillStyle=rg;g.beginPath();g.arc(x,y,10,0,6.283);g.fill()}
const jn=lv('jets')?1+(lv('jets')>=3)+(lv('jets')>=5)+(r.cb.squad?1:0):0;for(let i=0;i<jn;i++){const a=clock*1.5+i*6.283/jn,x=cx+Math.cos(a)*130,y=cy+Math.sin(a)*90,hd=Math.atan2(Math.cos(a)*90,-Math.sin(a)*130);g.save();g.translate(x,y);g.rotate(hd);g.globalCompositeOperation='lighter';g.drawImage(glow('#ffb347'),-26,-9,22,18);g.globalCompositeOperation='source-over';const jg=g.createLinearGradient(-8,0,12,0);jg.addColorStop(0,'#8a6a1f');jg.addColorStop(1,'#fff0b0');g.fillStyle=jg;g.beginPath();g.moveTo(13,0);g.lineTo(-8,-10);g.lineTo(-4,0);g.lineTo(-8,10);g.closePath();g.fill();g.strokeStyle='#fff6d0';g.lineWidth=1.2;g.stroke();g.restore()}
g.font='800 13px system-ui';g.textAlign='center';g.lineJoin='round';for(const q of dn){const k=Math.min(1,q.life*2.5);g.globalAlpha=k;const v=q.v>=1000?(q.v/1000).toFixed(1)+'k':Math.round(q.v);g.font=q.c?'900 18px system-ui':'800 13px system-ui';g.lineWidth=3;g.strokeStyle='#000';g.strokeText(v,q.x,q.y);g.fillStyle=q.c?'#ffe27a':'#fff';g.fillText(v,q.x,q.y)}g.globalAlpha=1;
g.restore();
$('gHp').style.width=Math.max(0,r.hp/r.max*100)+'%';$('gXp').style.width=r.xp/r.need*100+'%';$('gT').textContent=fmt(r.time);$('gW').textContent='Bølge '+Math.max(1,r.wave)+'/10 · Nv '+r.lvl;
const bb=$('bossbar'),bo=enemies.find(e=>e.t===4&&e.hp>0);bb.style.display=bo?'flex':'none';if(bo)bb.querySelector('b').textContent=BT[bo.bt].n.toUpperCase();if(bo)bb.querySelector('i').style.width=Math.max(0,bo.hp/bo.max*100)+'%';sbar()}
function sbar(){const ids=['mg',...Object.keys(run.sk)],key=ids.map(i=>i+(i==='mg'?mgl():lv(i))).join();if(key===sbar.k)return;sbar.k=key;$('sbar').innerHTML=ids.map(i=>{const s=SK.find(x=>x.id===i),l=i==='mg'?mgl():lv(i);return `<div class="sb" style="--c:${SKC[i]}">${svg(s.i,'#fff')}<em>${l}</em></div>`}).join('')}
function resolutionLabel(){
 const b=cv.getBoundingClientRect(),ratio=b.width/b.height;
 const profile=ratio>=3.2?'Superultrabred':ratio>=2.1?'Ultrabred':desktopArena.matches?'Bredskjerm':'Kompakt';
 return 'Auto · '+cv.width+' × '+cv.height+' px · '+profile
}
let displayWidth=0,displayHeight=0,displayDensity=0;
function resize(){
 const b=$('stage').getBoundingClientRect();
 if(!b.width||!b.height)return;
 // CSS pixels control layout, device pixels control sharpness, world units control combat.
 const wide=desktopArena.matches;
 const z=wide?Math.min(b.height/960,b.width*.61/1010):(innerWidth>=800?.8:1);
 const density=window.devicePixelRatio||1;
 const d=Math.min(wide?density:Math.max(1.5,Math.min(2,density)),8192/Math.max(b.width,b.height),Math.sqrt((wide?7680*2160:5200000)/(b.width*b.height)));
 displayWidth=innerWidth;displayHeight=innerHeight;displayDensity=density;
 const width=Math.round(b.width*d),height=Math.round(b.height*d);
 if(cv.width===width&&cv.height===height&&W===b.width/z&&H===b.height/z)return;
 const oldX=cx,oldY=cy;
 W=b.width/z;H=b.height/z;cx=W/2;cy=H*.57;
 if(run&&mode!=='menu'&&(cx!==oldX||cy!==oldY)){
  for(const list of [enemies,bullets,gren,holes,eb,rings,fx,dn])for(const o of list){
   if(Number.isFinite(o.x))o.x+=cx-oldX;
   if(Number.isFinite(o.y))o.y+=cy-oldY;
   if(Number.isFinite(o.tx))o.tx+=cx-oldX;
   if(Number.isFinite(o.ty))o.ty+=cy-oldY
  }
 }
 if(cv.width!==width)cv.width=width;
 if(cv.height!==height)cv.height=height;
 g.setTransform(width/W,0,0,height/H,0,0);
 const status=$('gtResolution');if(status)status.textContent=resolutionLabel()
}
window.addEventListener('resize',resize);
window.visualViewport?.addEventListener('resize',resize);
document.addEventListener('fullscreenchange',resize);
desktopArena.addEventListener?.('change',resize);
if(window.ResizeObserver)new ResizeObserver(resize).observe($('stage'));
// Moving a window between monitors can change density without changing CSS dimensions.
function watchDensity(){
 const mq=matchMedia('(resolution: '+(window.devicePixelRatio||1)+'dppx)');
 mq.addEventListener?.('change',()=>{watchDensity();resize()},{once:true})
}
watchDensity();
// Catch late OS scaling updates and embedded browsers that coalesce resize events.
setInterval(()=>{
 if(mode!=='menu'&&(innerWidth!==displayWidth||innerHeight!==displayHeight||window.devicePixelRatio!==displayDensity))resize()
},250);
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(mode==='play'&&!paused)for(let i=0;i<speed&&mode==='play';i++)update(dt);if(run&&mode!=='menu')draw();requestAnimationFrame(frame)}
$('bBook').innerHTML=svg('book','#fff');$('bFf').innerHTML=svg('ff','#fff');$('bPs').innerHTML=svg('pause','#fff');
$('bBook').onclick=()=>act('book');$('bFf').onclick=()=>{speed=speed===1?2:1;$('bFf').style.background=speed===2?'#3a6a66':'#0006'};$('bPs').onclick=()=>{if(mode==='play'){paused=!paused;ban(paused?'PAUSE':'')}};
cv.addEventListener('pointerdown',e=>{if(mode!=='play'||paused||!run)return;const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;target=enemies.filter(v=>Math.hypot(v.x-x,v.y-y)<v.r+28).sort((a,c)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(c.x-x,c.y-y))[0]||null});
function welcome(){const now=Date.now(),mins=Math.min(480,Math.floor((now-save.last)/60000));let h='',any=0;const today=new Date().toISOString().slice(0,10);
if(save.day!==today){const y=new Date(Date.now()-864e5).toISOString().slice(0,10);save.streak=save.day===y?save.streak+1:1;save.day=today;const gm=2+Math.min(save.streak,7),cc=50*Math.min(save.streak,7);save.gems+=gm;save.coins+=cc;h+=`<p style="color:#ffd776">Daglig bonus (dag ${save.streak}): +✦ ${gm} og +◈ ${cc}</p>`;any=1}
if(mins>=5){const c=mins*idleRate();save.coins+=c;h+=`<p>Du var borte i ${mins} min. Inaktiv inntekt: <b>+◈ ${c}</b></p>`;any=1}
st();if(any)window.gtArrival=h}
hub();welcome();requestAnimationFrame(frame);
