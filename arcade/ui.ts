import { machines, bets, spin } from './engine.ts'

// Each stamp is an original silhouette with engraved linework, drawn on a 64 × 64 die.
const stamps = [
 [
  ['M5 47Q14 48 20 30Q28 5 49 13Q60 17 57 29Q50 18 41 25Q32 33 43 41Q48 45 59 42Q39 62 5 47Z','M15 44Q22 39 27 28Q33 15 46 17M27 45Q38 51 47 47'],
  ['M27 55L6 28Q2 17 14 18Q14 8 24 12Q32 3 40 12Q50 8 50 18Q62 17 58 28L37 55Z','M17 21L29 46M26 16L31 46M38 16L33 46M47 21L35 46M25 49H39'],
  ['M8 32Q18 15 33 20L40 12L43 24L47 28L59 18L56 32L59 46L46 37Q26 56 8 32Z','M21 25Q31 32 21 40M16 31h1M34 29l4 4-5 3'],
  ['M32 5Q36 22 40 23L59 25L44 38L49 56L32 46L15 56L20 38L5 25L25 23Z','M32 18V32L21 46M32 32L43 46M32 32L46 28M32 32L18 28'],
  ['M6 35Q16 30 32 42Q44 31 58 35Q50 58 32 56Q14 57 6 35Z M17 26A15 15 0 1 0 47 26A15 15 0 1 0 17 26Z','M23 24Q24 17 32 17M15 41Q28 53 47 44'],
  ['M12 42V27A20 20 0 0 1 52 27V42L58 47V54H6V47Z M26 7V4H38V7','M19 29A13 13 0 1 0 45 29A13 13 0 1 0 19 29M24 24Q29 17 36 21M16 49H48M12 25H7V34H12M52 25H57V34H52'],
  ['M6 26Q6 13 19 13H45Q58 13 58 26V52H6Z','M6 30H26V38H38V30H58M16 14V51M48 14V51M30 31H34M32 32V35M9 44H13M51 44H55'],
  ['M7 32A25 25 0 1 0 57 32A25 25 0 1 0 7 32Z','M42 16L36 36L22 48L28 28Z M28 28L36 36M32 8V12M32 52V56M8 32H13M51 32H56'],
  ['M15 41Q11 32 15 21A18 18 0 0 1 49 21Q53 32 49 41L58 37Q60 50 45 49Q39 57 32 52Q25 57 19 49Q4 50 6 37Z','M21 27l5 4M43 27l-5 4M25 44Q23 49 19 49M39 44Q41 49 45 49M32 44V52']
 ],[
  ['M32 4L48 24H41L54 37H46L60 51H36V59H28V51H4L18 37H10L23 24H16Z','M23 24H35M17 37H38M31 11L26 18'],
  ['M13 52L39 14L44 18L19 56Z M24 9Q38 18 52 14Q45 24 49 35Q30 34 24 9Z','M34 16L41 26M12 50L21 56'],
  ['M3 50L23 14L31 29L41 7L61 50Z','M14 30L21 27L25 31L28 25M33 25L39 21L43 24L48 20M31 30L21 50M9 51H55'],
  ['M6 40L14 24L27 20L35 10L52 16L59 36L45 51L20 54Z','M14 24L27 37L20 54M27 37L40 31L52 16M40 31L45 51M27 20L40 31M18 29L25 27'],
  ['M13 9H24V18H21V35Q21 46 32 46Q43 46 43 35V18H40V9H51Q59 28 54 43Q49 57 32 57Q15 57 10 43Q5 28 13 9Z','M15 24V26M15 35V37M49 24V26M49 35V37M24 50H25M39 50H40'],
  ['M5 36L32 43L58 35Q52 56 32 54Q11 56 5 36Z M30 7L13 33H30Z M35 11L51 32H35Z','M32 6V43M16 45L19 48M27 48H28M37 48H38M48 45L45 48'],
  ['M6 15L22 28L32 9L42 28L58 15L50 52H14Z','M14 44H50M32 25L37 33L32 39L27 33Z M15 31L18 35M49 31L46 35'],
  ['M32 3L38 14L50 9L49 22L61 27L51 35L55 47L42 46L38 59L29 50L17 57L17 44L4 40L13 31L6 20L19 19L21 6Z','M19 32A13 13 0 1 0 45 32A13 13 0 1 0 19 32M25 28Q28 23 34 25'],
  ['M7 54L17 39L10 37L22 31L12 12L31 19L44 5L45 23L58 36L53 45L34 42L42 56Z','M31 25L42 29L36 31ZM49 38H51M17 16L25 24']
 ],[
  ['M32 4L38 24L59 32L38 40L32 60L26 40L5 32L26 24Z','M32 18V46M20 32H44'],
  ['M32 7L36 25L54 18L40 32L54 46L36 39L32 57L28 39L10 46L24 32L10 18L28 25Z','M32 4V60M8 17L56 47M8 47L56 17M25 9L32 15L39 9M25 55L32 49L39 55'],
  ['M43 6A26 26 0 1 0 57 40Q39 47 30 31Q23 14 43 6Z','M18 20Q8 37 24 46M44 16V29M37 23H51'],
  ['M11 31A21 21 0 1 0 53 31A21 21 0 1 0 11 31Z','M15 20Q9 27 7 38M12 31Q-5 46 14 43Q39 39 57 23Q65 13 49 20M27 46L40 41'],
  ['M4 51L27 12H42L60 51Z','M27 12L48 51M17 51L27 31L37 51M25 8L33 20M18 50H36'],
  ['M14 20H50L45 49L51 55H13L19 49Z M23 19V12Q32 3 41 12V19Z','M17 25H47M19 47H45M32 28Q44 43 32 43Q20 43 32 28Z'],
  ['M4 12L26 25L32 18L44 21L39 26L60 12L51 33L39 38L43 54L32 48L21 54L25 38L13 33Z','M14 23L23 32M50 23L41 32M32 27H33'],
  ['M4 41L24 34L42 9L38 24L60 5L41 36L33 54L11 57Z','M13 43A10 10 0 1 0 33 43A10 10 0 1 0 13 43M31 34L48 18'],
  ['M5 15Q19 31 34 14Q49 3 59 13L51 42L40 32L34 52L25 35L15 49Z','M11 24Q25 36 40 19L51 16M20 30L17 41M32 27L34 40M46 24L50 31']
 ],[
  ['M6 30A22 22 0 1 0 50 30A22 22 0 1 0 6 30M17 30A11 11 0 1 0 39 30A11 11 0 1 0 17 30M36 41L59 48L56 56L36 51Z','M15 15L24 19M29 8L37 23M47 21L39 30M48 34L40 37M20 40L27 52M7 35L17 30'],
  ['M40 19A8 8 0 1 0 39 19V40Q26 57 17 39L25 38L8 21Q4 52 26 56Q50 58 48 20Z','M37 11H42M26 50Q40 52 44 38'],
  ['M13 42L43 12L58 6L52 21L22 49Z M15 33L30 48L26 52L11 37Z M14 43L5 51L12 58L20 49Z','M46 18L22 42M12 36L28 52'],
  ['M13 7H18V12Q32 5 42 14L56 10V36Q40 44 34 35L18 39V57H13Z','M29 19L44 31M44 19L29 31M16 7V55'],
  ['M6 34L39 14L46 26L12 44Z M37 12L45 8L55 27L47 30Z M11 47H51V52H11Z','M14 27L23 40M47 15L51 24M18 44A11 11 0 1 0 40 44A11 11 0 1 0 18 44M29 39V49M24 44H34'],
  ['M16 8H48Q59 32 48 56H16Q5 32 16 8Z','M14 15H50M11 23H53M11 41H53M14 49H50M23 9Q18 32 23 55M41 9Q46 32 41 55'],
  ['M11 34Q2 9 32 7Q62 9 53 34L46 42V54H18V42Z','M19 24L26 29L20 34L16 29Z M45 24L38 29L44 34L48 29Z M32 34L29 39H35Z M25 47V53M32 47V53M39 47V53'],
  ['M5 15L23 8L41 16L59 8V49L41 56L23 49L5 56Z','M23 8V49M41 16V56M28 25L37 37M37 25L28 37M13 40L17 37M47 20H53'],
  ['M7 38A20 20 0 1 0 47 38A20 20 0 1 0 7 38M28 19L33 10L45 16L40 24Z','M15 37Q16 28 26 27M40 13L51 12M52 7V17M47 12H57']
 ],[
  ['M9 10H55L50 32L44 22L34 58L26 28L20 41Z','M16 16H48M29 18L34 42M40 16L35 29'],
  ['M9 21L29 5L47 16L55 43L32 59L12 46Z','M9 21L30 26L47 16M30 26L32 59M16 24L22 45M30 26L29 5'],
  ['M31 6L47 23H41L51 35H45L59 48H36V58H28V48H5L19 35H13L23 23H17Z','M18 29L27 25L35 30L43 25M12 42L22 38L32 43L42 38L51 42'],
  ['M32 5L54 14V32Q51 49 32 59Q13 49 10 32V14Z','M32 13L45 19V31Q42 41 32 49Q22 41 19 31V19ZM32 19V42'],
  ['M7 50V20H13V26H20V20H25V34H39V20H44V26H51V20H57V50Z M24 19L32 6L40 19V33H24Z','M27 50V42Q32 36 37 42V50M32 24V28M15 33V37M49 33V37'],
  ['M5 25L17 10H47L59 25L32 56Z','M5 25H59M17 10L23 25L32 56L41 25L47 10M23 25L32 10L41 25'],
  ['M5 11L22 25L32 5L42 25L59 11L51 53H13Z','M11 40H53M13 46H51M32 18L38 28L32 36L26 28Z M14 26L19 32M50 26L45 32'],
  ['M5 45L18 19L26 28L38 7L59 45L35 56Z','M18 19L22 35L5 45M26 28L35 56M38 7L44 35L59 45M35 56L44 35M15 43H50'],
  ['M8 7L24 18H40L56 7L52 34L32 58L12 34Z','M16 22L25 31L18 29M48 22L39 31L46 29M25 41H39L32 48ZM32 33V41']
 ]
]

const jewel=['#5ed5fc','#f79075','#69edb6','#c09aff','#ff92bf','#ffda8c','#ffb73f','#ffe57e','#b8f6ff']
function icon(index,id){
 const [shape,lines]=stamps[index][id]
 return '<svg viewBox="0 0 64 64" aria-hidden="true" style="color:'+jewel[id]+'"><path d="'+shape+'" fill="currentColor" fill-rule="evenodd" stroke="#fff3bc" stroke-width="1.4" stroke-linejoin="round"/><path d="'+lines+'" fill="none" stroke="#172837" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>'
}
const fmt=n=>n.toLocaleString('nb-NO',{maximumFractionDigits:2})
export function mount(root,index,bank,fx){
 const m=machines[index], shell=document.createElement('div')
 shell.className='sol-reel'
 ;['--main','--deep','--honey'].forEach((s,i)=>shell.style.setProperty(s,m.colors[i]))
 const b=(key,text,title)=>'<button type="button" data-act="'+key+'" title="'+title+'" aria-label="'+title+'">'+text+'</button>'
 shell.innerHTML=`
 <div class="sr-top">
   ${b('exit','‹','Gå fra automaten')}<div class="sr-brand"><small>SOLHAVN　✦　0${index+1}</small><strong>${m.name}</strong></div>
   <div class="sr-free">Free Play – no real money</div>
   ${b('sound','♫','Skru lyd av eller på')}${b('info','i','Regler og gevinster')}
 </div>
 <div class="sr-meter"><span class="sr-note" role="status"></span><strong class="sr-mult"></strong></div>
 <div class="sr-field"></div>
 <div class="sr-bar">
  <div><small>SALDO</small><strong class="sr-coins"></strong></div>
  <div class="sr-stake">${b('minus','−','Senk innsatsen')}<div><small>INNSATS</small><strong class="sr-amount"></strong></div>${b('plus','+','Øk innsatsen')}</div>
  <div><small>UTBETALT</small><strong class="sr-award"></strong></div>
  ${b('auto','Auto','Auto eller stopp')}${b('spin','Spinn','Spinn')}
 </div>
 <div class="sr-pop" hidden></div>
 <div class="sr-coinsfx" aria-hidden="true"></div>`
 root.replaceChildren(shell)
 const q=s=>shell.querySelector(s),btn=k=>q('[data-act="'+k+'"]')
 const grid=q('.sr-field'),note=q('.sr-note'),popup=q('.sr-pop'),coins=q('.sr-coins'),amount=q('.sr-amount'),won=q('.sr-award'),mult=q('.sr-mult')
 const tiles=Array.from({length:15},()=>{
  let tile=document.createElement('div')
  grid.append(tile);return tile
 })
 const events=new AbortController(),opts={signal:events.signal}
 let stake=0,alive=true,pending=null,playing=false,auto=0,muted=false,wake=()=>{},timer=0
 const icons=m.symbols.map((_,i)=>icon(index,i))
 function die(id,sym){
  const el=tiles[id]
  el.className='sr-die'+(sym===7?' sr-scatter':sym===8?' sr-wild':'')
  el.innerHTML=icons[sym]+(sym>6?'<b>'+(sym===7?'BONUS':'WILD')+'</b>':'')
  el.setAttribute('aria-label',m.symbols[sym])
 }
 ;[2,1,5,6,3,0,7,4,2,0,1,3,2,5,6].forEach((v,i)=>die(i,v))
 const wait=ms=>new Promise(resolve=>{wake=()=>resolve(true);timer=window.setTimeout(wake,ms)})
 function update(){
  amount.textContent=bets[stake];coins.textContent=fmt(bank.balance())
  btn('plus').disabled=playing||stake===bets.length-1
  btn('minus').disabled=playing||!stake
  btn('auto').textContent=auto?'Stopp '+auto:'Auto'
  btn('auto').disabled=playing&&!auto
  btn('spin').disabled=btn('info').disabled=playing
  btn('spin').textContent=playing?'•••':'Spinn'
 }
 function settle(){
  if(!pending)return
  const result=pending;pending=null
  bank.earn(result.payout,result.payout>result.bet?3:1)
 }
 function particles(count){
  if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return
  const layer=q('.sr-coinsfx')
  for(let i=0;i<count;i++){
   let el=document.createElement('i')
   el.style.cssText='left:'+Math.random()*100+'%;animation-delay:'+Math.random()*.32+'s'
   el.onanimationend=()=>el.remove();layer.append(el)
  }
 }
 function sound(event){try{fx(event)}catch{}}
 function stop(){auto=0;update()}
 function info(){
  popup.innerHTML=`<div class="sr-sheet">${b('back','×','Lukk')}
   <h2>${m.name} · ${m.theme}</h2>
   <p>${m.description} ${m.feature} Symbolene som gir treff forsvinner, og nye faller inn. Inntil 12 visninger per spinn.</p>
   <div class="sr-pay">${m.symbols.map((name,i)=>'<div>'+icons[i]+name+'<b>'+(i===7?'Bonus':i===8?'Wild':fmt(m.pay[i])+'×')+'</b></div>').join('')}</div>
   <p>Tabellen viser fem like. Seks gir 2× tabellen, sju gir 3× og åtte eller flere gir 5×. Wild teller for én gruppe per fall. ${m.bonus}</p>
   <p>Teoretisk tilbakebetaling ${fmt(m.rtp)} % · Treff ${fmt(m.hitRate)} % · Netto gevinst ${fmt(m.profitRate)} % · Bonus ${fmt(m.bonusRate)} % · Maks ${fmt(m.maxWin)}×.</p>
   <p>Hvert spinn er uavhengig. Kun spillmynter, uten kjøp eller uttak. Bruk mellomrom for spinn, piltastene for innsats og Esc for å gå.</p>
  </div>`;popup.hidden=false;btn('back').focus()
 }
 function autoMenu(){
  popup.innerHTML=`<div class="sr-sheet">${b('back','×','Lukk')}<h2>Automatiske spinn</h2>
  <p>Innsats ${bets[stake]} mynter per spinn. Velg antall spinn.</p>
  <p>Stopper ved bonus, gevinst på 5× eller mer, for lav saldo, når du forlater fanen, eller etter valgt antall. Trykk «Stopp» for å avbryte etter inneværende runde.</p>
  <div class="sr-options">${[3,5,10].map(n=>b('run'+n,n+' spinn','Start '+n+' spinn')).join('')}</div></div>`
  popup.hidden=false;btn('back').focus()
 }
 async function run(){
  if(!alive||playing)return
  let cost=bets[stake]
  if(!bank.pay(cost)){stop();note.textContent=document.getElementById('purse')?'Tomt for mynter · Ny påfylling i morgen':'Ikke nok mynter · Tjen flere i Solhavn';return}
  try{pending=spin(index,cost)}catch{bank.earn(cost,0);stop();note.textContent='Spinnet ble avbrutt. Innsatsen er tilbake.';return}
  playing=true;const result=pending
  update();won.textContent='0';mult.textContent='1×';note.textContent='Hjulene går …'
  sound('spin')
  let previous=[]
  for(let f of result.frames){
   if(!alive)return
   if(f.free&&!f.cascade)sound('spin')
   if(!f.cascade){
    grid.classList.add('sr-spin')
    await wait(310);if(!alive)return;grid.classList.remove('sr-spin')
   }
   f.cells.forEach((v,i)=>{
    die(i,v)
    let dist=f.cascade?previous.filter(j=>j>=i&&Math.floor(j/3)===Math.floor(i/3)).length:3
    if(dist){
     const el=tiles[i];el.style.setProperty('--jump',(-dist*102)+'%')
     el.style.setProperty('--delay',Math.floor(i/3)*(f.cascade?15:52)+'ms')
     el.classList.add('sr-drop')
    }
    if(f.locks.includes(i))tiles[i].classList.add('sr-locked')
   })
   mult.textContent=f.multiplier+'×'
   const msg=f.free?'Frispinn '+f.free+' av '+(f.free+f.remaining):m.name
   note.textContent=msg+(f.cascade?'　✦　Kaskade '+f.cascade:'')
   await wait(f.cascade?310:510);if(!alive)return
   sound('stop')
   previous=f.removed
   for(let id of previous)tiles[id].classList.add('sr-hot')
   if(f.newFree){
    note.textContent='✦　+'+f.newFree+' frispinn　✦';sound('bonus')
    f.cells.forEach((v,i)=>{if(v===7)tiles[i].classList.add('sr-hot')})
    particles(10);await wait(1150);if(!alive)return
   }
   if(f.payout){
    note.textContent=msg+'　·　+'+fmt(f.payout)+' mynter'
    won.textContent=fmt(f.total)
    await wait(590);if(!alive)return
    for(let id of previous)tiles[id].classList.add('sr-out')
    await wait(190);if(!alive)return
   }else if(f.free){await wait(340);if(!alive)return}
  }
  const before=bank.balance(),prize=result.payout,net=prize-cost,big=prize>=5*cost
  settle()
  won.textContent=fmt(prize)
  note.textContent=(big?'Stor gevinst　✦　':'')+(net>0?'Netto +'+fmt(net):net===0?'Innsatsen tilbake':'Netto −'+fmt(-net))+' mynter'
  if(result.freeSpins||big||auto===1)auto=0
  else if(auto)auto--
  if(net>0){
   sound(big?'big':'win');particles(big?34:prize>=cost*2?16:6)
   if(big)shell.classList.add('sr-big')
   let steps=big?32:9
   for(let j=1;j<=steps;j++){
    coins.textContent=fmt(before+Math.round(prize*j/steps));await wait(33);if(!alive)return
   }
   shell.classList.remove('sr-big')
  }
  await wait(auto?580:155);if(!alive)return
  playing=false;update()
  if(auto&&!document.hidden)void run()
  else stop()
 }
 function act(key){
  if(!alive)return
  if(key==='exit'){fx('exit');return}
  if(root.inert)return
  if(key==='sound'){
   muted=!muted;btn('sound').textContent=muted?'∅':'♫'
   btn('sound').setAttribute('aria-pressed',String(!muted));sound(muted?'muted':'unmuted');return
  }
  if(key==='auto'&&auto){stop();return}
  if(playing)return
  if(!popup.hidden){
   if(key==='back'){popup.hidden=true;btn('spin').focus()}
   if(['run3','run5','run10'].includes(key)){auto=Number(key.slice(3));popup.hidden=true;void run()}
   return
  }
  if(key==='spin')void run()
  if(key==='minus'||key==='plus'){stake=Math.min(bets.length-1,Math.max(0,stake+(key==='plus'?1:-1)));update()}
  if(key==='info')info()
  if(key==='auto')autoMenu()
 }
 root.addEventListener('click',e=>{let b=e.target.closest('button[data-act]');if(b&&!b.disabled)act(b.dataset.act)},opts)
 window.addEventListener('keydown',e=>{
  const key={Escape:popup.hidden?'exit':'back',Space:'spin',ArrowLeft:'minus',ArrowRight:'plus'}[e.code]
  if(key&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)act(key)}
 },{...opts,capture:true})
 const refresh=()=>{if(!playing)update()}
 window.addEventListener('harbor-wallet',refresh,opts)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},opts)
 window.addEventListener('blur',stop,opts)
 window.addEventListener('pagehide',()=>{stop();settle()},opts)
 note.textContent='5 like hvor som helst　·　3 bonusmerker gir frispinn'
 won.textContent='0';mult.textContent='1×';update()
 return ()=>{
  if(!alive)return
  alive=false;events.abort();clearTimeout(timer);wake();settle()
  if(muted)sound('unmuted')
  shell.remove()
 }
}
