// 解鎖表（健檢 E7）：認識幾位開哪一樣、已經在玩的人一樣都不鎖回去、入口和「去看看」都接得到、第一次打開的說明夠短
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FEATURES, GATED, ensureGuide, freshOf, isUnlocked, met, moreFor, nextUnlock, unlockAll, unlockNew, unlockTextOf } from '../js/guide.js';

const TABLE = { errand: 1, wheel: 2, achievements: 2, checkin: 2, battle: 3, atlas: 3, photo: 3, share: 3, kitchen: 4, ocean: 5, sudoku: 6, fossils: 7, research: 10, bingo: 15 }; // 湘 12/23 看過的位數，要改先問她
assert.deepEqual(Object.fromEntries(GATED.filter((id) => FEATURES[id].at).map((id) => [id, FEATURES[id].at])), TABLE);
assert.deepEqual(GATED.filter((id) => !FEATURES[id].at), ['archive'], '故事檔案館看過故事才開，其他都照位數');
for (const id of ['wish', 'incubate', 'dex', 'bond', 'dice', 'titles', 'feedback']) assert.ok(!GATED.includes(id), `${id} 一開始就能用`);

// ── 新玩家一位一位認識：每次只跳一個「新功能」，其他跟著出現的寫在同一張
const save = (n) => ({ seenIntro: true, hatched: n, dex: Object.fromEntries(Array.from({ length: n }, (_, i) => [String(i + 1).padStart(3, '0'), { at: 'x' }])) });
const s = save(0); ensureGuide(s); assert.deepEqual(s.guide, { v: 2, seen: [], unlocked: [] }); assert.deepEqual(freshOf(s), []);
const popups = {};
for (let n = 1; n <= 20; n++) {
  s.dex[String(n).padStart(3, '0')] = { at: 'x' }; s.hatched = n;
  const next = nextUnlock(s); const fresh = unlockNew(s); popups[n] = fresh.filter((id) => !FEATURES[id].quiet);
  assert.ok(popups[n].length <= 1, `認識 ${n} 位一次跳 ${popups[n].length} 個新功能`); assert.deepEqual(unlockNew(s), [], '開過的不會再跳');
  for (const id of GATED) if (FEATURES[id].at) assert.equal(isUnlocked(s, id), n >= FEATURES[id].at, `${id} 認識 ${n} 位`);
  if (next && next.more === 1 && fresh.length) assert.ok(fresh.length, '寫「再認識 1 位」，下一位真的會開');
}
assert.deepEqual(Object.entries(popups).filter(([, x]) => x.length).map(([n, x]) => `${n}${x[0]}`), ['1errand', '2wheel', '3battle', '4kitchen', '5ocean', '6sudoku', '7fossils', '10research', '15bingo']);
assert.equal(nextUnlock(s), null, '全部打開了就不寫「再認識幾位」');
{ const a = { ...save(2), guide: { v: 2, seen: [], unlocked: [] } }; ensureGuide(a); unlockNew(a); assert.deepEqual(nextUnlock(a), { more: 1, names: ['討伐'] }, '只寫主角，不把跟著出現的也念一遍'); assert.equal(moreFor(a, 'fossils'), 5); assert.equal(unlockTextOf('research'), '認識 10 位居民'); assert.equal(unlockTextOf('errand'), '遇見第一位居民'); }
// 活動直接送的卡不算認識
{ const a = save(0); a.dex['127'] = { at: 'x', from: 'ribbon' }; ensureGuide(a); assert.equal(met(a), 0); assert.deepEqual(unlockNew(a), []); }

// ── 已經在玩的人：一樣都不鎖回去
{ const a = { ...save(1), guide: { seen: ['wish'], unlocked: ['errand'] } }; ensureGuide(a); // 12/23 以前才認識一位：數獨、交換所、賓果……他早就看得到
  for (const id of GATED) assert.equal(isUnlocked(a, id), !['wheel', 'battle', 'kitchen', 'atlas', 'archive'].includes(id), `舊存檔 ${id}`); assert.equal(a.guide.full, true); assert.deepEqual(a.guide.seen, ['wish']);
  const again = structuredClone(a); ensureGuide(again); assert.deepEqual(again.guide, a.guide, '整理第二次不會變'); a.dex['002'] = { at: 'x' }; assert.deepEqual(unlockNew(a), ['wheel']); }
{ const a = { ...save(40), guide: { seen: [], unlocked: ['errand', 'wheel', 'battle', 'archive'] } }; ensureGuide(a); assert.ok(GATED.every((id) => isUnlocked(a, id))); assert.deepEqual(freshOf(a), []); assert.equal(nextUnlock(a), null); }
{ const a = save(5); ensureGuide(a); assert.ok(GATED.every((id) => isUnlocked(a, id)), '沒有指引欄位的更舊存檔'); assert.equal(a.guide.full, true); }
{ const a = save(0); ensureGuide(a); unlockAll(a); assert.ok(GATED.every((id) => isUnlocked(a, id)), '「我會玩，全部打開」'); assert.equal(nextUnlock(a), null); }
for (const bad of ['x', 3, [], { seen: 'x', unlocked: 7 }, { v: 2, seen: ['zzz'], unlocked: ['zzz', 'errand'] }]) { const a = { ...save(1), guide: bad }; ensureGuide(a); assert.ok([...a.guide.seen, ...a.guide.unlocked].every((id) => FEATURES[id])); }

// ── 入口真的在畫面上、「去看看」都有地方去
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'); const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
for (const id of GATED) for (const el of FEATURES[id].els || []) assert.ok(html.includes(`id="${el}"`), `${id} 的入口 #${el} 不在 index.html`);
const open = app.match(/const OPEN_FEATURE = \{([\s\S]*?)\n\};|const OPEN_FEATURE = \{([\s\S]*?)\};/)[0];
for (const id of GATED.filter((x) => !FEATURES[x].quiet)) assert.match(open, new RegExp(`\\b${id}: `), `「新功能」的「去看看」沒有寫 ${id} 要去哪裡`);

// ── 第一次打開的說明：一眼看得完
for (const [id, f] of Object.entries(FEATURES)) { const text = f.first || (id === 'xia' ? '' : f.tip); // 夏宅還在測試服
  if (GATED.includes(id) || f.first) assert.ok(text.length <= 80, `${id} 第一次的說明 ${text.length} 字，太長`); assert.doesNotMatch(text, /不是.{1,14}而是|晒|熊貓|→|——/, id); }
console.log('unlock-table ok');
