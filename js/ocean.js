// 深海綺譚｜瓶中信的規則（湘 12/15）。畫面在 js/ocean-ui.js，信件文案在 js/ocean-letters.js。
// - 一天漂來一個瓶子（一章）。要先答對上一章的閱讀題，下一章才會漂來；測試服不用等明天。
// - 答對閱讀題：寄信的居民送一顆「深海蛋」（指定那一位；第 12 章是雙人卡，改成解鎖研究室配方）。答錯可以重讀再答，不扣東西。
// - 回信三選一，沒有對錯，只記下來（瓶中信櫃看得到）。
// - 第 12 章答對＝故事完成，隔天漂來第 13 個瓶子（沒有題目、沒有獎勵）。
// - 湘 12/15：珍珠、每日複習、換蛋拿掉，讀到誰的信就拿誰的蛋。
import { LETTERS, LAST_STORY, letterOf } from './ocean-letters.js';

export const OCEAN_EGG = 'ocean';

export function ensureOcean(state) {
  const o = (state.ocean ||= {});
  o.read ||= {}; // { [n]: { at: 漂來的日期, ok: 答對, tries: 答了幾次, reply: 回信選哪個 } }
  return o;
}

const giftEgg = (state, character, from, now) => {
  state.gifts ||= {}; state.gifts.eggs ||= [];
  state.gifts.eggs.push({ egg: OCEAN_EGG, ...(character ? { character } : {}), from, at: new Date(now).toISOString() });
};

export const opened = (state, n) => Boolean(state.ocean?.read?.[n]);
export const solved = (state, n) => Boolean(state.ocean?.read?.[n]?.ok || (n === 13 && state.ocean?.read?.[13]));
export const storyDone = (state) => solved(state, LAST_STORY);
export const openedCount = (state) => Object.keys(state.ocean?.read || {}).length;

// 下一個瓶子：{ n, ready }。ready=false 時 wait＝'answer'（上一章還沒答對）或 'tomorrow'（今天的已經漂來了）；全部收完回 null
export function nextBottle(state, today, { test = false } = {}) {
  const o = state.ocean || {};
  const n = LETTERS.find((l) => !o.read?.[l.n])?.n;
  if (!n) return null;
  if (n > 1 && !solved(state, n - 1)) return { n, ready: false, wait: 'answer' };
  if (!test && o.day === today) return { n, ready: false, wait: 'tomorrow' };
  return { n, ready: true };
}

// 撿起瓶子（打開下一章）
export function openBottle(state, today, opts = {}) {
  const next = nextBottle(state, today, opts);
  if (!next?.ready) return null;
  const o = ensureOcean(state);
  o.read[next.n] = { at: today, tries: 0 };
  o.day = today;
  return next.n;
}

// 回答閱讀題：{ ok, first, egg, recipe }
export function answer(state, n, pick, now = Date.now()) {
  const l = letterOf(n); const o = ensureOcean(state); const r = o.read[n];
  if (!l?.quiz || !r) return null;
  r.tries = (r.tries || 0) + 1;
  const ok = pick === l.quiz.ans;
  if (!ok || r.ok) return { ok, first: false };
  r.ok = true;
  const out = { ok: true, first: true };
  if (n === LAST_STORY) out.recipe = true; // 研究室 OC-012 配方（recipes.js ocean-return 看 storyDone）
  else if (l.from) { giftEgg(state, l.from, `ocean-letter-${n}`, now); out.egg = l.from; }
  return out;
}

export function reply(state, n, pick) {
  const l = letterOf(n); const r = state.ocean?.read?.[n];
  if (!l?.replies?.[pick] || !r?.ok || r.reply != null) return false;
  r.reply = pick; return true;
}

// 功能中心的小字：今天有沒有瓶子
export function oceanSub(state, today, test) {
  const next = nextBottle(state, today, { test });
  if (next?.ready) return '岸邊漂來一個瓶子';
  if (next?.wait === 'answer') return '上一封信還沒回';
  if (!next) return '十三封信都收到了';
  return '明天會漂來下一封信';
}
