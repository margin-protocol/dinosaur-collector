// 大哥的記憶修復的畫面：「起源」裡的入口、Lv.4 大廳那扇門、大哥的房間（擺回去的五樣）、九片拼圖（湘 12/30 選 A 膠帶黏回去）。規則 xia-memory-rules.js、台詞 xia-memory-du.js
import * as R from './xia-memory-rules.js';
import { memoryStory, parse, ADULT_ART } from './xia-theater.js';
import { PEOPLE } from './xia-data.js';
import { dayOf } from './xia.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DIR = 'assets/xia/memory-du/';
// 每一樣在房間裡的位置（%：左、上、寬、高；房間圖 1086×1448），跟 cut-*.webp 對得上；重切用專案檔案 cutout/memory-du/layers.py
export const SPOTS = { key: [32.689, 12.086, 12.339, 13.812], foil: [16.298, 52.141, 16.022, 14.227], promise: [65.838, 50.345, 26.703, 20.442], seat: [68.048, 25.483, 28.913, 25.829], pig: [10.589, 22.445, 13.628, 11.878] };
const TEST = () => Boolean(globalThis.__SIANG_TEST__);
const NO = ['一', '二', '三', '四', '五'];
const btn = (t, attrs = '', cls = '') => `<button type="button" class="xm-btn${cls ? ` ${cls}` : ''}" ${attrs}>${t}</button>`;
const SAY = {
  start: '「撕成九塊了。先找角角的，比較好認。」',
  ok: ['「黏住了！」', '「這一塊黏這裡，對不對？」', '「膠帶省著用喔。」', '「好像看得出來是什麼了。」', '「你好會喔。」'],
  no: ['「咦，邊邊對不起來。」', '「換一格試試看？」', '「它說它不住這裡。」'],
  last: '「剩一塊了！」', done: '「拼好了！雖然有一點歪。」',
};

export function createMemory({ view, save, play, toast, render, goTab, now }) {
  const today = () => dayOf(now()); const M = () => view().memory || R.ensureMemory(null);
  let data = null; const load = async () => (data ||= (await import('./xia-memory-du.js')).MEMORY_DU);
  let dlg = null; let busy = false;
  const css = () => { if (!document.getElementById('xm-css')) document.head.insertAdjacentHTML('beforeend', '<link id="xm-css" rel="stylesheet" href="css/xia-memory.css">'); }; // 開著遊戲跨過 1/17 也載得到
  if (R.memoryOn()) css();
  // 存檔忙的時候等一下再存一次，才不會漏掉看到哪一幕
  async function write(fn) { for (let i = 0; i < 100; i++) { const t = await save((st) => { const x = st.xia; x.memory = R.ensureMemory(x.memory); return { ok: true, r: fn(x.memory, x) }; }); if (t) return t.result?.r; await new Promise((r) => setTimeout(r, 60)); } return null; }

  // ── 起源分頁、Lv.4 大廳的門 ──
  function panel(s) {
    if (!R.memoryReady(s)) return ''; css(); const m = s.memory || R.ensureMemory(null); const n = Object.keys(m.hung).length;
    return `<section class="xia-panel xm-panel"><h2>記憶修復 <span>${n}／5</span></h2><p class="xia-note">《大哥的抽屜》　大哥生日快到了。小湘在他抽屜裡找到幾樣舊東西，問他是什麼，他都說忘記丟的。</p><button type="button" class="xia-primary" data-memory="open">${m.at === 'end' ? '去大哥的房間坐坐' : m.at === 'intro' && !m.act ? '敲大哥的門' : '去大哥的房間'}</button></section>`;
  }
  const door = (s) => (R.memoryReady(s) ? (css(), '<button type="button" class="xm-door" data-memory="open"><i aria-hidden="true">🚪</i>大哥的房間</button>') : '');

  // ── 大哥的房間 ──
  async function open() {
    try { await load(); } catch { toast('大哥的房間沒有載到，等有網路再敲門。'); return; }
    if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'xm'; dlg.setAttribute('aria-label', '大哥的房間'); document.body.append(dlg); dlg.addEventListener('click', onClick); }
    draw(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
  }
  const item = (id) => data.items.find((i) => i.id === id);
  const lines = (list) => `<div class="xm-lines">${list.map((l) => { const p = parse(l); return p.name ? `<p><b>${esc(p.name)}</b>${esc(p.text)}</p>` : `<p class="is-tell">${esc(p.text)}</p>`; }).join('')}</div>`;
  function draw(fresh = '') {
    const s = view(); const m = M(); const top = dlg.scrollTop;
    dlg.innerHTML = `<div class="xm-page"><header><div><h2>大哥的房間</h2><p>記憶修復・大哥的抽屜</p></div><button type="button" class="xm-x" data-m="close" aria-label="離開房間">×</button></header>
      <div class="xm-room"><img src="${DIR}room.webp" alt="杜今朝的房間，傍晚">${R.KEEPS.map((k) => { const [x, y, w, h] = SPOTS[k]; const at = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; return m.hung[k] ? `<button type="button" class="xm-thing${fresh === k ? ' is-new' : ''}" style="${at}" data-m="see" data-k="${k}" aria-label="${esc(item(k).name)}"><img src="${DIR}cut-${k}.webp" alt=""></button>`
        : k === 'pig' ? `<button type="button" class="xm-thing is-gap" style="${at}" data-m="gap" aria-label="展示櫃空著的那一格"></button>` : ''; }).join('')}</div>
      <section class="xm-now">${nowHtml(s, m)}</section>${cards(m)}${TEST() ? peek() : ''}</div>`;
    dlg.scrollTop = top;
  }
  const goOn = (m, total, first) => `${btn(m.act ? `接著看（第 ${m.act + 1}／${total} 幕）` : first, 'data-m="watch"')}${m.act && m.act < total ? btn('跳過這一幕', 'data-m="skip"', 'is-sub') : ''}`;
  function nowHtml(s, m) {
    if (m.at === 'end') return '<h3>五樣都擺好了</h3><p>點房間裡的東西，大哥會多說一點。</p>';
    if (m.at === 'intro') return `<h3>大哥的抽屜</h3><p>小湘要借剪刀，大哥叫她自己找。</p>${goOn(m, data.intro.acts.length, '敲門')}`;
    if (m.at === 'ending') return `<h3>到齊了</h3><p>四樣東西都擺好了，小豬還沒有地方放。</p>${goOn(m, data.ending.acts.length, '去找大哥')}`;
    const it = item(m.at); const no = R.KEEPS.indexOf(m.at); const head = `<h3><small>第${NO[no]}樣</small>${esc(it.name)}</h3>`;
    if (m.solved) return `${head}<p>拼好了，看得到那一天。${it.acts.length > 8 ? '這一段很長，可以先看到一半，下次從同一幕接著看。' : ''}</p>${goOn(m, it.acts.length, '看那一天')}`;
    const dots = `<p class="xm-packs" aria-label="碎片 ${m.packs}／${R.PACKS} 包">${Array.from({ length: R.PACKS }, (_, i) => `<i class="${i < m.packs ? 'is-on' : ''}"></i>`).join('')}<span>碎片 ${m.packs}／${R.PACKS} 包</span></p>`;
    if (m.packs >= R.PACKS) return `${head}${dots}<p>九片都在桌上了，小湘拿著膠帶在等你。</p>${btn('拼起來', 'data-m="puzzle"')}`;
    const day = today(); const row = (kind, name, how, to) => { const st = (kind === 'job' ? R.jobPack : R.mealPack)(s, m, day);
      return `<li><span><b>${name}</b><small>${st === 'got' ? '今天的拿到了，明天再來' : st === 'ready' ? '有一包碎片' : how}</small></span>${st === 'ready' ? btn('拿碎片', `data-m="pack" data-k="${kind}"`) : st === 'got' ? '<em>✓</em>' : btn(to[1], `data-m="tab" data-k="${to[0]}"`, 'is-sub')}</li>`; };
    return `${head}${m.packs ? '' : lines(it.ask)}${dots}<ul class="xm-ways">${row('job', '大哥打工回來', '派大哥出門，收下他帶回來的東西', ['city', '去棲川'])}${row('meal', '全家一起吃晚餐', '六個哥哥今天都坐下來吃飯', ['table', '去餐桌'])}</ul>${TEST() ? btn('直接拿一包（測試服）', 'data-m="free"', 'is-sub') : ''}`;
  }
  function cards(m) {
    const on = R.KEEPS.filter((k) => m.hung[k]); if (!on.length) return '';
    return `<section class="xm-cards">${on.map((k) => { const it = item(k); return `<article><img src="${DIR}keep-${k}.webp" alt="" loading="lazy"><div><b>${esc(it.name)}</b><small>${esc(it.when)}</small><p>${esc(it.note)}</p><button type="button" class="xia-text" data-m="again" data-k="${k}">重看那一天</button></div></article>`; }).join('')}</section>`;
  }
  const peek = () => `<details class="xm-peek"><summary>直接看（測試服才有）</summary><div>${[['intro', '開場'], ...data.items.map((i) => [i.id, i.name]), ['ending', '尾聲']].map(([k, t]) => `<button type="button" class="xia-text" data-m="jump" data-k="${k}">從${esc(t)}開始</button>`).join('')}</div></details>`;

  // ── 看回憶 ── 一段接一段演，記住看到第幾幕
  const seatNoChair = (id) => (k) => id === 'pig' || (id === 'seat' && k < 7); // 現在那張 grown-du 已經扶著椅子、臉上有掌印，前七幕先不用
  const actsOf = (at) => (at === 'intro' ? data.intro : at === 'ending' ? data.ending : item(at));
  async function watch() {
    const m = M(); const at = m.at; const it = actsOf(at); const total = it.acts.length; let far = m.act;
    const id = memoryStory({ title: it.name || it.title, sub: '記憶修復', acts: it.acts, from: Math.min(m.act, total - 1), noChair: seatNoChair(at), onAct: (k) => { far = k; if (k < total) void write((x) => { if (x.at === at) R.watched(x, k, total); }); } });
    await play(id); await done(at, far, total);
  }
  async function done(at, far, total) {
    const hang = await write((x) => (x.at === at ? R.watched(x, far, total, now().toISOString()) : '')); render(); draw(hang || '');
    if (hang) { dlg.scrollTo({ top: 0, behavior: 'smooth' }); toast(hang === 'pig' ? '小豬回到展示櫃正中間了。' : `${item(hang).name}擺進大哥的房間了。`); }
  }
  const sideStory = (title, a) => play(memoryStory({ title, sub: '記憶修復', resume: false, acts: [{ title: '', ...a }] }));
  const roomScene = (m) => (m.hung.pig ? 'room-du-full' : R.KEEPS.slice(0, 4).every((k) => m.hung[k]) ? 'room-du-four' : 'room-du-empty');

  async function onClick(e) {
    const b = e.target.closest('[data-m]'); if (!b || b.disabled || busy) return; const a = b.dataset.m; const k = b.dataset.k; busy = true;
    try {
      if (a === 'close') dlg.close();
      else if (a === 'gap') toast('這一格空著。絨布上有一圈圓圓的印子。');
      else if (a === 'tab') { dlg.close(); goTab(k); }
      else if (a === 'watch') await watch();
      else if (a === 'skip') { const m = M(); await done(m.at, m.act + 1, actsOf(m.at).acts.length); }
      else if (a === 'pack' || (a === 'free' && TEST())) {
        const at = M().at; const n = await write((m, x) => R.takePack(x, m, a === 'free' ? 'job' : k, today(), a === 'free')); if (!n) { draw(); return; }
        render(); draw(); const bit = item(at).bits[n - 1]; await sideStory(`小湘去問${bit.who}`, bit); draw(); toast(n >= R.PACKS ? '九片到齊了，可以拼起來了。' : `碎片 ${n}／${R.PACKS} 包`);
      } else if (a === 'puzzle') { const id = M().at; if (await puzzle(item(id))) { await write((m) => R.solve(m)); render(); draw(); await watch(); } }
      else if (a === 'see') { const it = item(k); await sideStory(it.name, { scene: roomScene(M()), adult: true, lines: it.after }); }
      else if (a === 'again') { const it = item(k); const list = k === 'pig' ? [...it.acts, ...data.ending.acts] : it.acts; await play(memoryStory({ title: it.name, sub: '記憶修復・重看', acts: list, noChair: (i) => i < it.acts.length && seatNoChair(k)(i), resume: false })); }
      else if (a === 'jump' && TEST()) { await write((m) => { const i = R.KEEPS.indexOf(k); const n = k === 'intro' ? 0 : k === 'ending' ? 4 : i; Object.assign(m, { at: k, act: 0, packs: 0, solved: false, job: '', meal: '', hung: Object.fromEntries(R.KEEPS.slice(0, Math.min(4, n)).map((x) => [x, now().toISOString()])) }); }); render(); draw(); dlg.scrollTo({ top: 0 }); }
    } finally { busy = false; }
  }

  // ── 拼圖 ── 撕破的九片，拖過去或先點片再點格子；拼對小湘就貼一段膠帶。邊的形狀兩片共用一條，合起來剛好
  function tear(seed) { let sd = seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const mk = (flat) => { const p = []; let w = 0; for (let i = 1; i < 16; i++) { w = w * 0.6 + (rnd() - 0.5) * (flat ? 0.017 : 0.052); p.push([i / 16, w]); } return p; };
    const H = {}, V = {}; for (let y = 0; y <= 3; y++) for (let x = 0; x < 3; x++) H[`${y},${x}`] = mk(y % 3 === 0); for (let y = 0; y < 3; y++) for (let x = 0; x <= 3; x++) V[`${y},${x}`] = mk(x % 3 === 0);
    return { rnd, path(x, y, Z) { const P = new Path2D(); P.moveTo(0, 0); const edge = (e, x0, y0, x1, y1, rev) => { const q = rev ? e.toReversed().map(([t, o]) => [1 - t, -o]) : e; for (const [t, o] of q) P.lineTo(x0 + (x1 - x0) * t - (y1 - y0) * o, y0 + (y1 - y0) * t + (x1 - x0) * o); P.lineTo(x1, y1); };
      edge(H[`${y},${x}`], 0, 0, Z, 0); edge(V[`${y},${x + 1}`], Z, 0, Z, Z); edge(H[`${y + 1},${x}`], Z, Z, 0, Z, true); edge(V[`${y},${x}`], 0, Z, 0, 0, true); P.closePath(); return P; } }; }
  const getPic = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  async function puzzle(it) {
    const im = await getPic(`${DIR}keep-${it.id}.webp`); if (!im) { toast('碎片的圖沒有載到，等有網路再拼。'); return false; }
    const d = document.createElement('dialog'); d.className = 'xm-pz'; d.setAttribute('aria-label', `拼起來：${it.name}`);
    d.innerHTML = `<header><div><h2>${esc(it.name)}</h2><p>${esc(it.when)}　<span></span></p></div><button type="button" class="xm-x" data-x aria-label="先不拼">×</button></header><div class="xm-pz__area"><div class="xm-pz__board"></div></div><div class="xm-pz__foot"><div class="xm-pz__say"><i style="background-image:url('${ADULT_ART.夏湘}')"></i><p aria-live="polite"></p></div></div>`;
    document.body.append(d); d.showModal(); const q = (s) => d.querySelector(s); const area = q('.xm-pz__area'); const board = q('.xm-pz__board');
    const W = area.clientWidth; const HH = area.clientHeight; const Z = Math.floor(Math.min((W - 40) / 3, (HH - 32) / 4.5)); const small = Math.min(0.72, (HH - Z * 3 - 48) / 2 / Z, (W - 16) / 5.9 / Z); const M0 = Math.ceil(Z * 0.12); const ox = Math.round((W - Z * 3) / 2); const oy = 20;
    Object.assign(board.style, { left: `${ox - 8}px`, top: `${oy - 8}px`, width: `${Z * 3 + 16}px`, height: `${Z * 3 + 16}px` });
    const T = tear(7 + it.id.length * 131); const cells = Array.from({ length: 9 }, (_, i) => [i % 3, Math.floor(i / 3)]); const order = [...cells.keys()]; for (let i = 8; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const say = (t) => { q('.xm-pz__say p').textContent = t; }; const left = () => { const n = 9 - placed.size; q('header span').textContent = n ? `還差 ${n} 片` : '拼好了'; };
    const placed = new Set(); let hand = -1; let okN = 0; let noN = 0;
    const slots = cells.map(([x, y], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'xm-slot'; b.setAttribute('aria-label', `第 ${y + 1} 排第 ${x + 1} 格`); Object.assign(b.style, { left: `${ox + x * Z}px`, top: `${oy + y * Z}px`, width: `${Z}px`, height: `${Z}px` }); b.addEventListener('click', () => { if (hand >= 0) drop(hand, i); }); area.append(b); return b; });
    const home = (n) => { const row = n < 5 ? 0 : 1; const per = row ? 4 : 5; const gap = W / per; const s = Z * small; return [gap * (row ? n - 5 : n) + gap / 2 - Z / 2, oy + Z * 3 + 22 + row * (s + 8) + s / 2 - Z / 2]; };
    const pieces = cells.map(([x, y], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'xm-piece'; b.dataset.i = i; b.setAttribute('aria-label', `碎片 ${order.indexOf(i) + 1}`); const c = document.createElement('canvas'); const px = Math.min(3, (devicePixelRatio || 1) * 1.2); const S = Z + M0 * 2; c.width = c.height = Math.round(S * px); c.style.width = c.style.height = `${S}px`; c.style.margin = `-${M0}px`;
      const g = c.getContext('2d'); g.scale(px, px); g.translate(M0, M0); const P = T.path(x, y, Z); g.save(); g.shadowColor = 'rgba(60,30,8,.45)'; g.shadowBlur = 5 * px; g.shadowOffsetY = 2 * px; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#fffaf0'; g.stroke(P); g.fill(P); g.restore(); g.save(); g.clip(P); const pad = M0; const k = im.width / (Z * 3); g.drawImage(im, x * Z * k - pad * k, y * Z * k - pad * k, (Z + pad * 2) * k, (Z + pad * 2) * k, -pad, -pad, Z + pad * 2, Z + pad * 2); g.restore();
      Object.assign(b.style, { width: `${Z}px`, height: `${Z}px` }); b.append(c); b.tilt = (T.rnd() - 0.5) * 22; area.append(b); return b; });
    const put = (i, x, y, s, r) => { pieces[i].style.transform = `translate(${x}px, ${y}px) scale(${s}) rotate(${r}deg)`; };
    const back = (i) => { const [x, y] = home(order.indexOf(i)); put(i, x, y, small, pieces[i].tilt); };
    const pick = (i) => { hand = i; pieces.forEach((p, k) => p.classList.toggle('is-hand', k === i)); slots.forEach((s, k) => s.classList.toggle('is-open', i >= 0 && !placed.has(k))); };
    const tape = (x, y, r) => { const t = document.createElement('i'); t.className = 'xm-tape'; Object.assign(t.style, { left: `${x}px`, top: `${y}px`, rotate: `${r}deg` }); area.append(t); };
    let finish; const result = new Promise((r) => { finish = r; });
    function drop(i, slot) {
      if (i !== slot || placed.has(i)) { back(i); pick(-1); say(SAY.no[noN++ % SAY.no.length]); pieces[i].classList.remove('is-no'); void pieces[i].offsetWidth; pieces[i].classList.add('is-no'); return; }
      const [x, y] = cells[i]; put(i, ox + x * Z, oy + y * Z, 1, 0); const p = pieces[i]; p.classList.add('is-in'); p.disabled = true; pick(-1); placed.add(i); slots[i].disabled = true; left();
      const jitter = () => (Math.random() - 0.5) * 16; const j = 0.3 + Math.random() * 0.4; // 跟已經拼好的鄰居貼在一起；旁邊還沒有就貼在底板上
      const sides = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([a, b]) => cells.some(([cx, cy], k) => cx === x + a && cy === y + b && placed.has(k))); const [a, b] = sides[0] || (y === 2 ? [0, 1] : y === 0 ? [0, -1] : x === 0 ? [-1, 0] : [1, 0]);
      tape(ox + (x + (a ? (a + 1) / 2 : j)) * Z, oy + (y + (b ? (b + 1) / 2 : j)) * Z, (b ? 90 : 0) + jitter());
      if (placed.size < 9) { say(placed.size === 8 ? SAY.last : SAY.ok[okN++ % SAY.ok.length]); return; }
      say(SAY.done); d.classList.add('is-done'); q('.xm-pz__foot').insertAdjacentHTML('beforeend', btn('看那一天', 'data-ok')); q('[data-ok]').focus({ preventScroll: true });
    }
    pieces.forEach((p, i) => { back(i); let from = null;
      p.addEventListener('pointerdown', (e) => { if (placed.has(i) || from) return; const r = area.getBoundingClientRect(); from = { id: e.pointerId, x: e.clientX, y: e.clientY, r, moved: false }; p.setPointerCapture(e.pointerId); });
      p.addEventListener('pointermove', (e) => { if (!from || e.pointerId !== from.id) return; if (!from.moved && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 6) return; if (!from.moved) { from.moved = true; pick(i); p.classList.add('is-drag'); } put(i, e.clientX - from.r.left - Z / 2, e.clientY - from.r.top - Z / 2 - (e.pointerType === 'touch' ? Z * 0.35 : 0), 1, 0); });
      const end = (e) => { if (!from || e.pointerId !== from.id) return; const f = from; from = null; p.classList.remove('is-drag'); if (!f.moved) return; p.dragged = true; setTimeout(() => { p.dragged = false; }, 0); const cx = (e.clientX - f.r.left - ox) / Z; const cy = (e.clientY - f.r.top - (e.pointerType === 'touch' ? Z * 0.35 : 0) - oy) / Z; const inX = Math.floor(cx), inY = Math.floor(cy);
        if (e.type === 'pointercancel' || inX < 0 || inX > 2 || inY < 0 || inY > 2) { back(i); pick(-1); return; } drop(i, inY * 3 + inX); };
      p.addEventListener('pointerup', end); p.addEventListener('pointercancel', end); p.addEventListener('click', () => { if (!p.dragged && !placed.has(i)) pick(hand === i ? -1 : i); }); });
    left(); say(SAY.start); d.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) d.close(); if (e.target.closest('[data-ok]')) { finish(true); d.close(); } }); d.addEventListener('close', () => { finish(false); d.remove(); });
    return result;
  }
  async function click(b) { if (b.dataset.memory === 'open') await open(); }
  return { panel, door, click };
}
