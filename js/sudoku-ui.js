// 數獨小遊戲的畫面（規則在 sudoku.js）
import { LEVELS, REWARD, HINTS, playOf, puzzleOf, isGiven, dailyPaid, enter, toggleNote, undo, hint, newPractice, fmtSec } from './sudoku.js';

const LINES = {
  start: ['今天的題目我偷看過了，不難……應該。', '先找只差一兩格的那一宮，會順很多。', '卡住的時候換一行看看，我都這樣。'],
  wrong: ['這格好像不太對喔。', '嗯……再看一次同一行？', '紅色那格跟別人撞到了。'],
  solved: ['解開了！我就知道你可以。', '好厲害，一格都沒漏掉。', '收工！要不要再來一盤？'],
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const sudokuOn = () => true; // 湘 12/8：直接上正式服

export function setupSudoku({ $, getState, commit, todayKey, onReward, showTip, onOpenChange }) {
  const dlg = $('sudoku-dialog');
  let level = getState().sudoku?.level || 'easy';
  let sel = -1; let noteMode = false; let tick = 0; let sec = 0; let line = '';

  const date = () => todayKey();
  const play = () => playOf(getState(), level, date());

  async function act(fn) {
    const r = await commit((s) => { s.sudoku.level = level; return fn(s); });
    return r;
  }

  function startClock() {
    clearInterval(tick);
    const p = play(); sec = p.sec || 0;
    if (p.done) { renderMeta(); return; }
    tick = setInterval(() => { if (document.visibilityState === 'visible' && dlg.open) { sec += 1; renderMeta(); } }, 1000);
  }
  const stopClock = () => clearInterval(tick);

  function renderLevels() {
    const s = getState();
    $('sudoku-levels').replaceChildren(...Object.entries(LEVELS).map(([id, l]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sdk-level';
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(id === level));
      const paid = dailyPaid(s, id, date());
      if (paid) b.classList.add('is-done');
      b.innerHTML = `${l.label}<small>${paid ? '✓ 今天解完了' : `+${REWARD[id]} 能量`}</small>`;
      b.addEventListener('click', async () => { if (id === level) return; await saveTime(); level = id; sel = -1; line = ''; await act((s) => { playOf(s, level, date()); }); render(); startClock(); });
      return b;
    }));
  }
  function renderMeta() {
    const p = play();
    $('sudoku-time').textContent = `⏱ ${fmtSec(p.done ? p.sec : sec)}`;
    $('sudoku-mis').textContent = p.practice ? `練習題 · 填錯 ${p.mis} 次` : `填錯 ${p.mis} 次`;
  }
  function renderGrid() {
    const p = play(); const { solution } = puzzleOf(p, level);
    const sv = sel >= 0 ? Number(p.g[sel]) : 0;
    const r0 = Math.floor(sel / 9), c0 = sel % 9;
    const peer = (i) => sel >= 0 && (Math.floor(i / 9) === r0 || i % 9 === c0 || (Math.floor(i / 27) === Math.floor(sel / 27) && Math.floor((i % 9) / 3) === Math.floor(c0 / 3)));
    const cells = [...p.g].map((ch, i) => {
      const v = Number(ch); const b = document.createElement('button'); b.type = 'button'; b.className = 'sdk-cell'; b.dataset.i = i;
      if (isGiven(p, level, i)) b.classList.add('is-given');
      if (v && v !== solution[i]) b.classList.add('is-bad');
      if (i === sel) b.classList.add('is-sel'); else if (v && v === sv) b.classList.add('is-same'); else if (peer(i)) b.classList.add('is-peer');
      if (v) b.textContent = v;
      else if (p.n[i]) { const n = document.createElement('span'); n.className = 'sdk-notes'; for (let k = 1; k <= 9; k++) { const x = document.createElement('span'); x.textContent = p.n[i] & (1 << k) ? k : ''; n.append(x); } b.append(n); }
      const r = Math.floor(i / 9) + 1, c = (i % 9) + 1;
      b.setAttribute('aria-label', `第 ${r} 列第 ${c} 行${v ? `，${v}` : '，空格'}`);
      return b;
    });
    $('sudoku-grid').replaceChildren(...cells);
    $('sudoku-grid').classList.toggle('is-done', Boolean(p.done));
  }
  function renderKeys() {
    const p = play(); const { solution } = puzzleOf(p, level);
    const count = Array(10).fill(0); [...p.g].forEach((ch, i) => { const v = Number(ch); if (v && v === solution[i]) count[v] += 1; });
    $('sudoku-keys').replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sdk-key'; b.textContent = n; b.dataset.n = n;
      if (count[n] >= 9) b.classList.add('is-full');
      b.disabled = Boolean(p.done);
      b.setAttribute('aria-label', noteMode ? `筆記 ${n}` : `填 ${n}`);
      return b;
    }));
    $('sudoku-note').setAttribute('aria-pressed', String(noteMode));
    $('sudoku-hint').textContent = `提示 ${Math.max(0, HINTS - p.hint)}`;
    for (const id of ['sudoku-undo', 'sudoku-erase', 'sudoku-note', 'sudoku-hint']) $(id).disabled = Boolean(p.done);
    $('sudoku-undo').disabled = Boolean(p.done) || !p.h.length;
    $('sudoku-hint').disabled = Boolean(p.done) || p.hint >= HINTS;
  }
  function renderFoot() {
    const p = play(); const s = getState();
    const paid = dailyPaid(s, level, date());
    $('sudoku-sub').textContent = p.practice ? '練習題：解著玩，沒有獎勵' : `${Number(date().slice(5, 7))}/${Number(date().slice(8))} 的題目，大家今天都是同一題`;
    $('sudoku-line').textContent = line || (p.done ? pick(LINES.solved) : pick(LINES.start));
    const best = s.sudoku.total.best[level];
    $('sudoku-note-text').textContent = p.done
      ? `用了 ${fmtSec(p.sec)}${best ? `，${LEVELS[level].label}最快 ${fmtSec(best)}` : ''}。`
      : paid ? '今天這個難度的獎勵領過了，可以一直練習。' : `今天第一次解完${LEVELS[level].label}題 +${REWARD[level]} 能量。`;
    $('sudoku-more').hidden = !p.done;
  }
  function render() { renderLevels(); renderMeta(); renderGrid(); renderKeys(); renderFoot(); }

  async function saveTime() { const p = play(); if (!p.done && sec > (p.sec || 0)) await act((s) => { const q = playOf(s, level, date()); q.sec = Math.max(q.sec, sec); }); }

  async function put(n) {
    if (sel < 0) { line = '先點一格空格。'; renderFoot(); return; }
    if (noteMode) { await act((s) => toggleNote(s, level, date(), sel, n)); line = ''; renderGrid(); renderKeys(); return; }
    const t = await act((s) => enter(s, level, date(), sel, n, sec));
    after(t.result);
  }
  function after(r) {
    if (!r?.ok) { renderGrid(); renderKeys(); if (r?.msg) { line = r.msg; renderFoot(); } return; }
    if (r.wrong) line = pick(LINES.wrong);
    if (r.solved) { stopClock(); sel = -1; line = r.reward ? `解開了！今天的${LEVELS[level].label}題 +${r.reward} 能量。` : pick(LINES.solved); if (r.reward) onReward?.(r.reward); }
    render();
  }

  $('sudoku-grid').addEventListener('click', (e) => { const b = e.target.closest('.sdk-cell'); if (!b || play().done) return; sel = Number(b.dataset.i); renderGrid(); });
  $('sudoku-keys').addEventListener('click', (e) => { const b = e.target.closest('.sdk-key'); if (b && !b.disabled) put(Number(b.dataset.n)); });
  $('sudoku-erase').addEventListener('click', async () => { if (sel < 0) return; const t = await act((s) => enter(s, level, date(), sel, 0, sec)); line = ''; after(t.result); });
  $('sudoku-undo').addEventListener('click', async () => { await act((s) => undo(s, level, date())); line = ''; renderGrid(); renderKeys(); });
  $('sudoku-note').addEventListener('click', () => { noteMode = !noteMode; renderKeys(); });
  $('sudoku-hint').addEventListener('click', async () => { const t = await act((s) => hint(s, level, date(), sel)); if (t.result?.ok) { sel = t.result.i; line = '這格給你，其他自己來喔。'; } after(t.result); });
  $('sudoku-more').addEventListener('click', async () => { await act((s) => newPractice(s, level, date())); sel = -1; line = '再來一盤！這盤是練習，解著玩。'; render(); startClock(); });
  dlg.addEventListener('keydown', (e) => { if (/^[1-9]$/.test(e.key)) { put(Number(e.key)); } else if ((e.key === 'Backspace' || e.key === 'Delete') && sel >= 0) $('sudoku-erase').click(); });
  $('close-sudoku').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => { stopClock(); saveTime(); onOpenChange?.(); });

  return async function openSudoku() {
    level = getState().sudoku?.level || level;
    await act((s) => { playOf(s, level, date()); });
    sel = -1; line = ''; noteMode = false;
    render();
    if (!dlg.open) { dlg.showModal(); onOpenChange?.(); }
    startClock();
    showTip?.('sudoku', $('sudoku-grid'), 'before');
  };
}
