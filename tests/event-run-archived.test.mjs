// 封存後才收的活動戰報：代幣直接換能量，不會卡在背包（12/21 抓到：1/3 派出、1/4 封存後才收）
import assert from 'node:assert/strict';
import { EVENT_DEFS, progressOf, settleLeftovers, recordEventRun } from '../js/events.js';

const def = EVENT_DEFS.nl;
def.start = '2026-12-20T12:00:00+08:00';
const D = 86400e3, startMs = Date.parse(def.start), arch = startMs + (def.shopDays + 1) * D;
const stageId = Object.keys(def.stages)[0];
const win = { win: true, stars: 3, score: 100 };
const mk = () => { const s = { energy: 0, events: {} }; const p = progressOf(s, 'nl'); p.stages[stageId] = { stars: 3, best: 100, clears: 1, tries: 1 }; p.dailyWinDay = 'x'; return s; };

// 活動中：照常拿星火
{ const s = mk(); const r = recordEventRun(s, 'nl', stageId, win, { now: new Date(startMs + D) });
  assert.ok(r.tokens > 0); assert.equal(r.leftoverEnergy, undefined); assert.equal(s.events.nl.tokens, r.tokens + (r.daily || 0)); assert.equal(s.energy, 0); }

// 封存後、已結算：這場的星火全部換能量，背包不留
{ const s = mk(); progressOf(s, 'nl').tokens = 40; settleLeftovers(s, arch); assert.equal(s.energy, 40);
  const r = recordEventRun(s, 'nl', stageId, win, { now: new Date(arch + 60e3) });
  assert.ok(r.leftoverEnergy > 0); assert.equal(s.events.nl.tokens, 0); assert.equal(s.energy, 40 + r.leftoverEnergy);
  assert.equal(settleLeftovers(s, arch + D).length, 0); }

// 封存後、還沒結算：這場換能量，之後結算只換原本的星火
{ const s = mk(); progressOf(s, 'nl').tokens = 10;
  const r = recordEventRun(s, 'nl', stageId, win, { now: new Date(arch) });
  assert.ok(r.leftoverEnergy > 0); assert.equal(s.events.nl.tokens, 10);
  settleLeftovers(s, arch); assert.equal(s.energy, 10 + r.leftoverEnergy); assert.equal(s.events.nl.tokens, 0); }

console.log('event-run-archived ok');
