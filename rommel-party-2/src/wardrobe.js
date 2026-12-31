import {myLook,CHAR,CHARS,colors} from './chars.js';
import {THREE as T,Toon} from './gfx.js';
import {screen,esc,savePortrait} from './ui.js';

export function wardrobe(back){
 const api=window.S2A;
 const owner=()=>api?.user&&!api.isGuest()?api.user.id:null;
 const user=owner(),v=(myLook()||'rp00210').slice(2).split('').map(Number);
 const code=()=>'rp'+v.join('');
 const fields=['Figur','Dress','Detaljer','Hodeplagg','Briller'];
 const palette=['Midnatt','Vinrød','Smaragd','Fiolett','Gull','Elfenben'];
 const choices=[CHARS.slice(0,8).map(c=>c.name),palette,palette,['Ingen','Flosshatt','Krone','Caps','Hodetelefoner'],['Ingen','Solbriller']];
 const root=screen(`<h2>Garderoben</h2><div class="atelier"><div><canvas aria-label="3D-figur"></canvas><label>Roter <input aria-label="Roter" type="range" min="-180" max="180" value="-14"></label></div><div>
 ${fields.map((field,i)=>'<fieldset><legend>'+field+'</legend>'+choices[i].map((n,j)=>'<button aria-label="'+n+'" title="'+n+'" data-i="'+i+'" data-j="'+j+'" '+(i===1||i===2?'style="background:'+colors[j]+'"':'')+'>'+(i===1||i===2?'':n)+'</button>').join('')+'</fieldset>').join('')}
 </div></div><p role="status"></p><div class="row"><button class="btn" id="cancel">Tilbake</button><button class="btn big" id="wear">Lagre og bruk</button></div>`,'wide');
 const canvas=root.querySelector('canvas'),status=root.querySelector('[role=status]'),save=root.querySelector('#wear');
 status.textContent=user?'Lagrer på spillkontoen til '+api.username:'Gjest · lagres på denne enheten. Logg inn med Google for synkronisering.';
 const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true});r.setSize(560,560,false);r.toneMapping=T.ACESFilmicToneMapping;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,50);
 cam.position.set(0,1.48,5.45);cam.lookAt(0,1.21,0);
 scene.add(new T.HemisphereLight(0xfff7ea,0x858bb1,1.75));
 const key=new T.DirectionalLight(0xffedd9,2);key.position.set(3,4,4);scene.add(key);
 let toon;
 const input=root.querySelector('input');
 function refresh(){
  if(toon)scene.remove(toon.root);
  toon=new Toon(0,1,code());scene.add(toon.root);
  root.querySelectorAll('[data-i]').forEach(b=>b.setAttribute('aria-pressed',v[b.dataset.i]===+b.dataset.j));
 }
 refresh();
 root.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{v[b.dataset.i]=+b.dataset.j;refresh()});
 function draw(){
  if(!canvas.isConnected){r.dispose();r.forceContextLoss();return}
  toon.root.rotation.y=input.value*Math.PI/180;toon.update(.016);r.render(scene,cam);requestAnimationFrame(draw);
 }
 draw();
 root.querySelector('#cancel').onclick=back;
 save.onclick=async()=>{
  if(owner()!==user||api&&!api.ready){status.textContent='Kontoen har endret seg. Åpne garderoben på nytt.';return}
  save.disabled=true;const id=code();
  try{
   toon.root.rotation.y=-.22;r.render(scene,cam);const image=canvas.toDataURL();
   if(user){
    const result=await api.sb.auth.updateUser({data:{rommelLook:id}});
    if(result.error||result.data.user?.id!==user||result.data.user.user_metadata?.rommelLook!==id||owner()!==user)throw Error();
    api.user=result.data.user;
   }else localStorage.setItem('rp2-guest-look',id);
   savePortrait(id,image);
   if(canvas.isConnected)status.textContent=user?'Lagret på spillkontoen. Figuren brukes i neste spill.':'Lagret på denne enheten.';
  }catch{status.textContent='Kunne ikke lagre. Sjekk innloggingen og prøv igjen.'}
  finally{save.disabled=false}
 };
}
