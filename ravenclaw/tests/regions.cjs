const fs=require('fs'),assert=require('node:assert/strict'),Image=class{},window={addEventListener(){}};
const elements=new Map(),document={querySelector(s){if(!elements.has(s))elements.set(s,{classList:{toggle(){}},insertBefore(){},getContext(){},close(){},showModal(){}});return elements.get(s)},createElement:()=>({})};
const localStorage={setItem(k,v){this[k]=v},getItem(k){return this[k]},removeItem(k){delete this[k]}};
eval(fs.readFileSync(require("path").join(__dirname,"../index.html"),"utf8").split("<script>")[1].split("init();window")[0]+`
ui=resize=fit=dialog=inspect=()=>{};init();
const baseSave=checkpoint;
checkpoint=()=>{};
let value=123;Math.random=()=>((value=(Math.imul(1664525,value)+1013904223)>>>0)/4294967296);
for(let run=0;run<300;run++){
 init();
 for(let n=1;n<=15;n++){
  wave=n;phase='expand';plan();
  let p=ports[Math.floor(Math.random()*ports.length)],choices=[0,1,2].map(i=>draft(p,i));
  assert.equal(world.size,n*61);assert(choices.every(d=>d.cells.size===61));
  const choice=choices[(run+n)%3],startGold=gold;
  expand(p,choice);expand(p,choice);assert.equal(tiles.length,n+1);
  assert.equal(world.size,(n+1)*61);assert.equal(gold,startGold+(choice.tile.zone===2?30:0));
  for(let [id,o] of choice.cells)assert.equal(world.get(id),o);
  assert(ports.length);
  for(let e of ports){let a=e.end,k=0;while(a!==keep){assert(a.next&&d2(a,a.next)<78);a=a.next;assert(++k<300)}}
  assert.equal(new Set(ports.map(e=>key(e.pos.q,e.pos.r))).size,ports.length);
 }
}
checkpoint=baseSave;checkpoint();let biomes=Array.from(world.values(),a=>a.zone);init();assert(restore());assert.deepEqual(Array.from(world.values(),a=>a.zone),biomes);
for(wave=1;wave<=150;wave++){
 let team=Array.from({length:waveSize()},(_,i)=>foeIndex(i+1));
 assert.equal(team.filter(t=>t===3).length,wave%5===0?1:0);assert(team.every(i=>health(i)>0));
}
const seen=new Set();
for(wave=1;wave<=150;wave++){
 let counts=new Map(countArmy());
 for(let n=1;n<=waveSize();n++){
 let j=family(n);seen.add(j);assert.equal(species[j][1],foeIndex(n));counts.set(j,counts.get(j)-1);assert(stamina(j)>0)
 }
 assert([...counts.values()].every(v=>v===0))
}
assert.equal(seen.size,24);
let ice={shield:2,hp:100};damage(ice,10,{});damage(ice,10,{});damage(ice,10,{});assert.equal(ice.hp,78);
init();veteran=true;let p=ports[0];expand(p,draft(p,1));gold=500;chosen=0;
const a=[...world.values()].find(a=>clear(a)&&roadsNear(a));build(a);build(a);build(a);build(a);build(a);assert.equal(a.tower.lv,3);
const base=range(a,0),cooldown=interval(a.tower);$('#up').onclick();assert(range(a,0)>base&&interval(a.tower)>cooldown);
$('#up').onclick();assert(range(a,0)<base&&interval(a.tower)<cooldown);
checkpoint();init();assert(restore());assert(veteran);assert.equal(built[0].tower.style,2);
init();expand(ports[0],draft(ports[0],1));gold=800;chosen=0;
const pad=[...world.values()].find(a=>clear(a)&&roadsNear(a));build(pad);focus=pad;
const oldPower=power(pad.tower),oldTime=interval(pad.tower),oldRange=range(pad,0);
for(let i=0;i<3;i++)tune(i);
assert(power(pad.tower)>oldPower&&interval(pad.tower)<oldTime&&range(pad,0)>oldRange);
init();assert(restore());assert.deepEqual(built[0].tower.tuning,[1,1,1]);
for(let w of [5,10,15,20,25,30,35,60,100,150]){
 wave=w;phase='build';start();queue=1;tick(.15);
 assert.equal(units.length,1);const bossUnit=units[0];assert.equal(bossUnit.i,3);assert.equal(species[bossUnit.breed][1],3);
 bossUnit.hp*=.4;tick(.03);assert(bossUnit.raged);
 bossUnit.hp=0;for(let n=0;n<30&&phase==='fight';n++)tick(.06);
 assert.equal(wave,w+1);assert(estate().chest);assert.equal(gifts[2].value,2);
 init();assert(restore());assert(estate().chest);
 const id=gifts[2].id,before=aug(id);claimLoot(2);assert.equal(aug(id),before+2);
 if(w%3===0){assert.equal(gifts.length,3);claimLoot(1)}
 assert.equal(gifts.length,0);
}
wave=20;phase='build';start();queue=1;tick(.15);units[0].gone=true;flights=[];tick(.1);assert(!estate().chest);assert.equal(gifts.length,0);
init();
for(const [idx,breed] of bossOrder.entries()){
 estate().slainBoss=breed;gifts=treasure(true);
 assert.equal(gifts[1].id,idx+6);claimLoot(1);assert(hasRelic(idx+6));assert(treasure(true)[1].id<6)
}
let armored={hp:100,max:100,shield:3};damage(armored,10);assert.equal(armored.hp,90);assert.equal(armored.shield,1);
let weak={hp:20,max:100,mark:1};damage(weak,10);assert(Math.abs(weak.hp-2.45)<.001);
assert.deepEqual([15,16,21,26,31].map(escort),[-1,0,1,2,0]);
let spearman={elite:true,hp:35,max:100};wave=21;assert.equal(escortPower(spearman),1.35);wave=26;escortPower(spearman);escortPower(spearman);assert.equal(spearman.hp,55);
const fusedProbe={i:0,evo:'01',lv:1,links:new Set()};
assert(Math.abs(interval(fusedProbe)-evoData(fusedProbe)[1]/1.2)<1e-8);
console.log('Boss relics and elite traits OK');
console.log('Boss rotation, drops, escapes, double rewards, 150 waves and saved tuning OK');
console.log('4500 choices, unique exits, biome saves, 24 enemies, shields, tower modes, veteran save OK')
`)