// 權衡之書《千金之重》的畫面（湘 12/1，測試服）：封面（終局與來信收藏）→ 開場劇場 → 選三位顧問 → DAY 01 →
// 七個事件（抵達時發生的後果、小劇場、回音、調查、簽署、結果、來信）→ E13 三十年後（終局頁）。
// 規則在 qh.js，文字在 qh-data.js，劇場在 qh-theater.js。存檔一律走 update(fn)（app.js 的 updateState），每一步先存檔再顯示。
import { BOOK, METERS, METER_ORDER, ADVISORS, ADVISOR_ORDER, OPENING, EVENTS, ENDS, END_ORDER, UR, NPCS, QH_BRIEFS, QH_BRIEF_LABELS, artOf, sceneOf } from './qh-data.js';
import * as qh from './qh.js';
import { bookTogether } from './together.js';
import { AFTER_WORK } from './together-lines.js';
import { todayKey } from './wishes.js';
import { openingStory, eventStory, linesFor } from './qh-theater.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const para = (s) => String(s || '').split('\n').map((x) => `<p>${esc(x)}</p>`).join('');
const day = (n) => `DAY ${String(n).padStart(2, '0')} / 30`;
const signed = (v) => (v > 0 ? `+${v}` : `${v}`);
const deltaText = (d = {}) => METER_ORDER.filter((k) => d[k]).map((k) => `${METERS[k].name} ${signed(d[k])}`).join('、');
const letterOf = (id) => EVENTS[id.slice(0, 3)]?.options[id.slice(3)]?.letter || null;

export function createQhBook({ root, getState, update, playTheater = (id, done) => done(), toast = () => {}, onBond = () => {} }) {
  const play = (id) => new Promise((res) => (id ? playTheater(id, res) : res()));
  let pick = []; let picking = false; let sel = null; let busy = false; let reading = null; let viewing = null;
  let phase = 'know'; let phaseAt = null; // 事件分三步（湘 12/1 選 A）：know 了解情況 → look 調查 → vote 董事會；只記在畫面上
  const q = () => getState().qh || {};
  const run = () => q().run || null;

  async function save(fn) { if (busy) return null; busy = true; try { return await update(fn); } finally { busy = false; } }
  const mutate = (fn) => save((s) => { const r = qh.ensureQh(s).run; if (r) return fn(r, s); });


  function metersHtml(r, delta = {}) {
    const known = qh.pendingKnown(r).length;
    return `<div class="qh-meters">${METER_ORDER.map((k) => {
      const v = r.meters[k]; const d = delta[k];
      return `<div class="qh-meter${v <= 20 ? ' is-low' : ''}"><span class="qh-meter__name">${METERS[k].name}</span><span class="qh-meter__bar"><i style="width:${v}%"></i></span><b>${v}${d ? `<em class="${d > 0 ? 'is-up' : 'is-down'}">${signed(d)}</em>` : ''}</b></div>`;
    }).join('')}</div>
    <p class="qh-hidden">還沒發生的後果：<b>${qh.pendingCount(r)}</b> 件${known ? `（你事先看見了 ${known} 件）` : ''}。${METERS.fund.name}或${METERS.share.name}掉到 0，代理期間就會提早結束。</p>`;
  }
  const teamHtml = (r) => `<div class="qh-team">${r.team.map((k) => `<span><img src="${artOf(ADVISORS[k].art, true)}" alt="">${esc(ADVISORS[k].name)}</span>`).join('')}</div>`;

  // ── 封面 ──
  function coverHtml() {
    const ends = q().ends || {}; const got = Object.keys(q().letters || {}).length; const all = qh.allLetterIds();
    return `<header class="qh-cover"><img class="qh-cover__egg" src="assets/eggs/qh/shell.webp" alt=""><small>異世 ${BOOK.code}・${esc(BOOK.en)}</small><h1>${BOOK.name}《${BOOK.title}》</h1><p class="qh-quote">${esc(BOOK.quote)}</p></header>
      <section class="qh-panel">
        <p>聞董事長暫時離開了。接下來三十天，由你代理聞氏集團的決策。</p>
        <p class="qh-note">選三位顧問同行。每次會議前有 ${BOOK.time} 小時可以調查：調閱資料、訪談、問顧問。看得越清楚，越知道一個決定會影響誰。這裡沒有道德值，也沒有標準答案。</p>
        <button type="button" class="qh-primary" data-act="pick">接下代理董事長</button>
        ${q().runs ? '<button type="button" class="qh-text" data-act="opening">重看開場</button>' : ''}
      </section>
      <section class="qh-panel"><h2>三十年後 <span>${Object.keys(ends).length}／${END_ORDER.length}</span></h2>
        <div class="qh-ends">${END_ORDER.map((k) => { const e = ENDS[k]; const on = ends[k]; return `<button type="button" class="qh-endslot${on ? ' is-on' : ''}" ${on ? `data-end="${k}"` : 'disabled'} aria-label="${on ? `重看 END${e.num}《${esc(e.title)}》` : `END${e.num}：還沒走到`}"><b>${e.num}</b><span>${on ? esc(e.title) : '・・・'}</span></button>`; }).join('')}</div>
        <p class="qh-note">走到最後一票的那一刻，會遇見<b>${UR.name}</b>${q().ur ? '（已相遇）' : ''}。走過 ${q().runs || 0} 趟。</p></section>
      <section class="qh-panel"><h2>沒有寄出的信 <span>${got}／${all.length}</span></h2><p class="qh-note">每一個決定，都會有人寫信給你。</p>
        <div class="qh-shelf">${all.map((id) => { const l = letterOf(id); const on = q().letters?.[id]; return `<button type="button" class="qh-env${on ? ' is-on' : ''}" ${on ? `data-letter="${id}"` : 'disabled'} aria-label="${on ? `重讀 ${esc(l.from)} 的信` : '還沒收到的信'}">${on ? esc(l.from) : '・・・'}</button>`; }).join('')}</div></section>`;
  }

  function pickHtml() {
    return `<section class="qh-panel"><h2>選三位顧問 <span>${pick.length}／${qh.TEAM_SIZE}</span></h2><p class="qh-note">每位顧問帶來的資訊不一樣，但沒有人掌握完整的真相。</p>
      <div class="qh-advisors">${ADVISOR_ORDER.map((k) => { const a = ADVISORS[k]; const on = pick.includes(k); return `<button type="button" class="qh-adv${on ? ' is-on' : ''}" data-adv="${k}" aria-pressed="${on}"><img src="${artOf(a.art, true)}" alt="" loading="lazy"><span><small>${esc(a.role)}</small><b>${esc(a.name)}</b><em>${esc(a.does)}</em></span></button>`; }).join('')}</div>
      <div class="qh-row"><button type="button" class="qh-text" data-act="back">返回</button><button type="button" class="qh-primary" data-act="start" ${pick.length === qh.TEAM_SIZE ? '' : 'disabled'}>就是你們了</button></div></section>`;
  }

  function briefHtml(r) {
    return `<section class="qh-card"><div class="qh-scene" style="background-image:url('${sceneOf(OPENING.scene)}')" role="img" aria-label="董事會議室"></div><small>${day(OPENING.day)}</small><h1>${esc(OPENING.title)}</h1>${para(OPENING.text)}<blockquote>聞董事長留下的話<br>${esc(OPENING.note)}</blockquote>${teamHtml(r)}
      ${metersHtml(r)}<button type="button" class="qh-primary" data-act="begin">前往 ${day(EVENTS.E02.day).slice(0, 6)}</button></section>`;
  }

  const arriveHtml = (r) => (r.arrive?.length ? `<section class="qh-panel qh-arrive"><h2>這段時間發生的事</h2>${r.arrive.map((e) => `<div class="qh-echo"><p>${esc(e.text)}</p><small>${e.known ? '你當時就看見了' : '你當時沒有看見'}・來自 ${e.from} 的決定${deltaText(e.delta) ? `・${deltaText(e.delta)}` : ''}</small></div>`).join('')}</section>` : '');

  const arrows = (v) => (v > 0 ? `<i class="is-up">${v >= 12 ? '↑↑' : '↑'}</i>` : `<i class="is-down">${v <= -12 ? '↓↓' : '↓'}</i>`);
  const fxHtml = (fx = {}) => { const ks = METER_ORDER.filter((k) => fx[k]); return ks.length ? `<small class="qh-fx">${ks.map((k) => `<span>${METERS[k].name} ${arrows(fx[k])}</span>`).join('')}</small>` : ''; };
  const stepsHtml = (now) => `<div class="qh-steps">${[['know', '了解情況'], ['look', '調查'], ['vote', '董事會']].map(([k, t], i) => `<span class="${k === now ? 'is-on' : ''}">${'①②③'[i]} ${t}</span>`).join('<i aria-hidden="true">›</i>')}</div>`;
  // 調查做完會帶來什麼：找到新方案／看見後果
  function lookGain(r, l) {
    const ev = EVENTS[r.at];
    if (l.unlock) { const o = ev.options[l.unlock]; return { tag: '可能找到新的方案', got: '找到新方案', link: o && qh.optionsOf(r).some((x) => x.key === l.unlock) ? `董事會上多了「${o.label}」` : '' }; }
    if (l.reveal) { const k = Object.keys(ev.options).find((x) => (ev.options[x].later || []).some((y) => y.key === l.reveal)); return { tag: '可能看見某個方案之後的事', got: '看見後果', link: k ? `方案 ${k} 多了一行「已知後果」` : '' }; }
    return { tag: '了解更多背景', got: '', link: '' };
  }

  function eventHtml(r) {
    const ev = EVENTS[r.at]; const echoes = qh.echoesOf(r);
    if (phaseAt !== r.at) { phaseAt = r.at; phase = r.looked.length ? 'look' : 'know'; }
    const head = `<small>${day(ev.day)}｜${r.at}・${esc(ev.sceneName)}</small><h1>${esc(ev.title)}</h1>`;
    if (phase === 'know') {
      const b = QH_BRIEFS[r.at]; const voices = ev.theater ? linesFor(ev.theater, r.team).filter((p) => p.name) : [];
      const face = (n) => { const k = Object.keys(ADVISORS).find((x) => ADVISORS[x].name === n); const art = k ? ADVISORS[k].art : NPCS[n]?.art; return art ? `<img src="${artOf(art, true)}" alt="">` : '<i></i>'; };
      return `${stepsHtml('know')}${arriveHtml(r)}
        <section class="qh-card"><div class="qh-scene" style="background-image:url('${sceneOf(ev.scene)}')" role="img" aria-label="${esc(ev.sceneName)}"></div>${head}
          ${b ? `<dl class="qh-sit">${b.map((t, i) => `<div><dt>${QH_BRIEF_LABELS[i]}</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>` : para(ev.intro)}
          ${echoes.length ? `<div class="qh-echoes"><small>因為你之前的決定</small>${echoes.map((e) => `<p>${esc(e.text)}</p>`).join('')}</div>` : ''}
          <blockquote>聞董事長留下的備註<br>${esc(ev.note)}</blockquote></section>
        ${voices.length ? `<section class="qh-panel"><h2>會議上的聲音</h2><div class="qh-voices">${voices.map((p) => `<div>${face(p.name)}<p><small>${esc(p.name)}</small>${esc(p.text)}</p></div>`).join('')}</div></section>` : ''}
        <button type="button" class="qh-primary" data-act="tolook">${r.time > 0 ? `開始調查（有 ${r.time} 小時）` : '前往董事會'}</button>`;
    }
    if (phase === 'look') {
      const looks = qh.looksOf(r);
      return `${stepsHtml('look')}
        <section class="qh-panel"><h2>調查 <span class="qh-clock" aria-label="還有 ${r.time} 小時">${Array.from({ length: BOOK.time }, (_, i) => `<i class="${i < r.time ? 'is-on' : ''}"></i>`).join('')} 還有 ${r.time} 小時</span></h2>
          <p class="qh-note">每查一件事花 1 小時。查到的東西會帶進董事會：可能找到新的方案，也可能先看見某個方案之後會發生的事。</p>
          <div class="qh-looks">${looks.map((l) => { const done = r.looked.includes(l.key); const g = lookGain(r, l); const who = l.by ? `${esc(ADVISORS[l.by].name)}才問得到・` : '';
            return `<button type="button" class="qh-look${done ? ' is-done' : ''}" data-look="${l.key}" ${done || r.time <= 0 ? 'disabled' : ''}>${l.by ? `<img src="${artOf(ADVISORS[l.by].art, true)}" alt="">` : '<i class="qh-look__dot" aria-hidden="true"></i>'}<span><b>${esc(l.label)}${done && g.got ? `<em class="qh-tag">${g.got}</em>` : ''}</b>${done ? `<p>${esc(l.text)}</p>${g.link ? `<small class="qh-link">→ ${esc(g.link)}</small>` : ''}` : `<small>${who}${g.tag}</small>`}</span></button>`; }).join('')}</div>
          ${r.time <= 0 ? '<p class="qh-note">時間到了，董事會在等你。</p>' : ''}</section>
        <div class="qh-row"><button type="button" class="qh-text" data-act="toknow">回到情況</button><button type="button" class="qh-primary" data-act="tovote">${r.time > 0 ? '調查夠了，進董事會' : '進董事會'}</button></div>`;
    }
    const opts = qh.optionsOf(r); const hidden = qh.hiddenOptions(r);
    if (sel && !opts.some((o) => o.key === sel)) sel = null;
    return `${stepsHtml('vote')}
      <section class="qh-panel">${metersHtml(r)}</section>
      <section class="qh-panel"><h2>${ev.final ? '最後一票' : '方案'}</h2>
        <div class="qh-opts">${opts.map((o) => `<button type="button" class="qh-opt${sel === o.key ? ' is-on' : ''}" data-opt="${o.key}" aria-pressed="${sel === o.key}"><b>${o.key}</b><span>${esc(o.label)}${o.need ? `<em class="qh-new">${o.need.flags || o.need.trust || o.need.full ? '因為你之前的決定而出現' : '調查找到的'}</em>` : ''}${fxHtml(o.fx)}${o.seen.map((x) => `<small>已知後果：${esc(x.text)}</small>`).join('')}</span></button>`).join('')}</div>
        <p class="qh-note">${ev.final ? '這一票會帶你走到三十年後。' : '箭頭是簽下去馬上會有的變化；每個方案還藏著之後才會發生的事。'}${hidden && r.time > 0 ? '還有調查沒做完，也許能找到別的做法。' : ''}</p>
        <div class="qh-row">${r.time > 0 ? '<button type="button" class="qh-text" data-act="tolook">回去調查</button>' : ''}<button type="button" class="qh-primary" data-act="sign" ${sel ? '' : 'disabled'}>${ev.final ? '投下最後一票' : '簽署決策'}</button></div></section>`;
  }

  function resultHtml(r) {
    const o = EVENTS[r.last.at].options[r.last.key];
    const early = r.early ? `<section class="qh-panel qh-warn"><p>${r.early === 'END02' ? '可動用的資金已經見底。' : '股東支持已不足以維持你的授權。'}代理期間提前結束了。</p></section>` : '';
    const n = (o.later || []).length;
    return `<section class="qh-card"><small>${day(r.day)}｜你簽下了 ${r.last.key}</small><h1>${esc(o.label)}</h1>${para(o.result)}${n ? `<p class="qh-note">這個決定還有 ${n} 件後果，會在之後的日子慢慢出現。</p>` : ''}</section>
      <section class="qh-panel">${metersHtml(r, r.last.delta)}</section>${early}
      <button type="button" class="qh-primary" data-act="letter">打開信箱（1 封新信）</button>`;
  }

  function letterHtml(m, back) {
    const r = run(); const nx = !back && r && !r.end ? qh.nextOf(r.at) : null;
    const label = back ? '收好這封信' : r?.end ? '翻到三十年後' : `前往 ${day(EVENTS[nx].day).slice(0, 6)}`;
    return `<section class="qh-letter"><small>寄給代理董事長</small>${para(m.text)}<p class="qh-letter__from">—— ${esc(m.from)}</p></section>
      <button type="button" class="qh-primary" data-act="${back ? 'close' : 'next'}">${label}</button>`;
  }

  // 收工：三位顧問各說一句（健檢 E9，湘 12/23）
  const afterHtml = (r) => `<div class="qh-after">${r.team.map((k) => `<div><img src="${artOf(ADVISORS[k].art, true)}" alt=""><p><b>${esc(ADVISORS[k].name)}</b>${esc(AFTER_WORK[k])}</p></div>`).join('')}</div>`;
  // 終局頁：r 是進行中的那一趟（有 e13、旗標）；只是重看的話沒有 r
  function endHtml(key, r = null) {
    const e = ENDS[key]; const now = r ? qh.nowLines(r) : e.now;
    return `${r ? arriveHtml(r) : ''}
      <section class="qh-end"><small>E13・三十年後｜END ${e.num}</small><h1>${esc(e.title)}</h1><p class="qh-quote">${esc(e.quote)}</p>
        <div class="qh-gl"><span><small>得到</small>${esc(e.gain)}</span><span><small>失去</small>${esc(e.loss)}</span></div>
        <h2>當下</h2><div class="qh-lines">${now.map((l) => `<p>${esc(l)}</p>`).join('')}</div>
        <h2>三十年後</h2><div class="qh-lines">${e.later.map((l) => `<p>${esc(l)}</p>`).join('')}</div>
        ${r?.e13?.length ? `<h2>那些後來才發生的事</h2><div class="qh-lines qh-lines--e13">${r.e13.map((x) => `<p>${esc(x.text)}<small>${x.from}${x.known ? '・你當時就看見了' : ''}</small></p>`).join('')}</div>` : ''}
      </section>
      ${r ? `<section class="qh-panel">${afterHtml(r)}${metersHtml(r)}${r.ur ? `<img class="qh-ur__art" src="${artOf(UR.art)}" alt="${UR.name}"><p class="qh-ur">你走到了最後一票。<b>${UR.name}</b>${q().ur ? '' : '（UR）在一顆權衡蛋裡等你，收下這一頁就會送到孵蛋室。'}</p><p class="qh-note">${esc(UR.hatch)}</p>` : `<p class="qh-note">代理期間提前結束，這一趟沒有走到最後一票。</p>`}</section>
        <button type="button" class="qh-primary" data-act="finish">收下這一頁</button>` : '<button type="button" class="qh-primary" data-act="close">闔上</button>'}`;
  }

  function render() {
    const r = run(); let html;
    if (reading) html = letterHtml(reading, true);
    else if (viewing) html = endHtml(viewing);
    else if (!r) html = picking ? pickHtml() : coverHtml();
    else if (r.step === 'brief') html = briefHtml(r);
    else if (r.step === 'event') html = eventHtml(r);
    else if (r.step === 'result') html = resultHtml(r);
    else if (r.step === 'letter') html = letterHtml(qh.lastLetter(r), false);
    else html = endHtml(r.end, r);
    root.innerHTML = `<div class="qh-book">${html}</div>`;
  }

  const top = () => window.scrollTo(0, 0);
  async function playEvent() { phase = 'know'; phaseAt = run()?.at || null; render(); const r = run(); if (r?.step === 'event') await play(eventStory(r.at, r.team)); }

  root.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button'); if (!b || b.disabled || !root.contains(b)) return;
    const act = b.dataset.act;
    if (b.dataset.adv) { const k = b.dataset.adv; pick = pick.includes(k) ? pick.filter((x) => x !== k) : pick.length < qh.TEAM_SIZE ? [...pick, k] : pick; return render(); }
    if (b.dataset.letter) { reading = letterOf(b.dataset.letter); render(); return top(); }
    if (b.dataset.end) { viewing = b.dataset.end; render(); return top(); }
    if (b.dataset.look) { await mutate((r) => qh.look(r, b.dataset.look)); return render(); }
    if (b.dataset.opt) { sel = b.dataset.opt; return render(); }
    if (act === 'toknow' || act === 'tolook' || act === 'tovote') { phase = act.slice(2); render(); return top(); }
    if (act === 'pick') { if (!q().runs) await play(openingStory()); picking = true; pick = []; }
    else if (act === 'opening') await play(openingStory());
    else if (act === 'back') picking = false;
    else if (act === 'close') { reading = null; viewing = null; }
    else if (act === 'start') { const team = [...pick]; await save((s) => { const qq = qh.ensureQh(s); if (!qq.run) { const r = qh.newRun(team); if (r) qq.run = r; } }); picking = false; }
    else if (act === 'begin') { await mutate((r) => qh.begin(r)); top(); return playEvent(); }
    else if (act === 'sign') { const k = sel; sel = null; await mutate((r) => qh.decide(r, k)); }
    else if (act === 'letter') await mutate((r) => qh.toLetter(r));
    else if (act === 'next') { await mutate((r) => qh.advance(r)); top(); return playEvent(); }
    else if (act === 'finish') { let out = null; let bond = []; await save((s) => { const team = (qh.ensureQh(s).run?.team || []).map((k) => ADVISORS[k]?.no); out = qh.finishRun(s); if (out) bond = bookTogether(s, team, 'qh', todayKey()); }); const near = bond.filter((b) => b.added); if (out) toast([out.first ? `翻到新的一頁：END ${ENDS[out.end].num}《${ENDS[out.end].title}》` : '信收進了「沒有寄出的信」。', out.fossils ? `化石 +${out.fossils}` : '', out.eggs ? '權衡蛋 +1' : '', out.urGift ? `${UR.name}的權衡蛋送到孵蛋室了` : '', near.length ? `顧問的好感 ♡+${near[0].added}` : ''].filter(Boolean).join('　')); onBond(bond.filter((b) => b.up.length)); }
    else return;
    render(); top();
  });

  return { update: () => { reading = null; viewing = null; render(); } };
}
