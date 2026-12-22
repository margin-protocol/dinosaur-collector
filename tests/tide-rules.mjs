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

// mulberry32（12/22：原本的線性同餘在 n%6 輪職業時會跟職業相關，碎片率看起來差三倍，其實是亂數不夠亂）
let seed = 7; const rng = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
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

// 只能從某個選項進去的童謠場景（12/22 總檢查）：CH06 E09 只從 E08-C、CH08 E15 只從 E14-C；其他選項沒寫前往會照順序掉進去，變成人人都拿到
{
  const at = (id, scene, res) => { const run = tide.newRun({ prof: '偵探' }); run.res = res; tide.startChapter(run, CH[id], () => 0.5); run.frames = [{ id: scene, pc: CH[id].scenes.find((s) => s.id === scene).body.length, phase: 'opts', ret: false }]; run.wait = { kind: 'opts', scene }; run.loc = null; return run; };
  for (const [id, scene, only, song, frag] of [['06', 'E08', 'C', /^E09/, 3], ['08', 'E14', 'C', /^E15/, 4]]) {
    for (const key of ['A', 'B', 'C', 'D']) for (const dice of [0.05, 0.6, 0.99]) {
      const run = at(id, scene, 90); tide.choose(run, CH[id], key, () => dice);
      const inSong = run.frames.some((f) => song.test(f.id)) || run.frags.includes(frag);
      assert.equal(inSong, key === only, `CH${id} ${scene} 選 ${key}（骰 ${dice}）${key === only ? '要' : '不能'}進童謠`);
    }
  }
}
// 大失敗：劇本寫「（沿用失敗）」要播失敗那段，不能空白；只有孤注失敗的（CH02 哼唱）大失敗不能照成功給碎片
{
  const blank = { ok: 0 };
  for (const [id, c] of Object.entries(CH)) for (const sc of c.scenes) for (const [o, loc] of [...sc.options.map((x) => [x, null]), ...sc.locs.flatMap((l) => l.options.map((x) => [x, l.key]))]) {
    if (!o.check || o.if) continue;
    const run = tide.newRun({ prof: '醫師' }); run.res = 50; tide.startChapter(run, c, () => 0.5);
    run.frames = [{ id: sc.id, pc: sc.body.length, phase: 'opts', ret: false }]; run.loc = loc; run.done = {}; run.wait = { kind: 'opts', scene: sc.id, loc };
    tide.choose(run, c, o.key, () => 0); // 每顆骰都是 00＝100：一定大失敗
    assert.equal(run.feed.find((e) => e.roll)?.roll.grade, -1, `CH${id} ${sc.id} ${o.key} 應該是大失敗`);
    if (o.out.fail?.length || o.out.fumble?.length || o.out.push?.length) assert.ok(run.feed.some((e) => e.p != null), `CH${id} ${sc.id} ${o.key} 大失敗沒有文字`);
    if (o.check.isPush) assert.equal(run.frags.length, 0, `CH${id} ${sc.id} ${o.key} 大失敗不能拿到碎片`);
    blank.ok++;
  }
  console.log(`大失敗 ${blank.ok} 個檢定都有文字；童謠場景只從該進的選項進去：通過`);
}
// BAD END 走得到（湘 12/22「要讓人走得到BAD END」）：第八章防波堤一路往下走，六種職業都死得了；全程挑安全的選項不會死
{
  const died = {}; const c = CH['08'];
  for (const prof of PROF_ORDER) for (let n = 0; n < 200; n++) {
    const run = tide.newRun({ prof }); run.res = 50; tide.startChapter(run, c, rng);
    run.frames = [{ id: 'E10', pc: c.scenes.find((s) => s.id === 'E10').body.length, phase: 'opts', ret: false }]; run.done = {}; run.loc = null; run.wait = { kind: 'opts', scene: 'E10' };
    const cp = run.chStart;
    for (const [scene, key] of [['E10', 'G'], ['E10-防波堤', 'B'], ['E10-水邊', 'B']]) { assert.equal(run.wait.scene, scene); tide.choose(run, c, key, rng); }
    if (run.wait.kind !== 'dead') { assert.ok(run.hp > 0); assert.equal(run.wait.scene, 'E10', '撐過去就回到調查'); continue; }
    died[prof] = (died[prof] || 0) + 1;
    assert.equal(run.hp, 0); assert.equal(tide.finishChapter(run, rng), null, '死了不能直接過章'); assert.equal(run.hatch, undefined);
    tide.restartChapter(run, c, rng); assert.equal(run.hp, cp.hp); assert.notEqual(run.wait.kind, 'dead'); assert.ok(!run.dead);
  }
  for (const prof of PROF_ORDER) assert.ok(died[prof] > 40, `${prof} 走得到 BAD END（${died[prof] || 0}/200）`);
  const cost = (bs) => (bs || []).some((b) => (b.fx?.stat === 'hp' && (typeof b.fx.d === 'number' ? b.fx.d < 0 : b.fx.d.sign < 0)) || cost(b.then) || cost(b.else));
  for (const [id, ch] of Object.entries(CH)) for (const s of ch.scenes) {
    assert.ok(!cost(s.body) && !cost(s.tail) && !s.locs.some((l) => cost(l.body)), `CH${id} ${s.id} 正文會直接扣生命：低生命的存檔會卡死`);
    const risky = (o) => Object.entries(o.out).some(([k, bs]) => k !== 'push' && cost(bs)); // 孤注可以按「算了」，不算
    if (s.options.some(risky)) assert.ok(s.options.some((o) => !risky(o)), `CH${id} ${s.id} 每個選項都會扣生命`);
  }
  console.log('走下防波堤的死亡次數（每職業 200 趟）', died);
}
// 湘 12/22 選 B：共振 30 起減半、60 起三分之一，最少 1
assert.deepEqual([[0, 5], [29, 5], [30, 5], [59, 1], [60, 5], [99, 1]].map(([r, d]) => tide.resGain(r, d)), [5, 5, 2, 1, 1, 1]);
