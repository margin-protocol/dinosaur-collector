// node --test tests/stale-build.mjs — 12/16 泰毅事件：舊版分頁把第五章紀錄刪掉。ensureBattle 留住不認識的關卡、用痕跡補回第五章
import test from 'node:test';
import assert from 'node:assert/strict';
const B = await import('../js/battle.js');
const IDS = ['honey-contract', 'dusk-chameleon', 'audit-owl', 'wage-devourer', 'tower-lord'];
const KS = B.WORKDAY_KEEPSAKES.map((k) => k.id);
const base = (extra = {}) => ({ dex: { '001': { at: '2026-11-01T00:00:00Z' } }, energy: 0, fossils: 0, affection: {}, gifts: { eggs: [] }, battle: { stages: { 'caramel-king': { stars: 3, best: 99, clears: 2, tries: 2 } }, train: {} }, ...extra });

test('unknown stages and keepsakes survive ensureBattle (future chapters)', () => {
  const s = base(); s.battle.stages['ch9-boss'] = { stars: 2, best: 50, clears: 1, tries: 3, firstAt: '2027-01-01T00:00:00Z' }; s.battle.keepsakes = { 'future-ks': '2027-01-01T00:00:00Z' }; s.battle.workdayEggAt = '2026-12-11T10:00:00Z';
  B.ensureBattle(s);
  assert.equal(s.battle.stages['ch9-boss'].clears, 1);
  assert.equal(s.battle.stages['ch9-boss'].firstAt, '2027-01-01T00:00:00Z');
  assert.equal(s.battle.keepsakes['future-ks'], '2027-01-01T00:00:00Z');
  assert.equal(s.battle.workdayEggAt, '2026-12-11T10:00:00Z');
});

test('owning No.142 restores all five chapter 5 clears and keepsakes', () => {
  const at = '2026-12-11T09:30:00.000Z';
  const s = base(); s.dex['142'] = { at };
  B.ensureBattle(s);
  for (const id of IDS) { assert.equal(s.battle.stages[id].clears, 1, id); assert.equal(s.battle.stages[id].firstAt, at); }
  for (const k of KS) assert.equal(s.battle.keepsakes[k], at);
  assert.equal(s.battle.workdayEggAt, at);
  assert.equal(B.grantWorkdayResident(s), false, '不會再發一顆 142');
});

test('unhatched 142 keepsake egg also counts', () => {
  const s = base(); s.gifts.eggs.push({ egg: 'keepsake', character: '142', from: 'main:5', at: '2026-12-11T09:00:00.000Z' });
  B.ensureBattle(s);
  assert.ok(IDS.every((id) => s.battle.stages[id].clears));
});

test('theater "before" marks restore the stages before them only', () => {
  const s = base(); s.battle.story = { 'main:dusk-chameleon:before': '2026-12-11T07:00:00.000Z', 'main:audit-owl:before': '2026-12-11T08:00:00.000Z' };
  B.ensureBattle(s);
  assert.equal(s.battle.stages['honey-contract'].clears, 1);
  assert.equal(s.battle.stages['dusk-chameleon'].clears, 1);
  assert.equal(s.battle.stages['dusk-chameleon'].firstAt, '2026-12-11T08:00:00.000Z');
  assert.ok(!s.battle.stages['audit-owl']?.clears);
  assert.deepEqual(Object.keys(s.battle.keepsakes).sort(), ['ws-contract', 'ws-note']);
  assert.ok(!s.battle.workdayEggAt);
});

test('no evidence = nothing added; real records untouched', () => {
  const s = base(); B.ensureBattle(s);
  assert.ok(IDS.every((id) => !s.battle.stages[id]));
  assert.ok(!s.battle.keepsakes);
  const t = base(); t.dex['142'] = { at: '2026-12-11T09:30:00.000Z' }; t.battle.stages['honey-contract'] = { stars: 3, best: 300, clears: 4, tries: 5, firstAt: '2026-12-11T06:00:00.000Z' };
  B.ensureBattle(t);
  assert.deepEqual({ ...t.battle.stages['honey-contract'] }, { stars: 3, best: 300, last: 0, clears: 4, tries: 5, firstAt: '2026-12-11T06:00:00.000Z' });
});
