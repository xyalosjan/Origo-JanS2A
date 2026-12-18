(function(){
if(!window.S2A)return;
var last=localStorage.getItem('s2a_save');
function clean(){Array.prototype.slice.call($('start').querySelectorAll('button')).forEach(function(x){if(x.id!=='cloudCont')x.remove();});}
function mk(sd){
var old=document.getElementById('cloudCont');if(old)old.remove();
var b=document.createElement('button');b.id='cloudCont';b.className='btn';
b.style.cssText='margin-top:12px;font-size:20px;border-color:#ff7a1a';
b.textContent='FORTSETT LAGRET SPILL (frist '+sd.deadline+')';
b.onclick=function(e){e.stopPropagation();st=Object.assign(newState(),sd,{duel:false,busy:false,seated:false,falling:false,over:false});floorM.visible=true;rebuildDesk();drawStore();hud();drawScreen();toast('Spillet er lastet.',2500);$('start').onclick();};
$('start').appendChild(b);
}
async function pull(){
var cc=document.getElementById('cloudCont');
if(!S2A.user){if(cc)cc.remove();return;}
var d=await S2A.load('roguelike3d');
var lt=+localStorage.getItem('s2a_save_t')||0;
if(d){
if(d.hi>hi())localStorage.setItem('s2a_hi',d.hi);
if(d.save&&(d.t||0)>=lt){
localStorage.setItem('s2a_save',JSON.stringify(d.save));
localStorage.setItem('s2a_save_t',String(d.t||0));
last=JSON.stringify(d.save);
clean();mk(d.save);return;
}
if(d.save===null&&(d.t||0)>=lt){
localStorage.removeItem('s2a_save');last=null;clean();return;
}
}
last=null;
}
S2A.onChange(pull);
setInterval(function(){
var cur=localStorage.getItem('s2a_save');
if(cur===last)return;
last=cur;
var t=Date.now();
localStorage.setItem('s2a_save_t',String(t));
if(S2A.user)S2A.save('roguelike3d',{hi:hi(),save:cur?JSON.parse(cur):null,t:t});
},5000);
})();
