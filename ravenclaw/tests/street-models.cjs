const fs=require('fs'),assert=require('node:assert/strict'),Image=class{},window={addEventListener(){}};
const elements=new Map(),document={querySelector(s){if(!elements.has(s))elements.set(s,{classList:{toggle(){}},insertBefore(){},getContext(){},close(){},showModal(){}});return elements.get(s)},createElement:()=>({})};
const localStorage={setItem(k,v){this[k]=v},getItem(k){return this[k]},removeItem(k){delete this[k]}};
eval(fs.readFileSync(require("path").join(__dirname,"../index.html"),"utf8").split("<script>")[1].split("init();window")[0]+`
ui=resize=fit=dialog=inspect=()=>{};init();
const all=new Set();
for(wave=1;wave<=60;wave++){
 const counts=new Map(countArmy());
 for(let n=1;n<=waveSize();n++){
  const j=family(n);all.add(j);assert.equal(species[j][1],foeIndex(n));counts.set(j,counts.get(j)-1)
 }
 assert([...counts.values()].every(n=>!n))
}
assert.equal(all.size,24);
for(let j=11;j<species.length;j++){
 stage.begin();stage.place({x:0,y:0});wildModel(stage.m,j,2,.2,{shield:3});assert(stage.triangles>100)
}
for(let zone=0;zone<3;zone++)for(let feature of ['wood','stone','village','gate']){
 stage.begin();stage.place({x:0,y:0});scenery(stage.m,{seed:27,zone,feature},1,feature==='gate');assert(stage.triangles>50)
}
lens={eye:430,f:600,alt:90,h:250};W=1200;H=730;
assert(vista(0,100).q>vista(0,-100).q);
assert(vista(0,100,40).y<vista(0,100).y);
console.log('All waves, creature meshes, terrain props and perspective OK')
`);