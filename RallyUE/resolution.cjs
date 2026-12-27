const fs=require('fs'),z=require('zlib');
process.chdir(__dirname+'/WebBuild/Wasm');
function patch(file,fn){
 let s=fs.readFileSync(file,'utf8');
 if(!s.includes('rallyPixels'))s=fn(s);
 if(!s.includes('rallyPixels'))throw Error('Ukjent UE-mal: '+file);
 fs.writeFileSync(file,s);
 fs.writeFileSync(file+'.br',z.brotliCompressSync(Buffer.from(s),{params:{[z.constants.BROTLI_PARAM_QUALITY]:5}}));
}
patch('wasm-loader.js',s=>s.replace('  let manifest = [];',`
  const rallyPixels = Number(new URLSearchParams(location.search).get('rallyPixels'));
  if([720,1080,1440,2160].includes(rallyPixels)){
    canvas.width=rallyPixels*16/9;
    canvas.height=rallyPixels;
    dpr=sceneDpr;
  }
  let manifest = [];`).replace("'-windowed', '-ForceRes'","'-windowed', '-ForceRes', ...(rallyPixels ? ['-WebScreenPercentage=100'] : [])"));
patch('index.html',s=>s.replace('name="ue-sw-isolation" content="0"','name="ue-sw-isolation" content="1"').replace('</body>',`
<div id="rallyPixelsBar" style="position:fixed;bottom:8px;right:12px;z-index:99999;background:#091a29ed;color:#71f5d9;font:14px system-ui;padding:6px 10px;border-radius:7px">
<label>Oppløsning <select id="rallyPixels" style="font:inherit;background:#10283b;color:white;border:none;padding:4px">
<option value="">Automatisk</option><option value="720">1280 × 720</option><option value="1080">1920 × 1080</option><option value="1440">2560 × 1440</option><option value="2160">3840 × 2160</option></select></label></div>
<script>
(()=>{
 const url=new URL(location.href), sel=document.getElementById('rallyPixels'),bar=document.getElementById('rallyPixelsBar');
 const prev=url.searchParams.get('rallyPixels')||'';
 sel.value=prev;
 document.addEventListener('pointerlockchange',()=>bar.hidden=!!document.pointerLockElement);
 sel.onchange=()=>{
 if(!confirm('Spillet lastes på nytt, og en pågående kamp avbrytes. Fortsette?')){sel.value=prev;return}
 if(sel.value)url.searchParams.set('rallyPixels',sel.value);else url.searchParams.delete('rallyPixels');
 location.assign(url.href);
 };
})();
</script></body>`));
