// node --test tests/gugu-stars.mjs — 咕咕書架：爬過的層可以重刷、每層記最高星、星星累積自動發獎勵（湘 12/3，測試服）
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = true;
const B = await import('../js/battle.js');
const G = await import('../js/gugu.js');
const { ownedTitles } = await import('../js/titles.js');
const TEAM = ['015', '061', '088'];
const base = () => { const s = { dex: Object.fromEntries(TEAM.map((n) => [n, { at: 'x', dup: 5 }])), affection: Object.fromEntries(TEAM.map((n) => [n, { pts: 99999 }])), energy: 0, fossils: 0, battle: { stages: { 'caramel-king': { stars: 3, best: 9, last: 9, clears: 1, tries: 1 } }, train: Object.fromEntries(TEAM.map((n) => [n, 5])) }, wishEgg: { stock: 0 } }; B.ensureBattle(s); return s; };
let t0 = new Date('2026-12-03T14:00:00+08:00').getTime();
const fight = (s, rand = () => 0) => { const now = new Date(t0 += 6 * 3600e3); const r = B.startBattle(s, 'gugu', TEAM, { now, rand }); assert.equal(typeof r, 'object', r); return B.collectBattle(s, r.id, new Date(now.getTime() + 3 * 3600e3), rand); };

test('選爬過的層重刷：戰力照那層算、不會往上爬、只留最高星', () => {
  const s = base();
  fight(s); fight(s); fight(s); assert.equal(G.shelfCleared(s), 3);
  s.battle.gugu.stars[2] = 2; // 假裝第 2 層第一次只拿兩星
  s.battle.gugu.pick = 2; assert.equal(B.enemyFor(s, 'gugu').floor, 2); assert.equal(B.enemyFor(s, 'gugu').power, G.floorPower(2));
  const out = fight(s);
  assert.equal(G.shelfCleared(s), 3, '重刷不會往上爬'); assert.equal(out.gugu.floor, undefined);
  assert.deepEqual(out.gugu.starUp, { floor: 2, from: 2, to: 3 }); assert.equal(G.floorStars(s, 2), 3);
  assert.ok(out.gains.some((g) => /第 2 層 ★★★/.test(g)));
  // 比較低的星不會蓋掉
  G.recordGugu(s, { win: true, floor: 2, stars: 1 }, () => 0.9); assert.equal(G.floorStars(s, 2), 3);
  // 還沒爬到的層不能選：超過最新一層就回到最新一層
  s.battle.gugu.pick = 9; assert.equal(B.enemyFor(s, 'gugu').floor, 4);
  // 存檔整理後欄位還在
  s.battle.gugu.pick = 2; B.ensureBattle(s); assert.equal(s.battle.gugu.pick, 2); assert.equal(s.battle.gugu.stars[2], 3);
});

test('舊存檔爬過的層沒有紀錄：至少算 1 星；星星滿 3 顆自動發獎勵、不重複', () => {
  const s = base(); s.battle.gugu = { floor: 10, dry: 0 }; B.ensureBattle(s);
  assert.equal(G.totalStars(s), 10); assert.equal(G.floorStars(s, 11), 0);
  const b0 = s.battle.badges; const e0 = s.energy; const f0 = s.fossils;
  const got = G.grantStarRewards(s); assert.deepEqual(got.map((r) => r.at), [3, 6, 9]);
  assert.equal(s.battle.badges - b0, 6); assert.equal(s.energy - e0, 150); assert.equal(s.fossils, f0, '小獎不給化石');
  assert.equal(G.grantStarRewards(s).length, 0, '同一份不會發兩次');
  assert.equal(G.nextStarReward(s).at, 12);
});

test('星星獎勵表：每 3 顆一份、化石合計 45、滿 90 顆有稱號', () => {
  assert.equal(G.STAR_REWARDS.length, 30); assert.deepEqual(G.STAR_REWARDS.slice(0, 3).map((r) => r.at), [3, 6, 9]);
  assert.equal(G.STAR_REWARDS.reduce((n, r) => n + (r.fossils || 0), 0), 45);
  assert.equal(G.STAR_REWARDS.reduce((n, r) => n + (r.wish || 0), 0), 3);
  const s = base(); s.battle.gugu = { floor: 30, dry: 0, stars: Object.fromEntries(Array.from({ length: 30 }, (_, i) => [i + 1, 3])) };
  assert.equal(G.totalStars(s), 90); G.grantStarRewards(s); assert.equal(s.wishEgg.stock, 3);
  assert.ok(ownedTitles(s).find((t) => t.key === 'special:gugu-fullstar').owned);
});

test('書架三星門檻 SHELF.three（12/6 特訓開到 10 級後改回 1.6），特訓上限 10 級', () => {
  assert.equal(G.SHELF.three, 1.6);
  assert.equal(B.threeStarOf({ floor: 30 }), 1.6);
  assert.equal(B.MAX_TRAIN, 10); assert.equal(B.TRAIN_COST.length, 10);
  assert.equal(B.starsOf(740 / 396, true, B.threeStarOf({ floor: 30 })), 3); // 最強隊全滿（特訓 10）三星
  assert.equal(B.starsOf(575.5 / 396, true, B.threeStarOf({ floor: 30 })), 2); // 特訓 5 的全滿只有二星
});
