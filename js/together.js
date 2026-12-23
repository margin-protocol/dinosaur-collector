// 居民記得你（12/22 健檢 E9，湘 12/23 選做）
// 1. 居民頁「我們一起做過的事」：出門、打贏、合照、翻副本各記第一次，加上最近答過的兩題
// 2. 隔天打開首頁，在場的居民提起其中一件（不在首頁的請小恐龍轉達）。同一件只提一次，三天最多一次
// 存檔：state.together = { '001': [{ k, at, d, t }] }　每位最多 6 筆
//       state.recall = { last, next: [{ no, k, at, d }], said: [] }　最近幾天還沒提過的事
//   k trip 出門（d 地點、t 回報那句）／win 打贏（d 對手）／photo 合照／book 副本（d dice・tide・qh）／quiz 問答（d 題號:選項）
import { CHARACTERS } from './eggs.js';
import { gain } from './affection.js';
import { localYmd } from './anniversary.js';
import { PLACES } from './errands.js';
import { QUIZZES } from './wishes.js';
import { voiceOf } from './world-voice.js';
import { SIANG, PEOPLE, PLAIN, WALK_HOME } from './together-lines.js';

export const SINCE = '2026-12-23'; // 從這天開始記。更早認識的居民以前做過什麼沒有紀錄，不寫「第一次」
export const BOOKS = { dice: '《以龍之名》', tide: '《潮汐之下》', qh: '《千金之重》' };
export const RECALL_EVERY = 3; // 幾天最多提一次
export const RECALL_WITHIN = 6; // 太久以前的就不提了
const KINDS = new Set(['trip', 'win', 'photo', 'book', 'quiz']);
const QUIZ_KEEP = 2, NEXT_KEEP = 18, SAID_KEEP = 40;
const YMD = /^\d{4}-\d{2}-\d{2}$/;

const dayNum = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const gap = (from, to) => Math.round(dayNum(to) - dayNum(from));
const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const valid = (e) => Boolean(e && KINDS.has(e.k) && YMD.test(e.at));
const entryOf = (e) => ({ k: e.k, at: e.at, d: text(e.d, 24), ...(e.t ? { t: text(e.t, 80) } : {}) });

// ── 存檔
// 還沒有這個欄位的存檔：旅行相簿和合照日期本來就有記，先補進來，不會打開是空的
function fromOldSave(state) {
  const together = {}, next = [];
  const add = (no, e) => { if (!state.dex?.[no] || !CHARACTERS[no]) return; const list = (together[no] ||= []); if (!list.some((x) => x.k === e.k)) list.push(e); };
  for (const trip of [...(state.errands?.album || [])].reverse()) { // 相簿新的在前，從舊的開始補
    const at = localYmd(trip.at); if (!at || !PLACES[trip.place]) continue;
    for (const no of trip.nos || []) { add(no, tripEntry(trip, at)); next.push({ no, k: 'trip', at, d: trip.place }); }
  }
  for (const [no, a] of Object.entries(state.affection || {})) if (YMD.test(a?.photo || '')) { add(no, { k: 'photo', at: a.photo, d: '' }); next.push({ no, k: 'photo', at: a.photo, d: '' }); }
  return { together, next: next.sort((a, b) => (a.at < b.at ? -1 : 1)) };
}
export function ensureTogether(state) {
  const fresh = !state.together || typeof state.together !== 'object' || Array.isArray(state.together);
  const old = fresh ? fromOldSave(state) : { together: state.together, next: state.recall?.next };
  state.together = Object.fromEntries(Object.entries(old.together).filter(([no, list]) => CHARACTERS[no] && Array.isArray(list)).map(([no, list]) => [no, list.filter(valid).map(entryOf)]).filter(([, list]) => list.length));
  const r = state.recall && typeof state.recall === 'object' ? state.recall : {};
  state.recall = {
    last: YMD.test(r.last || '') ? r.last : '',
    next: (Array.isArray(old.next) ? old.next : []).filter((e) => valid(e) && CHARACTERS[e.no]).map((e) => ({ no: e.no, ...entryOf(e) })).slice(-NEXT_KEEP),
    said: (Array.isArray(r.said) ? r.said : []).filter((x) => typeof x === 'string').slice(-SAID_KEEP),
  };
  return state.together;
}

export const tripEntry = (trip, at) => ({ k: 'trip', at, d: trip.place, t: trip.story ? `路上的故事《${trip.story.title}》` : trip.line || '' });

// 記一件事。居民頁只留每種的第一次（問答留最近兩題），首頁要提的留最近一次
export function noteTogether(state, nos, { k, d = '', t = '' }, today) {
  if (!state.together || !state.recall) ensureTogether(state);
  const e = entryOf({ k, at: today, d, t });
  for (const no of nos) {
    if (!CHARACTERS[no] || !state.dex?.[no]) continue;
    const list = (state.together[no] ||= []);
    if (k === 'quiz') {
      const topic = d.split(':')[0];
      const others = list.filter((x) => x.k === 'quiz' && x.d.split(':')[0] !== topic).slice(1 - QUIZ_KEEP);
      state.together[no] = [...list.filter((x) => x.k !== 'quiz'), ...others, e];
    } else if (!list.some((x) => x.k === k)) list.push(e);
    state.recall.next = [...state.recall.next.filter((x) => !(x.no === no && x.k === k) && gap(x.at, today) <= RECALL_WITHIN), { no, k, at: today, d }].slice(-NEXT_KEEP);
  }
}
// 副本同行的三位：好感比照出門一趟（每位每天一次），也記一筆。回傳每位加了多少
export function bookTogether(state, nos, book, today) {
  const mine = [...new Set(nos)].filter((no) => CHARACTERS[no] && state.dex?.[no]);
  noteTogether(state, mine, { k: 'book', d: book }, today);
  return mine.map((no) => ({ no, ...gain(state, no, 'book', today) }));
}

// ── 誰用什麼口氣
const PERSON = Object.keys(PEOPLE);
const SILENT = new Set(['NL-016']); // 退休的橘貓不說話
// 小湘（扮成朋友的、其他世界的都算）／那七位／其他人
export function speakerOf(no) {
  const c = CHARACTERS[no]; if (!c || SILENT.has(no)) return null;
  if (c.pair || /＆| × /.test(c.name)) return 'plain';
  if (c.name.includes('小湘')) return 'siang';
  return PERSON.find((n) => c.name.includes(n)) || 'plain';
}
function linesFor({ no, k, d }) {
  const who = speakerOf(no); if (!who) return [];
  const own = who === 'siang' ? SIANG : PEOPLE[who] || PLAIN;
  let list = own[k];
  if (k === 'quiz' && who === 'siang') { const [q, a] = d.split(':').map(Number); list = [SIANG.quiz[q]?.[a]]; }
  else if (!Array.isArray(list)) list = list?.[d]; // 照地點、照書分的
  return (list || []).filter(Boolean).map((line, i) => [`${who}:${k}:${Array.isArray(own[k]) && k !== 'quiz' ? '' : d}:${i}`, line]);
}
const WHEN = { now: ['昨天', '前天', '前幾天'], mo: ['昨日', '前日', '前幾日'] };
const answerOf = (d) => { const [q, a] = d.split(':').map(Number); return QUIZZES[q]?.[1 + a] || ''; };
function fill(line, { no, k, d }, days) {
  const map = { w: (WHEN[voiceOf(no)] || WHEN.now)[Math.min(days, 3) - 1], place: PLACES[d]?.name, enemy: d, book: BOOKS[d], a: k === 'quiz' ? answerOf(d) : '' };
  return line.replace(/\{(\w+)\}/g, (_, key) => map[key] ?? '');
}

// ── 首頁提起一件：先挑在首頁的居民、最近的那天；都不在首頁就請小恐龍轉達（relay）。沒有可以提的回 null
export function pickRecall(state, residents, today, rand = Math.random) {
  const r = state.recall; if (!r?.next?.length) return null;
  const since = r.last ? gap(r.last, today) : RECALL_EVERY;
  if (since >= 0 && since < RECALL_EVERY) return null; // 手機日期往回調（負的）不算
  const due = r.next.map((e) => ({ ...e, days: gap(e.at, today) })).filter((e) => e.days >= 1 && e.days <= RECALL_WITHIN && state.dex?.[e.no] && linesFor(e).length);
  if (!due.length) return null;
  const here = due.filter((e) => residents.includes(e.no)); const pool = here.length ? here : due;
  const near = Math.min(...pool.map((e) => e.days)); const list = pool.filter((e) => e.days === near);
  const e = list[Math.floor(rand() * list.length) % list.length];
  const all = linesFor(e); const unsaid = all.filter(([key]) => !r.said.includes(key)); const lines = unsaid.length ? unsaid : all;
  const [key, line] = lines[Math.floor(rand() * lines.length) % lines.length];
  return { no: e.no, k: e.k, d: e.d, at: e.at, key, text: fill(line, e, e.days), relay: !here.length };
}
export function markRecalled(state, hit, today) {
  if (!state.recall) ensureTogether(state);
  const r = state.recall;
  r.last = today;
  r.next = r.next.filter((e) => !(e.no === hit.no && e.k === hit.k && e.at === hit.at && e.d === hit.d));
  r.said = [...r.said.filter((x) => x !== hit.key), hit.key].slice(-SAID_KEEP);
}
// 小恐龍轉達：引號裡再有引號就換成雙引號
export const relayLine = (name, line) => `${name}要我跟你說：「${line.replace(/「/g, '『').replace(/」/g, '』')}」`;

// ── 居民頁
const LABEL = { trip: ['出門', '第一次出門'], win: ['一起打贏', '第一次一起打贏'], photo: ['一起拍照', '第一次合照'], book: ['一起翻開', '第一次一起翻開'] };
export function togetherRows(state, no) {
  const met = localYmd(state.dex?.[no]?.at); const first = met && met >= SINCE ? 1 : 0;
  return (state.together?.[no] || []).map((e, i) => {
    const [, m, d] = e.at.split('-').map(Number);
    const quiz = e.k === 'quiz' ? QUIZZES[Number(e.d.split(':')[0])] : null;
    if (e.k === 'quiz' && !quiz) return null;
    return { i, k: e.k, at: e.at, date: `${m}/${d}`, title: quiz ? '你跟小恐龍說' : LABEL[e.k][first], what: quiz ? `「${answerOf(e.d)}」` : e.k === 'trip' ? PLACES[e.d]?.name || '' : e.k === 'book' ? BOOKS[e.d] || '' : e.d, detail: quiz ? quiz[0] : e.t || '' };
  }).filter(Boolean).sort((a, b) => (a.at === b.at ? a.i - b.i : a.at < b.at ? -1 : 1));
}

// ── 《以龍之名》回家的路上：三位各說一句，同一句不重複
export function walkHome(nos, rand = Math.random) {
  const used = new Set();
  return nos.filter((no) => CHARACTERS[no]).map((no) => {
    const who = speakerOf(no) || 'cat'; const pool = PEOPLE[who] ? [PEOPLE[who].home, ...WALK_HOME.plain] : WALK_HOME[who];
    const left = pool.filter((x) => !used.has(x)); const line = PEOPLE[who] && left[0] === pool[0] ? pool[0] : left[Math.floor(rand() * left.length) % left.length] || '';
    used.add(line); return { no, text: line };
  }).filter((x) => x.text);
}
