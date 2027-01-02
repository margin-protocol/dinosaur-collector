// 日常支線《今天沒什麼》（湘 12/22 定稿）：testOnly、平凡加成、五個技能破解、隱藏成就、劇本接上
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
{ // 正式服（湘 12/22 說「上」）：1/4 00:00 前還是摯友、158 不出現；時間到支線和 158 一起開。另開程序並調時鐘
  const at = (iso) => { const code = `const T = ${Date.parse(iso)}; Date.now = () => T; const s = await import('${new URL('../js/side.js', import.meta.url)}'); const e = await import('${new URL('../js/eggs.js', import.meta.url)}');
    const w = s.weeklyNow(T); console.log(JSON.stringify([w.line.id, !!w.repeat, !!e.CHARACTERS['158']]));`;
    return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' })); };
  assert.deepEqual(at('2027-01-03T23:59:00+08:00'), ['friends', false, false]);
  assert.deepEqual(at('2027-01-04T00:01:00+08:00'), ['daily', false, true]);
}
globalThis.__SIANG_TEST__ = true;
const side = await import('../js/side.js');
const { ACHIEVEMENTS } = await import('../js/achievements.js');
const { CHARACTERS } = await import('../js/eggs.js');
const battle = await import('../js/battle.js');
const { hasSeries } = await import('../js/recipes.js');
const line = side.SIDE_LINES.daily;
assert.equal(side.weeklyNow(Date.parse('2027-01-05T12:00:00+08:00')).line.id, 'daily');
assert.equal(line.stages.length, 5);
for (const st of line.stages) { assert.ok(st.title && st.story.before && st.story.after, st.id); assert.ok(st.keepsake.text, st.id); assert.ok(side.SKILL_INFO[st.skill], st.skill); }
assert.equal(line.finale.title, '今天也沒什麼');
const nos = Object.keys(CHARACTERS); const day = nos.filter((n) => CHARACTERS[n].series === 'daily');
const by = (r, not = 'daily') => nos.filter((n) => CHARACTERS[n].rarity === r && !hasSeries(n, not)); // 配方居民也算搭檔的系列
const pw = (no) => Number(no); const ssr = by('SSR').slice(0, 3);
const eff = (sk, t, o = {}) => side.skillEffect(sk, t, { power: pw, ...o });
assert.ok(eff('cutaway', [day[0], day[1], ssr[0]]).countered); assert.equal(eff('cutaway', [day[0], ssr[0]]).mult, 0.9);
assert.ok(eff('shortcut', ssr).noBond); assert.ok(eff('shortcut', ssr, { ran: (n) => n === ssr[1] }).countered);
assert.ok(eff('reject', ['001', '009']).countered); assert.deepEqual(eff('reject', ['001', ssr[0]]).cut, { '001': 0.3 }); assert.ok(eff('reject', ssr).known);
assert.ok(eff('noday', ['001', ssr[0]]).countered); assert.equal(Object.keys(eff('noday', ssr).cut).length, 1);
assert.ok(eff('oneline', day.slice(0, 3)).countered); assert.equal(Object.keys(eff('oneline', ssr).cut).length, 2); assert.ok(eff('oneline', [ssr[0]]).known);
for (const st of line.stages) for (const t of [ssr, day.slice(0, 3), [ssr[0]], ['009', '001', ssr[0]]]) {
  const l = side.skillLines(st.skill, eff(st.skill, t), t); assert.ok(l.length && l.every((x) => x && !x.includes('undefined')), st.skill + l.join());
}
// 平凡加成：只有這條線、只有 N／R；退件把加成後的戰力扣掉
const state = { dex: Object.fromEntries(nos.map((n) => [n, { dup: 0, at: '2026-12-20T00:00:00Z' }])), affection: {}, battle: { train: {}, stages: {} } };
const key = (i) => side.stageKey('daily', `day-${i}`);
const n1 = by('N')[0]; const r1 = by('R')[0];
const tp = battle.teamPower(state, [n1], key(1)); assert.equal(tp.plain.n, 1);
const solo = battle.siangPower(state, n1).power;
assert.ok(Math.abs(tp.total - solo * 1.6 * 0.9 * (1 + (tp.skills?.power || 0))) < 0.2, `${tp.total} ${solo}`);
assert.equal(battle.teamPower(state, [ssr[0]], key(1)).plain.n, 0);
assert.equal(battle.teamPower(state, [n1], side.stageKey('friends', 'fri-1')).plain.n, 0);
const rj = battle.teamPower(state, [r1], key(3)); assert.ok(Math.abs(rj.total - battle.siangPower(state, r1).power * 1.6 * 0.7 * (1 + (rj.skills?.power || 0))) < 0.2);
// 隱藏成就與「同一條路」紀錄
const st = { fossils: 0, gifts: { eggs: [] }, dex: {} }; const win = { win: true, stars: 3, score: 100 };
side.recordSideRun(st, 'daily', 'day-1', { win: false, stars: 0, score: 1 }, [ssr[0]]);
assert.ok(side.lineRan(st, 'daily').includes(ssr[0]));
side.recordSideRun(st, 'daily', 'day-1', win, ['001']); side.recordSideRun(st, 'daily', 'day-2', win, ['001']);
side.recordSideRun(st, 'daily', 'day-3', win, ['009']); side.recordSideRun(st, 'daily', 'day-4', win, ['001']);
const r = side.recordSideRun(st, 'daily', 'day-5', win, ['001', '002', '005']);
for (const f of ['day-photo', 'day-lazy', 'day-plain']) assert.ok(side.hasFeat(st, f), f);
assert.ok(r.complete && side.lineCleared(st, 'daily')); assert.equal(r.title, '每天都打來的人'); assert.equal(side.keepsakeCount(st, 'daily'), 5);
for (const id of ['day-1', 'day-2', 'day-3', 'day-photo', 'day-4', 'day-lazy', 'day-5', 'day-plain', 'day-all']) { const a = ACHIEVEMENTS.filter((x) => x.id === id); assert.equal(a.length, 1, id); assert.equal(a[0].value(st), 1, id); }
// 通關送 158、再帶著打一次 EX-05
assert.equal(line.resident, '158'); assert.equal(CHARACTERS['158'].series, 'daily'); assert.ok(!side.hasFeat(st, 'day-kin'));
side.recordSideRun(st, 'daily', 'day-5', win, ['158', '001', '002']); assert.ok(side.hasFeat(st, 'day-kin'));
assert.equal(ACHIEVEMENTS.find((x) => x.id === 'day-kin').value(st), 1);
console.log('side-daily PASS');
