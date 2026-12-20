// Pakker GLB-modeller uten synlig kvalitetstap: meshopt-komprimering (tapsfri), kvantisering av figurer, PNG -> WebP (q95).
// Bruk: node pack.mjs <innmappe> <utmappe>   (krever @gltf-transform/{core,extensions,functions}, meshoptimizer, sharp)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { quantize, meshopt, textureCompress } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs'; import path from 'path';
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const [inDir, outDir] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
const SKIP = new Set(['asa.glb']); // donor for animasjonene i tools/fit, beholdes uberørt
const CHAR = /^(r_|n_|w_)|^(soldier|bounty|corsair|nun|loader|huntress|adventurer|operative|arti|chaos|redcoat|commando|merc|engi|bandit|captain|mult|rex|acrid)\.glb$/;
let a = 0, b = 0;
for (const f of fs.readdirSync(inDir).filter(x => x.endsWith('.glb'))) {
  const src = path.join(inDir, f), dst = path.join(outDir, f);
  if (SKIP.has(f)) { fs.copyFileSync(src, dst); continue; }
  const d = await io.read(src), fns = [];
  const hasPng = d.getRoot().listTextures().some(t => t.getMimeType() === 'image/png');
  if (hasPng) fns.push(textureCompress({ encoder: sharp, targetFormat: 'webp', quality: 95, effort: 6 }));
  if (CHAR.test(f)) fns.push(quantize({ quantizePosition: 16, quantizeNormal: 10, quantizeTexcoord: 14, quantizeColor: 8, quantizeWeight: 14, quantizeGeneric: 12 }));
  fns.push(meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  await d.transform(...fns); await io.write(dst, d);
  const s0 = fs.statSync(src).size, s1 = fs.statSync(dst).size; a += s0; b += s1; console.log(f, (s0 / 1e6).toFixed(2), '->', (s1 / 1e6).toFixed(2));
}
console.log('sum', (a / 1e6).toFixed(1), '->', (b / 1e6).toFixed(1), 'MB');
