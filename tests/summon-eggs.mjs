// 召喚蛋改版（湘 1/2）：node tests/summon-eggs.mjs。四種蛋各出各的系列、機率照舊、庫存 1:1
// @day 2027-01-08
import assert from 'node:assert/strict';
const E = await import('../js/eggs.js'); const N = await import('../js/egg-names.js');
const { EGGS, CHARACTERS, WORLDS, worldOf, activePool, rollFor, JOIN_WHEN_OWNED } = E;
assert.equal(N.EGG_REVAMP, true);
const at = new Date('2027-01-02T12:00:00+08:00');
const pool = (id, dex = {}) => activePool(EGGS[id], at, dex);
{
  const realm = (no) => WORLDS[worldOf(CHARACTERS[no])].realm || '創始';
  assert.deepEqual(['ordinary', 'founder', 'wish', 'cipher'].map((id) => EGGS[id].name), ['普通蛋', '創始之蛋', '棲川之蛋', '異世之蛋']);
  const want = { founder: '創始', wish: '原典', cipher: '異世' }, all = Object.fromEntries(Object.keys(CHARACTERS).map((no) => [no, { at: 'x' }]));
  for (const [id, r] of Object.entries(want)) for (const dex of [{}, all]) {
    const p = pool(id, dex); assert.ok(Object.keys(p).length > 20);
    for (const no of Object.keys(p)) { assert.equal(realm(no), r, `${EGGS[id].name} 混進 ${no}`); assert.ok(pool('ordinary', dex)[no], `${no} 普通蛋也要有`); }
    for (const no of Object.keys(pool('ordinary', dex))) if (realm(no) === r) assert.ok(p[no], `${no} 應該自動進${EGGS[id].name}`);
    const sum = {}; for (const [no, w] of Object.entries(p)) sum[CHARACTERS[no].rarity] = (sum[CHARACTERS[no].rarity] || 0) + w;
    assert.ok(Math.abs(Object.values(sum).reduce((a, b) => a + b, 0) - 100) < 1e-6);
    assert.ok(Math.abs(sum.SR - EGGS[id].rates.SR) < 1e-6, 'SR 合計照改版前');
    for (const seed of [{}, { flavor: 'warm' }]) for (let i = 0; i < 300; i += 1) assert.equal(realm(rollFor({ id, ...seed }, [{ no: '003', times: 4 }], { dex, dupStreak: i % 4, srStreak: i % 10, now: at })), r);
  }
  // 限定條件：生日卡只在期間內；活動限定、特殊取得的都不會因為全系列就跑出來
  for (const id of ['ordinary', 'wish']) { assert.equal(pool(id)['CH-019'], undefined); assert.ok(activePool(EGGS[id], new Date('2026-12-04T12:00:00+08:00'), {})['CH-019']); }
  for (const no of ['MO-001', '117', 'NL-001', '014', '015', '140', 'CH-028', ...JOIN_WHEN_OWNED]) for (const id of ['ordinary', 'founder', 'wish', 'cipher']) assert.equal(pool(id)[no], undefined, `${no} 不該在 ${id}`);
  // 庫存：數量不變；指定居民的舊暗號蛋改裝進紀念蛋，裡面的人不變
  const G = await import('../js/gifts.js'), F = await import('../js/fossils.js'), T = await import('../js/egg-trade.js');
  const s = { fossils: 500, energy: 0, dex: {}, wishEgg: { stamps: 1, stock: 4, days: [] }, weather: { stock: 0 }, travel: { eggs: [] }, gifts: { eggs: [{ egg: 'cipher', from: 'a' }, { egg: 'cipher', from: 'b' }, { egg: 'cipher', character: '051', from: 'c' }] } };
  G.ensureGifts(s); G.ensureGifts(s);
  assert.equal(s.wishEgg.stock, 4); assert.deepEqual(s.gifts.eggs.map((e) => [e.egg, e.character]), [['cipher', undefined], ['cipher', undefined], ['keepsake', '051']]);
  const n = (id) => s.gifts.eggs.filter((e) => e.egg === id).length;
  assert.ok(F.exchange(s, 'founder', { eggs: EGGS, chars: CHARACTERS })); assert.equal(s.fossils, 485); assert.equal(n('founder'), 1);
  assert.ok(F.exchange(s, 'pick', { eggs: EGGS, chars: CHARACTERS, no: 'CH-001' })); assert.equal(s.gifts.eggs.at(-1).egg, 'keepsake');
  assert.ok(T.tradeEgg(s, 'wish', 'founder')); assert.ok(T.tradeEgg(s, 'founder', 'cipher')); assert.deepEqual([s.wishEgg.stock, n('founder'), n('cipher')], [3, 1, 3]);
  assert.ok(G.validReward({ type: 'egg', egg: 'founder' }, CHARACTERS)); assert.match(G.describeReward({ type: 'character', no: '051' }, CHARACTERS, EGGS), /紀念蛋/);
  // 專屬蛋、天氣蛋以外的居民，普通蛋都孵得到
  const keys = (id) => Object.keys(EGGS[id].pool);
  for (const no of ['founder', 'wish', 'cipher'].flatMap(keys)) assert.ok(keys('ordinary').includes(no), `${no} 普通蛋孵得到`);
}
console.log('summon-eggs ok');
