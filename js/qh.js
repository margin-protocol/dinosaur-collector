// 異世・權衡之書《千金之重》的規則（湘 12/1）：純函式，不碰畫面。文字在 qh-data.js。
// 一趟：選三位顧問 → E01 開場 → 各事件（用「時間」調查 → 簽署方案）→ E12 最後一票 → E13 三十年後。
// 不擲骰（湘 12/1）：後果來自玩家看懂了多少。每個事件 3 小時，調查一項花 1 小時；有些調查要帶到那位顧問。
// 延遲後果（蝴蝶效應）：方案掛 later，到指定事件才發生；畫面只顯示「未揭露的長期影響 N 項」，調查時看見過的才顯示內容。
// 來信：每個方案一封，之後送到信箱，收過的收進「沒有寄出的信」。
// 資金或股東支持歸零：提早結束（正式版會接終局；UR 要撐到 E12 才送）。
// 存檔 state.qh = { run, runs, letters:{ id: 時間 } }（沒玩過就沒有這個欄位）
// 測試服試玩版：只有 E02，簽完之後直接播 E09 的回音。
import { BOOK, METERS, METER_ORDER, ADVISORS, TEAM_SIZE, EVENTS } from './qh-data.js';

export { TEAM_SIZE };

export function qhOn() { return Boolean(globalThis.__SIANG_TEST__); } // 先只開測試服

const clamp = (v) => Math.max(0, Math.min(100, v));

export function ensureQh(state) {
  const q = state.qh && typeof state.qh === 'object' ? state.qh : {};
  const letters = q.letters && typeof q.letters === 'object' ? Object.fromEntries(Object.entries(q.letters).filter(([, v]) => Number.isFinite(v))) : {};
  state.qh = {
    ...(q.run && typeof q.run === 'object' && Array.isArray(q.run.team) ? { run: q.run } : {}),
    runs: Number.isSafeInteger(q.runs) ? q.runs : 0, letters,
  };
  return state.qh;
}

export function newRun(team, now = Date.now()) {
  const t = team.filter((k) => ADVISORS[k]).slice(0, TEAM_SIZE);
  if (t.length !== TEAM_SIZE) return null;
  return {
    team: t, step: 'brief', at: 'E01', day: 1, start: now,
    meters: Object.fromEntries(METER_ORDER.map((k) => [k, METERS[k].start])),
    time: 0, looked: [], known: [], later: [], fired: [], flags: [], mail: [], picks: {}, last: null, early: null,
  };
}

export function enterEvent(run, at) {
  const ev = EVENTS[at]; if (!ev) return run;
  run.at = at; run.day = ev.day; run.step = 'event'; run.time = BOOK.time; run.looked = []; run.last = null;
  return run;
}

export const lookOk = (run, l) => !l.by || run.team.includes(l.by);
export function looksOf(run) { return (EVENTS[run.at]?.look || []).filter((l) => lookOk(run, l)); }

export function look(run, key) {
  if (run.step !== 'event' || run.time <= 0 || run.looked.includes(key)) return null;
  const l = looksOf(run).find((x) => x.key === key); if (!l) return null;
  run.time -= 1; run.looked.push(key);
  if (l.reveal && !run.known.includes(l.reveal)) run.known.push(l.reveal);
  return l;
}

// 看得到的方案：need 要先調查到（這個事件裡）
export function optionsOf(run) {
  const ev = EVENTS[run.at]; if (!ev) return [];
  return Object.entries(ev.options).filter(([, o]) => !o.need || run.looked.includes(o.need)).map(([k, o]) => ({ key: k, ...o, seen: (o.later || []).filter((x) => run.known.includes(x.key)) }));
}
// 還沒解鎖的方案數（畫面提示「還有方案沒被提出來」）
export const hiddenOptions = (run) => Object.values(EVENTS[run.at]?.options || {}).filter((o) => o.need && !run.looked.includes(o.need)).length;

function applyFx(run, fx = {}) {
  const d = {};
  for (const k of METER_ORDER) { if (!fx[k]) continue; const b = run.meters[k]; run.meters[k] = clamp(b + fx[k]); d[k] = run.meters[k] - b; }
  return d;
}
function checkEarly(run) { if (run.meters.fund <= 0) run.early = 'fund'; else if (run.meters.share <= 0) run.early = 'share'; }

export function decide(run, key, now = Date.now()) {
  if (run.step !== 'event') return null;
  const o = optionsOf(run).find((x) => x.key === key); if (!o) return null;
  const delta = applyFx(run, o.fx);
  for (const l of o.later || []) run.later.push({ ...l, from: run.at, opt: key });
  if (o.letter) run.mail.push({ id: `${run.at}${key}`, ...o.letter, at: now });
  run.picks[run.at] = key; run.last = { at: run.at, key, delta }; run.step = 'result';
  checkEarly(run);
  return run.last;
}

export const pendingCount = (run) => run.later.length;
export const pendingKnown = (run) => run.later.filter((l) => run.known.includes(l.key));

// 延遲後果到期：照順序發生，記下旗標
export function fire(run, at) {
  const due = run.later.filter((l) => l.at === at); const out = [];
  for (const l of due) {
    const delta = applyFx(run, l.fx);
    if (l.flag && !run.flags.includes(l.flag)) run.flags.push(l.flag);
    run.fired.push(l.key); out.push({ ...l, delta, known: run.known.includes(l.key) });
  }
  run.later = run.later.filter((l) => l.at !== at);
  checkEarly(run);
  return out;
}

// 試玩版：簽完 E02 → 讀信 → 播 E09 回音
export function toEcho(run) { if (run.step !== 'result' && run.step !== 'letter') return null; run.step = 'echo'; run.echo = fire(run, 'E09'); run.day = 19; return run.echo; }
export function toLetter(run) { if (run.step !== 'result') return null; run.step = 'letter'; return run.mail[run.mail.length - 1] || null; }

export function finishRun(state, now = Date.now()) {
  const q = ensureQh(state); const run = q.run; if (!run) return null;
  for (const m of run.mail) if (!q.letters[m.id]) q.letters[m.id] = now;
  q.runs += 1; delete q.run;
  return { letters: run.mail.length };
}

export const advisorName = (k) => ADVISORS[k]?.name || k;
