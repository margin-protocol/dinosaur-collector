// 湘 12/14：支線每週輪替，新的一開舊的就收（討伐頁、首頁都只留本週那條）；已出征的隊伍照樣回來
import assert from 'node:assert/strict';
const side = await import('../js/side.js');
const battle = await import('../js/battle.js');
const T = (s) => Date.parse(s);
const wk1 = T('2026-12-15T12:00:00+08:00'), wk2 = T('2026-12-22T12:00:00+08:00');
assert.equal(side.weeklyNow(wk1).line.id, 'animals');
assert.equal(side.weeklyNow(wk2).line.id, 'weather');
// 12/21 天氣一開：萬物不能再派，天氣可以
assert.equal(side.lineOpen('animals', wk1), true);
assert.equal(side.lineOpen('animals', wk2), false);
assert.equal(side.lineOpen('weather', wk2), true);
// 下檔的常駐線（島嶼）不能再派
assert.equal(side.SIDE_LINES.island.retired, true);
assert.equal(side.lineOpen('island', wk1), false);
const st = { dex: {}, battle: { stages: { [side.SIDE_UNLOCK]: { clears: 1 } } } };
assert.equal(side.stageLock(st, 'animals', 'ani-1', wk1), null);
assert.match(side.stageLock(st, 'animals', 'ani-1', wk2), /沒有開放/);
assert.equal(side.stageLock(st, 'weather', 'wea-1', wk2), null);
assert.match(side.stageLock(st, 'island', 'isl-1', wk1), /沒有開放/);
// 已經派出去的隊伍：enemyFor 靠 snapshot 照樣找得到，能回來領
const snap = side.sideEnemy('animals', 'ani-1');
const out = { dex: {}, battle: { active: [{ enemy: snap.key, snapshot: snap }] } };
assert.equal(battle.enemyFor(out, snap.key)?.name, snap.name);
console.log('side-rotation ok');
