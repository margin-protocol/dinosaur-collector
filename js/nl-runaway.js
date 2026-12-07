// 冬日奇譚・逃跑的聖誕老人（湘 12/7「這是特殊活動！」「他會隨機出現要抓到他三次才可以獲得」）
// NL-010 逃跑的聖誕老人・小湘不進冬日蛋：活動期間（討伐＋小舖）她偶爾從畫面跑過去，點到她算抓到一次，抓滿三次寄一顆專屬蛋到蛋架。
// 只動 state.events.nl.runaway = { caught, lastAt, doneAt }；畫面在 app.js（nlRunaway*）。
import { EVENT_DEFS, progressOf, schedule } from './events.js';

export const RUNAWAY_NO = 'NL-010';
export const NEED = 3;
export const GAP_MS = 20 * 60e3; // 兩次出現至少隔 20 分鐘（不管有沒有抓到）
export const TEST_GAP_MS = 90e3; // 測試服 90 秒
export const FIRST_DELAY_MS = 45e3; // 開遊戲後至少 45 秒才會出現
export const CHANCE = 0.35; // 每次檢查（約 30 秒一次）出現的機率
export const RUN_MS = 6500; // 在畫面上停留多久，沒點到就逃走

export const CATCH_LINES = [
  '嗚哇！被發現了！……下次我會跑快一點！',
  '又被抓到了！你是管理局派來的嗎？！',
  '好啦好啦……我不逃了。你可以收留我嗎？♡',
];
export const ESCAPE_LINES = ['一個紅色的影子一下就不見了。', '雪地上只剩一串很急的腳印。', '遠遠傳來一聲「聖誕快樂——！」'];

export function runawayState(state) { const p = state.events?.nl?.runaway || {}; return { caught: p.caught | 0, lastAt: p.lastAt || null, doneAt: p.doneAt || null }; }

// 現在可以出現嗎？（活動討伐或小舖期間、還沒抓滿、離上次出現夠久）
export function canAppear(state, nowMs, { characters = {}, test = false, openedMs = 0 } = {}) {
  if (!characters[RUNAWAY_NO]) return false;
  const st = schedule(EVENT_DEFS.nl, nowMs).state; if (st !== 'battle' && st !== 'shop') return false;
  const r = runawayState(state); if (r.caught >= NEED || r.doneAt) return false;
  if (state.dex?.[RUNAWAY_NO]) return false;
  if (nowMs - openedMs < (test ? 5e3 : FIRST_DELAY_MS)) return false;
  return !r.lastAt || nowMs - Date.parse(r.lastAt) >= (test ? TEST_GAP_MS : GAP_MS);
}
// 出現了：記下時間（沒抓到也算一次出現，避免一直跑出來）
export function markAppear(state, now = new Date()) { const p = progressOf(state, 'nl'); p.runaway = { ...runawayState(state), lastAt: now.toISOString() }; return true; }
// 點到她：抓到第幾次；第三次寄一顆專屬蛋
export function catchRunaway(state, now = new Date()) {
  const r = runawayState(state); if (r.caught >= NEED || r.doneAt) return null;
  const caught = r.caught + 1; const p = progressOf(state, 'nl'); p.runaway = { ...r, caught };
  let gift = false;
  if (caught >= NEED) {
    p.runaway.doneAt = now.toISOString();
    const gifts = state.gifts || (state.gifts = { eggs: [] }); gifts.eggs ||= [];
    if (!state.dex?.[RUNAWAY_NO] && !gifts.eggs.some((e) => e.character === RUNAWAY_NO)) { gifts.eggs.push({ egg: 'keepsake', character: RUNAWAY_NO, from: 'event:nl:runaway', at: now.toISOString() }); gift = true; }
  }
  return { caught, need: NEED, line: CATCH_LINES[Math.min(caught, NEED) - 1], gift };
}
