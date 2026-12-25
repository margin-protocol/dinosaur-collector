// 今天的三件事（12/22 健檢 E15）：首頁不寫「還有 13 件事」，只挑三件：一件照顧、一件冒險、一件故事。
// 當天做過同一類的任何一件就算完成；三件都完成就寫「如果還想玩 >」（點了開清單），下面接著寫下一件可以玩的。
// 這裡只管「今天做過沒有」和「挑哪一件」。有哪些事、點了去哪裡在 app.js todayItems()，畫面在 js/today-ui.js。測試 tests/today.mjs
import { todayKey } from './wishes.js';

export const KINDS = ['care', 'adventure', 'story'];
export const KIND_NAME = { care: '照顧', adventure: '冒險', story: '故事' };
const n = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
const size = (o) => Object.keys(o || {}).length;

// 存檔裡只會變多的數字：每天第一次打開記下起點，之後變多就是今天做過了
export function tally(s) {
  const t = s.bonus?.total || {};
  return {
    care: n(s.player?.stats?.fed) + n(s.player?.stats?.wishes) + n(s.hatched) + n(t.pets) + n(t.snacks) + n(t.taps) + n(s.kitchen?.cooked) + n(s.kitchen?.served),
    adventure: n(s.errands?.departed) + n(s.battle?.total) + size(s.battle?.active) + n(t.explores) + n(s.dice?.runs), // 討伐：出發就算，回來收戰報不重複算
    story: size(s.letters?.read) + size(s.ocean?.read),
  };
}
export function ensureToday(s, date = todayKey()) {
  const old = s.today;
  s.today = old?.date === date && old.base && typeof old.base === 'object'
    ? { date, base: Object.fromEntries(KINDS.map((k) => [k, n(old.base[k])])), mark: KINDS.filter((k) => Array.isArray(old.mark) && old.mark.includes(k)) }
    : { date, base: tally(s), mark: [] };
  return s.today;
}
// 新玩家走完第一次的流程：剛剛那些不算，三件事從這裡開始（不然一孵出第一位三件就都亮了）
export function restartToday(s, date = todayKey()) { s.today = { date, base: tally(s), mark: [] }; }
// 沒有累計數字的事（看劇場、重讀檔案館）做了就直接記一筆
export function markToday(s, kind) { const t = ensureToday(s); if (KINDS.includes(kind) && !t.mark.includes(kind)) t.mark.push(kind); }
// 讀完《潮汐之下》今天的第一章：存檔本來就記著日期（送蛋用，tide.js chapterEgg），直接拿來看
export function doneToday(s, date = todayKey()) {
  const t = s.today?.date === date ? s.today : null; const now = t && tally(s);
  return Object.fromEntries(KINDS.map((k) => [k, Boolean(t && (t.mark.includes(k) || now[k] > t.base[k] || (k === 'adventure' && s.tide?.eggDay === date)))]));
}

const hash = (text) => { let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h; };
// 每一類挑一件：急的先（蛋可以破殼、有人回來了）；spare＝沒有別的才輪到（重讀舊故事）；其他的每天換著挑，不會天天都是同一句。
// steady＝剛開始玩，照順序帶
function pickKind(items, kind, { date, steady }) {
  const all = items.filter((x) => x.kind === kind); const list = all.some((x) => !x.spare) ? all.filter((x) => !x.spare) : all;
  return list.find((x) => x.urgent) || (steady ? list[0] : [...list].sort((a, b) => hash(date + a.key) - hash(date + b.key))[0]) || null;
}
// lead：現在最該做的那一件；三件都做完之後是「還想玩」的下一件（冒險先，再來是其他類，最後是轉盤那些）
export function threeOf(items, done, { date = todayKey(), steady = false } = {}) {
  const three = KINDS.map((kind) => ({ kind, name: KIND_NAME[kind], done: done[kind], item: pickKind(items, kind, { date, steady }) })).filter((x) => x.done || x.item);
  const finished = three.every((x) => x.done); const open = three.filter((x) => x.item);
  const lead = open.find((x) => x.item.urgent) || open.find((x) => !x.done) || (finished && (open.find((x) => x.kind === 'adventure') || open.find((x) => !x.item.spare)));
  return { three, finished, lead: lead?.item || (finished ? items.find((x) => !x.kind) || open[0]?.item : null) || null };
}
