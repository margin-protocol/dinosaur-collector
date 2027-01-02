// 數獨小遊戲：題目產生（固定種子＝同一天大家同一題）與檢查。純函式，不碰畫面。
import { WISH_EGG } from './egg-names.js';
import { CHARACTERS } from './eggs.js';
import { gain as gainBond } from './affection.js';
import { markToday } from './today.js';
export const sudokuOn = () => true; // 湘 12/8：直接上正式服
export const LEVELS = {
  easy: { label: '簡單', clues: 40 },
  normal: { label: '普通', clues: 32 },
  hard: { label: '困難', clues: 26 },
  // 地獄級（湘 12/10）：不強制，給喜歡數獨的人。提示數 ≤24，而且光靠「唯一候選」解不完；沒有提示，犯錯 2 次內不扣星
  hell: { label: '地獄', clues: 22, hell: true },
};
export const isHell = (level) => Boolean(LEVELS[level]?.hell);

function rng(seed) {
  let h = 2166136261 >>> 0;
  for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function canPlace(g, i, v) {
  const r = Math.floor(i / 9), c = i % 9, br = r - (r % 3), bc = c - (c % 3);
  for (let k = 0; k < 9; k++) {
    if (g[r * 9 + k] === v || g[k * 9 + c] === v) return false;
    if (g[(br + Math.floor(k / 3)) * 9 + bc + (k % 3)] === v) return false;
  }
  return true;
}

function fill(g, r) {
  const i = g.indexOf(0); if (i < 0) return true;
  for (const v of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], r)) { if (canPlace(g, i, v)) { g[i] = v; if (fill(g, r)) return true; g[i] = 0; } }
  return false;
}

export function countSolutions(g, limit = 2) {
  let best = -1, bestN = 10;
  for (let i = 0; i < 81; i++) if (!g[i]) { let n = 0; for (let v = 1; v <= 9; v++) if (canPlace(g, i, v)) n++; if (n < bestN) { bestN = n; best = i; if (n <= 1) break; } }
  if (best < 0) return 1;
  let total = 0;
  for (let v = 1; v <= 9 && total < limit; v++) if (canPlace(g, best, v)) { g[best] = v; total += countSolutions(g, limit - total); g[best] = 0; }
  return total;
}

// 只用「這格只剩一個數字能填」和「這個數字在這一行／列／宮只剩一格能放」能不能解完
export function singlesSolve(p) {
  const g = p.slice(); let prog = true;
  while (prog) {
    prog = false;
    for (let i = 0; i < 81; i++) if (!g[i]) { let only = 0, n = 0; for (let v = 1; v <= 9 && n < 2; v++) if (canPlace(g, i, v)) { only = v; n += 1; } if (n === 1) { g[i] = only; prog = true; } }
    for (const u of UNITS) for (let v = 1; v <= 9; v++) {
      if (u.some((i) => g[i] === v)) continue;
      let spot = -1, n = 0; for (const i of u) if (!g[i] && canPlace(g, i, v)) { spot = i; if (++n > 1) break; }
      if (n === 1) { g[spot] = v; prog = true; }
    }
  }
  return g.every(Boolean);
}
const UNITS = [];
for (let k = 0; k < 9; k++) {
  UNITS.push([...Array(9).keys()].map((c) => k * 9 + c), [...Array(9).keys()].map((r) => r * 9 + k));
  const br = Math.floor(k / 3) * 3, bc = (k % 3) * 3; UNITS.push([...Array(9).keys()].map((j) => (br + Math.floor(j / 3)) * 9 + bc + (j % 3)));
}
// 地獄題：同一個 seed 依序試，挑第一題「提示數 ≤24 而且要用到候選刪減」的；都沒有就拿提示最少的
function makeHell(seed) {
  let best = null;
  for (let k = 0; k < 60; k++) {
    const q = makePuzzle(`${seed}|hell|${k}`, LEVELS.hell.clues);
    const n = q.puzzle.filter(Boolean).length;
    if (n <= 24 && !singlesSolve(q.puzzle)) return q;
    if (!best || n < best.n) best = { ...q, n };
  }
  return { puzzle: best.puzzle, solution: best.solution };
}

// 產生一題：{ puzzle: 81 格（0＝空）, solution }，同一個 seed＋難度永遠同一題，而且只有一個解。
export function makePuzzle(seed, level = 'normal') {
  if (level === 'hell') return makeHell(seed);
  const r = rng(`${seed}|${level}`);
  const solution = Array(81).fill(0); fill(solution, r);
  const puzzle = solution.slice();
  const target = typeof level === 'number' ? level : (LEVELS[level] || LEVELS.normal).clues;
  let clues = 81;
  for (const i of shuffle([...Array(81).keys()], r)) {
    if (clues <= target) break;
    const a = puzzle[i]; puzzle[i] = 0;
    if (countSolutions(puzzle.slice()) !== 1) { puzzle[i] = a; continue; }
    clues -= 1;
  }
  return { puzzle, solution };
}

// 哪些格子跟同列／同行／同宮重複（只看已經填的數字）
export function conflicts(g) {
  const bad = new Set();
  for (let i = 0; i < 81; i++) if (g[i]) { const v = g[i]; g[i] = 0; if (!canPlace(g, i, v)) bad.add(i); g[i] = v; }
  return bad;
}
export const solved = (g, solution) => g.every((v, i) => v === solution[i]);

// ── 存檔：state.sudoku ───────────────────────────────────────────
// 每日一題（湘 12/10）：先選難度，一天三題都是那個難度（盤面 key＝難度＋題號，例如 normal2），另外地獄級一天一題（key hell）。
// 獎勵每題各領一次，看解的時候的難度（paid.levels 記 q1／q2／q3／hell）。
// { date: 今天, level: 選的難度, q: 第幾題, play: { easy1…hard3|hell|book: 盤面 }, paid: { date, levels: [] }, total: { solved, easy, normal, hard, hell, hell3 地獄三星次數, face 頭像模式解完, clean 困難／地獄零失誤, best: { 難度: 秒 } } }
// 盤面 { seed, practice, g: 81 字的字串（0＝空）, n: { 格: 筆記位元 }, mis 填錯次數, hint 用了幾次提示, sec 花了幾秒, done 解完的時間, h: 復原紀錄 [[格, 舊值, 舊筆記]] }
export const REWARD = { easy: 10, normal: 20, hard: 30, hell: 50 }; // 每題（湘 12/10）
export const DAILY_Q = 3;
export const lvOf = (key) => (key === 'book' ? 'book' : String(key).replace(/[1-9]$/, ''));
export const qOf = (key) => (/[1-9]$/.test(key) ? Number(String(key).slice(-1)) : 0);
export const keyOf = (level, q) => (isHell(level) ? level : `${level}${q}`);
const slotOf = (key) => (qOf(key) ? `q${qOf(key)}` : key);
export const HINTS = 3;
export const hintsOf = (level) => (isHell(lvOf(level)) ? 0 : HINTS);
// 地獄級星星：犯錯 2 次內三星，3～4 次兩星，再多一星；獎勵 50／40／30 能量
export const HELL_FREE = 2;
export const HELL_REWARD = { 3: 50, 2: 40, 1: 30 };
export const hellStars = (play) => (play.mis <= HELL_FREE ? 3 : play.mis <= HELL_FREE + 2 ? 2 : 1);
const UNDO_MAX = 60;
const LEVEL_IDS = Object.keys(LEVELS);
const KEYS = [...LEVEL_IDS.flatMap((l) => (LEVELS[l].hell ? [l] : Array.from({ length: DAILY_Q }, (_, k) => `${l}${k + 1}`))), 'book'];
const seedOf = (key, date) => (qOf(key) > 1 ? `${date}#q${qOf(key)}` : date);

const puzzleCache = new Map();
export function puzzleOf(play, level) {
  const lv = lvOf(level); const key = `${play.seed}|${lv}`;
  if (!puzzleCache.has(key)) { if (puzzleCache.size > 12) puzzleCache.clear(); puzzleCache.set(key, makePuzzle(play.seed, play.page ? pageClues(play.page) : lv)); }
  return puzzleCache.get(key);
}
const fresh = (seed, level, practice = false, page = 0) => {
  const { puzzle } = makePuzzle(seed, page ? pageClues(page) : lvOf(level));
  return { seed, practice, ...(page ? { page } : {}), g: puzzle.join(''), n: {}, mis: 0, hint: 0, sec: 0, done: 0, h: [] };
};

// 開著數獨時跨過午夜：到關掉以前都當作打開那天，正在解的題目才不會被換掉（12/23）
let openDay = null;
export const holdDay = (date) => { openDay = date; };
export function ensureSudoku(state, date) {
  date = openDay || date;
  const old = state.sudoku && typeof state.sudoku === 'object' ? state.sudoku : {};
  const total = old.total && typeof old.total === 'object' ? old.total : {};
  const s = {
    date: date || old.date || '',
    level: LEVEL_IDS.includes(old.level) ? old.level : 'easy',
    q: old.q >= 1 && old.q <= DAILY_Q ? old.q : 1,
    play: {},
    paid: { date, levels: migratePaid(old.paid, date) },
    face: Boolean(old.face),
    cast: Array.isArray(old.cast) ? old.cast.filter((no) => typeof no === 'string').slice(0, 9) : [],
    total: { solved: total.solved | 0, easy: total.easy | 0, normal: total.normal | 0, hard: total.hard | 0, hell: total.hell | 0, hell3: total.hell3 | 0, face: total.face | 0, clean: total.clean | 0, best: total.best && typeof total.best === 'object' ? total.best : {} },
  };
  const ob = old.book && typeof old.book === 'object' ? old.book : {};
  s.book = {
    stars: Object.fromEntries(Object.entries(ob.stars || {}).filter(([k, v]) => Number(k) >= 1 && Number(k) <= BOOK_PAGES && v >= 1 && v <= 3)),
    got: Array.isArray(ob.got) ? ob.got.filter((n) => BOOK_GIFTS.some((g) => g.stars === n)) : [],
    day: typeof ob.day === 'string' ? ob.day : '',
    // 其他頁解到一半的盤面（湘 12/8 巡查：換頁會蓋掉進度）。正在玩的那頁在 play.book
    saved: Object.fromEntries(Object.entries(ob.saved && typeof ob.saved === 'object' ? ob.saved : {}).filter(([k, v]) => Number(k) >= 1 && Number(k) <= BOOK_PAGES && v && typeof v.g === 'string' && v.g.length === 81 && !v.done && v.page === Number(k)).map(([k, v]) => [k, { ...v, n: v.n && typeof v.n === 'object' ? v.n : {}, h: Array.isArray(v.h) ? v.h.slice(-UNDO_MAX) : [] }])),
  };
  const oldPlay = { ...(old.play || {}) };
  for (const l of ['easy', 'normal', 'hard']) if (oldPlay[l] && !oldPlay[`${l}1`]) oldPlay[`${l}1`] = oldPlay[l]; // 12/10 前一個難度一盤 → 第 1 題
  for (const l of KEYS) {
    const p = oldPlay[l];
    if (!p || typeof p.g !== 'string' || p.g.length !== 81) continue;
    if (l === 'book' ? !(p.page >= 1 && p.page <= BOOK_PAGES) : String(p.seed).split('#')[0] !== date) continue; // 換日：昨天的每日題和練習題都收掉，換今天的題目
    s.play[l] = { ...p, n: p.n && typeof p.n === 'object' ? p.n : {}, h: Array.isArray(p.h) ? p.h.slice(-UNDO_MAX) : [] };
  }
  state.sudoku = s;
  return s;
}
// paid 舊格式記難度（easy／normal／hard 各一次）→ 換成第幾題：解了幾個難度就算前幾題領過
function migratePaid(paid, date) {
  if (!paid || paid.date !== date || !Array.isArray(paid.levels)) return [];
  const qs = paid.levels.filter((l) => /^q[1-9]$/.test(l) || l === 'hell');
  const legacy = paid.levels.filter((l) => ['easy', 'normal', 'hard'].includes(l)).length;
  for (let k = 1; k <= Math.min(legacy, DAILY_Q); k++) if (!qs.includes(`q${k}`)) qs.push(`q${k}`);
  return [...new Set(qs)];
}

// 拿到（沒有就開）這個難度正在玩的那一盤
export function playOf(state, level, date) {
  const s = state.sudoku?.date === date ? state.sudoku : ensureSudoku(state, date);
  if (!s.play[level]) s.play[level] = fresh(level === 'book' ? date : seedOf(level, date), level);
  return s.play[level];
}
export const isGiven = (play, level, i) => puzzleOf(play, level).puzzle[i] !== 0;
export const dailyPaid = (state, key, date) => state.sudoku?.paid?.date === date && state.sudoku.paid.levels.includes(slotOf(key));
// 今天三題（地獄另算）解完幾題
export const dailyDone = (state, date) => Array.from({ length: DAILY_Q }, (_, k) => dailyPaid(state, `q${k + 1}`, date)).filter(Boolean).length;

function remember(play, i) { play.h.push([i, play.g[i], play.n[i] || 0]); if (play.h.length > UNDO_MAX) play.h.shift(); }
const setCell = (play, i, v) => { play.g = play.g.slice(0, i) + v + play.g.slice(i + 1); };

// 填一格（v＝0 擦掉）。回傳 { ok, wrong, solved, reward }
export function enter(state, level, date, i, v, sec) {
  const play = playOf(state, level, date);
  if (play.done || i < 0 || i > 80 || isGiven(play, level, i)) return { ok: false };
  if (sec != null) play.sec = Math.max(play.sec, sec | 0);
  if (Number(play.g[i]) === v && !(v === 0 && play.n[i])) return { ok: false };
  remember(play, i);
  setCell(play, i, v); delete play.n[i];
  const { solution } = puzzleOf(play, level);
  const wrong = v !== 0 && solution[i] !== v;
  if (wrong) play.mis += 1;
  if (v && !wrong) { // 填對了：同列同行同宮的筆記拿掉這個數字
    const r = Math.floor(i / 9), c = i % 9;
    for (const [k, m] of Object.entries(play.n)) { const j = Number(k); const rj = Math.floor(j / 9), cj = j % 9; if (rj === r || cj === c || (Math.floor(rj / 3) === Math.floor(r / 3) && Math.floor(cj / 3) === Math.floor(c / 3))) { const nm = m & ~(1 << v); if (nm) play.n[k] = nm; else delete play.n[k]; } }
  }
  return { ok: true, wrong, ...finishIfSolved(state, level, date, play) };
}

export function toggleNote(state, level, date, i, v) {
  const play = playOf(state, level, date);
  if (play.done || isGiven(play, level, i) || play.g[i] !== '0' || v < 1 || v > 9) return false;
  remember(play, i);
  const m = (play.n[i] || 0) ^ (1 << v);
  if (m) play.n[i] = m; else delete play.n[i];
  return true;
}

export function undo(state, level, date) {
  const play = playOf(state, level, date);
  if (play.done || !play.h.length) return false;
  const [i, v, m] = play.h.pop();
  setCell(play, i, v); if (m) play.n[i] = m; else delete play.n[i];
  return true;
}

// 提示：選的格子是空的或填錯就填它，不然填第一個空格。最多 HINTS 次。
export function hint(state, level, date, sel) {
  const play = playOf(state, level, date);
  if (play.done) return { ok: false };
  if (isHell(lvOf(level))) return { ok: false, msg: '地獄級沒有提示，靠自己！' };
  if (play.hint >= HINTS) return { ok: false, msg: `這一盤的 ${HINTS} 次提示用完了` };
  const { solution } = puzzleOf(play, level);
  const need = (i) => Number(play.g[i]) !== solution[i];
  const i = sel != null && sel >= 0 && need(sel) ? sel : [...play.g].findIndex((_, k) => need(k));
  if (i < 0) return { ok: false };
  remember(play, i); setCell(play, i, solution[i]); delete play.n[i];
  play.hint += 1;
  return { ok: true, i, ...finishIfSolved(state, level, date, play) };
}

function finishIfSolved(state, level, date, play) {
  const { solution } = puzzleOf(play, level);
  if (![...play.g].every((ch, k) => Number(ch) === solution[k])) return { solved: false };
  play.done = Date.now(); play.h = []; play.n = {};
  const t = state.sudoku.total;
  const lv = lvOf(level);
  markToday(state, 'adventure'); // 今天的三件事：每日、練習、地獄、謎題本都算「冒險」（湘 12/25）
  t.solved += 1; t[lv] = (t[lv] | 0) + 1;
  const stars = isHell(lv) ? hellStars(play) : 0;
  if (!t.best[lv] || play.sec < t.best[lv]) t.best[lv] = play.sec;
  if (state.sudoku.face) t.face = (t.face | 0) + 1; // 成就用（12/10）
  if ((lv === 'hard' || lv === 'hell') && !play.mis && !play.hint) t.clean = (t.clean | 0) + 1;
  let reward = 0; let book = null;
  if (play.page) book = finishPage(state, play, date);
  else if (!play.practice && String(play.seed).split('#')[0] === date && !dailyPaid(state, level, date)) {
    reward = isHell(lv) ? HELL_REWARD[stars] : REWARD[lv];
    if (stars === 3) t.hell3 = (t.hell3 | 0) + 1;
    state.energy = (state.energy || 0) + reward;
    state.sudoku.paid = { date, levels: [...(state.sudoku.paid?.date === date ? state.sudoku.paid.levels : []), slotOf(level)] };
  }
  const bond = [];
  if (state.sudoku.face) for (const no of castOf(state)) { const r = gainBond(state, no, 'sudoku', date); if (r.added) bond.push({ no, ...r }); }
  return { solved: true, reward: book ? book.bonus : reward, bond, book, stars };
}

// ── 頭像模式：1～9 換成九位居民 ─────────────────────────────
export const CAST_SIZE = 9;
const castable = (state) => Object.keys(state.dex || {}).filter((no) => CHARACTERS[no]?.image && !CHARACTERS[no].sidePreview).sort();
export const canFace = (state) => castable(state).length >= CAST_SIZE;
// 現在的九位：存檔裡那組還都在就用，不然挑好感最高的九位
export function castOf(state) {
  const own = castable(state);
  const saved = state.sudoku?.cast || [];
  if (saved.length === CAST_SIZE && new Set(saved).size === CAST_SIZE && saved.every((no) => own.includes(no))) return saved;
  const pts = (no) => state.affection?.[no]?.pts || 0;
  return varied(own.sort((a, b) => pts(b) - pts(a) || a.localeCompare(b)));
}
// 同一個人（各種版本的小湘、各世界的聞止水…）先最多兩位，盤面比較好認；不夠再補
const personOf = (no) => CHARACTERS[no]?.origin?.id || (/^\d/.test(no) ? 'siang' : no);
function varied(list) {
  const out = []; const seen = {};
  for (const no of list) { const k = personOf(no); if ((seen[k] || 0) < 2) { out.push(no); seen[k] = (seen[k] || 0) + 1; } if (out.length === CAST_SIZE) return out; }
  for (const no of list) { if (!out.includes(no)) out.push(no); if (out.length === CAST_SIZE) break; }
  return out;
}
export function setFace(state, on) { state.sudoku.face = Boolean(on) && canFace(state); if (state.sudoku.face) state.sudoku.cast = castOf(state); return state.sudoku.face; }
// 換一組：從收藏裡隨機挑九位（先挑這組沒有的）
export function reshuffleCast(state, rand = Math.random) {
  const own = castable(state); if (own.length < CAST_SIZE) return castOf(state);
  const now = new Set(castOf(state));
  const next = varied([...shuffle(own.filter((no) => !now.has(no)), rand), ...shuffle([...now], rand)]);
  state.sudoku.cast = shuffle(next, rand);
  return state.sudoku.cast;
}

// 重來：盤面回到題目原本的樣子，填錯、提示、時間也歸零（湘 12/8）
export function restart(state, level, date) {
  const play = playOf(state, level, date);
  if (play.done) return false;
  const { puzzle } = puzzleOf(play, level);
  Object.assign(play, { g: puzzle.join(''), n: {}, mis: 0, hint: 0, sec: 0, h: [] });
  return true;
}

// 解完今天這題之後再來一盤（練習，沒有獎勵）
export function newPractice(state, level, date) {
  const s = state.sudoku?.date === date ? state.sudoku : ensureSudoku(state, date);
  const n = (s.total.solved || 0) + 1;
  s.play[level] = fresh(`${date}#${n}`, level, true);
  return s.play[level];
}
export const fmtSec = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

// ── 咕咕的謎題本（湘 12/8）：一冊 30 頁，越翻越難，每頁 1～3 星 ─────────────
export const BOOK_PAGES = 30;
export const BOOK_NAME = '第一冊・數字的房間';
export const BOOK_DAILY = 15; // 每天第一次解完一頁另送的能量
export const BOOK_GIFTS = [
  { stars: 15, fossils: 10, label: '化石 10' },
  { stars: 30, fossils: 20, label: '化石 20' },
  { stars: 45, energy: 50, label: '50 能量' },
  { stars: 60, wishEgg: 1, label: WISH_EGG },
  { stars: 75, fossils: 30, label: '化石 30' },
  { stars: 90, title: true, label: '稱號' },
];
export const BOOK_TITLE = { name: '咕咕的解題搭檔', text: '謎題本三十頁全部三星' };
// 第 1 頁 44 個提示數，一路降到第 30 頁 24 個
export const pageClues = (page) => Math.round(44 - ((page - 1) * 20) / (BOOK_PAGES - 1));
export const pageStars = (play) => (play.hint === 0 && play.mis === 0 ? 3 : play.hint + play.mis <= 2 ? 2 : 1);
export const bookStars = (state) => Object.values(state.sudoku?.book?.stars || {}).reduce((n, v) => n + v, 0);
export const pageSaved = (state, page) => Boolean(state.sudoku?.book?.saved?.[page] || (state.sudoku?.play?.book?.page === page && !state.sudoku.play.book.done && state.sudoku.play.book.g !== puzzleOf(state.sudoku.play.book, 'book').puzzle.join('')));
export const pageOpen = (state, page) => page === 1 || Boolean(state.sudoku?.book?.stars?.[page - 1]);
export function openPage(state, page, date) {
  const s = state.sudoku?.date === date ? state.sudoku : ensureSudoku(state, date);
  if (!(page >= 1 && page <= BOOK_PAGES) || !pageOpen(state, page)) return null;
  const curPlay = s.play.book;
  if (curPlay?.page === page && !curPlay.done) return curPlay;
  // 換頁：手上這頁還沒解完就先收進 saved，要開的那頁有存過就接著玩
  const touched = (q) => q.g !== puzzleOf(q, 'book').puzzle.join('') || Object.keys(q.n || {}).length > 0;
  if (curPlay && !curPlay.done && curPlay.page !== page && touched(curPlay)) s.book.saved[curPlay.page] = curPlay;
  const kept = s.book.saved[page];
  delete s.book.saved[page];
  s.play.book = kept && !kept.done ? kept : fresh(`gugu-book-1-${page}`, 'book', false, page);
  return s.play.book;
}
function finishPage(state, play, date) {
  const b = state.sudoku.book;
  const stars = pageStars(play);
  const before = b.stars[play.page] || 0;
  if (stars > before) b.stars[play.page] = stars;
  let bonus = 0;
  if (b.day !== date) { b.day = date; bonus = BOOK_DAILY; state.energy = (state.energy || 0) + bonus; }
  const total = bookStars(state); const gifts = [];
  for (const g of BOOK_GIFTS) if (total >= g.stars && !b.got.includes(g.stars)) {
    b.got.push(g.stars); gifts.push(g);
    if (g.fossils) state.fossils = (state.fossils || 0) + g.fossils;
    if (g.energy) state.energy = (state.energy || 0) + g.energy;
    if (g.wishEgg && state.wishEgg) state.wishEgg.stock = (state.wishEgg.stock || 0) + g.wishEgg;
  }
  return { page: play.page, stars, best: Math.max(stars, before), bonus, gifts, total };
}
