// 支線打贏徽章 3 枚、王 5 枚（湘 12/6：特訓開到 10 級，支線多給徽章），輸了 0
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = true;
const battle = await import('../js/battle.js');
const side = await import('../js/side.js');
const { CHARACTERS } = await import('../js/eggs.js');
assert.deepEqual(side.SIDE_BADGES, { win: 3, boss: 5 });
const county = Object.keys(CHARACTERS).filter((no) => CHARACTERS[no]?.series === 'county').slice(0, 3);
const mk = () => { const s = { dex: {}, affection: {}, battle: { stages: Object.fromEntries(Object.keys(battle.ENEMIES).map((k) => [k, { clears: 1, stars: 3 }])), active: [], train: {}, badges: 0 }, side: { lines: { island: { stages: Object.fromEntries(['isl-1', 'isl-2', 'isl-3', 'isl-4', 'isl-5'].map((k) => [k, { clears: 1, stars: 3 }])) } } } };
  for (const no of county) { s.dex[no] = { dup: 5 }; s.affection[no] = { pts: 150 }; s.battle.train[no] = 10; } return s; };
for (const [stage, boss] of [['isl-1', false], ['isl-5', true]]) {
  const s = mk(); const b = battle.startBattle(s, `side:island:${stage}`, county, { rand: () => 0 });
  assert.equal(typeof b, 'object', String(b)); assert.equal(b.report.win, true);
  assert.equal(b.report.loot.badges, boss ? 5 : 3, stage);
}
const s = mk(); const lose = battle.startBattle(s, 'side:island:isl-1', [county[0]], { rand: () => 0.999 });
if (!lose.report.win) assert.equal(lose.report.loot.badges, 0);
console.log('side-badges ok');
