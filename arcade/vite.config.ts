import {defineConfig} from 'vite'
export default defineConfig(({mode})=>({
 plugins:[{name:'local-entry',transformIndexHtml:{order:'pre',handler:html=>html.replace('./standalone.js','./main.ts').replace('<link rel="stylesheet" href="./display.css">','')}}],
 base:'./',build:mode==='integration'?{
  target:'es2022',outDir:'integration',copyPublicDir:false,lib:{entry:'room.ts',formats:['es'],fileName:()=> 'room.js',cssFileName:'display'},
  rollupOptions:{external:['three'],output:{paths:{three:'../rommel-party-2/vendor/three.module.js'}}}
 }:{target:'es2022'}
}))
