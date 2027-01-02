// node --test tests/battle-recall.mjs — 討伐隊伍叫回來（湘 12/31）：沒獎勵、不休息，夜戰券和料理加成還回來
import test from 'node:test';
import assert from 'node:assert/strict';
process.env.TZ = 'Asia/Taipei';
import * as B from '../js/battle.js';
import { RECIPES } from '../js/kitchen.js';
const now = new Date('2026-11-28T14:00:00+08:00');
const team = ['001', '002', '003'];
const base = () => { const s = { dex: Object.fromEntries([...team, '004'].map((n) => [n, { at: 'x' }])), energy: 7, fossils: 3, battle: { stages: { mochi: { stars: 1, best: 1, last: 1, clears: 1, tries: 1 } }, train: {} }, wishEgg: { stock: 0 } }; B.ensureBattle(s); return s; };
const buff = { kind: 'power', value: 0.1, dish: RECIPES?.[0]?.id || 'x' };
test('recall: no reward, no rest, can go again at once', () => {
  const s = base(); const before = structuredClone(s);
  const r = B.startBattle(s, 'mochi', team, { now, rand: () => 0 });
  assert.equal(B.canRetry(s, r.id), true);
  const out = B.recallBattle(s, r.id, new Date(now.getTime() + 60e3));
  assert.deepEqual([out.ticket, out.meal], [false, false]);
  assert.deepEqual(s.battle, before.battle); assert.equal(s.energy, 7); assert.equal(s.fossils, 3);
  assert.equal(typeof B.startBattle(s, 'mochi', team, { now }), 'object');
});
test('finished or unknown team cannot be recalled', () => {
  const s = base(); const r = B.startBattle(s, 'mochi', team, { now });
  assert.equal(B.recallBattle(s, r.id, new Date(r.until)), null); assert.equal(B.recallBattle(s, 'nope', now), null);
  assert.equal(s.battle.active.length, 1);
});
test('night ticket comes back, never above the cap', () => {
  const s = base(); const r = B.startBattle(s, 'mochi', team, { now, night: true });
  assert.equal(B.nightTickets(s, now), 0);
  assert.equal(B.recallBattle(s, r.id, now).ticket, true); assert.equal(B.nightTickets(s, now), 1);
  s.battle.nightDay = B.nightDayKey(now); s.battle.nightTix = 3;
  const r2 = B.startBattle(s, 'mochi', team, { now, night: true }); s.battle.nightTix = 3;
  assert.equal(B.recallBattle(s, r2.id, now).ticket, false); assert.equal(B.nightTickets(s, now), 3);
});
test('meal buff comes back; a newer meal is kept', () => {
  const s = base(); s.kitchen = { buffs: { '002': { ...buff } } };
  const r = B.startBattle(s, 'mochi', team, { now }); assert.equal(s.kitchen.buffs['002'], undefined);
  assert.equal(B.recallBattle(s, r.id, now).meal, true); assert.deepEqual(s.kitchen.buffs['002'], buff);
  const r2 = B.startBattle(s, 'mochi', team, { now }); s.kitchen.buffs['002'] = { ...buff, value: 0.2 };
  assert.equal(B.recallBattle(s, r2.id, now).meal, false); assert.equal(s.kitchen.buffs['002'].value, 0.2);
});
test('wild foe that left overnight: warns it cannot be fought again', () => {
  const s = base(); const w = s.battle.wild.list[0].key;
  const r = B.startBattle(s, w, team, { now }); assert.equal(typeof r, 'object', String(r)); assert.equal(B.canRetry(s, r.id), true);
  s.battle.wild = { ...s.battle.wild, list: [] }; assert.equal(B.canRetry(s, r.id), false);
});
