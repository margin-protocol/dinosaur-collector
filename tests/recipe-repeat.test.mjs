// 配方再調配（湘 12/7 選 A）：完成後同一組可以再放進研究室，天數照舊，每次都送紀念蛋（孵出來＝重複 ★+1）
import assert from 'node:assert/strict';
import { startBrew, finishBrews, brewDays, recipeOf, labStatus, DAY_MS } from '../js/lab.js';

const r = recipeOf('urban-together');
const now = Date.parse('2026-12-07T12:00:00+08:00');
const s = { dex: { 'CH-020': {}, 'CH-027': {} }, recipes: {}, gifts: { eggs: [] } };
assert.equal(brewDays(s, r), 3);
assert.equal(startBrew(s, r.id, { now }).repeat, false);
finishBrews(s, now + 3 * DAY_MS);
assert.equal(s.recipes[r.id].runs, 1);
s.dex['CH-028'] = { dup: 0 };
const again = startBrew(s, r.id, { now: now + 4 * DAY_MS });
assert.equal(typeof again, 'object', String(again));
assert.equal(again.repeat, true); assert.equal(again.days, 3);
assert.equal(labStatus(s, now + 4 * DAY_MS).days, 3);
assert.deepEqual(finishBrews(s, now + 7 * DAY_MS - 1), []);
finishBrews(s, now + 7 * DAY_MS);
assert.equal(s.gifts.eggs.filter((e) => e.character === 'CH-028').length, 2);
assert.equal(s.recipes[r.id].runs, 2);
assert.equal(s.lab, null);
console.log('recipe-repeat: PASS');
