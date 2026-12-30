// Playable characters. "toy" = own Blender models, "hero" = the owner's Hyper3D characters (rigged, animated).
export const CHARS=[
 ...['Rusk','Vesla','Birk','Miso','Pip','Knekten','Luna','Turbo'].map((name,mask)=>({name,mask,id:'club'+mask})),
  {id:'toy0',name:'Toppluen',hat:0},{id:'toy1',name:'Vikingen',hat:1},{id:'toy2',name:'Flosshatten',hat:2},{id:'toy3',name:'Kongen',hat:3},
  {id:'toy4',name:'Frosken',hat:4},{id:'toy5',name:'Trollmannen',hat:5},{id:'toy6',name:'Cowboyen',hat:6},{id:'toy7',name:'Sløyfa',hat:7},
  {id:'engi',name:'Anleggsgubben',file:'engi'},{id:'redcoat',name:'Admiralinna',file:'redcoat'},{id:'adventurer',name:'Oppdageren',file:'adventurer'},
  {id:'bandit',name:'Banditten',file:'bandit'},{id:'captain',name:'Kapteinen',file:'captain'},{id:'chaos',name:'Villbassen',file:'chaos'},
  {id:'merc',name:'Ninjaen',file:'merc'},{id:'bounty',name:'Jegeren',file:'bounty'},
  ...['Gullrusk','Rosevesla','Isbirk','Nattmiso','Solpip','Disco','Stjerneluna','Kobber'].map((name,mask)=>({mask,name,id:'vip'+mask,unlock:1+Math.floor(mask/2)}))
];
export const CHAR=Object.fromEntries(CHARS.map(c=>[c.id,c]));
