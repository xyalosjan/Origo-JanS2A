(function(){
'use strict';
const st=document.createElement('style');
st.textContent='.ust{background:#3a0a14!important;border:1px solid #6b2a3a;border-radius:3px}.ust b{color:#ffd23a!important;opacity:1;text-shadow:0 0 6px #ffd23a55,0 1px 0 #5a3a00}.ust b.on{color:#ff3350!important;text-shadow:0 0 7px #ff335099,0 1px 0 #4a0008}';
document.head.appendChild(st);
function fix(){
  if(typeof run==='undefined'||!run||!run.opts||typeof mode==='undefined'||mode!=='upgrade')return;
  document.querySelectorAll('.uc').forEach(function(c,i){
    const o=run.opts[i];if(!o)return;
    const n=Math.min(3,(o.r||0)+1);
    c.querySelectorAll('.ust b').forEach(function(b,k){b.classList.toggle('on',k<n)});
  });
}
let t=0;
new MutationObserver(function(){clearTimeout(t);t=setTimeout(fix,30)}).observe(document.body,{childList:true,subtree:true});
setInterval(function(){if(typeof mode!=='undefined'&&mode==='upgrade')fix()},400);
})();
