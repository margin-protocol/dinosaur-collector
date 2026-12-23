// 骰命之書 II《潮汐之下》的畫面（12/9 試玩版：CH01～02，測試服）。
// 封面（調查檔五格）→ 選職業 → 選三位同行居民 → 選存檔格 → 章節（場景正文、文件、擲骰、選項）→ 章末休息、存進調查檔。
// 規則在 tide.js，劇本在 tide-chNN.js（tools/tide-script.mjs 轉的）。存檔一律走 update(fn)，擲骰先存再畫，重開不能重擲。
import { CHARACTERS, thumbSources, loadWithFallback } from './eggs.js';
import { classOf, coverOf } from './dice.js';
import { BOOK, ART, PROFS, PROF_ORDER, NPCS, ITEMS, HATCH, SAID, CHAPTERS, SLOTS, COMP_PROF, COMP_SKILLS, QICHUAN_PROF, QICHUAN_ORDER, loadChapter, sceneArt, npcArt, npcGhost, musicFor, profArt } from './tide-data.js';
import * as tide from './tide.js';
import { bookTogether } from './together.js';
import { todayKey } from './wishes.js';
import BAD from './tide-bad.js';
import { feedStory, recapStory, compStory, compSay, compArt, coverName } from './tide-theater.js';
import { TI, tiDue, tiStory } from './tide-ti.js';
import { startTheaterMusic, stopTheaterMusic, musicOn, setMusicOn, pauseForHidden, playSfx } from './theater-music.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const STAT = { san: '理智', hp: '生命', res: '共振', fat: '疲勞' };
const signed = (v) => (v > 0 ? `+${v}` : `${v}`);
const when = (t) => { if (!t) return ''; const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

// 隱藏童謠四段（RULES 7-2；筆記原本四段都顯示第一段的歌詞，湘 12/10 第四輪試玩）
const stillMotion = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
const FRAG_TEXT = { 1: 'The sea has no eyes, / But it watches you sleep. / The sea has no mouth, / But it sings from the deep.', 2: 'The sea has no hands, / Yet it holds you so tight. / The sea has no dreams. / It is dreaming you tonight.', 3: 'Someone dreams behind your eyes, / Someone breathes beneath your skin.', 4: 'Are you sleeping, little darling? / Shall we let the others in?' };
export function createTideBook({ root, getState, update, toast = () => {}, playTheater = null, onBond = () => {} }) {
  // 劇場：每一步都先演一次（湘 12/10「全部都用演的」，原本兩句以上居民台詞才演），演完再看文字；調查筆記旁可以關
  const THEATER_KEY = 'siang-collector:tide-theater:v1';
  const theaterOn = () => { try { return localStorage.getItem(THEATER_KEY) !== 'off'; } catch { return true; } };
  const curScene = (r) => { const scs = [...(r?.frames || [])].reverse().map((f) => chap && tide.sceneOf(chap, f.id)).filter(Boolean); return scs.find((x) => x.bg) || scs[0] || null; };
  // 在地點裡（r.loc）：用地點自己的圖，不是 hub 場景的（湘 12/10 試玩：港口的漁夫、海岸、足跡都演成教堂）
  const locBg = (r) => { if (!r?.loc || !chap) return null; for (const f of [...(r.frames || [])].reverse()) { const l = tide.sceneOf(chap, f.id)?.locs?.find((x) => x.key === r.loc); if (l) return l.bg || null; } return null; };
  const curBg = (r) => { let bg = locBg(r) || curScene(r)?.bg || null; for (const e of r?.feed || []) if (e.bg) bg = e.bg; return bg; };
  const track = () => musicFor(curBg(run()), curScene(run())?.id);
  const recap = (r) => new Promise((done) => { const id = playTheater && theaterOn() && r?.ch ? recapStory(r.ch, curBg(r)) : null; if (!id) return done(); playTheater(id, done); });
  const stageFeed = (r) => new Promise((done) => {
    if (!playTheater || !theaterOn() || !r?.feed) return done();
    const sc = curScene(r);
    const id = feedStory(r.feed, { title: tide.cleanTitle(sc?.title), bg: locBg(r) || sc?.bg || null, // 地點（診所、港口…）用地點自己的圖（湘 12/10 試玩：劇場一直是教堂）
      res: r.res, san: r.san, id: sc?.id || '' });
    if (!id) return done(false); playTheater(id, () => done(true));
  });
  // 生命歸零：先演完這一步，再演湘寫的 BAD END〈未完成的紀錄〉（12/22 湘「要讓人走得到BAD END」）；書頁上也印一份，關掉劇場照樣看得到
  const stageBad = () => new Promise((done) => {
    if (run()?.wait?.kind !== 'dead' || !playTheater || !theaterOn()) return done(false);
    const id = feedStory(BAD.body, { title: BAD.title, bg: BAD.bg, id: 'BAD' });
    if (!id) return done(false); playTheater(id, () => done(true));
  });
  // 劇場演完直接捲到選項（湘 12/11）：剛剛演過的字不用再往下滑一次
  const toChoices = () => { const el = root?.querySelector('.tide-choices, [data-act="rest"]'); if (!el) return; const tall = el.getBoundingClientRect().height > innerHeight * 0.7; el.scrollIntoView({ block: tall ? 'start' : 'center', behavior: stillMotion() ? 'auto' : 'smooth' }); };
  document.addEventListener('visibilitychange', () => { if (mode === 'play' && !root?.hidden) pauseForHidden(document.hidden); });
  document.addEventListener('theater-music', (e) => { for (const b of root?.querySelectorAll('[data-act="music"]') || []) { b.classList.toggle('is-off', !e.detail.on); b.setAttribute('aria-pressed', String(e.detail.on)); } });
  let mode = 'cover'; let prof = null; let pick = []; let teamCls = 'all'; let slot = null; let busy = false; let notes = false; let chap = null; let chapId = null; let lastSnap = null; let savedTo = null; let ask = null; let fresh = false; // fresh：這次 render 是剛擲完骰，骰子要先轉再停（湘 12/10 要動畫）
  const t = () => getState().tide || {};
  const run = () => t().run || null;

  // ㄊㄧ彩蛋（湘 12/10）：劇場開著才演；遇到就記在這一份調查（run.ti）跟跨調查的 seen.ti。測試服可用 localStorage tide-ti-force=sailor,ghost 強制
  async function tiCheck(where) {
    const r = run(); if (!r || !playTheater || !theaterOn()) return;
    let force = null; try { const f = globalThis.__SIANG_TEST__ ? localStorage.getItem('tide-ti-force') || '' : ''; if (f) force = (k) => f.split(',').includes(k); } catch {}
    const kind = tiDue(r, where, where === 'rest' ? null : curBg(r), force); if (!kind) return;
    const seen = { ...(t().seen?.ti || {}) };
    const id = tiStory(kind, seen, where === 'rest' ? TI.ghost.bg : curBg(r));
    let gift = null; // 遇到就送那一位的潮汐蛋（湘 12/10「遇到ㄊㄧ就可以獲得ㄊㄧ」）
    await update((s) => { const tt = tide.ensureTide(s); if (!tt.run) return null; (tt.run.ti ||= {})[kind] = 1; const st = (tt.seen.ti ||= {}); if (!st[kind]) st[kind] = Date.now(); gift = tide.tiEgg(s, kind); return true; });
    await new Promise((done) => playTheater(id, done));
    if (!seen[kind]) toast(`調查筆記多了一頁：${TI[kind].name}`);
    if (gift) setTimeout(() => toast(`收到一顆潮汐蛋：${CHARACTERS[gift]?.name || 'ㄊㄧ'}會從這顆蛋出來。`), seen[kind] ? 0 : 2600);
  }

  async function save(fn) { if (busy) return null; busy = true; try { return await update(fn); } finally { busy = false; } }
  async function ensureChapter(id) {
    if (chapId !== id) { chap = await loadChapter(id); chapId = id; preloadArt(chap, id); }
    // 湘 12/11 第五輪：進新章的第一張圖還是會空 1～2 秒 → 讀這章時就順便先載下一章的圖
    const nx = String(Number(id) + 1).padStart(2, '0'); if (Number(nx) <= 10 && !preloadedCh.has(nx)) { preloadedCh.add(nx); setTimeout(() => loadChapter(nx).then((c) => preloadArt(c, nx)).catch(() => {}), 1500); }
    return chap;
  }
  const preloadedCh = new Set();
  // 湘 12/10 第四輪試玩：每段一出來都是空的深色框、4～6 秒圖才到 → 進章節就先把這章的場景圖一張張載好
  const preloaded = new Set();
  function preloadArt(ch, id) {
    const bgs = new Set(); const walk = (o) => { if (Array.isArray(o)) return o.forEach(walk); if (!o || typeof o !== 'object') return; if (typeof o.bg === 'string') bgs.add(o.bg); for (const k in o) if (o[k] && typeof o[k] === 'object') walk(o[k]); };
    walk(ch?.scenes); const res = run()?.res ?? null;
    const urls = [...bgs].map((bg) => sceneArt(bg, id, res)).filter((u) => !preloaded.has(u));
    urls.forEach((u, i) => setTimeout(() => { preloaded.add(u); const im = new Image(); im.decoding = 'async'; im.src = u; }, i * 120));
  }
  const mutate = (fn) => save((s) => { const r = tide.ensureTide(s).run; if (r) return fn(r, s); });

  // 還有沒存檔的調查時，開新的／讀調查檔之前先問一次（12/23：原本直接蓋掉，這一章的進度就沒了）
  const unsaved = () => { const r = run(); return Boolean(r && (r.pendingSnap || (r.ch && r.wait?.kind !== 'rested'))); };
  function askHtml() {
    const r = run();
    return `<section class="tide-panel" role="alertdialog" aria-labelledby="tide-ask"><h2 id="tide-ask">還有一份調查沒有存檔</h2>
      <p class="tide-note">${r.pendingSnap ? `CH${esc(r.chDone || r.wait?.done || '')} 讀完了，還沒存進調查檔。` : `CH${esc(r.ch)} 讀到一半。`}${ask.act === 'new' ? '開始新的調查' : '翻開調查檔'}以後，這段沒存的進度就找不回來了。</p>
      <button type="button" class="tide-primary" data-act="resume">${r.pendingSnap ? '先回去存檔' : `繼續原本的 CH${esc(r.ch)}`}</button>
      <button type="button" class="tide-text" data-act="ask-go">不要了，${ask.act === 'new' ? '開始新的調查' : '翻開調查檔'}</button></section>`;
  }

  // ── 封面 ──
  function coverHtml() {
    const r = run(); const files = t().files || [];
    return `<header class="tide-cover"><img src="${ART}cover.webp" alt=""><div><small>異世 ${BOOK.code}・${esc(BOOK.en)}</small><h1><span>${BOOK.name}</span><span>《${BOOK.title}》</span></h1><p>${esc(BOOK.year)}，${esc(BOOK.town)}。一封死者寄來的信，請你在大潮之前抵達。</p></div></header>
      <section class="tide-panel">
        ${r && (r.ch || r.pendingSnap) ? `<button type="button" class="tide-primary" data-act="resume">${r.pendingSnap ? `繼續調查｜CH${esc(r.chDone || r.wait?.done || '')} 結束，還沒存檔` : tide.chapterOpen(r.ch) ? `繼續調查｜CH${esc(r.ch)}` : `CH${esc(r.ch)} ${tide.openLabel(r.ch)}`}</button>` : ''}
        <button type="button" class="${r ? 'tide-text' : 'tide-primary'}" data-act="new">開始新的調查</button>
        <p class="tide-note">${openNote()}每章結束可以存進調查檔；同一格一路玩下去，才算同一次調查。</p>
      </section>
      <section class="tide-panel"><h2>調查檔</h2>
        <div class="tide-files">${Array.from({ length: SLOTS }, (_, i) => { const f = files[i]; const last = f ? Object.keys(f.snaps || {}).sort().pop() : null; const s = last ? f.snaps[last] : null;
          return f && s ? `<div class="tide-file"><img src="${profArt(f.prof)}" alt=""><div><b>${esc(f.name)}</b><small>CH${esc(last)} 結束・理智 ${s.san}・共振 ${s.res}・生命 ${s.hp}</small><small>${when(f.saved)}</small></div>${tide.chapterOpen(nextCh(last)) ? `<button type="button" class="tide-mini" data-file="${i}">接著玩 CH${nextCh(last)}</button>` : `<span class="tide-mini is-off">${last === CHAPTERS[CHAPTERS.length - 1] ? '調查結束' : CHAPTERS.includes(nextCh(last)) ? `CH${nextCh(last)} ${tide.openLabel(nextCh(last))}` : '下一章準備中'}</span>`}${replayHtml(f, i, last)}</div>`
            : `<div class="tide-file is-empty"><span>第 ${i + 1} 格・空</span></div>`; }).join('')}</div></section>`;
  }
  // 封面那行：還沒開完寫下一章哪天開，開完了寫十章都開了（12/22 總檢查：原本固定寫「十章都開了（測試服）」，正式服也會看到）
  function openNote() {
    const next = CHAPTERS.find((c) => !tide.chapterOpen(c)); if (!next) return '十章都開放了。';
    return `現在讀得到第 ${CHAPTERS.indexOf(next)} 章，第 ${Number(next)} 章 ${tide.openLabel(next)}，之後每天多一章。`;
  }
  // 從舊章接續（12/10）：這格存過的每一章快照都能從下一章重新翻開；存檔時這章之後的快照會被蓋掉
  function replayHtml(f, i, last) {
    const from = Object.keys(f.snaps || {}).sort().map(nextCh).filter((c) => CHAPTERS.includes(c) && c !== nextCh(last));
    if (!from.length) return '';
    return `<details class="tide-replay"><summary>從前面的章節重新翻開</summary><p class="tide-note">從這裡重玩，再存回這一格時，這章之後的進度會被新的蓋掉。</p><div>${from.map((c) => `<button type="button" class="tide-mini" data-file="${i}" data-from="${c}">CH${c}</button>`).join('')}</div></details>`;
  }
  const nextCh = (c) => CHAPTERS[CHAPTERS.indexOf(c) + 1] || String(Number(c) + 1).padStart(2, '0');

  function profHtml() {
    return `<section class="tide-panel"><h2>你的職業</h2><p class="tide-note">調查員就是你。職業決定你擅長的技能（其他技能都是 20）。</p>
      <div class="tide-profs">${PROF_ORDER.map((k) => { const p = PROFS[k]; return `<button type="button" class="tide-prof${prof === k ? ' is-on' : ''}" data-prof="${k}" aria-pressed="${prof === k}"><img src="${profArt(k)}" alt=""><span><b>${esc(p.name)}</b><small>${Object.entries(p.skills).map(([s, v]) => `${s} ${v}`).join('・')}</small><em>${esc(p.gift)}：${esc(p.giftText)}</em></span></button>`; }).join('')}</div>
      <div class="tide-row"><button type="button" class="tide-text" data-act="cover">返回</button><button type="button" class="tide-primary" data-act="team" ${prof ? '' : 'disabled'}>下一步</button></div></section>`;
  }

  function compHtml(team = [], ch) {
    const say = compSay(team, ch); if (!say.length) return '';
    return `<div class="tide-comp">${say.map((x) => `<div class="tide-comp__line"><img data-no="${esc(x.no)}"${x.cover ? ` data-cover="${esc(x.cover)}"` : ''} alt=""><p><b>${esc(CHARACTERS[x.no].name)}</b>「${esc(x.text)}」</p></div>`).join('')}</div>`;
  }

  // 棲川市的人（湘 12/11）：CH 系列看名字「・」後面是誰，封面八位看 COVER；其他居民照第一卷職業換算
  function personOf(no) {
    const cv = coverOf(no); if (cv) return cv;
    if (!no.startsWith('CH-')) return null;
    const who = (CHARACTERS[no]?.name || '').split('・').pop();
    return who === '小小湘' ? '小湘' : who.replace(/^小(?=ㄊㄧ|ㄅㄅ)/, '');
  }
  const clsOf = (no) => QICHUAN_PROF[personOf(no)] || COMP_PROF[classOf(no, CHARACTERS)] || '航海員';
  function teamHtml() {
    const s = getState(); const all = Object.keys(CHARACTERS).filter((no) => s.dex?.[no]);
    // 依職業分（湘 12/10）：同行居民用調查員的六種職業，跟自己同職業的不能帶；上面一排職業小標籤，點了只看那個職業
    const qi = (no) => { const i = QICHUAN_ORDER.indexOf(personOf(no)); return i < 0 ? 99 : i; };
    const owned = all.filter((no) => clsOf(no) !== prof).sort((a, b) => qi(a) - qi(b) || (a.startsWith('CH-') ? 0 : 1) - (b.startsWith('CH-') ? 0 : 1)); pick = pick.filter((no) => owned.includes(no));
    const groups = PROF_ORDER.filter((k) => owned.some((no) => clsOf(no) === k));
    if (teamCls !== 'all' && !groups.includes(teamCls)) teamCls = 'all';
    const shown = teamCls === 'all' ? owned : owned.filter((no) => clsOf(no) === teamCls);
    const chip = (k, label, n) => `<button type="button" class="tide-cls${teamCls === k ? ' is-on' : ''}" data-tcls="${esc(k)}" aria-pressed="${teamCls === k}">${esc(label)}<small>${n}</small></button>`;
    return `<section class="tide-panel"><h2>同行的三位居民 <span>${pick.length}／3</span></h2><p class="tide-note">他們不會走進霧汐鎮的事件裡，只在章節之間陪你說話。擅長的技能對上了，那次檢定多擲一顆十位骰（取小）。跟你同職業的居民這次不能同行。</p>
      ${groups.length > 1 ? `<div class="tide-clsbar">${chip('all', '全部', owned.length)}${groups.map((g) => chip(g, `${PROFS[g].name}・${COMP_SKILLS[g].join('、')}`, owned.filter((no) => clsOf(no) === g).length)).join('')}</div>` : ''}
      ${pick.length ? `<p class="tide-picked">已選：${pick.map((no) => esc(CHARACTERS[no]?.name || no)).join('、')}</p>` : ''}
      <div class="tide-res">${shown.map((no) => { const c = PROFS[clsOf(no)]; const sk = COMP_SKILLS[clsOf(no)]; const on = pick.includes(no);
        return `<button type="button" class="tide-pick${on ? ' is-on' : ''}" data-pick="${esc(no)}" aria-pressed="${on}"><img data-no="${esc(no)}"${/^\d+$/.test(no) || !coverName(no) ? '' : ` data-cover="${esc(coverName(no))}"`} alt=""><b>${esc(CHARACTERS[no].name)}</b><small>${esc(c?.name || '')}・${sk.join('、')}</small></button>`; }).join('') || '<p class="tide-note">還沒有居民可以同行。</p>'}</div>
      <div class="tide-row"><button type="button" class="tide-text" data-act="prof">返回</button><button type="button" class="tide-primary" data-act="slot" ${pick.length === 3 || (owned.length < 3 && pick.length === owned.length) ? '' : 'disabled'}>下一步</button></div></section>`;
  }

  function slotHtml() {
    const files = t().files || [];
    return `<section class="tide-panel"><h2>存在哪一格？</h2><p class="tide-note">每章結束會存進這一格。選有資料的格子，舊的調查會被這次覆蓋（第一章打完存檔時才會真的蓋掉）。</p>
      <div class="tide-files">${Array.from({ length: SLOTS }, (_, i) => { const f = files[i]; return `<button type="button" class="tide-file tide-slot${slot === i ? ' is-on' : ''}" data-slot="${i}"><b>第 ${i + 1} 格</b><small>${f ? `${esc(f.name)}（會被覆蓋）` : '空'}</small></button>`; }).join('')}</div>
      <div class="tide-row"><button type="button" class="tide-text" data-act="team">返回</button><button type="button" class="tide-primary" data-act="start" ${slot != null ? '' : 'disabled'}>出發前往霧汐鎮</button></div></section>`;
  }

  // ── 調查中 ──
  // 骰子還在轉的時候，上面的數值先停在擲骰前（湘 12/11 實機試玩：數值列先變，等於先爆結果）
  let held = null;
  function statsHtml(r) {
    const v = held || r;
    const bar = (k, max) => `<div class="tide-stat tide-stat--${k}${k === 'san' && v.san <= 30 ? ' is-low' : ''}${k === 'fat' && v.fat >= 80 ? ' is-low' : ''}"><span>${STAT[k]}</span><i><b style="width:${Math.round((v[k] / max) * 100)}%"></b></i><em>${k === 'san' && v.san <= 0 ? '—' : v[k]}</em></div>`;
    return `<div class="tide-stats">${bar('san', 100)}${bar('hp', 12)}${bar('res', 100)}${bar('fat', 100)}</div>`;
  }
  function releaseStats() {
    if (!held) return; held = null;
    const el = root?.querySelector('.tide-stats'); const r = run();
    if (el && r) el.outerHTML = statsHtml(r);
  }
  function barHtml(r) {
    return `<div class="tide-bar">${statsHtml(r)}
      <div class="tide-tools"><span>${r.ch ? `CH${esc(r.ch)}` : '調查結束'}・${esc(PROFS[r.prof].name)}</span>${r.prof === '神職人員' && !r.chUsed?.pray && ['opts', 'locs'].includes(r.wait?.kind) ? '<button type="button" class="tide-mini" data-act="pray">祈禱</button>' : ''}<button type="button" class="tide-mini" data-act="theater">劇場${theaterOn() ? '開' : '關'}</button><button type="button" class="tide-mini tide-mini--icon${musicOn() ? '' : ' is-off'}" data-act="music" aria-pressed="${musicOn()}" aria-label="配樂">♪</button><button type="button" class="tide-mini" data-act="notes">調查筆記</button><button type="button" class="tide-mini" data-act="cover">離開</button></div></div>`;
  }

  // 文件裡的欄位：{name} 研究者名字、{prof} 職業、{sleep} 昨晚睡法、{obs} 依睡法的臨床觀察
  function fill(l) {
    const r = run(); if (!r || !/\{/.test(l)) return l;
    const f = r.flags; const sleep = f.includes('睡法:清醒') ? 'Remained awake' : f.includes('睡法:休息') ? 'Brief rest' : 'Slept';
    const obs = f.includes('夢過海底房間') ? 'Patient has described a dream-space consistent with existing cases.' : f.includes('睡法:清醒') ? 'Patient remained awake throughout observation. Provisionally listed as a control case.' : f.includes('睡法:休息') ? 'Patient rested briefly. Data insufficient to confirm dream content.' : 'Patient completed a night of rest. No comparable dream description provided yet.';
    const named = r.name && !/・調查員$/.test(r.name); // 沒取名字時 r.name 是「醫師・調查員」，英文病歷上不要印職業標籤（湘 12/11 從頭玩）
    return l.replace('{name}', named ? r.name : 'Not recorded').replace('{prof}', ({ detective: 'Private Investigator', doctor: 'Physician', occultist: 'Occultist', reporter: 'Journalist', clergy: 'Clergy', sailor: 'Sailor' })[PROFS[r.prof]?.key] || '').replace('{sleep}', sleep).replace('{obs}', obs);
  }
  function docHtml(d) {
    d = { ...d, en: d.en.map(fill), zh: d.zh.map(fill) };
    // 歌詞卡：標題的 *斜體* 要轉成斜體、「 / 」是換行（湘 12/11 從頭玩：童謠卡直接露出星號和斜線）
    const lyric = (l) => rich(l).replace(/ \/ /g, '<br>');
    return `<figure class="tide-doc">${d.title ? `<figcaption>${lyric(d.title)}</figcaption>` : ''}${d.en.length ? `<div class="tide-doc__en">${d.en.map((l) => `<p>${lyric(l)}</p>`).join('')}</div>` : ''}${d.zh.length ? `<div class="tide-doc__zh">${d.zh.map((l) => `<p>${lyric(l)}</p>`).join('')}</div>` : ''}</figure>`;
  }
  const clueName = (n) => String(n).replace(/^職業[:：]\s*/, '職業觀察：'); // 職業線索的名字是「職業:更正啟事」（湘 12/11 第二輪：半形冒號）
  const itemName = (i) => String(i).replace(/^ITEM-[A-Z]+-\d+\s*/, ''); // 舊存檔的道具名稱前面帶編號（湘 12/11 試玩：畫面上印出 ITEM-MW-005）
  function rollHtml(x) {
    const ok = x.ok; const unit = x.unit ?? (x.roll % 10);
    const dice = x.tens.length > 1 ? `${x.net > 0 ? '加骰' : '減骰'}：擲出 ${x.tens.map((t) => (t * 10 + unit) || 100).join('、')}，取${x.net > 0 ? '小' : '大'}的 ${x.roll}` : '';
    const lv = Math.max(1, x.need || 1); const target = lv === 3 ? Math.floor(x.value / 5) : lv === 2 ? Math.floor(x.value / 2) : x.value; // 湘 12/10 試玩：判定要看得出門檻
    return `<div class="tide-roll${fresh ? ' is-pending' : ''} ${ok ? 'is-ok' : 'is-bad'}${x.grade === 4 ? ' is-crit' : ''}${x.grade === -1 ? ' is-fumble' : ''}"><span class="tide-roll__die" data-final="${x.roll}">${fresh && !stillMotion() ? '?' : x.roll}</span><div><b>${esc(x.skill)} ${x.value}｜${x.need > 1 ? `要${tide.LEVEL_NAME[x.need]}，` : ''}擲 ${target} 以下成功</b><small>${tide.GRADE_NAME[x.grade]}${x.pushed ? '（孤注一擲）' : ''}${x.why.length ? `・${x.why.join('、')}` : ''}${dice ? `・${dice}` : ''}${x.gift ? '・蛛絲馬跡：線索還是到手了' : ''}${x.fat ? `・疲勞 +${x.fat}` : ''}</small></div></div>`;
  }
  // 場景特效（湘 12/10 交四張）：疊在場景圖上。002 第六座位、007 人形輪廓看共振，RES 不夠就不出現；沒有圖的編號略過。
  function fxHtml(fx, res = 0) {
    const out = [];
    for (const id of fx || []) {
      if (id === 'FX-MW-002' && res >= 30) out.push(`<img class="tide-fx tide-fx--chair${res >= 45 ? ' is-strong' : ''}" src="${ART}fx-mw-002.webp" alt="">`);
      if (id === 'FX-MW-007' && res >= 45) out.push(`<img class="tide-fx tide-fx--outline" src="${ART}fx-mw-007.webp" alt="">`);
      if (id === 'FX-MW-014') out.push(`<img class="tide-fx tide-fx--shadow" src="${ART}fx-mw-014.webp" alt="">`);
      if (id === 'FX-MW-013') {
        for (let k = 1; k <= 8; k++) {
          const top = 12 + ((k * 37) % 68); const w = 12 + ((k * 7) % 4) * 4; const dur = 14 + ((k * 5) % 9); const delay = -((k * 3.7) % dur);
          out.push(`<img class="tide-fx tide-fx--fish${k % 3 === 0 ? ' is-back' : ''}" src="${ART}fx-mw-013-${k}.webp" alt="" style="top:${top}%;width:${w}%;animation-duration:${dur}s;animation-delay:${delay.toFixed(1)}s">`);
        }
      }
    }
    return out.length ? `<div class="tide-fx-layer" aria-hidden="true">${out.join('')}</div>` : '';
  }
  function feedHtml(r) {
    return r.feed.map((e) => {
      if (e.chapter) return `<header class="tide-chapter"><small>${esc(e.chapter)}${e.date ? `｜${esc(e.date)}` : ''}</small><h1>${esc(e.title)}</h1>${e.en ? `<p>${esc(e.en)}</p>` : ''}</header>`;
      if (e.scene != null) return `<div class="tide-scene">${e.scene ? `<h2>${esc(e.scene)}${e.en ? `<small>${esc(e.en)}</small>` : ''}</h2>` : ''}${e.time ? `<small class="tide-time">${esc(e.time)}</small>` : ''}${e.bg ? `<div class="tide-scene__img" style="background-image:url('${sceneArt(e.bg, r.ch, e.res ?? r.res)}')">${fxHtml(e.fx, e.res ?? r.res)}</div>` : ''}</div>`; // 湘 12/10 第四輪試玩：圖在標題上面會被當成上一段的圖 → 標題先、圖在下
      if (e.bg) return `<div class="tide-scene"><div class="tide-scene__img" style="background-image:url('${sceneArt(e.bg, r.ch, r.res)}')"></div></div>`;
      if (e.p != null) return `<p class="tide-p${/^[「『]/.test(e.p) ? ' is-say' : ''}${/^\*.*\*$/.test(e.p) ? ' is-em' : ''}">${rich(e.p)}</p>`;
      if (e.h) return `<h3 class="tide-h">${esc(e.h)}</h3>`;
      if (e.doc) return docHtml(e.doc);
      if (e.you) return `<p class="tide-you">${e.pushed ? '孤注一擲：' : ''}${esc(e.you)}</p>`;
      if (e.roll) return rollHtml(e.roll);
      if (e.sanity) { const s = e.sanity; return `<div class="tide-roll tide-sanity${fresh ? ' is-pending' : ''} ${s.pass ? 'is-ok' : 'is-bad'}"><span class="tide-roll__die" data-final="${s.roll}">${fresh && !stillMotion() ? '?' : s.roll}</span><div><b>心神檢定｜理智 ${s.san}，擲 ${s.san} 以下撐住</b><small>${s.pass ? '撐住了' : '動搖了'}（${s.a}／${s.b}）${s.loss ? `・理智 −${s.loss}` : ''}</small>${s.say ? `<em>${esc(s.say)}</em>` : ''}</div></div>`; }
      if (e.stat) return `<span class="tide-chip tide-chip--${e.stat}">${STAT[e.stat]} ${signed(e.d)}</span>`;
      if (e.clue) return `<div class="tide-get"><b>${e.main ? '主線線索' : '線索'}${e.partial ? '（殘缺）' : ''}</b>${esc(e.id ? `${e.id} ` : '')}${esc(clueName(e.clue))}</div>`;
      if (e.item) { const it = ITEMS[itemName(e.item)]; return `<div class="tide-get tide-get--item">${it?.art ? `<img src="${ART}${it.art}.webp" alt="">` : ''}<span><b>道具</b>${esc(itemName(e.item))}</span></div>`; }
      if (e.npc) { const n = NPCS[e.npc]; return n ? `<div class="tide-npc"><i class="tide-npc__pic"><img src="${npcArt(e.npc, r.san)}" alt="">${npcGhost(e.npc, r.san) ? `<img class="tide-ghost" src="${npcArt(e.npc, r.san)}" alt="">` : ''}</i><span><small>人物檔案・${esc(e.npc)}</small><b>${esc(n.name)}</b><em>${esc(n.en)}・${n.age} 歲・${esc(n.role)}</em></span></div>` : ''; }
      if (e.frag) return `<div class="tide-get tide-get--frag"><b>未辨識的旋律・第${'一二三四'[e.frag - 1] || e.frag}段</b>收進了調查筆記${e.have ? `（已收集 ${e.have}／4 段）` : ''}。</div>`; // 湘 12/10 第四輪試玩：「01／04」會被看成收集進度
      if (e.trust) return `<span class="tide-chip">${esc(e.trust)}的信任 ${e.d > 0 ? '↑' : '↓'}</span>`;
      if (e.said) return `<span class="tide-chip">證詞簿：${esc(e.who)}</span>`;
      if (e.hatch) { const h = HATCH[e.hatch]; return h ? `<div class="tide-hatch"><img src="${ART}${h.art}.webp" alt=""><small>${esc(h.no)}・SSR・${esc(e.hatch)}型</small><b>${esc(h.name)}<em>${esc(h.en)}</em></b><p>${esc(h.text)}</p></div>` : ''; }
      if (e.note) return `<p class="tide-note-line is-${e.kind || 'x'}">${esc(e.note)}</p>`;
      return '';
    }).join('').replace(/(<span class="tide-chip[^]*?<\/span>)+/g, (m) => `<div class="tide-chips">${m}</div>`);
  }

  function choicesHtml(r) {
    const w = r.wait || {};
    if (w.kind === 'locs') {
      const sc = tide.sceneOf(chap, w.scene); const seen = (r.visited[w.scene] || []).length;
      return `<div class="tide-choices"><p class="tide-note">要去哪裡？（${sc.leave ? `${sc.locs.length} 處可以去 ${sc.leave} 處，` : ''}已經去過 ${seen} 處）</p>${tide.locsOf(r, chap).map((l) => `<button type="button" class="tide-opt" data-loc="${l.key}" ${l.seen ? 'disabled' : ''}>${esc(l.name)}${l.seen ? '（去過了）' : ''}</button>`).join('')}</div>`;
    }
    if (w.kind === 'opts') {
      const os = tide.optionsOf(r, chap).filter((o) => !(o.locked && /^？+$/.test(o.label))); // 隱藏結局「？？？」沒達成條件就不顯示（湘 12/10 第二輪試玩）
      const btn = (o) => `<button type="button" class="tide-opt${o.locked ? ' is-locked' : ''}" data-opt="${esc(o.key)}" ${o.locked ? 'disabled' : ''}>${esc(o.label)}${o.check ? `<small>${o.check.skills.map((s) => `${s} ${tide.skillOf(r, s)}`).join('／')}${o.check.lv > 1 ? `｜${tide.LEVEL_NAME[o.check.lv]}` : ''}${r.teamSkills.some((s) => o.check.skills.includes(s)) ? '・同行者加骰' : ''}</small>` : ''}${o.locked ? '<small>還缺一些線索</small>' : ''}${o.note ? `<small>${esc(o.note)}</small>` : ''}</button>`;
      return `<div class="tide-choices">${os.map(btn).join('')}${r.loc ? `<button type="button" class="tide-opt is-leave" data-act="leaveloc">離開這裡</button>` : ''}</div>`;
    }
    if (w.kind === 'push') return `<div class="tide-choices"><p class="tide-note">沒成功。要硬來一次嗎？再擲一次，疲勞 +10；再失敗的後果會更重。</p><button type="button" class="tide-opt" data-push="1">孤注一擲：${esc(w.label)}</button><button type="button" class="tide-opt is-leave" data-push="0">算了</button></div>`;
    if (w.kind === 'dead') return `<section class="tide-bad">${feedHtml({ ...r, feed: [{ scene: BAD.title, en: BAD.en, bg: BAD.bg }, ...BAD.body] })}</section><div class="tide-choices"><p class="tide-note-line is-broken">生命歸零。這一章從頭來過，前面章節的調查、圖鑑和居民都還在。</p><button type="button" class="tide-primary" data-act="restart">再翻一次這一章</button></div>`;
    if (w.kind === 'end') return `<div class="tide-choices"><div class="tide-end">${(chap.end || []).filter((l) => !/^（/.test(l)).map((l) => `<p>${rich(l)}</p>`).join('')}</div><button type="button" class="tide-primary" data-act="rest">${chap.id === 'CH10' ? '闔上這本書' : tide.stayedAwake(r) ? '等到天亮' : '回灰鷗旅館休息'}</button></div>`;
    if (w.kind === 'rested') {
      const files = t().files || [];
      return `<div class="tide-choices"><div class="tide-end"><p>${tide.stayedInTown(r) ? '你留在了霧汐鎮。' : r.ending ? '你離開了霧汐鎮。' : w.done === '08' && r.flags.includes('CH08睡法:清醒') ? '你整夜沒有睡，疲勞沒有消退。' : '你在灰鷗旅館休息了一晚。'}</p><div class="tide-chips">${w.rec.map((x) => `<span class="tide-chip tide-chip--${x.stat}">${STAT[x.stat]} ${signed(x.d)}</span>`).join('')}${w.bond ? `<span class="tide-chip">同行的居民 ♡+${w.bond}</span>` : ''}</div></div>
        ${compHtml(r.team, w.done)}
        ${lastSnap || r.pendingSnap ? `<p class="tide-note">存進調查檔（建議存回你出發時選的第 ${r.slot + 1} 格）</p><div class="tide-files">${Array.from({ length: SLOTS }, (_, i) => `<button type="button" class="tide-file tide-slot${i === r.slot ? ' is-on' : ''}" data-save="${i}"><b>第 ${i + 1} 格</b><small>${files[i] ? esc(files[i].name) : '空'}</small></button>`).join('')}</div>`
          : (savedTo != null ? `<p class="tide-note tide-saved">存進第 ${savedTo + 1} 格調查檔了。</p>` : '') + (r.ch && tide.chapterOpen(r.ch) ? `<button type="button" class="tide-primary" data-act="next">前往 CH${esc(r.ch)}</button>` : r.ch && CHAPTERS.includes(r.ch) ? `<p class="tide-note">CH${esc(r.ch)} ${tide.openLabel(r.ch)}，調查檔會留著，到時候從封面接著玩。</p><button type="button" class="tide-primary" data-act="cover">回到封面</button>` : (r.ending ? '<p class="tide-note">這一次調查結束了。調查檔會留著；想走別的路，可以從任何一章的快照重新翻開。</p>' : '<p class="tide-note">試玩版到這裡。下一章準備中，調查檔會留著，開放之後可以接著玩。</p>')+'<button type="button" class="tide-primary" data-act="cover">回到封面</button>')}</div>`;
    }
    return '';
  }

  function tiNotes() {
    const seen = t().seen?.ti || {}; const got = Object.keys(TI).filter((k) => seen[k]); if (!got.length) return '';
    return `<h3>編制外</h3>${got.map((k) => `<div class="tide-ti"><img src="${ART}${TI[k].art}.webp" alt=""><div><b>${esc(TI[k].name)}</b><small>${esc(TI[k].en)}</small>${TI[k].dex.map((l) => `<p>${esc(l)}</p>`).join('')}</div></div>`).join('')}`;
  }

  // 證詞簿：同一個問題，問過誰、他怎麼說（RULES 10-3，不標誰對）
  function saidHtml(r) {
    const list = Object.entries(SAID).map(([k, x]) => [x.q, (r.said?.[k] || []).filter((who) => x.by[who]).map((who) => [who, x.by[who]])]).filter(([, by]) => by.length);
    return `<h3>證詞簿 ${list.reduce((n, [, by]) => n + by.length, 0)}</h3>${list.length
      ? list.map(([q, by]) => `<div class="tide-said"><b>${esc(q)}</b>${by.map(([who, text]) => `<p><span>${esc(who)}</span>「${esc(text)}」</p>`).join('')}</div>`).join('')
      : '<p class="tide-note">還沒有。問到的回答會收在這裡，同一個問題，每個人的說法不一樣。</p>'}`;
  }
  function notesHtml(r) {
    const clueNo = ([id, c]) => [Number(c.ch) || 0, /^CL-(\d+)/.test(id) ? Number(RegExp.$1) : 1e6]; // 依章節、編號排（湘 12/11 第二輪：CL-034 排在 CL-033 前面）
    const clues = Object.entries(r.clues).filter(([, c]) => !c.hidden).sort((a, b) => { const x = clueNo(a), y = clueNo(b); return x[0] - y[0] || x[1] - y[1]; });
    const npcs = [...r.npcs]; if (!npcs.includes('MW-004') && Number(r.ch) > 1) npcs.push('MW-004'); if (!npcs.includes('MW-001') && r.flags.includes('見過韋爾')) npcs.push('MW-001'); // 舊進度補上馬修、韋爾（12/11 前人物檔案沒收）
    const rhyme = [ // 每章章末的那一句（湘 12/11 實機試玩：筆記只列到第二句）
      '*One for the box beneath the ground,*｜一是埋在地下的盒子，', '*Two for the voices, one for the sound.*｜二是兩張嘴在說話，只有一個聲音。',
      '*Three for the dreams we dream at night,*｜三是夜裡我們做同一個夢，', '*Four for the guest we never invite.*｜四是從沒邀請過的客人。',
      '*Five for my friend beneath the sea,*｜五是住在海底的朋友，', '*Six for the bell that sings to me.*｜六是唱歌給我聽的鐘。',
      '*Seven for hands beneath the floor,*｜七是地板下面的手，', '*Eight for the eyes that see much more.*｜八是看見更多東西的眼睛。',
      '*Nine for the room without a door,*｜九是沒有門的房間，', '*Ten for the things we never saw.*｜十是我們從未見過的東西。'];
    return `<div class="tide-notes"><div class="tide-notes__in"><header><h2>調查筆記</h2><button type="button" class="tide-mini" data-act="notes">關上</button></header>
      <h3>線索 ${clues.length}</h3>${clues.length ? `<ul>${clues.map(([id, c]) => `<li><b>${/^CL-/.test(id) ? esc(id) : ''}</b> ${esc(clueName(c.name))}${c.partial ? '（殘缺）' : ''}${c.main ? '<em>主線</em>' : ''}</li>`).join('')}</ul>` : '<p class="tide-note">還沒有。</p>'}
      <h3>道具</h3>${r.items.length ? `<div class="tide-items">${r.items.map((i) => `<span>${ITEMS[itemName(i)]?.art ? `<img src="${ART}${ITEMS[itemName(i)].art}.webp" alt="">` : ''}${esc(itemName(i))}</span>`).join('')}</div>` : '<p class="tide-note">還沒有。</p>'}
      <h3>人物檔案</h3>${npcs.length ? `<div class="tide-items">${npcs.map((n) => `<span><img src="${npcArt(n)}" alt="">${esc(NPCS[n].name)}</span>`).join('')}</div>` : '<p class="tide-note">還沒有。</p>'}
      ${saidHtml(r)}
      ${r.rhyme ? `<h3>《晚安，霧汐鎮》</h3>${rhyme.slice(0, Math.max(1, r.ch ? CHAPTERS.indexOf(r.ch) + (r.wait?.kind === 'end' ? 1 : 0) : rhyme.length)).map((l) => `<p class="tide-p">${rich(l.replace('｜', '　'))}</p>`).join('')}` : ''}
      ${r.frags.length ? `<h3>未辨識的旋律（已收集 ${r.frags.length}／4 段）</h3>${[...r.frags].sort((a, b) => a - b).map((n) => `<p class="tide-p">第${'一二三四'[n - 1] || n}段　<em>${FRAG_TEXT[n] || ''}</em></p>`).join('')}` : ''}
      ${tiNotes()}
      <h3>四條數值怎麼看</h3><ul class="tide-legend">
        <li><b>理智</b>心神檢定擲在理智以下就撐住。30 以下會開始不穩定感知：神秘學、聆聽變好，偵查、心理學變差。章末休息會回一點點。</li>
        <li><b>生命</b>受傷才會掉，有些地方看得出來很危險，走不走你決定。歸零這章從頭來過。章末休息 +2。</li>
        <li><b>共振</b>你和霧汐鎮靠得多近。越高，看得見、聽得見的東西越多，但也越難再往上；有些事件和碎片要夠高才會出現；80 以上進入深度共振：神秘學、聆聽多一顆好骰，理智損失減半。</li>
        <li><b>疲勞</b>每次檢定 +5，體能、導航和孤注一擲 +10。80 以上每次擲骰都多一顆壞骰。章末休息 −50。</li></ul>
      <h3>技能</h3><div class="tide-skills">${tide.PROF_SKILLS(r.prof).map((x) => `<span${x.v > 20 ? ' class="is-on"' : ''}>${x.k} ${x.v}</span>`).join('')}</div></div></div>`;
  }

  async function render() {
    if (!root) return;
    const r = run();
    if (mode === 'play' && r) {
      await ensureChapter(r.wait?.kind === 'rested' ? r.chDone || chapId || r.ch : r.ch);
      root.innerHTML = notes ? `<div class="tide">${barHtml(r)}${notesHtml(r)}</div>` : `<div class="tide">${barHtml(r)}<article class="tide-feed">${feedHtml(r)}</article>${choicesHtml(r)}</div>`;
    } else {
      if (mode === 'play') mode = 'cover';
      root.innerHTML = `<div class="tide">${mode === 'prof' ? profHtml() : mode === 'team' ? teamHtml() : mode === 'slot' ? slotHtml() : mode === 'ask' && ask && run() ? askHtml() : coverHtml()}</div>`;
    }
    // 頭像：選同行、休息畫面的同行台詞都要載（湘 12/10 試玩：休息畫面小頭像是黑圈）
    for (const img of root.querySelectorAll('img[data-no]')) { const ch = CHARACTERS[img.dataset.no]; if (ch) loadWithFallback(img, img.dataset.cover ? compArt(img.dataset.no, img.dataset.cover) : thumbSources(ch.image)); }
  }
  const scrollTop = () => { const f = root.querySelector('.tide-feed'); (f || root).scrollIntoView({ block: 'start' }); window.scrollTo(0, 0); };

  let acting = false; // 一次只跑一個選擇（連點會疊兩次劇場和擲骰動畫）
  async function act(fn, opts) { if (acting) return; acting = true; try { return await act1(fn, opts); } finally { acting = false; } }
  async function act1(fn, { top = true } = {}) {
    const r = run(); if (!r) return;
    const prev = { san: r.san, hp: r.hp, res: r.res, fat: r.fat };
    const id = r.ch; await ensureChapter(id);
    let gift = null; // 孵化：每天第一次送深海居民的潮汐蛋（湘 12/10）
    const res = await mutate((x, s) => { const had = x.hatch; const out = fn(x, chap); if (out && !had && x.hatch) gift = tide.hatchEgg(s, x.hatch); return out; });
    if (!res) return;
    if (gift) toast(`收到一顆潮汐蛋：${CHARACTERS[gift]?.name || '深海居民'}會從這顆蛋出來。`);
    held = !stillMotion() && run()?.feed?.some((e) => e.roll || e.sanity) ? prev : null;
    fresh = true; await render(); fresh = false; if (top) scrollTop();
    startTheaterMusic(track()); // 走進／走出海底房間就換曲
    const played = await stageFeed(run()); if (run()?.wait?.kind === 'dead') await stageBad(); else await tiCheck('step');
    spinRolls(); if (played) toChoices();
    // 章末黑幕改成按「回灰鷗旅館休息／闔上這本書」才出來：原本最後一段字還沒讀到就蓋上來（湘 12/11 從頭玩）
  }

  // ── 擲骰動畫：數字先亂跳再停，停了才上色；心神檢定沒撐住整頁震一下、四周泛紅 ──
  function spinRolls() {
    const list = [...root.querySelectorAll('.tide-roll.is-pending')]; if (!list.length) return releaseStats();
    const settled = () => { if (list.every((el) => !el.isConnected || el.classList.contains('is-landed'))) releaseStats(); };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const go = (el, delay) => setTimeout(() => {
      // 同一張卡只轉一次、停在存檔裡的點數（湘 12/10 試玩：連點兩次會轉兩輪，第二輪把亂跳中的數字當成結果）
      if (el.dataset.spun) return; el.dataset.spun = '1';
      const die = el.querySelector('.tide-roll__die'); const final = die.dataset.final || die.textContent; const sanity = el.classList.contains('tide-sanity');
      if (still) { die.textContent = final; el.classList.remove('is-pending'); el.classList.add('is-landed'); settled(); return; } // 減少動態效果：不轉，直接亮點數（湘 12/11：原本卡在「？」）
      el.classList.add('is-rolling'); const t0 = performance.now();
      die.textContent = '?'; // 湘 12/10 第二輪試玩：轉動中跳亂數會被當成結果 → 轉的時候只顯示 ?，停下來才出真正的點數
      let landed = false; const land = () => { if (landed) return; landed = true; clearInterval(tick); die.textContent = final; el.classList.remove('is-pending', 'is-rolling'); el.classList.add('is-landed'); if (sanity && el.classList.contains('is-bad')) { shock(el); playSfx('tideSanity'); } settled(); }; // 心神檢定音效只在沒撐住時播（湘 12/11）
      const tick = setInterval(() => { if (performance.now() - t0 > (sanity ? 900 : 600)) land(); }, 60);
      setTimeout(land, sanity ? 1500 : 1200); // 湘 12/10 第四輪試玩：計時器被瀏覽器放慢時主框會卡在「？」→ 保底一定停下來
    }, delay);
    const io = new IntersectionObserver((ents) => { let k = 0; for (const e of ents) if (e.isIntersecting) { io.unobserve(e.target); go(e.target, 120 + 260 * k++); } }, { threshold: 0.6 });
    list.forEach((el) => io.observe(el));
    setTimeout(() => { for (const el of list) if (el.isConnected && !el.dataset.spun) { el.dataset.spun = '1'; io.unobserve(el); const die = el.querySelector('.tide-roll__die'); if (die?.dataset.final) die.textContent = die.dataset.final; el.classList.remove('is-pending'); el.classList.add('is-landed'); } releaseStats(); }, 2500); // 沒捲到的卡（例如被劇場蓋著）4 秒後直接亮出結果，不要一直半透明
  }
  function shock(el) {
    el.classList.add('is-shock'); const f = document.createElement('div'); f.className = 'tide-flash'; document.body.append(f);
    setTimeout(() => { f.remove(); el.classList.remove('is-shock'); }, 1400);
  }

  // ── 一章結束：黑底白字，章名和童謠一句一句浮出來（CH02 紅字）；點一下全部出現，再點關掉 ──
  // 湘 12/10 第三輪試玩：雲端瀏覽器上 CSS 動畫延遲會卡住、6～7 秒才看得到灰字 → 改成 JS 逐行加 class（transition），不靠 animation-delay；節奏再加快、字色調亮
  // 劇場（<dialog> 在最上層）還沒關乾淨時黑幕會被它的半透明底蓋住、看起來是淡灰 → 等它關掉再出黑幕（最多 3 秒）
  const noDialog = () => new Promise((ok) => { const t0 = Date.now(); const tick = () => (!document.querySelector('dialog[open]') || Date.now() - t0 > 3000 ? ok() : setTimeout(tick, 80)); tick(); });
  async function playEnd(ch) { await noDialog(); return playEnd1(ch); }
  function playEnd1(ch) {
    return new Promise((done) => {
      const lines = (ch?.end || []).filter((l) => !/^（/.test(l)); if (!lines.length) return done();
      const ov = document.createElement('div'); ov.className = `tide-endfx tide-endfx--${String(ch.id).toLowerCase()}`; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', lines[0]);
      ov.innerHTML = `<div class="tide-endfx__in">${lines.map((l, i) => `<p class="${i === 0 ? 'is-head' : /^\*/.test(l) ? 'is-rhyme is-en' : /^NEXT/.test(l) ? 'is-next' : i >= 2 ? 'is-rhyme' : 'is-title'}">${i === 1 ? rich(l).replace('／', '<br>') : rich(l)}</p>`).join('')}<small class="tide-endfx__tap">點一下繼續</small></div>`;
      document.body.append(ov);
      // 湘 12/11 第五輪試玩：雲端瀏覽器上還是先淡灰 2～3 秒 → 黑幕跟所有字一出來就是全亮，不做任何淡入，第一下點就關
      // 湘 12/11：「這裡沒跳動畫」→ 黑幕馬上全黑，字用計時器一行一行出來（一出來就是全亮，只有位移跟模糊收起來）；還沒出完時點一下先全部亮，全亮後再點才關
      ov.classList.add('is-on');
      const els = [...ov.querySelectorAll('p, .tide-endfx__tap')]; const timers = [];
      const showAll = () => { timers.forEach(clearTimeout); els.forEach((el) => el.classList.add('is-in')); ov.classList.add('is-all'); };
      if (stillMotion()) showAll(); else els.forEach((el, i) => timers.push(setTimeout(() => { el.classList.add('is-in'); if (i === els.length - 1) ov.classList.add('is-all'); }, 250 + i * 750)));
      startTheaterMusic('tideEnd');
      let closing = false;
      ov.addEventListener('click', () => {
        if (closing) return;
        if (!ov.classList.contains('is-all')) return showAll();
        closing = true; ov.classList.add('is-off'); startTheaterMusic(track()); setTimeout(() => ov.remove(), 400); done(); // 先放行下一章，黑幕同時淡掉，不會疊在下一章上要再點一次
      });
    });
  }

  root?.addEventListener('click', async (ev) => {
    const b = ev.target.closest('button'); if (!b || b.disabled || busy) return;
    // 配樂（12/10 湘挑 Crime Piano）：在書裡點任何按鈕就接著播（手機要在點擊裡才能出聲）；回封面就停
    if (b.dataset.act === 'cover') stopTheaterMusic(); else if (mode === 'play' || ['start', 'next', 'resume'].includes(b.dataset.act) || b.dataset.file != null) startTheaterMusic(track());
    let d = b.dataset;
    if (d.act === 'ask-go') { if (!ask) return; d = ask; ask = null; mode = 'cover'; } // 玩家說不要了：照原本按的那個做
    else if ((d.act === 'new' || d.file != null) && unsaved()) { ask = { ...d }; mode = 'ask'; await render(); return window.scrollTo(0, 0); }
    else ask = null;
    // 換頁從最上面開始（湘 12/11 第二輪：選存檔格一打開就在最底下；12/11 實機：從章節離開、開始新的調查也一樣）
    if (d.act === 'new') { mode = 'prof'; prof = null; pick = []; slot = null; await render(); return window.scrollTo(0, 0); }
    if (d.act === 'cover') { mode = 'cover'; notes = false; await render(); return window.scrollTo(0, 0); }
    if (d.act === 'prof') { mode = 'prof'; await render(); return window.scrollTo(0, 0); }
    if (d.act === 'team') { mode = 'team'; await render(); return window.scrollTo(0, 0); }
    if (d.act === 'slot') { mode = 'slot'; await render(); return window.scrollTo(0, 0); }
    if (d.prof) { prof = d.prof; return render(); }
    if (d.tcls) { teamCls = d.tcls; return render(); }
    if (d.pick) { pick = pick.includes(d.pick) ? pick.filter((x) => x !== d.pick) : pick.length < 3 ? [...pick, d.pick] : pick; return render(); }
    if (d.slot) { slot = Number(d.slot); return render(); }
    if (d.act === 'start') {
      const first = CHAPTERS[0]; await ensureChapter(first);
      const teamSkills = [...new Set(pick.flatMap((no) => COMP_SKILLS[clsOf(no)] || []))];
      await save((s) => { const tt = tide.ensureTide(s); const r = tide.newRun({ prof, team: pick, teamSkills, slot }); tt.run = r; tt.runs++; tide.startChapter(r, chap); return true; });
      mode = 'play'; lastSnap = null; await render(); scrollTop(); if (await stageFeed(run())) toChoices(); return tiCheck('step');
    }
    if (d.act === 'resume') { mode = 'play'; lastSnap = run()?.pendingSnap || null; return render(); } // 休息完還沒存檔就重整：回到存檔畫面
    if (d.file != null) {
      const f = t().files[Number(d.file)]; const last = Object.keys(f.snaps).sort().pop(); const n = d.from && CHAPTERS.includes(d.from) ? d.from : nextCh(last);
      if (!tide.chapterOpen(n)) { toast(`CH${n} ${tide.openLabel(n)}。`); return render(); }
      await ensureChapter(n);
      await save((s) => { const tt = tide.ensureTide(s); const r = tide.runFromFile(tt.files[Number(d.file)], n); if (!r) return null; r.slot = Number(d.file); tt.run = r; tide.startChapter(r, chap); return true; });
      mode = 'play'; lastSnap = null; await render(); scrollTop(); await recap(run()); await stageFeed(run()); return tiCheck('step');
    }
    if (d.act === 'theater') { try { localStorage.setItem(THEATER_KEY, theaterOn() ? 'off' : 'on'); } catch {} toast(theaterOn() ? '劇場打開了，每一步都會先演一次。' : '劇場關掉了，只看文字。'); return render(); }
    if (d.act === 'music') { const on = !musicOn(); setMusicOn(on); if (on) startTheaterMusic(track()); return render(); }
    if (d.act === 'notes') { notes = !notes; await render(); return window.scrollTo(0, 0); }
    if (d.act === 'pray') return act((r) => tide.pray(r), { top: false });
    if (d.opt) return act((r, c) => tide.choose(r, c, d.opt));
    if (d.push) return act((r, c) => tide.push(r, c, d.push === '1'));
    if (d.loc) return act((r, c) => tide.goLoc(r, c, d.loc));
    if (d.act === 'leaveloc') return act((r, c) => tide.leaveLoc(r, c));
    if (d.act === 'restart') return act((r, c) => tide.restartChapter(r, c));
    if (d.act === 'rest') {
      await ensureChapter(run().ch); const bg = curBg(run());
      await playEnd(chap);
      savedTo = null;
      let egg = false; // 讀完一章送潮汐蛋：每天第一次必給，之後 40%（湘 12/10）
      const res = await mutate((r, s) => { const out = tide.finishChapter(r); if (!out) return null; r.chDone = out.done; r.pendingSnap = out.snap; egg = tide.chapterEgg(s); out.bond = bookTogether(s, r.team || [], 'tide', todayKey()); const near = out.bond.filter((b) => b.added); if (near.length) r.wait.bond = near[0].added; return out; }); // 同行的三位：好感比照出門一趟（健檢 E9，湘 12/23）
      if (res?.result) lastSnap = res.result.snap;
      await render();
      // 章末：同行的三位用劇場各說一句（湘 12/10）；回旅館一律用灰鷗旅館櫃檯那張（湘 12/10 試玩：各章背景不一樣），CH10 沒有回旅館照原場景
      const r = run(); const sid = r?.wait?.kind === 'rested' && playTheater && theaterOn() ? compStory(r.team || [], r.wait.done, r.wait.done === '10' ? bg : 'BG-MW-006') : null;
      if (sid) await new Promise((done) => playTheater(sid, done));
      await tiCheck('rest');
      onBond((res?.result?.bond || []).filter((b) => b.up.length));
      if (egg) toast(egg === 'first' ? '今天第一次讀完一章，收到一顆潮汐蛋。到「選擇蛋」就能放上培養架。' : '旅館房門口多了一顆潮汐蛋。');
      return;
    }
    if (d.save != null) {
      await save((s) => { const tt = tide.ensureTide(s); const r = tt.run; if (!r?.pendingSnap) return null; tide.saveFile(s, Number(d.save), r.pendingSnap, r.chDone); r.slot = Number(d.save); delete r.pendingSnap; return true; });
      lastSnap = null; savedTo = Number(d.save); return render(); // 原本用 toast，會蓋住下面的「研究者手記」（湘 12/11 第二輪）→ 改寫在頁面上
    }
    if (d.act === 'next') {
      const n = run().ch; if (!tide.chapterOpen(n)) { toast(`CH${n} ${tide.openLabel(n)}。`); return render(); } await ensureChapter(n);
      await mutate((r, s) => { delete r.chDone; tide.startChapter(r, chap); return true; });
      await render(); scrollTop(); await recap(run()); await stageFeed(run()); return tiCheck('step');
    }
  });

  return { update: () => { if (run()?.pendingSnap) lastSnap = run().pendingSnap; return render(); } };
}
