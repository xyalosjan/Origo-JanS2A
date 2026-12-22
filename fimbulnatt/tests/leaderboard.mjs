import assert from 'node:assert/strict';
import {lbRows, submitScore, winLb} from '../src/game/meta2.js';
import {SURV_ORDER} from '../src/data/survivors.js';
import {existsSync} from 'node:fs';
const m = {}, daily = 20261222;
const first = {heroId:'nun', level:48, kills:932, t:3723.9, stagesDone:6, endless:true, daily};
submitScore(m,first,'win');
submitScore(m,{...first,heroId:'rex',level:5,kills:1,t:4000},'loss');
const row = tab => lbRows([{username:'Test',lb:JSON.parse(JSON.stringify(m.lb))}],tab,'Test',daily)[0];
for (const tab of ['kills','daily','endless','time']) {
  const r = row(tab);
  assert.deepEqual([r.hero,r.level,r.count,r.duration,r.me],['nun','48','932','1:02:03',true]);
}
assert.equal(row('wins').n,1);
assert.equal(row('tot').n,933);
winLb(m,{...first,heroId:'rex',level:29,t:301,kills:87});
assert.equal(row('time').duration,'05:01');
assert.equal(row('time').level,'29');
assert.equal(row('kills').hero,'nun');
delete m.lb.topKills.level;
assert.equal(row('kills').level,'Unknown');
for (const id of SURV_ORDER) assert.ok(existsSync(new URL('../assets/portraits/'+id+'.webp',import.meta.url)));
console.log('OK leaderboard',SURV_ORDER.length);
