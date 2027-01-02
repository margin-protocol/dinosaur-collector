// 數獨小遊戲的畫面（規則在 sudoku.js）
import { LEVELS, REWARD, HINTS, DAILY_Q, keyOf, isHell, hintsOf, hellStars, HELL_FREE, HELL_REWARD, playOf, puzzleOf, isGiven, dailyPaid, holdDay, enter, toggleNote, undo, hint, newPractice, restart, fmtSec, BOOK_PAGES, BOOK_NAME, BOOK_DAILY, BOOK_GIFTS, bookStars, pageOpen, pageSaved, openPage, pageStars, canFace, castOf, setFace, reshuffleCast } from './sudoku.js';
import { CHARACTERS } from './eggs.js';

const faceSrc = (no) => `assets/characters/${CHARACTERS[no].image}.webp`;
// 每張立繪臉的位置（tools/sudoku-faces.py 算的 [中心 x, 中心 y, 邊長]，都是佔圖寬的比例）
let FACES = {};
const facesReady = fetch('data/sudoku-faces.json').then((r) => (r.ok ? r.json() : {})).then((j) => { FACES = j || {}; }).catch(() => {});
function faceImg(no) {
  const im = document.createElement('img'); im.src = faceSrc(no); im.alt = ''; im.decoding = 'async';
  const [x, y, s] = FACES[CHARACTERS[no].image] || [0.5, 0.25, 0.42];
  im.style.width = `${100 / s}%`; im.style.left = `${(-(x - s / 2) / s) * 100}%`; im.style.top = `${(-(y - s / 2) / s) * 100}%`;
  return im;
}
const shortName = (no) => CHARACTERS[no].label || CHARACTERS[no].name;

const LINES = {
  start: ['今天的題目我偷看過了，不難……應該。', '先找只差一兩格的那一宮，會順很多。', '卡住的時候換一行看看，我都這樣。'],
  wrong: ['這格好像不太對喔。', '嗯……再看一次同一行？', '紅色那格跟別人撞到了。'],
  hell: ['地獄級……你確定？我先躲到旁邊。', '這題光看不夠，要記筆記慢慢刪。', '錯兩次以內都還是三星，放心填。'],
  solved: ['解開了！我就知道你可以。', '好厲害，一格都沒漏掉。', '收工！要不要再來一盤？'],
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const BOOK_LINES = ['咕咕：「這頁我出的，別說太簡單。」', '咕咕：「慢慢來，書不會跑掉。」', '咕咕：「填錯了我會在旁邊嘆氣，你自己小心。」'];

export function setupSudoku({ $, getState, commit, todayKey, onReward, showTip, onOpenChange }) {
  const dlg = $('sudoku-dialog');
  let level = getState().sudoku?.level || 'easy'; let q = getState().sudoku?.q || 1; // 湘 12/10：選難度，一天三題同難度
  const firstOpen = () => { for (let k = 1; k <= DAILY_Q; k++) if (!dailyPaid(getState(), `q${k}`, date())) return k; return q; };
  let sel = -1; let noteMode = false; let tick = 0; let sec = 0; let line = '';
  const shownBoxes = new Set(); // 已經翻開過的宮，重畫時不再播動畫
  let quick = false; let pen = 0; // 快填（湘 12/8）：先點數字（pen），再點格子就填
  let tab = 'daily'; let bookLine = ''; // tab：daily 每日一題｜book 謎題本目錄｜page 謎題本的某一頁
  const cur = () => (tab === 'page' ? 'book' : keyOf(level, q));

  let day = null; // 打開時是哪一天；關掉再開才換新的一天
  const date = () => day || todayKey();
  const play = () => playOf(getState(), cur(), date());

  async function act(fn) {
    const r = await commit((s) => { s.sudoku.level = level; s.sudoku.q = q; return fn(s); });
    return r;
  }

  function startClock() {
    clearInterval(tick); if (tab === 'book') return;
    const p = play(); sec = p.sec || 0; renderMeta();
    if (p.done) return;
    tick = setInterval(() => { if (document.visibilityState === 'visible' && dlg.open) { sec += 1; renderMeta(); } }, 1000);
  }
  const stopClock = () => clearInterval(tick);

  function renderLevels() {
    const s = getState();
    $('sudoku-levels').replaceChildren(...Object.entries(LEVELS).map(([id, l]) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sdk-level';
      b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(id === level));
      const paid = l.hell && dailyPaid(s, id, date());
      if (paid) b.classList.add('is-done');
      if (l.hell) b.classList.add('is-hell');
      const hp = l.hell && s.sudoku.play.hell?.seed === date() && s.sudoku.play.hell.done ? hellStars(s.sudoku.play.hell) : 0;
      b.innerHTML = `${l.label}<small>${paid ? (hp ? `${'★'.repeat(hp)}${'☆'.repeat(3 - hp)}` : '✓ 解完了') : l.hell ? `最多 +${REWARD[id]}` : `每題 +${REWARD[id]}`}</small>`;
      b.addEventListener('click', async () => { if (id === level) return; await saveTime(); level = id; q = firstOpen(); sel = -1; line = ''; await act((s) => { playOf(s, cur(), date()); }); render(); startClock(); });
      return b;
    }));
    const qs = $('sudoku-qs'); qs.hidden = tab !== 'daily' || isHell(level);
    if (!qs.hidden) qs.replaceChildren(...Array.from({ length: DAILY_Q }, (_, k) => {
      const n = k + 1; const b = document.createElement('button'); b.type = 'button'; b.className = 'sdk-q'; b.dataset.q = n;
      const done = dailyPaid(s, `q${n}`, date());
      b.setAttribute('aria-pressed', String(n === q)); if (done) b.classList.add('is-done');
      b.textContent = `${done ? '✓ ' : ''}第 ${n} 題`;
      return b;
    }));
  }
  function renderMeta() {
    const p = play();
    $('sudoku-time').textContent = `⏱ ${fmtSec(p.done ? p.sec : sec)}`;
    const hell = tab !== 'page' && isHell(level);
    const hs = hellStars(p);
    $('sudoku-mis').textContent = p.practice ? `練習題 · 填錯 ${p.mis} 次` : hell ? (p.mis <= HELL_FREE ? `免扣星 ${p.mis}/${HELL_FREE}` : `填錯 ${p.mis} 次 ${'★'.repeat(hs)}${'☆'.repeat(3 - hs)}`) : `填錯 ${p.mis} 次`;
  }
  function renderGrid() {
    const p = play(); const { solution } = puzzleOf(p, cur()); const cast = faceOn() ? castOf(getState()) : null;
    const sv = quick && pen ? pen : sel >= 0 ? Number(p.g[sel]) : 0;
    const r0 = Math.floor(sel / 9), c0 = sel % 9;
    const peer = (i) => sel >= 0 && (Math.floor(i / 9) === r0 || i % 9 === c0 || (Math.floor(i / 27) === Math.floor(sel / 27) && Math.floor((i % 9) / 3) === Math.floor(c0 / 3)));
    // 填錯的那格撞到誰：同列、同行、同宮裡一樣的數字（湘 1/3：填錯要看得出來）
    const see = (a, b) => Math.floor(a / 9) === Math.floor(b / 9) || a % 9 === b % 9 || (Math.floor(a / 27) === Math.floor(b / 27) && Math.floor((a % 9) / 3) === Math.floor((b % 9) / 3));
    const bad = [...p.g].flatMap((ch, i) => (ch !== '0' && Number(ch) !== solution[i] ? [i] : []));
    const cells = [...p.g].map((ch, i) => {
      const v = Number(ch); const b = document.createElement('button'); b.type = 'button'; b.className = 'sdk-cell'; b.dataset.i = i;
      if (isGiven(p, cur(), i)) b.classList.add('is-given');
      if (bad.includes(i)) b.classList.add('is-bad'); else if (v && bad.some((k) => p.g[k] === ch && see(k, i))) b.classList.add('is-clash');
      if (i === sel) b.classList.add('is-sel'); else if (v && v === sv) b.classList.add('is-same'); else if (peer(i)) b.classList.add('is-peer');
      if (v) b.textContent = v; // 頭像模式（湘 12/10 選 C）：盤面跟鍵盤都是數字，填滿一宮才翻成居民
      else if (p.n[i]) { const n = document.createElement('span'); n.className = 'sdk-notes'; for (let k = 1; k <= 9; k++) { const x = document.createElement('span'); x.textContent = p.n[i] & (1 << k) ? k : ''; n.append(x); } b.append(n); }
      const r = Math.floor(i / 9) + 1, c = (i % 9) + 1;
      b.setAttribute('aria-label', `第 ${r} 列第 ${c} 行${v ? `，${v}${bad.includes(i) ? '，填錯了' : ''}` : '，空格'}`);
      return b;
    });
    $('sudoku-mis').classList.toggle('is-warn', bad.length > 0);
    const boxes = [];
    if (cast) for (let k = 0; k < 9; k++) {
      const br = Math.floor(k / 3) * 3, bc = (k % 3) * 3; let ok = true;
      for (let j = 0; j < 9; j++) { const i = (br + Math.floor(j / 3)) * 9 + bc + (j % 3); if (Number(p.g[i]) !== solution[i]) { ok = false; break; } }
      if (!ok) continue;
      const d = document.createElement('div'); d.className = 'sdk-box'; d.style.left = `${(bc / 9) * 100}%`; d.style.top = `${(br / 9) * 100}%`;
      const t = document.createElement('i'); t.textContent = shortName(cast[k]); d.append(faceImg(cast[k]), t);
      if (!shownBoxes.has(`${cur()}|${k}`)) { d.classList.add('is-new'); shownBoxes.add(`${cur()}|${k}`); }
      boxes.push(d);
    }
    const at = $('sudoku-grid').contains(document.activeElement) ? document.activeElement.dataset.i : null;
    $('sudoku-grid').replaceChildren(...cells, ...boxes);
    if (at) cells[at].focus({ preventScroll: true }); // 盤面整個重畫，鍵盤焦點要留在同一格
    $('sudoku-grid').classList.toggle('is-done', Boolean(p.done));
  }
  function renderKeys() {
    const p = play(); const { solution } = puzzleOf(p, cur());
    const count = Array(10).fill(0); [...p.g].forEach((ch, i) => { const v = Number(ch); if (v && v === solution[i]) count[v] += 1; });
    $('sudoku-keys').replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sdk-key'; b.dataset.n = n;
      b.textContent = n;
      if (count[n] >= 9) b.classList.add('is-full');
      if (quick && pen === n) b.classList.add('is-pen');
      b.disabled = Boolean(p.done);
      b.setAttribute('aria-label', `${noteMode ? '筆記' : '填'} ${n}`);
      return b;
    }));
    $('sudoku-note').setAttribute('aria-pressed', String(noteMode));
    $('sudoku-quick').setAttribute('aria-pressed', String(quick));
    const hl = tab === 'page' ? HINTS : hintsOf(level);
    $('sudoku-hint').textContent = hl ? `提示 ${Math.max(0, hl - p.hint)}` : '沒有提示';
    for (const id of ['sudoku-undo', 'sudoku-erase', 'sudoku-note', 'sudoku-quick', 'sudoku-hint', 'sudoku-restart']) $(id).disabled = Boolean(p.done);
    $('sudoku-undo').disabled = Boolean(p.done) || !p.h.length;
    $('sudoku-hint').disabled = Boolean(p.done) || p.hint >= hl;
  }
  function renderFoot() {
    const p = play(); const s = getState();
    $('sudoku-back').hidden = tab !== 'page';
    if (tab === 'page') {
      const best = s.sudoku.book.stars[p.page] || 0;
      $('sudoku-sub').textContent = `${BOOK_NAME}・第 ${p.page} 頁　${'★'.repeat(best)}${'☆'.repeat(3 - best)}`;
      $('sudoku-line').textContent = line || (p.done ? pick(LINES.solved) : pick(BOOK_LINES));
      $('sudoku-note-text').textContent = p.done ? `用了 ${fmtSec(p.sec)}。` : `不用提示、沒填錯是三星；提示＋填錯 2 次以內兩星。${s.sudoku.book.day === date() ? '' : `今天第一次解完一頁 +${BOOK_DAILY} 能量。`}`;
      const next = p.page + 1;
      $('sudoku-more').hidden = !p.done || next > BOOK_PAGES || !pageOpen(s, next);
      $('sudoku-more').textContent = `翻到第 ${next} 頁`;
      return;
    }
    const leftQ = isHell(level) ? 0 : Array.from({ length: DAILY_Q }, (_, k) => k + 1).find((n) => !dailyPaid(s, `q${n}`, date()));
    $('sudoku-more').textContent = leftQ ? `下一題：第 ${leftQ} 題` : '再來一盤（練習）';
    const paid = dailyPaid(s, cur(), date());
    $('sudoku-sub').textContent = p.practice ? '練習題：解著玩，沒有獎勵' : isHell(level) ? `${Number(date().slice(5, 7))}/${Number(date().slice(8))} 地獄題，一天一題，不玩也沒關係` : `${Number(date().slice(5, 7))}/${Number(date().slice(8))} ${LEVELS[level].label}・第 ${q} 題，同難度大家同一題`;
    $('sudoku-line').textContent = line || (p.done ? pick(LINES.solved) : isHell(level) ? pick(LINES.hell) : pick(LINES.start));
    const best = s.sudoku.total.best[level];
    $('sudoku-note-text').textContent = p.done
      ? `用了 ${fmtSec(p.sec)}${best ? `，${LEVELS[level].label}最快 ${fmtSec(best)}` : ''}。`
      : (paid ? '這一題的獎勵領過了，可以一直練習。' : isHell(level) ? `地獄級沒有提示。犯錯 ${HELL_FREE} 次內三星 +${HELL_REWARD[3]}，3～4 次兩星 +${HELL_REWARD[2]}，再多一星 +${HELL_REWARD[1]} 能量。不解也沒關係。` : `今天的第 ${q} 題，解完 +${REWARD[level]} 能量。`) + (faceOn() ? '頭像模式解完，盤上九位各 +3 好感（每位每天一次）。' : '');
    $('sudoku-more').hidden = !p.done;
  }
  const faceOn = () => Boolean(getState().sudoku?.face) && canFace(getState());
  function renderMode() {
    const on = faceOn();
    $('sudoku-mode').querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String((b.dataset.mode === 'face') === on)));
    $('sudoku-recast').hidden = !on;
    $('sudoku-dialog').classList.toggle('is-face', on);
  }
  function renderTabs() {
    $('sudoku-tabs').querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String((b.dataset.tab === 'daily') === (tab === 'daily'))));
    $('sudoku-bookview').hidden = tab !== 'book';
    $('sudoku-play').hidden = tab === 'book';
    $('sudoku-levels').hidden = tab !== 'daily';
  }
  function renderBook() {
    const s = getState(); const b = s.sudoku.book; const total = bookStars(s);
    $('sudoku-sub').textContent = '一頁一題，越翻越難；沒用提示又沒填錯就三星';
    $('sudoku-book-name').textContent = BOOK_NAME;
    $('sudoku-book-stars').innerHTML = `★ <b>${total}</b> / ${BOOK_PAGES * 3}`;
    let firstNew = 0;
    $('sudoku-book').replaceChildren(...Array.from({ length: BOOK_PAGES }, (_, k) => {
      const n = k + 1; const st = b.stars[n] || 0; const open = pageOpen(s, n);
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sdk-page'; btn.dataset.page = n;
      const isNew = open && !st && !firstNew; if (isNew) firstNew = n;
      if (!open) btn.classList.add('is-lock'); if (isNew) btn.classList.add('is-next');
      btn.disabled = !open;
      const mid = open && pageSaved(s, n);
      btn.innerHTML = `<b>${n}</b><small>${mid && !st ? '續玩' : st ? '★'.repeat(st) + '☆'.repeat(3 - st) : isNew ? 'NEW' : open ? '☆☆☆' : '🔒'}</small>${mid && st ? '<i class="sdk-page__mid">續</i>' : ''}`;
      btn.setAttribute('aria-label', `第 ${n} 頁${st ? `，${st} 星` : open ? '' : '，還沒開'}${mid ? '，解到一半' : ''}`);
      return btn;
    }));
    $('sudoku-gifts').replaceChildren(...BOOK_GIFTS.map((g) => { const d = document.createElement('div'); d.className = 'sdk-ms'; if (b.got.includes(g.stars)) d.classList.add('is-got'); d.innerHTML = `<b>${g.stars}★</b>${g.label}`; return d; }));
    const p = b && s.sudoku.play.book;
    $('sudoku-book-line').textContent = bookLine || (firstNew ? `咕咕：「第 ${firstNew} 頁我折了一角，你應該看得出來我很期待。」` : total >= BOOK_PAGES * 3 ? '咕咕：「全部三星。……好啦，算你厲害。」' : '咕咕：「三十頁都翻過了，星星還沒拿滿的頁可以再解一次。」');
    $('sudoku-book-note').textContent = `${b.day === date() ? '今天的謎題本能量領過了。' : `今天第一次解完一頁另送 ${BOOK_DAILY} 能量。`}${Object.keys(b.saved || {}).length || (p && !p.done && pageSaved(s, p.page)) ? '標「續」的頁解到一半，點進去會接著解。' : ''}`;
  }
  function render() {
    if (tab === 'book' || !play().done) $('sudoku-done')?.remove();
    renderTabs();
    if (tab === 'book') { stopClock(); renderBook(); return; }
    renderMode(); renderLevels(); renderMeta(); renderGrid(); renderKeys(); renderFoot(); }

  async function saveTime() { const p = play(); if (!p.done && sec > (p.sec || 0)) await act((s) => { const q = playOf(s, cur(), date()); q.sec = Math.max(q.sec, sec); }); }

  async function put(n) {
    if (sel < 0) { line = '先點一格空格。'; renderFoot(); return; }
    if (noteMode) { await act((s) => toggleNote(s, cur(), date(), sel, n)); line = ''; renderGrid(); renderKeys(); return; }
    const t = await act((s) => enter(s, cur(), date(), sel, n, sec));
    after(t.result);
  }
  function after(r) {
    if (!r?.ok) { renderGrid(); renderKeys(); if (r?.msg) { line = r.msg; renderFoot(); } return; }
    if (r.wrong) line = pick(LINES.wrong);
    if (r.solved) {
      stopClock(); sel = -1;
      const bond = r.bond?.length ? `${r.bond.length} 位居民好感 +3${r.bond.some((x) => x.up?.length) ? `，${r.bond.filter((x) => x.up?.length).map((x) => `${shortName(x.no)}升到 Lv.${x.level}`).join('、')}` : ''}` : '';
      if (r.book) {
        const b = r.book; const extra = [b.bonus && `+${b.bonus} 能量`, ...b.gifts.map((g) => `${g.stars}★ 獎勵：${g.label}`), bond].filter(Boolean).join('，');
        line = `第 ${b.page} 頁 ${'★'.repeat(b.stars)}${'☆'.repeat(3 - b.stars)}${extra ? `，${extra}` : ''}。`;
        if (r.reward || b.gifts.length || r.bond?.length) onReward?.(r);
        render(); showFinish(r); return;
      }
      line = r.reward ? `解開了！${isHell(level) ? '今天的地獄題' : `第 ${q} 題`}${r.stars ? ` ${'★'.repeat(r.stars)}${'☆'.repeat(3 - r.stars)}` : ''} +${r.reward} 能量${bond ? `，${bond}` : ''}。` : bond ? `解開了！${bond}。` : pick(LINES.solved);
      if (r.reward || r.bond?.length) onReward?.(r);
      render(); showFinish(r); return;
    }
    render();
    if (r.wrong) for (const el of [$('sudoku-grid').querySelector(`[data-i="${sel}"]`), $('sudoku-mis')]) { el.classList.add('is-oops'); el.addEventListener('animationend', () => el.classList.remove('is-oops'), { once: true }); }
  }

  // ── 解完的完成小卡（湘 12/8：要看到獎勵跟下一關）──
  function nextStep() {
    const s = getState(); const p = play();
    if (tab === 'page') {
      const n = p.page + 1;
      return n <= BOOK_PAGES && pageOpen(s, n) ? { label: `下一頁：第 ${n} 頁`, go: () => goPage(n) } : { label: '回謎題本', go: () => $('sudoku-back').click() };
    }
    // 同難度的下一題；地獄級不強制，不排進「下一題」
    const left = Array.from({ length: DAILY_Q }, (_, k) => k + 1).find((n) => !dailyPaid(s, `q${n}`, date()));
    if (left && !p.practice) return { label: `下一題：第 ${left} 題`, go: () => goQ(left) };
    return { label: '再來一盤（練習）', go: () => $('sudoku-more').click() };
  }
  function showFinish(r) {
    $('sudoku-done')?.remove();
    const p = play();
    const stars = r.book ? r.book.stars : r.stars || 0;
    const gifts = [];
    if (r.reward) gifts.push({ icon: '🔥', text: `能量 +${r.reward}`, note: r.book ? '今天第一頁' : r.stars ? `地獄 ${r.stars} 星` : `${LEVELS[level].label}・第 ${q} 題` });
    for (const g of r.book?.gifts || []) gifts.push({ icon: g.title ? '🏅' : g.wishEgg ? '🥚' : g.fossils ? '🦴' : '🔥', text: g.label, note: `集滿 ${g.stars}★` });
    const ups = (r.bond || []).filter((x) => x.up?.length);
    const next = nextStep();
    const el = document.createElement('div'); el.id = 'sudoku-done'; el.className = 'sdk-done sdk-done--a'; // 湘 12/8 選 A 置中獎勵卡 el.setAttribute('role', 'status');
    const title = r.book ? `第 ${r.book.page} 頁 解開了` : p.practice ? '練習題 解開了' : isHell(level) ? '地獄題 解開了' : `第 ${q} 題 解開了`;
    const statLine = `用時 ${fmtSec(p.sec)}・填錯 ${p.mis} 次・提示 ${p.hint} 次`;
    const starHtml = stars ? `<div class="sdk-done__stars">${[1, 2, 3].map((k) => `<i class="${k <= stars ? 'on' : ''}" style="--d:${k}">★</i>`).join('')}</div>` : '';
    const giftHtml = gifts.length ? `<ul class="sdk-done__gifts">${gifts.map((g) => `<li><span class="sdk-done__ico">${g.icon}</span><b>${g.text}</b><small>${g.note}</small></li>`).join('')}</ul>` : '';
    const bondHtml = r.bond?.length ? `<div class="sdk-done__bond"><span class="sdk-done__faces">${r.bond.slice(0, 9).map(() => '<i></i>').join('')}</span><span><b>💗 ${r.bond.length} 位居民好感 +3</b>${ups.length ? `<small>${ups.map((x) => `${shortName(x.no)} 升到 Lv.${x.level}`).join('、')}</small>` : '<small>每位每天一次</small>'}</span></div>` : '';
    const none = !gifts.length && !r.bond?.length ? `<p class="sdk-done__none">${p.practice ? '練習題沒有獎勵，純粹好玩。' : '今天這一關的獎勵領過了。'}</p>` : '';
    el.innerHTML = `<div class="sdk-done__panel"><small class="sdk-done__eyebrow">SOLVED</small><h3 class="sdk-done__title">${title}</h3>${starHtml}<p class="sdk-done__stat">${statLine}</p>${giftHtml}${bondHtml}${none}<div class="sdk-done__actions"><button type="button" class="sdk-done__stay">看一下盤面</button><button type="button" class="btn sdk-done__next">${next.label}</button></div></div>`;
    const faces = el.querySelectorAll('.sdk-done__faces i');
    (r.bond || []).slice(0, 9).forEach((x, k) => faces[k]?.append(faceImg(x.no)));
    el.querySelector('.sdk-done__stay').addEventListener('click', () => el.remove());
    el.querySelector('.sdk-done__next').addEventListener('click', () => { el.remove(); next.go(); });
    dlg.append(el);
    requestAnimationFrame(() => el.classList.add('is-in'));
    el.querySelector('.sdk-done__next').focus({ preventScroll: true });
  }

  $('sudoku-grid').addEventListener('click', (e) => {
    const b = e.target.closest('.sdk-cell'); const p = play(); if (!b || p.done) return;
    sel = Number(b.dataset.i);
    if (quick) {
      const v = Number(p.g[sel]);
      if (isGiven(p, cur(), sel) || (v && v === puzzleOf(p, cur()).solution[sel])) { pen = v; renderGrid(); renderKeys(); return; } // 點到已經對的數字＝改拿那個數字
      if (pen) { put(pen); return; }
      line = '先在下面點一個數字。'; renderFoot();
    }
    renderGrid();
  });
  // 方向鍵走格子（數字鍵、Backspace 在視窗那層已經有了）
  $('sudoku-grid').addEventListener('keydown', (e) => {
    const b = e.target.closest('.sdk-cell'); const move = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]; if (!b || !move) return;
    e.preventDefault();
    const i = Number(b.dataset.i); const r = Math.floor(i / 9) + move[0], c = (i % 9) + move[1]; if (r < 0 || r > 8 || c < 0 || c > 8) return;
    $('sudoku-grid').querySelector(`[data-i="${r * 9 + c}"]`).focus({ preventScroll: true });
    if (!quick && !play().done) { sel = r * 9 + c; renderGrid(); }
  });
  $('sudoku-keys').addEventListener('click', (e) => {
    const b = e.target.closest('.sdk-key'); if (!b || b.disabled) return;
    const n = Number(b.dataset.n);
    if (quick) { pen = pen === n ? 0 : n; sel = -1; renderGrid(); renderKeys(); return; }
    put(n);
  });
  $('sudoku-quick').addEventListener('click', () => { quick = !quick; pen = 0; sel = -1; line = quick ? '快填：先點下面的數字，再點格子。' : ''; renderGrid(); renderKeys(); renderFoot(); });
  $('sudoku-erase').addEventListener('click', async () => { if (sel < 0) return; const t = await act((s) => enter(s, cur(), date(), sel, 0, sec)); line = ''; after(t.result); });
  $('sudoku-undo').addEventListener('click', async () => { await act((s) => undo(s, cur(), date())); line = ''; renderGrid(); renderKeys(); });
  $('sudoku-note').addEventListener('click', () => { noteMode = !noteMode; renderKeys(); });
  // 重來：按一次變「確定重來？」，3 秒內再按才清掉，免得誤觸
  let restartArm = 0;
  $('sudoku-restart').addEventListener('click', async () => {
    const b = $('sudoku-restart');
    if (!restartArm) { restartArm = setTimeout(() => { restartArm = 0; b.textContent = '⟲ 重來'; b.classList.remove('is-arm'); }, 3000); b.textContent = '確定？'; b.classList.add('is-arm'); return; }
    clearTimeout(restartArm); restartArm = 0; b.textContent = '⟲ 重來'; b.classList.remove('is-arm');
    await act((s) => restart(s, cur(), date()));
    sel = -1; sec = 0; line = '重新開始！這次慢慢來。'; render(); startClock();
  });
  $('sudoku-hint').addEventListener('click', async () => { const t = await act((s) => hint(s, cur(), date(), sel)); if (t.result?.ok) { sel = t.result.i; line = '這格給你，其他自己來喔。'; } after(t.result); });
  $('sudoku-more').addEventListener('click', async () => {
    if (tab === 'page') { const next = play().page + 1; return goPage(next); }
    const leftQ = isHell(level) ? 0 : Array.from({ length: DAILY_Q }, (_, k) => k + 1).find((n) => !dailyPaid(getState(), `q${n}`, date()));
    if (leftQ) return goQ(leftQ);
    await act((s) => newPractice(s, cur(), date())); sel = -1; line = '再來一盤！這盤是練習，解著玩。'; render(); startClock();
  });
  async function goQ(n) { await saveTime(); stopClock(); q = n; sel = -1; line = ''; await act((s) => { playOf(s, cur(), date()); }); render(); startClock(); }
  $('sudoku-qs').addEventListener('click', (e) => { const b = e.target.closest('.sdk-q'); if (b && Number(b.dataset.q) !== q) goQ(Number(b.dataset.q)); });
  async function goPage(n) {
    const t = await act((s) => Boolean(openPage(s, n, date()) ));
    if (!t.result) return;
    tab = 'page'; sel = -1; line = ''; noteMode = false; render(); startClock();
  }
  $('sudoku-book').addEventListener('click', (e) => { const b = e.target.closest('.sdk-page'); if (b && !b.disabled) goPage(Number(b.dataset.page)); });
  $('sudoku-back').addEventListener('click', async () => { await saveTime(); stopClock(); tab = 'book'; bookLine = ''; render(); });
  $('sudoku-tabs').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const want = b.dataset.tab;
    if ((want === 'daily') === (tab === 'daily')) return;
    await saveTime(); stopClock(); sel = -1; line = '';
    tab = want; if (tab === 'daily') { await act((s) => { playOf(s, cur(), date()); }); render(); startClock(); } else render();
  });
  dlg.addEventListener('keydown', (e) => { if (/^[1-9]$/.test(e.key)) { put(Number(e.key)); } else if ((e.key === 'Backspace' || e.key === 'Delete') && sel >= 0) $('sudoku-erase').click(); });
  $('sudoku-mode').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const want = b.dataset.mode === 'face';
    if (want && !canFace(getState())) { line = '收集 9 位居民，就能換成頭像玩。'; renderFoot(); return; }
    if (want === faceOn()) return;
    await act((s) => setFace(s, want)); line = want ? '頭像模式：每填滿一個 3×3 宮，那一宮就會翻成一位居民。' : ''; render();
  });
  $('sudoku-recast').addEventListener('click', async () => { await act((s) => reshuffleCast(s)); line = '換一組居民來排隊。'; render(); });
  $('close-sudoku').addEventListener('click', () => dlg.close());
  dlg.addEventListener('close', () => { $('sudoku-done')?.remove(); stopClock(); void saveTime().finally(() => { if (!dlg.open) { day = null; holdDay(null); } }); onOpenChange?.(); });

  return async function openSudoku() {
    if (faceOn()) await facesReady; // 頭像模式：臉的位置到了再畫，才不會先歪一下
    day = todayKey(); holdDay(day);
    level = getState().sudoku?.level || level; q = firstOpen();
    if (tab === 'page') tab = 'book';
    if (tab === 'daily') await act((s) => { playOf(s, cur(), date()); });
    sel = -1; line = ''; bookLine = ''; noteMode = false;
    render();
    if (!dlg.open) { dlg.showModal(); onOpenChange?.(); }
    if (tab === 'daily') startClock();
    showTip?.('sudoku', $('sudoku-grid'), 'before');
  };
}
