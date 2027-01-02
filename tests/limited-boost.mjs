// node tests/limited-boost.mjs — 限定居民加倍 limitedBoost（湘 12/4 選 A+）：沒有的人 ×3、有的人不變、墨痕蛋不套、過了卡池時間不在池裡
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = true;
const { EGGS, CHARACTERS, limitedTimes, activePool, rollFor } = await import('../js/eggs.js');
const X = 'CH-019';
assert.equal(CHARACTERS[X].limitedBoost, 3);
assert.equal(limitedTimes(X, EGGS.ordinary, {}), 3, '沒有汀云 ×3');
assert.equal(limitedTimes(X, EGGS.ordinary, { [X]: { at: 'x' } }), 1, '已經有的人不加倍');
assert.equal(limitedTimes(X, EGGS.mohen, {}), 1, '墨痕蛋不加倍');
assert.equal(limitedTimes('001', EGGS.ordinary, {}), 1, '一般居民不受影響');
const during = new Date('2026-12-05T12:00:00+08:00'); const after = new Date('2026-12-08T00:00:00+08:00');
for (const id of ['ordinary', 'wish', 'star']) /* 改版後（1/2）汀云是原典，專屬蛋是棲川之蛋 wish */ {
  assert(activePool(EGGS[id], during, {})[X], `${id} 期間有汀云`);
  assert(!activePool(EGGS[id], after, {})[X], `${id} 12/8 起沒有汀云`);
}
// （12/30 換一種固定亂數：舊的那種居民一多就偏掉，理論 6 倍抽出 8 倍）
// 抽抽看：沒有汀云的人出汀云的比例 ≈ 有汀云的人 × 6（×3 加倍、×2 新面孔）
const rate = (dex, n = 60000) => { let k = 0; const orig = Math.random; let a = 1; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; for (let i = 0; i < n; i++) if (rollFor({ id: 'ordinary' }, [], { dex, now: during }) === X) k++; Math.random = orig; return k / n; };
const all = Object.fromEntries(Object.keys(CHARACTERS).map((no) => [no, { at: 'x' }]));
const missing = { ...all }; delete missing[X];
const r1 = rate(missing), r2 = rate(all);
assert(r1 > r2 * 4.5 && r1 < r2 * 7.5, `沒有 ${r1} vs 有 ${r2}`);
console.log('limited-boost ok', r1.toFixed(4), r2.toFixed(4));
