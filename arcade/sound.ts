// Short original mechanical noises; no music or fetched audio.
export function sound(){
 let ctx:AudioContext|undefined, muted=false
 return (kind:string)=>{
  if(kind==='muted'){muted=true;return}
  if(kind==='unmuted'){muted=false;return}
  if(muted||!window.AudioContext)return
  ctx??=new AudioContext()
  if(ctx.state==='suspended')void ctx.resume().catch(()=>{})
  const audio=ctx
  function tap(f:number,len:number,vol:number,delay=0,noise=false){
   const start=audio.currentTime+delay,g=audio.createGain()
   g.connect(audio.destination);g.gain.setValueAtTime(.0001,start)
   g.gain.exponentialRampToValueAtTime(vol,start+.008)
   g.gain.exponentialRampToValueAtTime(.0001,start+len)
   if(noise){
    const n=audio.createBufferSource(),buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*len),audio.sampleRate),a=buf.getChannelData(0)
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
    const filter=audio.createBiquadFilter();filter.frequency.value=f;filter.type='bandpass'
    n.buffer=buf;n.connect(filter);filter.connect(g);n.start(start)
   }else{
    const osc=audio.createOscillator();osc.frequency.setValueAtTime(f,start);osc.frequency.exponentialRampToValueAtTime(.77*f,start+len)
    osc.connect(g);osc.start(start);osc.stop(start+len)
   }
  }
  if(kind==='seat'){tap(450,.41,.15,0,true);tap(92,.14,.06,.27)}
  if(kind==='spin'){tap(105,.15,.09);tap(1850,.31,.045,.02,true)}
  if(kind==='stop'){tap(171,.078,.07);tap(1200,.055,.05,0,true)}
  if(['win','bonus','big'].includes(kind))for(let i=0;i<(kind==='big'?11:kind==='bonus'?6:2);i++){tap(1630+Math.random()*700,.09,.017,i*.064);tap(4500,.042,.025,i*.064,true)}
 }
}
