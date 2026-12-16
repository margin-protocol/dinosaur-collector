// node tests/ti-birthday.mjs — ㄊㄧ生日特別篇：16 件一次開、四數值、結局判定、TRUE END 要默契、PD 小卡、結局送居民
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = true;
const tb = await import('../js/ti-birthday.js');
const t = (s) => Date.parse(s);
assert.equal(tb.CASES.length, 16); assert(tb.CASES.at(-1).boss);
assert.equal(tb.openCount(t('2026-12-15T23:59:00+08:00'), false), 0);
assert.equal(tb.openCount(t('2026-12-16T00:00:00+08:00'), false), 16, '湘 12/16：一次全開');

assert.equal(tb.openCount(t('2026-12-19T09:00:00+08:00'), false), 16);
for (const cs of tb.CASES) { for (const k of ['approve', 'reject', 'amend']) { assert(cs.opts[k]?.r, `${cs.id} ${k}`); } assert(!/熊貓|泰毅/.test(JSON.stringify(cs)), `${cs.id} 名字寫ㄊㄧ`); }
const now = t('2026-12-19T12:00:00+08:00');
const play = (picks, { siang = false } = {}) => {
  const s = {}; tb.startRun(s, now); let r;
  for (let i = 0; i < 16; i++) {
    if (i === 15 && siang) { assert(tb.canSiang(s), '默契夠就能交給小湘'); r = tb.decide(s, 'siang', now, { test: false }); break; }
    r = tb.decide(s, typeof picks === 'function' ? picks(i) : picks, now, { test: false });
    if (r.ending) break;
  }
  return { s, r };
};
// 湘 12/16：開跑當天就能一路審到 BOSS；開跑前一件都不能審
{ const s = {}; tb.startRun(s); for (let i = 0; i < 16; i++) assert(tb.decide(s, 'reject', t('2026-12-16T10:00:00+08:00'), { test: false }), `第 ${i + 1} 件`); }
{ const s = {}; tb.startRun(s); assert.equal(tb.decide(s, 'reject', t('2026-12-15T10:00:00+08:00'), { test: false }), null); }
{ const { r, s } = play('reject'); assert.equal(r.ending, 'END03'); assert.equal(s.fossils, 50, '第一次結局 50 化石'); assert.equal(r.fossils, 50); assert(s.tiBday.pd['PD-007'], '小湘兩件都退'); assert(s.tiBday.pd['PD-009']); }
{ const { r } = play('amend'); assert.equal(r.ending, 'END02'); }
{ const { r, s } = play('approve'); assert.equal(r.ending, 'END04', '一直核准焦慮爆表'); assert(s.tiBday.pd['PD-004']); }
// 補件拉高默契 → BOSS 可以交給小湘
{ const { r, s } = play('amend', { siang: true }); assert.equal(r.ending, 'TRUE'); assert(s.tiBday.pd['PD-010']); assert(s.tiBday.pd['PD-008']); }
// 同一個結局第二次不再給
{ const s = {}; for (let k = 0; k < 2; k++) { tb.startRun(s, now); for (let i = 0; i < 16; i++) { const r = tb.decide(s, 'reject', now, { test: false }); if (r.ending) break; } } assert.equal(s.fossils, 50); }
// 混著審 → 準時下班
{ const { r } = play((i) => ['reject', 'amend', 'approve', 'reject', 'approve'][i % 5]); assert.equal(r.ending, 'END01'); }
// 幸福路線
{ const joyPick = (i) => { const cs = tb.CASES[i]; let best = 'approve', v = -99; for (const k of ['approve', 'reject', 'amend']) { const d = cs.opts[k].d; const sc = (d.joy || 0) * 2 - (d.anx || 0); if (sc > v) { v = sc; best = k; } } return best; };
  const { r } = play(joyPick); assert.equal(r.ending, 'END05'); }
// 結局送居民：還沒上架不送；上架後任一結局送 first、TRUE 送 true
{ const s = { dex: {} }; s.tiBday = { endings: { END01: 'x' } };
  assert.deepEqual(tb.grantRewards(s, {}, now), [], '居民不在就不送');
  tb.REWARD_NOS.first = 'X1'; tb.REWARD_NOS.three = 'X2'; tb.REWARD_NOS.true = 'X3'; tb.REWARD_NOS.pd = 'X4';
  const ch = { X1: {}, X2: {}, X3: {} };
  assert.deepEqual(tb.grantRewards(s, ch, now), ['X1']); assert.deepEqual(tb.grantRewards(s, ch, now), [], '只送一次');
  s.tiBday.endings.END02 = 'x'; s.tiBday.endings.TRUE = 'x';
  assert.deepEqual(tb.grantRewards(s, ch, now).sort(), ['X2', 'X3']);
  assert.equal(s.gifts.eggs.length, 3);
  for (const p of tb.PD) s.tiBday.pd[p.id] = 'x'; assert.deepEqual(tb.grantRewards(s, { ...ch, X4: {} }, now), ['X4'], 'PD 十張收齊送'); }
{ const E = await import('../js/eggs.js'); for (const no of ['130', '131', '132', '133']) assert(E.CHARACTERS[no], no); }
// 稱號：登入送一次；信沒交（body 空）不送
{ const s = { seenIntro: true, letters: { mail: [] } }; assert.deepEqual(tb.checkIn(s, now), { letter: true, ti: false, title: true }, '還沒打出 TRUE END 不寄ㄊㄧ的信'); assert.equal(s.letters.mail[0].from, '小湘'); assert.deepEqual(tb.checkIn(s, now), { letter: false, ti: false, title: false }, '只送一次');
  s.tiBday.endings = { TRUE: 'x' }; assert.deepEqual(tb.checkIn(s, now), { letter: false, ti: true, title: false }, 'TRUE END 後寄ㄊㄧ的信'); assert.equal(s.letters.mail[1].from, 'ㄊㄧ'); assert.equal(s.letters.mail[1].gift.amount, 100); assert.equal(tb.checkIn(s, now).ti, false, 'ㄊㄧ的信只寄一次'); }
// 連點：畫面上是 BD-001，第二下帶的還是 BD-001，不能審到 BD-002
{ const s = {}; tb.startRun(s, now); assert(tb.decide(s, 'approve', now, { test: false, caseId: 'BD-001' })); assert.equal(tb.decide(s, 'approve', now, { test: false, caseId: 'BD-001' }), null, '第二下不審'); assert.equal(s.tiBday.run.i, 1); }
console.log('ti birthday: double-tap guard, all cases open, endings END02/03/04/05/TRUE, PD cards, rewards once, title PASS');
