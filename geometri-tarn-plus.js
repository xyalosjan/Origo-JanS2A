(function(){
'use strict';
const ENDLESS_UNLOCK=30,EK='gt-endless-v1',AK='gt-audio-v1',SBURL='https://hxhuyolaviqrfpherhtg.supabase.co',SBKEY='sb_publishable_DnFbeQnYffXsDXEGNNgybQ_T_-o9Kja';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stl=document.createElement('style');stl.textContent='.cell.core{border-color:#ffd75e;box-shadow:0 0 14px #ffd75e66,inset 0 0 12px #ffd75e33}.cell u{position:absolute;left:4px;top:1px;font:900 11px system-ui;text-decoration:none;color:#ffd75e;text-shadow:0 1px 2px #000}.endl{background:linear-gradient(135deg,#2b1646,#101c30 70%);border-color:#6b4aa8}.endl.lk{opacity:.75}.lbt{width:100%;border-collapse:collapse;margin-top:6px}.lbt th,.lbt td{padding:8px 4px;font-size:13px;border-bottom:1px solid #26405f;text-align:left}.lbt th{color:#7f95bb;font-size:11px;letter-spacing:1px}.lbt td.n{text-align:right;font-variant-numeric:tabular-nums;color:#ffd776;font-weight:800}.lbt td.me{color:#7dffd5;font-weight:800}.hr button b{font:900 14px system-ui;color:#fff}.cap{font-size:12px;color:#a2b7d4;text-align:center;margin:-4px 0 10px}';document.head.appendChild(stl);
const eld=()=>{try{return JSON.parse(localStorage.getItem(EK))||{top:[]}}catch(e){return{top:[]}}},esv=d=>{try{localStorage.setItem(EK,JSON.stringify(d))}catch(e){}};
const isCore=i=>i===4||i===7;
function resonance(){const a=save.chips.find(c=>c.id===save.eq[4]),b=save.chips.find(c=>c.id===save.eq[7]);return !!(a&&b&&a.t===b.t)}
chipSum=function(t){let s=0;save.eq.forEach((id,i)=>{const c=save.chips.find(x=>x.id===id);if(c&&c.t===t)s+=CH.find(x=>x.t===t).v[c.r]*(isCore(i)?2:1)});if(resonance()&&(t==='dmg'||t==='hp'))s+=.1;return s};
slotsGrid=function(inter){let c='';for(let i=0;i<12;i++){const id=save.eq[i],ch=id&&save.chips.find(x=>x.id===id),core=isCore(i),sq=core?'ci core':'',tg=core?'<u>×2</u>':'';
if(i>=save.slots)c+=`<div class="cell lock ${sq}">${svg('lock')}${tg}</div>`;else if(ch)c+=`<button class="cell ${sq}" style="border-color:${RC[ch.r]}" ${inter?`data-a="un" data-v="${ch.id}"`:''}>${svg(ch.t,RC[ch.r])}<em>${RN[ch.r][0]}</em>${tg}</button>`;else c+=`<div class="cell ${sq}">${tg}</div>`}return `<div class="slots">${c}</div>`};
const P_tChips=tChips;tChips=function(){const info=`<div class="row">${svg('star','#ffd75e')}<div><b>Kjernespor (de to runde)</b><small>Brikker i plass 5 og 8 gir <b style="display:inline;color:#ffd75e">dobbel effekt</b>. Samme type i begge gir Resonans: +10 % skade og +10 % HP. Resonans: ${resonance()?'<b style="display:inline;color:#7dffd5">aktiv</b>':'ikke aktiv'}.</small></div></div>`;return P_tChips().replace('<h2>Forsyningskasse</h2>',info+'<h2>Forsyningskasse</h2>')};
revive=function(){mode='revive';snd(180,.3,.05);const sk=['mg',...Object.keys(run.sk)],cs=COMBOS.map(c=>({c,s:cStars(c)})).sort((a,b)=>b.s-a.s);let cells='',si=0,ki=0;
for(let i=0;i<12;i++){if(isCore(i)){const x=cs[ki++];cells+=x&&x.s>0?`<div class="cell ci core">${svg(x.c.i,SKC[x.c.a])}<em>${x.s}★</em><u>K</u></div>`:`<div class="cell ci core"><u>K</u></div>`}else{const id=sk[si++],s=id&&SK.find(x=>x.id===id);cells+=s?`<div class="cell">${svg(s.i,'#ffd0d4')}<em>${id==='mg'?mgl():lv(id)}</em></div>`:`<div class="cell"></div>`}}
sheet(`<div class="surp">Overraskelse!</div><div class="tiles">${COMBOS.slice(0,5).map(c=>tile(c.i,cStars(c),c.n,SKC[c.a])).join('')}</div><div class="two">${slotsGrid(0)}<div class="slots">${cells}</div></div><p class="cap">Venstre: brikker (runde = ×2). Høyre: skills og, i de runde feltene, dine sterkeste kombinasjoner (K).</p><div class="btns"><button class="btn t" data-a="giveup">Gi opp</button><button class="btn y" data-a="extra">Få ekstra ▶</button></div>`,'red')};
/* ---------- Endløs ---------- */
const unlocked=()=>(save.ch[ENDLESS_UNLOCK]||0)>0;
const P_tPlay=tPlay;tPlay=function(){const e=eld(),b=e.top[0];const card=unlocked()?`<div class="hero endl" style="margin-top:14px"><h3>∞ Endløs</h3><p>Ingen sluttbosser, bare stadig sterkere bølger og boss hver 5. bølge. ${b?'Din rekord: bølge '+b.wave+' ('+b.score+' poeng).':'Sett din første rekord.'}</p><div class="btns"><button class="btn" data-a="endless">∞ Start</button><button class="btn g" data-a="board">Leaderboard</button></div></div>`:`<div class="hero endl lk" style="margin-top:14px"><h3>∞ Endløs 🔒</h3><p>Fullfør kapittel ${ENDLESS_UNLOCK} for å låse opp Endløs med eget leaderboard.</p><button class="btn g" data-a="board">Se leaderboard</button></div>`;return P_tPlay().replace('<h2>Kapitler',card+'<h2>Kapitler')};
function eNext(){const r=run;r.ew++;r.ch=ENDLESS_UNLOCK+Math.floor((r.ew-1)/2);r.left+=6+r.ew*2;r.gap=Math.max(.14,11/r.left);r.spawnT=.3;ban('ENDLØS '+r.ew);if(r.ew%5===0){r.boss=spawnBoss(false);r.shake=12;snd(110,.3,.05);ban('⚠ '+BT[r.boss.bt].n.toUpperCase())}}
function startEndless(){startChapter(ENDLESS_UNLOCK);run.endless=1;run.ew=0;run.wave=10;run.left=0;run.time=0;run.ch=ENDLESS_UNLOCK;eNext()}
const P_update=update;update=function(dt){const r=run;if(r&&r.endless){if(r.boss&&r.boss.hp<=0)r.boss=null;if(r.time>=r.ew*16)eNext()}const k0=r?r.kills:0,h0=r?r.hp:0;P_update(dt);fixFan();if(r)afterSfx(r,k0,h0)};
const P_draw=draw;draw=function(){P_draw();if(run&&run.endless)$('gW').textContent='Endløs '+run.ew+' · Nv '+run.lvl};
const P_finish=finish;finish=function(win){if(run&&run.endless){if(win||mode==='end')return;endFinish();return}const was=mode;P_finish(win);if(mode==='end'&&was!=='end')sfx(win?'win':'lose')};
async function submit(rec){if(!(window.S2A&&S2A.user&&S2A.sb))return 'anon';try{const rem=await S2A.sb.from('saves').select('geotower').eq('user_id',S2A.user.id).maybeSingle();const old=rem&&rem.data&&rem.data.geotower&&rem.data.geotower.score||0;if(rec.score<=old)return 'ok';const r=await S2A.sb.from('saves').upsert({user_id:S2A.user.id,username:S2A.username,geotower:{score:rec.score,wave:rec.wave,kills:rec.kills},updated_at:new Date().toISOString()},{onConflict:'user_id'});return r.error?'err':'ok'}catch(e){return 'err'}}
function endFinish(){mode='end';sfx('lose');const r=run,score=r.ew*100+r.kills,rec={score,wave:r.ew,kills:r.kills,t:Date.now()},coins=Math.round(r.earned*r.ps.coin*r.coinB)+r.ew*10,gems=Math.floor(r.ew/5);save.coins+=coins;save.gems+=gems;if(r.ew>=10)addChip();ach();st();
const e=eld(),isBest=!e.top.length||score>e.top[0].score;e.top.push(rec);e.top.sort((a,b)=>b.score-a.score);e.top=e.top.slice(0,10);esv(e);
sheet(`<h2>${isBest?'Ny rekord!':'Forsvaret falt'}</h2><p>Endløs: bølge ${r.ew} · ${r.kills} drap · <b>${score} poeng</b><br>+◈ ${coins}${gems?' · +✦ '+gems:''}${r.ew>=10?'<br>Du fikk en brikke!':''}</p><p id="eSub" class="cap">Sender til leaderboard ...</p><div class="btns"><button class="btn" data-a="endless">Igjen ↻</button><button class="btn g" data-a="board">Leaderboard</button></div><div style="height:8px"></div><button class="btn g" data-a="quit">Meny</button>`);
submit(rec).then(s=>{const n=$('eSub');if(n)n.textContent=s==='ok'?'Lagret på online-leaderboardet som '+S2A.username+'.':s==='anon'?'Logg inn (knappen øverst til høyre) for å komme med på online-leaderboardet.':'Kunne ikke lagre online. Score er lagret lokalt.'})}
async function showBoard(){const e=eld(),me=window.S2A&&S2A.username||'',loc=e.top.length?e.top.map((x,i)=>`<tr><td>${i+1}</td><td>Bølge ${x.wave}</td><td class="n">${x.score}</td></tr>`).join(''):'<tr><td colspan="3" class="cap">Ingen runder ennå.</td></tr>';
const base=`<h2>∞ Endløs-leaderboard</h2><div id="lbOn"><p class="cap">Laster online-liste ...</p></div><h2 style="font-size:15px;margin-top:14px">Dine beste (denne enheten)</h2><table class="lbt"><tr><th>#</th><th>Bølge</th><th style="text-align:right">Poeng</th></tr>${loc}</table><div style="height:12px"></div><button class="btn g" data-a="close">Lukk</button>`;sheet(base);
try{const r=await fetch(SBURL+'/rest/v1/geotower_board?select=username,score,wave&order=score.desc&limit=20',{headers:{apikey:SBKEY}});if(!r.ok)throw new Error(r.status);const rows=await r.json(),n=$('lbOn');if(n)n.innerHTML=rows.length?`<table class="lbt"><tr><th>#</th><th>Spiller</th><th>Bølge</th><th style="text-align:right">Poeng</th></tr>${rows.map((x,i)=>`<tr><td>${i+1}</td><td class="${x.username===me?'me':''}">${esc(x.username)}</td><td>${x.wave}</td><td class="n">${x.score}</td></tr>`).join('')}</table>`:'<p class="cap">Ingen online-score ennå. Bli den første!</p>'}catch(err){const n=$('lbOn');if(n)n.innerHTML='<p class="cap">Online-leaderboardet er ikke aktivert i databasen ennå. Lokal liste vises under.</p>'}}
const P_act=act;act=function(a,v){if(a==='endless'){if(!unlocked())return;close();startEndless();return}if(a==='board'){showBoard();return}if(a==='psfx'){save.sfx=save.sfx?0:1;st();openPause();return}if(a==='pmus'){aud.mus=aud.mus?0:1;asv();openPause();return}if(a==='mus'){aud.mus=aud.mus?0:1;asv();hub();return}P_act(a,v)};
const sb=()=>document.getElementById('s2aBtn');
const P_hub=hub;hub=function(){P_hub();const b=sb();if(b)b.style.display='';gL.classList.remove('on');gR.classList.remove('on')};
const P_start=startChapter;startChapter=function(n){P_start(n);const b=sb();if(b)b.style.display='none';speed=1;dm={};hc={};dtot=0;$('bFf').style.background='#0006';b3.style.background='#0006'};
/* ---------- Skudd: alltid midten ---------- */
let side=1;
function fixFan(){const r=run;if(!r||!r.mgp||r.mgp.bul%2)return;const n=r.mgp.bul,g=bullets.filter(b=>!b.adj&&!b.c&&b.life>1.9);if(!g.length)return;g.forEach(b=>b.adj=1);if(g.length!==n)return;side=-side;g.forEach((b,i)=>{const a=angle+(i-(n/2-1))*side*.1;b.vx=Math.cos(a)*440;b.vy=Math.sin(a)*440;b.x=cx+b.vx*DT;b.y=cy+b.vy*DT})}
/* ---------- Fartsknapper og pause ---------- */
const hr=document.querySelector('.hr'),b3=document.createElement('button');b3.id='b3x';b3.setAttribute('aria-label','3x fart');b3.innerHTML='<b>3×</b>';hr.insertBefore(b3,$('bPs'));
const setSpd=s=>{speed=speed===s?1:s;$('bFf').style.background=speed===2?'#3a6a66':'#0006';b3.style.background=speed===3?'#7a5a1c':'#0006'};
$('bFf').onclick=()=>setSpd(2);b3.onclick=()=>setSpd(3);
function openPause(){if(mode!=='play')return;paused=true;sheet(`<h2>Pause</h2><p>${run.endless?'Endløs · bølge '+run.ew:'Kapittel '+run.ch+' · bølge '+Math.max(1,run.wave)+'/10'} · ${run.kills} drap</p>${wTable()}${pTable()}<div style="height:10px"></div><button class="btn" data-a="resume">▶ Fortsett</button><div style="height:8px"></div><div class="btns"><button class="btn g" data-a="psfx">Lyd: ${save.sfx?'på':'av'}</button><button class="btn g" data-a="pmus">Musikk: ${aud.mus?'på':'av'}</button></div><div style="height:8px"></div><button class="btn t" data-a="giveup">Gi opp runden</button><div style="height:8px"></div><button class="btn g" data-a="quit">Til menyen uten belønning</button>`)}
$('bPs').onclick=openPause;
/* ---------- Lyd og musikk ---------- */
const aud={mus:1};try{Object.assign(aud,JSON.parse(localStorage.getItem(AK)||'{}'))}catch(e){}
const asv=()=>{try{localStorage.setItem(AK,JSON.stringify(aud))}catch(e){}};
let AC=null,SG,MU,NB;
function ctx(){if(AC)return AC;try{AC=new(window.AudioContext||window.webkitAudioContext)();const cp=AC.createDynamicsCompressor(),mg=AC.createGain();mg.gain.value=.9;SG=AC.createGain();SG.gain.value=.6;MU=AC.createGain();MU.gain.value=0;SG.connect(mg);MU.connect(mg);mg.connect(cp);cp.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){AC=null}return AC}
function tone(f,d,ty,v,f2,t0,dest){const a=AC,t=t0||a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(dest||SG);o.start(t);o.stop(t+d+.03)}
function noise(d,v,f0,f1,ty,t0,dest){const a=AC,t=t0||a.currentTime,s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=NB;s.loop=true;fl.type=ty||'lowpass';fl.frequency.setValueAtTime(f0,t);if(f1)fl.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(g);g.connect(dest||SG);s.start(t,Math.random());s.stop(t+d+.03)}
const lim={},ok=(k,ms)=>{const n=performance.now();if(n-(lim[k]||0)<ms)return false;lim[k]=n;return true};
const S={shot(){if(!ok('s',55))return;tone(900+Math.random()*120,.07,'square',.03,320)},
kill(){if(!ok('k',45))return;const f=260+Math.random()*180;tone(f,.1,'triangle',.09,f*.35);noise(.07,.05,3500,900,'bandpass')},
boom(){if(!ok('b',90))return;noise(.4,.22,1400,90);tone(110,.35,'sine',.22,38)},
laser(c){if(!ok('l',80))return;tone(c?1500:1100,.28,'sawtooth',.05,260)},
zap(){if(!ok('z',80))return;noise(.18,.1,5000,700,'bandpass');tone(2000,.14,'square',.035,300)},
hurt(){if(!ok('h',120))return;tone(140,.2,'sine',.25,45);noise(.12,.12,500,120)},
level(){const t=AC.currentTime;[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.12,0,t+i*.07))},
wave(){noise(.5,.06,300,2600,'bandpass');tone(220,.4,'sine',.06,440)},
boss(){const t=AC.currentTime;for(let i=0;i<4;i++)tone(i%2?233:311,.22,'sawtooth',.09,0,t+i*.22);noise(.9,.07,200,60)},
win(){const t=AC.currentTime;[523,659,784,1047,1319].forEach((f,i)=>tone(f,.4,'triangle',.13,0,t+i*.11));tone(262,.9,'sine',.12,0,t)},
lose(){const t=AC.currentTime;[392,349,311,262].forEach((f,i)=>tone(f,.5,'triangle',.12,0,t+i*.22));noise(.8,.08,400,60,'lowpass',t)},
click(){tone(720,.05,'square',.03,540)},
revive(){tone(70,.7,'sawtooth',.18,30);noise(.5,.18,900,80)}};
const sfx=(n,a)=>{if(!save.sfx||!ctx())return;try{S[n](a)}catch(e){}};
snd=function(f){if(f===660)sfx('level');else if(f===110)sfx('boss');else if(f===180)sfx('revive')};
function afterSfx(r,k0,h0){if(r.recoil===1)sfx('shot');if(r.kills>k0)sfx('kill');if(r.hp<h0-.5)sfx('hurt');for(const q of rings){if(q.s)continue;q.s=1;if(q.bolt)sfx('zap');else if(q.beam)sfx('laser',q.c==='#ffe27a');else if(q.c!=='#ff5d7d')sfx('boom')}}
const P_ban=ban;ban=function(t){P_ban(t);if(t&&/^(BØLGE|ENDLØS|KAPITTEL)/.test(t))sfx('wave')};
const NOTE=m=>440*Math.pow(2,(m-69)/12),PR=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]];
let mstep=0,mnext=0,mtimer=null;
function beat(s,t,sd,lv){const ch=PR[(s>>4)&3],k=s&15;
if(k===0)for(const m of ch)tone(NOTE(m),sd*15,'triangle',.05,0,t,MU);
if(lv===0){if(k%4===0)tone(NOTE(ch[(k>>2)%3]+12),sd*6,'sine',.045,0,t,MU);return}
if([0,3,6,8,11,14].includes(k)){tone(NOTE(ch[0]-24),sd*2.4,'triangle',.17,0,t,MU);tone(NOTE(ch[0]-12),sd*2.2,'sine',.06,0,t,MU)}
const ix=[0,1,2,1,0,2,1,2][k&7];tone(NOTE(ch[ix]+12+((k&7)>5?12:0)),sd*1.6,'square',lv===2?.03:.02,0,t,MU);
if(k===0||k===8||(lv===2&&(k===4||k===12))||k===10)tone(150,.13,'sine',.3,45,t,MU);
if(k===4||k===12){noise(.13,.1,2500,900,'bandpass',t,MU);tone(190,.08,'triangle',.07,120,t,MU)}
if(k%2===0||lv===2)noise(.03,.035,9000,7000,'highpass',t,MU)}
function music(){if(!AC)return;const now=AC.currentTime;if(!aud.mus){MU.gain.setTargetAtTime(0,now,.2);mnext=0;return}
const lvl=mode==='menu'?.13:mode==='play'?(paused?.06:.2):mode==='end'?0:.07;MU.gain.setTargetAtTime(lvl,now,.3);
const boss=mode==='play'&&run&&run.boss&&run.boss.hp>0,lv=mode==='menu'?0:boss?2:1,sd=60/(boss?140:mode==='menu'?90:122)/4;
if(mnext<now-.2)mnext=now+.05;while(mnext<now+.18){beat(mstep,mnext,sd,lv);mnext+=sd;mstep=(mstep+1)%64}}
const wake=()=>{if(ctx()){if(AC.state==='suspended')AC.resume();if(!mtimer)mtimer=setInterval(music,50)}};
document.addEventListener('pointerdown',wake,true);document.addEventListener('keydown',wake,true);
document.addEventListener('click',e=>{if(e.target.closest('[data-a],#bBook,#bFf,#b3x,#bPs'))sfx('click')},true);
document.addEventListener('visibilitychange',()=>{if(AC){if(document.hidden)AC.suspend();else AC.resume()}if(document.hidden&&mode==='play'&&$('ov').hidden)openPause()});
const P_tMore=tMore;tMore=function(){return P_tMore().replace('<h2>Data</h2>',`<h2>Lyd</h2><button class="btn g" data-a="mus">Musikk: ${aud.mus?'på':'av'}</button><h2>Data</h2>`)};
/* ---------- Statistikk utenfor spillfeltet ---------- */
let dm={},hc={},dtot=0,cur=null;
const WNAME=id=>id==='mg'?'Maskingevær':SK.find(x=>x.id===id).n;
function catOf(e,d){const b=bullets.find(b=>b.d===d&&b.hit&&b.hit.has(e)&&b.hit.size>(b.n||0));if(b){b.n=b.hit.size;const c=b.c;return !c?'mg':c==='#ffa45e'?'shotgun':c==='#ffe27a'?'jets':'grenade'}
for(let i=rings.length-1;i>=0;i--){const q=rings[i];if(q.s)break;if(q.beam)return q.c==='#ffe27a'?'sniper':'laser';if(!q.bolt){if(q.c==='#ffb35e')return 'grenade';if(q.c==='#a99bff')return 'emp'}}return 'zap'}
const P_hit=hit,P_hurt=hurt;
hit=function(e,d){const pv=cur;cur=catOf(e,d);if(run&&e.hp>0)hc[cur]=(hc[cur]||0)+1;P_hit(e,d);cur=pv};
hurt=function(e,d){if(run&&e.hp>0){let c=cur;if(!c)c=holes.some(h=>Math.hypot(h.x-e.x,h.y-e.y)<h.r)?'hole':'orb';if(d>0){dm[c]=(dm[c]||0)+d;dtot+=d}}P_hurt(e,d)};
function winfo(id){const r=run,L=lv(id),cb=r.cb||{};switch(id){
case 'mg':return[3*r.ps.rate*r.mgp.rate,r.mgp.bul+(r.mgp.pierce?'+'+r.mgp.pierce+' gjennom':'')];
case 'shotgun':return[1/(1.8-.1*L),3+2*L];
case 'grenade':return[1/(2.6-.15*L),1+(cb.cluster?'+6':'')];
case 'sniper':return[1/(3.6-.2*L),1];
case 'zap':return[1/1.6,2+L+(cb.storm?3:0)+' hopp'];
case 'laser':return[1/(2.6-.1*L),cb.prism?2:1];
case 'emp':return[1/(5.4-.35*L),1];
case 'hole':return[1/(10-.6*L),1];
case 'orb':return[0,L>=5?3:L>=3?2:1];
case 'jets':{const n=1+(L>=3)+(L>=5)+(cb.squad?1:0);return[n/.6,n]}}return[0,1]}
const fN=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(1)+'k':String(Math.round(n));
function wTable(){const r=run,ids=['mg',...Object.keys(r.sk)];return `<table class="lbt gts"><tr><th></th><th>Våpen</th><th style="text-align:right">Fart/s</th><th style="text-align:right">Kuler</th><th style="text-align:right">Skade</th><th style="text-align:right">Totalt</th><th style="text-align:right">%</th></tr>${ids.map(id=>{const s=SK.find(x=>x.id===id),[rt,bl]=winfo(id),t=dm[id]||0,p=dtot?t/dtot*100:0,h=hc[id]||0,per=h?fN(t/h):r.time>1&&t?fN(t/r.time)+'/s':'–';return `<tr><td style="width:22px">${svg(s.i,SKC[id])}</td><td>${WNAME(id)}</td><td class="n" style="color:#9fe6ff">${rt?rt.toFixed(1):'∞'}</td><td class="n" style="color:#c8d6ee">${bl}</td><td class="n">${per}</td><td class="n" style="color:#fff">${fN(t)}</td><td class="n" style="color:#9fe6c7">${p.toFixed(0)}%</td></tr>`}).join('')}</table>`}
function pTable(){const r=run,pc=v=>(v>=0?'+':'')+(v*100).toFixed(0)+'%',row=(a,b,c)=>`<div class="gtb"><span>${a}</span><b${c?' style="color:'+c+'"':''}>${b}</b></div>`,g='#9fe6c7',dmg=gm();return `<div class="gtb"><span>HP</span><b>${fN(Math.max(0,r.hp))}</b></div><div class="gtbar"><i style="width:${Math.max(0,r.hp/r.max*100)}%;background:linear-gradient(#ff6b6b,#a8242e)"></i></div><div class="gtb"><span>XP \u00b7 niv\u00e5 ${r.lvl}</span><b></b></div><div class="gtbar"><i style="width:${Math.min(100,r.xp/r.need*100)}%;background:linear-gradient(#ffb0b8,#c76673)"></i></div>${row('Bonus HP',pc(r.max/100-1),g)}${row('HP per sek','+'+r.regen.toFixed(1),g)}${row('Bonus skade',pc(dmg-1),g)}${row('MG-skade',pc(r.mgp.dmg-1),g)}${row('Skuddtakt',pc(r.ps.rate*r.mgp.rate-1),g)}${row('Krit sjanse',Math.round(r.crit*100)+'%',g)}${row('Rustning',Math.round(r.armor*100)+'%',g)}${row('Bonus mynter',pc(r.ps.coin*r.coinB-1),g)}${row('Bonus XP',pc(r.ps.xp-1),g)}${row('Drap',r.kills)}${row('Total skade',fN(dtot))}`}
const gst=document.createElement('style');gst.textContent='#gtL,#gtR{position:fixed;top:14px;width:min(340px,calc(50vw - 292px));display:none;background:#0b1424ee;border:1px solid #2a4468;border-radius:16px;padding:12px;z-index:5;font-size:12px;color:#e9f0ff}#gtL{right:calc(50% + 272px)}#gtR{left:calc(50% + 272px)}#gtL.on,#gtR.on{display:block}#gtL h4,#gtR h4{margin:0 0 6px;font-size:11px;letter-spacing:2px;color:#7f95bb}.gts th,.gts td{padding:5px 2px;font-size:11px}.gts .ic{width:18px;height:18px}.gtb{display:flex;justify-content:space-between;margin:7px 0 3px;font-size:12px}.gtb span{color:#8ea4c6}.gtbar{height:8px;border-radius:4px;background:#1a2438;overflow:hidden}.gtbar i{display:block;height:100%}@media(max-width:860px){#gtL,#gtR{display:none!important}}';document.head.appendChild(gst);
const gL=document.createElement('div'),gR=document.createElement('div');gL.id='gtL';gR.id='gtR';document.body.append(gL,gR);
let gtT=0;const P_draw2=draw;draw=function(){P_draw2();const on=mode!=='menu'&&run&&$('stage').classList.contains('on');gL.classList.toggle('on',!!on);gR.classList.toggle('on',!!on);const n=performance.now();if(on&&n-gtT>250){gtT=n;gL.innerHTML='<h4>VÅPEN</h4>'+wTable();gR.innerHTML='<h4>SPILLER</h4>'+pTable()}};
window.__gtp={S,lim,music,aud,ctx,dmg:()=>dm};
if(mode==='menu')hub();
})();
