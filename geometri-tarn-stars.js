(function(){
'use strict';
const st=document.createElement('style');st.textContent='.s{font-style:normal;display:inline-block;line-height:1}.s.on{color:#ffd23a;text-shadow:0 0 6px #ffb83d99,0 2px 0 #7a4a00}.s.off{color:#c2374c;text-shadow:0 0 5px #c2374c66,0 2px 0 #4a0c16}';document.head.appendChild(st);
const starify=root=>{if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode()){const tn=w.currentNode;if(/[★☆]/.test(tn.nodeValue)&&!(tn.parentElement&&tn.parentElement.closest('.s')))ns.push(tn)}for(const tn of ns){const f=document.createDocumentFragment();for(const c of tn.nodeValue){if(c==='★'||c==='☆'){const i=document.createElement('i');i.className='s '+(c==='★'?'on':'off');i.textContent='★';f.appendChild(i)}else f.appendChild(document.createTextNode(c))}tn.parentNode.replaceChild(f,tn)}};
const P_hub=hub;hub=function(){P_hub();starify(document)};
const P_fn=finish;finish=function(w){P_fn(w);starify(document);starify(document.getElementById('sheet'))};
const P_ac=act;act=function(a,v){P_ac(a,v);if(a==='ch')starify(document.getElementById('sheet'))};
new MutationObserver(function(){const sh=document.getElementById('sheet');if(sh&&!sh.hidden&&!sh.dataset.sdone){sh.dataset.sdone=1;starify(sh);setTimeout(function(){delete sh.dataset.sdone},50)}}).observe(document.body,{childList:true,subtree:true});
setTimeout(function(){starify(document)},300);
})();
