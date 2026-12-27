// 夏宅「今天家裡」的規則（湘 12/24「補」）：每天抽一件家裡的小事，你決定交給誰，換人處理結局不一樣；看過的寫進小湘的日記。
// 文字在 xia-events.js。跟 xia.js 分開，是因為首頁也會載入 xia.js，事件的文字留到打開夏宅才抓。
// 存檔：state.xia.event { date, id, pick }、state.xia.diary { 事件id: { 處理的人: 時間 } }（都在 ensureXia 裡整理）
import { PEOPLE } from './xia-data.js';
import { EVENTS, EVENT_IDS } from './xia-events.js';
import { dayOf, ensureXia, grantCards, houseLevel, outOf, shownLevel } from './xia.js';

export const HANDLE = { bond: 5, evil: 3, xiang: 2 }; // 去處理的人：羈絆 +5（跟一頓家常便飯一樣）、惡值 −3；小湘羈絆 +2。沒處理不扣東西
const home = (x, id) => Boolean(x.people[id]?.joined);
const movedOut = (x, id) => houseLevel(x) > (EVENTS[id]?.max || Infinity); // 舊公寓才有的事（max），搬家以後不會再發生
export const canHappen = (x, id) => { const e = EVENTS[id]; return Boolean(e) && e.need.every((w) => home(x, w)) && !movedOut(x, id); };
export const houseOf = (x, id) => (movedOut(x, id) ? 1 : shownLevel(x)); // 用哪一間房子當背景：跟著展示的家；搬家以後重看舊公寓的事，還是舊公寓
export const seenEnds = (x, id) => Object.keys(x.diary[id] || {}).filter((w) => EVENTS[id]?.picks[w]);
export const ENDINGS = EVENT_IDS.reduce((n, id) => n + Object.keys(EVENTS[id].picks).length, 0);

// 今天的那件事（沒有、過期或事件已經拿掉就是 null）
export function today(x, now = new Date()) {
  const e = x.event; return e.date === dayOf(now) && EVENTS[e.id] ? { ...e, def: EVENTS[e.id] } : null;
}

// 換日抽一件：沒發生過的先來，再來是還有結局沒看過的，都看過了就從最久沒發生的五件裡抽。昨天那件不連著來。rand 給測試用
export function roll(state, now = new Date(), rand = Math.random) {
  const x = ensureXia(state); if (!x.chapter || today(x, now)) return false;
  const all = EVENT_IDS.filter((id) => canHappen(x, id)); const list = all.length > 1 ? all.filter((id) => id !== x.event.id) : all;
  if (!list.length) return false;
  const rank = (id) => { const seen = seenEnds(x, id); return !seen.length ? 0 : Object.keys(EVENTS[id].picks).some((w) => home(x, w) && !seen.includes(w)) ? 1 : 2; };
  const best = Math.min(...list.map(rank)); let pool = list.filter((id) => rank(id) === best);
  const last = (id) => Object.values(x.diary[id] || {}).sort().pop() || '';
  if (best) pool = pool.sort((a, b) => (last(a) < last(b) ? -1 : 1)).slice(0, 5);
  x.event = { date: dayOf(now), id: pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))], pick: null };
  return true;
}
// 測試服的「換一件」：湘試玩用，正式服沒有這顆按鈕
export function reroll(state, now = new Date(), rand = Math.random) { const x = ensureXia(state); x.event = { ...x.event, date: '' }; return roll(state, now, rand); }

// 為什麼現在不能交給他（可以就是空字串）
export function cannot(x, who, now = new Date()) {
  if (!home(x, who)) return '還沒回家';
  return outOf(x, who, now) ? '出門中' : '';
}

export function handle(state, who, now = new Date()) {
  const x = ensureXia(state); const ev = today(x, now);
  if (!ev) return '今天家裡還沒有事。';
  if (ev.pick) return '今天的事已經處理好了。';
  const p = ev.def.picks[who]; if (!p) return '這件事他幫不上忙。';
  const no = cannot(x, who, now); if (no) return no === '出門中' ? `${PEOPLE[who].name}還在外面打工，等他回來。` : `${PEOPLE[who].name}還沒回家。`;
  const up = (id, v) => { x.people[id].bond += v; };
  up(who, HANDLE.bond); if (who !== 'xiang') up('xiang', HANDLE.xiang);
  const before = x.people[who].evil; x.people[who].evil = Math.max(0, before - HANDLE.evil);
  if (p.fund) x.fund += p.fund;
  x.event.pick = who; (x.diary[ev.id] ||= {})[who] = now.toISOString();
  return { id: ev.id, who, bond: HANDLE.bond, evil: x.people[who].evil - before, fund: p.fund || 0, cards: grantCards(state, now) };
}

// 舊家回憶（湘 12/25：搬家以後日記收不齊，停在 74／80）：舊公寓才有的事，沒寫到的結局在「相簿」補寫。
// 只收進日記，不加羈絆、不動惡值、不給資金。今天的事剛好是這一件、還沒處理的，先留在「家宅」處理
export function memories(x, now = new Date()) {
  const ev = today(x, now);
  return EVENT_IDS.filter((id) => movedOut(x, id) && !(ev?.id === id && !ev.pick))
    .map((id) => ({ id, left: Object.keys(EVENTS[id].picks).filter((w) => home(x, w) && !seenEnds(x, id).includes(w)) })).filter((m) => m.left.length);
}
export function recall(state, id, who, now = new Date()) {
  const x = ensureXia(state); if (!memories(x, now).find((m) => m.id === id)?.left.includes(who)) return '這一篇已經在日記裡了。';
  (x.diary[id] ||= {})[who] = now.toISOString();
  return { id, who };
}
