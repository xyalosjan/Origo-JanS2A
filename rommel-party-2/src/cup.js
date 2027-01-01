import {mountTable} from './table.js';
import * as ui from './ui.js';
import {COLORS} from './gfx.js';
import {seatCount} from './input.js';
import {recordMatch} from './save.js';
import {sfx} from './audio.js';
import {roster,event,credit,valid,odds,poolSize,marketResult,profit,settle,shuffle,price} from './ledger.js';
const {esc,face,screen}=ui;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const tag=e=>'<div class="eyebrow">Kuppkveld &nbsp; / &nbsp; '+e.n+' av '+e.total+' &nbsp; · &nbsp; '+e.mode+(e.golden?' · Gullrunde +70':e.target!=null?' · Slå '+esc(e.players[e.target].name)+' for +30':'')+'</div>';
const teamName=(e,i)=>e.soloCut&&i===1?"Resten av bordet":e.teams[i].map(id=>esc(e.players[id].name)).join(' + ');
const rule=e=>e.soloCut?esc(e.players[e.teams[0][0]].name)+' må '+(e.soloCut===1?'vinne':'bli blant de '+e.soloCut+' beste'):e.mode==='Lagkamp'?'Samlet plassering avgjør. Beste enkeltplass bryter likt.':e.mode==='Duell'?'To spiller. Hele bordet kan tippe.':'Alle spiller for seg selv';
const money=n=>n.toLocaleString('nb-NO');
const totals=(e,bets)=>e.teams.map((_,side)=>bets.reduce((sum,b)=>sum+(b?.side===side?b.amount:0),0));
const label=(e,i)=>e.teams[i].length===1?esc(e.players[e.teams[i][0]].name):e.soloCut?'Bordet':'Lag '+(i+1);
const floor=e=>'<div class="floor">'+e.teams.map((t,i)=>'<button data-side="'+i+'" title="'+teamName(e,i)+'">'+(t.length>1&&!e.soloCut?'Lag '+(i+1)+' · ':'')+teamName(e,i)+'<small></small></button>').join('')+'</div>';
export function ballot(e,id,seconds=0,onPose){
 const p=e.players[id],open={...e.open};
 sfx('reveal');
 return new Promise(resolve=>{
  let side=Math.max(0,e.teams.findIndex(t=>t.includes(id))),amount=0,clock;
  const s=screen(`<header><div>${tag(e)}<h2>${esc(e.game)}</h2><small>${esc(e.goal)} · ${rule(e)}</small></div>
  <div class="wallet">${face(p)}<b>${esc(p.name)} · ${e.teams.flat().includes(id)?"Deltaker":"Tilskuer"}</b><span>◉ ${p.chips} / ${price(p)} · ♛ ${p.crowns}${p.debt?" · Lån "+p.debt:""}</span></div></header>
  <div class="potHero"><small>JACKPOT · LEKEBRIKKER</small><b id="totalPot"></b><span id="stakeSum"></span></div>
  ${floor(e)}
  <div class="formline"></div>
  <footer><div class="felt"><div class="potline"><output id="pot"></output> <span>Odds ×${(odds(e)/10).toFixed(1).replace('.',',')}</span></div>
   <label>Innsats <output id="amt"></output><input type="range" aria-label="Innsats" min="0" max="${p.chips+credit(p)}" value="0"></label>
   <div class="stakes">${[...new Set([0,10,25,50,p.chips].filter(a=>a<=p.chips))].map(a=>'<button data-chips="'+a+'">'+(a===0?'Stå over':a===p.chips?'ALT INN · '+a:a)+'</button>').join('')}</div>
   <p id="gain" aria-live="polite"></p></div><button id="lock" class="btn big"><b>Lås tips</b> <span></span></button></footer>`,'cup casino pov');
  const show=mountTable(s,e,{id,onPose,onPlaced(seat,bet){open[seat]=bet;updateTotals({...open,[id]:{side,amount}})}});
  const slider=s.querySelector('input[type=range]');
  slider.oninput=()=>{amount=+slider.value;redraw()};
  function updateTotals(board){
   const placed=Object.values(board),sums=totals(e,placed);
   s.querySelector('#totalPot').textContent='◉ '+money(poolSize(e,placed));
   s.querySelector('#stakeSum').textContent=money(sums.reduce((n,v)=>n+v,0))+' satset hittil';
   s.querySelectorAll('[data-side]').forEach((b,i)=>b.querySelector('small').textContent='◉ '+sums[i]);
  }
  function redraw(){
   const board={...open,[id]:{side,amount}};
   show(board,side);updateTotals(board);
   slider.value=amount;
   const sidePlayers=e.teams[side].map(i=>e.players[i]);
   s.querySelector('.formline').innerHTML=sidePlayers.map(q=>'<span>'+esc(q.name)+' <b>♛ '+q.crowns+'</b> · '+q.wins+' seire '+(q.form||[]).join(' ')+'</span>').join('');
   s.querySelector('#amt').textContent='◉ '+amount+(amount>p.chips?' (lån '+(amount-p.chips)+')':'');
   s.querySelector('#pot').textContent='Din saldo · '+p.chips;
   s.querySelector('#lock b').textContent=amount?(amount>p.chips?'Lån '+(amount-p.chips)+' og sats '+amount:'Lås innsats · '+amount):'Stå over';
   s.querySelectorAll('[data-side]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.side===side));
   s.querySelectorAll('[data-chips]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.chips===amount));
   s.querySelector('#gain').innerHTML=amount?teamName(e,side)+' &nbsp; · &nbsp; Treff <b>+'+profit(e,amount,p.streak)+'</b> + jackpotandel &nbsp; Bom −'+amount+(amount>p.chips?' · Kronen er i fare ved restgjeld i finalen':''):credit(p)?'Skyv forbi saldo for å låne opptil 50 med en krone som sikkerhet.':'Trykk på en figur eller et navn og velg innsats.'
  }
  let sealed=false;
  const finish=()=>{
   if(sealed)return;
   sealed=true;clearInterval(clock);
   if(lock.isConnected){
    redraw();show.lock();
    s.querySelectorAll('button,input').forEach(b=>b.disabled=true);
    lock.querySelector('b').textContent=amount?'Satset · '+amount:'Står over';
    lock.querySelector('span').textContent='';
    s.querySelector('#gain').textContent=seconds?'Låst · Se rundt mens resten velger':'Låst';
   }
   if(seconds)resolve({side,amount});
   else setTimeout(()=>resolve({side,amount}),amount?1050:350);
  };
  const lock=s.querySelector('#lock');lock.onclick=()=>{sfx('click');finish()};
  if(seconds){const end=Date.now()+seconds*1000;clock=setInterval(()=>{
   const left=Math.ceil((end-Date.now())/1000);
   if(left<=0||!lock.isConnected){amount=0;finish()}else lock.querySelector('span').textContent=' · '+left+' s'
  },200)}
  s.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{side=+b.dataset.side;sfx('click');redraw()});
  s.querySelectorAll('[data-chips]').forEach(b=>b.onclick=()=>{amount=+b.dataset.chips;sfx('key');redraw()});redraw()
 })
}
export function reveal(e,bets){
 sfx('reveal');
 liveBook={e,bets,bank:poolSize(e,bets),sums:totals(e,bets)};
 const sum=bets.reduce((v,b)=>v+b.amount,0);
 const matchup=e.teams.length===2
  ?'<span>'+teamName(e,0)+'</span><i>mot</i><span>'+e.teams[1].map(id=>esc(e.players[id].name)).join(' + ')+'</span>'
  :'<span>'+e.teams.map((_,i)=>teamName(e,i)).join(' · ')+'</span>';
 const s=screen(`<header class="roundIntro">
   <div>${tag(e)}<h2>${esc(e.game)}</h2><div class="roundPot">♛ Jackpot ${money(liveBook.bank)} · ◉ ${money(sum)} satset</div></div>
   <div class="roundBrief"><div class="roundNames">${matchup}</div>
    <div>${esc(e.goal||e.controls||'')}${e.soloCut||e.mode==='Lagkamp'?' · '+rule(e):''}</div></div>
   <div class="roundClock" aria-label="Kampen starter straks"><div aria-hidden="true">3<br>2<br>1<br>GO</div></div>
  </header>
 ${floor(e)}
 <div class="boardBets">${e.players.map((p,i)=>{
  const b=bets[i];
  return `<div class="showBet" style="--delay:${i*55}ms;color:${p.color}">${esc(p.name)} <strong>${b.amount?'→ '+teamName(e,b.side)+' · '+b.amount:'står over'}</strong></div>`
 }).join('')}</div><div class="dealTime"></div>`,'cup casino');
 s.querySelectorAll('[data-side]').forEach((b,i)=>{b.disabled=true;b.querySelector('small').textContent='◉ '+liveBook.sums[i]});
 mountTable(s,e)(bets,-1)
}
export async function standings(data,next,exit){
 const desk=screen(`<header>${tag(data)}<h2>${teamName(data,data.win)} vant · ◉ ${data.pool} ${data.carryOver?'uten treff':'i jackpot'}</h2></header>${floor(data)}<div class="boardBets">${data.ledger.filter(p=>p.hit).map(p=>'<div class="showBet">'+esc(p.name)+' <strong>+'+p.netBet+'</strong></div>').join('')}</div>`,'cup casino');
 const payoutPanel=desk.firstElementChild;
 desk.querySelectorAll('[data-side]').forEach(b=>b.disabled=true);
 mountTable(desk,data)(Object.fromEntries(data.ledger.map(p=>[p.id,p.bet])),-1);
 sfx('goblet');
 await new Promise(ok=>setTimeout(ok,2450));
 if(!payoutPanel.isConnected)return;
 liveBook=null;
 const e=data,final=e.n===e.total,leader=e.ledger[0];
 const winners=e.ledger.filter(p=>p.crowns===leader.crowns&&p.chips===leader.chips&&p.hits===leader.hits);
 const title=final?winners.map(p=>esc(p.name)).join(' & ')+' vant kvelden!':teamName(e,e.win)+' vant!';
 const paid=e.ledger.filter(p=>p.hit).sort((a,b)=>b.netBet-a.netBet);
 const s=screen(`${tag(e)}<h2>${title}</h2>
 <div class="cashout"><div><small>${paid.length?'UTBETALT JACKPOT':final?'INGEN TREFF':'VIDERE TIL NESTE RUNDE'}</small><strong>◉ ${money(e.pool)}</strong></div>
 ${paid.length?paid.map(p=>'<div><small>'+esc(p.name)+' · '+p.bet.amount+' satset</small><strong>+'+money(p.netBet)+'</strong><small>netto inkl. '+p.bonus+' fra potten</small></div>').join(''):'<b>Ingen traff vinneren</b>'}</div>
 ${final?'<div class="podium">'+[1,0,2].filter(i=>e.ledger[i]).map(i=>'<div class="place p'+i+'">'+face(e.ledger[i])+'<b>'+esc(e.ledger[i].name)+'</b><span>'+(i+1)+'</span></div>').join('')+'</div>':''}
 <p class="sub">${esc(e.game)} · ${rule(e)} · ${e.mode==='Lagkamp'?'Lagpoeng '+e.sides.map(a=>'Lag '+(a.i+1)+' ('+a.points+')').join(' · '):'Rundeseier +'+(e.golden?70:35)} · Alle får 20 brikker</p>

 <details><summary>Se plasseringer i minispillet</summary>${(e.results||[]).map((r,i)=>`<p>${i+1}. ${esc(e.players[r.id].name)} · ${esc(r.score)}</p>`).join('')}</details>
 <div class="ledger">${e.ledger.map((p,i)=>`<div class="entry"><b>${i+1}</b>${face(p)}<div><strong>${esc(p.name)} ${p.won?'★':''}</strong>
 <small>${p.bet.amount?teamName(e,p.bet.side)+' · '+p.bet.amount+' → '+(p.hit?'+'+p.netBet:'−'+p.bet.amount)+(p.bonus?' (inkl. '+p.bonus+' jackpot)':''):'Stod over'}${p.bounty?' · Dusør +30':''}${p.paid?' · Betalt lån '+p.paid:''}${p.debt?' · Gjeld '+p.debt:''}${p.streak>1?' · '+p.streak+' på rad':''}</small></div>
 <em class="${p.change<0?'minus':''}">${p.change>=0?'+':''}${p.change}</em>
 <div><b>♛ ${p.crowns} ${p.earned?"("+(p.earned>0?"+":"")+p.earned+")":""}</b><small>◉ ${p.chips} / ${price(p)}</small></div></div>`).join('')}</div>
 <p class="sub">Brikker veksles automatisk til kroner. Flest kroner vinner, deretter brikker og riktige tips.</p>
 <div class="row">${next?'<button class="btn big" id="advance">'+(final?'Spill igjen':'Neste runde')+'</button>':'Venter på verten …'}${exit?'<button class="btn" id="return">Avslutt</button>':''}</div>`,'cup wide');
 if(next)s.querySelector('#advance').onclick=next;
 if(exit)s.querySelector('#return').onclick=exit
}
export function choosePool(games,go,back,size=8){
 const enabled=new Set(games.map(g=>g.id));
 const s=screen('<div class="eyebrow">Kuppkveld</div><h2>Velg konkurranser</h2><p class="sub">Flest kroner vinner. Blandet veksler mellom alle mot alle, duell, lag og én mot resten når dere er mange nok. Tilskuere kan tippe. Ved oddetall bytter dere på å stå over i lagkamp.</p><div class="row"><label>Kamptype <select id="format"><option value="mix">Blandet</option><option value="ffa">Alle mot alle</option>'+(size>=3?'<option value="solo">Én mot resten</option>':'')+'<option value="duel">Duell · 1 mot 1</option>'+(size>=4?'<option value="teams">Lagkamp · '+Math.floor(size/2)+' mot '+Math.floor(size/2)+'</option>':'')+'</select></label></div><div class="row"><label><input id="lounge" type="checkbox"> Start i 3D-klubben</label><button class="btn" id="fresh">Utvalgte baner</button><button class="btn" id="all">Alle spill</button></div><div class="pool">'+games.map(g=>'<button aria-pressed="true" data-game="'+g.id+'">'+esc(g.title)+'</button>').join('')+'</div><p class="sub">Start med 100 brikker. Første krone koster 140, deretter øker prisen med 40. Huset åpner med 25 hver runde. Halve innsatsen legges også i en bonuspott. Ved treff deler dere potten etter innsats. Uten treff øker neste jackpot. Finalen gir 100 ekstra i potten. Lån trekkes automatisk. Restgjeld kan koste en krone i finalen. Kun lekepenger.</p><div class="row"><button class="btn" id="out">Tilbake</button><button class="btn big" id="run">Start kvelden</button></div>','cup wide');
 const start=s.querySelector('#run');
 s.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>{
  const k=b.dataset.game;if(enabled.has(k))enabled.delete(k);else enabled.add(k);
  b.setAttribute('aria-pressed',enabled.has(k));start.disabled=!enabled.size
 });
 function filter(fresh){enabled.clear();s.querySelectorAll('[data-game]').forEach((b,i)=>{b.setAttribute('aria-pressed',!fresh||!!games[i].featured);if(!fresh||!!games[i].featured)enabled.add(b.dataset.game)});start.disabled=!enabled.size}
 s.querySelector('#fresh').onclick=()=>filter(true);s.querySelector('#all').onclick=()=>filter(0);
 start.onclick=()=>{const pool=games.filter(g=>enabled.has(g.id));pool.format=s.querySelector("#format").value;pool.lounge=s.querySelector('#lounge').checked;go(pool)};s.querySelector('#out').onclick=back
}
export async function cup(cfg,pool,play,back,room){
 const list=roster(cfg.players.map((p,id)=>({...p,color:COLORS[id]})));
 if(!room)for(const p of list)if(p.seat>=seatCount()){p.kind='bot';p.seat=null}
 let deck=[],previous,carry=0;
 try{
 if(pool.lounge)await play(list,'clubhouse');
 for(let n=1;n<=cfg.rounds;n++){
  if(!deck.length){deck=shuffle(pool);
   if(n===1&&deck.some(g=>g.featured))deck.sort((a,b)=>Number(!!a.featured)-Number(!!b.featured));if(deck.length>1&&deck.at(-1)===previous)deck.unshift(deck.pop())}
  const game=previous=deck.pop(),e=event(list,n,game,cfg.rounds,pool.format);
  e.golden=n%4===0||n===cfg.rounds;
  if(!e.soloCut&&n>1&&!e.golden&&n%2===0)e.target=[...list].filter(p=>e.teams.flat().includes(p.id)).sort((a,b)=>b.crowns-a.crowns||b.chips-a.chips)[0].id;
  e.carry=carry+25+(n===cfg.rounds?100:0);
  const bets=[];
  // Bots open publicly. Human picks become visible on confirmation.
  e.open={};
  for(const p of list)if(p.kind==='bot'){
   const favorites=e.teams.map((team,i)=>({i,weight:Math.random()+team.reduce((s,id)=>s+list[id].wins/Math.max(1,list[id].starts),0)/team.length*.55}));
   const side=favorites.sort((a,b)=>b.weight-a.weight)[0].i;
   e.open[p.id]=bets[p.id]={side,amount:Math.min(p.chips,pick([10,25,25,50,p.chips]))};
  }
  if(room)room.start(e,list,bets);
  for(const p of list)if(p.kind!=='bot'&&(!room||p.net==='host')){
   bets[p.id]=await ballot(e,p.id,room?24:0,room?.pose);
   room?.lock(p.id,bets[p.id]);
  }
  if(room){
   // Keep the camera at the table until reveal.
   await room.collect();
  }
  for(const p of list)if(!valid(e,p,bets[p.id]))bets[p.id]={side:0,amount:0};
  room?.reveal?.(e,bets);
  reveal(e,bets);
  await new Promise(ok=>setTimeout(ok,3600));
  const group=e.teams.flatMap((team,j)=>team.map(id=>({...list[id],backing:bets.reduce((v,b)=>v+(b.side===j?b.amount:0),0),name:(e.soloCut?(j?'Lag · ':'Solo · '):e.mode==='Lagkamp'?'L'+(j+1)+' · ':'')+list[id].name})));
  const out=await play(group,game.id);
  const data=settle(list,e,bets,out.map(r=>r.player.id));
  carry=data.carryOver;
  data.results=out.map(r=>({id:r.player.id,score:String(r.score)}));
  if(n===cfg.rounds)recordMatch(data.ledger[0].name);
  room?.show(data);sfx('win');
  const cont=await new Promise(ok=>standings(data,()=>ok(true),()=>ok(false)));
  if(!cont)return back();
 }
 return cup({...cfg,players:list.map(({name,kind,char,net})=>({name,kind,char,net}))},pool,play,back,room)
 }catch(err){console.error(err);ui.error('Kuppkvelden ble avbrutt',esc(err.message))}
}

let liveBook=null;
// Use exactly the same placement, team and solo rules as settlement.
export function watchTable(game){
 const book=liveBook;
 if(!book||game.constructor.id==='clubhouse')return ()=>{};
 const {e,bank,sums,bets}=book;
 const node=document.createElement('aside');node.id='liveBook';
 document.getElementById('mghud').append(node);
 let last='',tick=-1;
 return ()=>{
  if(tick===Math.floor(game.t*6)&&!game.done)return;
  tick=Math.floor(game.t*6);
  const order=game.standings();
  const rank=order.map(a=>a.p.id),cut=e.soloCut||1;
  const {sides,win}=marketResult(e,rank);
  const tied=!game.done&&(e.mode==='Lagkamp'?sides[0].points===sides[1].points:order[cut]&&game.rank(order[cut-1])===game.rank(order[cut]));
  const key=(game.done?'end':'run')+(tied?'tie':win);
  if(last===key)return;
  last=key;
  const picks=bets.map((b,i)=>b.amount?'<span class="'+(!tied&&win===b.side?'ahead':'')+'">'+esc(e.players[i].name)+' → '+label(e,b.side)+' <b>'+b.amount+'</b></span>':'').join('');
  node.innerHTML='<header><b>♛ '+money(bank)+'</b> JACKPOT</header><div>'+ (tied?'Åpent løp':(game.done?'Vinner · ':'Leder · ')+label(e,win))+'</div>'+
   (!tied?'<small>'+(sums[win]?'◉ '+sums[win]+' på denne siden':e.n===e.total?'Ingen på vinneren':'Potten går videre ved seier')+'</small>':'')+
   '<section>'+picks+'</section>';
 };
}
