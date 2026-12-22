// 無名雪人放冰箱（12/22 湘回報「點了沒反應」）：每天一句新的；同一天再點，不會重複畫面上那句
import assert from 'node:assert/strict';
import { fridgeSnow, snowState, meltSnow, SNOW_FRIDGE } from '../js/event-nl-extras.js';
const state = { events: {} }; const day = (n) => new Date(2026, 11, 20 + n, 20);
for (let d = 0; d < SNOW_FRIDGE.length; d++) {
  assert.equal(snowState(state, day(d)).fridgeToday, false);
  const first = fridgeSnow(state, day(d)); assert.equal(first.line, SNOW_FRIDGE[d]); assert.ok(first.fresh);
  assert.equal(snowState(state, day(d)).fridgeToday, true);
  let shown = first.line;
  for (const r of [0, 0.3, 0.7, 0.999]) { const { line } = fridgeSnow(state, day(d), () => r, shown); if (d) assert.notEqual(line, shown); assert.ok(SNOW_FRIDGE.indexOf(line) <= d); shown = line; }
  assert.equal(snowState(state, day(d)).heard, d + 1);
}
meltSnow(state, day(10)); assert.ok(snowState(state, day(10)).melted); assert.ok(!snowState(state, day(11)).melted);
console.log('nl-snow-fridge PASS');
