export const CHARS=[
 ...['Rusk','Vesla','Birk','Miso','Pip','Knekten','Luna','Turbo'].map((name,mask)=>({name,mask,id:'club'+mask})),
  ...['Gullrusk','Rosevesla','Isbirk','Nattmiso','Solpip','Disco','Stjerneluna','Kobber'].map((name,mask)=>({mask,name,id:'vip'+mask,unlock:1+Math.floor(mask/2)}))
];
const standard=Object.fromEntries(CHARS.map(c=>[c.id,c]));

export const tailored=id=>typeof id==='string'&&/^rp[0-7][0-5][0-5][0-4][01]$/.test(id);
export const CHAR=new Proxy(standard,{get(base,id){
 if(!tailored(id))return Object.hasOwn(base,id)?base[id]:undefined;
 const [mask,suit,tie,hat,glasses]=id.slice(2).split('').map(Number);
 return {id,name:CHARS[mask].name+' · Skreddersydd',mask,style:{suit,tie,hat,glasses}};
}});
export const colors=['#162137','#a42342','#068575','#8149b7','#f0af38','#efe5cc'];
export function myLook(){
 const api=window.S2A;
 if(api&&!api.ready)return null;
 let id=api?.user?.user_metadata?.rommelLook;
 if(!api?.user||api.isGuest())try{id=localStorage.getItem('rp2-guest-look')}catch{}
 return tailored(id)?id:null;
}
