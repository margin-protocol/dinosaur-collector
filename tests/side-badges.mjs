// 支線打贏徽章 3 枚、王 5 枚（湘 12/6：特訓開到 10 級，支線多給徽章），輸了 0
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = true;
const battle = await import('../js/battle.js');
const side = await import('../js/side.js');
const { CHARACTERS } = await import('../js/eggs.js');
assert.deepEqual(side.SIDE_BADGES, { win: 3, boss: 5, full: 2 });
const county = Object.keys(CHARACTERS).filter((no) => CHARACTERS[no]?.series === 'county').slice(0, 3);
const mk = () => { const s = { dex: {}, affection: {}, battle: { stages: Object.fromEntries(Object.keys(battle.ENEMIES).map((k) => [k, { clears: 1, stars: 3 }])), active: [], train: {}, badges: 0 }, side: { lines: { island: { stages: Object.fromEntries(['isl-1', 'isl-2', 'isl-3', 'isl-4', 'isl-5'].map((k) => [k, { clears: 1, stars: 3 }])) } } } };
  for (const no of county) { s.dex[no] = { dup: 5 }; s.affection[no] = { pts: 150 }; s.battle.train[no] = 10; } return s; };
for (const [stage, boss] of [['isl-1', false], ['isl-5', true]]) {
  const s = mk(); const b = battle.startBattle(s, `side:island:${stage}`, county, { rand: () => 0 });
  assert.equal(typeof b, 'object', String(b)); assert.equal(b.report.win, true);
  assert.equal(b.report.loot.badges, boss ? 7 : 5, stage); assert.equal(b.report.loot.fullSeries, 2); // 三位都是縣市小湘 +2
}
const other = Object.keys(CHARACTERS).find((no) => CHARACTERS[no]?.series === 'daily');
{ const s = mk(); s.dex[other] = { dup: 5 }; s.affection[other] = { pts: 150 }; s.battle.train[other] = 10; const b = battle.startBattle(s, 'side:island:isl-1', [county[0], county[1], other], { rand: () => 0 }); assert.equal(b.report.win, true); assert.equal(b.report.loot.badges, 3); assert.equal(b.report.loot.fullSeries, undefined); }
const s = mk(); const lose = battle.startBattle(s, 'side:island:isl-1', [county[0]], { rand: () => 0.999 });
if (!lose.report.win) assert.equal(lose.report.loot.badges, 0);
console.log('side-badges ok');
{ // 收戰報：徽章入帳＋戰報寫出全隊加成
  const s = mk(); const b = battle.startBattle(s, 'side:island:isl-1', county, { rand: () => 0, now: new Date('2026-12-07T10:00:00+08:00') });
  const got = battle.collectBattle(s, b.id, new Date('2026-12-08T10:00:00+08:00'), () => 0.99);
  assert.equal(s.battle.badges, 5); assert(got.gains.some((g) => g.includes('（含全隊都是縣市小湘 +2）')), got.gains.join('|'));
}
