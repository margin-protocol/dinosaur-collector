// 冬夜回郵：小舖封存後回信不發星火，直接發能量（湘 12/7 抓到的 bug）
import assert from 'node:assert/strict';
import { EVENT_DEFS, progressOf, settleLeftovers } from '../js/events.js';
import { replyLetter } from '../js/event-nl-extras.js';

const def = EVENT_DEFS.nl;
const start = '2026-12-20T12:00:00+08:00';
def.start = start;
const D = 86400e3, startMs = Date.parse(start);
const mk = (firstAtMs) => { const s = { energy: 0, events: {} }; const p = progressOf(s, 'nl'); p.stages['nl-05'] = { clears: 1, firstAt: new Date(firstAtMs).toISOString() }; return s; };

// 活動中：+5 星火
{ const s = mk(startMs + D); const r = replyLetter(s, 1, 'a', new Date(startMs + 2 * D));
  assert.equal(r.tokens, 5); assert.equal(r.energy, 0); assert.equal(s.events.nl.tokens, 5); assert.equal(s.energy, 0); }

// 小舖期：還是星火
{ const s = mk(startMs + D); const r = replyLetter(s, 2, 'b', new Date(startMs + (def.battleDays + 1) * D));
  assert.equal(r.tokens, 5); assert.equal(s.events.nl.tokens, 5); }

// 封存後、已結算：回第 28 封 → 能量，不留星火
{ const s = mk(startMs + (def.battleDays - 1) * D); const arch = startMs + (def.shopDays + 1) * D;
  progressOf(s, 'nl').tokens = 40; settleLeftovers(s, arch); assert.equal(s.energy, 40);
  const r = replyLetter(s, 28, 'a', new Date(arch));
  assert.equal(r.tokens, 0); assert.equal(r.energy, 5); assert.equal(s.energy, 45); assert.equal(s.events.nl.tokens, 0);
  assert.equal(settleLeftovers(s, arch + D).length, 0); }

// 封存後、還沒結算：也直接給能量，之後結算只換原本的星火
{ const s = mk(startMs + (def.battleDays - 1) * D); const arch = startMs + (def.shopDays + 1) * D;
  progressOf(s, 'nl').tokens = 10;
  const r = replyLetter(s, 4, 'a', new Date(arch)); assert.equal(r.energy, 5); assert.equal(s.energy, 5);
  settleLeftovers(s, arch); assert.equal(s.energy, 15); assert.equal(s.events.nl.tokens, 0); }

// 第 30 封（寫給玩家）封存後也不給
{ const s = mk(startMs - 20 * D); const arch = startMs + (def.shopDays + 1) * D;
  const r = replyLetter(s, 30, 'a', new Date(arch)); assert.equal(r.energy, 0); assert.equal(r.tokens, 0); assert.equal(s.energy, 0); }

console.log('event-nl-letters-archived ok');
