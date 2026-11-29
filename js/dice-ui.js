// 骰命之書的畫面（湘 11/29，先上測試服）：封面＋八頁書頁收藏 → 選三位同行者 → 遭遇（選項、擲骰、結果）→ E13 孵化與最終抉擇 → 命運書頁。
// 規則在 dice.js，文字在 dice-data.js，劇場在 dice-theater.js。存檔一律走 update(fn)（app.js 的 updateState）。
// 擲骰結果先存檔再演出：重開遊戲會回到結果畫面，不能重擲。
import { CHARACTERS, characterSources, loadWithFallback } from './eggs.js';
import { BOOK, ABILITIES, CLASSES, COVER, ENCOUNTERS, LAYERS, HATCH, FINAL, PAGES, PAGE_ORDER, ITEMS, WITNESS_TITLE } from './dice-data.js';
import * as dice from './dice.js';
import { openingStory, encounterStory, hatchStory, pageStory, libraryStory, noticeStory, interludeFor, interludeStory } from './dice-theater.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const chance = (mod, dc) => Math.max(0, Math.min(20, 21 - (dc - mod))) / 20;
const pct = (p) => `${Math.round(p * 100)}%`;
const STEPS = 7; // E01、入口、中層 3、深層、首領
const candles = (n) => `<span class="dice-candles" aria-label="燭火 ${n} 盞">${Array.from({ length: BOOK.candles }, (_, i) => `<i class="${i < n ? 'is-lit' : ''}"></i>`).join('')}</span>`;
// 場景圖直接寫在 style（放在 CSS 變數裡的相對網址會被當成 css/ 底下的路徑）
const sceneBg = (k) => `background-image:linear-gradient(180deg, rgba(20,12,12,.4), rgba(20,12,12,.9)),url('assets/scene/dice/${k}.webp')`;
const nameOf = (no) => CHARACTERS[no]?.name || no;
const clsName = (no) => CLASSES[dice.classOf(no, CHARACTERS)].name;

export function createDiceBook({ root, getState, update, playTheater, toast = () => {} }) {
  let mode = null; let pick = []; let filter = 'all'; let busy = false; let lastResult = null; let finalNote = '';

  const st = () => getState();
  const d = () => st().dice || {};
  const run = () => d().run || null;

  function portrait(img, no) { const ch = CHARACTERS[no]; if (!ch) return; img.alt = ch.name; loadWithFallback(img, characterSources(ch.image)); }
  function fillPortraits() { for (const img of root.querySelectorAll('img[data-no]')) portrait(img, img.dataset.no); }

  async function save(fn) { if (busy) return null; busy = true; try { return await update(fn); } finally { busy = false; } }

  // ── 封面 ──
  function coverHtml() {
    const seen = dice.pagesSeen(st()); const all = seen.length === PAGE_ORDER.length;
    const pages = PAGE_ORDER.map((p) => {
      const pg = PAGES[p]; const on = seen.includes(p);
      return `<button type="button" class="dice-page${on ? ' is-seen' : ''}" data-replay="${on ? p : ''}" ${on ? '' : 'disabled'} aria-label="${on ? `重看命運書頁 ${pg.num}《${pg.title}》` : `命運書頁 ${pg.num}：還沒翻到`}"><b>${pg.num}</b><span>${on ? esc(pg.title) : '？？？'}</span><small>${on ? esc(pg.ach) : '尚未寫下'}</small></button>`;
    }).join('');
    const r = run();
    return `<header class="dice-cover">
        <img class="dice-cover__egg" src="assets/eggs/dice/shell.webp" alt="">
        <small>異世 ${BOOK.code}・跑團副本</small><h1>${BOOK.name}《${BOOK.title}》</h1><p class="dice-cover__quote">${esc(BOOK.quote)}</p>
      </header>
      <section class="dice-panel dice-panel--start">
        ${r ? `<p class="dice-lead">書還翻在<b>${r.at === 'E13' ? '最後一格' : esc(ENCOUNTERS[r.at].title)}</b>。同行：${r.team.map(nameOf).map(esc).join('、')}</p><button type="button" class="dice-primary" data-act="resume">繼續翻頁</button>`
        : `<p class="dice-lead">選三位同行者，帶${'零一二三四五六七八九'[BOOK.candles]}盞燭火走進地城。每個遭遇選一種做法、擲一顆二十面骰，加上能力加值，大於等於「難度」就成功。失敗會熄掉一盞燭火，全部熄了，這本書就會先闔上。</p><button type="button" class="dice-primary" data-act="start">${d().runs ? '再翻一次' : '翻開書'}</button>`}
        <div class="dice-row"><button type="button" class="dice-text" data-act="opening">重看開場</button>${Number.isFinite(d().notice) ? '<button type="button" class="dice-text" data-act="notice">重看公會告示</button>' : ''}${all ? '<button type="button" class="dice-text" data-act="library">夜晚的圖書館</button>' : ''}</div>
      </section>
      <section class="dice-panel dice-panel--pages"><h2>命運書頁 <span>${seen.length}／${PAGE_ORDER.length}</span></h2>
        <div class="dice-pages">${pages}</div>
        <p class="dice-note">${all ? `已拿到稱號「${WITNESS_TITLE.name}」。` : `每一頁第一次翻到：化石 ${dice.PAGE_FOSSILS}＋骰命蛋 1 顆。八頁收齊：稱號「${WITNESS_TITLE.name}」＋圖書館劇場。`}之後每走完一趟有 ${pct(dice.EGG_CHANCE)} 機率再拿一顆骰命蛋。</p>
        <p class="dice-note">走到最後一格的那一刻，會遇見<b>初生之翼・小龍</b>${d().hatched ? '（已相遇）' : ''}。走過 ${d().runs || 0} 趟。</p>
      </section>`;
  }

  // ── 選同行者 ──
  function teamHtml() {
    const s = st(); const owned = Object.keys(CHARACTERS).filter((no) => s.dex?.[no]);
    const coverNos = Object.values(COVER).flatMap((c) => c.nos);
    const ordered = [...owned.filter((no) => coverNos.includes(no)).sort((a, b) => coverNos.indexOf(a) - coverNos.indexOf(b)), ...owned.filter((no) => !coverNos.includes(no))];
    const list = ordered.filter((no) => filter === 'all' || dice.classOf(no, CHARACTERS) === filter);
    const slots = [0, 1, 2].map((i) => {
      const no = pick[i];
      if (!no) return `<div class="dice-slot is-empty"><span>第 ${i + 1} 位</span></div>`;
      const c = CLASSES[dice.classOf(no, CHARACTERS)];
      return `<button type="button" class="dice-slot" data-unpick="${esc(no)}" aria-label="把${esc(nameOf(no))}移出隊伍"><img data-no="${esc(no)}" alt=""><b>${esc(nameOf(no))}</b><small>${c.name}・${ABILITIES[c.main]}＋4 ${ABILITIES[c.sub]}＋2</small></button>`;
    }).join('');
    const chips = [['all', '全部'], ...Object.entries(CLASSES).map(([k, c]) => [k, c.name])].map(([k, n]) => `<button type="button" class="dice-chip" data-filter="${k}" aria-pressed="${filter === k}">${n}</button>`).join('');
    const cards = list.map((no) => {
      const on = pick.includes(no); const cover = dice.coverOf(no);
      return `<button type="button" class="dice-res${on ? ' is-on' : ''}" data-pick="${esc(no)}" aria-pressed="${on}"><img data-no="${esc(no)}" alt=""><b>${esc(nameOf(no))}</b><small>${clsName(no)}${cover ? '・封面' : ''}${['SSR', 'UR'].includes(CHARACTERS[no].rarity) ? '・加值＋1' : ''}</small></button>`;
    }).join('') || '<p class="dice-note">這個職業還沒有居民。</p>';
    return `<header class="dice-head"><button type="button" class="dice-text" data-act="cover">← 封面</button><h1>選三位同行者</h1></header>
      <p class="dice-note">所有居民都能上，照系列拿職業；出門中、討伐中的也能帶。封面八位（職業卡、墨痕版）會在劇場裡說專屬台詞。</p>
      <div class="dice-slots">${slots}</div>
      <button type="button" class="dice-primary" data-act="go" ${pick.length === dice.TEAM_SIZE ? '' : 'disabled'}>${pick.length === dice.TEAM_SIZE ? `帶著${'零一二三四五六七八九'[BOOK.candles]}盞燭火出發` : `還差 ${dice.TEAM_SIZE - pick.length} 位`}</button>
      <div class="dice-chips" role="group" aria-label="依職業篩選">${chips}</div>
      <div class="dice-roster">${cards}</div>`;
  }

  function hud(r) {
    const step = Math.min(STEPS, r.route.length + 1);
    return `<div class="dice-panel dice-hudbox"><div class="dice-hud"><button type="button" class="dice-text" data-act="cover" aria-label="回到骰命之書封面">封面</button>${candles(r.candles)}<span>${r.at === 'E13' ? '終局' : `第 ${step}／${STEPS} 格`}</span><span>線索 ${r.clues.length}${r.items.length ? `・道具 ${r.items.length}` : ''}</span></div>
      <div class="dice-team">${r.team.map((no) => `<span><img data-no="${esc(no)}" alt="">${esc(nameOf(no))}<small>${clsName(no)}</small></span>`).join('')}</div></div>`;
  }
  const coverSay = (pairs) => pairs.map(([who, t]) => `<p class="dice-say"><b>${esc(who)}</b>「${esc(t)}」</p>`).join('');

  // ── 遭遇 ──
  function encounterHtml(r) {
    const e = ENCOUNTERS[r.at];
    const say = [...dice.coverFilter(e.cover, r.team, CHARACTERS), ...(e.coverAlways || [])];
    const opts = e.options.map((o, i) => {
      const { no, mod } = dice.bestRoller(r.team, o.ab, CHARACTERS);
      return `<button type="button" class="dice-opt" data-opt="${i}"><b>${esc(o.label)}</b><small>適合：${esc(o.cls)}</small><span>${ABILITIES[o.ab]}・難度 ${o.dc}　由${esc(nameOf(no))}擲（＋${mod}）・成功率 ${pct(chance(mod, o.dc))}</span></button>`;
    }).join('');
    return `${hud(r)}
      <article class="dice-enc">
        <div class="dice-enc__scene" style="${sceneBg(e.scene)}"><small>${LAYERS[e.layer]}・${e.type}${e.foe !== '無' ? `・${esc(e.foe)}` : ''}</small><h1>${esc(e.title)}</h1></div>
        <p class="dice-enc__open">${esc(e.open)}</p>
        ${e.openLine ? coverSay([e.openLine]) : ''}${coverSay(say)}
        <div class="dice-opts">${opts}</div>
        <button type="button" class="dice-text" data-act="theater">重看這一格的小劇場</button>
      </article>`;
  }

  function fxText(log) {
    return log.map(([k, v]) => k === 'candle' ? `<li class="is-${v > 0 ? 'up' : 'down'}">燭火 ${v > 0 ? '＋' : '−'}${Math.abs(v)}</li>`
      : k === 'clue' ? `<li>線索：${esc(v)}</li>` : k === 'item' ? `<li>道具：${esc(v)}<small>${esc(ITEMS[v] || '')}</small></li>` : `<li class="is-flag">記下：${esc(v)}</li>`).join('');
  }
  function rollBox(p) {
    return `<div class="dice-roll${p.ok ? ' is-ok' : ' is-fail'}"><span class="dice-d20" data-die="${p.die}">${p.die}</span><p>${p.die}＋${p.mod}＝<b>${p.total}</b>　難度 ${p.dc}</p><strong>${p.crit ? '大成功！' : p.fumble ? '大失敗……' : p.ok ? '成功' : '失敗'}</strong><small>${esc(nameOf(p.by))}擲骰</small></div>`;
  }
  function resultHtml(r) {
    const p = r.pending; const e = ENCOUNTERS[p.enc]; const o = e.options[p.opt];
    const extra = p.crit ? e.crit : p.fumble ? e.fumble : '';
    return `${hud(r)}<article class="dice-enc"><div class="dice-enc__scene"><small>${esc(o.label)}</small><h1>${esc(e.title)}</h1></div>
      ${rollBox(p)}<p class="dice-enc__open">${esc(p.ok ? o.ok : o.fail)}</p>${extra ? `<p class="dice-extra">${esc(extra)}</p>` : ''}
      <ul class="dice-fx">${fxText(p.log)}</ul>
      <button type="button" class="dice-primary" data-act="next">${p.next === 'END' ? '最後一盞燭火熄滅了' : p.next === 'E13' ? '走向龍蛋' : '翻到下一頁'}</button></article>`;
  }

  // ── E13 ──
  function finalHtml(r) {
    const open = dice.finalChoices(r); const locked = dice.lockedChoices(r);
    const fr = r.finalRoll && !r.finalRoll.ok ? r.finalRoll : null;
    return `${hud(r)}<article class="dice-enc"><div class="dice-enc__scene" style="${sceneBg('lair')}"><small>E13・終局</small><h1>${FINAL.prompt}</h1></div>
      <p class="dice-enc__open">${esc(HATCH.open)}</p>
      ${fr ? `${rollBox(fr)}<p class="dice-extra">${esc(FINAL.choices.find((c) => c.page === fr.page).roll.fail)}</p>` : ''}${finalNote ? `<p class="dice-extra">${esc(finalNote)}</p>` : ''}
      <div class="dice-opts">${open.map((c) => {
        const roll = c.roll && dice.bestRoller(r.team, c.roll.ab, CHARACTERS);
        return `<button type="button" class="dice-opt is-final" data-final="${c.page}"><b>${esc(c.label)}</b><small>${esc(c.desc)}</small>${roll ? `<span>要擲骰：${ABILITIES[c.roll.ab]}・難度 ${c.roll.dc}　由${esc(nameOf(roll.no))}擲（＋${roll.mod}）・成功率 ${pct(chance(roll.mod, c.roll.dc))}。失敗這個選項會消失，不扣燭火。</span>` : ''}</button>`;
      }).join('')}
      ${locked.map((c) => `<div class="dice-opt is-locked"><b>？？？</b><small>還缺：${c.need.filter((n) => !dice.has(r, n)).map(esc).join('、')}</small></div>`).join('')}</div>
      <p class="dice-note">這一趟拿到：${[...r.clues, ...r.items].map(esc).join('、') || '沒有線索'}</p>
      <button type="button" class="dice-text" data-act="hatch">重看孵化</button></article>`;
  }

  function endHtml() {
    const x = lastResult; const pg = PAGES[x.page];
    const gains = [x.fossils ? `化石 ＋${x.fossils}` : '', x.eggs ? '骰命蛋 ＋1（到培育的蛋架收）' : '', x.allNow ? `稱號「${WITNESS_TITLE.name}」` : ''].filter(Boolean);
    const scene = x.page === '05' ? 'town' : x.page === '06' ? 'ruins' : x.page === '04' || x.page === '07' ? 'lab' : 'lair'; // 跟這一頁的劇場同一張場景（湘 11/29）
    return `<article class="dice-endcard" style="background-image:linear-gradient(180deg, rgba(24,14,14,.62), rgba(24,14,14,.9)),url('assets/scene/dice/${scene}.webp')"><small>命運書頁・${pg.num}${x.first ? '・第一次翻到' : ''}</small><h1>《${esc(pg.title)}》</h1><p class="dice-cover__quote">${esc(pg.sub)}</p>
      <dl><dt>得到</dt><dd>${esc(pg.gain)}</dd><dt>失去</dt><dd>${esc(pg.loss)}</dd></dl>
      <p class="dice-ach">結局成就：${esc(pg.ach)}</p>
      ${gains.length ? `<ul class="dice-fx">${gains.map((g) => `<li class="is-up">${esc(g)}</li>`).join('')}</ul>` : '<p class="dice-note">這一頁之前翻過了，這次沒有多拿到骰命蛋。</p>'}
      <div class="dice-row"><button type="button" class="dice-primary" data-act="cover">回到封面</button><button type="button" class="dice-text" data-replay="${x.page}">重看這一頁</button></div></article>`;
  }

  function render() {
    const r = run();
    if (!mode || (mode === 'run' && !r)) mode = r ? 'run' : 'cover';
    let html;
    if (mode === 'team') html = teamHtml();
    else if (mode === 'end' && lastResult) html = endHtml();
    else if (!r || mode === 'cover') html = coverHtml();
    else if (r.pending) html = resultHtml(r);
    else if (r.at === 'E13') html = finalHtml(r);
    else html = encounterHtml(r);
    root.innerHTML = `<div class="dice-book" data-mode="${mode}">${html}</div>`;
    fillPortraits();
    const die = root.querySelector('.dice-d20');
    if (die && !root.dataset.rolled && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.dataset.rolled = '1'; const end = die.dataset.die; let n = 0;
      const t = setInterval(() => { die.textContent = String(1 + Math.floor(Math.random() * 20)); if (++n > 10) { clearInterval(t); die.textContent = end; die.classList.add('is-land'); } }, 60);
    }
  }

  const theater = (id) => new Promise((resolve) => playTheater(id, resolve));

  // 進到下一格：演小劇場 → 回遭遇畫面。燭火用完、選好結局 → 演書頁、發獎勵
  async function afterStep() {
    const r = run(); if (!r) return render();
    if (r.end) return finish();
    if (r.at === 'E13') {
      const t = await save((s) => { const got = dice.hatchGift(s); if (got) s.gifts.eggs.push({ egg: 'dice', character: 'DI-001', from: 'dice-hatch', at: new Date().toISOString() }); return got; });
      render();
      await theater(hatchStory(r.team, r.stance));
      if (t?.result) toast('🐉 初生之翼・小龍的蛋送到蛋架了！到培育收下牠吧。');
      return render();
    }
    render();
    // 湘 11/29 擴寫：第一趟 E01 之後播「公會的三張告示」；換層時先播過場。NPC 第一次講話跳名字卡（記在 run.met）
    const last = r.route[r.route.length - 1];
    const layerOf = (id) => ENCOUNTERS[id]?.layer;
    const firstNotice = last === 'E01' && !Number.isFinite(d().notice);
    const inter = last ? interludeFor(layerOf(last), layerOf(r.at)) : null;
    const build = (met) => [firstNotice && (() => noticeStory(r.team, met)), inter && (() => interludeStory(inter, r, met)), () => encounterStory(r.at, r.team, met)].filter(Boolean);
    const after = [...(r.met || [])]; build(after).forEach((f) => f()); // 先算出播完會介紹到誰，存檔（中途離開也不會再跳一次）
    await save((s) => { const dd = dice.ensureDice(s); if (firstNotice) dd.notice = Date.now(); if (dd.run) dd.run.met = after; });
    const met = [...(r.met || [])];
    for (const f of build(met)) await theater(f()); // 每段播之前才登記，名字卡依序只跳一次
    render();
  }

  async function finish() {
    const r = run(); if (!r?.end) return;
    const t = await save((s) => {
      const out = dice.finishRun(s);
      if (!out) return null;
      s.fossils = (s.fossils || 0) + out.fossils;
      if (out.eggs) s.gifts.eggs.push({ egg: 'dice', from: `dice-page-${out.page}`, at: new Date().toISOString() });
      return out;
    });
    if (!t?.result) return render();
    lastResult = t.result; mode = 'end'; render();
    await theater(pageStory(lastResult.page, lastResult.team, lastResult.flags));
    if (lastResult.allNow) { await theater(libraryStory()); toast(`🏅 八頁收齊！拿到稱號「${WITNESS_TITLE.name}」，可以到稱號櫃戴上。`); }
    render();
  }

  root.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button'); if (!b || b.disabled || busy) return;
    const act = b.dataset.act;
    if (b.dataset.replay) { await theater(pageStory(b.dataset.replay, d().team || [], [])); return; }
    if (b.dataset.filter) { filter = b.dataset.filter; return render(); }
    if (b.dataset.pick) {
      const no = b.dataset.pick;
      if (pick.includes(no)) pick = pick.filter((x) => x !== no);
      else if (pick.length < dice.TEAM_SIZE) pick = [...pick, no];
      else toast('已經選滿三位了，先點上面的位置換人。');
      return render();
    }
    if (b.dataset.unpick) { pick = pick.filter((x) => x !== b.dataset.unpick); return render(); }
    if (b.dataset.opt) {
      const i = Number(b.dataset.opt);
      delete root.dataset.rolled;
      await save((s) => { const r = dice.ensureDice(s).run; if (r && !r.pending) dice.choose(r, i, CHARACTERS); });
      return render();
    }
    if (b.dataset.final) {
      const page = b.dataset.final; delete root.dataset.rolled; finalNote = '';
      await save((s) => { const r = dice.ensureDice(s).run; if (r && !r.end) dice.chooseFinal(r, page, CHARACTERS); });
      const r = run();
      if (r?.end) return finish();
      return render();
    }
    if (act === 'start') {
      mode = 'team'; pick = (d().team || []).filter((no) => st().dex?.[no]);
      if (!d().runs) { render(); await theater(openingStory(pick)); }
      return render();
    }
    if (act === 'go') {
      if (pick.length !== dice.TEAM_SIZE) return;
      await save((s) => { const dd = dice.ensureDice(s); if (!dd.run) dd.run = dice.newRun(pick); dd.team = [...pick]; });
      mode = 'run'; return afterStep();
    }
    if (act === 'next') {
      await save((s) => { const r = dice.ensureDice(s).run; if (r) dice.advance(r); });
      return afterStep();
    }
    if (act === 'resume') { mode = 'run'; const r = run(); return r?.end ? finish() : r?.at === 'E13' && !d().hatched ? afterStep() : render(); }
    if (act === 'cover') { mode = 'cover'; lastResult = null; return render(); }
    if (act === 'opening') { await theater(openingStory(d().team || [])); return; }
    if (act === 'library') { await theater(libraryStory()); return; }
    if (act === 'notice') { await theater(noticeStory(d().team || [])); return; }
    if (act === 'theater') { await theater(encounterStory(run().at, run().team)); return; }
    if (act === 'hatch') { await theater(hatchStory(run().team, run().stance)); return; }
  });

  return { update: () => { if (mode !== 'end') mode = null; render(); } };
}
