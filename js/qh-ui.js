// 權衡之書《千金之重》的畫面（湘 12/1，先上測試服試玩）：封面 → 選三位顧問 → DAY 01 開場 → E02（調查、簽署）→ 結果 → 來信 → 十五天後的回音。
// 規則在 qh.js，文字在 qh-data.js。存檔一律走 update(fn)（app.js 的 updateState），每一步先存檔再顯示。
import { CHARACTERS, characterSources, loadWithFallback } from './eggs.js';
import { BOOK, METERS, METER_ORDER, ADVISORS, ADVISOR_ORDER, OPENING, EVENTS, DEMO_END } from './qh-data.js';
import * as qh from './qh.js';
import { openingStory, eventStory } from './qh-theater.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const para = (s) => String(s || '').split('\n').map((x) => `<p>${esc(x)}</p>`).join('');
const day = (n) => `DAY ${String(n).padStart(2, '0')} / 30`;
const signed = (v) => (v > 0 ? `+${v}` : `${v}`);

export function createQhBook({ root, getState, update, playTheater = (id, done) => done(), toast = () => {} }) {
  const play = (id) => new Promise((res) => (id ? playTheater(id, res) : res()));
  let pick = []; let picking = false; let sel = null; let busy = false;
  const q = () => getState().qh || {};
  const run = () => q().run || null;

  async function save(fn) { if (busy) return null; busy = true; try { return await update(fn); } finally { busy = false; } }
  const mutate = (fn) => save((s) => { const r = qh.ensureQh(s).run; if (r) return fn(r, s); });

  function fillPortraits() {
    for (const img of root.querySelectorAll('img[data-no]')) { const ch = CHARACTERS[img.dataset.no]; if (ch) loadWithFallback(img, characterSources(ch.image)); }
  }

  function metersHtml(r, delta = {}) {
    return `<div class="qh-meters">${METER_ORDER.map((k) => {
      const v = r.meters[k]; const d = delta[k];
      return `<div class="qh-meter${v <= 20 ? ' is-low' : ''}"><span class="qh-meter__name">${METERS[k].name}</span><span class="qh-meter__bar"><i style="width:${v}%"></i></span><b>${v}${d ? `<em class="${d > 0 ? 'is-up' : 'is-down'}">${signed(d)}</em>` : ''}</b></div>`;
    }).join('')}</div>
    <p class="qh-hidden">未揭露的長期影響：<b>${qh.pendingCount(r)}</b> 項${qh.pendingKnown(r).length ? `（你看見了其中 ${qh.pendingKnown(r).length} 項）` : ''}</p>`;
  }
  const teamHtml = (r) => `<div class="qh-team">${r.team.map((k) => `<span><img data-no="${ADVISORS[k].no}" alt="">${esc(ADVISORS[k].name)}</span>`).join('')}</div>`;

  function coverHtml() {
    const got = Object.keys(q().letters || {}).length;
    return `<header class="qh-cover"><small>異世 ${BOOK.code}・${esc(BOOK.en)}</small><h1>${BOOK.name}《${BOOK.title}》</h1><p class="qh-quote">${esc(BOOK.quote)}</p></header>
      <section class="qh-panel">
        <p>聞董事長暫時離開了。接下來三十天，由你代理聞氏集團的決策。</p>
        <p class="qh-note">選三位顧問同行。每個事件有 ${BOOK.time} 小時可以調查：調閱資料、訪談、問顧問。看得越清楚，越知道一個決定會影響誰。這裡沒有道德值，也沒有標準答案。</p>
        <button type="button" class="qh-primary" data-act="pick">接下代理董事長</button>
        <p class="qh-note">測試服試玩版：E01 開場＋E02《三百封資遣通知》（皮寶 12/1 第一版文案）。顧問立繪先借墨痕版，場景圖還沒畫。</p>
        ${q().runs ? '<button type="button" class="qh-text" data-act="opening">重看開場</button>' : ''}
      </section>
      <section class="qh-panel"><h2>沒有寄出的信 <span>${got} 封</span></h2><p class="qh-note">每一個決定，都會有人寫信給你。</p>${letterShelf()}</section>`;
  }
  function letterShelf() {
    const ids = Object.keys(EVENTS.E02.options).map((k) => `E02${k}`); const have = q().letters || {};
    return `<div class="qh-shelf">${ids.map((id) => { const o = EVENTS.E02.options[id.slice(3)]; const on = have[id]; return `<button type="button" class="qh-env${on ? ' is-on' : ''}" ${on ? `data-letter="${id}"` : 'disabled'} aria-label="${on ? `重讀 ${esc(o.letter.from)} 的信` : '還沒收到的信'}">${on ? esc(o.letter.from) : '・・・'}</button>`; }).join('')}</div>`;
  }

  function pickHtml() {
    return `<section class="qh-panel"><h2>選三位顧問 <span>${pick.length}／${qh.TEAM_SIZE}</span></h2><p class="qh-note">每位顧問帶來的資訊不一樣，但沒有人掌握完整的真相。</p>
      <div class="qh-advisors">${ADVISOR_ORDER.map((k) => { const a = ADVISORS[k]; const on = pick.includes(k); return `<button type="button" class="qh-adv${on ? ' is-on' : ''}" data-adv="${k}" aria-pressed="${on}"><img data-no="${a.no}" alt=""><span><small>${esc(a.role)}</small><b>${esc(a.name)}</b><em>${esc(a.does)}</em></span></button>`; }).join('')}</div>
      <div class="qh-row"><button type="button" class="qh-text" data-act="back">返回</button><button type="button" class="qh-primary" data-act="start" ${pick.length === qh.TEAM_SIZE ? '' : 'disabled'}>就是你們了</button></div></section>`;
  }

  function briefHtml(r) {
    return `<section class="qh-card"><small>${day(OPENING.day)}</small><h1>${esc(OPENING.title)}</h1>${para(OPENING.text)}<blockquote>聞董事長留下的話<br>${esc(OPENING.note)}</blockquote>${teamHtml(r)}
      ${metersHtml(r)}<button type="button" class="qh-primary" data-act="go-e02">前往 DAY 04</button></section>`;
  }

  function eventHtml(r) {
    const ev = EVENTS[r.at]; const looks = qh.looksOf(r); const opts = qh.optionsOf(r); const hidden = qh.hiddenOptions(r);
    if (sel && !opts.some((o) => o.key === sel)) sel = null;
    const found = r.looked.map((k) => looks.find((l) => l.key === k)).filter(Boolean);
    return `<section class="qh-card"><small>${day(ev.day)}｜${esc(ev.sceneName)}</small><h1>${esc(ev.title)}</h1>${para(ev.intro)}<blockquote>聞董事長留下的備註<br>${esc(ev.note)}</blockquote></section>
      <section class="qh-panel">${metersHtml(r)}</section>
      <section class="qh-panel"><h2>調查 <span class="qh-clock" aria-label="還有 ${r.time} 小時">${Array.from({ length: BOOK.time }, (_, i) => `<i class="${i < r.time ? 'is-on' : ''}"></i>`).join('')} 還有 ${r.time} 小時</span></h2>
        <div class="qh-looks">${looks.map((l) => { const done = r.looked.includes(l.key); return `<button type="button" class="qh-look${done ? ' is-done' : ''}" data-look="${l.key}" ${done || r.time <= 0 ? 'disabled' : ''}>${l.by ? `<img data-no="${ADVISORS[l.by].no}" alt="">` : '<i class="qh-look__dot" aria-hidden="true"></i>'}<span>${esc(l.label)}</span>${done ? '<em>已調查</em>' : ''}</button>`; }).join('')}</div>
        ${found.length ? `<div class="qh-found">${found.map((l) => `<div><small>${l.by ? esc(ADVISORS[l.by].name) : '你'}</small><p>${esc(l.text)}</p></div>`).join('')}</div>` : ''}
        ${r.time <= 0 ? '<p class="qh-note">時間到了，董事會在等你。</p>' : ''}</section>
      <section class="qh-panel"><h2>方案</h2>
        <div class="qh-opts">${opts.map((o) => `<button type="button" class="qh-opt${sel === o.key ? ' is-on' : ''}" data-opt="${o.key}" aria-pressed="${sel === o.key}"><b>${o.key}</b><span>${esc(o.label)}${o.need ? '<em class="qh-new">調查後提出</em>' : ''}${o.seen.map((x) => `<small>已知後果：${esc(x.text)}</small>`).join('')}</span></button>`).join('')}</div>
        ${hidden ? `<p class="qh-note">也許還有其他做法，只是還沒有人提出來。</p>` : ''}
        <button type="button" class="qh-primary" data-act="sign" ${sel ? '' : 'disabled'}>簽署決策</button></section>`;
  }

  function resultHtml(r) {
    const o = EVENTS[r.last.at].options[r.last.key];
    return `<section class="qh-card"><small>${day(r.day)}｜你簽下了 ${r.last.key}</small><h1>${esc(o.label)}</h1>${para(o.result)}</section>
      <section class="qh-panel">${metersHtml(r, r.last.delta)}</section>
      ${r.early ? `<section class="qh-panel"><p>${r.early === 'fund' ? '集團的資金見底了。' : '股東們失去了耐心。'}正式版會在這裡提早走向終局。</p></section>` : ''}
      <button type="button" class="qh-primary" data-act="letter">打開信箱（1 封新信）</button>`;
  }

  function letterHtml(m, back) {
    return `<section class="qh-letter"><small>寄給代理董事長</small>${para(m.text)}<p class="qh-letter__from">—— ${esc(m.from)}</p></section>
      <button type="button" class="qh-primary" data-act="${back ? 'close-letter' : 'echo'}">${back ? '收好這封信' : '十五天後……'}</button>`;
  }

  function echoHtml(r) {
    const echo = r.echo || [];
    return `<section class="qh-card"><small>${day(DEMO_END.day)}｜E09 最後一間工廠</small><h1>${esc(DEMO_END.title)}</h1>${para(DEMO_END.text)}</section>
      <section class="qh-panel"><h2>當時埋下的後果</h2>
        ${echo.length ? echo.map((e) => `<div class="qh-echo"><p>${esc(e.text)}</p><small>${e.known ? '你當時就看見了' : '你當時沒有看見'}・${METER_ORDER.filter((k) => e.delta[k]).map((k) => `${METERS[k].name} ${signed(e.delta[k])}`).join('、') || '數值沒有變'}</small></div>`).join('') : '<p class="qh-note">這個決定，還沒有在這裡留下痕跡。</p>'}
        ${qh.pendingCount(r) ? `<p class="qh-note">還有 ${qh.pendingCount(r)} 項後果，要到三十年後才會知道。</p>` : ''}
        ${metersHtml(r)}</section>
      <div class="qh-row"><button type="button" class="qh-primary" data-act="finish">結束試玩</button></div>`;
  }

  let reading = null;
  function render() {
    const r = run(); let html;
    if (reading) html = letterHtml(reading, true);
    else if (!r) html = picking ? pickHtml() : coverHtml();
    else if (r.step === 'brief') html = briefHtml(r);
    else if (r.step === 'event') html = eventHtml(r);
    else if (r.step === 'result') html = resultHtml(r);
    else if (r.step === 'letter') html = letterHtml(r.mail[r.mail.length - 1], false);
    else html = echoHtml(r);
    root.innerHTML = `<div class="qh-book">${html}</div>`;
    fillPortraits();
  }

  root.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button'); if (!b || b.disabled || !root.contains(b)) return;
    const act = b.dataset.act;
    if (b.dataset.adv) { const k = b.dataset.adv; pick = pick.includes(k) ? pick.filter((x) => x !== k) : pick.length < qh.TEAM_SIZE ? [...pick, k] : pick; return render(); }
    if (b.dataset.letter) { const o = EVENTS.E02.options[b.dataset.letter.slice(3)]; reading = o?.letter || null; render(); return window.scrollTo(0, 0); }
    if (b.dataset.look) { await mutate((r) => qh.look(r, b.dataset.look)); return render(); }
    if (b.dataset.opt) { sel = b.dataset.opt; return render(); }
    if (act === 'pick') { if (!q().runs) await play(openingStory()); picking = true; pick = []; }
    else if (act === 'opening') { await play(openingStory()); }
    else if (act === 'back') picking = false;
    else if (act === 'close-letter') reading = null;
    else if (act === 'start') { const team = [...pick]; await save((s) => { const qq = qh.ensureQh(s); if (!qq.run) { const r = qh.newRun(team); if (r) qq.run = r; } }); picking = false; }
    else if (act === 'go-e02') { await mutate((r) => qh.enterEvent(r, 'E02')); render(); const r = run(); if (r) await play(eventStory('E02', r.team)); }
    else if (act === 'sign') { const k = sel; sel = null; await mutate((r) => qh.decide(r, k)); }
    else if (act === 'letter') await mutate((r) => qh.toLetter(r));
    else if (act === 'echo') await mutate((r) => qh.toEcho(r));
    else if (act === 'finish') { await save((s) => qh.finishRun(s)); toast('信收進了「沒有寄出的信」。'); }
    else return;
    render(); window.scrollTo(0, 0);
  });

  return { update: () => { reading = null; render(); } };
}
