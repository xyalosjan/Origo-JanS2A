(function(){
if(typeof scene==='undefined')return;
scene.children.slice().forEach(function(o){
 if(!o.isSprite)return;
 var p=o.position;
 if(Math.abs(p.x-2.4)<.01&&Math.abs(p.y-2.7)<.01&&Math.abs(p.z-.9)<.01)scene.remove(o);
 if(Math.abs(p.x-2.1)<.01&&Math.abs(p.y-2.05)<.01&&Math.abs(p.z-2.0)<.01)p.set(2.1,1.15,2.0);
});
function wide(text,color,w){
 var c=document.createElement('canvas');c.width=512;c.height=64;
 var g=c.getContext('2d');g.font='bold 34px Courier New';g.textAlign='center';g.lineWidth=6;g.strokeStyle='#000';
 g.strokeText(text,256,44);g.fillStyle=color;g.fillText(text,256,44);
 var t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.colorSpace=THREE.SRGBColorSpace;
 var s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,fog:false}));
 s.scale.set(w,w*64/512,1);scene.add(s);return s;
}
wide('IKKE SVAR ETTER 666','#b02a1a',2.4).position.set(2.4,2.7,.9);

var _db=window.drawBoards;
window.drawBoards=function(){
 _db();
 var jp=(st&&st.jp)||1,g=patB.c.getContext('2d');
 g.fillStyle='#0c0a08';g.fillRect(6,136,148,20);
 g.textAlign='center';g.font='bold 12px Courier New';
 g.fillStyle=jp>1?'#ffd24a':'#8a7a60';
 g.fillText('JACKPOT '+jp+'x (x'+(10*jp)+')',80,150);
 patB.t.needsUpdate=true;
};
window.drawBoards();
})();
