// 今天的三件事（健檢 E15）：什麼算做過、每天換新的、三件怎麼挑、做完之後接哪一件
import assert from 'node:assert/strict';
import { KINDS, tally, ensureToday, restartToday, markToday, doneToday, threeOf } from '../js/today.js';
import { hydrateProgression } from '../js/progression.js';
import { todayKey } from '../js/wishes.js';
import { ensureSudoku, openPage, playOf, puzzleOf, enter } from '../js/sudoku.js';

const DAY = '2026-12-23', NEXT = '2026-12-24';
const none = { care: false, adventure: false, story: false };
const blank = () => hydrateProgression({ seenIntro: true, egg: { id: 'origin', warmth: 0, since: '2026-12-01T00:00:00Z' }, dex: {}, energy: 0, fossils: 0, hatched: 0, wishes: null });
const start = () => { const s = blank(); delete s.today; ensureToday(s, DAY); return s; };

// ── 什麼算做過：當天第一次打開之後才發生的才算
for (const [kind, what, act] of [
  ['care', '餵蛋', (s) => { s.player.stats.fed += 10; }], ['care', '做願望', (s) => { s.player.stats.wishes += 1; }], ['care', '破殼', (s) => { s.hatched += 1; }],
  ['care', '摸摸頭', (s) => { s.bonus.total.pets += 1; }], ['care', '點她', (s) => { s.bonus.total.taps += 1; }], ['care', '餵布丁', (s) => { s.bonus.total.snacks += 1; }],
  ['adventure', '派人出門', (s) => { s.errands.departed = (s.errands.departed || 0) + 1; }], ['adventure', '討伐出發', (s) => { s.battle.active = [...(s.battle.active || []), { nos: ['001'] }]; }], ['adventure', '探索附近', (s) => { s.bonus.total.explores += 1; }],
  ['adventure', '讀完《潮汐之下》今天的第一章', (s) => { s.tide = { ...(s.tide || {}), eggDay: DAY }; }],
  ['story', '讀紙條', (s) => { s.letters.read = { ...(s.letters.read || {}), x: 1 }; }], ['story', '看劇場', (s) => markToday(s, 'story')],
]) {
  const s = start(); assert.deepEqual(doneToday(s, DAY), none, '剛打開什麼都還沒做'); act(s);
  assert.deepEqual(doneToday(s, DAY), { ...none, [kind]: true }, `${what}算${kind}`);
}
// 解完數獨算冒險（每日題、謎題本都算），填到一半不算
for (const level of ['easy1', 'book']) {
  const s = start(); s.today.date = todayKey(); const day = todayKey(); ensureSudoku(s, day); if (level === 'book') openPage(s, 1, day);
  const { solution } = puzzleOf(playOf(s, level, day), level); const blanks = [...playOf(s, level, day).g].flatMap((ch, i) => (ch === '0' ? [i] : [])); const last = blanks.pop();
  for (const i of blanks) enter(s, level, day, i, solution[i], 1);
  assert.deepEqual(doneToday(s, day), none, '還差一格不算'); assert.equal(enter(s, level, day, last, solution[last], 1).solved, true); assert.deepEqual(doneToday(s, day), { ...none, adventure: true }, `${level} 解完算冒險`);
}
// 昨天做過的不算今天；同一天再打開不會重算；換日換新的
{ const s = start(); s.player.stats.fed += 30; ensureToday(s, DAY); assert.equal(doneToday(s, DAY).care, true, '同一天重開，做過的還在');
  assert.deepEqual(doneToday(s, NEXT), none, '過了半夜，還沒整理存檔之前也不會算成做過'); ensureToday(s, NEXT); assert.deepEqual(doneToday(s, NEXT), none); assert.equal(s.today.base.care, tally(s).care); }
// 收戰報：出發那天已經算過，數字只會往上，不會扣回去
{ const s = blank(); delete s.today; s.battle.active = [{ nos: ['001'] }]; ensureToday(s, DAY); s.battle.active = []; s.battle.total = (s.battle.total || 0) + 1; assert.equal(doneToday(s, DAY).adventure, false, '昨晚派出去的隊伍，今天收戰報不算今天的冒險'); }
// 新玩家走完第一次流程：那些不算，三件事從這裡開始
{ const s = start(); s.player.stats.fed += 100; s.hatched = 1; s.errands.departed = 1; restartToday(s, DAY); assert.deepEqual(doneToday(s, DAY), none); }
// 舊存檔、壞掉的存檔都補得起來
for (const bad of [undefined, null, 'x', [], { date: DAY }, { date: DAY, base: 'x', mark: 'y' }, { date: DAY, base: { care: 'NaN' }, mark: ['story', 'zzz', 3] }]) {
  const s = blank(); if (bad === undefined) delete s.today; else s.today = bad;
  const out = hydrateProgression(structuredClone(s)); ensureToday(out, DAY); assert.deepEqual(Object.keys(out.today).sort(), ['base', 'date', 'mark']); assert.deepEqual(Object.keys(out.today.base), KINDS); assert.ok(out.today.mark.every((x) => KINDS.includes(x)));
}

// ── 三件怎麼挑
const item = (kind, key, flag = '') => ({ kind, key, label: key, urgent: flag === 'urgent', spare: flag === 'spare' });
const list = [item('care', 'wish'), item('care', 'pet'), item('adventure', 'errand'), item('adventure', 'battle'), item('story', 'letter'), item('story', 'archive', 'spare'), item('', 'wheel')];
{ const { three, finished, lead } = threeOf(list, none, { date: DAY, steady: true }); assert.deepEqual(three.map((x) => x.item.key), ['wish', 'errand', 'letter'], '剛開始玩：照順序帶'); assert.equal(finished, false); assert.equal(lead.key, 'wish'); }
{ const picks = new Set(), same = new Set(); for (let d = 1; d <= 28; d++) { const date = `2026-12-${String(d).padStart(2, '0')}`; const a = threeOf(list, none, { date }).three; picks.add(a[0].item.key); same.add(a[1].item.key); assert.deepEqual(threeOf([...list].reverse(), none, { date }).three.map((x) => x.item.key), a.map((x) => x.item.key), '同一天不管排列都挑同一件'); assert.equal(a[2].item.key, 'letter', '有新的可以看，就不叫他重讀舊的'); }
  assert.equal(picks.size, 2, '每天換著挑'); assert.equal(same.size, 2); }
{ const { three, lead } = threeOf([...list, item('adventure', 'back', 'urgent')], none, { date: DAY }); assert.equal(three[1].item.key, 'back', '有人回來了先提'); assert.equal(lead.key, 'back', '首頁那一句也先寫急的'); }
{ const { lead } = threeOf(list, { ...none, care: true }, { date: DAY, steady: true }); assert.equal(lead.key, 'errand', '做完一類，換下一類'); }
{ const { finished, lead } = threeOf(list, { care: true, adventure: true, story: true }, { date: DAY, steady: true }); assert.equal(finished, true); assert.equal(lead.key, 'errand', '三件都做完：接著寫還想玩的下一件，冒險先'); }
{ const only = [item('story', 'archive', 'spare'), item('', 'wheel')]; const { finished, lead } = threeOf(only, { care: true, adventure: true, story: true }, { date: DAY }); assert.equal(finished, true); assert.equal(lead.key, 'wheel', '沒有別的了，才提轉盤'); }
{ const { three, finished } = threeOf([item('care', 'wish')], none, { date: DAY }); assert.deepEqual(three.map((x) => x.kind), ['care'], '那一類今天沒事做，就不列'); assert.equal(finished, false); }
{ const { three, finished, lead } = threeOf([], { care: true, adventure: true, story: true }, { date: DAY }); assert.equal(three.length, 3); assert.equal(finished, true); assert.equal(lead, null, '真的沒事了就不寫下一件'); }
console.log('today ok');
