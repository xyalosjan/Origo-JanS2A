(function(){
if(typeof things==='undefined'||typeof renderer==='undefined'||typeof newRun==='undefined')return;
for(let i=things.length-1;i>=0;i--){
 try{if(String(things[i].t()).indexOf('Buck')>=0)things.splice(i,1);}catch(e){}
}
function canRestart(){
 if(!st||st.duel||st.over||st.falling||st.busy)return false;
 if(typeof panelOpen==='function'&&panelOpen())return false;
 return true;
}
const startEl=document.getElementById('start');
if(startEl&&!document.getElementById('bigReset')){
 const rbtn=document.createElement('button');
 rbtn.id='bigReset';rbtn.className='btn';rbtn.textContent='\u27f2 RESET SPILL';
 rbtn.style.cssText='margin-top:18px;font-size:22px;padding:12px 36px;border-color:#c0392b;color:#ff8a7a;font-weight:bold';
 rbtn.onclick=e=>{e.stopPropagation();if(!canRestart())return;newRun();if(typeof lock==='function')lock();};
 startEl.appendChild(rbtn);
}
if(!document.getElementById('tutBtn')){
 const tbtn=document.createElement('button');
 tbtn.id='tutBtn';tbtn.className='btn';tbtn.textContent='? TUTORIAL';
 tbtn.style.cssText='position:fixed;left:10px;bottom:10px;z-index:60;font-size:16px;padding:10px 22px;border-color:#b8862b;color:#ffd24a;font-weight:bold';
 tbtn.onclick=e=>{e.stopPropagation();showTut();};
 document.body.appendChild(tbtn);
}
const tut=document.createElement('div');
tut.id='tutOverlay';
tut.style.cssText='position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.9);padding:16px;overflow:auto';
tut.innerHTML=`<div style='max-width:560px;background:#1a120c;border:2px solid #b8862b;padding:18px 22px;font:14px Courier New,monospace;color:#e7dccb;line-height:1.6'><h2 style='color:#ffd24a;margin:0 0 10px'>SLIK SPILLER DU</h2>
<p><b style='color:#ffd24a'>Mal:</b> Betal ned gjelden i minibanken for hver frist. Klarer du ikke det, er det game over.</p>
<p><b style='color:#ffd24a'>Bevegelse:</b> WASD gar, Shift loper, mus ser rundt, E bruker eller apner, Esc pause.</p>
<p><b style='color:#ffd24a'>Automaten:</b> Ga til spaken og trykk E for a spinne. Tre like pa en linje gir mynter. Buck-symbolet er sjelden og far deg inn i duellen.</p>
<p><b style='color:#ffd24a'>Minibanken:</b> Trykk E for a betale inn mynter mot gjelden.</p>
<p><b style='color:#ffd24a'>Butikken og skuffene:</b> Kjøp sjarmer og linje-oppgraderinger for billetter. Sjarmer gir bonuser nar du spinner.</p>
<p><b style='color:#ffd24a'>Buck-duellen:</b> Tre runder med hagle mot dealeren. Vinner du, far du kofferten med mynter og billetter. Taper du, tar dealeren en straff: mynter, ellers billetter, ellers en charm.</p>
<p><b style='color:#ffd24a'>Knapper:</b> R = reset spill, Esc = pause, Shift+Alt+B = start duellen.</p>
<button class='btn' id='tutClose' style='margin-top:14px;width:100%'>Lukk</button></div>`;
document.body.appendChild(tut);
function showTut(){ if(typeof st!=='undefined'&&(st.duel||st.over))return; tut.style.display='flex'; }
document.getElementById('tutClose').onclick=()=>{ tut.style.display='none'; };
const rb=document.createElement('button');
rb.className='btn';rb.textContent='Restart spill (R)';
rb.style.cssText='position:fixed;right:10px;bottom:10px;z-index:26;display:none';
document.body.appendChild(rb);
function restartMain(){if(!canRestart())return;newRun();}
rb.onclick=restartMain;
addEventListener('keydown',e=>{
 if(e.code!=='KeyR'||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey)return;
 if(!canRestart())return;
 restartMain();
});
const _p=renderer.render;
renderer.render=function(a,b){
 if(st.duel&&st.seated&&camera.position.z<5.3){camera.position.set(0,1.55,7.0);yaw=Math.PI;pitch=-.25;}
 rb.style.display=(st&&!st.duel&&!st.over&&!st.falling)?'block':'none';
 const tb=document.getElementById('tutBtn');
 if(tb)tb.style.display=(st&&(st.duel||st.over))?'none':'block';
 return _p(a,b);
};
})();
