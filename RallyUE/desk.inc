<style>
#desk,#desk *{box-sizing:border-box}#desk{font:16px system-ui;color:#f4fbff;position:fixed;inset:0;z-index:2147483600;overflow:auto;background:radial-gradient(ellipse at 83% 38%,#124a50,transparent 52%),#07121f;display:grid;align-items:center;padding:5vw 8vw;text-align:left}#desk[hidden],#desk [hidden]{display:none!important}#desk article{width:min(500px,100%);position:relative;z-index:2}#desk h1{font:italic 950 clamp(62px,9vw,142px)/.98 system-ui;letter-spacing:-.08em;margin:14px 0 32px}#desk h2{font-size:38px;margin:18px 0}#desk small{letter-spacing:.22em;font-weight:750;color:#54eed5}#desk button,#desk select,#desk a{display:block;width:100%;background:#152b3d;color:white;padding:16px 21px;font:650 17px system-ui;cursor:pointer;border:1px solid #365163;border-radius:11px;text-decoration:none;margin:10px 0;text-align:left;height:auto;position:static}#desk .go{background:#55f5d5;color:#061922;border-color:transparent}#desk button:hover,#desk a:hover{border-color:#61ffe5;filter:brightness(1.17)}#desk label{display:block;margin-top:18px}#desk input[type=range]{width:100%;display:block;margin-top:10px}#desk input{accent-color:#39e7ce}#desk output{float:right;color:#55f5d5}#desk p{color:#bfcedb;line-height:1.5}#desk svg{position:fixed;right:0;width:51vw;top:50%;transform:translateY(-50%)}#desk b{float:right}#rallyPixelsBar{display:none!important}#pauseBtn{position:fixed;z-index:9999;top:12px;right:16px;border:1px solid #72dbc9;color:#fff;background:#102331;padding:8px 14px;border-radius:8px;cursor:pointer}#pauseBtn[hidden]{display:none!important}@media(max-width:950px){#desk svg{opacity:.13;width:85vw}}
</style><style>
#desk{background:linear-gradient(112deg,#040d19 6%,#0a1a2be8 43%,transparent 70%),radial-gradient(ellipse at 74% 33%,#186b71,#0a2232 53%,#070c1a);padding:4vh 8vw}
#desk:before{content:"";position:fixed;inset:0;pointer-events:none;background:repeating-linear-gradient(116deg,transparent 0 3.4vw,#a8ffff08 3.45vw 3.52vw)}
#desk svg{filter:drop-shadow(18px 26px 30px #0206159c);max-height:94vh}
#desk h1{margin:8px 0 24px;text-shadow:0 8px 28px #0006}
#desk h1:after{content:"";display:inline-block;width:.17em;height:.18em;transform:skewX(-14deg);background:#ff534b;margin-left:.12em}
#desk button,#desk select,#desk a{border-radius:5px;border:1px solid #ffffff26;background:#112637f2;transition:transform .16s,background .16s}
#desk select{background:#102637}
#desk .go{background:linear-gradient(100deg,#38e6bb,#80fff0);color:#041e23;box-shadow:0 8px 30px #14d6cc16}
#desk button:focus-visible,#desk a:focus-visible{outline:3px solid white;outline-offset:3px}
#desk .hub{background:transparent;border-color:transparent;padding-left:0;color:#aec7d6;font-size:15px}
@media(prefers-reduced-motion:no-preference){#desk button:hover{transform:translateX(5px)}}
@media(max-height:730px){#desk button,#desk a{padding-block:11px;margin-block:7px}#desk h1{font-size:78px}}
#pauseBtn{top:17%;right:2%;border-radius:4px;font:600 13px system-ui;background:#071622df}
#corner{top:19%;left:2%}
</style><div id="desk"><svg viewBox="0 0 700 730" aria-hidden="true"><defs><radialGradient id="red" cx=".3" cy=".2" r=".8"><stop stop-color="#ff8970"/><stop offset=".6" stop-color="#ef493d"/><stop offset="1" stop-color="#a51c31"/></radialGradient><radialGradient id="ball" cx=".3" cy=".2" r=".8"><stop stop-color="white"/><stop offset=".6" stop-color="#f4fbff"/><stop offset="1" stop-color="#8da9b9"/></radialGradient><linearGradient id="wood"><stop stop-color="#0b111d"/><stop offset=".32" stop-color="#315174"/><stop offset=".7" stop-color="#122339"/><stop offset="1" stop-color="#040810"/></linearGradient><pattern id="rub" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#410010" opacity=".22"/></pattern></defs><g transform="rotate(34 350 340)"><ellipse cx="348" cy="282" rx="203" ry="220" fill="#07131f" stroke="#e7b993" stroke-width="12"/><ellipse cx="340" cy="265" rx="203" ry="220" fill="url(#red)" stroke="#371726" stroke-width="6"/><ellipse cx="340" cy="265" rx="203" ry="220" fill="url(#rub)"/><g fill="#ffb3a7" font-family="system-ui" font-weight="900" text-anchor="middle"><text x="340" y="376" font-size="25" letter-spacing="5">RALLY</text><text x="340" y="394" font-size="9" letter-spacing="3">COMPETITION</text></g><path d="M277 423H403L387 481L403 692Q340 720 277 692L293 481Z" fill="url(#wood)" stroke="#ddab76" stroke-width="9"/><path d="M327 428H353L362 697H318Z" fill="#55f5d5"/></g><circle cx="493" cy="511" r="83" fill="url(#ball)"/><g transform="rotate(-24 493 511)" fill="#324458" text-anchor="middle" font-family="system-ui" font-weight="900"><text x="493" y="509" font-size="16" letter-spacing="2">RALLY</text><text x="493" y="525" font-size="10">40+</text></g></svg><article><small>JAN S2A　 /　 BORDTENNIS</small>
<section id="main"><h1>RALLY</h1><button class="go" data-to="solo">Enkeltspiller <b>→</b></button><button data-to="multi">Flerspiller <b>→</b></button><button data-to="opts">Innstillinger</button><a class="hub">← Til spillhuben</a></section>
<section id="solo" hidden><h2>Enkeltspiller</h2><label>Spillmodus<select id="format"><option>Urangert</option><option>Rangert · lokal</option><option>Trening</option><option>Turnering</option><option>Dagens utfordring</option></select></label><label>Motstander<select id="level"><option>Lett</option><option selected>Normal</option><option>Vanskelig</option><option>Proff</option><option>Legende</option></select></label><p>Trykk P eller Esc for pause. L viser rangering og profil i spillet.</p><button class="go" id="play">Start kamp <b>→</b></button><button data-to="main">Tilbake</button></section>
<section id="multi" hidden><h2>Flerspiller</h2><p>Opprett rom og Finn rom er ikke tilgjengelige i Unreal-versjonen ennå.</p><button data-to="main">Tilbake</button></section>
<section id="pause" hidden><h2>Pause</h2><button class="go" id="resume">Fortsett</button><button data-to="opts">Innstillinger</button><button id="quit">Til Rally-menyen</button><a class="hub">Til spillhuben</a></section>
<section id="opts" hidden><h2>Innstillinger</h2><label>Musefølsomhet <output id="so"></output><input id="sens" type="range" min="20" max="300" step="5" value="100"></label><label>Synsfelt <output id="fo"></output><input id="lens" type="range" min="70" max="105" value="87"></label><label><input id="inv" type="checkbox"> Inverter Y-aksen</label><label><input id="sound" type="checkbox" checked> Lyd</label><label>Oppløsning<select id="pixels"><option value="">Automatisk</option><option value="720">1280 × 720</option><option value="1080">1920 × 1080</option><option value="1440">2560 × 1440</option><option value="2160">3840 × 2160</option></select></label><button class="go" id="back">Tilbake</button></section></article></div><script>(()=>{
const el=id=>document.getElementById(id),desk=el('desk'),targets=['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','ControlLeft','ShiftLeft','KeyC','KeyJ','KeyV','Space','KeyR','KeyH','KeyL','KeyU','KeyY','KeyK','KeyO','KeyP','KeyG','KeyZ','KeyX','KeyT','KeyF'];
const labels=['Frem','Bakover','Venstre','Høyre','Skru venstre','Skru høyre','Sidesteg','Sprint','Slagtype','Servetype','Kamera','Slå','Ny kamp','Treningshjelp','Profil','Statistikk','Lyd','Sett','Spillmodus','Pause','Innstillinger','Sikt til venstre','Sikt til høyre','Toppspinn','Slice'];
const names={Space:'Mellomrom',ControlLeft:'Venstre Ctrl',ShiftLeft:'Venstre Shift',ArrowLeft:'←',ArrowRight:'→',ArrowDown:'↓',ArrowUp:'↑'};
const name=c=>names[c]||c.replace('Key',''),allowed=c=>/^(Key[A-Z]|Space|Arrow(Up|Down|Left|Right)|ControlLeft|ShiftLeft)$/.test(c);
const storeKey='rally.keys.v1';let keys=targets.slice(),pending=-1,origin='main';
try{let k=JSON.parse(localStorage.getItem(storeKey));if(Array.isArray(k)&&k.length===21){for(let c of targets.slice(21))k.push(k.includes(c)?[...targets,...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',a=>'Key'+a)].find(a=>!k.includes(a)&&!targets.slice(21).includes(a)):c)}if(Array.isArray(k)&&k.length===targets.length&&new Set(k).size===k.length&&k.every(allowed))keys=k}catch{}
const section=document.createElement('section');section.hidden=true;section.innerHTML='<h2>Tasteoppsett</h2><p id="keyHelp" aria-live="polite">Velg en handling og trykk ny tast. Esc avbryter.</p><div id="bindings" style="max-height:42vh;overflow:auto"></div><button id="restore">Standardoppsett</button><button class="go" id="keysDone">Tilbake</button>';desk.querySelector('article').append(section);
for(const id of ['main','pause','opts']){
 const b=document.createElement('button');b.textContent='Tasteoppsett';el(id).insertBefore(b,el(id).lastElementChild);
 b.onclick=()=>{origin=id;el(id).hidden=true;section.hidden=false;pending=-1;render()}
}
const help=el('keyHelp');
const picker=document.createElement('select');picker.setAttribute('aria-label','Velg ny tast');picker.hidden=true;help.after(picker);
for(const c of ['','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(x=>'Key'+x),'ControlLeft','ShiftLeft','Space'])picker.add(new Option(c?name(c):'Velg med musen …',c));
picker.onchange=()=>{if(picker.value)handle(new KeyboardEvent('keydown',{code:picker.value}))};
function render(){picker.hidden=pending<0;picker.value="";
 const box=el('bindings'),scroll=box.scrollTop;box.replaceChildren();
 keys.forEach((c,i)=>{let b=document.createElement('button');b.style.cssText='padding:9px 14px;margin:4px 0;font-size:15px';b.innerHTML='<b>'+(i===pending?'Trykk en tast':name(c))+'</b>'+labels[i];b.onclick=()=>{pending=i;help.textContent=labels[i]+' · Trykk ny tast eller Esc.';render()};box.append(b)});box.scrollTop=scroll
}
function save(){localStorage.setItem(storeKey,JSON.stringify(keys));pending=-1;render()}
el('restore').onclick=()=>{keys=targets.slice();save();help.textContent='Standardtastene er gjenopprettet.'};
el('keysDone').onclick=()=>{pending=-1;section.hidden=true;el(origin).hidden=false};
const numbers={ArrowLeft:37,ArrowRight:39,ArrowDown:40,ArrowUp:38,ControlLeft:17,ShiftLeft:16,Space:32};
function handle(e){
 if(!allowed(e.code)&&e.code!=='Escape'){
 const fallback=/^[a-z]$/i.test(e.key)?'Key'+e.key.toUpperCase():e.key===' '?'Space':e.key;
 if(allowed(fallback))Object.defineProperty(e,'code',{value:fallback,configurable:true})
 }
 if(!section.hidden){
  if(e.type==='keyup'){e.stopImmediatePropagation();return}
  if(pending<0&&e.code!=='Escape')return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(e.code==='Escape'){if(pending<0)el('keysDone').click();pending=-1;help.textContent='Avbrutt.';render();return}
  if(!allowed(e.code)){help.textContent='Bruk en bokstav, piltast, venstre Ctrl, venstre Shift eller mellomrom.';return}
  let old=keys.indexOf(e.code);
  if(old!==-1&&old!==pending){help.textContent=name(e.code)+' brukes av '+labels[old]+'. Velg en annen tast.';return}
  keys[pending]=e.code;help.textContent=labels[pending]+' er satt til '+name(e.code);save();return
 }
 if(!desk.hidden||e.metaKey||e.altKey||e.ctrlKey&&e.code!=='ControlLeft'&&!keys.includes(e.code))return;
 const i=keys.indexOf(e.code),code=targets[i];
 if(!code){if(targets.includes(e.code)){e.preventDefault();e.stopImmediatePropagation()}return}
 if(code===e.code)return;
 const key=code==='Space'?' ':code==='ControlLeft'?'Control':code==='ShiftLeft'?'Shift':code.startsWith('Key')?code.slice(3).toLowerCase():code;
 const value=numbers[code]||code.charCodeAt(3);
 for(const [k,v] of Object.entries({key,code,keyCode:value,which:value,location:code.endsWith('Left')&&!code.startsWith('Arrow')?1:0}))Object.defineProperty(e,k,{value:v,configurable:true});
}
for(const type of ['keydown','keyup'])window.addEventListener(type,handle,true);
window.rallyHint=t=>t.startsWith('Z / X')?name(keys[21])+' / '+name(keys[22])+'   '+(t.includes('Venstre')?'Venstre':t.includes('Hoyre')?'Høyre':'Velg hjørne')+'    |    '+name(keys[23])+'  Toppspinn    '+name(keys[24])+'  Slice    |    Smash med drive på høy ball fra 80 % lading':t.startsWith('WASD ')?keys.slice(0,4).map(name).join(' ')+'  Flytt    /    Mus  Sikt    /    Venstre  Lad    /    Høyre  Auto    /    '+name(keys[4])+' '+name(keys[5])+'  Skru    /    '+name(keys[10])+'  Kamera    /    Esc  Pause':t.replace(/\b(V|G|C|J|O|L|K)(?=\s{2,})/g,k=>name(keys[targets.indexOf('Key'+k)]));
})();
(()=>{
const $=id=>document.getElementById(id),playing=!!$('pauseBtn'),q=new URLSearchParams(location.search),bar=$('desk');
let paused=false,ready=false,channel,active='main';
function page(name){active=name;bar.hidden=false;for(const item of bar.querySelectorAll('section'))item.hidden=item.id!==name}
const vals=['sens','lens','pixels','inv','sound'];
for(const id of vals){
 const el=$(id),key='rally.'+id,v=localStorage.getItem(key);
 if(id==='pixels'&&v===null&&screen.width*devicePixelRatio>=2400&&navigator.hardwareConcurrency>=8)el.value='1440';
 if(v!==null){if(el.type==='checkbox')el.checked=v==='true';else el.value=v}
 el.oninput=()=>{localStorage.setItem(key,el.type==='checkbox'?el.checked:el.value);update()}
}
function update(){
 $('so').textContent=(+$('sens').value/100).toFixed(2)+' ×';$('fo').textContent=$('lens').value+'°';
 $('back').textContent=playing&&$('pixels').value!==(q.get('rallyPixels')||'')?'Bruk oppløsning og start på nytt':'Tilbake';
 if(channel)channel.postMessage(+$('sens').value+1000*Number($('lens').value)+(+$('inv').checked<<20)+(+!$('sound').checked<<21)+(+paused<<22))
}
update();
for(const b of bar.querySelectorAll('[data-to]'))b.onclick=()=>page(b.dataset.to);
for(const a of bar.querySelectorAll('.hub')){a.href=location.hostname==='xyalosjan.github.io'?'/Origo-JanS2A/index.html':'https://xyalosjan.github.io/Origo-JanS2A/index.html';a.onclick=()=>!playing||confirm('Avslutt kampen og gå til spillhuben?')}
async function launch(f,l){
try{
 $('play').disabled=true;$('play').textContent='Klargjør …';
 await navigator.serviceWorker.register('sw.js?isolate=1',{scope:'./'});await navigator.serviceWorker.ready
}catch(e){$('play').disabled=false;$('play').textContent='Kunne ikke starte. Prøv på nytt';return}

 const next=new URL('index.html',location.href);next.searchParams.set('solo','1');next.searchParams.set('format',f);next.searchParams.set('level',l);next.searchParams.set('channel',crypto.getRandomValues(new Uint32Array(1))[0]%1000000000+1);if($('pixels').value)next.searchParams.set('rallyPixels',$('pixels').value);location.assign(next)
}
$('level').disabled=false;
$('format').onchange=()=>{const f=$('format').selectedIndex;$('level').disabled=f>2;if(f>2)$('level').selectedIndex=f===3?1:2};
$('play').onclick=()=>launch($('format').selectedIndex,$('level').selectedIndex+1);
$('back').onclick=()=>{
 if(playing&&$('pixels').value!==(q.get('rallyPixels')||'')){
 if(confirm('Endret oppløsning krever omstart. Avslutte kampen nå?'))return launch(q.get('format'),q.get('level'));
 $('pixels').value=q.get('rallyPixels')||'';$('pixels').oninput()
 }
 page(playing?'pause':'main')
};
if(!playing){page('main');return}
bar.hidden=true;
channel=new BroadcastChannel('rally-control-'+Number(q.get('channel')));
const hud=document.createElement('div');
hud.style.cssText='position:fixed;pointer-events:none;z-index:2000;overflow:hidden;color:white;text-align:left';
document.body.append(hud);
let lastRows=[];
function paint(rows){
 lastRows=rows;const c=document.getElementById('canvas');if(!c)return;
 const b=c.getBoundingClientRect(),h=Math.min(b.height,b.width*c.height/c.width),w=h*c.width/c.height;
 Object.assign(hud.style,{left:(b.left+(b.width-w)/2)+'px',top:(b.top+(b.height-h)/2)+'px',width:w+'px',height:h+'px'});
 hud.replaceChildren();
 for(const [t,x,y,s,r,g,b] of rows){
 const span=document.createElement('span');span.textContent=window.rallyHint(t);
 span.style.cssText='position:absolute;white-space:pre;transform:translateX(-50%);text-shadow:0 1px 3px #041020cc;letter-spacing:.01em;line-height:1.12;font-family:Segoe UI,system-ui,sans-serif;font-weight:'+(s*720>1.3?700:550)+';left:'+100*x+'%;top:'+100*y+'%;font-size:'+Math.max(10,s*h*14)+'px;color:rgb('+r+','+g+','+b+')';
 hud.append(span)
 }
}
window.addEventListener('resize',()=>paint(lastRows));
channel.onmessage=e=>{if(Array.isArray(e.data?.rows)){paint(e.data.rows);return}if(e.data==='ready'){ready=true;update();$('pauseBtn').hidden=!!document.pointerLockElement}};
function pause(opts=false){if(!ready)return;paused=true;update();page(opts?'opts':'pause');$('pauseBtn').hidden=true;if(document.pointerLockElement)document.exitPointerLock()}
function resume(){paint(lastRows);paused=false;update();bar.hidden=true;$('pauseBtn').hidden=false;const c=document.querySelector('canvas');c?.focus();c?.requestPointerLock()?.catch(()=>{})}
$('pauseBtn').onclick=()=>pause();$('resume').onclick=resume;$('quit').onclick=()=>{if(confirm('Avslutt kampen?'))location.replace('meny.html')};
let locked=false;
document.addEventListener('pointerlockchange',()=>{if(locked&&!document.pointerLockElement&&!paused)pause();locked=!!document.pointerLockElement;$('pauseBtn').hidden=locked||paused||!ready});
window.addEventListener('keydown',e=>{
 if(!ready)return;
 if(['KeyP','Escape','KeyG'].includes(e.code)){
 e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
 if(paused){if(active==='opts')$('back').click();else if(e.code!=='Escape')resume()}else pause(e.code==='KeyG')
 }else if(paused)e.stopPropagation()
},true);
for(const ev of ['mousedown','mouseup','pointerdown','click','wheel'])bar.addEventListener(ev,e=>e.stopPropagation());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready&&!paused)pause()});
})();</script>
