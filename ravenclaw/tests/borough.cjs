const fs=require('fs'),assert=require('node:assert/strict'),Image=class{},window={addEventListener(){}};
const elements=new Map(),document={querySelector(s){if(!elements.has(s))elements.set(s,{classList:{toggle(){}},insertBefore(){},getContext(){},close(){},showModal(){}});return elements.get(s)},createElement:()=>({})};
const localStorage={setItem(k,v){this[k]=v},getItem(k){return this[k]},removeItem(k){delete this[k]}};
eval(fs.readFileSync(require("path").join(__dirname,"../index.html"),"utf8").split("<script>")[1].split("init();window")[0]+`
ui=resize=fit=dialog=inspect=refreshCourt=sound=()=>{};
document.body={classList:{add(){},remove(){}}};
init();visit();assert(inside);assert.equal(townRank(),0);
function invest(id,kind){selectLot(id);proposal=kind;buyLot()}
const initialFunds=gold;
invest(0,0);assert.equal(gold,initialFunds-20);
invest(1,0);invest(1,2);invest(0,0);assert.equal(townRank(),1);
leave();assert(!inside);assert(restore());assert.equal(townRank(),1);
beginLog();phase='fight';visit();invest(1,1);assert.equal(townRank(),1);leave();
completeWave();assert.equal(report.income,8);assert.equal(gold,initialFunds-20+50+8);
assert(restore());assert.equal(town.total,8);
visit();wave=8;gold=3000;
for(let i=0;i<6;i++)for(let j=0;j<3;j++)invest(i,i);
assert.equal(townRank(),18);leave();assert(restore());assert.equal(townRank(),18);
beginLog();kills+=7;combat.losses=1;
const before=gold,expected=25+11*provinces()+9+38+6+45;
assert.equal(payTown(),expected);assert.equal(payTown(),0);assert.equal(gold,before+expected);
const save=JSON.parse(localStorage.getItem(slot));delete save.town;
localStorage.setItem(slot,JSON.stringify(save));assert(restore());assert.equal(townRank(),0);
console.log("Courtyard, building gates, payouts and legacy saves OK")
`);