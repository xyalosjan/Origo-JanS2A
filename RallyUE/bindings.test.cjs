const elms={},events={},saved={};
function elem(){return {after(){},append(){},appendChild(){},add(){},replaceChildren(){},querySelector(){return elem()},insertBefore(){},style:{},setAttribute(){},hidden:true}}
global.document={createElement:elem,getElementById:id=>elms[id]??=elem()};
global.localStorage={getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v};
global.window={addEventListener:(k,v)=>events[k]=v};
global.Option=function(){};
const src=require('fs').readFileSync('meny.html','utf8').split('<script>')[1].split('})();')[0];
eval(src+';window.bind=(i)=>{section.hidden=false;pending=i};window.close=()=>{section.hidden=true;desk.hidden=true};})();');
function press(code){let e={code,type:'keydown',preventDefault(){},stopImmediatePropagation(){this.stop=true}};events.keydown(e);return e}
window.bind(0);press('KeyS');console.log(elms.keyHelp.textContent);press('ArrowUp');window.close();
if(press('ArrowUp').code!=='KeyW'||!press('KeyW').stop)throw Error('map failed');
elms.restore.onclick();if(press('KeyW').stop)throw Error('restore');console.log('binding + reset ok')
