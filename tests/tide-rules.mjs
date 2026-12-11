// 《潮汐之下》規則：CH01～10 隨機走 3000 趟，每趟都要走得完；主線線索一定拿得到；擲骰、心神檢定照 RULES 第 2 節
import assert from 'node:assert/strict';
import * as tide from '../js/tide.js';
import { PROF_ORDER } from '../js/tide-data.js';
import ch01 from '../js/tide-ch01.js';
import ch02 from '../js/tide-ch02.js';
import ch03 from '../js/tide-ch03.js';
import ch04 from '../js/tide-ch04.js';
import ch05 from '../js/tide-ch05.js';
import ch06 from '../js/tide-ch06.js';
import ch07 from '../js/tide-ch07.js';
import ch08 from '../js/tide-ch08.js';
import ch09 from '../js/tide-ch09.js';
import ch10 from '../js/tide-ch10.js';
const CH = { '01': ch01, '02': ch02, '03': ch03, '04': ch04, '05': ch05, '06': ch06, '07': ch07, '08': ch08, '09': ch09, '10': ch10 };

assert.equal(tide.grade(1, 20), 4); assert.equal(tide.grade(96, 40), -1); assert.equal(tide.grade(96, 60), 0); assert.equal(tide.grade(100, 60), -1);
assert.equal(tide.grade(12, 60), 3); assert.equal(tide.grade(30, 60), 2); assert.equal(tide.grade(60, 60), 1); assert.equal(tide.grade(61, 60), 0);

let seed = 7; const rng = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const mains = {}; // 每章標「主線」的線索
const walk = (x, out) => { if (Array.isArray(x)) return x.forEach((y) => walk(y, out)); if (x && typeof x === 'object') { if (x.fx?.main && x.fx.clue && !x.fx.partial) out.add(x.fx.clue); Object.values(x).forEach((v) => walk(v, out)); } };
for (const [id, c] of Object.entries(CH)) { mains[id] = new Set(); walk(c, mains[id]); }
const got = {};
const stats = { runs: 0, frag01: 0, res: [], dead: 0, profFrag: {} };
for (let n = 0; n < 3000; n++) {
  const prof = PROF_ORDER[n % 6];
  const run = tide.newRun({ prof, teamSkills: n % 2 ? ['聆聽'] : [] });
  for (const id of Object.keys(CH).sort()) {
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
    for (const c of mains[id]) if (run.clues[c]) got[c] = (got[c] || 0) + 1;
    const fin = tide.finishChapter(run, rng); assert.ok(fin);
  }
  stats.runs++; if (run.flags.includes('童謠完整')) stats.full = (stats.full || 0) + 1; stats.end = stats.end || {}; stats.end[run.ending || '無'] = (stats.end[run.ending || '無'] || 0) + 1; stats.hatch = stats.hatch || {}; stats.hatch[run.hatch || '沒孵'] = (stats.hatch[run.hatch || '沒孵'] || 0) + 1; stats.res.push(run.res);
  for (const f of run.frags) stats['frag' + f] = (stats['frag' + f] || 0) + 1;
  if (run.frags.includes(1)) { stats.frag01++; stats.profFrag[prof] = (stats.profFrag[prof] || 0) + 1; }
}
const avg = stats.res.reduce((a, b) => a + b, 0) / stats.res.length;
console.log(`3000 趟走完：碎片 01 ${(stats.frag01 / 30).toFixed(1)}%、平均 RES ${avg.toFixed(1)}、死亡重來 ${stats.dead} 次`, stats.profFrag);
const miss = Object.entries(mains).flatMap(([id, set]) => [...set].map((c) => [id, c, ((got[c] || 0) / 30).toFixed(1)])).filter((x) => x[2] !== '100.0');
console.log('碎片 02', ((stats.frag2 || 0) / 30).toFixed(1) + '%', '主線線索沒拿滿：', miss.map((x) => `CH${x[0]} ${x[1]} ${x[2]}%`).join('、') || '沒有');
console.log('碎片', [1, 2, 3, 4].map((f) => ((stats['frag' + f] || 0) / 30).toFixed(1) + '%').join(' '), '童謠完整', ((stats.full || 0) / 30).toFixed(1) + '%');
console.log('孵化', stats.hatch);
console.log('結局', stats.end);

// 檢定的疲勞只扣一次：劇本結果已經寫了疲勞就不再自動加（湘 12/11 選方案 1）
{
  const opt = (key, out) => ({ key, label: key, check: { skills: ['聆聽'], lv: 1 }, out, extra: [] });
  const ch = { id: 'CHX', scenes: [{ id: 'E01', title: 'x', body: [], tail: [], locs: [], options: [
    opt('A', { ok: [{ fx: { stat: 'fat', d: 5 } }], fail: [{ fx: { stat: 'fat', d: 5 } }] }),
    opt('B', { ok: [{ p: '沒寫疲勞' }], fail: [{ p: '沒寫疲勞' }] }),
  ] }], end: [] };
  for (const [key, want] of [['A', 5], ['B', 5]]) {
    const run = tide.newRun({ prof: PROF_ORDER[0] }); tide.startChapter(run, ch, () => 0.5);
    const before = run.fat; tide.choose(run, ch, key, () => 0.9);
    assert.equal(run.fat - before, want, `選項 ${key} 疲勞只扣一次`);
  }
}
console.log('檢定疲勞只扣一次：通過');
