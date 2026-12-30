const fs=require('fs'),assert=require('node:assert/strict'),Image=class{},window={addEventListener(){}};
const elements=new Map(),document={querySelector(s){if(!elements.has(s))elements.set(s,{classList:{toggle(){}},insertBefore(){},getContext(){},close(){},showModal(){}});return elements.get(s)},createElement:()=>({})};
const localStorage={setItem(k,v){this[k]=v},getItem(k){return this[k]},removeItem(k){delete this[k]}};
eval(fs.readFileSync(require("path").join(__dirname,"../index.html"),"utf8").split("<script>")[1].split("init();window")[0]+`
ui=resize=fit=dialog=inspect=()=>{};init();
expand(ports[0]);const site=[...world.values()].find(a=>clear(a)&&roadsNear(a));build(site);
assert.equal(built.length,1);build(site);$('#target').onclick();$('#up').onclick();
assert.equal(site.tower.lv,2);boons=[0,4,5];checkpoint();let before=gold;
init();assert(restore());assert.equal(gold,before);assert.equal(world.size,122);assert.equal(built[0].tower.aim,1);assert.equal(built[0].tower.lv,2);assert.equal(keep,world.get('0,0'));assert.equal(ports[0].end,world.get(key(ports[0].end.q,ports[0].end.r)));assert.deepEqual(boons,[0,4,5]);
start();tick(.11);assert.equal(units.length,1);cast(0);assert.equal(frost,5);cast(1);assert.equal(spells[1],1);assert.equal(rain.length,1);for(let j=0;j<10;j++)tick(.05);assert.equal(rain.length,0);assert(kills>=1);
init();assert(restore());assert.equal(phase,'build');assert.equal(gold,before);build(built[0]);$('#sell').onclick();assert.equal(built.length,0);assert.equal(gold,before+87);
wave=3;completeWave();assert.equal(gifts.length,3);assert(gifts.every(i=>!boons.includes(i)));init();assert(restore());assert.equal(wave,4);assert.equal(gifts.length,3);
console.log('save, restore, priorities, upgrades, sale, both active spells and rewards OK')
`)