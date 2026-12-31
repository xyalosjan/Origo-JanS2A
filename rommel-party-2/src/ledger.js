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
 if(list.length<2||list.length>8)throw Error('Velg 2–8 plasser.');
 let seat=0;
 return list.map((p,id)=>({...p,id,seat:p.kind==='human'?seat++:null,debt:0,chips:100,crowns:0,hits:0,wins:0,streak:0,starts:0,solo:0,form:[]}))
}
export function event(list,n,game,total,format="mix"){
 let field=shuffle(list),mode='Alle mot alle';
 const duel=format==='duel'||format==='mix'&&n%3===2&&list.length>2;
 const teamsRound=(format==='teams'||format==='mix'&&n%3===0)&&list.length>=4;
 const solo=list.length>=3&&(format==='solo'||format==='mix'&&n%5===4);
 if(solo){
  mode='Én mot resten';
  field.sort((a,b)=>a.solo-b.solo||b.crowns-a.crowns||b.chips-a.chips);
  field[0].solo++;
 }else if(duel){
  mode='Duell';
  const fair=(a,b)=>a.starts-b.starts;
  const lead=field.filter(p=>p.kind==='human').sort(fair)[0]||field.sort(fair)[0];
  field=[lead,field.filter(p=>p!==lead).sort(fair)[0]]
 }else if(teamsRound){
  mode='Lagkamp';
  if(field.length%2)field.sort((a,b)=>a.starts-b.starts).pop()
 }
 const teams=solo?[[field[0]],field.slice(1)]:mode==='Lagkamp'?[field.filter((_,i)=>i%2===0),field.filter((_,i)=>i%2===1)]:field.map(p=>[p]);
 for(const p of field)p.starts++;
 return {n,total,mode,game:game.title,goal:game.goal,controls:game.controls,soloCut:solo?Math.floor(field.length/2):0,teams:teams.map(t=>t.map(p=>p.id)),players:list.map(({id,name,char,color,chips,crowns,debt,net,streak,wins,form})=>({id,name,char,color,chips,crowns,debt,net,streak,wins,form:[...form]}))}
}
export function credit(p){return p.crowns>0&&!p.debt?50:0}
export function valid(e,p,b){
 return Number.isInteger(b?.side)&&!!e.teams[b.side]&&Number.isInteger(b.amount)&&b.amount>=0&&b.amount<=p.chips+credit(p)
}
export function odds(e){return Math.min(40,20+(e.teams.length-2)*4)}
export function profit(e,amount,streak=0){return amount?Math.floor(amount*(odds(e)-10)/10)+Math.min(3,streak)*10:0}
export function poolSize(e,bets){return (e.carry||0)+bets.reduce((sum,b)=>sum+Math.floor(b.amount/2),0)}
export function settle(list,e,bets,rank){
 const ids=e.teams.flat();
 if(rank.length!==ids.length||!ids.every(id=>rank.includes(id)))throw Error('Ugyldig resultat');
 if(!list.every((p,i)=>valid(e,p,bets[i])))throw Error('Ugyldig tips');
 const {sides,win}=marketResult(e,rank);
 const pool=poolSize(e,bets);
 const total=bets.reduce((s,b)=>s+(b.side===win?b.amount:0),0);
 // Largest remainder allocation keeps every chip accounted for.
 const shares=bets.map((b,i)=>({i,weight:b.side===win?b.amount:0}));
 const prizes=shares.map(b=>total?Math.floor(pool*b.weight/total):0);
 if(total){
  const rest=pool-prizes.reduce((s,v)=>s+v,0);
  shares.sort((a,b)=>(pool*b.weight%total)-(pool*a.weight%total)).slice(0,rest).forEach(b=>prizes[b.i]++)
 }
 const ledger=list.map((p,i)=>{
  const b=bets[i],won=e.teams[win].includes(p.id),hit=b.amount>0&&b.side===win;
  const netBet=hit?profit(e,b.amount,p.streak)+prizes[i]:-b.amount;
  p.streak=hit?p.streak+1:0;
  if(ids.includes(p.id))p.form=[...(p.form||[]),won?'★':'·'].slice(-4);
  if(won)p.wins++;if(hit)p.hits++;
  const before=p.crowns;
  const loan=Math.max(0,b.amount-p.chips);
  p.debt+=loan;
  const bounty=won&&e.target!=null&&!e.teams[win].includes(e.target)?30:0;
  const change=20+(won?(e.golden?70:35):0)+netBet+bounty;
  p.chips+=change+loan;
  if(e.n===e.total&&p.debt>p.chips&&p.crowns>0){p.crowns--;p.chips+=price(p)}
  const paid=Math.min(p.debt,e.n===e.total?p.chips:Math.max(0,p.chips-20));
  p.chips-=paid;p.debt-=paid;
  while(p.chips>=price(p)){p.chips-=price(p);p.crowns++}
  return {...p,bounty,loan,paid,change,netBet,bonus:prizes[i],hit,won,earned:p.crowns-before,bet:b}
 });
 return {...e,win,pool,carryOver:total?0:pool,sides,ledger:order(ledger)}
}

export function marketResult(e,rank){
 const ids=e.teams.flat();
 // Team placement points, then the best single finish breaks a tie.
 const sides=e.teams.map((t,i)=>{
  const places=t.map(id=>rank.indexOf(id));
  return {i,points:places.reduce((sum,r)=>sum+ids.length-r,0),best:Math.min(...places)}
 }).sort((a,b)=>b.points-a.points||a.best-b.best);
 // A solo player has to place in the top half, rounded down.
 const win=e.soloCut?(rank.indexOf(e.teams[0][0])<e.soloCut?0:1):sides[0].i;

 return {sides,win}
}
