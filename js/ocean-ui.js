// 深海綺譚｜瓶中信的畫面（湘 12/15）。規則在 js/ocean.js。
// 分頁：海岸（今天的瓶子、珍珠、每日複習）｜信櫃（讀過的信）｜失物簿（每章一件收藏品）。
// 讀信：英文在上，每個字都可以點，跳出這段文意的中文（js/ocean-gloss.js）＋🔊 念給你聽；中文翻譯預設收合。
import { LETTERS, OCEAN_TITLE, OCEAN_PROLOGUE, OCEAN_SECRETS, letterOf, partOf, LAST_STORY } from './ocean-letters.js';
import { GLOSS } from './ocean-gloss.js';
import { ensureOcean, nextBottle, openBottle, answer, reply, reviewOf, reviewDone, answerReview, tradePearls, solved, storyDone, PEARL_PER_EGG } from './ocean.js';
import { CHARACTERS } from './eggs.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nameOf = (no) => CHARACTERS[no]?.name || no || '';
const artOf = (no) => (CHARACTERS[no] ? `assets/characters/${CHARACTERS[no].image}.webp` : '');
const SENDERS = ['OC-007', 'OC-004', 'OC-008', 'OC-010', 'OC-006', 'OC-005', 'OC-003', 'OC-009', 'OC-011', 'OC-002', 'OC-001']; // 第 13 封信裡出現的順序

// 英文句子：每個字包成可以點的 span；*斜體* 照原樣
function enHtml(line) {
  const ital = /^\*.*\*$/.test(line.trim());
  const text = ital ? line.trim().slice(1, -1) : line;
  const html = esc(text).replace(/[A-Za-z]+(?:&#39;[A-Za-z]+)?/g, (m) => {
    const key = m.replace(/&#39;/g, "'").toLowerCase();
    return GLOSS[key] ? `<span class="oc-w" data-w="${esc(key)}">${m}</span>` : m;
  });
  return ital ? `<em>${html}</em>` : html;
}
const zhHtml = (line) => (/^\*.*\*$/.test(line.trim()) ? `<em>${esc(line.trim().slice(1, -1))}</em>` : esc(line));

export function speak(text) {
  try {
    const ss = globalThis.speechSynthesis; if (!ss) return false;
    ss.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.9;
    const v = ss.getVoices().find((x) => /^en(-|_)US/i.test(x.lang)) || ss.getVoices().find((x) => /^en/i.test(x.lang));
    if (v) u.voice = v;
    ss.speak(u); return true;
  } catch { return false; }
}

const BOTTLE_SVG = '<svg class="oc-bottle__svg" viewBox="0 0 120 120" aria-hidden="true"><path d="M30 80c10-14 30-30 52-40l8-4 6 10-6 6c-18 18-34 34-48 40-8 3-16-4-12-12z" fill="#cfeff1" fill-opacity=".35" stroke="#e8fbff" stroke-width="2"/><path d="M88 30l10-6 6 10-8 4z" fill="#c9a27a" stroke="#f3dcc0" stroke-width="2"/><rect x="44" y="58" width="26" height="12" rx="6" transform="rotate(-36 57 64)" fill="#f6ead2" stroke="#d9b98c" stroke-width="1.5"/><path d="M10 100c14 6 26 6 40 0s26-6 40 0 20 6 26 2" fill="none" stroke="#9fe3d9" stroke-width="2.2" stroke-linecap="round"/></svg>';

export function setupOcean({ $, getState, commit, todayKey, test = false, toast, onReward, onOpenChange }) {
  const dlg = $('ocean-dialog'); const body = $('ocean-body');
  let tab = 'shore'; let view = null; // view：正在讀的信 n
  let showZh = false; let wrongPick = -1; let reviewWrong = -1; let page = 0; // page：讀信時翻到第幾頁（湘 12/15：全螢幕左右滑）

  const today = () => todayKey();
  const S = () => getState();
  const read = (n) => S().ocean?.read?.[n];

  function setTab(t) { tab = t; view = null; render(); body.scrollTop = 0; }
  function openLetter(n) { view = n; page = 0; showZh = false; wrongPick = -1; hideWord(); render(); body.scrollTop = 0; }

  // —— 海岸 ——
  function shoreHtml() {
    const s = S(); const o = s.ocean || {}; const next = nextBottle(s, today(), { test });
    const first = !Object.keys(o.read || {}).length;
    const parts = [];
    if (first) {
      parts.push(`<section class="oc-prologue"><small>${esc(OCEAN_TITLE.en)}</small><h3>${esc(OCEAN_TITLE.sub)}</h3>${OCEAN_PROLOGUE.map((p, i) => `<p${i < 4 ? ' class="is-it"' : ''}>${esc(p)}</p>`).join('')}</section>`);
    }
    if (next?.ready) {
      const l = letterOf(next.n);
      parts.push(`<button type="button" class="oc-bottle${l.ribbon ? ' is-ribbon' : ''}" data-act="pick">${BOTTLE_SVG}<span><b>${l.ribbon ? '岸邊多了一個瓶子，瓶口綁著十一種顏色的細繩' : '岸邊漂來一個瓶子'}</b><small>${l.ribbon ? '今天沒有題目' : `LETTER ${String(next.n).padStart(3, '0')}・點一下撿起來`}</small></span></button>`);
    } else if (next?.wait === 'answer') {
      parts.push(`<button type="button" class="oc-bottle is-wait" data-act="open" data-n="${next.n - 1}">${BOTTLE_SVG}<span><b>上一封信還沒回</b><small>回答完閱讀題，下一個瓶子才會漂來</small></span></button>`);
    } else if (next?.wait === 'tomorrow') {
      parts.push(`<div class="oc-bottle is-wait">${BOTTLE_SVG}<span><b>今天的瓶子已經撿過了</b><small>明天潮水會帶來下一封信</small></span></div>`);
    } else {
      parts.push(`<div class="oc-bottle is-wait">${BOTTLE_SVG}<span><b>十三個瓶子都收到了</b><small>信都收在信櫃裡，隨時可以再讀</small></span></div>`);
    }
    // 珍珠
    parts.push(`<div class="oc-pearls"><span class="oc-pearls__n"><i aria-hidden="true"></i>珍珠 <b>${o.pearls || 0}</b></span><button type="button" class="oc-btn" data-act="trade" ${(o.pearls || 0) < PEARL_PER_EGG ? 'disabled' : ''}>${PEARL_PER_EGG} 顆換深海蛋</button></div><p class="oc-note">答對閱讀題、每日複習都會拿到珍珠。深海蛋裡是深海綺譚的居民。</p>`);
    // 每日複習
    const rn = reviewOf(s, today());
    if (rn) {
      const l = letterOf(rn);
      if (reviewDone(s, today())) parts.push('<section class="oc-review is-done"><h4>今日複習</h4><p>答對了！明天再來一題。</p></section>');
      else parts.push(`<section class="oc-review"><h4>今日複習<small>LETTER ${String(rn).padStart(3, '0')}・${esc(l.title)}</small></h4><p class="oc-q">${enHtml(l.quiz.q)}</p><div class="oc-opts">${l.quiz.opts.map((t, i) => `<button type="button" class="oc-opt${reviewWrong === i ? ' is-wrong' : ''}" data-act="review" data-i="${i}"><span>${'ABC'[i]}</span>${esc(t)}</button>`).join('')}</div>${reviewWrong >= 0 ? '<p class="oc-hint">不太對，可以到信櫃重讀那封信再回來。</p>' : ''}</section>`);
    }
    // 三個秘密
    parts.push(`<details class="oc-secrets"><summary>世界觀｜海洋的三個秘密</summary>${OCEAN_SECRETS.map((x) => `<h5>${esc(x.title)}</h5><p>${esc(x.text)}</p>`).join('')}</details>`);
    return parts.join('');
  }

  // —— 信櫃 ——
  function cabinetHtml() {
    const s = S(); const got = LETTERS.filter((l) => read(l.n));
    if (!got.length) return '<p class="oc-empty">還沒有收到信。先到海岸撿瓶子吧。</p>';
    return `<ul class="oc-list">${got.map((l) => {
      const from = l.from ? nameOf(l.from) : '你在海浪之下的朋友們';
      const st = l.quiz ? (solved(s, l.n) ? '✓' : '未回') : '';
      return `<li><button type="button" data-act="open" data-n="${l.n}"><span class="oc-list__no">${String(l.n).padStart(3, '0')}</span><span class="oc-list__t"><b>${esc(l.title)}</b><small>${esc(from)}</small></span><span class="oc-list__st${st === '未回' ? ' is-todo' : ''}">${st}</span></button></li>`;
    }).join('')}</ul>`;
  }

  // —— 失物簿 ——
  function itemsHtml() {
    const s = S(); const all = LETTERS.filter((l) => l.item);
    const n = all.filter((l) => solved(s, l.n)).length;
    return `<p class="oc-note">海洋失物簿 ${n} / ${all.length}　答對那一章的閱讀題就會收進來</p><div class="oc-items">${all.map((l) => solved(s, l.n)
      ? `<button type="button" class="oc-item" data-act="open" data-n="${l.n}"><span class="oc-item__icon">${l.item.icon}</span><b>${esc(l.item.name)}</b><small>${esc(l.item.en)}</small><small>${esc(l.item.zh)}</small></button>`
      : `<div class="oc-item is-locked"><span class="oc-item__icon">？</span><b>第 ${l.n} 章</b></div>`).join('')}</div>`;
  }

  // —— 讀信（湘 12/15 選：全螢幕信紙、左右滑翻頁）——
  const PAGE_CHARS = 420; // 一頁大約放多少英文字元（360 寬手機一頁不用上下捲）
  function chunks(l) {
    const out = []; let cur = []; let len = 0;
    l.letter.forEach((t, i) => {
      if (cur.length && len + t.length > PAGE_CHARS) { out.push(cur); cur = []; len = 0; }
      cur.push(i); len += t.length;
    });
    if (cur.length) out.push(cur);
    return out;
  }
  function pagesOf(n) {
    const s = S(); const l = letterOf(n); const r = read(n) || {}; const part = partOf(n);
    const no = String(n).padStart(3, '0');
    const sender = l.from ? `<div class="oc-from"><img src="${artOf(l.from)}" alt=""><span><small>寄信人</small><b>${esc(nameOf(l.from))}</b></span></div>`
      : `<div class="oc-from is-all">${SENDERS.map((x) => `<img src="${artOf(x)}" alt="">`).join('')}</div>`;
    const pages = [`<section class="oc-page is-cover"><header class="oc-head"><small>${esc(part.zh)}</small><p class="oc-head__en">${esc(part.en)}</p><h3>CH.${String(n).padStart(2, '0')}｜${esc(l.title)}</h3><p class="oc-head__sub">${esc(l.en)}</p></header>${sender}<p class="oc-seal">LETTER ${no}</p><p class="oc-swipe">往左滑，拆開這封信 ›</p></section>`];
    const parts = chunks(l);
    parts.forEach((idx, k) => pages.push(`<section class="oc-page"><article class="oc-paper"><small class="oc-paper__no">LETTER ${no}${parts.length > 1 ? ` · ${k + 1}/${parts.length}` : ''}</small>${idx.map((i) => `<p>${enHtml(l.letter[i])}</p>${showZh && l.zh[i] ? `<p class="oc-zh">${zhHtml(l.zh[i])}</p>` : ''}`).join('')}${k === 0 ? '<p class="oc-tip">不懂的字點一下就會告訴你意思 🔊</p>' : ''}</article></section>`));
    if (l.words.length) pages.push(`<section class="oc-page"><section class="oc-words"><h4>今日單字<small>點一下聽發音</small></h4>${l.words.map((w) => `<button type="button" class="oc-word" data-act="say" data-t="${esc(w.w)}"><b>${esc(w.w)}</b><i>${esc(w.pos)}</i><span>${esc(w.zh)}</span><em aria-hidden="true">🔊</em></button>`).join('')}</section></section>`);
    if (l.quiz) {
      const ok = r.ok;
      const q = [`<section class="oc-quiz"><h4>閱讀題</h4><p class="oc-q">${enHtml(l.quiz.q)}</p><div class="oc-opts">${l.quiz.opts.map((t, i) => {
        const cls = ok ? (i === l.quiz.ans ? ' is-right' : ' is-dim') : wrongPick === i ? ' is-wrong' : '';
        return `<button type="button" class="oc-opt${cls}" data-act="answer" data-i="${i}" ${ok ? 'disabled' : ''}><span>${'ABC'[i]}</span>${esc(t)}</button>`;
      }).join('')}</div>${!ok && wrongPick >= 0 ? '<p class="oc-hint">往回滑再讀一次信看看？答錯不會扣任何東西。</p>' : ''}</section>`];
      if (ok) {
        q.push(`<section class="oc-reply"><h4>${r.reply == null ? '寫一封回信' : '你的回信'}</h4>${r.reply == null
          ? `<div class="oc-opts">${l.replies.map((x, i) => `<button type="button" class="oc-opt is-reply" data-act="reply" data-i="${i}"><span>${'ABC'[i]}</span><b>${esc(x.en)}</b><small>${esc(x.zh)}</small></button>`).join('')}</div><p class="oc-note">回信沒有對錯。</p>`
          : `<p class="oc-myreply">“${enHtml(l.replies[r.reply].en)}”<small>${esc(l.replies[r.reply].zh)}</small></p>`}</section>`);
        if (l.item) q.push(`<section class="oc-found"><small>收進海洋失物簿</small><span class="oc-item__icon">${l.item.icon}</span><b>收藏品・${esc(l.item.name)}</b><p><em>${esc(l.item.en)}</em></p><p>${esc(l.item.zh)}</p></section>`);
        if (n === LAST_STORY && storyDone(s)) q.push('<p class="oc-note is-gold">研究室出現新的配方：海妖小湘＋鮫人聞止水。</p>');
      }
      pages.push(`<section class="oc-page">${q.join('')}</section>`);
    } else {
      pages[pages.length - 1] = pages[pages.length - 1].replace(/<\/section>$/, '<button type="button" class="oc-btn is-wide" data-act="back">將瓶子送回海洋</button></section>');
    }
    return pages;
  }
  function letterHtml(n) {
    const l = letterOf(n); const pages = pagesOf(n);
    page = Math.min(page, pages.length - 1);
    return `<div class="oc-reader"><div class="oc-bar"><button type="button" class="oc-back" data-act="back">‹ 返回</button><span class="oc-bar__t">CH.${String(n).padStart(2, '0')}｜${esc(l.title)}</span><button type="button" class="oc-zh-toggle" data-act="zh" aria-pressed="${showZh}" aria-label="${showZh ? '收起中文翻譯' : '看中文翻譯'}">中</button><button type="button" class="oc-bar__x" data-act="close" aria-label="關閉">×</button></div>
<div class="oc-pages" id="oc-pages">${pages.join('')}</div>
<div class="oc-nav"><button type="button" data-act="prev" aria-label="上一頁" ${page ? '' : 'disabled'}>‹</button><span class="oc-dots">${pages.map((_, i) => `<i class="${i === page ? 'is-on' : ''}"></i>`).join('')}</span><button type="button" data-act="next" aria-label="下一頁" ${page < pages.length - 1 ? '' : 'disabled'}>›</button></div></div>`;
  }
  function goPage(i, smooth = true) {
    const box = dlg.querySelector('.oc-pages'); if (!box) return;
    const max = box.children.length - 1; page = Math.max(0, Math.min(max, i));
    box.scrollTo({ left: page * box.clientWidth, behavior: smooth ? 'smooth' : 'instant' });
    syncNav();
  }
  function syncNav() {
    const box = dlg.querySelector('.oc-pages'); if (!box) return;
    dlg.querySelectorAll('.oc-dots i').forEach((d, i) => d.classList.toggle('is-on', i === page));
    const [prev, next] = dlg.querySelectorAll('.oc-nav button');
    if (prev) prev.disabled = page === 0;
    if (next) next.disabled = page >= box.children.length - 1;
  }
  function bindPages() {
    const box = dlg.querySelector('.oc-pages'); if (!box) return;
    box.scrollLeft = page * box.clientWidth;
    let t = 0;
    box.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { const i = Math.round(box.scrollLeft / Math.max(1, box.clientWidth)); if (i !== page) { page = i; hideWord(); syncNav(); } }, 60); }, { passive: true });
  }
  // 重畫但留在同一頁、同一個上下位置
  function rerender() {
    const cur = dlg.querySelectorAll('.oc-page')[page]; const top = cur?.scrollTop || 0;
    render();
    const now = dlg.querySelectorAll('.oc-page')[page]; if (now) now.scrollTop = top;
  }

  function render() {
    if (!dlg.open && !globalThis.__SIANG_TEST__) return;
    ensureOcean(S()); // 只讀，不存
    dlg.querySelectorAll('.oc-tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', String(!view && b.dataset.tab === tab)));
    dlg.classList.toggle('is-reading', view != null);
    body.innerHTML = view != null ? letterHtml(view) : tab === 'cabinet' ? cabinetHtml() : tab === 'items' ? itemsHtml() : shoreHtml();
    if (view != null) bindPages();
  }

  // —— 點字查意思 ——
  const pop = $('ocean-word');
  function showWord(key, el) {
    const g = GLOSS[key]; if (!g) return;
    dlg.querySelectorAll('.oc-w.is-on').forEach((x) => x.classList.remove('is-on'));
    el?.classList.add('is-on');
    pop.innerHTML = `<button type="button" class="oc-pop__say" data-act="say" data-t="${esc(key)}" aria-label="念出來">🔊</button><span><b>${esc(key)}</b><i>${esc(g.pos)}</i><span>${esc(g.zh)}</span></span><button type="button" class="oc-pop__x" data-act="unword" aria-label="關閉">×</button>`;
    pop.hidden = false;
    speak(key);
  }
  function hideWord() { if (pop) pop.hidden = true; dlg.querySelectorAll('.oc-w.is-on').forEach((x) => x.classList.remove('is-on')); }

  async function act(fn) { const t = await commit(fn); return t.result; }

  dlg.addEventListener('click', async (e) => {
    const w = e.target.closest('.oc-w');
    if (w && !e.target.closest('button:disabled')) { e.preventDefault(); e.stopPropagation(); showWord(w.dataset.w, w); return; }
    const b = e.target.closest('[data-act],[data-tab]'); if (!b) return;
    if (b.dataset.tab) { hideWord(); setTab(b.dataset.tab); return; }
    const a = b.dataset.act; const n = Number(b.dataset.n); const i = Number(b.dataset.i);
    if (a === 'say') { speak(b.dataset.t); return; }
    if (a === 'unword') { hideWord(); return; }
    hideWord();
    if (a === 'back') { view = null; render(); body.scrollTop = 0; return; }
    if (a === 'open') { openLetter(n); return; }
    if (a === 'zh') { showZh = !showZh; rerender(); return; }
    if (a === 'prev') { goPage(page - 1); return; }
    if (a === 'next') { goPage(page + 1); return; }
    if (a === 'close') { dlg.close(); return; }
    if (a === 'pick') { const got = await act((s) => openBottle(s, today(), { test })); if (got) openLetter(got); else render(); return; }
    if (a === 'answer') {
      const res = await act((s) => answer(s, view, i));
      if (!res) return;
      if (!res.ok) { wrongPick = i; rerender(); return; }
      wrongPick = -1; rerender();
      if (res.first) {
        const bits = [`珍珠 +${res.pearl}`];
        if (res.egg) bits.push(`${nameOf(res.egg)}寄來一顆深海蛋（培育室蛋架）`);
        if (res.recipe) bits.push('研究室出現新的配方');
        toast?.(bits.join('｜')); onReward?.();
      }
      dlg.querySelector('.oc-reply')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (a === 'reply') { await act((s) => reply(s, view, i)); rerender(); dlg.querySelector('.oc-found')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (a === 'review') {
      const res = await act((s) => answerReview(s, today(), i));
      if (res?.ok) { reviewWrong = -1; toast?.('答對了！珍珠 +1'); onReward?.(); } else if (res) reviewWrong = i;
      render(); return;
    }
    if (a === 'trade') {
      const ok = await act((s) => tradePearls(s));
      if (ok) { toast?.('換到一顆深海蛋，放在培育室蛋架'); onReward?.(); }
      render();
    }
  });
  dlg.addEventListener('close', () => { hideWord(); try { globalThis.speechSynthesis?.cancel(); } catch {} onOpenChange?.(); });
  $('close-ocean')?.addEventListener('click', () => dlg.close());

  return function open(n) {
    tab = 'shore'; view = null; reviewWrong = -1;
    if (!dlg.open) { dlg.showModal(); onOpenChange?.(); }
    if (n) openLetter(n); else render();
    body.scrollTop = 0;
  };
}

// 功能中心的小字：今天有沒有瓶子
export function oceanSub(state, today, test) {
  const next = nextBottle(state, today, { test });
  if (next?.ready) return '岸邊漂來一個瓶子';
  if (next?.wait === 'answer') return '上一封信還沒回';
  if (!next) return '十三封信都收到了';
  return '明天會漂來下一封信';
}
