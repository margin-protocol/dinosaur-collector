// 摯友支線《無名親屬》（湘 12/21 劇本）：技能破解、隱藏成就、testOnly、劇本接上
import assert from 'node:assert/strict';
// 正式服：testOnly → 12/28 那週還是重播前面做好的線、看不到摯友
{
  const side = await import('../js/side.js?live');
  const w = side.weeklyNow(Date.parse('2026-12-29T12:00:00+08:00'));
  assert.equal(w.planned, 'friends'); assert.equal(w.repeat, true); assert.notEqual(w.line.id, 'friends');
  assert.ok(!side.shownLines().some((l) => l.id === 'friends'));
}
globalThis.__SIANG_TEST__ = true;
const side = await import('../js/side.js?test');
const { ACHIEVEMENTS } = await import('../js/achievements.js?test');
const { CHARACTERS } = await import('../js/eggs.js');
const line = side.SIDE_LINES.friends;
assert.equal(line.stages.length, 5);
for (const st of line.stages) { assert.ok(st.title && st.story.before && st.story.after, st.id); assert.ok(st.keepsake.text, st.id); assert.ok(side.SKILL_INFO[st.skill], st.skill); }
assert.equal(line.finale.title, '其他，請說明');
const fr = Object.keys(CHARACTERS).filter((n) => CHARACTERS[n].series === 'friends');
const lv = (n) => () => n; const pw = (no) => Number(no);
// kinbook：2 位摯友破
assert.ok(side.skillEffect('kinbook', [fr[0], fr[1], '001']).countered);
assert.ok(side.skillEffect('kinbook', [fr[0], '001', '002']).noBond);
// household：三個不同系列破
const s3 = ['001', fr[0]]; const other = Object.keys(CHARACTERS).find((n) => ![CHARACTERS['001'].series, 'friends'].includes(CHARACTERS[n].series)); s3.push(other);
assert.ok(side.skillEffect('household', s3).countered);
assert.ok(side.skillEffect('household', [fr[0], fr[1], '001']).noSeries);
// ranking：全隊 Lv.3 破；不然最強以外 −20%
assert.ok(side.skillEffect('ranking', ['001', '002', '003'], { level: lv(3) }).countered);
const rk = side.skillEffect('ranking', ['001', '002', '003'], { level: lv(1), power: pw });
assert.equal(rk.top, '003'); assert.deepEqual(rk.cut, { '001': 0.2, '002': 0.2 });
// lastseat：相遇 30 天破；不然最弱那位不算
assert.ok(side.skillEffect('lastseat', ['001', '002'], { met: () => 30 }).countered);
assert.deepEqual(side.skillEffect('lastseat', ['001', '002'], { power: pw }).cut, { '001': 1 });
// trimming：三位摯友破
assert.ok(side.skillEffect('trimming', fr.slice(0, 3)).countered);
assert.ok(side.skillEffect('trimming', [fr[0], fr[1], '001']).noBuffs);
for (const sk of ['kinbook', 'household', 'ranking', 'lastseat', 'trimming']) {
  const e = side.skillEffect(sk, ['001', '002', '003'], { power: pw }); const l = side.skillLines(sk, e, ['001', '002', '003']);
  assert.ok(l.length && !l.join().includes('undefined'), sk + l.join());
}
// 隱藏成就
const st = { fossils: 0, gifts: { eggs: [] }, dex: {} };
const win = { win: true, stars: 3, score: 100 };
side.recordSideRun(st, 'friends', 'fri-1', win, ['115', '001']);
side.recordSideRun(st, 'friends', 'fri-2', win, s3);
const pair = Object.keys(CHARACTERS).find((n) => CHARACTERS[n].pair);
side.recordSideRun(st, 'friends', 'fri-3', win, [pair]);
for (const f of ['fri-15', 'fri-house', 'fri-snack']) assert.ok(side.hasFeat(st, f), f);
side.recordSideRun(st, 'friends', 'fri-4', win, ['001']);
const r = side.recordSideRun(st, 'friends', 'fri-5', win, ['001']);
assert.ok(r.complete && side.lineCleared(st, 'friends'));
assert.equal(r.title, '頁邊的名字');
const ids = ACHIEVEMENTS.map((a) => a.id);
for (const id of ['fri-1', 'fri-15', 'fri-2', 'fri-house', 'fri-3', 'fri-snack', 'fri-4', 'fri-5', 'fri-all']) assert.ok(ids.includes(id), id);
console.log('side-friends PASS');
