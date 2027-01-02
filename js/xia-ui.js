// 夏宅的畫面（湘 12/19 企劃，12/24 正式服開放）：像培育室一樣獨立一頁。上面是家宅（背景跟著家宅階段換、傍晚 5 點後夜景），
// 下面五個分頁：家宅（家人狀態＋擺設）／起源（章節＋個人故事）／棲川（派人打工）／餐桌（叫回家吃飯）／相簿。
// 規則在 xia.js，文字在 xia-data.js，劇場在 xia-theater.js。存檔一律走 update(fn)。
import { WISH_EGG } from './egg-names.js';
import { PEOPLE, BROTHERS, HOUSES, JOBS, JOB_ORDER, KINDS, CHAPTERS, DECOR, DECOR_ORDER, DECOR_SPOT, DECOR_ART, DECOR_PHOTO, PEOPLE_SPOT, ROOM_LAYERS, ROOM_PEOPLE, ON_TABLE, ALBUM, CALL_LINES, STORIES, STORY_MEALS, XIA, SCENES } from './xia-data.js';
// 打工小圖：湘 12/19 畫的八個地點小圖示（沒有的就裁劇場背景）
const JOB_ICON = { casino: 'icon-casino', letters: 'icon-letters', flea: 'icon-market', gym: 'icon-gym', rumor: 'icon-alley', clinic: 'icon-clinic', street: 'icon-street', books: 'icon-books' };
const jobPic = (jid) => JOB_ICON[jid] ? `<span class="xia-job__pic is-icon" style="background-image:url('assets/xia/${JOB_ICON[jid]}.webp')"></span>` : `<span class="xia-job__pic" style="background-image:url('${SCENES[JOBS[jid].scene]}')"></span>`;
import * as xia from './xia.js';
import * as daily from './xia-daily.js';
import { EVENTS, EVENT_IDS, BOND_SCENES } from './xia-events.js';
import { prologueStory, chapterStory, jobStory, dinnerStory, decorStory, personalStory, eventStory, bondStory, sceneAt } from './xia-theater.js';
import { dishById } from './kitchen.js';
import { createLove } from './xia-love-ui.js';
import { createMemory } from './xia-memory-ui.js';
import { wed, atWen, wenRoom, wenPics, wenThumb, seatLine, WEN_FACE } from './xia-wen.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 擺設視窗用的圖：湘 12/21 畫的單張圖；小湘的畫每一階段都不一樣，一階段一張；沒有單張圖的、搬家以後換了樣子的，用湘房間圖的那一角當照片（DECOR_PHOTO）
const HANG = new Set(['name', 'mirror']); // 掛在牆上的，圖放中間
const isPhoto = (id, lv) => Boolean(DECOR_PHOTO[id]?.includes(lv));
const standsOn = (lv, base) => Object.entries(ROOM_LAYERS[lv]?.needs || {}).filter(([, v]) => v === base).map(([k]) => k); // 擺在 base 上面的（沙發上的棉被、Lv.4 鞋櫃上的檯燈和百合）
const shorts = (ids) => ids.map((k) => DECOR_SPOT[k].short).join('、');
const decorPic = (id, lv) => (isPhoto(id, lv) ? `assets/xia/photo-${id}-${lv}.webp` : `assets/xia/item-${id}${id === 'name' ? `-${lv}` : ''}.webp`);
const TABS = [['home', '家宅'], ['origin', '起源'], ['city', '棲川'], ['table', '餐桌'], ['album', '相簿']];
const left = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); return h ? `${h} 小時 ${m} 分` : m ? `${m} 分 ${s % 60} 秒` : `${s} 秒`; };

// 「起源」的章節可以收合（湘 1/3 選 A 整季收合）：點標題收起／打開。沒動過的照 open（看完的收著、正在看的打開），動過的這台裝置記得
const FOLD_KEY = 'siang-collector:xia-fold:v1';
const folds = () => { try { return JSON.parse(localStorage.getItem(FOLD_KEY)) || {}; } catch { return {}; } };
const fold = (key, title, count, open, body, cls = '') => { const mine = folds()[key]; const on = typeof mine === 'boolean' ? mine : open;
  return `<section class="xia-panel xia-fold ${cls}"><h2><button type="button" data-fold="${key}" aria-expanded="${on}">${title}<span>${count}</span><i aria-hidden="true"></i></button></h2><div class="xia-fold__body"${on ? '' : ' hidden'}>${body}</div></section>`; };
function toggleFold(b) { const on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); b.closest('.xia-fold').querySelector('.xia-fold__body').hidden = !on; try { localStorage.setItem(FOLD_KEY, JSON.stringify({ ...folds(), [b.dataset.fold]: on })); } catch { /* 存不了就這次有效 */ } }

export function createXiaBook({ root, getState, update, playTheater = (id, done) => done(), toast = () => {}, onBegin = () => {}, speed = 1, now = () => new Date() }) {
  const play = (id) => new Promise((res) => (id ? playTheater(id, res) : res()));
  let tab = 'home'; let who = null; let arrange = false; let seats = {}; let sulk = {}; let busy = false; let timer = null;
  async function save(fn) { if (busy) return null; busy = true; try { return await update(fn); } finally { busy = false; } }
  const resultOf = (t, key) => t?.result?.[key]; // updateState 回 { state, result }
  const view = () => xia.ensureXia({ xia: structuredClone(getState().xia || {}) }); // 只拿來看，不會動到存檔
  const love = createLove({ view, save: (fn) => save(fn), play, toast, render: () => render(), goTable: () => { tab = 'table'; render(); }, now, fold }); // 第二季
  const memory = createMemory({ view, save: (fn) => save(fn), play, toast, render: () => render(), goTab: (k) => { tab = k; render(); root.querySelector('.xia-tabs')?.scrollIntoView({ block: 'start' }); }, now }); // 大哥的記憶修復
  const level = () => xia.shownLevel(view()); // 展示的是哪一間家：點擺設播的那一段、劇場的背景都跟著它

  // 打開夏宅、或開著的時候換日：抽今天家裡的事；羈絆早就滿 100 的，卡片補進圖鑑
  let woke = '';
  async function wake() {
    const s = view(); if (!s.chapter) return;
    const due = xia.cardsDue(getState(), s); const need = daily.today(s, now()) ? '' : xia.dayOf(now());
    const eggs = xia.eggsDue(s); const wen = xia.wenDue(getState(), s) ? 'wen' : ''; const key = `${need}|${due.join()}|${eggs || ''}${wen}`; if (key === '||' || key === woke) return;
    const t = await save((st) => ({ r: { cards: xia.grantCards(st, now()), rolled: daily.roll(st, now()), eggs: xia.grantEggs(st, now()), wen: xia.grantWen(st, now()) } })); const r = resultOf(t, 'r');
    if (!r) return; // 正在存別的，下一秒再來
    woke = key; render();
    const names = r.cards.filter((id) => id !== 'xiang').map((id) => PEOPLE[id].name);
    if (names.length) toast(`${names.join('、')}的羈絆滿了，卡片進了圖鑑。到「起源」看那天的事。`);
  }
  // 剛滿 100：先演那天的事，圖鑑登錄的小卡片等劇場關掉會自己跳
  async function celebrate(cards = []) {
    for (const id of cards.filter((c) => BOND_SCENES[c])) { await play(bondStory(id, level())); toast(`${PEOPLE[id].name}的羈絆滿了，卡片進了圖鑑。`); }
  }

  // 家宅＝整頁房間（湘 12/20 選 A＋C）：家宅階段的房間圖當背景，回家的人站在房間裡、出門的人縮在左下角，
  // 擺出來的擺設放在固定位置（點了重看那一段）；右上「擺設」進擺設模式：房間暗下來、空位亮出來，點了先跳視窗（openBox）看圖和效果再買；收著的、擺好的也從這裡換。
  let wenSay = ''; // 在聞家點了哪一樣
  function wenHero(s) {
    const night = xia.isNight(now()); const r = wenRoom(s, { night, say: wenSay, esc }); const ate = xia.dinnerDone(s, now());
    return `<header class="xia-hero"><div class="xia-room is-layered is-wen" style="--house:url('${new URL(r.bg, document.baseURI).href}')">${r.html}
        <div class="xia-hero__top"><div><h1>聞家</h1>${chipBtn('聞家的客廳')}</div></div></div><div class="xia-wen-note" aria-live="polite">${r.note}</div>
      <dl class="xia-stats"><div><dt>夏宅資金</dt><dd>${s.fund}</dd></div><div><dt>今晚</dt><dd>${ate ? '吃過了' : `${xia.portions(s)} 份`}</dd></div><div><dt>${night ? '🌙 晚上' : '☀ 白天'}</dt><dd>${night ? '叫回家' : '出門打工'}</dd></div></dl></header>`;
  }
  function hero(s) {
    if (atWen(s)) return wenHero(s);
    const night = xia.isNight(now()); const t = now().getTime();
    const out = xia.notHome(s, now()); const ate = xia.dinnerDone(s, now());
    const ev = daily.today(s, now()); const say = !s.chapter ? '……' : ev && !ev.pick ? ev.def.cry : ate ? '今天大家都吃飽了。' : out.length ? (night ? '哥哥們又沒回家吃飯了！幫我叫他回家～' : '哥哥們出門了，晚上要記得回來吃飯喔。') : '今天要煮什麼呢？';
    const away = xia.joined(s).filter((id) => { const j = xia.jobOf(s, id); return j && j.end > t; });
    const home = xia.joined(s).filter((id) => !away.includes(id)).sort((a, b) => (a === 'xiang' ? -1 : b === 'xiang' ? 1 : 0));
    const fossils = getState().fossils || 0;
    // 有分層圖的階段（ROOM_LAYERS）：家具照原圖位置疊上去，人跟家具一起依腳的高低排前後；沒有的照舊用固定位置＋單張圖
    const lv = xia.shownLevel(s); const h = HOUSES[lv]; const real = xia.houseLevel(s); const room = ROOM_LAYERS[lv]; const from = (id) => DECOR[id].house || 1; const shown = DECOR_ORDER.filter((id) => from(id) <= lv); const later = DECOR_ORDER.filter((id) => from(id) > lv && from(id) <= real); const spots = room ? room.people || ROOM_PEOPLE : PEOPLE_SPOT;
    const tableZ = room ? Math.round(room.layers.table[1] + room.layers.table[3]) : 0;
    const decor = DECOR_ORDER.map((id) => { const d = DECOR[id]; const p = DECOR_SPOT[id]; const on = xia.placed(s, id); const lock = d.owner && !s.people[d.owner]?.joined;
      const L = room?.layers[id]; const base = ON_TABLE.includes(id) ? 'table' : room?.needs?.[id]; const needTable = room && base && !xia.placed(s, base); // 桌上小物要先有餐桌、棉被要先有沙發、Lv.4 檯燈和百合要先有鞋櫃
      if (from(id) > lv) return ''; // 這一間家還沒有這樣東西
      if (L && on) { const z = ON_TABLE.includes(id) ? tableZ + 1 : L[4] ?? Math.round(L[1] + L[3]);
        return needTable ? '' : `<button type="button" class="xia-thing is-on is-layer" style="left:${L[0]}%;top:${L[1]}%;width:${L[2]}%;z-index:${z}" data-decor-see="${id}" aria-label="${esc(d.name)}：看那一段"><img src="${room.dir}cut-${id}.webp" alt=""></button>`; }
      const sp = room?.slots[id]; const pos = sp ? `left:${sp[0]}%;top:${sp[1]}%`
        : `left:${p.x}%;top:${p.y}%;z-index:${Math.round(p.y)};${on && DECOR_ART.has(id) ? `width:${p.w}%` : `min-width:${p.w}%`}`; // 越下面越前面；有圖照比例畫，名牌和空位用最小寬度
      if (on) return `<button type="button" class="xia-thing is-on${DECOR_ART.has(id) ? ' has-art' : ''}" style="${pos}" data-decor-see="${id}" aria-label="${esc(d.name)}：看那一段">${DECOR_ART.has(id) ? `<img src="assets/xia/item-${id}.webp" alt="">` : `<span>${esc(p.short)}</span>`}</button>`;
      if (!arrange || needTable) return ''; // 桌上的小物等餐桌擺好才亮
      if (s.decor[id]) return `<button type="button" class="xia-thing is-kept" style="${pos}" data-decor="${id}"><span>${esc(p.short)}<small>收著</small></span></button>`;
      return lock ? `<span class="xia-thing is-lock" style="${pos}"><span>${esc(p.short)}<small>等${esc(PEOPLE[d.owner].short)}</small></span></span>`
        : `<button type="button" class="xia-thing is-empty" style="${pos}" data-decor="${id}"><span>${esc(p.short)}<small>${d.cost} 化石</small></span></button>`; }).join('');
    const extra = room?.extra ? Object.entries(room.extra).filter(([, e]) => xia.placed(s, e.with)).map(([k, e]) => `<span class="xia-thing is-layer is-flat" style="left:${e.at[0]}%;top:${e.at[1]}%;width:${e.at[2]}%;z-index:${e.at[4]}"><img src="${room.dir}cut-${k}.webp" alt=""></span>`).join('') : ''; // 地毯這種跟著別樣東西出現的
    const people = home.map((id, i) => { const [x, bt] = spots[i % spots.length]; const z = room ? Math.round(100 - bt) : 20 - Math.floor(bt);
      return `<span class="xia-dweller" style="left:${x}%;bottom:${bt}%;z-index:${z}"><img src="${PEOPLE[id].art}" alt="${esc(PEOPLE[id].name)}在家" loading="lazy"></span>`; }).join('');
    const xi = home.indexOf('xiang'); const [sx, sb] = spots[Math.max(0, xi)];
    return `<header class="xia-hero${night ? ' is-night' : ''}${arrange ? ' is-arrange' : ''}">
      <div class="xia-room${room ? ' is-layered' : ''}" style="--house:url('${new URL(h.bg, document.baseURI).href}')">
        ${room ? `<div class="xia-room__things">${extra}${decor}${people}</div>` : `<div class="xia-room__things">${decor}</div><div class="xia-room__people">${people}</div>`}
        ${!arrange && xi >= 0 ? `<p class="xia-bubble" style="${sb + 24 > 58 ? `left:${Math.min(52, sx + 9)}%;bottom:${sb + 12}%` : `left:${Math.min(62, Math.max(4, sx - 14))}%;bottom:${sb + 24}%`}">${esc(say)}</p>` : ''}
        ${!arrange && lv === 4 ? memory.door(s) : ''}<div class="xia-hero__top"><div><h1>${XIA.name}</h1>${arrange && real > 1 ? '' : chip(s, lv)}</div>
          <button type="button" class="xia-arrange" data-act="arrange" aria-pressed="${arrange}">${arrange ? '✓ 擺好了' : '🪑 擺設'}</button></div>
        ${!arrange && away.length ? `<div class="xia-away"><small>出門中</small><div>${away.map((id) => `<img src="${PEOPLE[id].face}" alt="${esc(PEOPLE[id].name)}出門中">`).join('')}</div></div>` : ''}
      </div>
      ${arrange && real > 1 ? `<div class="xia-arrange-home">${chip(s, lv)}</div>` : ''}${arrange ? `<p class="xia-note xia-arrange-hint">點亮著的空位，先看它的樣子和效果，再決定要不要買。擺好的點一下可以收起來，收著也有效果。虛線淡的要等那位哥哥回家；桌上的小東西要先擺好餐桌${[...new Set(Object.values(room?.needs || {}))].map((k) => `，${shorts(standsOn(lv, k))}要先有${DECOR_SPOT[k].short}`).join('')}。${later.length ? `${[...new Set(later.map(from))].map((k, i) => `${shorts(later.filter((id) => from(id) === k))}要 Lv.${k}${i ? '' : `${HOUSES[k + 1] ? ' 以上' : ' '}的家才擺得下`}`).join('，')}。` : ''}${real < 4 ? '搬家以後還會多出新的東西。' : ''}</p>` : ''}
      <dl class="xia-stats">${arrange ? `<div><dt>化石</dt><dd>${fossils}</dd></div><div><dt>已擺</dt><dd>${shown.filter((id) => xia.placed(s, id)).length}／${shown.length}</dd></div><div><dt>夏宅資金</dt><dd>${s.fund}</dd></div>`
        : `<div><dt>夏宅資金</dt><dd>${s.fund}</dd></div><div><dt>今晚</dt><dd>${ate ? '吃過了' : `${xia.portions(s)} 份`}</dd></div><div><dt>${night ? '🌙 晚上' : '☀ 白天'}</dt><dd>${night ? '叫回家' : '出門打工'}</dd></div>`}</dl>
    </header>`;
  }

  // 展示哪一間家（湘 12/27「可以讓他們自己選擇要展示 lv 幾的家嗎」）：搬過家以後，點房子的名字跳出每一間的照片，住過的都能選。擺設模式把名字移到房間下面，才不會蓋住空位
  const homeCard = (s, lv) => { const on = !atWen(s) && xia.shownLevel(s) === lv; const real = xia.houseLevel(s);
    return lv > real ? `<span class="xia-home is-lock"><span class="xia-home__pic"><i>翻開第 ${CHAPTERS.find((c) => c.house === lv).n} 章<br>就搬過去</i></span><b>・・・</b><small>Lv.${lv}・還沒搬</small></span>`
      : `<button type="button" class="xia-home${on ? ' is-on' : ''}" data-show="${lv}" aria-pressed="${on}"><span class="xia-home__pic"><img src="assets/xia/home-${lv}.webp" alt="">${on ? '<em>展示中</em>' : ''}</span><b>${esc(HOUSES[lv].name)}</b><small>Lv.${lv}${lv === real ? '・現在住' : ''}</small></button>`; };
  const wenCard = (s) => `<button type="button" class="xia-home${atWen(s) ? ' is-on' : ''}" data-show="wen" aria-pressed="${atWen(s)}"><span class="xia-home__pic"><img src="${wenThumb(s)}" alt="">${atWen(s) ? '<em>展示中</em>' : ''}</span><b>聞家的客廳</b><small>聞止水和夏湘的家</small></button>`;
  const homeCards = (s) => Object.keys(HOUSES).map((k) => homeCard(s, Number(k))).join('') + (wed(s) ? wenCard(s) : '');
  const chipBtn = (name) => `<button type="button" class="xia-chip is-btn" data-act="homes" aria-label="${name}，換一間家展示">${name}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></button>`;
  function chip(s, lv) { const name = `${esc(HOUSES[lv].name)}・Lv.${lv}`; return xia.houseLevel(s) > 1 || wed(s) ? chipBtn(name) : `<span class="xia-chip">${name}</span>`; }
  let homes = null;
  function openHomes() {
    if (!homes) { homes = document.createElement('dialog'); homes.className = 'xia-box xia-homes'; homes.setAttribute('aria-label', '展示哪一間家'); homes.addEventListener('click', (e) => { const b = e.target.closest('[data-show]'); if (b) void showHome(b.dataset.show === 'wen' ? 'wen' : Number(b.dataset.show)); if (b || e.target === homes || e.target.closest('[data-box]')) homes.close(); }); document.body.append(homes); }
    const s = view(); homes.innerHTML = `<div class="xia-homes__card"><button type="button" class="xia-box__x" data-box="close" aria-label="關掉">×</button><h2>展示哪一間家</h2><p class="xia-box__note">只換房間的樣子。晚餐份數和擺設效果，都照現在住的 Lv.${xia.houseLevel(s)}。</p><div class="xia-homes__grid">${homeCards(s)}</div></div>`;
    if (!homes.open) homes.showModal();
  }
  // 換過去：先把那一間的圖載好再換，畫面才不會一塊一塊冒出來（最多等 3 秒）。連點兩間只換最後點的；沒網路、房間圖拿不到就留在原來那間
  const roomPics = (s, lv) => { const R = ROOM_LAYERS[lv]; const cut = (k) => `${R.dir}cut-${k}.webp`; return [HOUSES[lv].bg, ...Object.keys(R.layers).filter((id) => xia.placed(s, id)).map(cut), ...Object.entries(R.extra || {}).filter(([, e]) => xia.placed(s, e.with)).map(([k]) => cut(k))]; };
  const getPic = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = src; });
  let moving = 0;
  async function showHome(lv) {
    const cur = atWen(view()) ? 'wen' : level(); const n = ++moving; const room = () => root.querySelector('.xia-room'); room()?.classList.toggle('is-moving', lv !== cur);
    if (lv === cur) return; // 還沒換過去就點回原來那間：留著
    const ok = await Promise.race([Promise.all((lv === 'wen' ? wenPics(view()) : roomPics(view(), lv)).map(getPic)).then(([bg]) => bg), new Promise((res) => { setTimeout(res, 3000, true); })]);
    if (n !== moving) return;
    const r = ok ? resultOf(await save((st) => ({ r: lv === 'wen' ? xia.showWen(st) : xia.showHouse(st, lv) })), 'r') : '那一間的圖沒有載到，等有網路再換。';
    if (r?.wen) { arrange = false; wenSay = ''; } render(); if (r?.lv || r?.wen) room()?.classList.add('is-moved'); else if (r) toast(r);
  }

  function cover() {
    return `<section class="xia-cover"><img class="xia-egg" src="assets/xia/egg-v2.webp" alt=""><small>異世・${XIA.world}｜${XIA.theme}</small><h1>${XIA.name}</h1><p>${['在棲川市開始畏懼', '他們的名字以前，', '他們不過是一群', '連飯都吃不起的小孩子。'].map((t, i) => `<span class="xia-nb">${t}</span>${i === 1 ? '<br>' : ''}`).join('')}</p>
      <button type="button" class="xia-primary" data-act="prologue">翻開前導</button><p class="xia-note">他們小時候過得不好。故事裡有家暴、打架和流血的段落，先跟你說一聲。</p></section>`;
  }

  // 用「・」接起來的短句：要換行就換在「・」後面，不把一截字拆成兩行
  const dots = (...list) => list.map((t) => `<span class="xia-nb">${t}</span>`).join('・');
  const evilBar = (v) => `<span class="xia-bar${v >= 70 ? ' is-hot' : ''}" title="惡值 ${v}"><i style="width:${v}%"></i></span>`;
  function personCard(s, id) {
    const p = s.people[id]; const j = xia.jobOf(s, id); const ate = xia.ateToday(s, now()).includes(id);
    const st = j ? (j.end <= now().getTime() ? '<em class="is-back">回來了</em>' : `<em>${esc(JOBS[j.job].name)}・<span data-end="${j.end}">${left(j.end - now().getTime())}</span></em>`) : ate ? '<em class="is-fed">吃飽了</em>' : id === 'xiang' ? '<em>在家等</em>' : xia.isNight(now()) ? '<em>還沒回家吃飯</em>' : '<em>在家</em>';
    // 羈絆滿 100 送卡（湘 12/24）：滿之前是金色的條，滿了寫已進圖鑑。小湘的卡前導就有了，只寫數字
    const bond = id === 'xiang' ? `羈絆 <i>${p.bond}</i>` : xia.bondFull(s, id) ? `羈絆 <i>${p.bond}</i><em class="is-card">✦ 已進圖鑑</em>`
      : `羈絆 <span class="xia-bar is-gold"><i style="width:${p.bond / xia.BOND_CARD * 100}%"></i></span> <i>${p.bond}／${xia.BOND_CARD}</i>`;
    return `<div class="xia-person"><img src="${PEOPLE[id].face}" alt="" loading="lazy"><div><b>${esc(PEOPLE[id].name)}<small>${id === 'xiang' ? PEOPLE[id].no : `${PEOPLE[id].short}・${PEOPLE[id].no}`}</small></b><span class="xia-state">${st}<small>吃過 ${p.meals} 頓晚餐</small></span>
      <span class="xia-meter">惡值 ${evilBar(p.evil)} <i>${p.evil}</i></span><span class="xia-meter">${bond}</span></div></div>`;
  }

  // 今天家裡（湘 12/24「補」）：每天一件小事，挑一個人去處理，看他怎麼處理。樣式：上面照片、下面米色紙（湘 12/24 選 A）
  const page = (id, w, foot, tag = 'button') => `<${tag} ${tag === 'button' ? 'type="button" ' : ''}class="xia-page" ${tag === 'button' ? `data-event="${id}" data-pick="${w}"` : ''}><img src="${PEOPLE[w].face}" alt="" loading="lazy"><span>${esc(EVENTS[id].picks[w].diary)}<small>${foot}</small></span></${tag}>`;
  const whoWent = (w) => (w === 'xiang' ? '小湘自己去的' : `${PEOPLE[w].short}去的`);
  const hand = (w, p, attr, no = '') => `<button type="button" class="xia-hand" ${attr} ${no ? 'disabled' : ''}><img src="${PEOPLE[w].face}" alt=""><span><b>${esc(PEOPLE[w].short)}${no ? `<em>${no}</em>` : ''}</b><small>${no === '還沒回家' ? '・・・' : `「${esc(p.say)}」`}</small></span></button>`;
  function todayPanel(s) {
    const ev = daily.today(s, now()); if (!ev) return '';
    const e = ev.def; const pic = `<div class="xia-today__pic" style="background-image:url('${SCENES[sceneAt(e.scene, daily.houseOf(s, ev.id))]}')"><small>今天家裡</small><h2>${esc(e.title)}</h2></div>`;
    const again = globalThis.__SIANG_TEST__ ? '<button type="button" class="xia-text" data-act="reroll">換一件（測試服才有）</button>' : '';
    const body = ev.pick ? `${page(ev.id, ev.pick, dots('小湘的日記', whoWent(ev.pick), '再看一次'))}<p class="xia-today__ask">明天家裡又會有新的事。日記收在「相簿」。</p>`
      : `<p class="xia-today__hook">${esc(e.hook)}</p><p class="xia-today__ask">你想交給誰？</p><div class="xia-hands">${Object.entries(e.picks).map(([w, p]) => hand(w, p, `data-hand="${w}"`, daily.cannot(s, w, now()))).join('')}</div>`;
    return `<section class="xia-today${ev.pick ? ' is-done' : ''}">${pic}<div class="xia-today__body">${body}${again}</div></section>`;
  }

  // 夏宅蛋（湘 12/30）：手上幾顆、怎麼拿、收到幾張
  function eggPanel(s) {
    if (!xia.eggOn()) return '';
    const st = getState(); const have = (st.gifts?.eggs || []).filter((e) => e.egg === 'xia').length; const { got, all } = xia.eggCards(st);
    const more = s.chapter < CHAPTERS.length ? '每翻完一章送 1 顆。' : '每一章的都送完了。';
    return `<section class="xia-panel"><h2>夏宅蛋 <span>${got}／${all}</span></h2><div class="xia-eggs"><img src="assets/xia/egg-v2.webp" alt="" loading="lazy"><p><b>手上有 ${have} 顆</b>${more}每週第一次六個哥哥都回家吃晚餐，再送 2 顆。<small>${xia.weekEggDone(s, now()) ? '這週的已經送了，下週一再來。' : '這週還沒送。'}到培育室的「選擇蛋」就能孵。</small></p></div>
      ${globalThis.__SIANG_TEST__ ? '<button type="button" class="xia-text" data-act="test-eggs">拿 10 顆（測試服才有）</button>' : ''}</section>`;
  }

  function homeTab(s) {
    const back = xia.doneJobs(s, now());
    const owned = Object.keys(s.decor).length;
    return `${back.length ? `<button type="button" class="xia-primary xia-back" data-act="collect">${back.map((j) => PEOPLE[j.who].name).join('、')}回來了，看看帶了什麼</button>` : ''}${todayPanel(s)}
      <section class="xia-panel"><h2>家人 <span>${xia.joined(s).length}／7</span></h2><div class="xia-people">${xia.joined(s).map((id) => personCard(s, id)).join('')}</div>
      ${BROTHERS.filter((b) => !s.people[b]?.joined).length ? `<p class="xia-note">還有 ${BROTHERS.filter((b) => !s.people[b]?.joined).length} 個哥哥沒回家。存夠夏宅資金，到「起源」翻下一章。</p>` : ''}</section>
      ${eggPanel(s)}
      <section class="xia-panel"><h2>家裡的擺設 <span>${owned}／${DECOR_ORDER.filter((id) => (DECOR[id].house || 1) <= xia.houseLevel(s)).length}</span></h2><p class="xia-note">按房間右上的「🪑 擺設」，空位會在房間裡亮出來，點一下看圖和效果，用化石買。買了就一直有效，要擺出來還是先收著都可以；點房間裡的擺設可以重看那一段，搬家以後每樣東西都會多一段新的。${xia.houseLevel(s) > 1 ? '想看以前的家，點房間左上房子的名字就能換，擺設也會說那時候的那一段。' : ''}</p>
        ${owned ? `<ul class="xia-owned">${DECOR_ORDER.filter((id) => s.decor[id]).map((id) => `<li><b>${esc(DECOR[id].name)}${xia.placed(s, id) ? '' : '<em>收著</em>'}</b><small>${esc(DECOR[id].fxText)}</small></li>`).join('')}</ul>` : ''}</section>`;
  }

  // 測試服專用：湘看圖、看台詞不用等存錢和吃飯；只播劇場，不寫存檔
  function peekPanel(s) {
    if (!globalThis.__SIANG_TEST__) return '';
    const row = (label, list) => `<div class="xia-peek"><b>${label}</b>${list.map(([attr, text]) => `<button type="button" ${attr}>${esc(text)}</button>`).join('')}</div>`;
    return `<section class="xia-panel"><h2>直接看 <span>測試服才有</span></h2><p class="xia-note">不用存錢、不用等吃飯，點了就播。只是先看，進度不會變。</p>
      ${row('章節', CHAPTERS.map((c) => [`data-chapter="${c.n}"`, `${c.n}　${c.title}`]))}${row('過去', BROTHERS.map((b) => [`data-story="${b}"`, PEOPLE[b].name]))}${row('羈絆滿 100 的那天', BROTHERS.map((b) => [`data-bond="${b}"`, BOND_SCENES[b].title]))}${row('打工', JOB_ORDER.map((j) => [`data-peek-job="${j}"`, JOBS[j].name]))}
      <details class="xia-more"><summary>今天家裡：${EVENT_IDS.length} 件事、${daily.ENDINGS} 種結局</summary>${EVENT_IDS.map((id) => row(EVENTS[id].title, Object.keys(EVENTS[id].picks).map((w) => [`data-event="${id}" data-pick="${w}"`, PEOPLE[w].short]))).join('')}</details></section>
      <section class="xia-panel"><h2>羈絆直接加滿 <span>測試服才有</span></h2><p class="xia-note">這一排會真的改測試服的進度：羈絆加到 ${xia.BOND_CARD}，演那天的事，卡片進圖鑑。</p>
      <div class="xia-peek">${xia.brothersIn(s).map((b) => `<button type="button" data-fill="${b}" ${xia.bondFull(s, b) ? 'disabled' : ''}>${esc(PEOPLE[b].name)}${xia.bondFull(s, b) ? '（滿了）' : ''}</button>`).join('')}</div></section>`;
  }

  function originTab(s) {
    const info = xia.advanceInfo(s); const ch = info.ch;
    const told = BROTHERS.filter((b) => s.people[b]?.joined && xia.storyOpen(s, b)).length;
    return `${fold('child', '童年篇', `${s.chapter}／${CHAPTERS.length}`, Boolean(ch), `<ol class="xia-chapters"><li class="is-seen"><b>前導</b><span>八席</span><button type="button" class="xia-text" data-act="replay-prologue">重看</button></li>${CHAPTERS.map((c) => { const seen = s.chapter >= c.n; return `<li class="${seen ? 'is-seen' : c === ch ? 'is-next' : ''}"><b>第 ${c.n} 章</b><span>${seen ? esc(c.title) : '・・・'}</span>${seen ? `<button type="button" class="xia-text" data-chapter="${c.n}">重看</button>` : c.who ? `<small>${esc(PEOPLE[c.who].short)}回家</small>` : '<small>季終</small>'}</li>`; }).join('')}</ol>
      ${ch ? `<div class="xia-next"><p>下一章要存到 <b>${ch.cost}</b> 夏宅資金（現在 ${s.fund}）</p><span class="xia-bar is-gold"><i style="width:${Math.min(100, Math.round(s.fund / ch.cost * 100))}%"></i></span>
        <button type="button" class="xia-primary" data-act="advance" ${info.ok ? '' : 'disabled'}>${info.ok ? `翻開第 ${ch.n} 章` : esc(info.why)}</button></div>` : '<p class="xia-note">童年篇看完了。第二季在下面。</p>'}`)}${memory.panel(s)}${love.panel(s)}
      ${fold('past', '他們的過去', `${told}／${BROTHERS.length}`, Boolean(ch), `<p class="xia-note">跟哥哥一起吃 ${STORY_MEALS} 次晚餐，他才會說起自己的事。</p>
        <div class="xia-stories">${BROTHERS.filter((b) => s.people[b]?.joined).map((b) => { const open = xia.storyOpen(s, b); return `<button type="button" class="xia-story${open ? ' is-on' : ''}" ${open ? `data-story="${b}"` : 'disabled'}><img src="${PEOPLE[b].face}" alt=""><span><b>${esc(PEOPLE[b].name)}</b><small>${open ? `《${esc(STORIES[b].title)}》` : `一起吃飯 ${s.people[b].meals}／${STORY_MEALS}`}</small></span></button>`; }).join('')}</div>
        <h3>羈絆滿 ${xia.BOND_CARD} 的那天</h3><p class="xia-note">一起吃飯、交給他家裡的事，羈絆都會增加。滿 ${xia.BOND_CARD}，他的卡片會進圖鑑。</p>
        <div class="xia-stories">${xia.brothersIn(s).map((b) => { const open = xia.bondFull(s, b); return `<button type="button" class="xia-story${open ? ' is-on' : ''}" ${open ? `data-bond="${b}"` : 'disabled'}><img src="${PEOPLE[b].face}" alt=""><span><b>${esc(PEOPLE[b].name)}</b><small>${open ? `《${esc(BOND_SCENES[b].title)}》` : `羈絆 ${s.people[b].bond}／${xia.BOND_CARD}`}</small></span></button>`; }).join('')}</div>`)}${peekPanel(s)}`;
  }

  // 這份工今天還帶得回什麼：拿滿的寫拿滿了；碎片寫手上有幾片
  const extraText = (s, jid) => xia.extrasOf(s, jid, now()).map((e) => (e.n ? `${e.name} +${e.n}` : `${e.name}（今天拿滿了）`) + (e.key === 'frag' ? `（有 ${s.frag} 片，滿 ${xia.FRAG_PER_EGG} 片換一顆${WISH_EGG}）` : '')).join('、');
  function cityTab(s) {
    const free = xia.joined(s).filter((id) => !xia.jobOf(s, id)); const back = xia.doneJobs(s, now());
    if (who && !free.includes(who)) who = null;
    const f = xia.fx(s);
    return `<figure class="xia-map"><img src="assets/xia/map.webp" alt="棲川地圖：賭場、拳館、市場、巷口、診所、菜市場、書攤" loading="lazy"></figure><section class="xia-panel"><h2>派誰出門</h2><p class="xia-note">照真實時間出門，回來帶夏宅資金和一小段故事。狠的工作錢多，但惡值會漲；惡值太高的人派出去容易出事。小湘只能接溫和的工作。</p>
      <div class="xia-who">${free.length ? free.map((id) => `<button type="button" class="xia-pick${who === id ? ' is-on' : ''}" data-who="${id}" aria-pressed="${who === id}"><img src="${PEOPLE[id].face}" alt=""><span>${esc(PEOPLE[id].short)}</span><i>惡 ${s.people[id].evil}</i></button>`).join('') : back.length ? '' : '<p class="xia-note">大家都出門了。</p>'}</div>
      ${back.length ? `<p class="xia-note">${back.map((j) => esc(PEOPLE[j.who].name)).join('、')}回來了。先到「家宅」收下帶回來的東西，才能再派出門。</p>` : ''}
      <p class="xia-note">今天的副獎：${dots(...xia.dailyExtras(s, now()).map((e) => `${e.name} ${e.got}／${e.cap}`))}</p></section>
      ${who ? `<section class="xia-panel"><h2>${esc(PEOPLE[who].name)}今天去哪裡？</h2><div class="xia-jobs">${JOB_ORDER.map((jid) => { const j = JOBS[jid]; const k = KINDS[j.kind]; const err = xia.canTake(s, who, jid, now()); const risk = xia.riskOf(s, who, jid);
        return `<button type="button" class="xia-job is-${j.kind}" data-job="${jid}" ${err ? 'disabled' : ''}>${jobPic(jid)}<span class="xia-job__text"><b>${esc(j.name)}<em>${k.label}</em>${j.best === who ? '<em class="is-best">最擅長</em>' : ''}</b>
          <small>${dots(`${xia.minutesOf(s, jid)} 分鐘`, `資金 ${k.fund[0]}～${k.fund[1]}${j.best === who ? ' ×1.5' : ''}`, `惡值 ${k.evil > 0 ? '+' : ''}${k.evil}`)}</small><small>副獎：${extraText(s, jid)}</small>
          ${f.odds && k.risk ? `<small class="xia-risk">出事機率 ${Math.round(risk * 100)}%</small>` : risk > 0 ? '<small class="xia-risk">惡值偏高，可能會出事</small>' : ''}${err ? `<small>${esc(err)}</small>` : ''}</span></button>`; }).join('')}</div></section>` : ''}`;
  }

  // 惡值高的哥哥叫不回來（湘 12/30）：頂嘴 → 小湘哭哭 → 投降回家
  const sulkBox = (id, on) => { const c = CALL_LINES[id]; const say = (w, line) => `<p class="xia-say${w === 'xiang' ? ' is-me' : ''}"><img src="${PEOPLE[w].face}" alt="${esc(PEOPLE[w].name)}"><span>${esc(line)}</span></p>`;
    if (sulk[id] === 'no') return `<div class="xia-sulk">${say(id, c.no)}<button type="button" class="xia-cry" data-cry="${id}">小湘哭哭</button></div>`;
    return sulk[id] === 'back' && on ? `<div class="xia-sulk">${say('xiang', c.cry)}${say(id, c.back)}</div>` : ''; };
  function tableTab(s) {
    const today = xia.ateToday(s, now());
    if (xia.dinnerDone(s, now())) return `<section class="xia-panel"><h2>今天的晚餐</h2><div class="xia-ate">${today.map((id) => `<span><img src="${PEOPLE[id].face}" alt="">${esc(PEOPLE[id].short)}${s.dinner.dish[id] ? `・${esc(dishById(s.dinner.dish[id])?.name || '')}` : ''}</span>`).join('')}${wed(s) ? `<span><img src="${WEN_FACE}" alt="">聞止水</span>` : ''}</div><p class="xia-note">${wed(s) ? `${seatLine(s, now())}<br>` : ''}明天再一起吃飯。</p></section>`;
    const bros = xia.brothersIn(s); const meals = Object.entries(getState().kitchen?.meals || {}).filter(([, c]) => c > 0);
    for (const k of Object.keys(seats)) if (!bros.includes(k) || xia.outOf(s, k, now())) delete seats[k];
    for (const k of Object.keys(sulk)) if (!xia.backtalk(s, k) || xia.outOf(s, k, now())) delete sulk[k];
    const used = (id) => Object.values(seats).filter((d) => d === id).length;
    return `<section class="xia-panel"><h2>叫誰回家吃飯 <span>${Object.keys(seats).length}／${xia.portions(s)} 份</span></h2>
      <p class="xia-note">點名字＝叫他回家。每個人面前放一道廚房煮好的菜（沒有就是家常便飯，效果少一點）。吃到喜歡的菜，惡值和羈絆效果加倍。</p>
      <div class="xia-seats">${bros.map((id) => { const on = id in seats; const j = xia.outOf(s, id, now()); const dish = seats[id] ? dishById(seats[id]) : null; const liked = dish && dish.ings.some((i) => PEOPLE[id].likes.includes(i));
        return `<div class="xia-seat${on ? ' is-on' : ''}"><button type="button" class="xia-call" data-call="${id}" ${j ? 'disabled' : ''} aria-pressed="${on}"><img src="${PEOPLE[id].face}" alt=""><span><b>${esc(PEOPLE[id].short)}</b><small>${j ? `還在打工・<span data-end="${j.end}">${left(j.end - now().getTime())}</span>` : on ? '回家了' : sulk[id] === 'no' ? '他說不回來' : xia.jobOf(s, id) ? '打工回來了' : xia.backtalk(s, id) && !sulk[id] ? '惡值很高，可能叫不回來' : '在外面晃'}</small></span></button>${sulkBox(id, on)}
          ${on ? `<label class="xia-dish"><span>放什麼菜</span><select data-dish="${id}"><option value="">家常便飯</option>${meals.map(([mid, c]) => `<option value="${mid}" ${seats[id] === mid ? 'selected' : ''} ${c - used(mid) + (seats[id] === mid ? 1 : 0) <= 0 ? 'disabled' : ''}>${esc(dishById(mid)?.name || mid)}（${c}）</option>`).join('')}</select></label>${liked ? '<small class="xia-like">♥ 他喜歡</small>' : `<small class="xia-hint">他喜歡：${esc(PEOPLE[id].dish)}</small>`}` : ''}</div>`; }).join('')}
        ${wed(s) ? `<div class="xia-seat is-on is-wen"><div class="xia-call"><img src="${WEN_FACE}" alt=""><span><b>聞止水</b><small>第八張椅子。跟夏湘一起回來，不算份數</small></span></div></div>` : ''}</div>
      <button type="button" class="xia-primary" data-act="dinner" ${Object.keys(seats).length ? '' : 'disabled'}>一起吃飯</button></section>`;
  }

  function albumTab(s) {
    return `<section class="xia-panel"><h2>家族相簿 <span>${Object.keys(s.album).length}／${Object.keys(ALBUM).length}</span></h2><div class="xia-album">${Object.entries(ALBUM).map(([k, a]) => { const on = s.album[k];
      return `<div class="xia-photo${on ? ' is-on' : ''}"><b>${on ? esc(a.title) : '・・・'}</b><small>${on ? esc(a.text) : `解鎖：${esc(a.hint)}`}</small></div>`; }).join('')}</div></section>${love.album(s)}${memoryPanel(s)}${diaryPanel(s)}`;
  }
  // 小湘的日記：今天家裡處理過的事都收在這裡，點一篇重看；沒看過的結局是問號
  const openDays = new Set();
  const faces = (s, id) => { const seen = daily.seenEnds(s, id); return Object.keys(EVENTS[id].picks).map((w) => (seen.includes(w) ? `<img src="${PEOPLE[w].face}" alt="${esc(PEOPLE[w].name)}" loading="lazy">` : '<i>?</i>')).join(''); };
  // 舊家回憶（湘 12/25）：舊公寓的事搬家後不會再發生，沒寫到的在這裡補寫，都寫完這一塊就收起來
  function memoryPanel(s) {
    const list = daily.memories(s, now()); if (!list.length) return '';
    return `<section class="xia-panel xia-old"><h2>舊家回憶 <span>還有 ${list.reduce((n, m) => n + m.left.length, 0)} 篇</span></h2><p class="xia-note">搬家以後，舊公寓的事不會再發生，小湘都還記得。點開來選一個人，她就補寫進日記。補寫的不會再加羈絆和資金。</p>
      <div class="xia-days">${list.map(({ id, left }) => `<details class="xia-day" data-day="old-${id}" ${openDays.has(`old-${id}`) ? 'open' : ''}><summary><b>${esc(EVENTS[id].title)}</b><span>${faces(s, id)}</span></summary>
        <div class="xia-old__page"><p>${esc(EVENTS[id].hook)}</p><p class="xia-today__ask">那天交給誰？</p><div class="xia-hands">${left.map((w) => hand(w, EVENTS[id].picks[w], `data-recall="${id}" data-pick="${w}"`)).join('')}</div></div></details>`).join('')}</div></section>`;
  }
  function diaryPanel(s) {
    const last = (id) => Object.values(s.diary[id] || {}).sort().pop() || '';
    const days = EVENT_IDS.filter((id) => daily.seenEnds(s, id).length).sort((a, b) => (last(a) < last(b) ? 1 : -1)); const got = days.reduce((n, id) => n + daily.seenEnds(s, id).length, 0);
    const day = (at) => { const d = new Date(at); return `${d.getMonth() + 1}/${d.getDate()}`; };
    return `<section class="xia-panel"><h2>小湘的日記 <span>${got}／${daily.ENDINGS}</span></h2><p class="xia-note">${days.length ? '家裡每天發生的事，小湘都寫下來了。同一件事下次換人去處理，就是另外一篇。' : '還沒有寫。到「家宅」看看今天家裡怎麼了。'}</p>
      ${days.length ? `<div class="xia-days">${days.map((id) => { const seen = daily.seenEnds(s, id);
        return `<details class="xia-day" data-day="${id}" ${openDays.has(id) ? 'open' : ''}><summary><b>${esc(EVENTS[id].title)}</b><span>${faces(s, id)}</span></summary>${seen.map((w) => page(id, w, dots(day(s.diary[id][w]), whoWent(w), '再看一次'))).join('')}</details>`; }).join('')}</div>` : ''}</section>`;
  }

  function render() {
    const s = view();
    if (!s.chapter) { root.innerHTML = `<div class="xia">${cover()}</div>`; return; }
    const body = { home: homeTab, origin: originTab, city: cityTab, table: tableTab, album: albumTab }[tab](s);
    root.innerHTML = `<div class="xia">${hero(s)}<nav class="xia-tabs" role="tablist">${TABS.map(([k, t]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${tab === k}">${t}</button>`).join('')}</nav><div class="xia-body">${body}</div></div>`;
  }
  function tick() {
    if (root.hidden) return;
    let back = false;
    root.querySelectorAll('[data-end]').forEach((n) => { const ms = Number(n.dataset.end) - now().getTime(); if (ms <= 0) back = true; else n.textContent = left(ms); });
    if (back) render();
    if (getState().xia?.chapter && getState().xia.event?.date !== xia.dayOf(now())) void wake(); // 開著的時候過了半夜
  }

  // 按「小湘哭哭」跳出大哭的圖（湘 1/1）：她先哭、哥哥馬上投降，點哪裡都能關；位子在底下已經排好了
  const CRY_PIC = 'assets/xia/xiang-cry.webp'; let cry = null;
  function cryPop(id) {
    const c = CALL_LINES[id]; if (!cry) { cry = document.createElement('dialog'); cry.className = 'xia-crypop'; cry.setAttribute('aria-label', '小湘哭哭'); cry.addEventListener('click', () => cry.close()); document.body.append(cry); }
    const say = (w, line) => `<p class="${w === 'xiang' ? 'is-me' : ''}"><img src="${PEOPLE[w].face}" alt="${esc(PEOPLE[w].name)}"><span>${esc(line)}</span></p>`;
    cry.innerHTML = `<div><img class="xia-crypop__pic" src="${CRY_PIC}" width="726" height="900" alt="小湘抱著便當盒，坐在家門口大哭">${say('xiang', c.cry)}${say(id, c.back)}<button type="button">不哭了</button></div>`; if (!cry.open) cry.showModal();
  }

  // 擺設的視窗（湘 12/25「買家具先跳出一個視窗，有家具的立繪，下面寫獲得了什麼、有什麼效果」「讓他們選要放還是不要放」）：
  // 空位 → 圖、效果、價錢，按了才扣化石 → 同一張變成「獲得」，擺上去或先收著。擺好的從這裡收起來。頁面常常整塊重畫，所以視窗放在 body 底下
  let box = null; let boxId = ''; let got = false;
  function boxHtml(s, id) {
    const d = DECOR[id]; const own = s.decor[id]; const on = xia.placed(s, id); const have = getState().fossils || 0; const lack = d.cost - have; const lv = xia.shownLevel(s);
    const above = standsOn(lv, id).filter((k) => xia.placed(s, k));
    const withIt = id === 'table' ? (ON_TABLE.some((k) => xia.placed(s, k)) ? '桌上的東西會跟著收，桌子擺回來就都回來。' : '') : above.length ? `上面的${shorts(above)}會跟著收，${DECOR_SPOT[id].short}擺回來就回來。` : '';
    // 底下那樣的視窗也能直接拿上面的來擺（玩家 12/28 回報：要放百合，一直跳出鞋櫃）
    const can = on ? (id === 'table' ? ON_TABLE : standsOn(lv, id)).filter((k) => !xia.placed(s, k) && (s.decor[k] || ((DECOR[k].house || 1) <= lv && (!DECOR[k].owner || s.people[DECOR[k].owner]?.joined)))) : [];
    const tops = can.length ? `<div class="xia-box__tops"><b>還能放在上面</b><div>${can.map((k) => `<button type="button" data-box="top" data-top="${k}">${esc(DECOR_SPOT[k].short)}<small>${s.decor[k] ? '收著' : `${DECOR[k].cost} 化石`}</small></button>`).join('')}</div></div>` : '';
    const tag = got ? '獲得' : on ? '擺在家裡' : own ? '收著' : '還沒買';
    const note = got ? '要擺出來嗎？先收著也有效果，之後按「🪑 擺設」再拿出來。' : on ? (withIt ? `收起來以後效果還在。${withIt}` : '收起來以後效果還在，隨時可以再擺。') : own ? '收著也有效果，想看到它就擺出來。' : '買了就一直有效果，要不要擺出來都可以。';
    const btn = (act, text, sub = '', off = false) => `<button type="button" class="xia-box__btn${sub ? ' is-sub' : ''}" data-box="${act}" ${off ? 'disabled' : ''}>${text}</button>`;
    return `<div class="xia-box__card"><button type="button" class="xia-box__x" data-box="close" aria-label="關掉">×</button><small class="xia-box__tag">${tag}</small>
      <div class="xia-box__pic${isPhoto(id, lv) ? ' is-photo' : HANG.has(id) ? ' is-hang' : ''}" style="--house:url('${new URL(HOUSES[lv].bg, document.baseURI).href}')"><img src="${decorPic(id, lv)}" alt="${esc(d.name)}"></div>
      <div class="xia-box__body"><h2>${esc(d.name)}</h2><p class="xia-box__fx"><b>效果</b><span>${esc(d.fxText)}</span></p>
        ${own ? '' : `<p class="xia-box__fx is-cost"><b>價錢</b><span>${d.cost} 化石<small>你有 ${have.toLocaleString()}</small></span></p>`}<p class="xia-box__note">${note}</p>${tops}
        <div class="xia-box__btns">${got ? btn('place', '擺上去') + btn('keep', '先收著', 1) : on ? btn('stow', '收起來') + btn('see', '看那一段', 1) : own ? btn('place', '擺上去') + btn('close', '先不要', 1) : (lack > 0 ? btn('buy', `化石還差 ${lack}`, '', true) : btn('buy', '買下來')) + btn('close', '先不要', 1)}</div></div></div>`;
  }
  // 點到家具、但手指就在名牌上或旁邊 8px 內：算點名牌
  function labelNear(e) {
    const hit = [...root.querySelectorAll('.xia-thing[data-decor]')].map((n) => { const r = n.getBoundingClientRect(); return [Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)), n.dataset.decor]; }).sort((a, b) => a[0] - b[0])[0];
    return hit && e.detail && hit[0] <= 8 ? hit[1] : '';
  }
  function openBox(id) {
    if (!DECOR[id]) return;
    if (!box) { box = document.createElement('dialog'); box.className = 'xia-box'; box.addEventListener('click', onBox); box.addEventListener('close', () => { if (got) { got = false; toast('先收著了，想擺的時候按「🪑 擺設」。'); } }); document.body.append(box); }
    boxId = id; got = false; drawBox(); if (!box.open) box.showModal();
  }
  function drawBox() { box.classList.toggle('is-got', got); box.setAttribute('aria-label', DECOR[boxId].name); box.innerHTML = boxHtml(view(), boxId); }
  async function onBox(e) {
    if (e.target === box) { box.close(); return; }
    const act = e.target.closest('[data-box]')?.dataset.box; const id = boxId; if (!act) return;
    if (act === 'close' || act === 'keep') { box.close(); return; }
    if (act === 'top') { openBox(e.target.closest('[data-top]').dataset.top); return; }
    if (act === 'see') { box.close(); await play(decorStory(id, level())); return; }
    if (act === 'buy') {
      const t = await save((st) => ({ r: xia.buyDecor(st, id, now()) })); const r = resultOf(t, 'r'); if (!r) return;
      if (typeof r === 'string') { toast(r); return; }
      got = true; render(); drawBox(); return;
    }
    const t = await save((st) => ({ r: xia.placeDecor(st, id, act === 'place') })); const r = resultOf(t, 'r'); if (!r) return;
    got = false; box.close(); render(); if (typeof r === 'string') { toast(r); return; }
    if (r.first) await play(decorStory(id, level())); // 第一次擺出來才播那一段，之後點房間裡的它重看
    toast(r.on ? `擺上了${r.decor.name}：${r.decor.fxText}` : `${r.decor.name}收起來了，效果還在。`);
  }

  root.addEventListener('toggle', (e) => { const id = e.target.dataset?.day; if (id) openDays[e.target.open ? 'add' : 'delete'](id); }, true);
  root.addEventListener('change', (e) => { const sel = e.target.closest('[data-dish]'); if (sel) { seats[sel.dataset.dish] = sel.value || null; render(); } });
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.tab) { tab = b.dataset.tab; render(); return; }
    if (b.dataset.act === 'homes') { openHomes(); return; }
    if (b.dataset.wen) { wenSay = wenSay === b.dataset.wen ? '' : b.dataset.wen; render(); return; }
    if (b.dataset.love) { await love.click(b); return; }
    if (b.dataset.memory) { await memory.click(b); return; }
    if (b.dataset.who) { who = who === b.dataset.who ? null : b.dataset.who; render(); return; }
    if (b.dataset.cry) { const id = b.dataset.cry; if (Object.keys(seats).length >= xia.portions(view())) return toast('今天的份數滿了，先空一個位子給他。'); sulk[id] = 'back'; seats[id] = null; render(); cryPop(id); return; }
    if (b.dataset.call) { const id = b.dataset.call; const s = view(); if (id in seats) delete seats[id]; else if (Object.keys(seats).length >= xia.portions(s)) toast(`今天只準備得出 ${xia.portions(s)} 份。`); else if (xia.backtalk(s, id) && !sulk[id]) { sulk[id] = 'no'; new Image().src = CRY_PIC; } else if (sulk[id] !== 'no') seats[id] = null; render(); return; }
    if (b.dataset.chapter) { await play(chapterStory(Number(b.dataset.chapter))); return; }
    if (b.dataset.story) { await play(personalStory(b.dataset.story)); return; }
    if (b.dataset.bond) { await play(bondStory(b.dataset.bond, level())); return; }
    if (b.dataset.event) { await play(eventStory(b.dataset.event, b.dataset.pick, daily.houseOf(view(), b.dataset.event))); return; }
    if (b.dataset.recall) {
      const t = await save((st) => ({ r: daily.recall(st, b.dataset.recall, b.dataset.pick, now()) })); const r = resultOf(t, 'r');
      render(); if (typeof r === 'string') { toast(r); return; }
      if (r) { await play(eventStory(r.id, r.who, daily.houseOf(view(), r.id))); toast('小湘把這一篇補寫進日記了。'); }
      return;
    }
    if (b.dataset.hand) {
      const t = await save((st) => ({ r: daily.handle(st, b.dataset.hand, now()) })); const r = resultOf(t, 'r');
      if (typeof r === 'string') { toast(r); return; }
      if (r) { render(); await play(eventStory(r.id, r.who, daily.houseOf(view(), r.id))); toast(`${PEOPLE[r.who].name}：羈絆 +${r.bond}${r.evil ? `、惡值 ${r.evil}` : ''}${r.fund ? `，夏宅資金 +${r.fund}` : ''}`); await celebrate(r.cards); }
      return;
    }
    if (b.dataset.fill) { // 測試服：真的把羈絆加滿
      const id = b.dataset.fill; const t = await save((st) => { const x = xia.ensureXia(st); if (!globalThis.__SIANG_TEST__ || !x.people[id]) return { r: null }; x.people[id].bond = Math.max(x.people[id].bond, xia.BOND_CARD); return { r: xia.grantCards(st, now()) }; });
      const cards = resultOf(t, 'r'); if (cards) { render(); await celebrate([id]); }
      return;
    }
    if (b.dataset.peekJob) { const j = JOBS[b.dataset.peekJob]; await play(jobStory([{ job: b.dataset.peekJob, who: j.best, fund: KINDS[j.kind].fund[1], gains: [], full: [], accident: false }])); return; }
    if (b.dataset.decorSee && !arrange) { await play(decorStory(b.dataset.decorSee, level())); return; }
    if (b.dataset.fold) { toggleFold(b); return; }
    if (b.dataset.decor || b.dataset.decorSee) { openBox(b.dataset.decor || labelNear(e) || b.dataset.decorSee); return; }
    if (b.dataset.job) {
      const t = await save((st) => ({ r: xia.dispatch(st, who, b.dataset.job, now(), speed) })); const r = resultOf(t, 'r');
      if (typeof r === 'string') toast(r); else if (r) { toast(`${PEOPLE[r.job.who].name}出門了，${left(r.job.end - now().getTime())}後回來。`); who = null; render(); }
      return;
    }
    const act = b.dataset.act;
    if (act === 'replay-prologue') { await play(prologueStory()); return; } // 湘 12/21：前導看完要能重看
    if (act === 'arrange') { arrange = !arrange; render(); return; }
    if (act === 'reroll') { if (globalThis.__SIANG_TEST__) { await save((st) => ({ r: daily.reroll(st, now()) })); render(); } return; }
    if (act === 'test-eggs') { if (globalThis.__SIANG_TEST__) { await save((st) => { st.gifts ||= {}; st.gifts.eggs ||= []; for (let i = 0; i < 10; i += 1) st.gifts.eggs.push({ egg: 'xia', from: 'xia-test', at: now().toISOString() }); return { r: true }; }); render(); } return; }
    if (act === 'prologue') {
      await play(prologueStory());
      const t = await save((st) => ({ r: xia.begin(st, now()) }));
      if (resultOf(t, 'r')) { await play(chapterStory(1)); toast('小湘和大哥住進了漏風的公寓。'); }
      tab = 'home'; render(); void wake(); if (view().chapter) onBegin(); return;
    }
    if (act === 'collect') {
      const t = await save((st) => ({ r: xia.collect(st, now()) })); const list = resultOf(t, 'r') || [];
      render(); if (list.length) await play(jobStory(list)); render(); return;
    }
    if (act === 'advance') {
      const t = await save((st) => ({ r: xia.advance(st, now()) })); const r = resultOf(t, 'r');
      if (typeof r === 'string') { toast(r); return; }
      if (r) { render(); await play(chapterStory(r.chapter.n)); toast(r.joined ? `${PEOPLE[r.joined].name}回家了${r.houseUp ? `，家宅升級成「${r.houseUp.name}」，點點看搬過來的擺設。想看舊家，點房子的名字就能換` : ''}` : '童年篇・完'); render(); }
      return;
    }
    if (act === 'dinner') {
      const picks = Object.entries(seats).map(([w, dish]) => ({ who: w, dish }));
      const t = await save((st) => ({ r: xia.dinner(st, picks, now()) })); const r = resultOf(t, 'r');
      if (typeof r === 'string') { toast(r); return; }
      if (r) { seats = {}; sulk = {}; render(); await play(dinnerStory(r, seatLine(view(), now()))); await celebrate(r.cards); const story = r.seats.find((x) => x.storyReady); if (story) toast(`${PEOPLE[story.who].name}好像有話想說：到「起源」看他的過去。`); if (r.unlocked.length) toast(`相簿多了一張：${r.unlocked.map((k) => ALBUM[k].title).join('、')}`); render(); }
    }
  });

  return {
    update() { render(); void wake(); clearInterval(timer); timer = setInterval(tick, 1000); },
    stop() { clearInterval(timer); },
    open(t) { if (t) tab = t; render(); },
  };
}
