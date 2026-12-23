// 世界愛滋日紀念活動《與你同席》（皮寶企劃，湘 2026-12-01）
// 首頁紅絲帶圖示 → 餐桌彈窗：八位居民各留一句話 → 全部聽完領永久信物「未曾缺席的紅絲帶」→ 尾聲三句衛教。
// No.127 紅絲帶・小湘：活動期間登入直接加入收藏（不必孵化、不必抽卡）；活動結束後在圖鑑 127 也能免費領，關懷沒有期限。
// 沒有戰鬥、卡池、限時任務。存檔：state.ribbon = { read: [no…], keepsake: ISO, card: ISO }
import { CHARACTERS, characterSources, loadWithFallback } from './eggs.js';

export const RIBBON_NO = '127';
export const RIBBON_FROM = '2026-12-01';
export const RIBBON_TO = '2026-12-07'; // 首頁圖示＋登入領卡的期間；之後從圖鑑進

export const TABLE = [
  { no: 'MO-001', name: '聞止水', line: '鏡頭裡的人，不該只剩下一個疾病的名字。' },
  { no: 'MO-004', name: '徐汀云', line: '無知可以透過知識改善，偏見則需要我們主動改變。' },
  { no: 'MO-003', name: '游未遲', line: '病毒有傳播途徑，擁抱不在其中。' },
  { no: 'MO-005', name: '杜今朝', line: '沒有人應該因為感染而失去被公平對待的權利。' },
  { no: 'MO-006', name: '程不言', line: '揭露自己的感染身分，是權利，不是欠任何人的義務。' },
  { no: 'MO-007', name: '林晏洄', line: '共存不是恩賜，而是我們本來就該學會的事。' },
  { no: 'MO-008', name: '簡牧陽', line: '欸，多拿一副碗筷吧！大家一起吃飯才熱鬧啊。' },
  { no: RIBBON_NO, name: '小湘', line: '願有一天，我們不必再特別提醒彼此，感染者除了感染者這個身分之外，還有許許多多的身分。他們是誰的家人、朋友、愛人，也是擁有自己夢想與生活的人。', fallback: '001' },
];

export const KEEPSAKE = {
  name: '未曾缺席的紅絲帶',
  text: '它不是用來辨認誰與我們不同，而是提醒我們，沒有人應該被留在世界之外。',
};

export const FACTS = [
  'HIV 不會透過擁抱、共餐或一般日常接觸傳播。',
  'U=U：透過治療持續維持病毒量測不到，便不會經由性行為傳播 HIV。',
  '每個人都享有健康、隱私、親密關係與免於歧視的權利。',
];

export const CARD_GREETING = '世界愛滋日。紅絲帶小湘在餐桌旁多擺了一張椅子：「你來啦。不用孵化、也不用抽，這個位置本來就是你的。」';

const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const ribbonOn = (now = new Date()) => { const d = dayKey(now); return d >= RIBBON_FROM && d <= RIBBON_TO; };

export function ensureRibbon(state) {
  const r = state.ribbon && typeof state.ribbon === 'object' ? state.ribbon : {};
  const seats = new Set(TABLE.map((t) => t.no));
  state.ribbon = {
    read: Array.isArray(r.read) ? [...new Set(r.read.filter((n) => seats.has(n)))] : [],
    ...(typeof r.keepsake === 'string' ? { keepsake: r.keepsake } : {}),
    ...(typeof r.card === 'string' ? { card: r.card } : {}),
    ...(typeof r.cg === 'string' ? { cg: r.cg } : {}),
  };
  return state.ribbon;
}
export const readCount = (state) => (state.ribbon?.read || []).filter((n) => TABLE.some((t) => t.no === n)).length;
export const allRead = (state) => readCount(state) >= TABLE.length;
export const hasKeepsake = (state) => typeof state.ribbon?.keepsake === 'string';
export const cardOwned = (state) => Boolean(state.dex?.[RIBBON_NO]);

export function markRead(state, no) {
  const r = ensureRibbon(state);
  if (!TABLE.some((t) => t.no === no) || r.read.includes(no)) return false;
  r.read.push(no); return true;
}
// 劇場《故事牆上的七張紙條》看完：故事牆 CG 收進羈絆圖鑑的特別插畫（湘 12/1 選 B）
export function grantCg(state, now = new Date()) { const r = ensureRibbon(state); if (r.cg) return false; r.cg = now.toISOString(); return true; }
export function claimKeepsake(state, now = new Date()) {
  const r = ensureRibbon(state);
  if (r.keepsake || r.read.length < TABLE.length) return false;
  r.keepsake = now.toISOString(); return true;
}
// 紅絲帶・小湘直接加入收藏（不必孵化）。活動期間登入自動領；之後圖鑑按「免費領取」
export function grantCard(state, now = new Date()) {
  const r = ensureRibbon(state);
  if (!CHARACTERS[RIBBON_NO] || state.dex[RIBBON_NO]) return false;
  state.dex[RIBBON_NO] = { at: now.toISOString(), from: 'ribbon' };
  r.card = now.toISOString();
  return true;
}
// 活動期間第一次打開遊戲：自動送卡（只送一次；之後自己從圖鑑領）
export const cardDue = (state, now = new Date()) => ribbonOn(now) && Boolean(state.seenIntro) && !state.dex?.[RIBBON_NO] && !state.ribbon?.card;

/* ---------- 餐桌彈窗 ---------- */
// 樣式：A 圓桌／B 長桌／C 便條（湘挑；測試可用 window.__RIBBON_STYLE 切換）
export const TABLE_STYLE = 'a';
const RIBBON_SVG = '<svg viewBox="0 0 48 64" aria-hidden="true"><path class="rb-band" d="M24 6c-6 0-10 4.5-10 10.5 0 5.6 4 11.5 10 18.5 6-7 10-12.9 10-18.5C34 10.5 30 6 24 6z"/><path class="rb-band" d="M18.5 29 7 56l8.5-2.5L20 61l10.5-29M29.5 29 41 56l-8.5-2.5L28 61 17.5 32"/><path class="rb-shine" d="M19.5 13.5c1.2-2.4 3-3.5 5-3.5"/></svg>';
export const ribbonSvg = () => RIBBON_SVG;

export function initRibbonTable({ getState, commit, onClose, onTheater }) {
  const dlg = document.getElementById('ribbon-table');
  if (!dlg) return { open() {} };
  const $q = (s) => dlg.querySelector(s);
  let current = null;
  const art = $q('#ribbon-keepsake-art'); if (art) art.innerHTML = '<img src="assets/keepsakes/ribbon-day/red-ribbon.webp" alt="" width="160" height="160" decoding="async" loading="lazy">'; // 湘畫的信物（12/1）
  const facts = $q('#ribbon-facts-list'); if (facts) { facts.textContent = ''; for (const f of FACTS) { const li = document.createElement('li'); li.textContent = f; facts.append(li); } }

  function seatImg(t) {
    const c = CHARACTERS[t.no] || CHARACTERS[t.fallback];
    const img = document.createElement('img'); img.alt = ''; img.decoding = 'async';
    const own = CHARACTERS[t.no] ? characterSources(CHARACTERS[t.no].image) : [];
    const back = t.fallback && CHARACTERS[t.fallback] ? characterSources(CHARACTERS[t.fallback].image) : [];
    loadWithFallback(img, [...own.filter((s) => !s.includes('_placeholder')), ...(back.length ? back : own)]);
    if (!c) img.hidden = true;
    return img;
  }

  function render() {
    const state = getState();
    const read = new Set(state.ribbon?.read || []);
    dlg.dataset.style = (globalThis.__RIBBON_STYLE || TABLE_STYLE);
    const seats = $q('#ribbon-seats'); seats.textContent = '';
    TABLE.forEach((t, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ribbon-seat'; b.dataset.no = t.no; b.style.setProperty('--i', i);
      b.classList.toggle('is-read', read.has(t.no)); b.classList.toggle('is-on', current === t.no);
      b.setAttribute('aria-label', `${t.name}${read.has(t.no) ? '（已聽過）' : ''}`);
      const face = document.createElement('span'); face.className = 'ribbon-seat__face'; face.append(seatImg(t));
      const name = document.createElement('span'); name.className = 'ribbon-seat__name'; name.textContent = t.name;
      const mark = document.createElement('i'); mark.className = 'ribbon-seat__mark'; mark.setAttribute('aria-hidden', 'true');
      const quote = document.createElement('span'); quote.className = 'ribbon-seat__quote'; quote.textContent = read.has(t.no) ? `「${t.line}」` : '（點一下，聽聽看）';
      b.append(face, name, mark, quote);
      seats.append(b);
    });
    // 多留一個位置：空椅子
    const chair = document.createElement('div'); chair.className = 'ribbon-seat is-empty'; chair.style.setProperty('--i', TABLE.length);
    chair.innerHTML = '<span class="ribbon-seat__face"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v9h10V3M6 12h12v3H6zM7 15v6M17 15v6"/></svg></span><span class="ribbon-seat__name">多留的位置</span><span class="ribbon-seat__quote">這張椅子，留給還沒被邀請上桌的人。</span>';
    seats.append(chair);

    const n = TABLE.filter((t) => read.has(t.no)).length;
    $q('#ribbon-progress').textContent = `${n} / ${TABLE.length}`;
    const say = $q('#ribbon-say');
    const t = TABLE.find((x) => x.no === current);
    say.hidden = !t;
    if (t) { $q('#ribbon-say-name').textContent = t.name; $q('#ribbon-say-line').textContent = `「${t.line}」`; }
    const got = hasKeepsake(state);
    $q('#ribbon-claim').hidden = got || n < TABLE.length;
    $q('#ribbon-hint').hidden = got || n >= TABLE.length;
    $q('#ribbon-keepsake').hidden = !got;
    $q('#ribbon-facts').hidden = !got;
  }

  dlg.addEventListener('click', async (e) => {
    const seat = e.target.closest('.ribbon-seat[data-no]');
    if (seat) {
      current = seat.dataset.no;
      if (!(getState().ribbon?.read || []).includes(current)) await commit((s) => markRead(s, current));
      render(); return;
    }
    if (e.target.closest('#ribbon-claim')) {
      await commit((s) => claimKeepsake(s));
      current = null; render();
      dlg.querySelector('#ribbon-keepsake')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (e.target.closest('#ribbon-theater')) { dlg.close(); onTheater?.(); return; } // 棲川市《故事牆上的七張紙條》（湘 12/1）
    if (e.target.closest('#ribbon-close')) dlg.close();
  });
  dlg.addEventListener('close', () => onClose?.());

  return {
    open() { current = null; render(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; },
    render,
  };
}
