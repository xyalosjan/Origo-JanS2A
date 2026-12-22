export function roll(rng=Math.random,sides=6){return 1+Math.floor(rng()*sides)}
export function animateDice(el,final,ms=700){
  return new Promise(res=>{
    const t0=performance.now();
    (function tick(){
      const t=performance.now()-t0;
      el.textContent='🎲 '+(t<ms?roll():final);
      t<ms?setTimeout(tick,70):res();
    })();
  });
}
