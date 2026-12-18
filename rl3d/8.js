(function(){
if(typeof things==='undefined'||typeof renderer==='undefined'||typeof startRound==='undefined')return;
for(let i=things.length-1;i>=0;i--){
 try{if(String(things[i].t()).indexOf('Buck')>=0)things.splice(i,1);}catch(e){}
}
const rb=document.createElement('button');
rb.className='btn';rb.textContent='Restart runde (R)';
rb.style.cssText='position:fixed;right:10px;bottom:10px;z-index:26;display:none';
document.body.appendChild(rb);
async function restart(){
 if(!D||D.over||D.rb||!st.duel)return;
 if(D.busy||D.turn!=='p'){toast('Vent til det er din tur. Shift+R avslutter duellen.',2500);return;}
 D.busy=true;D.rb=true;D.holding=false;D.aimSelf=false;D.dg=false;D.steal=false;
 toast('Runden starter på nytt...',1500);
 await sleep(600);
 await startRound();
}
rb.onclick=restart;
addEventListener('keydown',e=>{
 if(e.code!=='KeyR'||!D||!st.duel)return;
 const c=$('contract');if(c&&c.style.display==='flex')return;
 if(e.shiftKey)location.reload();else restart();
});
const _p=renderer.render;
renderer.render=function(a,b){
 if(st.duel&&st.seated&&camera.position.z<5.3){camera.position.set(0,1.55,7.0);yaw=Math.PI;pitch=-.25;}
 rb.style.display=(D&&st.duel&&!D.over)?'block':'none';
 return _p(a,b);
};
})();
