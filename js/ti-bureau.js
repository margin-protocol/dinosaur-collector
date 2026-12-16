// 頁間居民幸福管理局・生日專案公文處理系統（ㄊㄧ生日特別篇畫面）。規則與資料在 js/ti-birthday.js
import * as tb from './ti-birthday.js';

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; };
const sign = (v) => (v > 0 ? `+${v}` : `${v}`);

let dlg = null;
// deps: { getState, update(fn) → Promise<{state,result}>, toast, characters, onChange }
export function openBureau(deps) {
  dlg?.remove();
  dlg = el('dialog', 'tib'); dlg.setAttribute('aria-label', '頁間居民幸福管理局');
  document.body.append(dlg);
  let tab = 'desk'; let last = null; // last：剛審完那件的結果（顯示結果頁）
  dlg.addEventListener('close', () => { dlg?.remove(); dlg = null; deps.onChange?.(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); dlg.close(); });

  const act = async (fn) => { const t = await deps.update(fn); return t.result; };
  const draw = () => {
    const state = deps.getState(); const t = state.tiBday || {}; const run = t.run;
    dlg.replaceChildren();
    const head = el('header', 'tib__head');
    head.append(el('small', 'tib__org', '頁間居民幸福管理局'), el('b', 'tib__sys', '生日專案公文處理系統'));
    head.append(btn('tib__x', '✕', () => dlg.close()));
    const tabs = el('nav', 'tib__tabs');
    for (const [k, name] of [['desk', '審件'], ['box', `收藏 ${Object.keys(t.pd || {}).length}/${tb.PD.length}`]]) {
      const b = btn(`tib__tab${tab === k ? ' is-on' : ''}`, name, () => { tab = k; last = null; draw(); }); tabs.append(b);
    }
    head.append(tabs); dlg.append(head);
    const body = el('div', 'tib__body'); dlg.append(body);
    if (tab === 'box') return drawBox(body, t);
    if (last) return drawResult(body, last, run);
    if (!run) return drawOpening(body, t);
    if (run.end) return drawEnding(body, run.end, t);
    if (run.i >= tb.openCount()) return drawWait(body, run);
    return drawCase(body, run, state);
  };

  const stats = (run, d = {}) => {
    const box = el('div', 'tib__stats');
    for (const s of tb.STATS) {
      const row = el('div', `tib__stat tib__stat--${s.key}`);
      row.append(el('span', 'tib__stat-name', s.name), el('span', 'tib__stat-val', `${run.s[s.key]}/100`));
      const bar = el('i', 'tib__bar'); const fill = el('i', 'tib__fill'); fill.style.width = `${run.s[s.key]}%`; bar.append(fill);
      if (s.key === 'bond') { const mark = el('i', 'tib__mark'); mark.style.left = `${tb.BOSS_SIANG.need}%`; bar.append(mark); } // 湘 12/16 打不到 TRUE END：默契條上標出 80 的位置
      row.append(bar);
      if (d[s.key]) row.append(el('em', `tib__delta${d[s.key] > 0 ? ' is-up' : ' is-down'}`, sign(d[s.key])));
      box.append(row);
    }
    return box;
  };

  function drawOpening(body, t) {
    const kv = el('img', 'tib__kv'); kv.src = 'assets/events/ti/keyart.webp'; kv.alt = '《本日壽星，依法不得上班》主視覺'; body.append(kv);
    const paper = el('article', 'tib__paper tib__paper--letter');
    paper.append(el('h3', 'tib__letter-head', tb.OPENING.head), el('p', null, tb.OPENING.to), el('p', 'tib__subject', tb.OPENING.subject));
    const ol = el('div', 'tib__items'); tb.OPENING.items.forEach((x) => ol.append(el('p', null, x))); paper.append(ol);
    paper.append(el('i', 'tib__seal', '小湘'));
    body.append(paper);
    const after = el('div', 'tib__after'); tb.OPENING.after.forEach((x) => after.append(el('p', null, x))); body.append(after);
    const n = Object.keys(t.endings || {}).length;
    body.append(btn('tib__go', t.runs ? '重新收文，再審一次' : '開始審件', async () => { await act((cur) => tb.startRun(cur)); draw(); }));
    if (n) body.append(el('p', 'tib__hint', `已達成結局 ${n}/${tb.ENDING_ORDER.length}`));
    body.append(el('p', 'tib__hint', `小提示：審到最後一件時，友情默契值有 ${tb.BOSS_SIANG.need}（默契條上的金色刻度），會多一個選項。`));
  }

  function drawCase(body, run, state) {
    const cs = tb.CASES[run.i];
    body.append(stats(run));
    const day = el('p', 'tib__day', tb.DAYS[cs.day]); body.append(day);
    const card = el('article', `tib__paper tib__case${cs.monster ? ' is-monster' : ''}${cs.boss ? ' is-boss' : ''}`);
    const top = el('div', 'tib__case-top'); top.append(el('span', 'tib__case-no', `案件 ${cs.id}`), el('span', 'tib__case-count', `${run.i + 1} / ${tb.CASES.length}`));
    card.append(top);
    if (cs.monster) card.append(el('span', 'tib__tag', cs.boss ? 'BOSS 案件' : '怪案件'));
    card.append(el('h3', 'tib__case-title', cs.title), el('p', 'tib__from', `申請人：${cs.from}`), el('p', 'tib__case-body', cs.body));
    const formal = el('div', 'tib__formal'); formal.append(el('small', null, '🐼 ㄊㄧ｜正式回覆'), el('p', null, cs.formal));
    const inner = el('div', 'tib__inner'); inner.append(el('small', null, '💭 ㄊㄧ的內心小劇場'), el('p', null, cs.inner));
    card.append(formal, inner); body.append(card);
    const row = el('div', 'tib__choices');
    for (const ch of tb.CHOICES) row.append(btn(`tib__choice tib__choice--${ch.key}`, ch.name, () => choose(ch.key, cs.id)));
    body.append(row);
    if (tb.canSiang(state)) body.append(btn('tib__choice tib__choice--siang', `🤝 ${tb.BOSS_SIANG.name}`, () => choose('siang', cs.id)));
    else if (cs.boss) body.append(el('p', 'tib__hint', `友情默契值到 ${tb.BOSS_SIANG.need}，會多一個選項。這次差一點，下次多選「補件」試試看。`));
    else if (run.s.bond < tb.BOSS_SIANG.need) body.append(el('p', 'tib__hint', `友情默契值 ${run.s.bond}／${tb.BOSS_SIANG.need}：最後一件前到 ${tb.BOSS_SIANG.need}，會多一個選項。`));
  }
  let busy = false;
  async function choose(k, caseId) {
    if (busy) return; busy = true; // 送出後馬上鎖住，連點不會審到下一件
    dlg.querySelectorAll('.tib__choice').forEach((b) => { b.disabled = true; });
    let r;
    try { r = await act((cur) => tb.decide(cur, k, Date.now(), { caseId })); } finally { busy = false; }
    if (!r) return draw();
    const gifts = await act((cur) => tb.grantRewards(cur, deps.characters));
    if (gifts?.length) deps.toast?.(`生日限定居民寄到你的蛋架了：${gifts.map((no) => deps.characters[no]?.name || no).join('、')}`);
    if (r.fossils) deps.toast?.(`🎉 第一次達成結局，得到 ${r.fossils} 化石！`);
    for (const id of r.pd) { const p = tb.PD.find((x) => x.id === id); deps.toast?.(`🐼 隱藏收藏 ${id}「${p.name}」：${p.line}`); }
    last = r; draw();
  }
  function drawResult(body, r, run) {
    const ch = r.choice === 'siang' ? tb.BOSS_SIANG.name : tb.CHOICES.find((x) => x.key === r.choice).name;
    body.append(stats(run, r.d));
    const card = el('article', 'tib__paper tib__result');
    card.append(el('i', `tib__stamp tib__stamp--${r.choice}`, ch), el('p', 'tib__result-text', r.r));
    body.append(card);
    body.append(btn('tib__go', r.ending ? '看結局' : '下一件', () => { last = null; draw(); }));
  }
  function drawWait(body, run) {
    body.append(stats(run));
    const card = el('article', 'tib__paper tib__wait');
    card.append(el('h3', null, '今天的公文審完了'), el('p', null, `ㄊㄧ把桌面收乾淨，把明天那疊推到右邊。下一批：${tb.DAYS[tb.CASES[run.i].day]}`));
    body.append(card);
    body.append(btn('tib__go', '下班，回首頁', () => dlg.close()));
  }
  function drawEnding(body, id, t) {
    const e = tb.ENDINGS[id];
    if (id === 'TRUE') return drawRenewal(body, t);
    const card = el('article', 'tib__paper tib__ending');
    card.append(el('small', 'tib__end-no', e.no), el('h3', null, e.name), el('p', null, e.text));
    card.append(el('p', 'tib__end-gift', `每個結局第一次達成送 ${tb.ENDING_FOSSILS} 化石`));
    body.append(card);
    body.append(el('p', 'tib__hint', `已達成結局 ${Object.keys(t.endings).length}/${tb.ENDING_ORDER.length}`));
    body.append(btn('tib__go', '重新收文，再審一次', async () => { await act((cur) => tb.startRun(cur)); draw(); }));
  }
  function drawRenewal(body, t) {
    body.append(el('p', 'tib__after', tb.ENDINGS.TRUE.text));
    const f = el('article', 'tib__paper tib__renewal');
    f.append(el('small', 'tib__org', tb.RENEWAL.head), el('h3', null, tb.RENEWAL.title));
    const dl = el('dl', 'tib__rows');
    for (const [k, v] of tb.RENEWAL.rows) dl.append(el('dt', null, k), el('dd', null, v));
    f.append(dl); body.append(f);
    const stamp = btn('tib__go tib__go--stamp', tb.RENEWAL.stamp, () => {
      f.append(el('i', 'tib__seal tib__seal--big', tb.RENEWAL.stamp)); stamp.remove();
      setTimeout(() => credits(), 1400);
    });
    body.append(stamp);
    if (t.endings) body.append(btn('tib__link', '重新收文，再審一次', async () => { await act((cur) => tb.startRun(cur)); draw(); }));
  }
  function credits() {
    const cv = el('div', 'tib-credits');
    const roll = el('div', 'tib-credits__roll');
    for (const [k, v] of [['企劃', '湘'], ['文案', '皮寶・德寶'], ['程式', '德寶'], ['壽星', 'ㄊㄧ']]) roll.append(el('p', null, `${k}　${v}`));
    cv.append(roll);
    const lines = el('div', 'tib-credits__lines'); tb.RENEWAL.credits.forEach((x, i) => { const p = el('p', null, x); p.style.animationDelay = `${6 + i * 2.6}s`; lines.append(p); });
    cv.append(lines);
    cv.addEventListener('click', () => cv.remove());
    dlg.append(cv);
  }
  function drawBox(body, t) {
    const pd = t.pd || {};
    body.append(el('h3', 'tib__box-title', '隱藏收藏｜ㄊㄧ的內心小劇場'));
    const grid = el('div', 'tib__pd');
    for (const p of tb.PD) {
      const got = Boolean(pd[p.id]);
      const card = el('div', `tib__pd-card${got ? ' is-got' : ''}`);
      card.append(el('small', null, p.id), el('b', null, got ? p.name : '？？？'), el('p', null, got ? `「${p.line}」` : p.how));
      grid.append(card);
    }
    body.append(grid);
    const pdNo = tb.REWARD_NOS.pd; const pdName = deps.characters[pdNo]?.name;
    if (pdName) body.append(el('p', 'tib__hint', `十張收齊，${pdName}會來你家。`));
    const rw = el('ul', 'tib__ends');
    for (const [k, how] of [['first', '任一結局'], ['three', '收集三種結局'], ['true', 'TRUE END'], ['pd', 'PD 小卡十張']]) { const c = deps.characters[tb.REWARD_NOS[k]]; if (c) rw.append(el('li', (t.gifted || {})[k] ? 'is-got' : '', `${how}　→　${c.rarity} ${c.name}`)); }
    body.append(el('h3', 'tib__box-title', '結局'));
    const ends = el('ul', 'tib__ends');
    for (const id of tb.ENDING_ORDER) { const e = tb.ENDINGS[id]; const got = Boolean(t.endings?.[id]); ends.append(el('li', got ? 'is-got' : '', `${e.no}　${got ? e.name : '？？？'}`)); }
    body.append(ends);
    if (rw.childElementCount) { body.append(el('h3', 'tib__box-title', '生日限定居民')); body.append(rw); }
  }

  draw();
  dlg.showModal();
  return dlg;
}
