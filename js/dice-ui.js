// 骰命之書的畫面（湘 11/29，先上測試服）：封面＋八頁書頁收藏 → 選三位同行者 → 遭遇（選項、擲骰、結果）→ E13 孵化與最終抉擇 → 命運書頁。
// 規則在 dice.js，文字在 dice-data.js，劇場在 dice-theater.js。存檔一律走 update(fn)（app.js 的 updateState）。
// 擲骰結果先存檔再演出：重開遊戲會回到結果畫面，不能重擲。
import { IS_TEST } from './test-server.js';
import { CHARACTERS, thumbSources, loadWithFallback } from './eggs.js';
import { BOOK, ABILITIES, CLASSES, COVER, ENCOUNTERS, LAYERS, HATCH, FINAL, PAGES, PAGE_ORDER, ITEMS, WITNESS_TITLE, MAP, BAG, BAG_SIZE, SKILLS, FOES, ROOMS, MYSTERY, SCENES, DAILY, DAILY_FOSSILS, SIDES } from './dice-data.js';
import * as dice from './dice.js';
import { tideOn } from './tide-schedule.js';
import { bookTogether, walkHome } from './together.js';
import { todayKey } from './wishes.js';
import { openingStory, encounterStory, hatchStory, pageStory, libraryStory, noticeStory, interludeFor, interludeStory, sideStory } from './dice-theater.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const chance = (mod, dc, adv = 0) => { const p = Math.max(0, Math.min(20, 21 - (dc - mod))) / 20; return adv > 0 ? 1 - (1 - p) ** 2 : adv < 0 ? p * p : p; };
const ic = (k) => `assets/storybooks/dice/icons/${k}.webp`; // 湘 11/29 畫的圖示
const foeImg = (name) => FOES[name] ? `assets/storybooks/dice/${FOES[name].art}.webp` : '';
const pct = (p) => `${Math.round(p * 100)}%`;
const candles = (n) => `<span class="dice-candles" aria-label="燭火 ${n} 盞">${Array.from({ length: BOOK.candles }, (_, i) => `<i class="${i < n ? 'is-lit' : ''}"></i>`).join('')}</span>`;
// 場景圖直接寫在 style（放在 CSS 變數裡的相對網址會被當成 css/ 底下的路徑）
const sceneBg = (k) => `background-image:linear-gradient(180deg, rgba(20,12,12,.4), rgba(20,12,12,.9)),url('assets/scene/dice/${k}.webp')`;
const nameOf = (no) => CHARACTERS[no]?.name || no;
const clsName = (no) => CLASSES[dice.classOf(no, CHARACTERS)].name;
// 開場看過了沒（只記在這支手機）：居民不夠的人可以先看開場，湊齊三位翻開書時就不用再看一次
const OPENING_KEY = 'siang-collector:dice-opening:v1';
const openingSeen = () => { try { return localStorage.getItem(OPENING_KEY) === '1'; } catch { return false; } };
const markOpening = () => { try { localStorage.setItem(OPENING_KEY, '1'); } catch {} };

export function createDiceBook({ root, getState, update, playTheater, toast = () => {}, goIncubate = () => {}, goTide = () => {}, onBond = () => {} }) {
  let mode = null; let pick = []; let filter = 'all'; let busy = false; let lastResult = null; let finalNote = ''; let sel = null; let note = ''; let scoutFx = false;

  const st = () => getState();
  const d = () => st().dice || {};
  const run = () => d().run || null;
  const ownedNos = () => { const dex = st().dex || {}; return Object.keys(CHARACTERS).filter((no) => dex[no]); };
  const lacking = () => Math.max(0, dice.TEAM_SIZE - ownedNos().length); // 還差幾位才湊得到三位同行者

  function portrait(img, no) { const ch = CHARACTERS[no]; if (!ch) return; img.alt = ch.name; loadWithFallback(img, thumbSources(ch.image)); }
  function fillPortraits() { for (const img of root.querySelectorAll('img[data-no]')) portrait(img, img.dataset.no); }

  async function save(fn) { if (busy) return null; busy = true; try { return await update(fn); } finally { busy = false; } }

  // 宣傳影片（湘 12/1：放在骰命頁面，想看就能看）。原檔在專案資料夾 dice-book/promo，這裡是壓小的版本
  function openPv() {
    let dlg = document.getElementById('dice-pv');
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'dice-pv'; dlg.className = 'side-pv'; dlg.setAttribute('aria-label', '以龍之名宣傳影片');
      dlg.innerHTML = '<button class="close-button" type="button" aria-label="關閉影片">×</button><video playsinline controls preload="none" poster="assets/video/dragon-pv-poster.jpg"></video><p class="side-pv__note">異世・骰命之書《以龍之名》</p>';
      document.body.append(dlg);
      const v = dlg.querySelector('video');
      dlg.querySelector('.close-button').addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('close', () => v.pause());
    }
    const v = dlg.querySelector('video'); if (!v.getAttribute('src')) v.src = 'assets/video/dragon-pv.mp4';
    dlg.showModal(); v.currentTime = 0; v.play().catch(() => {});
  }

  // ── 封面 ──
  function coverHtml() {
    const seen = dice.pagesSeen(st()); const all = seen.length === PAGE_ORDER.length;
    const pages = PAGE_ORDER.map((p) => {
      const pg = PAGES[p]; const on = seen.includes(p);
      return `<button type="button" class="dice-page${on ? ' is-seen' : ''}" data-replay="${on ? p : ''}" ${on ? '' : 'disabled'} aria-label="${on ? `重看命運書頁 ${pg.num}《${pg.title}》` : `命運書頁 ${pg.num}：還沒翻到`}"><b>${pg.num}</b><span>${on ? esc(pg.title) : '？？？'}</span><small>${on ? esc(pg.ach) : '尚未寫下'}</small></button>`;
    }).join('');
    const r = run(); const open = IS_TEST || dice.storyOpen();
    const short = r || !open ? 0 : lacking(); // 不夠三位：封面先講條件，不要讀完整段開場才知道不能玩（12/22 健檢 E2，湘選做）
    return `<header class="dice-cover">
        <img class="dice-cover__egg" src="assets/eggs/dice/shell.webp" alt="">
        <small>異世 ${BOOK.code}・跑團副本</small><h1>${BOOK.name}《${BOOK.title}》</h1><p class="dice-cover__quote">${esc(BOOK.quote)}</p>
        <p class="dice-period">${open ? '開放到 12/31（四）23:59' : tideOn() ? '已經闔上了・第二本《潮汐之下》開了' : '《以龍之名》已經闔上了・下一個故事準備中'}</p>
        <button type="button" class="dice-pv" data-act="pv"><span aria-hidden="true">▶</span>看宣傳影片</button>
      </header>
      <section class="dice-panel dice-panel--start">
        ${r ? `<p class="dice-lead">書還翻在<b>${r.at === 'E13' ? '最後一格' : esc(ENCOUNTERS[r.at].title)}</b>。同行：${r.team.map(nameOf).map(esc).join('、')}</p><button type="button" class="dice-primary" data-act="resume">繼續翻頁</button>`
        : !open ? `<p class="dice-lead">這個故事已經結束了。翻過的命運書頁、遇見的居民和稱號都會一直留著，可以隨時回來重看。${tideOn() ? '接下來的故事在霧汐鎮。' : ''}</p>${tideOn() ? '<button type="button" class="dice-primary" data-act="tide">翻開《潮汐之下》</button>' : ''}`
        : short ? `<p class="dice-lead"><b class="dice-need">翻開這本書需要 ${dice.TEAM_SIZE} 位居民</b>${short < dice.TEAM_SIZE ? `你現在有 ${dice.TEAM_SIZE - short} 位，` : '你身邊還沒有居民，'}再孵出 ${short} 位就能出發。開場故事現在就能看。</p><button type="button" class="dice-primary" data-act="incubate">去培育</button>`
        : `<p class="dice-lead">選三位同行者，帶${'零一二三四五六七八九'[BOOK.candles]}盞燭火走進地城。每個遭遇選一種做法、擲一顆二十面骰，加上能力加值，大於等於「難度」就成功。失敗會熄掉一盞燭火，全部熄了，這本書就會先闔上。路上可以自己選岔路、進小房間找道具，每位職業還有一招，一趟能用一次。</p>${tixHtml()}<button type="button" class="dice-primary" data-act="start" ${Number.isFinite(dice.tixLeft(st())) && dice.tixLeft(st()) <= 0 ? 'disabled' : ''}>${d().runs ? '再翻一次' : '翻開書'}</button>`}
        ${open && !short ? dailyHtml() : ''}
        <div class="dice-row"><button type="button" class="dice-text" data-act="opening">${short ? '先看開場' : '重看開場'}</button>${Number.isFinite(d().notice) ? '<button type="button" class="dice-text" data-act="notice">重看公會告示</button>' : ''}${all ? '<button type="button" class="dice-text" data-act="library">夜晚的圖書館</button>' : ''}</div>
      </section>
      ${sidesHtml()}
      <section class="dice-panel dice-panel--pages"><h2>命運書頁 <span>${seen.length}／${PAGE_ORDER.length}</span></h2>
        <div class="dice-pages">${pages}</div>
        <p class="dice-note">${all ? `已拿到稱號「${WITNESS_TITLE.name}」。` : !open ? `翻到過 ${seen.length} 頁。` : `每一頁第一次翻到：化石 ${dice.PAGE_FOSSILS}＋骰命蛋 1 顆。八頁收齊：稱號「${WITNESS_TITLE.name}」＋圖書館劇場。`}${open ? `每天第一趟走完必給骰命蛋 1 顆（新頁首翻那趟也算，不重複給），之後每走完一趟有 ${pct(dice.EGG_CHANCE)} 機率再拿一顆。` : ''}</p>
        <p class="dice-note">走到最後一格的那一刻，會遇見<b>初生之翼・小龍</b>${d().hatched ? '（已相遇）' : ''}。走過 ${d().runs || 0} 趟。</p>
      </section>`;
  }

  // 冒險卷（12/1）：一天 3 張；三趟燭火都燒完會補 1 張
  function tixHtml() {
    const sup = d().supply || [];
    const supTxt = sup.length ? `<p class="dice-tix dice-tix--supply">🎒 下一趟會帶上：${sup.map((k) => esc(BAG[k].name)).join('、')}</p>` : ''; // 化石小舖買的補給（12/5）
    const left = dice.tixLeft(st()); if (!Number.isFinite(left)) return supTxt;
    const bonus = dice.tixBonus(st()); const all = dice.DAILY_TIX + (bonus ? 1 : 0);
    const free0 = dice.dailyTixLeft(st());
    const marks = Array.from({ length: all }, (_, i) => `<i class="${i < free0 ? 'is-on' : ''}${bonus && i === all - 1 ? ' is-bonus' : ''}" aria-hidden="true"></i>`).join('');
    const extra = dice.extraTix(st()); const free = dice.dailyTixLeft(st());
    return `<p class="dice-tix"><span class="dice-tix__marks">${marks}</span>今日冒險卷 ${free}／${all}${extra ? `・加購 ${extra} 張` : left ? '' : '・明天再來'}${bonus ? '（含補償 1 張）' : ''}</p>${supTxt}`;
  }

  function dailyHtml() {
    const g = dice.dailyOf(); const done = d().daily?.day === dice.dayKey() && d().daily.done;
    return `<div class="dice-daily${done ? ' is-done' : ''}"><img src="${ic(done ? 'mark-stamp' : 'mark-paw')}" alt=""><div><small>今日委託${done ? '・已完成' : `・完成送化石 ${DAILY_FOSSILS}`}</small><b>${esc(g.title)}</b><span>${esc(g.desc)}</span></div></div>`;
  }

  // ── 選同行者 ──
  function teamHtml() {
    const owned = ownedNos();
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

  // 地圖：一趟 11 步。走過的蓋金色勾印章、現在這步發光、還沒走的蓋霧（湘 11/29 的圖）
  function mapStrip(r) {
    let ei = 0; let ri = 0; let cur = -1;
    const nodes = MAP.map((k, i) => {
      let done = false; let img = 'mark-fog'; let label = '還沒探索';
      if (k === 'enc' || k === 'boss') { done = ei < r.route.length; const id = r.route[ei]; ei += 1; if (k === 'boss') { img = 'room-boss'; label = '首領'; } if (done) { img = 'mark-stamp'; label = ENCOUNTERS[id]?.title || ''; } }
      else if (k === 'room') { done = ri < (r.rooms || []).length; const t = r.rooms?.[ri]; ri += 1; if (done) { img = ROOMS[t]?.img || 'room-mystery'; label = ROOMS[t]?.name || '神秘的門'; } }
      else { img = 'mark-stamp'; label = '終局'; done = r.at === 'E13' && !!r.end; }
      if (!done && cur < 0) cur = i;
      const now = i === cur;
      if (now) { if (r.stop?.kind === 'room') { img = r.stop.type ? (ROOMS[r.stop.type]?.img || 'room-mystery') : 'room-mystery'; label = '小房間'; } else if (r.stop?.kind === 'fork') { img = 'mark-paw'; label = '岔路'; } else if (r.at === 'E13') { img = 'room-boss'; label = '終局'; } else { const e = ENCOUNTERS[r.at]; img = e.foe !== '無' ? 'room-fight' : 'mark-paw'; label = e.title; if (r.at === 'E12') img = 'room-boss'; } }
      return `<li class="${done ? 'is-done' : ''}${now ? ' is-now' : ''}${k === 'room' ? ' is-room' : ''}" title="${esc(label)}"><img src="${ic(done && k !== 'room' ? 'mark-stamp' : img)}" alt="${esc(label)}"></li>`;
    }).join('');
    return `<ol class="dice-map" aria-label="地圖：第 ${Math.max(1, cur + 1)}／${MAP.length} 步">${nodes}</ol>`;
  }

  // 背包＋招式：點一下看說明，再按「使用」
  function kitHtml(r, where) {
    const bag = r.bag || [];
    const slots = Array.from({ length: BAG_SIZE }, (_, i) => { const k = bag[i]; return k ? `<button type="button" class="dice-slotitem${sel === 'i:' + i ? ' is-sel' : ''}" data-sel="i:${i}" aria-label="${esc(BAG[k].name)}"><img src="${ic(BAG[k].img)}" alt=""></button>` : '<span class="dice-slotitem is-empty" aria-hidden="true"></span>'; }).join('');
    const ready = dice.skillsReady(r, CHARACTERS).filter((k) => k !== 'necromancer');
    const used = (r.skills || []);
    const skills = Object.keys(SKILLS).filter((k) => ready.includes(k) || used.includes(k)).map((k) => `<button type="button" class="dice-skill${sel === 's:' + k ? ' is-sel' : ''}${used.includes(k) ? ' is-used' : ''}" data-sel="s:${k}" ${used.includes(k) ? 'disabled' : ''}>${CLASSES[k].name}・${SKILLS[k].name}</button>`).join('');
    const necro = dice.skillsReady(r, CHARACTERS).includes('necromancer') ? `<span class="dice-skill is-passive">死靈法師・${SKILLS.necromancer.name}（失敗時）</span>` : '';
    const arm = armedText(r);
    let detail = '';
    if (sel?.startsWith('i:')) { const k = bag[Number(sel.slice(2))]; if (k) { const it = BAG[k]; const can = canUseItem(r, k, where); detail = `<div class="dice-detail"><img src="${ic(it.img)}" alt=""><div><b>${esc(it.name)}</b><p>${esc(it.desc)}</p>${can ? `<button type="button" class="dice-mini" data-use="i:${k}">${k === 'charm' ? '帶上' : '使用'}</button>` : `<small>${it.use ? '現在不能用' : '會自動發動'}</small>`}</div></div>`; } }
    if (sel?.startsWith('s:')) { const k = sel.slice(2); const sk = SKILLS[k]; const can = canUseSkill(r, k, where); detail = `<div class="dice-detail"><div><b>${CLASSES[k].name}・${esc(sk.name)}</b><p>${esc(sk.desc)}</p>${can ? `<button type="button" class="dice-mini" data-use="s:${k}">使用</button>` : `<small>${k === 'ranger' ? '到岔路才能用' : '現在不能用'}</small>`}<small>這趟只能用一次。</small></div></div>`; }
    const hints = (r.hints || []).filter((k) => !(r.sideDone || []).some((x) => x.key === k)).map((k) => dice.sidePart(r, k)?.chat?.hint).filter(Boolean);
    return `<div class="dice-kit"><div class="dice-bag"><span>背包</span>${slots}</div>${hints.length ? `<p class="dice-armed">記下的情報：${hints.map(esc).join('、')}</p>` : ''}${skills || necro ? `<div class="dice-skills">${skills}${necro}</div>` : ''}${arm ? `<p class="dice-armed">下一次擲骰：${arm}</p>` : ''}${detail}${note ? `<p class="dice-armed">${esc(note)}</p>` : ''}</div>`;
  }
  function armedText(r) {
    const a = r.armed || {};
    return [a.adv > 0 && '優勢（擲兩顆取大）', a.adv < 0 && '劣勢', a.charm && '幸運護符＋2', a.wizard && '法術解析（難度 −3）', a.paladin && '聖騎士出手', a.pact && '代價契約（直接成功）'].filter(Boolean).join('・');
  }
  function canUseItem(r, k, where) {
    if (r.pending) return false;
    if (k === 'charm') return !r.armed?.charm;
    if (k === 'potion') return r.candles < BOOK.candles;
    return k === 'tomato';
  }
  function canUseSkill(r, k, where) {
    if (r.pending || !dice.skillsReady(r, CHARACTERS).includes(k)) return false;
    const w = SKILLS[k].when;
    if (k === 'ranger') return where === 'fork';
    if (w === 'enc') return where === 'enc' && (k !== 'warlock' || r.candles >= 2) && !r.armed?.[k === 'warlock' ? 'pact' : k];
    if (k === 'druid') return r.candles < BOOK.candles;
    if (k === 'artificer') return (r.bag || []).length < BAG_SIZE;
    if (k === 'bard') return !(r.armed?.adv > 0);
    return false;
  }

  function hud(r, where = '') {
    return `<div class="dice-panel dice-hudbox"><div class="dice-hud"><button type="button" class="dice-text" data-act="cover" aria-label="回到骰命之書封面">封面</button>${candles(r.candles)}<span>線索 ${r.clues.length}${r.items.length ? `・道具 ${r.items.length}` : ''}</span></div>
      ${mapStrip(r)}
      <div class="dice-team">${r.team.map((no) => `<span><img data-no="${esc(no)}" alt="">${esc(nameOf(no))}<small>${clsName(no)}</small></span>`).join('')}</div>
      ${where ? kitHtml(r, where) : ''}</div>`;
  }
  const coverSay = (pairs) => pairs.map(([who, t]) => `<p class="dice-say"><b>${esc(who)}</b>「${esc(t)}」</p>`).join('');

  // ── 遭遇 ──
  function encounterHtml(r) {
    const e = ENCOUNTERS[r.at];
    const say = [...dice.coverFilter(e.cover, r.team, CHARACTERS), ...(e.coverAlways || [])];
    const a = r.armed || {};
    const pal = a.paladin && r.team.find((n) => dice.classOf(n, CHARACTERS) === 'paladin');
    const opts = e.options.map((o, i) => {
      let { no, mod } = dice.bestRoller(r.team, o.ab, CHARACTERS);
      if (pal) { const m = 4 + (['SSR', 'UR'].includes(CHARACTERS[pal]?.rarity) ? 1 : 0); if (m > mod) { no = pal; mod = m; } }
      const dc = Math.max(2, o.dc - (a.wizard ? 3 : 0)); const bonus = a.charm ? 2 : 0;
      const how = a.pact ? '代價契約：直接成功，熄一盞燭火' : `由${esc(nameOf(no))}擲（＋${mod + bonus}）${a.adv > 0 ? '・優勢' : ''}・成功率 ${pct(chance(mod + bonus, dc, a.adv || 0))}`;
      return `<button type="button" class="dice-opt" data-opt="${i}"><b>${esc(o.label)}</b><small>適合：${esc(o.cls)}</small><span>${ABILITIES[o.ab]}・難度 ${dc}${dc !== o.dc ? `（原本 ${o.dc}）` : ''}　${how}</span></button>`;
    }).join('');
    return `${hud(r, 'enc')}${foeCard(e.foe, dice.foeHp(r), dice.foeHp(r), true)}
      <article class="dice-enc">
        <div class="dice-enc__scene" style="${sceneBg(e.scene)}"><small>${LAYERS[e.layer]}・${e.type}${e.foe !== '無' ? `・${esc(e.foe)}` : ''}</small><h1>${esc(e.title)}</h1></div>
        <p class="dice-enc__open">${esc(e.open)}</p>
        ${e.openLine ? coverSay([e.openLine]) : ''}${coverSay(say)}
        <div class="dice-opts">${opts}</div>${chatOpts(r)}
        <button type="button" class="dice-text" data-act="theater">重看這一格的小劇場</button>
      </article>`;
  }

  // 怪物卡＋血條（不顯示數字，湘 11/29 照建議）。hp：0～100
  function foeCard(name, hp, from = 100, r0 = false) { // r0：打中還沒倒
    if (!name || name === '無' || !FOES[name]) return '';
    return `<div class="dice-foe${FOES[name].boss ? ' is-boss' : ''}${hp <= 0 ? ' is-down' : ''}"><img src="${foeImg(name)}" alt=""><div><b>${esc(name)}</b><span class="dice-hp" role="img" aria-label="${hp <= 0 ? '擊退了' : hp >= 100 ? '血量全滿' : '還站著'}"><i style="--hp-from:${from}%;--hp:${hp}%"></i></span><small>${hp <= 0 ? '擊退了！' : hp >= 100 ? '' : r0 ? '受傷了，還站著。' : '牠還站著，你們先退開了。'}</small></div></div>`;
  }
  function fxText(log) {
    return log.map(([k, v]) => k === 'candle' ? `<li class="is-${v > 0 ? 'up' : 'down'}">燭火 ${v > 0 ? '＋' : '−'}${Math.abs(v)}</li>`
      : k === 'clue' ? `<li>線索：${esc(v)}</li>` : k === 'item' ? `<li>道具：${esc(v)}<small>${esc(ITEMS[v] || '')}</small></li>`
      : k === 'bag' ? `<li class="is-up is-icon"><img src="${ic(BAG[v].img)}" alt="">放進背包：${esc(BAG[v].name)}</li>`
      : k === 'bagfull' ? `<li class="is-flag is-icon"><img src="${ic(BAG[v].img)}" alt="">背包滿了，${esc(BAG[v].name)}只好留下</li>`
      : k === 'used' ? `<li class="is-up is-icon"><img src="${ic(BAG[v].img)}" alt="">${esc(BAG[v].name)}${v === 'lantern' ? '擋下了熄滅的燭火' : '派上用場了'}</li>`
      : k === 'ward' ? '<li class="is-up">亡者替身：這次燭火沒有熄</li>'
      : k === 'adv' ? `<li class="is-up is-icon"><img src="${ic('dice-adv')}" alt="">下一次擲骰取優勢</li>`
      : k === 'tomato' ? `<li class="is-flag">${v === 'lucky' ? '居然有點用？下一次擲骰取優勢' : '酸酸甜甜的，沒有任何效果'}</li>`
      : `<li class="is-flag">記下：${esc(v)}</li>`).join('');
  }
  function rollBox(p) {
    if (p.pact) return `<div class="dice-roll is-ok"><span class="dice-d20 is-pact">契</span><p>代價契約：付出一盞燭火</p><strong>成功</strong><small>契約術士的契約成立了</small></div>`;
    const two = p.dice ? `<span class="dice-two"><img src="${ic(p.adv > 0 ? 'dice-adv' : 'dice-dis')}" alt="">${p.adv > 0 ? '優勢' : '劣勢'}：擲出 ${p.dice.join('、')}，取${p.adv > 0 ? '大' : '小'}的</span>` : '';
    const re = p.reroll ? `<span class="dice-two"><img src="${ic('item-feather')}" alt="">命運羽毛：第一次擲出 ${p.first}，重擲</span>` : '';
    return `<div class="dice-roll${p.ok ? ' is-ok' : ' is-fail'}"><span class="dice-d20" data-die="${p.die}">${p.die}</span>${two}${re}<p>${p.die}＋${p.mod}${p.bonus ? '＋2（護符）' : ''}＝<b>${p.total}</b>　難度 ${p.dc}</p><strong>${p.crit ? '大成功！' : p.fumble ? '大失敗……' : p.ok ? '成功' : '失敗'}</strong><small>${esc(nameOf(p.by))}擲骰</small></div>`;
  }
  function resultHtml(r) {
    const p = r.pending; const e = ENCOUNTERS[p.enc]; const o = e.options[p.opt];
    if (p.wait) {
      const saves = dice.failSaves(r, o, CHARACTERS);
      return `${hud(r)}${foeCard(e.foe, dice.foeHp(r), dice.foeHp(r), true)}<article class="dice-enc"><div class="dice-enc__scene"><small>${esc(o.label)}</small><h1>${esc(e.title)}</h1></div>
        ${rollBox(p)}<p class="dice-enc__open">骰子停在 ${p.die}。還有機會挽回：</p>
        <div class="dice-opts">${saves.includes('feather') ? `<button type="button" class="dice-opt is-save" data-save="feather"><b><img src="${ic('item-feather')}" alt="">用命運羽毛重擲</b><small>羽毛會用掉，重擲不吃優勢。</small></button>` : ''}
        ${saves.includes('necromancer') ? `<button type="button" class="dice-opt is-save" data-save="necromancer"><b>死靈法師・亡者替身</b><small>還是失敗，但這次燭火不會熄。這趟只能用一次。</small></button>` : ''}
        <button type="button" class="dice-opt" data-save="accept"><b>接受失敗</b></button></div></article>`;
    }
    if (p.partial) {
      return `${hud(r)}${foeCard(e.foe, p.hp, p.hpFrom, true)}<article class="dice-enc"><div class="dice-enc__scene"><small>${esc(o.label)}</small><h1>${esc(e.title)}</h1></div>
        ${rollBox(p)}<p class="dice-enc__open">打中了！${esc(e.foe)}晃了一下，還站著。</p><p class="dice-note">再選一次做法，打倒牠才拿得到這一格的收穫。擲出 20 可以一擊擊退。</p>
        <ul class="dice-fx">${fxText(p.log)}</ul>
        <button type="button" class="dice-primary" data-act="again">繼續打</button></article>`;
    }
    const extra = p.crit ? e.crit : p.fumble ? e.fumble : '';
    const now = dice.foeHp(r, p.enc); const hp = p.ok ? 0 : p.fled ? now : p.fumble ? 85 : 55;
    return `${hud(r)}${foeCard(e.foe, hp, p.ok || p.fled ? now : 100)}<article class="dice-enc"><div class="dice-enc__scene"><small>${esc(o.label)}</small><h1>${esc(e.title)}</h1></div>
      ${rollBox(p)}<p class="dice-enc__open">${p.fled ? esc(e.fled || `${e.foe}帶著傷退進暗處，你們沒能追上。至少這次沒有人受傷。`) : esc(p.ok ? o.ok : o.fail)}</p>${extra ? `<p class="dice-extra">${esc(extra)}</p>` : ''}
      <ul class="dice-fx">${fxText(p.log)}</ul>
      <button type="button" class="dice-primary" data-act="next">${p.next === 'END' ? '最後一盞燭火熄滅了' : p.enc === 'E12' ? '走向龍蛋' : '往前走'}</button></article>`;
  }

  // ── 岔路、小房間 ──
  // 鷹眼偵查之後：門上列出成功拿得到的線索／道具，這趟已經有的劃掉
  function lootHtml(r, id) {
    const loot = dice.lootOf(id);
    if (!loot.length) return '<span class="dice-loot is-none">這一格沒有線索</span>';
    return `<span class="dice-loot"><em>拿得到</em>${loot.map((n) => `<i${dice.has(r, n) ? ' class="is-have" title="這趟已經拿到"' : ''}>${esc(n)}</i>`).join('')}</span>`;
  }
  function stopHtml(r) {
    const st = r.stop;
    if (st.kind === 'fork') {
      const doors = st.doors.map((id, i) => {
        const e = ENCOUNTERS[id]; const foe = e.foe !== '無' && FOES[e.foe];
        return `<button type="button" class="dice-door" data-door="${i}">${foe ? `<img src="${foeImg(e.foe)}" alt="">` : `<span class="dice-door__glyph" aria-hidden="true" style="background-image:url('assets/scene/dice/${e.scene}.webp')"></span>`}
          <b>${r.scout ? esc(e.title) : `${i ? '右' : '左'}邊的門`}</b><small>${LAYERS[e.layer]}・${esc(e.type)}・${SCENES[e.scene]}</small>${foe ? `<small class="is-foe">有${esc(e.foe)}的氣息</small>` : ''}${r.scout ? lootHtml(r, id) : ''}</button>`;
      }).join('');
      return `${hud(r, 'fork')}<article class="dice-mapcard" style="background-image:url('assets/scene/dice/map.webp')"><h1>岔路</h1><p>地圖在這裡分成兩條路。要走哪一扇門？</p>${r.scout ? `<p class="dice-mapnote is-scout${scoutFx ? ' is-now' : ''}">🦅 遊俠看清了前方的路：門後是哪一格、成功拿得到什麼，這趟的岔路都看得到。</p>` : '<p class="dice-mapnote">門後是什麼，只看得出大概。隊上有遊俠的話，可以用「鷹眼偵查」看清楚。</p>'}<div class="dice-doors${scoutFx ? ' is-scouting' : ''}">${doors}</div></article>`;
    }
    if (!st.type) {
      const doors = st.doors.map((k, i) => {
        const sk = dice.sideDoorKey(k);
        if (sk) { const p = dice.sidePart(r, sk); return `<button type="button" class="dice-door is-room is-side" data-door="${i}"><img src="${ic('room-mystery')}" alt=""><b>一扇陌生的門</b><small>${esc(k.endsWith(':door') ? p?.door : p?.vague)}</small></button>`; }
        return `<button type="button" class="dice-door is-room" data-door="${i}"><img src="${ic(ROOMS[k].img)}" alt=""><b>${esc(ROOMS[k].name)}</b><small>${esc(ROOMS[k].door)}</small></button>`;
      }).join('');
      return `${hud(r, 'room')}<article class="dice-mapcard" style="background-image:url('assets/scene/dice/map.webp')"><h1>小房間</h1><p>走廊盡頭有兩扇小門。進一扇就好。</p><div class="dice-doors">${doors}</div></article>`;
    }
    if (st.type === 'side') {
      const sd = SIDES[st.side]; const p = sd.parts[st.part] || {};
      const body = st.done ? `${st.done.roll ? rollBox(st.done.roll) : ''}${st.done.text ? `<p class="dice-enc__open">${esc(st.done.text)}</p>` : '<p class="dice-enc__open">你們把這段話記在心裡，繼續往前走。</p>'}
          <div class="dice-row"><button type="button" class="dice-primary" data-act="leave">離開</button><button type="button" class="dice-text" data-act="side-replay">重看這段過往</button></div>`
        : (() => { const rl = dice.bestRoller(r.team, p.roll.ab, CHARACTERS); const a = r.armed || {}; const bonus = a.charm ? 2 : 0;
          return `<p class="dice-enc__open">看完了${esc(sd.npc)}的過往。點下面的選項擲一次骰子，擲完就能離開。</p>
          <div class="dice-opts"><button type="button" class="dice-opt is-go" data-room="roll"><b>🎲 ${esc(p.roll.label)}</b><span>${ABILITIES[p.roll.ab]}・難度 ${p.roll.dc}　由${esc(nameOf(rl.no))}擲（＋${rl.mod + bonus}）${a.adv > 0 ? '・優勢' : ''}・成功率 ${pct(chance(rl.mod + bonus, p.roll.dc, a.adv || 0))}</span><em class="dice-opt__tap">點這裡擲骰</em></button></div>`; })();
      return `${hud(r)}<article class="dice-enc dice-room"><div class="dice-room__head">${NPCS_ART(sd.npc)}<div><small>${esc(sd.npc)}的過往・${'一二三四五'[st.part]}</small><h1>${esc(p.title || sd.title)}</h1></div></div>${body}</article>`;
    }
    const R = ROOMS[st.type]; const M = st.sub ? MYSTERY[st.sub] : null;
    const img = M ? M.img : R.img; const title = M ? `${R.name}：${M.name}` : R.name;
    let body;
    if (st.done) {
      body = `${st.done.roll ? rollBox(st.done.roll) : ''}<p class="dice-enc__open">${esc(st.done.text)}</p><ul class="dice-fx">${fxText(st.done.log)}</ul>
        <button type="button" class="dice-primary" data-act="leave">${r.candles <= 0 ? '最後一盞燭火熄滅了' : '離開房間'}</button>`;
    } else if (st.offer) {
      body = `${st.roll ? rollBox(st.roll) : ''}<p class="dice-enc__open">${esc(st.say)}</p><div class="dice-doors is-3">${st.offer.map((k) => `<button type="button" class="dice-door is-room" data-room="${k}"><img src="${ic(BAG[k].img)}" alt=""><b>${esc(BAG[k].name)}</b><small>${esc(BAG[k].desc)}</small></button>`).join('')}</div>`;
    } else {
      const acts = (M ? M.acts : R.acts).map((x) => {
        if (st.sub === 'trap' && dice.bagHas(r, 'rope')) return `<button type="button" class="dice-opt" data-room="escape"><b>${esc(x.label)}</b><span>背包裡有麻繩：自動脫困</span></button>`;
        const roll = x.ab && dice.bestRoller(r.team, x.ab, CHARACTERS); const a = r.armed || {}; const bonus = a.charm ? 2 : 0;
        return `<button type="button" class="dice-opt" data-room="${x.id}"><b>${esc(x.label)}</b>${roll ? `<span>${ABILITIES[x.ab]}・難度 ${x.dc}　由${esc(nameOf(roll.no))}擲（＋${roll.mod + bonus}）${a.adv > 0 ? '・優勢' : ''}・成功率 ${pct(chance(roll.mod + bonus, x.dc, a.adv || 0))}</span>` : ''}</button>`;
      }).join('');
      body = `<p class="dice-enc__open">${esc(M ? M.open : R.open)}</p><div class="dice-opts">${acts}</div>`;
    }
    return `${hud(r, st.done || st.offer ? '' : 'room')}<article class="dice-enc dice-room"><div class="dice-room__head"><img src="${ic(img)}" alt=""><div><small>小房間</small><h1>${esc(title)}</h1></div></div>${body}${chatOpts(r)}</article>`;
  }

  // 搭話（湘 11/29）：排在選項最後，要擲魅力；沒過就不理你。結果留在畫面上
  function chatOpts(r) {
    const here = r.stop ? r.stop.type : r.at; const lc = r.lastChat && r.lastChat.here === here ? r.lastChat : null;
    const res = lc ? `<div class="dice-chatres">${rollBox(lc)}${lc.ok ? '' : `<p class="dice-enc__open">${esc([].concat(SIDES[lc.key].chatNo || `${SIDES[lc.key].npc}沒有理你們。`)[lc.die % [].concat(SIDES[lc.key].chatNo || 1).length])}</p>`}${lc.ok ? `<button type="button" class="dice-text" data-chat-replay="${lc.key}">重看剛才的對話</button>` : ''}</div>` : '';
    const opts = dice.chatsHere(r).map((k) => { const sd = SIDES[k]; const dc = sd.chatDc || 10; const rl = dice.bestRoller(r.team, 'cha', CHARACTERS);
      return `<button type="button" class="dice-opt is-chat" data-chat="${k}"><b>💬 跟${esc(sd.npc)}搭話</b><small>${esc(sd.npc)}就在附近</small><span>魅力・難度 ${dc}　由${esc(nameOf(rl.no))}擲（＋${rl.mod}）・成功率 ${pct(chance(rl.mod, dc))}　不扣燭火，搭完回到這裡繼續選</span></button>`; }).join('');
    return res || opts ? `${res}${opts ? `<div class="dice-opts">${opts}</div>` : ''}` : '';
  }

  function NPCS_ART(name) { const a = { 雷格: 'npc-reg-v3', 薇拉: 'npc-vera-v3', 伊萊恩: 'npc-elaine-v3', 咕嚕金: 'npc-goblin-gulujin-v3' }[name]; return a ? `<img class="is-npc" src="assets/storybooks/dice/${a}.webp" alt="">` : `<img src="${ic('room-mystery')}" alt="">`; }

  // 封面：人物的過往（有寫好的支線才顯示）
  function sidesHtml() {
    const list = Object.entries(SIDES).filter(([, x]) => x.parts.length);
    if (!list.length) return '';
    const got = d().sides || {};
    return `<section class="dice-panel"><h2>人物的過往</h2><div class="dice-sides">${list.map(([k, x]) => {
      const n = Math.min(got[k] || 0, x.parts.length); const all = n >= x.parts.length;
      return `<div class="dice-side${all ? ' is-done' : ''}">${NPCS_ART(x.npc)}<div><b>${esc(x.npc)}・${esc(x.title)}</b><small>${'●'.repeat(n)}${'○'.repeat(x.parts.length - n)}</small>${all && x.keepsake ? `<span class="dice-keep">${x.keepsake.img ? `<img src="${ic(x.keepsake.img)}" alt="">` : ''}<span><b>信物：${esc(x.keepsake.name)}</b><small>${esc(x.keepsake.desc)}</small></span></span>` : ''}${all && x.ach ? `<small class="is-ach">支線成就：${esc(x.ach.name)}</small>` : ''}${all && x.epilogue ? `<button type="button" class="dice-text" data-side-epi="${k}">重看後日談</button>` : ''}</div></div>`;
    }).join('')}</div><p class="dice-note">在路上跟他們聊聊，也許會發現一扇陌生的門。</p></section>`;
  }

  // ── E13 ──
  function finalHtml(r) {
    const open = dice.finalChoices(r); const locked = dice.lockedChoices(r);
    const fr = r.finalRoll && !r.finalRoll.ok ? r.finalRoll : null;
    return `${hud(r, 'final')}<article class="dice-enc"><div class="dice-enc__scene" style="${sceneBg('lair')}"><small>E13・終局</small><h1>${FINAL.prompt}</h1></div>
      <p class="dice-enc__open">${esc(HATCH.open)}</p>
      ${fr ? `${rollBox(fr)}<p class="dice-extra">${esc(FINAL.choices.find((c) => c.page === fr.page).roll.fail)}</p>` : ''}${finalNote ? `<p class="dice-extra">${esc(finalNote)}</p>` : ''}
      <div class="dice-opts">${open.map((c) => {
        const roll = c.roll && dice.bestRoller(r.team, c.roll.ab, CHARACTERS); const a = r.armed || {}; const mod = roll ? roll.mod + (a.charm ? 2 : 0) : 0; // 護符、優勢在這裡也有效
        return `<button type="button" class="dice-opt is-final" data-final="${c.page}"><b>${esc(c.label)}</b><small>${esc(c.desc)}</small>${roll ? `<span>要擲骰：${ABILITIES[c.roll.ab]}・難度 ${c.roll.dc}　由${esc(nameOf(roll.no))}擲（＋${mod}）${a.adv > 0 ? '・優勢' : ''}・成功率 ${pct(chance(mod, c.roll.dc, a.adv || 0))}。${dice.bagHas(r, 'feather') ? '沒過的話，命運羽毛會自動重擲一次。再沒過，' : '沒過的話，'}這個選項會消失，不扣燭火。</span>` : ''}</button>`;
      }).join('')}
      ${locked.map((c) => `<div class="dice-opt is-locked"><b>？？？</b><small>還缺：${c.need.filter((n) => !dice.has(r, n)).map(esc).join('、')}</small></div>`).join('')}</div>
      <p class="dice-note">這一趟拿到：${[...r.clues, ...r.items].map(esc).join('、') || '沒有線索'}</p>
      <button type="button" class="dice-text" data-act="hatch">重看孵化</button></article>`;
  }

  // 回家的路上：同行的三位各說一句，好感 +6（每位每天一次，今天加過的不寫）
  const homeHtml = (x) => x.home?.length ? `<section class="dice-home"><h2>回家的路上</h2>${x.home.map(({ no, text }) => { const up = x.bond.find((b) => b.no === no)?.added || 0; return `<div class="dice-home__one"><img data-no="${no}" alt=""><p><b>${esc(nameOf(no))}${up ? `<em>♡+${up}</em>` : ''}</b>${esc(text)}</p></div>`; }).join('')}</section>` : '';

  function endHtml() {
    const x = lastResult; const pg = PAGES[x.page];
    const gains = [...(x.sides || []).map((sx) => `${SIDES[sx.key].npc}的過往：第 ${sx.part + 1} 段${sx.complete ? '（全部看完！）' : ''}`), x.daily ? `今日委託「${DAILY.find((g) => g.id === x.daily).title}」完成！` : '', x.fossils ? `化石 ＋${x.fossils}` : '', x.eggs ? `骰命蛋 ＋1${x.dayFirst && !x.first ? '（今天第一趟必給）' : ''}（到培育的蛋架收）` : '', x.allNow ? `稱號「${WITNESS_TITLE.name}」` : ''].filter(Boolean);
    const scene = x.page === '05' ? 'town' : x.page === '06' ? 'ruins' : x.page === '04' || x.page === '07' ? 'lab' : 'lair'; // 跟這一頁的劇場同一張場景（湘 11/29）
    return `<article class="dice-endcard" style="background-image:linear-gradient(180deg, rgba(24,14,14,.62), rgba(24,14,14,.9)),url('assets/scene/dice/${scene}.webp')"><small>命運書頁・${pg.num}${x.first ? '・第一次翻到' : ''}</small><h1>《${esc(pg.title)}》</h1><p class="dice-cover__quote">${esc(pg.sub)}</p>
      <dl><dt>得到</dt><dd>${esc(pg.gain)}</dd><dt>失去</dt><dd>${esc(pg.loss)}</dd></dl>
      <p class="dice-ach">結局成就：${esc(pg.ach)}</p>
      ${gains.length ? `<ul class="dice-fx">${gains.map((g) => `<li class="is-up">${esc(g)}</li>`).join('')}</ul>` : '<p class="dice-note">這一頁之前翻過了，這次沒有多拿到骰命蛋。</p>'}
      ${homeHtml(x)}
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
    else if (r.stop) html = stopHtml(r);
    else if (r.at === 'E13') html = finalHtml(r);
    else html = encounterHtml(r);
    root.innerHTML = `<div class="dice-book" data-mode="${mode}">${html}</div>`;
    fillPortraits();
    const die = root.querySelector('.dice-d20[data-die]');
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
    if (r.stop) return render(); // 岔路、小房間：不播劇場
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
      const out = dice.finishRun(s, Math.random, Date.now(), CHARACTERS);
      if (!out) return null;
      s.fossils = (s.fossils || 0) + out.fossils;
      if (out.eggs) s.gifts.eggs.push({ egg: 'dice', from: `dice-page-${out.page}`, at: new Date().toISOString() });
      out.bond = bookTogether(s, out.team, 'dice', todayKey()); // 同行的三位：好感比照出門一趟（健檢 E9，湘 12/23）
      out.home = walkHome(out.team);
      return out;
    });
    if (!t?.result) return render();
    lastResult = t.result; mode = 'end'; render();
    await theater(pageStory(lastResult.page, lastResult.team, lastResult.flags));
    for (const x of lastResult.sides || []) {
      const sd = SIDES[x.key];
      if (x.complete) { if (sd.epilogue) await theater(sideStory(x.key, 0, null, 'epilogue')); toast(`🎁 ${sd.npc}的過往全部看完了！${sd.keepsake ? `拿到信物「${sd.keepsake.name}」。` : ''}`); }
    }
    if (lastResult.tix === 'bonus') toast('🕯️ 今天三趟燭火都燒完了……補你一張冒險卷，再試一次吧！');
    if (lastResult.tix === 'title') toast(`🎲 骰子今天真的不站你這邊……拿到稱號「${dice.UNLUCKY_TITLE.name}」，可以到稱號櫃戴上。`);
    if (lastResult.allNow) { await theater(libraryStory()); toast(`🏅 八頁收齊！拿到稱號「${WITNESS_TITLE.name}」，可以到稱號櫃戴上。`); }
    render();
    onBond(lastResult.bond.filter((b) => b.up.length));
  }

  root.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button'); if (!b || b.disabled || busy) return;
    const act = b.dataset.act;
    if (b.dataset.replay) { await theater(pageStory(b.dataset.replay, d().team || [], d().pageFlags?.[b.dataset.replay] || [])); return; }
    if (b.dataset.filter) { filter = b.dataset.filter; return render(); }
    if (b.dataset.pick) {
      const no = b.dataset.pick;
      if (pick.includes(no)) pick = pick.filter((x) => x !== no);
      else if (pick.length < dice.TEAM_SIZE) pick = [...pick, no];
      else toast('已經選滿三位了，先點上面的位置換人。');
      return render();
    }
    if (b.dataset.sel) { sel = sel === b.dataset.sel ? null : b.dataset.sel; note = ''; return render(); }
    if (b.dataset.use) {
      const [t, k] = b.dataset.use.split(':'); let out = null;
      await save((s) => { const r = dice.ensureDice(s).run; if (!r) return; out = t === 'i' ? dice.useItem(r, k) : dice.useSkill(r, k, CHARACTERS); });
      sel = null; note = out ? (t === 'i' ? `用了${BAG[k].name}。` : `${CLASSES[k].name}用了「${SKILLS[k].name}」。`) : '現在不能用。';
      scoutFx = Boolean(out) && k === 'ranger'; render(); scoutFx = false; return;
    }
    if (b.dataset.door) {
      const i = Number(b.dataset.door); sel = null; note = '';
      await save((s) => { const r = dice.ensureDice(s).run; if (r?.stop) dice.chooseDoor(r, i); });
      const r = run();
      if (r?.stop?.type === 'side') { // 進門才知道是誰：播過往，沒有擲骰就直接看完
        render(); await theater(sideStory(r.stop.side, r.stop.part, r, 'past'));
        if (!SIDES[r.stop.side].parts[r.stop.part]?.roll) await save((s) => { const rr = dice.ensureDice(s).run; if (rr?.stop?.type === 'side') dice.roomAct(rr, 'go', CHARACTERS); });
        return render();
      }
      return afterStep();
    }
    if (b.dataset.chat) {
      const k = b.dataset.chat;
      const lc = await save((s) => { const r = dice.ensureDice(s).run; return r ? dice.chatRoll(r, k, CHARACTERS) : null; });
      delete root.dataset.rolled; render();
      root.querySelector('.dice-chatres')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      if (!lc?.result?.ok) return; // update() 回傳 { result }
      await new Promise((res) => setTimeout(res, 1100));
      const r = run(); await theater(sideStory(k, r.sideNext?.[k] || 0, r, 'chat'));
      return;
    }
    if (b.dataset.chatReplay) {
      const k = b.dataset.chatReplay; const r = run(); await theater(sideStory(k, r.sideNext?.[k] || 0, r, 'chat'));
      return;
    }
    if (b.dataset.sideEpi) { await theater(sideStory(b.dataset.sideEpi, 0, null, 'epilogue')); return; }
    if (act === 'side-replay') { const r = run(); if (r?.stop?.type === 'side') await theater(sideStory(r.stop.side, r.stop.part, r, 'past')); return; }
    if (b.dataset.room) {
      const k = b.dataset.room; delete root.dataset.rolled; sel = null; note = '';
      await save((s) => { const r = dice.ensureDice(s).run; if (r?.stop) dice.roomAct(r, k, CHARACTERS); });
      return render();
    }
    if (b.dataset.save) {
      const how = b.dataset.save; delete root.dataset.rolled;
      await save((s) => { const r = dice.ensureDice(s).run; if (r?.pending?.wait) dice.resolveFail(r, how, CHARACTERS); });
      return render();
    }
    if (act === 'leave') {
      await save((s) => { const r = dice.ensureDice(s).run; if (r?.stop?.done) dice.leaveRoom(r); });
      return afterStep();
    }
    if (b.dataset.unpick) { pick = pick.filter((x) => x !== b.dataset.unpick); return render(); }
    if (b.dataset.opt) {
      const i = Number(b.dataset.opt); sel = null; note = '';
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
      if (!IS_TEST && !dice.storyOpen()) return render();
      if (lacking()) return render();
      if (dice.tixLeft(st()) <= 0) { toast('今天的冒險卷用完了，明天再來翻開書吧。'); return render(); }
      mode = 'team'; pick = (d().team || []).filter((no) => st().dex?.[no]);
      if (!d().runs && !openingSeen()) { render(); await theater(openingStory(pick)); markOpening(); }
      return render();
    }
    if (act === 'go') {
      if (pick.length !== dice.TEAM_SIZE || (!IS_TEST && !dice.storyOpen())) return render();
      const ok = await save((s) => { const dd = dice.ensureDice(s); if (dd.run) return true; const used = dice.useTix(s); if (!used) return false; dd.run = dice.newRun(pick, Math.random, Date.now(), { ...(dd.sides || {}) }, { ...(dd.hints || {}) }); if (used === 'extra') dd.run.paid = true; dice.packSupply(dd, dd.run); dd.team = [...pick]; return true; });
      if (ok && !ok.result) { toast('今天的冒險卷用完了，明天再來翻開書吧。'); mode = 'cover'; return render(); }
      mode = 'run'; return afterStep();
    }
    if (act === 'again') {
      sel = null; note = ''; delete root.dataset.rolled;
      await save((s) => { const r = dice.ensureDice(s).run; if (r) dice.again(r); });
      return render();
    }
    if (act === 'next') {
      sel = null; note = '';
      await save((s) => { const r = dice.ensureDice(s).run; if (r) dice.advance(r); });
      return afterStep();
    }
    if (act === 'resume') { mode = 'run'; const r = run(); return r?.end ? finish() : r?.at === 'E13' && !d().hatched ? afterStep() : render(); }
    if (act === 'cover') { mode = 'cover'; lastResult = null; return render(); }
    if (act === 'opening') { const n = lacking(); await theater(openingStory(d().team || [], { closeLabel: '回到封面', ...(n ? { endNote: `再孵出 ${n} 位居民，就能翻開第一頁。` } : {}) })); markOpening(); return; }
    if (act === 'incubate') { goIncubate(); return; }
    if (act === 'tide') { goTide(); return; }
    if (act === 'pv') { openPv(); return; }
    if (act === 'library') { await theater(libraryStory()); return; }
    if (act === 'notice') { await theater(noticeStory(d().team || [])); return; }
    if (act === 'theater') { await theater(encounterStory(run().at, run().team)); return; }
    if (act === 'hatch') { await theater(hatchStory(run().team, run().stance)); return; }
  });

  return { update: () => { if (mode !== 'end') mode = null; render(); } };
}
