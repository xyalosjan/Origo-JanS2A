import {NodeIO} from '@gltf-transform/core';
import {KHRDracoMeshCompression,KHRMaterialsEmissiveStrength} from '@gltf-transform/extensions';
import {draco} from '@gltf-transform/functions';
import codec from 'draco3dgltf';
const io=new NodeIO().registerExtensions([KHRDracoMeshCompression,KHRMaterialsEmissiveStrength]).registerDependencies({'draco3d.encoder':await codec.createEncoderModule({}),'draco3d.decoder':await codec.createDecoderModule({})});
const doc=await io.read('public/slot.glb');
await doc.transform(draco({method:'edgebreaker',quantizePosition:15}));
await io.write('public/sol.glb',doc);
const verify=(await io.read('public/sol.glb')).getRoot()
console.log(verify.listMeshes().reduce((n,m)=>n+m.listPrimitives().reduce((a,p)=>a+p.getIndices().getCount()/3,0),0),'triangles',verify.listNodes().map(n=>n.getName()).slice(0,18),verify.listMaterials().map(m=>m.getName()))
