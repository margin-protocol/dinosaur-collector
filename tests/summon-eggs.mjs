// 召喚蛋改版（湘 1/2）：node tests/summon-eggs.mjs。正式服開關關著時一切照舊；打開後四種蛋各出各的系列、機率照舊、庫存 1:1
// @day 2027-01-08
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
if (!process.argv[2]) {
  const run = (m) => JSON.parse(execFileSync(process.execPath, [new URL(import.meta.url).pathname, m], { encoding: 'utf8' }).trim().split('\n').pop());
  const on = run('on'), off = run('off');
  assert.deepEqual(on.star.filter((no) => !no.startsWith('QH')), off.star.filter((no) => !no.startsWith('QH')), '星光蛋的居民不變');
  for (const no of off.reach) assert.ok(on.reach.includes(no), `${no} 改版前孵得到，改版後也要孵得到`);
  for (const no of off.reach) assert.ok(on.ordinary.includes(no) || on.weather.includes(no), `${no} 普通蛋（或天氣蛋）孵得到`);
  console.log('summon-eggs ok'); process.exit(0);
}
const on = process.argv[2] === 'on';
if (on) globalThis.__SIANG_TEST__ = true;
const E = await import('../js/eggs.js'); const N = await import('../js/egg-names.js');
const { EGGS, CHARACTERS, WORLDS, worldOf, activePool, rollFor, JOIN_WHEN_OWNED } = E;
const live = N.EGG_REVAMP;
const at = new Date('2027-01-02T12:00:00+08:00');
const pool = (id, dex = {}) => activePool(EGGS[id], at, dex);
if (live) {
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
} else {
  assert.equal(EGGS.founder, undefined); assert.equal(EGGS.wish.name, '願望蛋'); assert.equal(EGGS.cipher.name, '暗號蛋'); assert.equal(EGGS.wish.pool['043'], 3); assert.equal(EGGS.ordinary.pool['043'], undefined);
}
const keys = (id) => Object.keys(EGGS[id]?.pool || {}).sort();
console.log(JSON.stringify({ star: keys('star'), ordinary: keys('ordinary'), weather: keys('weather'), reach: [...new Set(['ordinary', 'wish', 'cipher', 'weather'].flatMap(keys))] }));
