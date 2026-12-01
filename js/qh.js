// 異世・權衡之書《千金之重》的規則（湘 12/1）：純函式，不碰畫面。文字在 qh-data.js。
// 一趟：選三位顧問 → E01 開場 → E02、E04、E05、E06、E09、E11 → E12 最後一票 → E13 三十年後（終局頁）。
// 不擲骰（湘 12/1）：每個事件 3 小時，調查一項花 1 小時；有些調查要帶到那位顧問。用完三小時＝一次「完整調查」。
// 每個事件：先發生排在這裡的延遲後果（旗標這時才寫入）→ 小劇場 → 調查 → 簽署 → 結果 → 讀信 → 下一個事件。
// 提早退場（皮寶 12/1）：資金歸零 → END02、股東支持歸零 → END04（同時歸零先算 END02）。還沒到的中途延遲後果不執行，排在 E13 的照樣揭露。
// E12 的方案直接走到終局、不改數值；E13 的延遲後果只當作歷史敘事，不改數值、不重新判定終局。
// UR 執衡之人・小湘：抵達 E12（進場的延遲後果沒有讓你提早退場）就算拿到；END02、END04 不送。
// 存檔 state.qh = { run, runs, letters:{ E02A: 時間 }, ends:{ END01: 時間 }, ur: 時間, urGift: 時間（UR 的蛋送過了）}（沒玩過就沒有這個欄位）
import { BOOK, METERS, METER_ORDER, ADVISORS, TEAM_SIZE, EVENTS, ROUTE, ENDS, END_ORDER, QH_UR_END_LINES, QH_UR_ALL_LINE } from './qh-data.js';

export { TEAM_SIZE };

export function qhOn() { return Boolean(globalThis.__SIANG_TEST__); } // 先只開測試服

const clamp = (v) => Math.max(0, Math.min(100, v));
const stamps = (o, ok) => (o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([k, v]) => ok(k) && Number.isFinite(v))) : {});

export function ensureQh(state) {
  const q = state.qh && typeof state.qh === 'object' ? state.qh : {};
  state.qh = {
    ...(q.run && typeof q.run === 'object' && Array.isArray(q.run.team) && Array.isArray(q.run.later) ? { run: q.run } : {}),
    runs: Number.isSafeInteger(q.runs) ? q.runs : 0,
    letters: stamps(q.letters, (k) => /^E\d\d[A-F]$/.test(k)),
    ends: stamps(q.ends, (k) => Boolean(ENDS[k])),
    ...(Number.isFinite(q.ur) ? { ur: q.ur } : {}),
    ...(Number.isFinite(q.urGift) ? { urGift: q.urGift } : {}),
  };
  return state.qh;
}

export function newRun(team, now = Date.now()) {
  const t = [...new Set(team)].filter((k) => ADVISORS[k]).slice(0, TEAM_SIZE);
  if (t.length !== TEAM_SIZE) return null;
  return {
    team: t, step: 'brief', at: 'E01', day: 1, start: now,
    meters: Object.fromEntries(METER_ORDER.map((k) => [k, METERS[k].start])),
    time: 0, looked: [], known: [], later: [], arrive: [], flags: [], mail: [], picks: {}, full: 0,
    last: null, early: null, end: null, ur: false, e13: null,
  };
}

const kn = (at, key) => `${at}:${key}`;
export const lookOk = (run, l) => !l.by || run.team.includes(l.by);
export const looksOf = (run, at = run.at) => (EVENTS[at]?.look || []).filter((l) => lookOk(run, l));
export const nextOf = (at) => (at === 'E01' ? ROUTE[0] : ROUTE[ROUTE.indexOf(at) + 1] || null);

function applyFx(run, fx = {}) {
  const d = {};
  for (const k of METER_ORDER) { if (!fx[k]) continue; const b = run.meters[k]; run.meters[k] = clamp(b + fx[k]); if (run.meters[k] !== b) d[k] = run.meters[k] - b; }
  return d;
}
function checkEarly(run) {
  if (run.early) return run.early;
  if (run.meters.fund <= 0) run.early = 'END02'; else if (run.meters.share <= 0) run.early = 'END04';
  if (run.early) run.end = run.early;
  return run.early;
}

// 進入一個事件：先發生排在這裡的延遲後果
export function enter(run, at) {
  const ev = EVENTS[at]; if (!ev) return null;
  run.at = at; run.day = ev.day; run.time = BOOK.time; run.looked = []; run.last = null;
  const due = run.later.filter((l) => l.at === at); run.later = run.later.filter((l) => l.at !== at);
  run.arrive = due.map((l) => {
    const delta = applyFx(run, l.fx);
    if (l.flag && !run.flags.includes(l.flag)) run.flags.push(l.flag);
    return { ...l, delta, known: run.known.includes(kn(l.from, l.key)) };
  });
  if (checkEarly(run)) { run.step = 'end'; toEnd(run); return run; }
  if (ev.final) run.ur = true;
  run.step = 'event';
  return run;
}
export function begin(run) { if (run.step !== 'brief') return null; return enter(run, ROUTE[0]); }

export const echoesOf = (run) => (EVENTS[run.at]?.echo || []).filter((e) => run.flags.includes(e.flag));

export function look(run, key) {
  if (run.step !== 'event' || run.time <= 0 || run.looked.includes(key)) return null;
  const l = looksOf(run).find((x) => x.key === key); if (!l) return null;
  run.time -= 1; run.looked.push(key);
  if (run.time === 0) run.full += 1;
  if (l.reveal && !run.known.includes(kn(run.at, l.reveal))) run.known.push(kn(run.at, l.reveal));
  return l;
}

// 方案的條件：look 這個事件要先查過、flags 全部要有、trust 員工信任至少、full 完整調查至少
export function needMet(run, need = {}) {
  return (!need.look || run.looked.includes(need.look)) && (need.flags || []).every((f) => run.flags.includes(f))
    && (!need.trust || run.meters.trust >= need.trust) && (!need.full || run.full >= need.full);
}
export function optionsOf(run) {
  const ev = EVENTS[run.at]; if (!ev) return [];
  return Object.entries(ev.options).filter(([, o]) => needMet(run, o.need)).map(([k, o]) => ({ key: k, ...o, seen: (o.later || []).filter((x) => run.known.includes(kn(run.at, x.key))) }));
}
// 只差「調查」就會出現的方案數（畫面提示「也許還有其他做法」）
export const hiddenOptions = (run) => Object.values(EVENTS[run.at]?.options || {}).filter((o) => o.need?.look && !run.looked.includes(o.need.look) && needMet(run, { ...o.need, look: null })).length;

export function decide(run, key, now = Date.now()) {
  if (run.step !== 'event') return null;
  const o = optionsOf(run).find((x) => x.key === key); if (!o) return null;
  const delta = applyFx(run, o.fx);
  for (const l of o.later || []) run.later.push({ key: l.key, at: l.at, fx: l.fx || {}, ...(l.flag ? { flag: l.flag } : {}), text: l.text, from: run.at, opt: key });
  if (o.letter) run.mail.push({ id: `${run.at}${key}`, from: o.letter.from, text: o.letter.text, at: now });
  run.picks[run.at] = key; run.last = { at: run.at, key, delta }; run.step = 'result'; run.arrive = [];
  if (o.end) run.end = o.end;
  checkEarly(run);
  return run.last;
}

export const pendingCount = (run) => run.later.length;
export const pendingKnown = (run) => run.later.filter((l) => run.known.includes(kn(l.from, l.key)));
export const lastLetter = (run) => run.mail[run.mail.length - 1] || null;

export function toLetter(run) { if (run.step !== 'result') return null; run.step = 'letter'; return lastLetter(run); }

// 讀完信：有終局（E12 選完或提早退場）就翻到三十年後，不然進下一個事件
export function advance(run) {
  if (run.step !== 'letter' && run.step !== 'result') return null;
  if (run.end) { run.step = 'end'; toEnd(run); return run; }
  return enter(run, nextOf(run.at));
}

// 三十年後：排在 E13 的延遲後果只敘事；還沒到的中途後果不執行
function toEnd(run) {
  run.e13 = run.later.filter((l) => l.at === 'E13').map((l) => ({ text: l.text, from: l.from, known: run.known.includes(kn(l.from, l.key)) }));
  run.later = [];
  if (ENDS[run.end]?.early) run.ur = false;
  return run;
}

// 終局頁的「當下」：條件式替換（END04、END07）
export function nowLines(run) {
  const e = ENDS[run.end]; if (!e) return [];
  const lines = [...e.now];
  if (e.swap && e.swap.flags.some((f) => run.flags.includes(f))) lines[e.swap.line - 1] = e.swap.text;
  return lines;
}

// 收下這一頁：記信、記終局、發獎勵（照骰命之書：每頁第一次翻到化石 50＋權衡蛋 1 顆，之後每走完一趟 20% 一顆）
// UR 執衡之人・小湘：第一次走到最後一票，送一顆一定孵出她的權衡蛋（urGift 記過就不再送；12/1 前就走到的測試存檔，下一趟收頁時補）
export const PAGE_FOSSILS = 50;
export const EGG_CHANCE = 0.2;
export function finishRun(state, now = Date.now(), rng = Math.random) {
  const q = ensureQh(state); const run = q.run; if (!run || run.step !== 'end' || !run.end) return null;
  for (const m of run.mail) if (!q.letters[m.id]) q.letters[m.id] = now;
  const first = !q.ends[run.end]; if (first) q.ends[run.end] = now;
  const urNow = run.ur && !q.ur; if (urNow) q.ur = now;
  const out = { end: run.end, first, ur: urNow, letters: run.mail.length, fossils: first ? PAGE_FOSSILS : 0, eggs: first || rng() < EGG_CHANCE ? 1 : 0, urGift: false };
  if (q.ur && !q.urGift) { q.urGift = now; out.urGift = true; }
  const at = new Date(now).toISOString();
  if (state.gifts && Array.isArray(state.gifts.eggs)) {
    if (out.urGift) state.gifts.eggs.push({ egg: 'qh', character: 'QH-001', from: 'qh-ur', at });
    if (out.eggs) state.gifts.eggs.push({ egg: 'qh', from: `qh-${run.end}`, at });
  }
  state.fossils = (state.fossils || 0) + out.fossils;
  q.runs += 1; delete q.run;
  return out;
}

export const advisorName = (k) => ADVISORS[k]?.name || k;
export const allLetterIds = () => ROUTE.flatMap((at) => Object.keys(EVENTS[at].options).map((k) => `${at}${k}`));

// 執衡之人・小湘入住時的一句（皮寶 12/1）：八頁收齊說收齊那句；不然從翻過、有寫台詞的終局隨機一句；都沒有就不換
export function urLine(state, rng = Math.random) {
  const ends = Object.keys(state?.qh?.ends || {});
  if (END_ORDER.every((k) => ends.includes(k))) return `「${QH_UR_ALL_LINE}」`;
  const pool = ends.map((k) => QH_UR_END_LINES[k]).filter(Boolean);
  return pool.length ? `「${pool[Math.floor(rng() * pool.length)]}」` : null;
}
