// 《潮汐之下》規則：CH01～03 隨機走 3000 趟，每趟都要走得完；主線線索一定拿得到；擲骰、心神檢定照 RULES 第 2 節
import assert from 'node:assert/strict';
import * as tide from '../js/tide.js';
import { PROF_ORDER } from '../js/tide-data.js';
import ch01 from '../js/tide-ch01.js';
import ch02 from '../js/tide-ch02.js';
import ch03 from '../js/tide-ch03.js';
const CH = { '01': ch01, '02': ch02, '03': ch03 };

assert.equal(tide.grade(1, 20), 4); assert.equal(tide.grade(96, 40), -1); assert.equal(tide.grade(96, 60), 0); assert.equal(tide.grade(100, 60), -1);
assert.equal(tide.grade(12, 60), 3); assert.equal(tide.grade(30, 60), 2); assert.equal(tide.grade(60, 60), 1); assert.equal(tide.grade(61, 60), 0);

let seed = 7; const rng = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const stats = { runs: 0, frag01: 0, res: [], dead: 0, profFrag: {} };
for (let n = 0; n < 3000; n++) {
  const prof = PROF_ORDER[n % 6];
  const run = tide.newRun({ prof, teamSkills: n % 2 ? ['聆聽'] : [] });
  for (const id of ['01', '02', '03']) {
    run.ch = id;
    tide.startChapter(run, CH[id], rng);
    let steps = 0;
    while (run.wait.kind !== 'end') {
      assert.ok(++steps < 400, `CH${id} 走不完 ${JSON.stringify(run.wait)}`);
      const w = run.wait;
      if (w.kind === 'dead') { stats.dead++; tide.restartChapter(run, CH[id], rng); continue; }
      if (w.kind === 'push') { tide.push(run, CH[id], rng() < 0.5, rng); continue; }
      if (w.kind === 'locs') { const ls = tide.locsOf(run, CH[id]).filter((l) => !l.seen); tide.goLoc(run, CH[id], ls[Math.floor(rng() * ls.length)].key, rng); continue; }
      const opts = tide.optionsOf(run, CH[id]).filter((o) => !o.locked);
      if (run.loc && (rng() < 0.3 || !opts.length)) { tide.leaveLoc(run, CH[id], rng); continue; }
      assert.ok(opts.length, `沒有選項可選 ${JSON.stringify(w)} ${run.frames.map((f) => f.id)}`);
      tide.choose(run, CH[id], opts[Math.floor(rng() * opts.length)].key, rng);
    }
    if (id === '01') { assert.ok(run.clues['CL-002'], 'CL-002 主線'); }
    if (id === '02') { assert.ok(run.clues['CL-013'], 'CL-013 主線'); }
    if (id === '03') { assert.ok(run.clues['CL-005'] && run.clues['CL-015'], 'CL-005／015 主線'); }
    const fin = tide.finishChapter(run, rng); assert.ok(fin);
  }
  stats.runs++; stats.res.push(run.res);
  if (run.frags.includes(1)) { stats.frag01++; stats.profFrag[prof] = (stats.profFrag[prof] || 0) + 1; }
}
const avg = stats.res.reduce((a, b) => a + b, 0) / stats.res.length;
console.log(`3000 趟走完：碎片 01 ${(stats.frag01 / 30).toFixed(1)}%、平均 RES ${avg.toFixed(1)}、死亡重來 ${stats.dead} 次`, stats.profFrag);
