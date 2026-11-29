// 異世・骰命之書《以龍之名》的規則（湘 11/29）：純函式，不碰畫面。文字在 dice-data.js。
// 一趟：E01 → E02／E03（看 E01 的結果）→ 中層隨機 3 個（E04～E09）→ 深層 E10／E11 隨機 1 個 → E12 首領 → E13 孵化＋最終抉擇。
// 中層、深層在出發時就先抽好存起來；擲骰結果先存檔再演出（重開遊戲不能重擲）。
// 燭火 3 盞（湘 11/29 試過 5 盞太多又改回 3）：失敗 −1、最多 3 盞；燭火用完就翻到第一頁（不進 E13）。
// 存檔 state.dice = { run, pages:{ '01': 時間 }, runs, hatched, team, lib }（沒玩過就沒有這個欄位）
import { BOOK, CLASSES, SERIES_CLASS, COVER, ENCOUNTERS, MIDDLE, DEEP, FINAL, PAGES, PAGE_ORDER, MAX_FLAGS, CLUES, ITEMS } from './dice-data.js';

export const TEAM_SIZE = 3;
export const PAGE_FOSSILS = 50; // 每頁第一次翻到：化石 50＋骰命蛋 1 顆
export const EGG_CHANCE = 0.2; // 之後每走完一趟 20% 再拿一顆骰命蛋
// 正式開放時間（之後湘定）。測試服、內測資格不受限
export const DICE_OPEN_AT = null;

export function diceOn(state, now = Date.now()) {
  if (globalThis.__SIANG_TEST__) return true;
  if (state?.dice?.beta) return true;
  return Boolean(DICE_OPEN_AT && now >= Date.parse(DICE_OPEN_AT));
}

export function ensureDice(state) {
  const d = state.dice && typeof state.dice === 'object' ? state.dice : {};
  const pages = d.pages && typeof d.pages === 'object' ? Object.fromEntries(Object.entries(d.pages).filter(([k, v]) => PAGES[k] && Number.isFinite(v))) : {};
  const team = Array.isArray(d.team) ? d.team.filter((n) => typeof n === 'string').slice(0, TEAM_SIZE) : [];
  state.dice = {
    ...(d.run && typeof d.run === 'object' && ENCOUNTERS[d.run.at] || d.run?.at === 'E13' ? { run: d.run } : {}),
    pages, runs: Number.isSafeInteger(d.runs) ? d.runs : 0, team,
    ...(Number.isFinite(d.hatched) ? { hatched: d.hatched } : {}),
    ...(Number.isFinite(d.lib) ? { lib: d.lib } : {}),
    ...(Number.isFinite(d.notice) ? { notice: d.notice } : {}), // 看過「公會的三張告示」的時間
    ...(d.beta ? { beta: true } : {}),
  };
  return state.dice;
}

// 小湘：創始系列（編號是純數字、名字有「小湘」）
export const isFoundingSiang = (no, chars) => /^\d+$/.test(no) && /小湘/.test(chars[no]?.name || '');
export function coverOf(no) { return Object.entries(COVER).find(([, c]) => c.nos.includes(no))?.[0] || null; }

export function classOf(no, chars) {
  const cover = coverOf(no);
  if (cover) return COVER[cover].cls;
  return SERIES_CLASS[chars[no]?.series] || 'paladin';
}

export function modOf(no, ab, chars) {
  const c = CLASSES[classOf(no, chars)];
  const base = c.main === ab ? 4 : c.sub === ab ? 2 : 0;
  return base + (['SSR', 'UR'].includes(chars[no]?.rarity) ? 1 : 0);
}

// 隊上能力加值最高的那位出手（同分取隊伍順序前面的）
export function bestRoller(team, ab, chars) {
  let best = null;
  for (const no of team) { const mod = modOf(no, ab, chars); if (!best || mod > best.mod) best = { no, mod }; }
  return best || { no: null, mod: 0 };
}

// 封面台詞：講話的人有在隊上才播。小湘＝任何一位創始小湘、117、DI-009；其他七位＝職業卡或墨痕版（棲川童年版不算）
export function coverPresent(name, team, chars) {
  const c = COVER[name]; if (!c) return true;
  return team.some((no) => c.nos.includes(no) || (c.origin && isFoundingSiang(no, chars)));
}
export const coverFilter = (pairs = [], team, chars) => pairs.filter(([who]) => coverPresent(who, team, chars));

const shuffle = (arr, rng) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function newRun(team, rng = Math.random, now = Date.now()) {
  return { team: [...team], at: 'E01', candles: BOOK.candles, plan: { mid: shuffle(MIDDLE, rng).slice(0, 3), deep: DEEP[Math.floor(rng() * DEEP.length)] }, route: [], clues: [], items: [], flags: [], stance: null, pending: null, removed: [], met: [], start: now }; // met：這趟介紹過的 NPC（名字卡只跳一次）
}

export const has = (run, name) => run.clues.includes(name) || run.items.includes(name);

// 下一個遭遇：E01 的 goto 決定 E02／E03，之後照出發時抽好的路線
export function nextOf(run, goto) {
  const r = run.route;
  if (run.at === 'E01') return goto || 'E02';
  if (run.at === 'E02' || run.at === 'E03') return run.plan.mid[0];
  const i = run.plan.mid.indexOf(run.at);
  if (i >= 0) return i < run.plan.mid.length - 1 ? run.plan.mid[i + 1] : run.plan.deep;
  if (DEEP.includes(run.at)) return 'E12';
  if (run.at === 'E12') return 'E13';
  return r.length ? 'E13' : 'E01';
}

function apply(run, fx) {
  const log = []; let goto = null;
  for (const [k, v] of fx) {
    if (k === 'candle') { const before = run.candles; run.candles = Math.max(0, Math.min(BOOK.candles, run.candles + v)); if (run.candles !== before) log.push(['candle', run.candles - before]); }
    else if (k === 'clue' && !run.clues.includes(v)) { run.clues.push(v); log.push(['clue', v]); }
    else if (k === 'item' && !run.items.includes(v)) { run.items.push(v); log.push(['item', v]); }
    else if (k === 'flag' && !run.flags.includes(v) && run.flags.length < MAX_FLAGS) { run.flags.push(v); log.push(['flag', v]); }
    else if (k === 'stance') run.stance = v;
    else if (k === 'goto') goto = v;
  }
  return { log, goto };
}

const d20 = (rng) => 1 + Math.floor(rng() * 20);

// 選一個選項、擲骰、套用結果。回傳 pending（同時存進 run.pending，畫面演完再 advance）
export function choose(run, idx, chars, rng = Math.random) {
  if (run.pending) return run.pending;
  const enc = ENCOUNTERS[run.at]; const opt = enc?.options[idx];
  if (!opt) return null;
  const { no, mod } = bestRoller(run.team, opt.ab, chars);
  const die = d20(rng); const total = die + mod; const ok = total >= opt.dc;
  const { log, goto } = apply(run, ok ? opt.okFx : opt.failFx);
  const next = run.candles <= 0 ? 'END' : nextOf(run, goto);
  run.pending = { enc: run.at, opt: idx, by: no, die, mod, total, dc: opt.dc, ok, crit: die === 20, fumble: die === 1, log, next };
  return run.pending;
}

// 看完結果：前往下一格。燭火用完 → run.end＝'01'
export function advance(run) {
  const p = run.pending; if (!p) return run;
  run.route.push(p.enc); run.pending = null;
  if (p.next === 'END') { run.at = 'E13'; run.end = '01'; } else run.at = p.next;
  return run;
}

// E13：可以選的結局（線索解鎖；擲骰失敗的選項會消失）
export function finalChoices(run) {
  return FINAL.choices.filter((c) => !run.removed.includes(c.page) && (c.need || []).every((n) => has(run, n)));
}
export function lockedChoices(run) {
  return FINAL.choices.filter((c) => !run.removed.includes(c.page) && !(c.need || []).every((n) => has(run, n)));
}

// 選結局。要擲骰的（第八頁）失敗：選項消失、不扣燭火、回選單
export function chooseFinal(run, page, chars, rng = Math.random) {
  const c = finalChoices(run).find((x) => x.page === page); if (!c) return null;
  if (!c.roll) { run.end = page; return { page, ok: true }; }
  const { no, mod } = bestRoller(run.team, c.roll.ab, chars);
  const die = d20(rng); const total = die + mod; const ok = total >= c.roll.dc;
  if (ok) run.end = page; else run.removed.push(page);
  run.finalRoll = { page, by: no, die, mod, total, dc: c.roll.dc, ok };
  return { page, ok, ...run.finalRoll };
}

// 翻到結局：記頁、發獎勵。回傳這次拿到什麼（畫面用）。gifts：要放進 state.gifts.eggs 的蛋
export function finishRun(state, rng = Math.random, now = Date.now()) {
  const d = ensureDice(state); const run = d.run; if (!run?.end) return null;
  const page = run.end; const first = !d.pages[page];
  const out = { page, first, fossils: 0, eggs: 0, all: false, flags: [...run.flags], stance: run.stance, team: [...run.team] };
  if (first) { d.pages[page] = now; out.fossils = PAGE_FOSSILS; out.eggs = 1; }
  else if (rng() < EGG_CHANCE) out.eggs = 1;
  d.runs += 1; d.team = [...run.team];
  out.all = PAGE_ORDER.every((p) => d.pages[p]);
  out.allNow = out.all && first;
  delete d.run;
  return out;
}

// 走到 E13 的那一刻：第一次孵化送小龍
export function hatchGift(state, now = Date.now()) {
  const d = ensureDice(state);
  if (d.hatched) return false;
  d.hatched = now; return true;
}

export const pagesSeen = (state) => PAGE_ORDER.filter((p) => state.dice?.pages?.[p]);

// 路線檢查（測試用）：每個遭遇的結果都只寫已知的線索／道具，每頁結局都有辦法翻到
export function checkData() {
  const errs = [];
  const known = new Set([...CLUES, ...Object.keys(ITEMS)]);
  for (const [id, e] of Object.entries(ENCOUNTERS)) {
    for (const o of e.options) {
      if (!CLASSES_AB.has(o.ab)) errs.push(`${id} ${o.label}：能力 ${o.ab}`);
      for (const [k, v] of [...o.okFx, ...o.failFx]) {
        if ((k === 'clue' || k === 'item') && !known.has(v)) errs.push(`${id} ${o.label}：不認識的 ${v}`);
        if (k === 'clue' && !CLUES.includes(v)) errs.push(`${id} ${o.label}：${v} 不是線索`);
        if (k === 'item' && !ITEMS[v]) errs.push(`${id} ${o.label}：${v} 不是道具`);
        if (k === 'goto' && !ENCOUNTERS[v]) errs.push(`${id}：goto ${v}`);
      }
    }
  }
  for (const c of FINAL.choices) for (const n of c.need || []) if (!known.has(n)) errs.push(`結局 ${c.page}：${n}`);
  return errs;
}
const CLASSES_AB = new Set(Object.values(CLASSES).flatMap((c) => [c.main, c.sub]).concat(['str', 'dex', 'con', 'int', 'wis', 'cha']));

// 列出所有路線（入口 2 × 中層 3 個的組合 20 × 深層 2＝80 種），回報每條路線最多拿得到的線索、能不能翻到每一頁
export function routeTable() {
  const combos = [];
  for (let a = 0; a < MIDDLE.length; a++) for (let b = a + 1; b < MIDDLE.length; b++) for (let c = b + 1; c < MIDDLE.length; c++) combos.push([MIDDLE[a], MIDDLE[b], MIDDLE[c]]);
  const rows = [];
  for (const entry of ['E02', 'E03']) for (const mid of combos) for (const deep of DEEP) {
    const route = ['E01', entry, ...mid, deep, 'E12'];
    const can = new Set();
    for (const id of route) for (const o of ENCOUNTERS[id].options) for (const [k, v] of o.okFx) if (k === 'clue' || k === 'item') can.add(v);
    const pages = FINAL.choices.filter((c) => (c.need || []).every((n) => can.has(n))).map((c) => c.page);
    rows.push({ route, can: [...can], pages: ['01', ...pages] });
  }
  return rows;
}
