const KEY='rommel-party-2';
const DEFAULTS={settings:{sfx:true,music:true,volume:0.6,botSkill:0.6,rounds:10,shake:true,chars:[]},stats:{matches:0,wins:{}}};
function read(){
  try{const r=JSON.parse(localStorage.getItem(KEY));return{settings:{...DEFAULTS.settings,...(r&&r.settings)},stats:{...DEFAULTS.stats,...(r&&r.stats)}}}
  catch{return JSON.parse(JSON.stringify(DEFAULTS))}
}
export const state=typeof localStorage==='undefined'?JSON.parse(JSON.stringify(DEFAULTS)):read();
export function persist(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
export function recordMatch(winner){state.stats.matches++;state.stats.wins[winner]=(state.stats.wins[winner]||0)+1;persist()}
