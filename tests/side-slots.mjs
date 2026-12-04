// 支線三隊專屬（湘 12/4）：支線不佔主線隊伍，主線隊伍也不能拿去打支線。
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = true;
const battle = await import('../js/battle.js');
const st = (enemies) => ({ dex: {}, battle: { active: enemies.map((enemy) => ({ enemy })) } });
const main = battle.teamSlots(st([]));
assert.equal(battle.SIDE_EXTRA_SLOTS, 3);
// 主線全滿：支線照樣能派
const full = st(Array.from({ length: main }, (_, i) => `e${i}`));
assert.equal(battle.slotFull(full, 'x'), true);
assert.equal(battle.slotFull(full, 'side:animals:ani-1'), false);
// 支線三隊滿：第四隊不能派，也不會吃主線隊伍
const side3 = st(['side:a:1', 'side:a:2', 'side:a:3']);
assert.equal(battle.slotFull(side3, 'side:a:4'), true);
assert.equal(battle.slotUse(side3).used, 0);
assert.equal(battle.slotFull(side3, 'x'), false);
console.log('side-slots ok');
// 週獎勵（湘 12/4）：每關本週第一次打贏給首通一半化石＋1 顆糖，同一週再贏回到一般重複獎勵
const side = await import('../js/side.js');
const s2 = { dex: {}, fossils: 0, battle: { stages: {} } };
const win = { win: true, stars: 3, score: 100 };
const run = (d) => side.recordSideRun(s2, 'island', 'isl-1', win, [], { now: new Date(d), rand: () => 0.99 });
const g1 = run('2026-12-07T12:00:00+08:00'); assert.equal(g1.first, true); assert.equal(g1.fossils, 10);
const g2 = run('2026-12-08T12:00:00+08:00'); assert.equal(g2.weekly, false); assert.equal(g2.fossils, 2); assert.equal(g2.candy, 0);
const g3 = run('2026-12-14T12:00:00+08:00'); assert.equal(g3.weekly, true); assert.equal(g3.fossils, 5); assert.equal(g3.candy, 1);
const g4 = run('2026-12-15T12:00:00+08:00'); assert.equal(g4.weekly, false); assert.equal(g4.fossils, 2);
// 存檔整理後週記號留著
const kept = JSON.parse(JSON.stringify(s2)); assert.equal(side.ensureSide(kept).lines.island.stages['isl-1'].wk, s2.side.lines.island.stages['isl-1'].wk);
console.log('side-weekly ok');
// 週獎勵用台灣時間換週（不看裝置時區）：台灣週一 00:05 就算新的一週
assert.equal(side.twWeekKey(new Date('2026-12-20T16:05:00Z')), '2026-12-21');
assert.equal(side.twWeekKey(new Date('2026-12-20T15:55:00Z')), '2026-12-14');
console.log('side-week-tz ok');
