// MARGIN OS｜頁邊工作台（湘 12/3）。資料：後台 /admin/os（讀私人 repo margin-os 的 Issues），要審核員通行碼。
// 改東西（湘 12/4 要在手機加）：右下「＋」新增活動／靈感／生日；活動頁可以打勾、換階段、改日期、加清單項，經後台 /admin/os/write 寫回 GitHub。
import { SIANG_API } from '../js/cloud.js';
import { VAPID_PUBLIC } from '../js/push.js';
import * as C from './os-core.js';

const REVIEWER_KEY = 'siang-collector:reviewer-token:v1'; // 跟審核室共用，同一支手機登入過就不用再打
const VIEW_KEY = 'margin-os:view:v1';
const $app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nowMs = () => (window.__OS_NOW__ ? Date.parse(window.__OS_NOW__) : Date.now());
const token = () => { try { return localStorage.getItem(REVIEWER_KEY) || ''; } catch { return ''; } };
const params = new URLSearchParams(location.search);

let events = []; let birthdays = []; let rhythm = []; let shipped = [];
let view = (() => { try { return localStorage.getItem(VIEW_KEY) || 'home'; } catch { return 'home'; } })();
let detailN = 0; let month = null; let showDone = false;

// 最近上架（湘 12/7 要自動更新）：直接讀遊戲的更新公告 changelog.json，正式服上了什麼就自動出現
async function loadShipped() {
  try {
    const list = window.__OS_CHANGELOG__ || await (await fetch('../changelog.json', { cache: 'no-store' })).json();
    shipped = list.filter((x) => x && x.version && x.title).slice(0, 40);
  } catch { shipped = []; }
}
// 關掉但不是「結案歸檔」的卡（刪掉的點子、不做的）不顯示（12/10 湘刪了點子還在）
const shown = (list) => list.filter((e) => e.open !== false || /結案/.test(e.stage || ''));
async function load() {
  if (window.__OS_DATA__) { events = shown(window.__OS_DATA__.events); birthdays = window.__OS_DATA__.birthdays || []; rhythm = window.__OS_DATA__.rhythm || []; return true; }
  if (!token()) { renderLogin(); return false; }
  try {
    const res = await fetch(`${SIANG_API}/admin/os`, { headers: { Authorization: `Bearer ${token()}` }, cache: 'no-store' });
    if (res.status === 401 || res.status === 403) { renderLogin('通行碼不對，或不是審核員通行碼。'); return false; }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { $app.innerHTML = `<p class="empty">${esc(data.error || `讀不到資料（${res.status}）`)}</p>`; return false; }
    events = shown(data.events || []); birthdays = data.birthdays || []; rhythm = data.rhythm || []; return true;
  } catch { $app.innerHTML = '<p class="empty">連不上後台，等一下再試試。</p>'; return false; }
}

// 寫回 GitHub：成功後重新抓資料
async function write(body) {
  try {
    if (window.__OS_WRITE__) { const r = await window.__OS_WRITE__(body); await load(); return r; }
    const res = await fetch(`${SIANG_API}/admin/os/write`, { method: 'POST', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { error: data.error || `存不進去（${res.status}）` };
    await load(); return data;
  } catch { return { error: '連不上後台，等一下再試試。' }; }
}
function toast(msg, bad = false) {
  let t = document.getElementById('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.append(t); }
  t.textContent = msg; t.className = bad ? 'bad on' : 'on'; clearTimeout(toast.t); toast.t = setTimeout(() => { t.className = ''; }, bad ? 5000 : 2200);
}
const opts = (list, cur) => list.map((v) => `<option${v === cur ? ' selected' : ''}>${esc(v)}</option>`).join('');
const LINES = ['主線', '支線', '活動', '骰命', '節日', '系統'];
const SIZES = ['小型更新', '節慶活動', '大型副本'];
// 日期欄：<input type="datetime-local"> 的值（台灣時間）↔ meta 字串
const toInput = (v) => (v && /^\d{4}-\d{2}-\d{2}/.test(v) ? (v.includes('T') ? v.slice(0, 16) : `${v.slice(0, 10)}T00:00`) : '');
const fromInput = (v) => (v ? (v.endsWith('T00:00') ? v.slice(0, 10) : `${v}+08:00`) : '');
const dateFields = (e = {}) => `<div class="f-dates">
  <label>開始<input type="datetime-local" name="start" value="${toInput(e.start)}"></label>
  <label>結束<input type="datetime-local" name="end" value="${toInput(e.end)}"></label>
  <label>上線<input type="datetime-local" name="launch" value="${toInput(e.launch)}"></label>
  <label>決定期限<input type="datetime-local" name="decide_by" value="${toInput(e.decideBy)}"></label></div>`;
const metaOf = (f) => ({ start: fromInput(f.start.value), end: fromInput(f.end.value), launch: fromInput(f.launch.value), decide_by: fromInput(f.decide_by.value), ...(f.rule ? { rule: f.rule.value } : {}) });

function openAdd(kind = 'event') {
  let dlg = document.getElementById('add'); if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'add'; dlg.className = 'sheet'; document.body.append(dlg); }
  const form = kind === 'birthday' ? `
    <label>角色名字<input name="title" required maxlength="40" placeholder="例如：杜今朝"></label>
    <div class="f-row"><label>月<select name="m">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">${i + 1} 月</option>`).join('')}</select></label>
    <label>日<select name="d">${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1} 日</option>`).join('')}</select></label></div>
    <label>備註<input name="note" maxlength="200" placeholder="星座、哪個系列…（可空白）"></label>` : `
    <label>名稱<input name="title" required maxlength="120" placeholder="${kind === 'idea' ? '一句話記下點子' : '活動／副本名稱'}"></label>
    <div class="f-row"><label>類型<select name="line"><option value="">（不分）</option>${opts(LINES, '')}</select></label>
    <label>大小<select name="size">${opts(SIZES, '小型更新')}</select></label></div>
    ${kind === 'idea' ? '' : `<label>階段<select name="stage">${opts(C.STAGES.slice(0, 6), C.STAGES[1])}</select></label>${dateFields()}
    <label class="f-rule" hidden>骰命規則<select name="rule"><option value="">（未定）</option><option>DnD</option><option>CoC</option></select></label>`}
    <label>備註<textarea name="note" rows="3" maxlength="2000" placeholder="可空白"></textarea></label>`;
  dlg.innerHTML = `<form method="dialog" class="f">
    <div class="seg">${[['idea', '靈感'], ['event', '活動'], ['birthday', '生日']].map(([k, n]) => `<button type="button" data-kind="${k}" class="${k === kind ? 'on' : ''}">${n}</button>`).join('')}</div>
    ${form}<p class="err" id="add-err"></p>
    <div class="f-act"><button type="button" class="btn" data-close>取消</button><button class="btn solid" type="submit">存進工作台</button></div></form>`;
  const f = dlg.querySelector('form');
  dlg.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => openAdd(b.dataset.kind)));
  dlg.querySelector('[data-close]').addEventListener('click', () => dlg.close());
  const ruleBox = dlg.querySelector('.f-rule'); if (ruleBox) f.line.addEventListener('change', () => { ruleBox.hidden = f.line.value !== '骰命'; });
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault(); const btn = f.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = '存檔中…';
    const body = kind === 'birthday' ? { op: 'birthday', title: f.title.value, date: `${f.m.value}-${f.d.value}`, note: f.note.value }
      : { op: 'event', title: f.title.value, line: f.line.value, size: f.size.value, stage: kind === 'idea' ? C.STAGES[0] : f.stage.value, note: f.note.value, meta: kind === 'idea' ? {} : metaOf(f) };
    const r = await write(body);
    if (r.error) { document.getElementById('add-err').textContent = r.error; btn.disabled = false; btn.textContent = '存進工作台'; return; }
    dlg.close(); toast(kind === 'birthday' ? '生日記好了' : '存好了'); render();
  });
  if (!dlg.open) dlg.showModal();
}

function renderLogin(msg = '') {
  $app.innerHTML = `<header class="a-mast"><h1>MARGIN<br>PROTOCOL.</h1><p><span>Studio workspace</span></p></header>
    <form class="login" id="login"><label for="pw">審核員通行碼</label><input id="pw" type="password" autocomplete="current-password" placeholder="REVIEW-…">
    <button class="btn solid" type="submit">打開工作台</button>${msg ? `<p class="err">${esc(msg)}</p>` : ''}
    <p class="note">跟審核室同一組。在審核室登入過的手機會自動帶進來。</p></form>`;
  document.getElementById('login').addEventListener('submit', async (ev) => {
    ev.preventDefault(); const v = document.getElementById('pw').value.trim(); if (!v) return;
    try { localStorage.setItem(REVIEWER_KEY, v); } catch {}
    if (await load()) { await loadShipped(); render(); }
  });
}

const stageTag = (e) => `<span class="tag st-${C.stageIndex(e)}">${esc(C.stageName(e) || '未分類')}</span>`;
function progHtml(e) {
  const p = C.progress(e); if (!p.total) return '';
  return `<div class="prog">${C.CATS.map((c) => { const b = p.by[c]; const pct = b.total ? Math.round((b.done / b.total) * 100) : 0;
    return `<div>${c}・${C.WHO_OF[c]}<b class="${b.total && !b.done ? 'z' : ''}">${b.total ? `${b.done}/${b.total}` : '—'}</b><i><s style="width:${pct}%"></s></i></div>`; }).join('')}</div>`;
}
function dateLine(e) {
  const p = C.progress(e); const bits = [];
  if (e.start && e.end) bits.push(`${C.fmt(e.start, { week: false })} → ${C.fmt(e.end, { week: false })}`);
  else if (e.launch && !Number.isNaN(C.parseTime(e.launch))) bits.push(`${C.fmt(e.launch)} 上線`);
  else if (e.start) bits.push(`${C.fmt(e.start)} 開`);
  else if (e.launch) bits.push(`上線日${e.launch}`);
  if (e.tentative) bits.push('建議');
  if (p.total) bits.push(`清單 ${p.done}/${p.total}`);
  return bits.join('・');
}
const ORDER = [6, 5, 4, 3, 2, 1, 0];

function renderHome() {
  const now = nowMs(); const t = C.tw(now); const s = C.stats(events);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const day0 = C.parseTime(C.dayKey(now));
  const alerts = [...C.weekAlerts(events, now), ...C.birthdayMoments(birthdays, day0, day0 + 7 * 86400e3 - 1)].sort((a, b) => a.ms - b.ms);
  const bdays = C.birthdayMoments(birthdays, day0, day0 + 90 * 86400e3);
  const today = C.dayKey(now);
  const wip = C.wipSlots(events);
  const list = [...events].filter((e) => C.stageIndex(e) < 7).sort((a, b) => ORDER.indexOf(C.stageIndex(a)) - ORDER.indexOf(C.stageIndex(b)) || a.n - b.n);
  const who = C.whoLoad(events);
  const whoText = (arr) => { const names = [...new Set(arr.map((x) => x.event.title.replace(/[《「].*$/, '').replace(/（.*$/, '')))]; return names.length ? names.slice(0, 3).join('、') + (names.length > 3 ? '…' : '') : '目前沒有'; };
  $app.innerHTML = `
  <header class="a-mast"><h1>MARGIN<br>PROTOCOL.</h1><p><span>Studio workspace</span><span>${months[t.m - 1]} ${t.y}</span></p></header>
  <section class="a-stats"><div><small>上線中</small><b>${String(s.live).padStart(2, '0')}</b></div><div><small>製作中</small><b>${String(s.making).padStart(2, '0')}</b></div><div><small>等湘決定</small><b class="${s.decide ? 'red' : ''}">${String(s.decide).padStart(2, '0')}</b></div></section>
  <section><h2 class="a-h">這週頁邊提醒 <small>${C.md(now)} 起七天</small></h2>
    <div class="a-alert">${alerts.length ? alerts.map((m) => `<button class="row k-${m.kind}${C.dayKey(m.ms) === today ? ' today' : ''}" ${m.b ? `data-url="${esc(m.b.url)}"` : `data-open="${m.e.n}"`}>
      <div class="main"><b>${esc(m.e.title)}${m.label ? `：${esc(m.label)}` : ''}</b><span>${esc(alertNote(m))}</span></div>
      <div class="mg"><em>${C.md(m.ms)}</em>${esc(kindWord(m))}</div></button>`).join('') : '<p class="empty">這七天沒有要上線或要決定的事。</p>'}</div></section>
  ${rhythm.length ? `<section><h2 class="a-h">上架節奏 <small>湘定的規則</small></h2><ul class="a-rhythm">
    ${rhythm.map((r) => `<li class="${r.ok ? 'ok' : 'ng'}"><i>${r.ok ? '✓' : '!'}</i><div><b>${esc(r.name)}</b><small>${esc(r.rule)}</small><p>${esc(r.text)}</p></div></li>`).join('')}</ul></section>` : ''}
  <section><h2 class="a-h">製作名額 <small>企劃中～測試中才佔名額</small></h2><div class="a-wip">
    ${['大型副本', '節慶活動'].map((size) => { const w = wip[size]; const full = w.using.length >= w.limit;
      return `<div class="row"><small class="${w.over ? 'full' : ''}">${size}<br>${w.using.length} / ${w.limit}</small><div class="slots">
      ${w.using.map((e) => `<button class="slot${w.over ? ' over' : ''}" data-open="${e.n}"><span>${esc(e.title)}</span>${stageTag(e)}</button>`).join('') || '<div class="slot empty"><span>空著，可以開工</span></div>'}
      ${w.queue.length ? `<span class="slot queue">${full ? '排隊' : '可以開工'}：${w.queue.map((e) => esc(e.title)).join('、')}</span>` : ''}</div></div>`; }).join('')}
    <div class="row"><small>小型更新<br>可穿插</small><div class="slots">${wip.小型更新.using.map((e) => `<button class="slot" data-open="${e.n}"><span>${esc(e.title)}</span>${stageTag(e)}</button>`).join('') || '<div class="slot empty"><span>目前沒有</span></div>'}</div></div>
  </div></section>
  <section><h2 class="a-h">活動管理 <small>點進去看製作清單</small></h2><ul class="a-list">
    ${list.map((e) => `<li class="${C.stageIndex(e) === 0 ? 'dim' : ''}"><button data-open="${e.n}"><b>${esc(e.title)}</b>${stageTag(e)}<span class="sub">${esc(dateLine(e) || e.note.split('\n')[0])}</span>${progHtml(e)}</button></li>`).join('')}
  </ul></section>
  <section><h2 class="a-h">角色生日 <small>提前一週提醒你準備生日活動</small></h2>
    ${bdays.length ? `<ul class="a-bday">${bdays.map((m) => { const left = C.daysUntil(m.ms, now); return `<li class="${left <= 7 ? 'soon' : ''}"><a href="${esc(m.b.url)}" target="_blank" rel="noopener"><em>${C.md(m.ms)}</em><b>${esc(m.b.name)}</b><span>${left === 0 ? '今天！' : `還有 ${left} 天`}</span></a></li>`; }).join('')}</ul>` : `<p class="note">${birthdays.length ? '接下來三個月沒有人生日。' : '還沒有登記生日。按右下「＋」→生日。'}</p>`}
  </section>
  ${shippedHtml(now)}
  <section><h2 class="a-h">誰手上有什麼 <small>還沒做的清單項</small></h2><div class="a-who">
    ${Object.entries(who).map(([name, arr]) => `<div><b>${name}<i>${arr.length}</i></b><p>${esc(whoText(arr))}</p></div>`).join('')}
  </div></section>
  <footer class="a-foot"><span>— notes in the margin —</span>
    <button class="btn" id="push-btn">每晚 8 點提醒我</button><span class="note" id="push-note">明天上線、到期要決定、快上線但清單不到八成的、一週內要開始卻還沒進測試中的、一週後生日的，會推到這支手機；週四再提醒沒過關的上架節奏。</span></footer>`;
  document.getElementById('push-btn').addEventListener('click', enablePush);
}
function shippedHtml(now) {
  const from = C.dayKey(now - 6 * 86400e3);
  const week = shipped.filter((x) => String(x.date) >= from);
  const soon = (x) => Date.parse(x.from || '') > now; // 每週五上新：排好了、還沒到時間
  if (!week.length) return '';
  const days = [...new Set(week.map((x) => x.date))];
  return `<section><h2 class="a-h">最近上架 <small>七天內・新居民和活動每週五開</small></h2><ul class="a-ship">
    ${days.map((d) => `<li><em>${Number(d.slice(5, 7))}/${Number(d.slice(8))}</em><div>${week.filter((x) => x.date === d).map((x) => `<p class="${x.test || soon(x) ? 'tst' : ''}">${esc(x.title)}${x.test ? '<i>測試服</i>' : soon(x) ? '<i>時間到自己開</i>' : ''}</p>`).join('')}</div></li>`).join('')}</ul></section>`;
}
function kindWord(m) { return { promo: '宣傳', bday: '生日', decide: '要決定', launch: '上線', start: '開始', end: '結束', mark: '節點' }[m.kind] || ''; }
function alertNote(m) {
  if (m.kind === 'bday') { const left = C.daysUntil(m.ms, nowMs()); return left === 0 ? '就是今天！' : `還有 ${left} 天，生日活動準備好了嗎？`; }
  const e = m.e; const p = C.progress(e);
  if (m.kind === 'promo') return m.label.includes('（') ? `明天${m.label.match(/（(.*)）/)[1]}，今天記得 Po 文` : `明天${m.e.start && !m.e.launch ? '開始' : '上線'}，今天記得 Po 文`;
  if (m.kind === 'decide') { const open = (e.items || []).filter((i) => i.cat === '決定' && !i.done); return open.length ? `還有 ${open.length} 件：${open.slice(0, 2).map((i) => i.title).join('、')}${open.length > 2 ? '…' : ''}` : '到期了'; }
  if ((m.kind === 'launch' || m.kind === 'start') && C.stageIndex(e) < 4) return `還沒進測試中（現在：${C.stageName(e) || '沒標階段'}）`;
  if (m.kind === 'launch' || m.kind === 'start') return p.total ? (p.done === p.total ? '清單全部做完了' : `清單還有 ${p.total - p.done} 項沒做`) : C.fmt(m.s);
  return C.fmt(m.s);
}

function renderDetail() {
  const e = events.find((x) => x.n === detailN); if (!e) { view = 'home'; return render(); }
  const si = C.stageIndex(e); const p = C.progress(e); const now = nowMs();
  const launch = C.parseTime(e.launch || e.start); const left = Number.isNaN(launch) ? null : C.daysUntil(launch, now);
  const warn = left !== null && left >= 0 && left <= 14 && p.total && p.done / p.total < 0.8 && si < 6;
  const groups = C.CATS.map((c) => ({ c, items: (e.items || []).filter((i) => i.cat === c) })).filter((g) => g.items.length);
  $app.innerHTML = `<button class="d-back" id="back">← 總覽</button>
  <header class="d-title"><h1>${esc(e.title)}</h1><p>${stageTag(e)}<span>${esc([e.size, dateLine(e)].filter(Boolean).join('・'))}</span></p></header>
  <section><div class="rail">${C.STAGES.map((_, i) => `<i class="${i < si ? 'done' : i === si ? 'now' : ''}"></i>`).join('')}</div>
    <div class="rail-lab">${C.STAGE_SHORT.map((n, i) => (i === si ? `<b>${n}</b>` : `<span>${n}</span>`)).join('')}</div></section>
  ${warn ? `<div class="d-warn">離上線 ${left} 天，製作清單 ${p.done}/${p.total}。</div>` : ''}
  <details class="d-edit"><summary>改階段、日期</summary><form class="f" id="d-form">
    <div class="f-row"><label>階段<select name="stage">${opts(C.STAGES, C.stageName(e) ? e.stage : '')}</select></label>
    <label>類型<select name="line"><option value="">（不分）</option>${opts(LINES, e.line || '')}</select></label></div>
    ${dateFields(e)}${e.line === '骰命' ? `<label>骰命規則<select name="rule"><option value="">（未定）</option>${opts(['DnD', 'CoC'], e.rule || '')}</select></label>` : ''}
    <p class="err" id="d-err"></p><div class="f-act"><button class="btn solid" type="submit">存</button></div></form></details>
  ${marksHtml(e)}
  ${e.note ? `<p class="d-note">${shortNote(e.note)}</p>` : ''}
  ${progHtml(e)}
  ${groups.map((g) => { const todo = g.items.filter((i) => !i.done); const done = g.items.filter((i) => i.done);
    return `<section class="d-grp"><h3>${g.c}・${C.WHO_OF[g.c]} <span class="g-r"><button class="g-cp" data-copygrp="${g.c}" aria-label="複製這組全部">複製全部</button><small>${done.length} / ${g.items.length}</small></span></h3><ul>
      ${todo.map(itemHtml).join('')}${showDone ? done.map(itemHtml).join('') : ''}</ul>
      ${done.length && !showDone ? `<button class="d-more" data-showdone>已完成 ${done.length} 項 ›</button>` : ''}</section>`; }).join('')}
  ${groups.length ? '' : '<p class="empty">這個活動還沒有製作清單。</p>'}
  <form class="f d-add" id="d-add"><b>加一項到製作清單</b><input name="title" required maxlength="120" placeholder="要做的事">
    <div class="f-row"><select name="cat">${opts(C.CATS, '程式')}</select><button class="btn solid" type="submit">加</button></div><p class="err" id="d-add-err"></p></form>
  <a class="d-link" href="${esc(e.url)}" target="_blank" rel="noopener">在 GitHub 打開</a>`;
  const df = document.getElementById('d-form');
  df.addEventListener('submit', async (ev) => {
    ev.preventDefault(); const btn = df.querySelector('[type=submit]'); btn.disabled = true;
    const meta = metaOf(df); const old = { start: e.start, end: e.end, launch: e.launch, decide_by: e.decideBy, rule: e.rule };
    const changed = Object.fromEntries(Object.entries(meta).filter(([k, v]) => v !== (old[k] || '') && !(old[k] && fromInput(toInput(old[k])) === v)));
    let r = { ok: true };
    if (df.stage.value && df.stage.value !== e.stage) r = await write({ op: 'stage', n: e.n, stage: df.stage.value });
    if (!r.error && df.line.value !== (e.line || '')) r = await write({ op: 'line', n: e.n, line: df.line.value });
    if (!r.error && Object.keys(changed).length) r = await write({ op: 'dates', n: e.n, meta: changed });
    if (r.error) { document.getElementById('d-err').textContent = r.error; btn.disabled = false; return; }
    toast('存好了'); renderDetail();
  });
  const af = document.getElementById('d-add');
  af.addEventListener('submit', async (ev) => {
    ev.preventDefault(); const btn = af.querySelector('[type=submit]'); btn.disabled = true;
    const r = await write({ op: 'item', n: e.n, title: af.title.value, cat: af.cat.value });
    if (r.error) { document.getElementById('d-add-err').textContent = r.error; btn.disabled = false; return; }
    toast('加好了'); renderDetail();
  });
  bindItems(renderDetail);
  document.getElementById('back').addEventListener('click', () => go('home'));
  $app.querySelectorAll('[data-showdone]').forEach((b) => b.addEventListener('click', () => { showDone = true; renderDetail(); }));
  $app.querySelectorAll('[data-copygrp]').forEach((b) => b.addEventListener('click', () => copyOut(b, groupText(e, b.dataset.copygrp), '已複製 ✓')));
  scrollTo(0, 0);
}
// 清單項的打勾、複製（活動頁和素材庫共用）
const findItem = (n) => { for (const e of events) { const it = (e.items || []).find((x) => x.n === n); if (it) return it; } return null; };
function bindItems(rerender) {
  $app.querySelectorAll('[data-tick]').forEach((b) => b.addEventListener('click', async () => {
    const it = findItem(Number(b.dataset.tick)); if (!it) return;
    b.disabled = true; b.classList.add('busy');
    const r = await write({ op: 'done', n: it.n, done: !it.done });
    if (r.error) { toast(r.error, true); b.disabled = false; b.classList.remove('busy'); return; }
    rerender();
  }));
  $app.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); const it = findItem(Number(b.dataset.copy)); if (it) copyOut(b, copyText(it), '已複製'); }));
}

// 素材庫（湘 12/4）：所有活動的美術／文案清單集中一頁
let assetCat = '美術'; let assetDone = false;
function renderAssets() {
  const live = events.filter((e) => { const i = C.stageIndex(e); return i >= 0 && i <= 6; });
  const left = (cat) => live.reduce((n, e) => n + (e.items || []).filter((i) => i.cat === cat && !i.done).length, 0);
  const groups = live.map((e) => ({ e, items: (e.items || []).filter((i) => i.cat === assetCat && (assetDone || !i.done)) })).filter((g) => g.items.length)
    .sort((a, b) => (C.parseTime(a.e.launch || a.e.start) || Infinity) - (C.parseTime(b.e.launch || b.e.start) || Infinity));
  $app.innerHTML = `<header class="cal-h"><h1>素材庫<small>美術・文案清單</small></h1></header>
  <div class="seg seg2">${['美術', '文案'].map((c) => `<button data-acat="${c}" class="${c === assetCat ? 'on' : ''}">${c}・${C.WHO_OF[c]}<small>還有 ${left(c)}</small></button>`).join('')}</div>
  ${groups.length ? groups.map(({ e, items }) => { const when = C.parseTime(e.launch || e.start);
    return `<section class="d-grp"><h3><button class="as-ev" data-open="${e.n}">${esc(e.title)}</button><span class="g-r"><button class="g-cp" data-copyev="${e.n}" aria-label="複製這組全部">複製全部</button><small>${Number.isNaN(when) ? '未定' : C.md(when)}</small></span></h3>
    <ul>${items.map(itemHtml).join('')}</ul></section>`; }).join('') : `<p class="empty">${assetCat}清單都做完了。</p>`}
  <button class="d-more" id="as-done">${assetDone ? '只看還沒做的' : '也顯示已完成的'}</button>`;
  $app.querySelectorAll('[data-acat]').forEach((b) => b.addEventListener('click', () => { assetCat = b.dataset.acat; renderAssets(); }));
  document.getElementById('as-done').addEventListener('click', () => { assetDone = !assetDone; renderAssets(); });
  $app.querySelectorAll('[data-copyev]').forEach((b) => b.addEventListener('click', () => { const e = events.find((x) => x.n === Number(b.dataset.copyev)); if (e) copyOut(b, groupText(e, assetCat), '已複製 ✓'); }));
  bindItems(renderAssets);
}

// 茶水間（湘 12/4）：快速丟點子、靈感池、本月工作量
function renderTea() {
  const now = nowMs(); const t = C.tw(now);
  const ideas = events.filter((e) => C.stageIndex(e) === 0).sort((a, b) => b.n - a.n);
  const inMonth = (e) => { const ms = C.parseTime(e.launch || e.start); return !Number.isNaN(ms) && C.tw(ms).y === t.y && C.tw(ms).m === t.m; };
  const active = events.filter((e) => { const i = C.stageIndex(e); return i >= 1 && i <= 6; });
  const count = (list, cat) => list.reduce((n, e) => n + (e.items || []).filter((i) => i.cat === cat && !i.done).length, 0);
  const month = active.filter(inMonth);
  const row = (label, list) => `<div class="tea-load"><small>${label}</small>${C.CATS.map((c) => `<div><b>${count(list, c)}</b><span>${c}・${C.WHO_OF[c]}</span></div>`).join('')}</div>`;
  $app.innerHTML = `<header class="cal-h"><h1>茶水間<small>會議室・靈感收容所</small></h1></header>
  <section class="tea-room" id="tea-room"><h2 class="a-h">皮寶 × 德寶 會議室 <small id="tea-count"></small></h2><div id="tea-list"><p class="empty">讀取中…</p></div>
    <form class="f tea-reply" id="tea-reply"><label>湘回一句<textarea name="text" rows="2" maxlength="3000" required placeholder="寫給皮寶、德寶…"></textarea></label>
    <div class="f-act"><input name="title" maxlength="40" placeholder="標題（可空）"><button class="btn solid" type="submit">送出</button></div><p class="err" id="tea-reply-err"></p></form></section>
  <form class="f tea-quick" id="tea-quick"><label>丟一句點子<textarea name="title" rows="2" maxlength="120" required placeholder="想到什麼先記下來…"></textarea></label>
    <div class="f-act"><button class="btn solid" type="submit">放進靈感池</button></div><p class="err" id="tea-err"></p></form>
  <section><h2 class="a-h">本月工作量 <small>${t.m} 月還沒做的清單項</small></h2>
    ${row(`${t.m} 月要上線的（${month.length} 個）`, month)}${row(`全部進行中的（${active.length} 個）`, active)}</section>
  <section><h2 class="a-h">靈感池 <small>${ideas.length} 個</small></h2>
    ${ideas.length ? `<ul class="tea-ideas">${ideas.map((e) => `<li data-n="${e.n}"><button class="sw-del" data-drop="${e.n}" tabindex="-1">刪除</button><div class="sw-row"><button class="tx" data-open="${e.n}"><b>${esc(e.title)}</b>${e.note ? `<span>${esc(e.note.split('\n')[0])}</span>` : ''}</button><button class="cp" data-promote="${e.n}">升級成企劃</button></div></li>`).join('')}</ul><p class="tea-hint">往左滑可以刪除點子</p>` : '<p class="empty">靈感池是空的。</p>'}
  </section>`;
  loadTeaRoom();
  const f = document.getElementById('tea-quick');
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault(); const btn = f.querySelector('[type=submit]'); btn.disabled = true;
    const r = await write({ op: 'event', title: f.title.value.replace(/\s+/g, ' '), stage: C.STAGES[0], meta: {} });
    if (r.error) { document.getElementById('tea-err').textContent = r.error; btn.disabled = false; return; }
    toast('放進靈感池了'); renderTea();
  });
  swipeIdeas();
  $app.querySelectorAll('[data-promote]').forEach((b) => b.addEventListener('click', async (ev) => {
    ev.stopPropagation(); b.disabled = true; b.textContent = '升級中…';
    const r = await write({ op: 'stage', n: Number(b.dataset.promote), stage: C.STAGES[1] });
    if (r.error) { toast(r.error, true); b.disabled = false; b.textContent = '升級成企劃'; return; }
    toast('升級成企劃了'); renderTea();
  }));
}

// 靈感池往左滑刪除（湘 12/10）：滑開露出「刪除」，按下＝把卡關成「不做」，可以馬上復原
function swipeIdeas() {
  const W = 84; let open = null;
  const set = (li, x, anim = true) => { const row = li.querySelector('.sw-row'); row.style.transition = anim ? 'transform .18s' : 'none'; row.style.transform = x ? `translateX(${x}px)` : ''; li.classList.toggle('sw-open', x <= -W); };
  const closeOpen = () => { if (open) { set(open, 0); open = null; } };
  $app.querySelectorAll('.tea-ideas li').forEach((li) => {
    // 手指和滑鼠都能拖（pointer events）；橫向拖才算，直向交給捲動
    let x0 = 0; let y0 = 0; let dx = 0; let mode = ''; let id = null; let moved = false;
    li.addEventListener('pointerdown', (ev) => { if (ev.button > 0 || ev.target.closest('.sw-del')) return; id = ev.pointerId; x0 = ev.clientX; y0 = ev.clientY; dx = 0; mode = ''; moved = false; if (open && open !== li) closeOpen(); });
    li.addEventListener('pointermove', (ev) => {
      if (ev.pointerId !== id) return; const mx = ev.clientX - x0; const my = ev.clientY - y0;
      if (!mode) { if (Math.abs(mx) < 8 && Math.abs(my) < 8) return; mode = Math.abs(mx) > Math.abs(my) ? 'x' : 'y'; if (mode === 'x') { moved = true; try { li.setPointerCapture(id); } catch {} } }
      if (mode !== 'x') return;
      ev.preventDefault(); dx = Math.max(-W - 24, Math.min(0, mx + (li.classList.contains('sw-open') ? -W : 0))); set(li, dx, false);
    });
    const end = (ev) => { if (ev.pointerId !== id) return; id = null; if (mode !== 'x') return; if (dx < -W / 2) { set(li, -W); open = li; } else { set(li, 0); if (open === li) open = null; } };
    li.addEventListener('pointerup', end); li.addEventListener('pointercancel', end);
    li.addEventListener('click', (ev) => { if (ev.target.closest('.sw-del')) return; if (moved || li.classList.contains('sw-open')) { ev.preventDefault(); ev.stopPropagation(); if (!moved) closeOpen(); moved = false; } }, true);
  });
  $app.querySelectorAll('[data-drop]').forEach((b) => b.addEventListener('click', async (ev) => {
    ev.stopPropagation(); const n = Number(b.dataset.drop); const title = events.find((e) => e.n === n)?.title || '';
    b.disabled = true; b.textContent = '刪除中…';
    const r = await write({ op: 'drop', n });
    if (r.error) { toast(r.error, true); b.disabled = false; b.textContent = '刪除'; return; }
    renderTea();
    undoToast(`刪掉了「${title.slice(0, 12)}」`, async () => { const u = await write({ op: 'done', n, done: false }); if (u.error) toast(u.error, true); else { toast('放回靈感池了'); renderTea(); } });
  }));
}
function undoToast(msg, onUndo) {
  let t = document.getElementById('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.append(t); }
  t.innerHTML = `${esc(msg)}<button type="button" class="toast-undo">復原</button>`; t.className = 'on undo';
  t.querySelector('.toast-undo').addEventListener('click', () => { t.className = ''; onUndo(); }, { once: true });
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.className = ''; }, 6000);
}

// ── 茶水間會議室（湘 12/10）：ai-collaboration Issue #2 最新 20 則，湘可以直接回 ──
const TEA_FACE = { 湘: '湘', 皮寶: '皮', 德寶: '德' };
// 很小的 Markdown：標題、粗體、行內碼、清單、引用、連結；其他照原樣
function teaMd(src) {
  const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  const out = []; let list = null;
  const flush = () => { if (list) { out.push(`<${list.tag}>${list.items.map((x) => `<li>${x}</li>`).join('')}</${list.tag}>`); list = null; } };
  for (const line of String(src || '').split('\n')) {
    const ul = line.match(/^\s*[-*]\s+(?:\[[ x]\]\s*)?(.*)$/); const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (ul || ol) { const tag = ul ? 'ul' : 'ol'; if (!list || list.tag !== tag) { flush(); list = { tag, items: [] }; } list.items.push(inline((ul || ol)[1])); continue; }
    flush();
    if (!line.trim()) continue;
    const h = line.match(/^#{1,6}\s+(.*)$/); if (h) { out.push(`<h4>${inline(h[1])}</h4>`); continue; }
    const q = line.match(/^>\s?(.*)$/); if (q) { out.push(`<blockquote>${inline(q[1])}</blockquote>`); continue; }
    if (/^-{3,}$/.test(line.trim())) continue;
    out.push(`<p>${inline(line)}</p>`);
  }
  flush(); return out.join('');
}
const teaWhen = (iso) => { const ms = Date.parse(iso); if (Number.isNaN(ms)) return ''; const t = C.tw(ms); const n = C.tw(nowMs()); const hm = new Date(ms + 8 * 3600e3).toISOString().slice(11, 16); return t.y === n.y && t.m === n.m && t.d === n.d ? `今天 ${hm}` : `${t.m}/${t.d} ${hm}`; };
async function teaGet() {
  if (window.__OS_TEA__) return window.__OS_TEA__;
  const res = await fetch(`${SIANG_API}/admin/os/tea`, { headers: { Authorization: `Bearer ${token()}` }, cache: 'no-store' });
  const data = await res.json().catch(() => ({})); if (!res.ok) throw new Error(data.error || `讀不到（${res.status}）`); return data;
}
async function teaPost(body) {
  if (window.__OS_TEA_POST__) return window.__OS_TEA_POST__(body);
  const res = await fetch(`${SIANG_API}/admin/os/tea`, { method: 'POST', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({})); if (!res.ok) throw new Error(data.error || `送不出去（${res.status}）`); return data;
}
function teaItem(c) {
  const long = c.body.length > 160 || c.body.split('\n').filter(Boolean).length > 4;
  return `<article class="tea-msg w-${({ 湘: 'x', 皮寶: 'p', 德寶: 'd' }[c.who] || 'o')}${long ? ' is-long' : ''}">
    <header><i>${esc(TEA_FACE[c.who] || [...c.who][0] || '・')}</i><b>${esc(c.who)}</b>${c.dept ? `<small>${esc(c.dept)}</small>` : ''}<time>${esc(teaWhen(c.at))}</time></header>
    ${c.title ? `<h3>${esc(c.title)}</h3>` : ''}<div class="tea-body">${teaMd(c.body)}</div>
    ${long ? '<button class="tea-more" type="button">展開</button>' : ''}</article>`;
}
async function loadTeaRoom() {
  const box = document.getElementById('tea-list'); if (!box) return;
  let data;
  try { data = await teaGet(); } catch (err) { box.innerHTML = `<p class="empty">${esc(err.message)}</p>`; return; }
  if (!document.getElementById('tea-list')) return;
  const list = data.comments || [];
  document.getElementById('tea-count').textContent = `最新 ${list.length} 則・共 ${data.total || list.length} 則`;
  const ordered = list; // 湘選 A：舊→新，最新在最下面
  box.innerHTML = ordered.length ? `<div class="tea-feed">${ordered.map(teaItem).join('')}</div><a class="tea-gh" href="${esc(data.url || '#')}" target="_blank" rel="noopener">到 GitHub 看全部 →</a>` : '<p class="empty">會議室還沒有人說話。</p>';
  box.querySelectorAll('.tea-more').forEach((b) => b.addEventListener('click', () => { const m = b.closest('.tea-msg'); m.classList.toggle('open'); b.textContent = m.classList.contains('open') ? '收起' : '展開'; }));
  { const feed = box.querySelector('.tea-feed'); if (feed) feed.scrollTop = feed.scrollHeight; }
  const f = document.getElementById('tea-reply');
  if (f && !f.dataset.on) { f.dataset.on = '1'; f.addEventListener('submit', async (ev) => {
    ev.preventDefault(); const btn = f.querySelector('[type=submit]'); btn.disabled = true; document.getElementById('tea-reply-err').textContent = '';
    try { await teaPost({ text: f.text.value, title: f.title.value }); f.reset(); toast('送到會議室了'); await loadTeaRoom(); }
    catch (err) { document.getElementById('tea-reply-err').textContent = err.message; }
    btn.disabled = false;
  }); }
}

// 節點（分卷、討伐結束…）：活動頁列成一排
function marksHtml(e) {
  const list = String(e.marks || '').split(';').map((p) => { const [s, ...r] = p.trim().split(/\s+/); return { s, name: r.join(' '), ms: C.parseTime(s) }; }).filter((x) => x.s && !Number.isNaN(x.ms));
  return list.length ? `<ul class="d-marks">${list.map((x) => `<li><em>${C.md(x.ms)}</em><b>${esc(x.name)}</b><span>${esc(C.fmt(x.s))}</span></li>`).join('')}</ul>` : '';
}
// 活動說明太長時畫面只放前 600 字；清單項的說明由 CSS 收成兩行，複製出去的是全文（湘 12/30）
const shortNote = (t) => ([...t].length > 600 ? `${esc([...t].slice(0, 600).join(''))}…（後面還有，在 GitHub 打開看全文）` : esc(t));
const itemHtml = (i) => `<li class="${i.done ? 'done' : ''}"><button class="box" data-tick="${i.n}" aria-label="${i.done ? '取消打勾' : '打勾'}">${i.done ? '✓' : ''}</button><a href="${esc(i.url)}" target="_blank" rel="noopener"><span class="tx">${esc(i.title)}${i.note ? `<small>${esc(i.note)}</small>` : ''}</span></a>${canCopy(i) ? `<button class="cp" data-copy="${i.n}">複製</button>` : ''}</li>`;
// 美術、文案項目有說明就能單張複製（12/7 新清單沒寫 copy 註解也要能複製）
const canCopy = (i) => Boolean(i.copy || (i.note && (i.cat === '美術' || i.cat === '文案')));
// 一組清單整段複製（湘 12/7：貼給皮寶用）：還沒做的在前，已完成的打 ✓ 放後面；有共通規則放最上面
function groupText(e, cat) {
  const items = (e.items || []).filter((x) => x.cat === cat); const todo = items.filter((x) => !x.done); const done = items.filter((x) => x.done);
  const commons = [...new Set(todo.map((x) => x.copy).filter(Boolean))];
  const line = (x, mark) => `${mark} ${x.title}${x.note ? `\n${x.note}` : ''}`;
  return [`${e.title}・${cat}（${C.WHO_OF[cat]}）${done.length}/${items.length}`, commons.join('\n'), todo.map((x) => line(x, '■')).join('\n\n'), done.length ? `已完成\n${done.map((x) => `✓ ${x.title}`).join('\n')}` : '']
    .filter(Boolean).join('\n\n');
}
const copyText = (i) => `${i.title}\n${i.note || ''}\n${i.copy || ''}`.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
async function copyOut(btn, text, okWord) {
  const label = btn.textContent; let ok = true;
  try { await navigator.clipboard.writeText(text); }
  catch { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); }
  btn.textContent = ok ? okWord : '複製失敗'; btn.classList.toggle('ok', ok);
  setTimeout(() => { btn.textContent = label; btn.classList.remove('ok'); }, 1600);
}

function renderCal() {
  const now = nowMs();
  if (!month) { const t = C.tw(now); month = { y: t.y, m: t.m }; }
  const { y, m } = month; const cells = C.monthGrid(y, m); const today = C.dayKey(now);
  const sp = C.spans(events).filter((s) => s.to >= cells[0].ms && s.from <= cells.at(-1).ms);
  const colorOf = new Map(sp.map((s, i) => [s.e.n, `c${i % 6}${s.e.tentative ? ' ctent' : ''}`]));
  const spanEnds = new Set(sp.flatMap((s) => [`${s.e.n}:${C.dayKey(s.from)}`, `${s.e.n}:${C.dayKey(s.to)}`]));
  const mos = C.moments(events).filter((x) => !(['start', 'end'].includes(x.kind) && spanEnds.has(`${x.e.n}:${C.dayKey(x.ms)}`)) && !(x.kind === 'launch' && spanEnds.has(`${x.e.n}:${C.dayKey(x.ms)}`) && colorOf.has(x.e.n)));
  const short = (e) => { const inner = (e.title.match(/《(.+?)》/) || [])[1]; return inner && inner.length <= 4 ? inner : e.title.replace(/[《（].*$/, '').replace(/^.*｜/, '').trim(); };
  mos.push(...C.birthdayMoments(birthdays, cells[0].ms, cells.at(-1).ms + 86400e3 - 1));
  let weeks = '';
  for (let w = 0; w < cells.length / 7; w += 1) {
    const row = cells.slice(w * 7, w * 7 + 7); const ws = row[0].ms; const we = row[6].ms;
    const segs = sp.filter((s) => s.from <= we && s.to >= ws);
    const bars = segs.map((s, lane) => { const a = Math.max(0, Math.round((s.from - ws) / 864e5)); const b = Math.min(6, Math.round((s.to - ws) / 864e5));
      return `<div class="ebar ${colorOf.get(s.e.n)}${s.from < ws ? ' cl' : ''}${s.to > we ? ' cr' : ''}" style="left:calc(${a}/7*100% + 2px);width:calc(${b - a + 1}/7*100% - 4px);top:${24 + lane * 15}px">${s.from >= ws || w === 0 ? esc(short(s.e)) : ''}</div>`; }).join('');
    weeks += `<div class="wk">${row.map((c) => { const k = C.dayKey(c.ms); const pins = mos.filter((x) => C.dayKey(x.ms) === k);
      return `<div class="cell${c.inMonth ? '' : ' out'}${k === today ? ' today' : ''}"><span class="dn">${C.tw(c.ms).d}</span><div style="height:${segs.length * 15}px"></div>${pins.map((x) => `<button class="pin k-${x.kind}" ${x.b ? `data-url="${esc(x.b.url)}"` : `data-open="${x.e.n}"`} title="${esc(x.e.title)} ${esc(x.label)}">${esc(short(x.e))}</button>`).join('')}</div>`; }).join('')}${bars}</div>`;
  }
  const inMonth = [...C.moments(events), ...C.birthdayMoments(birthdays, cells[0].ms, cells.at(-1).ms)].filter((x) => C.tw(x.ms).m === m && C.tw(x.ms).y === y).sort((a, b) => a.ms - b.ms);
  $app.innerHTML = `<header class="cal-h"><h1>${m}<small>${['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'][m]}月</small></h1>
    <nav><button id="prev" aria-label="上個月">‹</button><button id="next" aria-label="下個月">›</button></nav></header>
  ${sp.length ? `<div class="cal-legend">${sp.map((s) => `<span><i class="${colorOf.get(s.e.n)}"></i>${esc(short(s.e))}${s.e.tentative ? '（建議）' : ''}</span>`).join('')}</div>` : ''}
  <p class="cal-key"><span class="pin k-launch">上線</span><span class="pin k-decide">要決定</span><span class="pin k-mark">結束・節點</span><span class="pin k-bday">🎂 生日</span><span class="pin k-promo">Po 文</span><span class="note">斜線＝日期還是建議</span></p>
  <section class="cal"><div class="cal-dow">${['日', '一', '二', '三', '四', '五', '六'].map((d) => `<span>${d}</span>`).join('')}</div>${weeks}</section>
  <section class="agenda"><h3>這個月的關鍵日</h3><ul>${inMonth.length ? inMonth.map((x) => `<li class="${x.ms < C.parseTime(today) ? 'past' : ''}"><b>${C.md(x.ms)}</b><button ${x.b ? `data-url="${esc(x.b.url)}"` : `data-open="${x.e.n}"`}><span class="${x.kind === 'decide' ? 'r' : ''}">${esc(x.e.title)}・${esc(x.label || kindWord(x))}</span><small>${esc(C.fmt(x.s))}${x.e.tentative ? '・建議' : ''}</small></button></li>`).join('') : '<li><span></span><span class="note">這個月沒有排東西。</span></li>'}</ul></section>`;
  document.getElementById('prev').addEventListener('click', () => { month = m === 1 ? { y: y - 1, m: 12 } : { y, m: m - 1 }; renderCal(); });
  document.getElementById('next').addEventListener('click', () => { month = m === 12 ? { y: y + 1, m: 1 } : { y, m: m + 1 }; renderCal(); });
}

function renderBoard() {
  const wip = C.wipSlots(events);
  $app.innerHTML = `<header class="cal-h"><h1>看板<small>八個階段</small></h1></header>
  ${C.STAGES.map((st, i) => { const list = events.filter((e) => C.stageIndex(e) === i);
    const cap = i >= 1 && i <= 4 ? '' : '';
    return `<section class="bd-sec"><h2><b>${C.STAGE_SHORT[i] === '靈感' ? '靈感池' : C.stageName({ stage: st })}</b>${list.length}${cap}</h2>
    ${list.length ? list.map((e) => { const p = C.progress(e); return `<button class="bd-card s-${esc(e.size)}" data-open="${e.n}"><div class="t"><b>${esc(e.title)}</b><span>${esc(e.size || '')}</span></div>${p.total ? `<span class="note">清單 ${p.done}/${p.total}</span>` : ''}</button>`; }).join('') : '<p class="bd-none">（空）</p>'}</section>`; }).join('')}
  <p class="note">名額：大型副本 ${wip.大型副本.using.length}/1、節慶活動 ${wip.節慶活動.using.length}/1。點進活動頁可以改階段。</p>`;
}

async function enablePush() {
  const note = document.getElementById('push-note');
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) { note.textContent = '這個瀏覽器不能收通知。iPhone 要先把這頁「加入主畫面」，從主畫面打開再按一次。'; return; }
    if (await Notification.requestPermission() !== 'granted') { note.textContent = '通知被關掉了，到設定裡打開再試一次。'; return; }
    const reg = await navigator.serviceWorker.register('../sw.js', { scope: '../' });
    await navigator.serviceWorker.ready;
    const key = Uint8Array.from(atob(VAPID_PUBLIC.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((VAPID_PUBLIC.length + 3) % 4)), (c) => c.charCodeAt(0));
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    const res = await fetch(`${SIANG_API}/admin/os/push`, { method: 'POST', headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(sub.toJSON()) });
    note.textContent = res.ok ? '好了，每晚 8 點有事會推到這支手機。' : '後台沒收到，等一下再試試。';
  } catch (err) { note.textContent = `開不了通知：${err.message || err}`; }
}

function go(v, n) {
  view = v; if (n) { detailN = n; showDone = false; }
  if (v !== 'detail') { try { localStorage.setItem(VIEW_KEY, v); } catch {} }
  render();
}
function render() {
  document.getElementById('fab').hidden = false;
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.view === (view === 'detail' ? 'home' : view)));
  if (view === 'detail') renderDetail(); else if (view === 'cal') renderCal(); else if (view === 'board') renderBoard(); else if (view === 'assets') renderAssets(); else if (view === 'tea') renderTea(); else renderHome();
}
$app.addEventListener('click', (ev) => { const u = ev.target.closest('[data-url]'); if (u) { window.open(u.dataset.url, '_blank', 'noopener'); return; } const b = ev.target.closest('[data-open]'); if (b) go('detail', Number(b.dataset.open)); });
document.getElementById('tabs').addEventListener('click', (ev) => { const b = ev.target.closest('button[data-view]'); if (b && !b.disabled) { go(b.dataset.view); scrollTo(0, 0); } });

const fab = document.createElement('button'); fab.className = 'fab'; fab.id = 'fab'; fab.setAttribute('aria-label', '新增'); fab.textContent = '＋'; fab.hidden = true;
fab.addEventListener('click', () => openAdd(view === 'home' || view === 'tea' ? 'idea' : 'event')); document.body.append(fab);
if (params.get('view')) view = params.get('view');
if (params.get('n')) { view = 'detail'; detailN = Number(params.get('n')); }
if (await load()) { await loadShipped(); render(); }
