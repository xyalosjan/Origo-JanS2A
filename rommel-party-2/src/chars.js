export const CHARS=[
 ...['Rusk','Vesla','Birk','Miso','Pip','Knekten','Luna','Turbo'].map((name,mask)=>({name,mask,id:'club'+mask})),
  ...['Gullrusk','Rosevesla','Isbirk','Nattmiso','Solpip','Disco','Stjerneluna','Kobber'].map((name,mask)=>({mask,name,id:'vip'+mask,unlock:1+Math.floor(mask/2)}))
];
export const CHAR=Object.fromEntries(CHARS.map(c=>[c.id,c]));
