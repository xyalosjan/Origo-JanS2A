const ranks = ['2','3','4','5','6','7','8','9','10','J','Q','K','A']
const suits = ['♠','♥','♦','♣']
const prizes = [
  ['Ingen gevinst',0],['Knektpar eller bedre',1],['To par',2],['Tre like',3],
  ['Straight',4],['Flush',6],['Fullt hus',9],['Fire like',25],
  ['Straight flush',50],['Royal flush',250]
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

export function cards(api,poker){
 const {T,root,box,print,hit,pay,settle,status,bank}=api,green='#093c3d',brass='#e1ae58'
 let deck=[],hand=[],house=[],stake=0,busy=0,playing=false,kept=new Set(),cards=[],buttons=[],time=0,turned=false,queued=null
 const text=(s,x,y,z,w,h,bg=green,fg='#ffe8ac')=>{let a=print(root,s,x,y,z,w,h,bg,fg);a.rotation.x=-Math.PI/2;return a}
 text(poker?'HAVLYKTA    ♦    FEMKORT':'HAVLYKTA    ♠    21',0,.008,-.735,1.8,.139)
 if(poker){
  const payouts=['J+   1×','2 PAR   2×','TRISS   3×','STRAIGHT   4×','FLUSH   6×','HUS   9×','FIRE   25×','STR. FLUSH   50×','ROYAL   250×']
  payouts.forEach((v,i)=>text(v,(i%3-1)*.83,.009,-.56+Math.floor(i/3)*.114,.79,.102,'#17434a','#ffd891'))
 }else text('BLACKJACK 3:2     •     GIVER STÅR PÅ 17',0,.009,-.11,1.7,.11)
 // Deck in a brass shoe.
 for(let i=0;i<7;i++)box(root,i%2?0xb9996a:0xffefd8,1.42,.022+i*.018,-.53,.31,.018,.43)
 text('✦',1.42,.141,-.53,.294,.41,'#32264b')
 for(let i=0;i<2;i++)box(root,brass,1.42+(i?1:-1)*.17,.09,-.53,.024,.16,.44)
 const faceCache=new Map()
 function face(value){
  if(faceCache.has(value))return faceCache.get(value)
  const c=document.createElement('canvas');c.width=256;c.height=364;const g=c.getContext('2d')
  g.fillStyle='#fffae8';g.fillRect(0,0,256,364)
  if(value<0){
    g.fillStyle='#172f51';g.fillRect(8,8,240,348);g.strokeStyle='#cd9c5f';g.lineWidth=3;g.strokeRect(15,15,226,334)
    g.fillStyle='#f0bd76';g.font='40px Georgia';g.textAlign='center'
    for(let j=0;j<6;j++)for(let i=0;i<4;i++)g.fillText('✦',50+i*52,62+j*52)
  }else{
   const s=Math.floor(value/13),r=ranks[value%13]
   g.fillStyle=s===1||s===2?'#b42236':'#17243c';g.textAlign='center'
   for(let i=0;i<2;i++){g.font='bold 64px Georgia';g.fillText(r,45,62);g.font='52px Georgia';g.fillText(suits[s],45,116);g.translate(256,364);g.rotate(Math.PI)}
   g.font='bold 129px Georgia';g.fillText(suits[s],128,222)
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  let m=new T.MeshBasicMaterial({map,toneMapped:false});faceCache.set(value,m);return m
 }
 const plane=new T.PlaneGeometry(.287,.396)
 function make(i,dealer){
  const o=new T.Group();root.add(o)
  const base=box(o,0xf8dfba,0,0,0,.295,.013,.404)
  let front=new T.Mesh(plane,face(0)),back=new T.Mesh(plane,face(-1))
  front.rotation.x=-Math.PI/2;back.rotation.x=Math.PI/2;front.position.y=.007;back.position.y=-.007;o.add(front,back)
  const band=box(o,0x46ebb3,0,.001,0,.318,.009,.433);band.visible=false
  let a={o,front,band,i,dealer,at:-1,flip:0};cards.push(a)
  if(poker&&!dealer)for(let m of [base,front,back])hit(m,()=>{
   if(!playing||time<busy)return
   if(kept.has(i))kept.delete(i);else kept.add(i)
   status('Holder '+kept.size+' kort  ·  Velg kort og trekk')
  })
  o.visible=false;return a
 }
 function deal(changed=()=>true){
  let count=0
  for(let [dealer,row] of [[true,house],[false,hand]]){
   row.forEach((v,i)=>{
    let a=cards.find(a=>a.i===i&&a.dealer===dealer)||make(i,dealer)
    if(!changed(i,dealer))return
    a.front.material=face(v);a.at=time+.09*count++;a.flip=Math.PI;a.o.visible=false
   })
  }
  busy=time+.47+count*.09
 }
 function button(x,label,fn,c){
  let b=box(root,c,x,.045,.481,.68,.072,.196)
  let mark=text(label,x,.084,.481,.65,.174,c,'#fff3d0')
  let a={b,mark,at:-1};buttons.push(a)
  for(let target of [b,mark])hit(target,()=>{if(time>=busy){a.at=time;fn()}})
  return a
 }
 function show(){
  for(let [i,a] of buttons.entries())a.b.visible=a.mark.visible=playing?i>0:i===0
 }
 function finish(label,amount){
  turned=true;playing=false;queued={label,amount};show()
  busy=Math.max(time+.45,busy);status('Kortene snus …')
 }
 function stand(){
  const own=points(hand)
  if(own>21)return finish('Over 21',0)
  let n=house.length;while(points(house)<17)house.push(nextCard(deck))
  if(house.length>n)deal((i,d)=>d&&i>=n)
  const other=points(house),won=own>other||other>21
  finish(own+' mot '+other,own===other?stake:won?stake*2:0)
 }
 function start(){
  if(playing||time<busy)return
  stake=pay();if(!stake)return
  deck=Array.from({length:52},(_,i)=>i);kept.clear();turned=false;playing=true
  cards.forEach(a=>{a.o.visible=false;a.at=-1})
  hand=Array.from({length:poker?5:2},()=>nextCard(deck));house=poker?[]:[nextCard(deck),nextCard(deck)]
  deal();show()
  if(poker)return status('Trykk på kort du vil beholde  ·  Trekk resten')
  let n=points(hand)===21,d=points(house)===21
  if(n||d)finish(n&&d?'Begge 21':n?'Blackjack':'Giver har 21',n&&d?stake:n?stake*2.5:0)
  else status('Din hånd  '+points(hand)+'   ·   Trekk eller stå')
 }
 function draw(){
  if(!playing||time<busy)return
  if(poker){
   hand=hand.map((v,i)=>kept.has(i)?v:nextCard(deck));deal(i=>!kept.has(i))
   let [label,m]=prizes[pokerRank(hand)];kept.clear();finish(label,m*stake)
  }else{
   hand.push(nextCard(deck));deal((i,d)=>!d&&i===hand.length-1)
   if(points(hand)>=21)stand();else status('Din hånd  '+points(hand)+'   ·   Trekk eller stå')
  }
 }
 button(0,'DEL UT',start,'#8e3625')
 button(poker?0:-.75,poker?'BYTT KORT':'TREKK',draw,'#226466')
 if(!poker){
  button(0,'STÅ',stand,'#962934')
  button(.75,'DOBLE',()=>{if(hand.length!==2)return status('Doble kun på to kort')
   if(!bank.pay(stake))return status('Ikke nok mynter')
   stake*=2;hand.push(nextCard(deck));deal((i,d)=>!d&&i===2);stand()
  },'#80502b')
 }
 show()
 return {press(){playing?draw():start()},update(t,dt){
  time=t
  if(queued&&time>=busy){let {label,amount}=queued;queued=null;settle(amount,label)}
  for(let a of buttons){let y=.018*Math.sin(Math.min(1,(t-a.at)/.2)*Math.PI);a.b.position.y=.045-y;a.mark.position.y=.084-y}
  for(let {o,i,dealer,at,band} of cards){
   if(at<0||t<at)continue
   let row=dealer?house:hand,progress=Math.min(1,(t-at)/.46),u=1-(1-progress)**3
   let hold=kept.has(i),z=dealer?-.443:poker?.055:.139
   o.visible=true;band.visible=hold
   let x=(i-(row.length-1)/2)*Math.min(poker?.45:.332,2.22/Math.max(1,row.length-1))
   o.position.x=1.42+(x-1.42)*u;o.position.z=-.53+(z+.53)*u
   const target=dealer&&i===1&&!turned?Math.PI:0
   if(progress<1)o.rotation.z=Math.PI*(1-u)+target*u
   else o.rotation.z+=(target-o.rotation.z)*(1-Math.exp(-dt*12))
   let y=.025+i*.003+.32*Math.sin(progress*Math.PI)+.16*Math.sin(o.rotation.z)+(hold?.09:0)
   o.position.y=progress<1?y:o.position.y+(y-o.position.y)*(1-Math.exp(-dt*19))
  }
 }}
}
