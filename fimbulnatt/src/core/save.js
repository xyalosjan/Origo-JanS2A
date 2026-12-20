const KEY='fimbulnatt_v1';
export const defaultMeta=()=>({v:1,dust:0,thread:0,smia:{},unlockedHeroes:['asa','eirik'],unlockedW:[],unlockedP:[],sagas:{},stats:{runs:0,wins:0,kills:0,bestTime:0,bestGrade:0},grade:0,lastHero:'asa',pacts:{},settings:{autoAim:true,vol:0.6,shake:true,dmgNums:true}});
let meta=defaultMeta();
export const M=()=>meta;
export function load(){
  try{const r=localStorage.getItem(KEY);if(r)meta=Object.assign(defaultMeta(),JSON.parse(r));}catch(e){}
  if(window.S2A&&S2A.load){try{Promise.resolve(S2A.load('fimbulnatt')).then(d=>{if(d&&d.v&&(d.stats?.runs||0)>(meta.stats.runs||0)){meta=Object.assign(defaultMeta(),d);}}).catch(()=>{});}catch(e){}}
  return meta;
}
let tm=0;
export function save(){
  try{localStorage.setItem(KEY,JSON.stringify(meta));}catch(e){}
  clearTimeout(tm);tm=setTimeout(()=>{if(window.S2A&&S2A.save){try{S2A.save('fimbulnatt',meta);}catch(e){}}},800);
}
