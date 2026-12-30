const assert=require('node:assert/strict'),fs=require('fs'),Image=class{},window={addEventListener(){}},document={querySelector:()=>({getContext(){},insertBefore(){}}),createElement:()=>({})};
eval(fs.readFileSync(require("path").join(__dirname,"../index.html"),"utf8").split("<script>")[1].split("init();window")[0]+`
ui=resize=fit=dialog=()=>{};
init();
function simulate(i,bond){
 let t={i,lv:1,links:new Set(bond?[bond]:[]),cd:0,shots:11};
 units=Array.from({length:6},(_,j)=>({x:j*12,y:0,hp:220,max:1000,mark:1,stop:.1,ice:.1,i:3}));
 if(bond==='57'||!bond&&i===7)units[0].hp=450;
 if(bond==='23'||!bond&&i===2)units[5].x=98;
 const before=JSON.stringify(units.map(u=>u.hp));
 fire({x:0,y:0,h:0,tower:t},units[0]);
 const travel=flights[0].duration;
 advanceShots(travel*.5);
 assert.equal(JSON.stringify(units.map(u=>u.hp)),before);
 advanceShots(travel*.51);
 assert.equal(flights.length,0);
 assert.ok(units[0].hp<JSON.parse(before)[0]);
 return JSON.stringify([t.cd,units])
}
for(let id of Object.keys(pairs)){
 let [i,j]=[...id].map(Number);built=[{x:0,y:0,tower:{i}},{x:152,y:0,tower:{i:j}}];connect();assert(built.every(a=>a.tower.links.has(id)));
 built[1].x=228;connect();assert(built.every(a=>!a.tower.links.has(id)));
 assert([i,j].some(n=>simulate(n,id)!==simulate(n,null)),id)
}
console.log("16 effects active and distance verified")
`)