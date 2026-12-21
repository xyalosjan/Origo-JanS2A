import { START_UNLOCKED } from '../data/survivors.js';
import { SMIA } from '../data/defs.js';
const KEY='fimbulnatt_v1';
export const defaultMeta=()=>({v:2,dust:0,prestige:0,thread:0,smia:{},unlockedHeroes:START_UNLOCKED.slice(),sagas:{},stats:{runs:0,wins:0,kills:0,bestTime:0,bestGrade:0,tpDone:0,stages:0,cleared:{},reachedSky:false},grade:0,mode:'std',alts:{},log:{items:{},kills:{},bosses:{},stages:{}},lastHero:'commando',diff:'rainstorm',pacts:{},settings:{vol:0.5,mus:0.5,sfx:0.5,audioV:2,shake:true,dmgNums:true,sens:1,fov:75,invertY:false}});
// eldre lagringer: gamle helter blir til nærmeste nye overlevende
function migrate(m){
  const map={asa:'merc',eirik:'commando'};
  m.unlockedHeroes=Array.from(new Set([...(m.unlockedHeroes||[]).map(h=>map[h]||h),...START_UNLOCKED]));
  if(map[m.lastHero])m.lastHero=map[m.lastHero];
  const d=defaultMeta();
  m.stats=Object.assign({},d.stats,m.stats||{});m.settings=Object.assign({},d.settings,m.settings||{});if(m.settings.audioV!==2){m.settings.vol=d.settings.vol;m.settings.mus=d.settings.mus;m.settings.sfx=d.settings.sfx;m.settings.audioV=2;}
  m.log=m.log||{};for(const k of['items','kills','bosses','stages'])m.log[k]=m.log[k]||{};
  m.prestige=m.prestige||0;m.mode=m.mode||'std';m.alts=m.alts||{};
  // erstatning: gjenfødsel før v86 nullstilte alt uten at man fikk noe igjen. Lagringer som allerede er gjenfødt får laboratoriet på maks og 80 millioner datakjerner tilbake (én gang)
  if(m.prestige>0&&!m.presFix){m.presFix=1;m.smia=m.smia||{};for(const[k,d]of Object.entries(SMIA))m.smia[k]=Math.max(m.smia[k]||0,d.max);m.dust=(m.dust||0)+80000000;}
  m.diff=m.diff||'rainstorm';m.v=2;return m;
}
let meta=defaultMeta();
export const M=()=>meta;
export function load(){
  try{const r=localStorage.getItem(KEY);if(r)meta=migrate(Object.assign(defaultMeta(),JSON.parse(r)));}catch(e){}
  if(window.S2A&&S2A.load){try{Promise.resolve(S2A.load('fimbulnatt')).then(d=>{if(d&&d.v&&(d.stats?.runs||0)>(meta.stats.runs||0)){meta=migrate(Object.assign(defaultMeta(),d));}}).catch(()=>{});}catch(e){}}
  return meta;
}
let tm=0;
export function save(){
  try{localStorage.setItem(KEY,JSON.stringify(meta));}catch(e){}
  clearTimeout(tm);tm=setTimeout(()=>{if(window.S2A&&S2A.save){try{S2A.save('fimbulnatt',meta);}catch(e){}}},800);
}
