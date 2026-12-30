const fs=require('fs'),assert=require('node:assert/strict'),Image=class{},window={addEventListener(){}};
const elements=new Map(),document={querySelector(s){if(!elements.has(s))elements.set(s,{classList:{toggle(){}},insertBefore(){},getContext(){},close(){},showModal(){}});return elements.get(s)},createElement:()=>({})};
const localStorage={setItem(k,v){this[k]=v},getItem(k){return this[k]},removeItem(k){delete this[k]}};
eval(fs.readFileSync(require("path").join(__dirname,"../index.html"),"utf8").split("<script>")[1].split("init();window")[0]+`
ui=resize=fit=dialog=inspect=refreshCourt=sound=()=>{};
document.body={classList:{add(){},remove(){}}};
init();visit();openWard(1);
assert.equal(inactive(),1);assert.equal(capacity(),4);
function addBuilding(index,id){selectLot(index);proposal=id;develop()}
addBuilding(2,4);assert(roomOpen);assert.equal(capacity(),6);
addBuilding(3,1);assign(3,1);hire();assert.equal(inactive(),1);
assert.deepEqual(harvest(),[12,12,12,0]);
const money=gold;exchange(1,true);exchange(1,false);assert(gold<money);
phase='fight';let snapshot=JSON.stringify(estate());hire();assign(3,-1);exchange(1,true);assert.equal(JSON.stringify(estate()),snapshot);
phase='build';payTown();assert.equal(payTown(),0);assert.equal(estate().prices[1],0);
openWard(2);estate().stock=[500,500,500];gold=500;
addBuilding(0,6);assert.equal(grade(6),1);develop();develop();assert.equal(grade(6),3);
addBuilding(1,8);assert.equal(grade(8),0);
const probe={i:0,lv:1};assert.equal(power(probe),kinds[0][3]*1.24);assert.equal(price({tower:probe}),Math.ceil(kinds[0][1]*.78*.76));
assert.equal(hireCost(),10);lives=13;wave++;payTown();assert.equal(lives,14);
for(let tier=0;tier<4;tier++){
 town.lots[0]=tier?{kind:0,level:tier}:null;
 for(let resource=0;resource<3;resource++){
  const rates=quote(resource);assert(rates[0]>rates[1]);
  exchange(resource,true);assert.deepEqual(quote(resource),rates)
 }
 if(tier){wave++;assert.equal(payTown(),[0,18,32,50][tier]);assert.equal(payTown(),0)}
}
leave();checkpoint();assert(restore());assert.equal(grade(6),3);
chosen=0;const sites=[...world.values()].filter(a=>clear(a)&&roadsNear(a));
const firstPad=sites.find(a=>sites.some(b=>b!==a&&d2(a,b)<154)),other=sites.find(b=>b!==firstPad&&d2(firstPad,b)<154);
assert(firstPad&&other);
for(const id of blueprints){
 let a=firstPad,b=other;gold=900;built=[a,b];
 [a,b].forEach((v,i)=>v.tower={i:+id[i],lv:i+1,angle:0,shots:0});connect();
 assert(fuse(a,b));assert(!b.tower);assert.equal(built.length,1);assert.equal(a.tower.evo,id);assert.equal(a.tower.lv,1);
 units=[{x:0,y:0,i:0,hp:9999,max:9999,ice:0}];
 for(let i=0;i<2;i++){
  fx=[];fire(a,units[0]);assert.equal(flights.length,1);assert.equal(flights[0].evolution,id);
  assert.equal(flights[0].duration,evoData(a.tower)[3]);advanceShots(1);
  assert.equal(flights.length,0);assert.equal(fx.filter(v=>v.evolution===blueprints.indexOf(id)).length,1)
 }
 for(let lv=1;lv<=3;lv++){stage.begin();evolvedModel(stage.m,{...a.tower,lv,kick:.08},1);assert(stage.triangles>60)}
 assert(units[0].hp<9999);assert(Number.isFinite(interval(a.tower)))
}
checkpoint();assert(restore());assert.equal(built[0].tower.evo,blueprints.at(-1));
wave=11;estate().bosses=2;estate().elites=3;phase='end';settle(false);
const banked=dynasty.honor;assert.equal(banked,170+90+15+30);settle(false);assert.equal(dynasty.honor,banked);
buyLegacy(0);assert.equal(readDynasty().honor,banked-30);
init();assert.equal(estate().stock[0],58);assert.equal(built.length,0);assert.equal(grade(6),0);
console.log('Housing, labor, trade, production, fixed prices, repairs, forge, 16 evolutions, combat, reload, permanent honor OK')
`);