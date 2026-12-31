// 夏宅第二季的畫面：「起源」裡的章節表、玩家做事的視窗、拍立得。規則 xia-love-rules.js、內容 xia-love-do.js、劇場 xia-theater.js loveStory。
// 按「接著看」就一路走：劇場 → 玩家做事 → 劇場 → 拍立得，走到這一集結束、或遇到要等一天／要先吃晚餐的事才停。視窗隨時可以關，下次從同一件事開始。
import * as R from './xia-love-rules.js';
import { DO } from './xia-love-do.js';
import { PEOPLE, BROTHERS } from './xia-data.js';
import { parse, loveStory, lovePhoto, loveItem, ADULT_ART } from './xia-theater.js';
import { dayOf, grantWen } from './xia.js';
import { THINGS } from './xia-wen.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const vols = new Map();
const load = async (id) => { if (!vols.has(id)) vols.set(id, (await import(`./xia-love/${id}.js`)).default); return vols.get(id); };
const NAMES = { ...Object.fromEntries(BROTHERS.map((b) => [b, PEOPLE[b].name])) };
const TEST = () => Boolean(globalThis.__SIANG_TEST__);
const HEAD = { 杜今朝: [53, 18], 程不言: [50, 18], 徐汀云: [51, 18], 游未遲: [48, 16], 林晏洄: [50, 19], 簡牧陽: [49, 17], 夏湘: [51, 28], 聞止水: [51, 19] }; // 臉在立繪的哪裡（%），圓頭像用
const face = (name) => { const [x, y] = HEAD[name]; const z = 2.7; const at = (v) => Math.max(0, Math.min(100, (v * z - 50) / (z - 1))).toFixed(1); return `<i class="xl-face" style="background-image:url('${ADULT_ART[name]}');background-position:${at(x)}% ${at(y)}%"></i>`; };
const itemHtml = (k) => `<img class="xl-thing" src="${loveItem(k)}" alt="">`;
const lineHtml = (l) => { if (l.startsWith('圖：')) return itemHtml(l.slice(2)); const p = parse(l); if (!p.name) return `<p class="xl-tell">${esc(p.text)}</p>`;
  const a = ADULT_ART[p.name]; return `<p class="xl-say">${a ? face(p.name) : ''}<span><b>${esc(p.name)}</b>${esc(p.text)}</span></p>`; };
const btn = (t, attrs = '', cls = '') => `<button type="button" class="xl-btn${cls ? ` ${cls}` : ''}" ${attrs}>${t}</button>`;

export function createLove({ view, save, play, toast, render, goTable, now }) {
  const today = () => dayOf(now()); const L = () => view().love || R.ensureLove(null);
  const write = (fn) => save((st) => { const x = st.xia; x.love = R.ensureLove(x.love); fn(x.love, x); return { ok: true }; });
  let going = false;
  if (R.loveOn() && !document.getElementById('xl-css')) document.head.insertAdjacentHTML('beforeend', '<link id="xl-css" rel="stylesheet" href="css/xia-love.css">'); // 還沒開的人不用載

  // ── 起源分頁：章節表 ──
  function panel(s) {
    if (!R.loveReady(s)) return ''; const l = s.love || R.ensureLove(null); const at = R.volIndex(l); const v = R.VOLS[at];
    const rows = R.VOLS.slice(0, at + 1).map((x, i) => { const seen = i < at; return `<li class="${seen ? 'is-seen' : i === at ? 'is-next' : ''}"><b>${x.no}${x.part ? `（${x.part}）` : ''}</b><span>${esc(x.title)}</span>${seen ? `<button type="button" class="xia-text" data-love="replay" data-vol="${x.id}">重看</button>` : ''}</li>`; }).join('');
    const wait = l.at && v ? waitText(l) : '';
    return `<section class="xia-panel xl-panel"><h2>第二季 <span>${Math.min(at, R.VOLS.length)}／${R.VOLS.length}</span></h2><p class="xia-note">《${R.LOVE_TITLE}》　小湘二十六歲，看到了一張照片。</p>
      ${v ? `<button type="button" class="xia-primary" data-love="go">${l.at ? '接著看' : '翻開第二季'}</button>${wait ? `<p class="xia-note">${wait}</p>` : ''}` : '<p class="xia-note">第二季看完了。第三季《第七席》，就從那鍋湯開始。</p>'}
      <ol class="xia-chapters">${rows}</ol>${at < R.VOLS.length - 1 ? `<p class="xia-note">後面還有 ${R.VOLS.length - 1 - at} 集。</p>` : ''}
      ${TEST() ? `<details class="xl-peek"><summary>直接看（測試服才有）</summary><div><button type="button" class="xia-text" data-love="wen">直接到全部看完：聞家、聞止水的卡、第八張椅子</button>${R.VOLS.map((x) => `<button type="button" class="xia-text" data-love="jump" data-vol="${x.id}">從${x.no}${x.part}開始</button>`).join('')}${Object.keys(DO).map((k) => `<button type="button" class="xia-text" data-love="try" data-do="${k}">${esc(DO[k].title)}</button>`).join('')}</div></details>` : ''}</section>`;
  }
  function waitText(l) {
    const k = l.at.split('/')[1]; if (k === 'duel' && !R.duelLeft(l, today())) return `今天談完兩場了，明天再談。（${l.duel.n}／${R.DUELS}）`;
    if (k === 'claw' && l.claw.n < R.CLAW_DAYS && !R.clawReady(l, today())) return `今天的十塊投完了，明天再來。（${l.claw.n}／${R.CLAW_DAYS} 天）`;
    const m = DO[k]?.meal; return m && !fed(m) ? mealText(m) : '';
  }
  const need = (m) => (m === 'all' ? BROTHERS : [m]);
  const fed = (m) => { const s = view(); return need(m).every((w) => R.ateWith({ ...s, love: s.love || R.ensureLove(null) }, w)); };
  const mealText = (m) => (m === 'all' ? '到「餐桌」把六個哥哥都叫回家，一起吃一頓晚餐。' : `先跟${NAMES[m]}一起吃一頓晚餐，他才肯說。`);
  // 相簿分頁：拿到的拍立得
  function album(s) {
    if (!R.loveReady(s) || !s.love) return ''; const got = Object.keys(s.love.photos).length;
    return `<section class="xia-panel"><h2>拍立得 <span>${got}／${R.PHOTOS}</span></h2>${got ? '' : '<p class="xia-note">第二季每看完一章，就會多一張。</p>'}<div class="xl-pols">${Array.from({ length: R.PHOTOS }, (_, i) => { const on = s.love.photos[i]; const n = i === 0 ? '序章' : i === 9 ? '尾聲' : `第${'一二三四五六七八'[i - 1]}章`;
      return on ? `<button type="button" class="xl-pol" data-love="photo" data-n="${i}"><i style="${picStyle(i)}"></i><small>${n}</small></button>` : `<span class="xl-pol is-empty"><i></i><small>${n}</small></span>`; }).join('')}</div></section>`;
  }
  const picStyle = (n) => (lovePhoto(n) ? `background-image:url('${new URL(lovePhoto(n), document.baseURI).href}')` : '');

  // ── 視窗 ──
  let dlg = null; let finish = null;
  function open(title, sub = '') {
    if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'xl'; document.body.append(dlg); dlg.addEventListener('close', () => { const f = finish; finish = null; f?.(false); }); dlg.addEventListener('click', (e) => { if (e.target.closest('[data-x]')) dlg.close(); }); }
    dlg.setAttribute('aria-label', title);
    dlg.innerHTML = `<div class="xl-card" tabindex="-1" autofocus><header><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div><button type="button" class="xl-x" data-x aria-label="先關掉">×</button></header><div class="xl-body"></div></div>`;
    if (!dlg.open) dlg.showModal(); return dlg.querySelector('.xl-body');
  }
  // 一段一段做。回傳 true＝做完了；中途關掉＝false（下次重來這件事）
  async function runDo(key, preview = false) {
    const d = DO[key]; if (!d) return true;
    if (d.meal && !preview && !fed(d.meal)) { const ok = await gate(d); if (!ok) return false; }
    const ctx = { look: 0, prep: new Set(L().prep), key, preview };
    const box = open(d.title, d.sub);
    const ok = await new Promise((res) => { finish = res; (async () => {
      for (const [i, p] of d.parts.entries()) { const last = i === d.parts.length - 1; const r = await part(p, box, ctx, last ? p.done || d.end || (p.k === 'say' ? '好' : '') : p.done || ''); if (r === false) { finish = null; dlg.close(); res(false); return; } if (!dlg.open) return; }
      finish = null; dlg.close(); res(true);
    })(); });
    if (ok && !preview) await write((l) => { l.look += ctx.look; l.prep = [...ctx.prep]; });
    return ok;
  }
  // 要先一起吃晚餐
  const gate = (d) => new Promise((res) => {
    const box = open(d.title); finish = res; const m = d.meal;
    box.innerHTML = `<div class="xl-lines">${lineHtml(mealText(m))}</div><div class="xl-eat">${need(m).map((w) => { const on = fed(w); return `<span class="${on ? 'is-on' : ''}"><img src="${ADULT_ART[NAMES[w]]}" alt=""><small>${NAMES[w]}${on ? '　吃過了' : ''}</small></span>`; }).join('')}</div><div class="xl-foot">${btn('去餐桌', 'data-go')}${TEST() ? btn('當作吃過了（測試服）', 'data-skip', 'is-sub') : ''}</div>`;
    box.querySelector('[data-go]').onclick = () => { finish = null; dlg.close(); res(false); goTable(); };
    if (TEST()) box.querySelector('[data-skip]').onclick = () => { finish = null; res(true); };
  });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms * (globalThis.__xlSpeed || 1))); // 測試會調快
  const onTap = (n, fn) => { n.addEventListener('click', fn); };
  // 畫一段：上面說明、中間東西、下面反應；nextBtn 等玩家按
  function lay(box, ask, mid = '') { box.innerHTML = `${ask ? `<p class="xl-ask">${ask}</p>` : ''}${mid}<div class="xl-lines" aria-live="polite"></div><div class="xl-foot"></div>`; box.scrollTop = 0; return { out: box.querySelector('.xl-lines'), foot: box.querySelector('.xl-foot'), q: (s) => box.querySelector(s), all: (s) => [...box.querySelectorAll(s)] }; }
  const tell = (v, lines) => { v.out.innerHTML = lines.map(lineHtml).join(''); v.out.scrollIntoView?.({ block: 'nearest' }); };
  const next = (v, text = '繼續') => new Promise((r) => { v.foot.innerHTML = btn(esc(text)); const b = v.foot.firstElementChild; onTap(b, r); b.scrollIntoView?.({ block: 'nearest' }); });

  async function part(p, box, ctx, end) { return GAMES[p.k](p, box, ctx, end || undefined); }
  const GAMES = {
    async say(p, box, ctx, end) { const v = lay(box, ''); tell(v, p.lines); await next(v, end); },
    // 點一點
    tap(p, box, ctx, end) { return new Promise((res) => {
      const seen = new Set(); const goal = p.need || p.items.length;
      const v = lay(box, esc(p.ask), `<div class="xl-tap${p.pic ? ` is-${p.pic}` : ''}${p.strike ? ' is-strike' : ''}">${p.items.map(([t, , who], i) => btn(`${who ? face(NAMES[who]) : ''}<span>${esc(t)}</span>`, `data-i="${i}"`, 'is-item')).join('')}</div>`);
      const sync = () => v.all('[data-i]').forEach((b, i) => { b.classList.toggle('is-seen', seen.has(i)); b.disabled = Boolean(p.order && i > seen.size); });
      sync(); v.all('[data-i]').forEach((b, i) => onTap(b, () => { seen.add(i); sync(); tell(v, p.items[i][1]); if (seen.size >= goal && !v.foot.childElementCount) void next(v, end || p.done).then(res); }));
    }); },
    // 選一個
    ask(p, box, ctx, end) { return new Promise((res) => {
      const opts = p.opts.filter((o) => !o.prep || ctx.prep.has(o.prep)); const must = opts.some((o) => o.ok);
      const v = lay(box, esc(p.q), `${p.note ? `<div class="xl-paper">${p.note.map((t) => `<p>${esc(t)}</p>`).join('')}</div>` : ''}<div class="xl-opts${p.small ? ' is-small' : ''}">${opts.map((o, i) => btn(`<span>${esc(o.t)}${o.prep ? `<small>${NAMES[o.prep]}準備的</small>` : ''}</span>`, `data-i="${i}"`, 'is-item')).join('')}</div>`);
      let done = false; v.all('[data-i]').forEach((b, i) => onTap(b, () => { if (done) return; const o = opts[i]; b.classList.add('is-seen'); tell(v, o.say);
        if (must && !o.ok) { b.disabled = true; return; }
        done = true; v.all('[data-i]').forEach((n) => { n.disabled = n !== b; }); if (o.look) { ctx.look += o.look; v.out.insertAdjacentHTML('beforeend', `<p class="xl-look">🖋 她看了小湘 +${o.look} 次</p>`); } void next(v, end).then(res); }));
    }); },
    // 找哥哥準備：各要先一起吃一頓晚餐，至少一位
    prep(p, box, ctx, end) { return new Promise((res) => {
      const v = lay(box, esc(p.ask), `<div class="xl-tap">${p.items.map(([w]) => { const ok = ctx.preview || ctx.prep.has(w) || fed(w); return btn(`${face(NAMES[w])}<span>${NAMES[w]}<small>${ctx.prep.has(w) ? '準備好了' : ok ? '吃過晚餐了' : '還沒一起吃晚餐'}</small></span>`, `data-w="${w}"`, `is-item${ctx.prep.has(w) ? ' is-seen' : ''}`); }).join('')}</div>`);
      const foot = () => { if (v.foot.childElementCount) return; if (ctx.prep.size) { void next(v, end || p.done).then(res); v.foot.insertAdjacentHTML('beforeend', btn('先去餐桌', 'data-go', 'is-sub')); } else v.foot.innerHTML = btn('去餐桌', 'data-go') + (TEST() ? btn('當作吃過了（測試服）', 'data-skip', 'is-sub') : '');
        onTap(v.foot.querySelector('[data-go]'), () => { res(false); goTable(); }); const k = v.foot.querySelector('[data-skip]'); if (k) onTap(k, () => { skip = true; tell(v, ['好，三位都當作吃過了。']); v.foot.innerHTML = ''; }); };
      let skip = false; foot();
      v.all('[data-w]').forEach((b) => onTap(b, async () => { const w = b.dataset.w; if (!ctx.preview && !skip && !ctx.prep.has(w) && !fed(w)) { tell(v, [mealText(w)]); return; }
        ctx.prep.add(w); b.classList.add('is-seen'); b.querySelector('small').textContent = '準備好了'; tell(v, p.items.find(([k]) => k === w)[1]); if (!ctx.preview) await write((l) => { l.prep = [...ctx.prep]; }); v.foot.innerHTML = ''; foot(); }));
    }); },
    // 配對：先拿左邊的，再點要放的地方
    match(p, box, ctx, end) { return new Promise((res) => {
      let hand = 0; const done = new Set();
      const v = lay(box, esc(p.ask), `<div class="xl-hand"></div><div class="xl-opts">${p.spots.map(([k, t]) => btn(`<span>${esc(t)}</span><em></em>`, `data-s="${k}"`, 'is-item')).join('')}</div>`);
      const draw = () => { v.q('.xl-hand').innerHTML = p.cards.map(([t], i) => (done.has(i) ? '' : btn(esc(t), `data-c="${i}" aria-pressed="${i === hand}"`, 'is-card'))).join('') || '<small>都放好了</small>'; v.all('[data-c]').forEach((b) => onTap(b, () => { hand = Number(b.dataset.c); draw(); })); };
      draw(); v.all('[data-s]').forEach((b) => onTap(b, () => { if (done.size === p.cards.length) return; const c = p.cards[hand];
        if (c[1] !== b.dataset.s) { tell(v, [p.wrong?.[b.dataset.s] || p.no]); b.classList.remove('is-no'); void b.offsetWidth; b.classList.add('is-no'); return; }
        done.add(hand); b.classList.add('is-seen'); b.querySelector('em').textContent += `${b.querySelector('em').textContent ? '、' : ''}${c[0]}`; tell(v, [c[2]]); hand = p.cards.findIndex((_, i) => !done.has(i)); draw(); if (done.size === p.cards.length) void next(v, end).then(res); }));
    }); },
    // 拖時間
    clock(p, box, ctx, end) { return new Promise((res) => {
      let t = p.from; const hm = (m) => `${Math.floor(m / 60) - 12}:${String(m % 60).padStart(2, '0')}`;
      const v = lay(box, esc(p.ask), `<p class="xl-clock">下午 <b>${hm(t)}</b></p><div class="xl-opts">${p.opts.map(([n], i) => btn(esc(n), `data-i="${i}"`, 'is-item')).join('')}</div>`);
      v.all('[data-i]').forEach((b, i) => onTap(b, () => { const o = p.opts[i]; b.disabled = true; b.classList.add('is-seen'); t += o[1]; v.q('.xl-clock b').textContent = hm(t); tell(v, [o[2], `待了 ${o[1]} 分鐘。`]); if (t >= p.to && !v.foot.childElementCount) { v.all('[data-i]').forEach((n) => { n.disabled = true; }); void next(v, end).then(res); } }));
    }); },
    async look(p, box) { const n = L().look + 12; const v = lay(box, '', `<p class="xl-count"><small>她今天看了小湘</small><b>${n}</b><small>次</small></p>`); await next(v, '這樣算多嗎？'); tell(v, p.lines); await next(v, '好'); },
    // 封蠟：滴三滴、蓋章；想偷看也可以點
    wax(p, box) { return new Promise((res) => { let n = 0; let peek = 0;
      const v = lay(box, '滴三滴蠟，再蓋上他的印章。', `<button type="button" class="xl-env" aria-label="信封"><i data-n="0"></i></button><div class="xl-opts">${btn('滴一滴蠟', 'data-d', 'is-item')}</div>`);
      onTap(v.q('.xl-env'), () => { if (n > 3) return; tell(v, [p.peek[Math.min(peek++, p.peek.length - 1)]]); });
      onTap(v.q('[data-d]'), (e) => { n += 1; v.q('.xl-env i').dataset.n = n; if (n === 3) e.currentTarget.textContent = '蓋章'; if (n > 3) { e.currentTarget.disabled = true; tell(v, ['印章拿起來，是一個「林」字。', '林晏洄：「謝謝。這樣就看不到裡面了。」']); void next(v, '好').then(res); } });
    }); },
    // 偷外套：先看一眼走廊，燈關掉以後一排一排踩。每排三格只有一格是地毯
    sneak(p, box) { return new Promise((res) => {
      const rows = Array.from({ length: 5 }, () => { const a = ['rug', 'wood', 'dino']; for (let i = 2; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; });
      const ICON = { rug: ['🟥', '地毯'], wood: ['🪵', '會叫的木板'], dino: ['🦖', '恐龍玩具'] }; let at = 0; let lit = true; let lock = false;
      const v = lay(box, '先記住地毯在哪裡，關燈以後從下面一排一排往上走。', '<div class="xl-hall"></div>');
      const draw = () => { v.q('.xl-hall').innerHTML = `<p>🧥 小湘的房間</p>${rows.map((r, y) => `<div>${r.map((k, i) => `<button type="button" data-y="${y}" data-i="${i}" ${y !== at || lit ? 'disabled' : ''} class="${y < at && k === 'rug' ? 'is-on' : ''}${y === at && !lit ? ' is-now' : ''}" aria-label="第 ${y + 1} 排第 ${i + 1} 格">${lit || (y < at && k === 'rug') ? ICON[k][0] : ''}</button>`).join('')}</div>`).reverse().join('')}<p>🥷 游未遲</p>`;
        v.all('[data-y]').forEach((b) => onTap(b, () => { if (lock || lit) return; const k = rows[at][Number(b.dataset.i)];
          if (k === 'rug') { at += 1; tell(v, ['地毯。沒有聲音。']); draw(); if (at === rows.length) { v.foot.innerHTML = ''; void next(v, '拿外套').then(res); } return; }
          if (k === 'wood') { at = Math.max(0, at - 1); tell(v, ['嘎。小湘翻了一個身，說夢話。', '夏湘：「排骨是我的……」', '退回一格。']); draw(); return; }
          lock = true; b.textContent = '🦖'; tell(v, ['「吼！」恐龍叫了。游未遲抱著它坐在地上，等三秒。']); setTimeout(() => { lock = false; draw(); }, 3000); })); };
      draw(); v.foot.innerHTML = btn('記住了，關燈'); onTap(v.foot.firstElementChild, () => { lit = false; draw(); v.foot.innerHTML = btn('再看一眼', '', 'is-sub'); onTap(v.foot.firstElementChild, () => { lit = true; draw(); setTimeout(() => { if (at < rows.length) { lit = false; draw(); } }, 1500); }); });
    }); },
    // 擋拳：照亮的方向擋，越來越快；最後一定輸，擋越多他笑越大聲
    async guard(p, box) {
      const DIR = [['up', '↑', '上'], ['left', '←', '左'], ['right', '→', '右'], ['down', '↓', '下']];
      const v = lay(box, '她出一拳，就往亮起來的方向擋。', `<p class="xl-fist" aria-live="assertive">準備</p><div class="xl-pad">${DIR.map(([k, t, n]) => `<button type="button" data-k="${k}" class="is-${k}" aria-label="擋${n}">${t}</button>`).join('')}</div>`);
      let want = ''; let hit = null; v.all('[data-k]').forEach((b) => onTap(b, () => { if (want) hit?.(b.dataset.k === want); }));
      await next(v, '來吧'); v.foot.innerHTML = ''; let good = 0; let cheer = false;
      for (let i = 0; i < 16 && dlg.open; i++) { await wait(260); const [k, t] = DIR[Math.floor(Math.random() * 4)]; want = k; const f = v.q('.xl-fist'); f.textContent = t; f.className = 'xl-fist is-go'; v.all('[data-k]').forEach((b) => b.classList.toggle('is-lit', b.dataset.k === k));
        const ok = await Promise.race([new Promise((r) => { hit = r; }), wait(Math.max(420, 1500 - i * 80)).then(() => false)]); want = ''; good += ok ? 1 : 0; f.className = `xl-fist ${ok ? 'is-ok' : 'is-bad'}`; v.all('[data-k]').forEach((b) => b.classList.remove('is-lit'));
        if (good === 10 && !cheer) { cheer = true; tell(v, ['游未遲：「讚！再來！」']); } }
      if (!dlg.open) return; v.q('.xl-fist').textContent = `擋住 ${good} 下`; tell(v, ['第十七下沒有看到。他躺在地上，大笑了起來。', `游未遲：「${'哈'.repeat(3 + good)}！」`]); await next(v, '好');
    },
    // 倒酒：按住往上升，到線就放開
    async pour(p, box) {
      const v = lay(box, '', '<div class="xl-jar"><p></p><div class="xl-cup"><i></i><b></b></div></div>'); const cup = v.q('.xl-cup i'); const TOTAL = 6;
      for (let n = 0; n < TOTAL && dlg.open; n++) { const his = n % 2 === 0; v.q('.xl-jar p').textContent = `第 ${Math.floor(n / 2) + 1} 扇門・${his ? '給他的' : '大哥的'}`; cup.style.height = '0%'; v.foot.innerHTML = btn('按住倒酒', '', 'is-hold'); const b = v.foot.firstElementChild;
        const h = await new Promise((r) => { let t0 = 0; let raf = 0; let y = 0; const step = (t) => { t0 ||= t; y = Math.min(100, (t - t0) / 16); cup.style.height = `${y}%`; if (y < 100) raf = requestAnimationFrame(step); else stop(); };
          let over = false; const stop = () => { if (over || !t0) return; over = true; cancelAnimationFrame(raf); r(y); }; const start = (e) => { if (e.repeat || t0) return; e.preventDefault(); raf = requestAnimationFrame(step); };
          b.addEventListener('pointerdown', start); b.addEventListener('pointerup', stop); b.addEventListener('pointercancel', stop); b.addEventListener('pointerleave', stop); b.addEventListener('contextmenu', (e) => e.preventDefault()); b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') start(e); }); b.addEventListener('keyup', stop); });
        if (h < 62) { tell(v, ['他把杯子推回來。', '杜今朝：「喜酒要滿。」']); n -= 1; } else if (h > 86) tell(v, ['滿出來了。', '杜今朝：「沒關係，再來一杯。」', '他自己把那杯喝掉了。']); else tell(v, [his ? '剛剛好。那個人雙手把杯子接過去。' : '剛剛好。大哥碰了一下杯子，喝掉了。']);
        await next(v, n < TOTAL - 1 ? '再倒' : '繼續'); }
      if (!dlg.open) return; v.q('.xl-jar').remove(); tell(v, ['倒到第八個人，罈子裡不太夠了。你偷偷少倒了大哥的那一杯，他假裝沒有看到。', '最後真的剩下兩杯。', '第四扇門裡沒有人。那個人自己先到了酒窖。']); await next(v, '去酒窖');
    },
    // 零點五秒：看她的筷子停下來就點
    async half(p, box) {
      const v = lay(box, '看到她的筷子停下來，就點一下。', '<p class="xl-dish"></p><div class="xl-chop" aria-hidden="true"><i>🥢</i></div>');
      for (let i = 0; i < p.dishes.length && dlg.open; i++) { const [name, note, line, bad] = p.dishes[i]; v.q('.xl-dish').textContent = name; v.out.innerHTML = ''; const c = v.q('.xl-chop'); c.className = 'xl-chop'; void c.offsetWidth; c.className = `xl-chop is-eat${bad ? ' is-stop' : ''}`; v.foot.innerHTML = btn('她停了！'); let hit = 0; const t0 = performance.now(); onTap(v.foot.firstElementChild, () => { hit ||= performance.now() - t0; });
        await wait(2600); if (!dlg.open) return; const saw = hit > (bad ? 1000 * (globalThis.__xlSpeed || 1) : 0);
        tell(v, [`聞止水：${line}`, note, ...(bad ? (saw ? ['小湘用手肘撞了你一下。她也看到了。'] : ['你眨了一下眼睛，沒有看到。小湘說，再一口。']) : hit ? ['夏湘：「沒有啦，那個不算停。」'] : [])]);
        if (bad && !saw) { await next(v, '再看一口'); i -= 1; } else await next(v, '下一道'); }
    },
    async grade(p, box) {
      let n = 0; const v = lay(box, '拿起小湘的紅筆，五個答案一個一個打勾。', `<div class="xl-paper is-exam">${p.items.map((t, i) => `<button type="button" data-i="${i}"><span>${esc(t)}</span><em></em></button>`).join('')}<p class="xl-score"></p></div>`);
      await new Promise((r) => v.all('[data-i]').forEach((b) => onTap(b, () => { if (b.classList.contains('is-ok')) return; b.classList.add('is-ok'); b.querySelector('em').textContent = '✓'; n += 1; if (n === p.items.length) r(); })));
      const score = await new Promise((r) => { v.foot.innerHTML = `<p class="xl-ask">最上面空了一格。你要打幾分？</p><div class="xl-opts is-small">${[60, 85, 99, 100].map((k) => btn(k, `data-p="${k}"`, 'is-item')).join('')}</div>`; v.all('[data-p]').forEach((b) => onTap(b, () => r(Number(b.dataset.p)))); });
      v.q('.xl-score').innerHTML = score === 100 ? '100' : `<s>${score}</s> 100`; tell(v, [score === 100 ? '小湘在旁邊又畫了三個驚嘆號。' : '小湘把紅筆拿過去，改成一百，又畫了三個驚嘆號。']); await next(v, '好');
    },
    // 起重機：前三次都對不準，第四次扣住
    async crane(p, box) {
      const v = lay(box, '推搖桿，把爪子對準貨櫃的角。', '<div class="xl-crane"><b></b><i></i></div>'); const MISS = ['夏湘：「老婆妳看，海好黑喔。」', '夏湘：「這個可以玩幾次呀？」', '夏湘：「我可以按一下那個紅色的嗎？」\n聞止水：「不可以。」']; let i = 0;
      while (dlg.open) { v.foot.innerHTML = btn('放下去'); const c = v.q('.xl-crane'); c.className = `xl-crane is-run${i > 2 ? ' is-slow' : ''}`; await new Promise((r) => onTap(v.foot.firstElementChild, r)); c.classList.add('is-hold');
        if (i > 2) { c.classList.add('is-ok'); tell(v, ['咔的一聲，四個角都扣住了。']); await next(v, '吊起來'); return; }
        tell(v, [...MISS[i].split('\n'), '歪掉了，沒有對準。']); i += 1; await next(v, `再一次（${i}／3）`); }
    },
    // 夾娃娃：一天投五個十塊，投完看隔壁今天怎麼了；投滿十天夾到
    async claw(p, box, ctx) {
      for (;;) { const l = ctx.preview ? { claw: { n: ctx.n || 0, date: '' } } : L(); const n = l.claw.n;
        const v = lay(box, '', `<div class="xl-claw"><div class="xl-claw__glass"><i>🪝</i><b>${itemHtml('dino2')}</b></div><p>已經投了 <b>${n * R.CLAW_COINS * 10}</b> 元　第 ${Math.min(n + 1, R.CLAW_DAYS)}／${R.CLAW_DAYS} 天</p></div>`);
        if (n >= R.CLAW_DAYS) return true;
        if (!ctx.preview && !R.clawReady(l, today())) { tell(v, ['今天的十塊投完了。', `隔壁：${p.days[n - 1][1].split('\n')[0]}`]); const k = await new Promise((r) => { v.foot.innerHTML = btn('明天再來', 'data-a="0"') + (TEST() ? btn('變成明天（測試服）', 'data-a="1"', 'is-sub') : ''); v.all('[data-a]').forEach((b) => onTap(b, () => r(b.dataset.a === '1'))); }); if (!k) return false; await write((x) => { x.claw.date = ''; }); continue; }
        for (let c = 1; c <= R.CLAW_COINS && dlg.open; c++) { const win = n === R.CLAW_DAYS - 1 && c === R.CLAW_COINS; await next(v, `投十塊（${c}／${R.CLAW_COINS}）`); v.foot.innerHTML = ''; const g = v.q('.xl-claw__glass'); g.className = 'xl-claw__glass'; void g.offsetWidth; g.className = `xl-claw__glass ${win ? 'is-win' : 'is-drop'}`; await wait(1500); tell(v, [win ? '爪子抓住了牠的背，一路晃到洞口，沒有掉。' : ['碰到頭，滑下來了。', '抓起來了，又掉了。', '抓到旁邊的空氣。', '離洞口好近。', '牠翻了一個身，還是坐在那裡。'][(n + c) % 5]]); }
        if (!dlg.open) return false; if (ctx.preview) ctx.n = n + 1; else await write((x) => { R.clawDone(x, today()); });
        await next(v, '轉頭看隔壁'); const [d, t, thing] = p.days[n]; v.q('.xl-claw').remove(); const [a, b] = t.split('\n'); v.out.innerHTML = `<p class="xl-day">她們的${esc(d)}</p>${[...(thing ? [`圖：${thing}`] : []), a, ...(b ? [`陸景舟：${b}`] : [])].map(lineHtml).join('')}`; await next(v, '好');
        if (n + 1 >= R.CLAW_DAYS) { tell(v, ['圖：dino2', '你夾到恐龍了。縫得比較正的那一隻。', '隔壁，是第四十四天。']); await next(v, '帶牠回家'); return true; } }
    },
    // 七次交手：一天兩場
    async duel(p, box, ctx) {
      for (;;) { const l = ctx.preview ? { duel: { n: ctx.n || 0, date: '', today: 0 } } : L(); const n = l.duel.n; if (n >= R.DUELS) return true;
        if (!ctx.preview && !R.duelLeft(l, today())) { const v = lay(box, ''); tell(v, ['今天談完兩場了。', '陸景舟：「明天早上十點。家主已經在會議室了。」']); const k = await new Promise((r) => { v.foot.innerHTML = btn('明天再談', 'data-a="0"') + (TEST() ? btn('變成明天（測試服）', 'data-a="1"', 'is-sub') : ''); v.all('[data-a]').forEach((b) => onTap(b, () => r(b.dataset.a === '1'))); }); if (!k) return false; await write((x) => { x.duel.date = ''; }); continue; }
        const r = p.rounds[n]; const o = await new Promise((res) => { const v = lay(box, `<small>第 ${'一二三四五六七'[n]} 場・${esc(r.on)}</small>${esc(r.ask || '陸景舟在布置會議室。挑一樣，用來對付小湘的弱點。')}`, `<div class="xl-opts">${r.opts.map(([t], i) => btn(esc(t), `data-i="${i}"`, 'is-item')).join('')}</div>`); v.all('[data-i]').forEach((b, i) => onTap(b, () => res(r.opts[i]))); });
        const v = lay(box, `<small>第 ${'一二三四五六七'[n]} 場・${esc(r.on)}</small>`); tell(v, o[1]); await next(v, '翻開帳冊');
        v.out.innerHTML = `<div class="xl-paper is-book">${(o[2] || r.book).filter(Boolean).map((t) => `<p>${esc(t.replace('{x}', o[0]))}</p>`).join('')}</div><p class="xl-tell">${n === R.DUELS - 1 ? '這一場還沒有分出來。' : `這一場，${r.win}贏。`}</p>`;
        if (ctx.preview) ctx.n = n + 1; else await write((x) => { R.duelDone(x, today()); }); await next(v, n === R.DUELS - 1 ? '去看第七場' : '下一場'); }
    },
    // 白相簿：把這一季的拍立得貼進去（漏收的在這裡補）
    photos(p, box) { return new Promise((res) => { const done = new Set();
      const v = lay(box, esc(p.ask), `<div class="xl-pols is-pick">${p.items.map((_, i) => `<button type="button" class="xl-pol" data-i="${i}"><i style="${picStyle(i)}"></i><small>${i ? `第${'一二三四五六七'[i - 1]}章` : '序章'}</small></button>`).join('')}</div>`);
      v.all('[data-i]').forEach((b, i) => onTap(b, () => { done.add(i); b.classList.add('is-in'); tell(v, p.items[i]); if (done.size === p.items.length && !v.foot.childElementCount) void next(v, '都貼好了').then(async () => { await write((l) => { for (let k = 0; k < p.items.length; k++) l.photos[k] ||= now().toISOString(); }); res(); }); }));
    }); },
  };

  // 背面的字：誰寫的就用誰的筆跡（字型 css/xia-love.css，改字要重跑 hand-fonts.py）；最後一張是八個人的簽名
  const HANDS = { 夏湘: 'xiang', 聞止水: 'wen', 杜今朝: 'du', 程不言: 'cheng', 徐汀云: 'xu', 游未遲: 'you', 林晏洄: 'lin', 簡牧陽: 'jian', 陸景舟: 'lu' };
  const SIGNED = ['杜今朝', '程不言', '徐汀云', '游未遲', '林晏洄', '簡牧陽', '聞止水', '夏湘'];
  const backOf = (step) => step.by ? `<span class="xl-photo__b xl-hand-${HANDS[step.by]}"><em>${esc(step.back).replace(/去看(?=漂亮)|，這張|，(?=我也)/, '$&\n')}</em><small>${esc(step.by)}</small></span>`
    : `<span class="xl-photo__b is-signed" role="img" aria-label="${esc(step.back)}">${SIGNED.map((n) => `<b class="xl-hand-${HANDS[n]}">${n}</b>`).join('')}<em class="xl-hand-xiang">這個是你！！</em><svg viewBox="0 0 60 40" aria-hidden="true"><path d="M56 8C40 4 22 12 9 31M8 17l0 15 14-3"/></svg></span>`;

  // ── 拍立得 ── 一開始是白的，搖一搖才出來；點一下翻到背面
  async function showPhoto(step, fresh) {
    const n = step.photo; const name = n === 0 ? '序章' : n === 9 ? '尾聲' : `第${'一二三四五六七八'[n - 1]}章`; const box = open(`拍立得・${name}`);
    const src = lovePhoto(n); const v = lay(box, '', `<button type="button" class="xl-photo${fresh ? ' is-white' : ''}" aria-label="拍立得，點一下翻面"><span class="xl-photo__f"><i style="${picStyle(n)}">${src ? '' : `<em>${esc(step.show)}</em>`}</i>${n === 1 ? `<small>她看了小湘 ${L().look + 12} 次</small>` : ''}</span>${backOf(step)}</button>`);
    const card = v.q('.xl-photo'); await new Promise((res) => { finish = res; let shake = fresh ? 3 : 0;
      const hint = () => { v.foot.innerHTML = shake ? btn(`搖一搖`, 'data-k') : `<p class="xl-ask">點照片可以翻面</p>${btn(fresh ? '收進相簿' : '好', 'data-ok')}`; const k = v.foot.querySelector('[data-k]'); if (k) onTap(k, () => { shake -= 1; card.style.setProperty('--w', shake / 3); card.classList.remove('is-shake'); void card.offsetWidth; card.classList.add('is-shake'); if (!shake) card.classList.remove('is-white'); hint(); }); const o = v.foot.querySelector('[data-ok]'); if (o) onTap(o, () => dlg.close()); };
      onTap(card, () => { if (!shake) card.classList.toggle('is-back'); }); hint(); });
  }

  // 看完一集多了什麼：婚禮＝聞止水的卡、第八張椅子、聞家；第七、八章＝她的東西搬進聞家
  async function gift(id) {
    if (id === '6b') { const t = await save((st) => ({ r: grantWen(st, now()) })); render(); return `${t?.result?.r ? '聞止水的卡片進了圖鑑。' : ''}餐桌多了第八張椅子，點房間左上房子的名字，可以去聞家。`; }
    const got = Object.values(THINGS).filter((t) => t[1] === id).map((t) => t[0]); return got.length ? `聞家多了${got.join('、')}。` : '';
  }

  // ── 一路走 ──
  async function go() {
    if (going) return; going = true;
    try { for (;;) {
      const l = L(); const v = R.volOf(l); if (!v) return; const vol = await load(v.id); const i = l.at ? R.stepIndex(vol, l) : 0; const st = vol.steps[i]; const day = today();
      if (!l.at || l.at !== `${vol.id}/${st.id}`) await write((x) => { R.moveTo(x, `${vol.id}/${st.id}`, day); });
      let j = i;
      if (st.lines) { while (vol.steps[j + 1]?.lines) j += 1; await play(loveStory(vol, vol.steps.slice(i, j + 1), L().prep)); }
      else if (st.do) { if (!(await runDo(st.do))) return; }
      else { await write((x) => { x.photos[st.photo] ||= now().toISOString(); }); await showPhoto(st, true); }
      const at = R.nextAt(vol, j); if (!(await write((x) => { R.moveTo(x, at, today()); }))) return; render();
      if (j === vol.steps.length - 1) { const n = R.volOf(L()); toast(await gift(vol.id) || (n ? `${vol.no}${vol.part ? `（${vol.part}）` : ''}看完了。` : '第二季看完了。')); return; }
    } } catch (e) { if (navigator.onLine === false || /import|fetch|load/i.test(String(e?.message))) toast('這一集沒有載到，等有網路再打開。'); else throw e; } finally { going = false; render(); }
  }
  async function click(b) {
    const a = b.dataset.love; if (!a) return false;
    if (a === 'go') await go();
    else if (a === 'replay') { const vol = await load(b.dataset.vol); await play(loveStory(vol, vol.steps.filter((s) => s.lines), L().prep)); }
    else if (a === 'photo') { for (const v of R.VOLS) { const st = (await load(v.id)).steps.find((s) => s.photo === Number(b.dataset.n)); if (st) { await showPhoto(st, false); break; } } }
    else if (a === 'jump' && TEST()) { await write((x) => { x.at = `${b.dataset.vol}/`; x.since = today(); }); render(); await go(); }
    else if (a === 'wen' && TEST()) { await save((st) => { const x = st.xia; x.love = R.ensureLove(x.love); x.love.at = 'end'; x.love.home = true; return { r: grantWen(st, now()) }; }); render(); document.querySelector('.xia-room')?.scrollIntoView({ block: 'center' }); }
    else if (a === 'try' && TEST()) await runDo(b.dataset.do, true);
    return true;
  }
  return { panel, album, click };
}
