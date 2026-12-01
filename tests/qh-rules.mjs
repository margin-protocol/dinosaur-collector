// 權衡之書《千金之重》規則（湘 12/1）：選三位顧問、調查花時間、顧問專屬調查、解鎖方案、看見延遲後果、簽署、來信、回音
import assert from 'node:assert/strict';
import * as qh from '../js/qh.js';
import { EVENTS, ADVISORS } from '../js/qh-data.js';

assert.equal(qh.newRun(['wen', 'du']), null, '要剛好三位');
const r = qh.newRun(['wen', 'du', 'jian']);
assert.deepEqual(r.meters, { fund: 80, trust: 65, share: 75, rep: 70, family: 60 });
qh.enterEvent(r, 'E02');
assert.equal(r.time, 3);
// 沒帶程不言：看不到他的調查
assert.ok(!qh.looksOf(r).some((l) => l.by === 'cheng'));
assert.equal(qh.look(r, 'law'), null);
// 沒調查前：C、E 沒出現
assert.deepEqual(qh.optionsOf(r).map((o) => o.key), ['A', 'B', 'D']);
assert.equal(qh.hiddenOptions(r), 2);
qh.look(r, 'list'); qh.look(r, 'forecast'); qh.look(r, 'story');
assert.equal(r.time, 0);
assert.equal(qh.look(r, 'books'), null, '時間用完不能再查');
assert.deepEqual(qh.optionsOf(r).map((o) => o.key), ['A', 'B', 'C', 'D', 'E']);
// 聽過聞止水的故事：A 的小鎮後果看得見
assert.deepEqual(qh.optionsOf(r).find((o) => o.key === 'A').seen.map((x) => x.key), ['a-town']);
// 簽 A
const last = qh.decide(r, 'A');
assert.deepEqual(last.delta, { fund: 10, trust: -15, share: 8, rep: -6 });
assert.equal(qh.pendingCount(r), 2); assert.equal(qh.pendingKnown(r).length, 1);
assert.equal(qh.decide(r, 'B'), null, '簽過不能再簽');
assert.equal(qh.toLetter(r).from, '包裝線的阿芳');
const echo = qh.toEcho(r);
assert.deepEqual(echo.map((e) => [e.key, e.known]), [['a-town', true], ['a-suit', false]]);
assert.ok(r.flags.includes('e02-layoff'));
assert.equal(qh.pendingCount(r), 0);
// 收信進存檔
const state = { qh: { run: r } };
qh.finishRun(state);
assert.ok(state.qh.letters.E02A); assert.equal(state.qh.runs, 1); assert.ok(!state.qh.run);
// 資金歸零：提早結束
const r2 = qh.newRun(['wen', 'du', 'jian']); qh.enterEvent(r2, 'E02'); r2.meters.fund = 15; qh.decide(r2, 'B');
assert.equal(r2.early, 'fund');
// 資料檢查：每個 need／reveal／by 都對得上
for (const [at, ev] of Object.entries(EVENTS)) {
  const keys = new Set(Object.values(ev.options).flatMap((o) => (o.later || []).map((l) => l.key)));
  for (const l of ev.look) {
    if (l.by) assert.ok(ADVISORS[l.by], `${at} ${l.key} by`);
    if (l.reveal) assert.ok(keys.has(l.reveal), `${at} ${l.key} reveal ${l.reveal}`);
  }
  for (const [k, o] of Object.entries(ev.options)) { if (o.need) assert.ok(ev.look.some((l) => l.key === o.need), `${at} ${k} need`); assert.ok(o.letter, `${at} ${k} letter`); }
}
console.log('qh-rules ok');
