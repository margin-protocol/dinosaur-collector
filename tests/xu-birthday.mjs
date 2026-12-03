// node tests/xu-birthday.mjs — 徐汀云生日（12/3）：期間、生日蛋 ×2、生日信只送一次、稱號只在當天、焦糖布丁 +10 每位每天一次
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = true;
const x = await import('../js/xu-birthday.js');
const { gain, ensureAffection } = await import('../js/affection.js');
const t = (s) => Date.parse(s);
assert(!x.bdayOn(t('2026-12-02T23:59:00+08:00')));
assert(x.bdayOn(t('2026-12-03T00:00:00+08:00')));
assert(x.bdayOn(t('2026-12-07T23:59:00+08:00')));
assert(!x.bdayOn(t('2026-12-08T00:00:00+08:00')));
assert.deepEqual(x.bdayBoosts(t('2026-12-04T12:00:00+08:00')).map((b) => b.times), [2, 2, 2, 2, 2]);
assert.deepEqual(x.bdayBoosts(t('2026-12-09T12:00:00+08:00')), []);
const s = { seenIntro: true, letters: { mail: [] } };
assert.deepEqual(x.checkIn(s, t('2026-12-03T10:00:00+08:00')), { letter: true, title: true });
assert.equal(s.letters.mail[0].gift.amount, 100); assert.match(s.letters.mail[0].body, /不必替我保密/);
assert.deepEqual(x.checkIn(s, t('2026-12-03T11:00:00+08:00')), { letter: false, title: false }, '只送一次');
const late = { seenIntro: true, letters: { mail: [] } };
assert.deepEqual(x.checkIn(late, t('2026-12-05T10:00:00+08:00')), { letter: true, title: false }, '稱號只在 12/3');
assert(x.isCaramelPudding({ ings: ['caramel', 'milk', 'pudding'] })); assert(!x.isCaramelPudding({ ings: ['milk', 'pudding'] }));
const st = { dex: { 'CH-002': { at: 'x' } }, affection: {} };
const day = '2026-12-03';
assert.equal(gain(st, 'CH-002', 'bday', day).added, 10);
assert.equal(gain(st, 'CH-002', 'bday', day).added, 0, '每位每天一次');
ensureAffection(st); assert.equal(st.affection['CH-002'].bday, day, '存檔整理後還記得');
// 壽星卡 CH-019：化石交換所「指定居民」和蛋池同一套時間（12/3 湘抓到 12/8 後還能指定、12/3 當天卻要 12/4 才出現）
const E = await import('../js/eggs.js'); const F = await import('../js/fossils.js');
const at = (d) => new Date(d);
for (const [d, open] of [['2026-12-02T23:59:00+08:00', false], ['2026-12-03T00:00:00+08:00', true], ['2026-12-07T23:59:00+08:00', true], ['2026-12-08T00:00:00+08:00', false]]) {
  assert.equal(F.pickable({ dex: {} }, E.EGGS, E.CHARACTERS, at(d)).includes('CH-019'), open, `指定 ${d}`);
  assert.equal(Boolean(E.activePool(E.EGGS.ordinary, at(d))['CH-019']), open, `普通蛋 ${d}`);
}
assert(F.pickable({ dex: {} }, E.EGGS, E.CHARACTERS, at('2026-11-28T00:01:00')).includes('099'), '只寫日期的 poolFrom 照舊');
console.log('xu birthday: window, egg boosts, letter once, title on 12/3 only, pudding +10 daily, CH-019 pick = pool window PASS');
