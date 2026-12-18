(function(){
if(typeof things==='undefined'||typeof renderer==='undefined'||typeof newRun==='undefined')return;
for(let i=things.length-1;i>=0;i--){
 try{if(String(things[i].t()).indexOf('Buck')>=0)things.splice(i,1);}catch(e){}
}
const rb=document.createElement('button');
rb.className='btn';rb.textContent='Restart spill (R)';
rb.style.cssText='position:fixed;right:10px;bottom:10px;z-index:26;display:none';
document.body.appendChild(rb);
function canRestart(){
 if(!st||st.duel||st.over||st.falling||st.busy)return false;
 if(typeof panelOpen==='function'&&panelOpen())return false;
 return true;
}
function restartMain(){
 if(!canRestart())return;
 newRun();
}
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
 return _p(a,b);
};
})();
