// Genererer src/data/landmarkDims.js: fotavtrykk (halve mål) og høyde per landemerke, brukt til plassering og kollisjon i simuleringen.
import * as THREE from 'three';
import { writeFileSync } from 'node:fs';
import { buildLandmark } from '../src/render/landmarks.js';
const keys = 'ribs nest pump tree mushroom colossus crystals arches mangrove ziggurat obelisk dish crash vents spire ship hatchery skytower circle church volcano bonegate rainbow bazaar lighthouse armillary shards ringgate orrery keep hall'.split(' ');
const out = {};
for (const k of keys) {
  const L = buildLandmark({ k }), bb = new THREE.Box3();
  for (const g of [L.stone, L.org, L.glow]) if (g) { g.computeBoundingBox(); bb.union(g.boundingBox); }
  const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
  out[k] = [+((bb.max.x - bb.min.x) / 2).toFixed(1), +((bb.max.z - bb.min.z) / 2).toFixed(1), +bb.max.y.toFixed(1), +cx.toFixed(1), +cz.toFixed(1)];
}
writeFileSync(new URL('../src/data/landmarkDims.js', import.meta.url), '// Generert av scripts/lmdims.mjs. [halv bredde x, halv dybde z, høyde, senter x, senter z]\nexport const LM_DIMS = ' + JSON.stringify(out) + ';\n');
console.log(out);
