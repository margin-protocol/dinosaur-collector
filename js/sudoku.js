// 數獨小遊戲：題目產生（固定種子＝同一天大家同一題）與檢查。純函式，不碰畫面。
export const LEVELS = {
  easy: { label: '簡單', clues: 40 },
  normal: { label: '普通', clues: 32 },
  hard: { label: '困難', clues: 26 },
};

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

// 產生一題：{ puzzle: 81 格（0＝空）, solution }，同一個 seed＋難度永遠同一題，而且只有一個解。
export function makePuzzle(seed, level = 'normal') {
  const r = rng(`${seed}|${level}`);
  const solution = Array(81).fill(0); fill(solution, r);
  const puzzle = solution.slice();
  const target = (LEVELS[level] || LEVELS.normal).clues;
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
// { date: 今天, level: 上次選的難度, play: { easy|normal|hard: 盤面 }, paid: { date, levels: [] }, total: { solved, easy, normal, hard, best: { 難度: 秒 } } }
// 盤面 { seed, practice, g: 81 字的字串（0＝空）, n: { 格: 筆記位元 }, mis 填錯次數, hint 用了幾次提示, sec 花了幾秒, done 解完的時間, h: 復原紀錄 [[格, 舊值, 舊筆記]] }
export const REWARD = { easy: 10, normal: 20, hard: 30 };
export const HINTS = 3;
const UNDO_MAX = 60;
const LEVEL_IDS = Object.keys(LEVELS);

const puzzleCache = new Map();
export function puzzleOf(play, level) {
  const key = `${play.seed}|${level}`;
  if (!puzzleCache.has(key)) { if (puzzleCache.size > 12) puzzleCache.clear(); puzzleCache.set(key, makePuzzle(play.seed, level)); }
  return puzzleCache.get(key);
}
const fresh = (seed, level, practice = false) => {
  const { puzzle } = makePuzzle(seed, level);
  return { seed, practice, g: puzzle.join(''), n: {}, mis: 0, hint: 0, sec: 0, done: 0, h: [] };
};

export function ensureSudoku(state, date) {
  const old = state.sudoku && typeof state.sudoku === 'object' ? state.sudoku : {};
  const total = old.total && typeof old.total === 'object' ? old.total : {};
  const s = {
    date: date || old.date || '',
    level: LEVEL_IDS.includes(old.level) ? old.level : 'easy',
    play: {},
    paid: old.paid && old.paid.date === date && Array.isArray(old.paid.levels) ? { date, levels: old.paid.levels.filter((l) => LEVEL_IDS.includes(l)) } : { date, levels: [] },
    total: { solved: total.solved | 0, easy: total.easy | 0, normal: total.normal | 0, hard: total.hard | 0, best: total.best && typeof total.best === 'object' ? total.best : {} },
  };
  for (const l of LEVEL_IDS) {
    const p = old.play?.[l];
    if (!p || typeof p.g !== 'string' || p.g.length !== 81) continue;
    if (String(p.seed).split('#')[0] !== date) continue; // 換日：昨天的每日題和練習題都收掉，換今天的題目
    s.play[l] = { ...p, n: p.n && typeof p.n === 'object' ? p.n : {}, h: Array.isArray(p.h) ? p.h.slice(-UNDO_MAX) : [] };
  }
  state.sudoku = s;
  return s;
}

// 拿到（沒有就開）這個難度正在玩的那一盤
export function playOf(state, level, date) {
  const s = state.sudoku?.date === date ? state.sudoku : ensureSudoku(state, date);
  if (!s.play[level]) s.play[level] = fresh(date, level);
  return s.play[level];
}
export const isGiven = (play, level, i) => puzzleOf(play, level).puzzle[i] !== 0;
export const dailyPaid = (state, level, date) => state.sudoku?.paid?.date === date && state.sudoku.paid.levels.includes(level);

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
  t.solved += 1; t[level] += 1;
  if (!t.best[level] || play.sec < t.best[level]) t.best[level] = play.sec;
  let reward = 0;
  if (!play.practice && play.seed === date && !dailyPaid(state, level, date)) {
    reward = REWARD[level];
    state.energy = (state.energy || 0) + reward;
    state.sudoku.paid = { date, levels: [...(state.sudoku.paid?.date === date ? state.sudoku.paid.levels : []), level] };
  }
  return { solved: true, reward };
}

// 解完今天這題之後再來一盤（練習，沒有獎勵）
export function newPractice(state, level, date) {
  const s = state.sudoku?.date === date ? state.sudoku : ensureSudoku(state, date);
  const n = (s.total.solved || 0) + 1;
  s.play[level] = fresh(`${date}#${n}`, level, true);
  return s.play[level];
}
export const fmtSec = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
