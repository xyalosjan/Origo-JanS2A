// Havlykta. Bets and payouts are integer, non-redeemable game coins.
const sessions = new WeakMap()
const tables = {slots:'Automat', blackjack:'Blackjack', poker:'Poker'}
const ranks = ['2','3','4','5','6','7','8','9','10','J','Q','K','A']
const suits = ['♠','♥','♦','♣']
const prizes = [
  ['Ingen gevinst',0],['Knektpar eller bedre',1],['To par',2],['Tre like',3],
  ['Straight',4],['Flush',6],['Fullt hus',9],['Fire like',25],
  ['Straight flush',50],['Royal flush',250]
]
const symbols = [
  ['Bølge',5,'#55cbbf','M4 20 Q11 12 20 20 T36 20 M4 28 Q11 20 20 28 T36 28'],
  ['Fjell',8,'#82acf4','M4 31 L16 10 L29 31 Z M23 19 L28 13 L37 31 H29 M12 18 L16 20 L20 18'],
  ['Anker',12,'#f4b563','M20 14 A5 5 0 1 0 19.99 14 V34 M11 18 H29 M5 24 Q20 44 35 24 M4 29 L5 23 L11 25 M36 29 L35 23 L29 25'],
  ['Seil',18,'#ff9380','M20 5 V24 H6 Z M25 11 V24 H34 Z M5 29 H35 L29 35 H11 Z'],
  ['Krystall',24,'#d0a0ef','M4 15 L12 6 H28 L36 15 L20 35 Z M4 15 H36 M20 35 L13 15 L20 6 L27 15 Z'],
  ['Stjerne',45,'#ffe68d','M20 3 L24 15 L37 15 L27 23 L31 36 L20 28 L9 36 L13 23 L3 15 L16 15 Z']
]

function nextCard(deck){
  return deck.splice(Math.floor(Math.random()*deck.length),1)[0]
}
function points(hand){
  let total=0,aces=0
  for(const c of hand){
    const v=c%13
    if(v===12) aces++
    total+=v===12?11:Math.min(v+2,10)
  }
  while(total>21 && aces-->0) total-=10
  return total
}
function pokerRank(hand){
  const values=hand.map(c=>c%13).sort((a,b)=>a-b)
  const flush=hand.every(c=>Math.floor(c/13)===Math.floor(hand[0]/13))
  const groups=new Map()
  for(const v of values) groups.set(v,(groups.get(v)||0)+1)
  const straight=groups.size===5 && (values[4]-values[0]===4 || values.join()==='0,1,2,3,12')
  const counts=[...groups.values()]
  if(straight && flush) return values[0]===8?9:8
  if(counts.includes(4)) return 7
  if(counts.includes(3)) return counts.includes(2)?6:3
  if(flush) return 5
  if(straight) return 4
  if(groups.size===3) return 2
  return [...groups].some(([v,n])=>v>=9 && n===2)?1:0
}
function reelPrize([a,b,c]){
  return a===b && b===c?symbols[a][1]:Number(a===b || b===c || c===a)
}

const style=`<style>
.hav {font:14px system-ui;color:#ffefce}
.hav button {font:600 14px system-ui;padding:10px 8px;line-height:1.2}
.hav button:disabled{cursor:default;opacity:.5}
.hav nav,.hav .moves,.hav .stake,.hav .hand,.hav .reels{display:flex;align-items:center;justify-content:center;gap:6px}
.hav nav button,.hav .moves button{flex:1}
.hav nav button[aria-pressed=true],.hav .primary,.hav .stake button[aria-pressed=true]{background:linear-gradient(#ffdfa1,#eab269);border-color:#ffdfa1;color:#24170c}
.hav .felt{margin:12px 0;padding:14px 10px 12px;background:radial-gradient(ellipse at 48% 0%,#235957,#114042 55%,#092a32);border:3px double #ce9c60;border-radius:18px;text-align:center;box-shadow:inset 0 0 22px #001d2a99}
.hav .cash{display:flex;align-items:center;justify-content:space-between;color:#ffda91;margin-bottom:14px}
.hav .cash b{font:700 17px system-ui}
.hav .hand {margin:8px 0 12px;min-height:74px;gap:clamp(3px,1vw,7px)}
.hav .hand .card{flex:0 1 59px;min-width:0;aspect-ratio:.69;display:grid;place-content:center;line-height:1.05;font:700 clamp(15px,4.8vw,23px) Georgia;background:linear-gradient(158deg,#fffdf3,#f0dcba);border:2px solid #fff5db;border-radius:7px;color:#172a41;box-shadow:0 4px 6px #001b2c66;padding:0;transition:transform .16s}
.hav .hand .card.red{color:#b5393c}
.hav .hand .back{background:repeating-linear-gradient(45deg,#253553 0 4px,#394765 4px 6px);color:#ffd483;border-color:#ddbc81}
.hav .hand .card[aria-pressed=true]{transform:translateY(-7px);box-shadow:0 0 0 3px #68f3d7,0 6px 0 #147775}
.hav .hand button.card:hover{border-color:#7fffd8}
.hav .deal{animation:hcDeal .32s both;animation-delay:calc(var(--i)*50ms)}
@keyframes hcDeal{from{opacity:0;transform:translate(13px,-12px) rotate(7deg)}}
.hav .reels{padding:10px 6px;background:#0b1b28;border:2px solid #b78249;border-radius:14px;margin:8px auto 14px;width:min(100%,318px)}
.hav .reel{flex:1;overflow:hidden;border-radius:8px;background:linear-gradient(#172036,#303554 45%,#172036);height:98px;box-shadow:inset 0 0 10px #0009}
.hav .icon{height:98px;display:grid;place-items:center}
.hav svg{width:75%;height:76px;filter:drop-shadow(0 0 7px currentColor)}
.hav .strip{transform:translateY(-784px)}
.hav .spin{animation:hcSpin var(--duration) cubic-bezier(.2,.53,.3,1.05)}
@keyframes hcSpin{from{transform:translateY(0)}to{transform:translateY(-784px)}}
.hav .moves{margin-top:10px}
.hav .stake{justify-content:space-between}
.hav .stake button{flex:1;max-width:70px;padding:8px 2px}
.hav .status{min-height:36px;display:grid;align-content:center;margin-top:8px;color:#fff7e5}
.hav .status.win{color:#8bffe0;font-weight:700}
.hav details{margin-top:12px;line-height:1.55;color:#ddd6c8;font-size:13px}
.hav summary{cursor:pointer;color:#ffd58a;font-weight:600}
.hav .odds{display:grid;grid-template-columns:1fr auto;gap:1px 10px;margin:7px 0}
.hav .caption{font-size:12px;color:#bcd6d6;margin-top:10px}
@media(prefers-reduced-motion:reduce){.hav .spin,.hav .deal{animation:none}}
</style>`

function icon(i){
  const [name,,color,path]=symbols[i]
  return `<div class="icon"><svg viewBox="0 0 40 40" role="img" aria-label="${name}" style="color:${color}" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${path}"/></svg></div>`
}
function card(c,i,clickable,held,deal){
  const suit=Math.floor(c/13),red=suit===1||suit===2
  const tag=clickable?'button':'span'
  return `<${tag} class="card ${red?'red':''} ${c===null?'back':''} ${deal?'deal':''}" style="--i:${i}" ${clickable?`data-keep="${i}" aria-pressed="${held}"`:''}>${c===null?'✦':ranks[c%13]+'<br>'+suits[suit]}</${tag}>`
}

export function casino(root,bank,initial='slots'){
  let s=sessions.get(bank)
  if(!s){s={bet:2};sessions.set(bank,s)}
  if(!s.active && !s.spinning) reset(Object.hasOwn(tables,initial)?initial:'slots')
  const host=document.createElement('section')
  host.className='hav'
  root.replaceChildren(host)
  s.host=host
  function reset(mode){
    Object.assign(s,{mode,active:false,hand:[],house:[],kept:new Set(),result:'',reels:[2,3,5],paid:0})
  }
  function finish(label,payout){
    if(!s.active)return
    s.active=false
    s.result=label
    s.paid=payout
    bank.earn(payout,payout>s.cost?3:1)
  }
  function start(){
    if(!bank.pay(s.bet))return
    reset(s.mode)
    s.active=true
    s.cost=s.bet
    if(s.mode==='slots'){
      s.reels=s.reels.map(()=>Math.floor(Math.random()*symbols.length))
      const multi=reelPrize(s.reels)
      // Settle immediately. The timeout only reveals the already settled result.
      s.spinning=true
      finish(multi>1?'Tre like':multi?'To like':'Ingen treff',multi*s.bet)
      s.timer=setTimeout(()=>{s.spinning=false;s.redraw?.()},1120)
      return
    }
    s.deck=Array.from({length:52},(_,i)=>i)
    const deal=()=>nextCard(s.deck)
    if(s.mode==='poker'){s.hand=Array.from({length:5},deal);return}
    s.hand=[deal(),deal()]
    s.house=[deal(),deal()]
    const natural=points(s.hand)===21,dealer=points(s.house)===21
    if(natural && dealer)finish('Begge har blackjack',s.bet)
    else if(natural)finish('Blackjack',s.bet*5/2)
    else if(dealer)finish('Giveren har blackjack',0)
  }
  function stand(){
    const own=points(s.hand)
    if(own>21)return finish('Over 21',0)
    while(points(s.house)<17)s.house.push(nextCard(s.deck))
    const other=points(s.house)
    if(own===other)finish('Uavgjort',s.cost)
    else if(other>21||own>other)finish('Du vant',2*s.cost)
    else finish('Giveren vant',0)
  }
  function action(key){
    if(s.host!==host||!host.isConnected||s.spinning)return
    if(!s.active){
      if(Object.hasOwn(tables,key))reset(key)
      else if(key==='start')start()
      else if([2,10,20,50].includes(+key)){s.bet=+key;reset(s.mode)}
    }else if(s.mode==='poker'&&key==='draw'){
      s.hand=s.hand.map((c,i)=>s.kept.has(i)?c:nextCard(s.deck))
      const [title,multi]=prizes[pokerRank(s.hand)]
      finish(title,multi*s.cost)
    }else if(s.mode==='blackjack'){
      if(key==='stand')stand()
      if(key==='double'&&s.hand.length===2&&bank.pay(s.bet)){
        s.cost*=2
        s.hand.push(nextCard(s.deck))
        stand()
      }
      if(key==='hit'){
        s.hand.push(nextCard(s.deck))
        if(points(s.hand)>=21)stand()
      }
    }
    render(true)
  }
  function render(deal=false){
    const {mode,bet,active,hand,house,kept,spinning}=s
    const busy=active||spinning,slots=mode==='slots',poker=mode==='poker'
    const disabled=condition=>condition?'disabled':''
    const button=(key,title,locked=false,highlight=false)=>`<button data-action="${key}" ${disabled(locked)} class="${highlight?'primary':''}">${title}</button>`
    const choice=(key,title,pressed)=>`<button data-action="${key}" aria-pressed="${pressed}" ${disabled(busy)}>${title}</button>`
    let area='',moves='',rules='',status='',odds=[]
    if(slots){
      area='<small>Havets skatter</small><div class="reels">'+s.reels.map((v,i)=>
        '<div class="reel">'+(spinning?`<div class="strip spin" style="--duration:${730+i*175}ms">${Array.from({length:8},(_,j)=>icon((i+j)%6)).join('')}${icon(v)}</div>`:icon(v))+'</div>').join('')+'</div>'
      status=spinning?'Hjulene snurrer …':'To like gir innsatsen tilbake. Tre like gir gevinst.'
      rules='Tre hjul med seks like sannsynlige symboler. To like betaler 1×. Tre like betaler etter tabellen.'
      odds=symbols
    }else if(poker){
      const cards=hand.length?hand:Array(5).fill(null)
      area='<small>Femkortspoker</small><div class="hand">'+cards.map((c,i)=>card(c,i,active,kept.has(i),deal)).join('')+'</div>'
      status=active?'Trykk på kortene du vil beholde.':'Få minst et par i knekt, dame, konge eller ess.'
      if(active)moves=button('draw',kept.size===5?'Behold alle':'Bytt '+(5-kept.size)+' kort',false,true)
      rules='Du får fem kort og kan bytte én gang. Markerte kort beholdes. Høyeste kombinasjon betales.'
      odds=prizes.slice(1)
    }else{
      const other=active?[house[0],null]:house
      const line=(label,cards)=>`<small>${label} ${cards.length?' · '+points(cards.filter(c=>c!==null)):''}</small><div class="hand">${(cards.length?cards:[null,null]).map((c,i)=>card(c,i,false,false,deal)).join('')}</div>`
      area=line('Giver',other)+line('Du',hand)
      status=active?'Trekk et kort eller stå på hånden din.':'Slå giveren uten å gå over 21.'
      if(active)moves=button('hit','Trekk',false,true)+button('stand','Stå')+button('double','Doble',hand.length!==2||bank.balance()<bet)
      rules='Ess teller 1 eller 11. Giveren står på 17, også med ess. Ved dobling betaler du én ekstra innsats og får ett kort. Blackjack på de to første kortene betaler 2,5×, vanlig seier 2× og uavgjort 1×. Ingen splitting.'
    }
    if(!busy){
      moves=button('start',(slots?'Spinn':'Del ut')+' · '+bet+' mynter',bank.balance()<bet,true)
      if(s.result)status=s.result+' · '+(s.paid>s.cost?'+':'')+(s.paid-s.cost)+' mynter'
    }
    const opened=host.querySelector('details')?.open
    host.innerHTML=style+`
      <nav>${Object.entries(tables).map(([id,title])=>choice(id,title,mode===id)).join('')}</nav>
      <div class="felt">
        <div class="cash"><small>Havlykta</small><b>◉ ${spinning?'…':bank.balance()} mynter</b></div>
        ${area}
        <div role="status" class="status ${s.paid>s.cost&&!spinning?'win':''}">${status}</div>
        <div class="moves">${moves}</div>
      </div>
      <div class="stake">Innsats ${[2,10,20,50].map(n=>choice(n,n,n===bet)).join('')}</div>
      <div class="caption">${!busy&&bank.balance()<bet?'For få mynter. Velg lavere innsats eller selg fisk på markedet.':active?'Hånden venter her hvis du går ut.':'Kun spillmynter uten pengeverdi.'}</div>
      <details ${opened?'open':''}><summary>Regler og utbetalinger</summary>${rules}
      <div class="odds">${odds.map(([n,m])=>`<span>${n}</span><strong>${m}×</strong>`).join('')}</div>Utbetalinger inkluderer innsatsen. Resultatet viser netto endring.</details>`
  }
  host.onclick=e=>{
    const b=e.target.closest('button')
    if(!b||b.disabled||!host.contains(b)||s.host!==host||!host.isConnected)return
    if(b.dataset.keep!==undefined&&s.active&&s.mode==='poker'){
      const i=+b.dataset.keep
      if(s.kept.has(i))s.kept.delete(i)
      else s.kept.add(i)
      b.setAttribute('aria-pressed',String(s.kept.has(i)))
      host.querySelector('[data-action=draw]').textContent=s.kept.size===5?'Behold alle':'Bytt '+(5-s.kept.size)+' kort'
    }else action(b.dataset.action)
  }
  s.redraw=()=>{if(host.isConnected)render()}
  render()
}
