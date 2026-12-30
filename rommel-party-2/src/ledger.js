// Kuppkveld. Only the host draws events and settles the ledger.
export const price=p=>140+40*p.crowns;
export const order=list=>[...list].sort((a,b)=>b.crowns-a.crowns||b.chips-a.chips||b.hits-a.hits);
export function shuffle(list){
 const pool=[...list];
 for(let n=pool.length-1;n>0;n--){
  const i=Math.floor(Math.random()*(n+1));
  [pool[i],pool[n]]=[pool[n],pool[i]]
 }
 return pool
}
export function roster(list){
 let seat=0;
 return list.map((p,id)=>({...p,id,seat:p.kind==='human'?seat++:null,chips:100,crowns:0,hits:0,wins:0,streak:0,starts:0}))
}
export function event(list,n,game,total){
 let field=shuffle(list),mode='Alle mot alle';
 if(n%3===2&&list.length>2){
  mode='Duell';
  const fair=(a,b)=>a.starts-b.starts;
  const lead=field.filter(p=>p.kind==='human').sort(fair)[0]||field.sort(fair)[0];
  field=[lead,field.filter(p=>p!==lead).sort(fair)[0]]
 }else if(n%3===0&&list.length>=4&&list.length%2===0)mode='Lagkamp';
 const teams=mode==='Lagkamp'?[field.filter((_,i)=>i%2===0),field.filter((_,i)=>i%2===1)]:field.map(p=>[p]);
 for(const p of field)p.starts++;
 return {n,total,mode,game:game.title,goal:game.goal,teams:teams.map(t=>t.map(p=>p.id)),players:list.map(({id,name,char,color,chips,crowns,net})=>({id,name,char,color,chips,crowns,net}))}
}
export function valid(e,p,b){
 return Number.isInteger(b?.side)&&!!e.teams[b.side]&&Number.isInteger(b.amount)&&b.amount>=0&&b.amount<=p.chips
}
export function profit(e,amount){return Math.floor(amount*Math.min(3,1+(e.teams.length-2)*.4))}
export function settle(list,e,bets,rank){
 const ids=e.teams.flat();
 if(rank.length!==ids.length||!ids.every(id=>rank.includes(id)))throw Error('Ugyldig resultat');
 if(!list.every((p,i)=>valid(e,p,bets[i])))throw Error('Ugyldig tips');
 // Team placement points, then the best single finish breaks a tie.
 const sides=e.teams.map((t,i)=>{
  const places=t.map(id=>rank.indexOf(id));
  return {i,points:places.reduce((sum,r)=>sum+ids.length-r,0),best:Math.min(...places)}
 }).sort((a,b)=>b.points-a.points||a.best-b.best);
 const win=sides[0].i;
 const ledger=list.map((p,i)=>{
  const b=bets[i],won=e.teams[win].includes(p.id),hit=b.amount>0&&b.side===win;
  p.streak=hit?p.streak+1:0;
  if(won)p.wins++;if(hit)p.hits++;
  const change=20+(won?35:0)+(hit?profit(e,b.amount)+Math.min(3,p.streak-1)*10:-b.amount);
  p.chips+=change;
  const before=p.crowns;
  while(p.chips>=price(p)){p.chips-=price(p);p.crowns++}
  return {...p,change,hit,won,earned:p.crowns-before,bet:b}
 });
 return {...e,win,sides,ledger:order(ledger)}
}
