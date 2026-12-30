import * as ui from './ui.js';
import {COLORS} from './gfx.js';
import {seatCount} from './input.js';
import {recordMatch} from './save.js';
import {sfx} from './audio.js';
import {roster,event,valid,profit,settle,shuffle,price} from './ledger.js';
const {esc,face,screen}=ui;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const tag=e=>'<div class="eyebrow">Kuppkveld &nbsp; / &nbsp; '+e.n+' av '+e.total+' &nbsp; · &nbsp; '+e.mode+'</div>';
const teamName=(e,i)=>e.teams[i].map(id=>esc(e.players[id].name)).join(' + ');
const names=(e,i)=>e.teams[i].map(id=>{const p=e.players[id];return '<span style="--c:'+p.color+'">'+face(p)+esc(p.name)+'</span>'}).join('');
export function ballot(e,id,seconds=0){
 const p=e.players[id];
 return new Promise(resolve=>{
  let side=Math.max(0,e.teams.findIndex(t=>t.includes(id))),amount=Math.min(25,p.chips),clock;
  const s=screen(`${tag(e)}<h2>${esc(e.game)}</h2><p class="sub">${esc(e.goal)}</p>
   <div class="wallet">${face(p)}<b>${esc(p.name)} tipper</b><span>◉ ${p.chips} &nbsp; ♛ ${p.crowns}</span></div>
   <div class="sides ${e.mode==='Lagkamp'?'squads':''}">${e.teams.map((_,i)=>`<button data-side="${i}">${e.mode==='Lagkamp'?'<b>Lag '+(i+1)+'</b>':''}${names(e,i)}</button>`).join('')}</div>
   <div class="stakes">${[...new Set([0,10,25,50,p.chips].filter(a=>a<=p.chips))].map(a=>'<button data-chips="'+a+'">'+(a===0?'Stå over':a===p.chips?'Alt · '+a:a)+'</button>').join('')}</div>
   <p id="gain"></p><button id="lock" class="btn big">Lås tips <span></span></button>`,'cup wide');
  function redraw(){
   s.querySelectorAll('[data-side]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.side===side));
   s.querySelectorAll('[data-chips]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.chips===amount));
   s.querySelector('#gain').innerHTML=amount?teamName(e,side)+' &nbsp; · &nbsp; Treff <b>+'+profit(e,amount)+'</b> &nbsp; Bom −'+amount:'Ingen innsats denne runden.'
  }
  const finish=()=>{clearInterval(clock);resolve({side,amount})};
  const lock=s.querySelector('#lock');lock.onclick=()=>{sfx('click');finish()};
  if(seconds){const end=Date.now()+seconds*1000;clock=setInterval(()=>{
   const left=Math.ceil((end-Date.now())/1000);
   if(left<=0||!lock.isConnected)finish();else lock.querySelector('span').textContent=' · '+left+' s'
  },200)}
  s.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{side=+b.dataset.side;redraw()});
  s.querySelectorAll('[data-chips]').forEach(b=>b.onclick=()=>{amount=+b.dataset.chips;redraw()});redraw()
 })
}
export function standings(data,next,exit){
 const e=data,final=e.n===e.total,leader=e.ledger[0];
 const winners=e.ledger.filter(p=>p.crowns===leader.crowns&&p.chips===leader.chips&&p.hits===leader.hits);
 const title=final?winners.map(p=>esc(p.name)).join(' & ')+' vant kvelden!':teamName(e,e.win)+' vant!';
 const s=screen(`${tag(e)}<h2>${title}</h2>
 <p class="sub">${esc(e.game)} · ${e.mode==='Lagkamp'?'Lagpoeng '+e.sides.map(a=>'Lag '+(a.i+1)+' ('+a.points+')').join(' · '):'Rundeseier +35'} · Alle får 20 brikker</p>
 <details><summary>Se plasseringer i minispillet</summary>${(e.results||[]).map((r,i)=>`<p>${i+1}. ${esc(e.players[r.id].name)} · ${esc(r.score)}</p>`).join('')}</details>
 <div class="ledger">${e.ledger.map((p,i)=>`<div class="entry"><b>${i+1}</b>${face(p)}<div><strong>${esc(p.name)} ${p.won?'★':''}</strong>
 <small>${p.bet.amount?teamName(e,p.bet.side)+' · '+p.bet.amount:'Stod over'}${p.streak>1?' · '+p.streak+' på rad':''}</small></div>
 <em class="${p.change<0?'minus':''}">${p.change>=0?'+':''}${p.change}</em>
 <div><b>♛ ${p.crowns}</b><small>◉ ${p.chips} / ${price(p)}</small></div></div>`).join('')}</div>
 <p class="sub">Brikker veksles automatisk til kroner. Flest kroner vinner, deretter brikker og riktige tips.</p>
 <div class="row">${next?'<button class="btn big" id="advance">'+(final?'Spill igjen':'Neste runde')+'</button>':'Venter på verten …'}${exit?'<button class="btn" id="return">Avslutt</button>':''}</div>`,'cup wide');
 if(next)s.querySelector('#advance').onclick=next;
 if(exit)s.querySelector('#return').onclick=exit
}
export function choosePool(games,go,back){
 const enabled=new Set(games.map(g=>g.id));
 const s=screen('<div class="eyebrow">Kuppkveld</div><h2>Velg konkurranser</h2><p class="sub">Slå av spill du vil hoppe over. Alle mot alle, dueller og lagkamp veksler automatisk. Lag krever 4, 6 eller 8 spillere.</p><div class="pool">'+games.map(g=>'<button aria-pressed="true" data-game="'+g.id+'">'+esc(g.title)+'</button>').join('')+'</div><p class="sub">Start med 100 brikker. Første krone koster 140, deretter øker prisen med 40. Treff på rad gir opptil 30 ekstra brikker. Ingen ekte penger.</p><div class="row"><button class="btn" id="out">Tilbake</button><button class="btn big" id="run">Start kvelden</button></div>','cup wide');
 const start=s.querySelector('#run');
 s.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>{
  const k=b.dataset.game;if(enabled.has(k))enabled.delete(k);else enabled.add(k);
  b.setAttribute('aria-pressed',enabled.has(k));start.disabled=!enabled.size
 });
 start.onclick=()=>go(games.filter(g=>enabled.has(g.id)));s.querySelector('#out').onclick=back
}
export async function cup(cfg,pool,play,back,room){
 const list=roster(cfg.players.map((p,id)=>({...p,color:COLORS[id]})));
 if(!room)for(const p of list)if(p.seat>=seatCount()){p.kind='bot';p.seat=null}
 let deck=[],previous;
 try{
 for(let n=1;n<=cfg.rounds;n++){
  if(!deck.length){deck=shuffle(pool);if(deck.length>1&&deck.at(-1)===previous)deck.unshift(deck.pop())}
  const game=previous=deck.pop(),e=event(list,n,game,cfg.rounds);
  const bets=[];
  if(room)room.start(e,list,bets);
  for(const p of list){
   if(p.kind==='bot')bets[p.id]={side:Math.floor(Math.random()*e.teams.length),amount:Math.min(p.chips,pick([10,25,25,50]))};
   else if(!room||p.net==='host')bets[p.id]=await ballot(e,p.id,room?24:0)
  }
  if(room){
   screen('<h2>Tips låst</h2><p class="sub">Venter på de andre …</p>','cup');
   await room.collect();
  }
  for(const p of list)if(!valid(e,p,bets[p.id]))bets[p.id]={side:0,amount:0};
  const group=e.teams.flatMap((team,j)=>team.map(id=>({...list[id],name:(e.mode==='Lagkamp'?'L'+(j+1)+' · ':'')+list[id].name})));
  const out=await play(group,game.id);
  const data=settle(list,e,bets,out.map(r=>r.player.id));
  data.results=out.map(r=>({id:r.player.id,score:String(r.score)}));
  if(n===cfg.rounds)recordMatch(data.ledger[0].name);
  room?.show(data);sfx('win');
  const cont=await new Promise(ok=>standings(data,()=>ok(true),()=>ok(false)));
  if(!cont)return back();
 }
 return cup({...cfg,players:list.map(({name,kind,char,net})=>({name,kind,char,net}))},pool,play,back,room)
 }catch(err){console.error(err);ui.error('Kuppkvelden ble avbrutt',esc(err.message))}
}
