import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createVfx } from '../src/render/vfx.js';

// Canvas stub: test actual scene transforms and colours without a WebGL context.
const ctx = new Proxy({}, {get: (_, key) => key === 'createRadialGradient' ? () => ({addColorStop(){}}) : () => {}});
globalThis.document = {createElement: () => ({getContext: () => ctx})};
let seed = 17;
Math.random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
const scene = new THREE.Scene();
const fx = createVfx(scene, new THREE.PerspectiveCamera(), () => 2);
const sprites = scene.children.find(m => m.isInstancedMesh);
const G = {p:{}};
const materials = new Set(), times = [];
function frame(dt) { fx.begin(); fx.update(dt, G, 0); fx.end(); }
let checksum = 0;
for (let wave = 0; wave < 100; wave++) {
  const start = performance.now();
  for (let j = 0; j < 32; j++) {
    fx.ring(j, wave, 3, wave % 2 ? '#ff0000' : '#00ff00', .4, {disc: wave % 2, y: wave % 2 ? 6 : undefined, grow: wave % 2});
    // Three.js UUIDs also consume Math.random; isolate the particle sequence.
    seed = 1 + wave * 32 + j;
    fx.burst(j, 3, wave, 30, 0xffaabb);
  }
  for (let j = 0; j < 200; j++) fx.emit(j, 4, 3, 0, 0, 1, 0x1144ff, 1, .5);
  frame(.05);
  times.push(performance.now() - start);
  assert.equal(sprites.count, 1100);
  const rings = scene.children.filter(o => o.renderOrder === 8);
  assert.equal(rings.length, 32);
  for (const m of rings) {
    materials.add(m.material.id);
    assert.equal(m.material.map, wave % 2 ? fx.tex.disc : fx.tex.ring);
    assert.equal(m.position.y, (wave % 2 ? 6 : 2) + .18);
    assert.equal(m.material.color.getHex(), wave % 2 ? 0xff0000 : 0x00ff00);
    if (!(wave % 2)) assert.equal(m.scale.x, 3);
  }
  for (const a of [sprites.instanceMatrix, sprites.instanceColor])
    for (let i = 0; i < sprites.count * a.itemSize; i++) checksum += a.array[i] * ((i % 7) + 1);
  frame(.3); frame(1);
  assert.equal(sprites.count, 0);
  assert.ok(!scene.children.some(o => o.renderOrder === 8));
}
times.sort((a,b) => a-b);
console.log({checksum, materials:materials.size, median:times[49], p99:times[98]});
// v91 reference with the same seeded bursts. Allow minor floating-point drift.
assert.ok(Math.abs(checksum - 32399379.667361826) < 0.1);
{
  assert.equal(materials.size, 32);
  for(let i=0;i<150;i++) fx.ring(0,0,1,0xffffff);
  fx.burst(0,0,0,80,0xffffff);
  frame(.01);
  assert.equal(scene.children.filter(o => o.renderOrder === 8).length, 150);
  fx.reset(); fx.reset(); frame(.01);
  assert.equal(sprites.count, 0);
  assert.ok(!scene.children.some(o => o.renderOrder === 8));
}
