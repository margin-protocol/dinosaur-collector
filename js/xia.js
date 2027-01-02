// 夏宅（棲川夏氏 XS，湘 12/19）的規則：前導 → 第一章（小湘＋大哥）→ 白天派人打工（真實時間）→ 晚上叫回家吃飯 →
// 存夏宅資金升級播下一章（每章回來一個哥哥）→ 吃飯次數解鎖個人故事 → 組合解鎖相簿 → 化石買擺設拿加成。
// 羈絆滿 100 送那位哥哥的 XS 卡（湘 12/24「好」）；每天一件家裡的小事（湘 12/24「補」）規則在 xia-daily.js。
// 只動 state.xia（加上副獎寫到 fossils／energy／battle.badges／wishEgg.stock／candy、送卡寫到 dex、今天的三件事 markToday），所有函式都在 updateState 的同一筆交易裡呼叫。
// 存檔 state.xia：{ chapter 0＝還沒看前導, fund, people{id:{evil,bond,meals,joined}}, jobs[{who,job,start,end}], dinner{date,ate[],dish{}},
//   decor{id:時間}＝買了, stowed{id:'new' 買了還沒擺過｜'away' 擺過又收起來}（沒列在這裡的就是擺著）, album{id:時間}, stories{id:時間}, seen{章:時間}, daily{date,first＝今天第一趟領過了,shelf＝布丁架今天給過了,今天拿了多少副獎 fossils…candy}, frag, log{date:{who:[job]}},
//   love＝第二季的進度（js/xia-love-rules.js）, memory＝大哥的記憶修復（js/xia-memory-rules.js）,
//   eggs{n＝章節的夏宅蛋已經送了幾顆, week＝這週（週一的日期）到齊那顆送過了},
//   event{date,id,pick＝誰去處理}, diary{事件id:{處理的人:時間}}, show＝展示以前住過的哪一間（1～3；0＝現在住的那間） }
import { PEOPLE, BROTHERS, HOUSES, KINDS, JOBS, DAILY_CAP, EXTRA_NAME, CHAPTERS, DECOR, ALBUM, STORY_MEALS } from './xia-data.js';
import { dishById } from './kitchen.js';
import { CHARACTERS, EGGS, XIA_EGG } from './eggs.js';
import { ensureWishEgg } from './wish-egg.js';
import { candyOf } from './candy.js';
import { markToday } from './today.js';
import { ensureLove, loveReady } from './xia-love-rules.js';
import { wed } from './xia-wen.js';
import { ensureMemory, memoryReady } from './xia-memory-rules.js';

export const xiaOn = () => true; // 湘 12/24 說「上」：正式服開放
// 打工副獎放進哪裡（名字和每天上限在 xia-data.js）
const GIVE = {
  fossils: (state, x, n) => { state.fossils = (state.fossils || 0) + n; },
  energy: (state, x, n) => { state.energy = (state.energy || 0) + n; },
  badges: (state, x, n) => { state.battle ||= {}; state.battle.badges = (state.battle.badges || 0) + n; },
  frag: (state, x, n) => { x.frag += n; },
  candy: (state, x, n) => { candyOf(state).R += n; },
};
export const FRAG_PER_EGG = 3;
export const BOND_CARD = 100; // 羈絆滿 100，那位哥哥的 XS 卡進圖鑑（數字德寶提，湘可改）；小湘的卡前導看完就有
export const NIGHT_FROM = 17; // 傍晚 5 點後算晚上（只換畫面和台詞，不鎖功能，湘 12/19）
export const NIGHT_UNTIL = 5;
const p2 = (n) => String(n).padStart(2, '0');
export const dayOf = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const isNight = (d = new Date()) => d.getHours() >= NIGHT_FROM || d.getHours() < NIGHT_UNTIL;
const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(v)));
const num = (v, d = 0) => (Number.isFinite(v) ? v : d);
const newDaily = (o) => ({ date: o.date || '', first: Boolean(o.first), shelf: Boolean(o.shelf), ...Object.fromEntries(Object.keys(DAILY_CAP).map((k) => [k, Math.max(0, num(o[k]))])) });

export function ensureXia(state) {
  const o = state.xia && typeof state.xia === 'object' ? state.xia : {};
  const people = {};
  for (const id of Object.keys(PEOPLE)) {
    const p = o.people?.[id];
    if (p && typeof p === 'object') people[id] = { evil: clamp(num(p.evil, PEOPLE[id].evil)), bond: Math.max(0, Math.round(num(p.bond))), meals: Math.max(0, Math.floor(num(p.meals))), joined: typeof p.joined === 'string' ? p.joined : null };
  }
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const decor = Object.fromEntries(Object.entries(obj(o.decor)).filter(([k]) => DECOR[k]));
  const chapter = Math.max(0, Math.min(CHAPTERS.length, Math.floor(num(o.chapter))));
  state.xia = {
    chapter,
    show: Number.isInteger(o.show) && o.show > 0 && o.show < houseLevel({ chapter }) ? o.show : 0,
    fund: Math.max(0, Math.floor(num(o.fund))),
    people,
    jobs: Array.isArray(o.jobs) ? o.jobs.filter((j) => j && PEOPLE[j.who] && JOBS[j.job] && Number.isFinite(j.end)) : [],
    dinner: o.dinner && typeof o.dinner.date === 'string' ? { date: o.dinner.date, ate: (o.dinner.ate || []).filter((x) => PEOPLE[x]), dish: obj(o.dinner.dish) } : { date: '', ate: [], dish: {} },
    decor, stowed: Object.fromEntries(Object.entries(obj(o.stowed)).filter(([k, v]) => decor[k] && (v === 'new' || v === 'away'))),
    album: Object.fromEntries(Object.entries(obj(o.album)).filter(([k]) => ALBUM[k])),
    stories: obj(o.stories), seen: obj(o.seen),
    daily: newDaily(o.daily && typeof o.daily.date === 'string' ? o.daily : {}),
    frag: Math.max(0, Math.floor(num(o.frag))),
    log: obj(o.log),
    ...(o.love ? { love: ensureLove(o.love) } : {}), // 第二季（js/xia-love-rules.js），還沒翻開就沒有這一欄
    ...(o.memory ? { memory: ensureMemory(o.memory) } : {}), // 大哥的記憶修復（js/xia-memory-rules.js）
    ...(o.eggs && typeof o.eggs === 'object' ? { eggs: { n: Math.max(0, Math.floor(num(o.eggs.n))), week: typeof o.eggs.week === 'string' ? o.eggs.week : '' } } : {}), // 夏宅蛋，還沒送過就沒有這一欄
    event: o.event && typeof o.event.date === 'string' && typeof o.event.id === 'string' ? { date: o.event.date, id: o.event.id, pick: PEOPLE[o.event.pick] ? o.event.pick : null } : { date: '', id: '', pick: null },
    diary: Object.fromEntries(Object.entries(obj(o.diary)).map(([k, v]) => [k, Object.fromEntries(Object.entries(obj(v)).filter(([w, at]) => PEOPLE[w] && typeof at === 'string'))]).filter(([, v]) => Object.keys(v).length)),
  };
  return state.xia;
}

// ── 誰在家 ──
export const joined = (x) => Object.keys(PEOPLE).filter((id) => x.people[id]?.joined);
export const brothersIn = (x) => BROTHERS.filter((id) => x.people[id]?.joined);
export const houseLevel = (x) => (x.chapter ? CHAPTERS[x.chapter - 1].house : 1);
export const house = (x) => HOUSES[houseLevel(x)];
// 展示哪一間家（湘 12/27「可以讓他們自己選擇要展示 lv 幾的家嗎」）：住過的都能選，只換看得到的（房間、站的位置、擺設的圖和那一段）；份數、買得到的擺設、章節都照 houseLevel
export const shownLevel = (x) => x.show || houseLevel(x);
export function showHouse(state, lv) {
  const x = ensureXia(state); const real = houseLevel(x);
  if (!x.chapter || !HOUSES[lv]) return '沒有這一間家。';
  if (lv > real) return '還沒搬到這一間。';
  x.show = lv === real ? 0 : lv; if (x.love) delete x.love.home;
  return { lv, house: HOUSES[lv] };
}
export function showWen(state) { const x = ensureXia(state); if (!wed(x)) return '第二季第六章看完，才去得了聞家。'; x.love.home = true; return { wen: true }; }
export const jobOf = (x, who) => x.jobs.find((j) => j.who === who) || null;
// 人還在外面的打工。時間到了、只是還沒收他帶回來的東西，算已經回家，可以坐下來吃飯
export const outOf = (x, who, now = new Date()) => { const j = jobOf(x, who); return j && j.end > now.getTime() ? j : null; };
export const nextChapter = (x) => CHAPTERS[x.chapter] || null;
function join(x, id, now) { if (!x.people[id]) x.people[id] = { evil: PEOPLE[id].evil, bond: 0, meals: 0, joined: null }; if (!x.people[id].joined) x.people[id].joined = now.toISOString(); }

// 前導看完：第一章開始，小湘＋大哥在家
export function begin(state, now = new Date()) {
  const x = ensureXia(state);
  if (x.chapter) return null;
  x.chapter = 1; join(x, 'xiang', now); join(x, 'du', now); x.seen[1] = now.toISOString();
  return { chapter: CHAPTERS[0], cards: grantCards(state, now), eggs: grantEggs(state, now) };
}

// ── XS 卡進圖鑑 ── 小湘：前導看完就送（湘 12/19）；哥哥：羈絆滿 BOND_CARD。圖鑑登錄的小卡片 app.js 看到 dex 多了人會自己跳
export const bondFull = (x, id) => id !== 'xiang' && (x.people[id]?.bond || 0) >= BOND_CARD;
const cardDue = (x, id) => (id === 'xiang' ? x.chapter > 0 : bondFull(x, id));
export const cardsDue = (state, x = ensureXia(state)) => Object.keys(PEOPLE).filter((id) => CHARACTERS[PEOPLE[id].no] && !state.dex?.[PEOPLE[id].no] && cardDue(x, id));
// 聞止水 XS-008（湘 12/30）：第二季第六章婚禮看完送，只有這裡拿得到
export const WEN_CARD = 'XS-008';
export const wenDue = (state, x = ensureXia(state)) => wed(x) && !state.dex?.[WEN_CARD];
export function grantWen(state, now = new Date()) { if (!wenDue(state)) return false; (state.dex ||= {})[WEN_CARD] = { at: now.toISOString(), from: 'xia', story: { from: 'xia', meals: 0 } }; return true; }
export function grantCards(state, now = new Date()) {
  const x = ensureXia(state); const due = cardsDue(state, x);
  for (const id of due) (state.dex ||= {})[PEOPLE[id].no] = { at: now.toISOString(), from: 'xia', story: { from: 'xia', meals: x.people[id]?.meals || 0 } };
  return due;
}
// ── 夏宅蛋 ──（湘 12/30）前導＋每章結局各 1 顆，以前看過的一次補齊；每週第一次六個哥哥都回家吃晚餐再 WEEK_EGGS＝2 顆（湘 12/30「那就2」）。開不開看 eggs.js XIA_EGG
export const eggOn = () => XIA_EGG !== true || Boolean(globalThis.__SIANG_TEST__);
export const WEEK_EGGS = 2;
export const weekOf = (now = new Date()) => { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate()); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dayOf(d); };
const eggsOwed = (x) => (x.chapter ? x.chapter + 1 : 0); // 前導 1 顆＋翻開過的每一章 1 顆
export const eggsDue = (x) => (eggOn() ? Math.max(0, eggsOwed(x) - (x.eggs?.n || 0)) : 0);
export const weekEggDone = (x, now = new Date()) => x.eggs?.week === weekOf(now);
const giveEgg = (state, from, now) => { state.gifts ||= {}; (state.gifts.eggs ||= []).push({ egg: 'xia', from, at: now.toISOString() }); };
export function grantEggs(state, at = new Date(), full = false) {
  const now = new Date(at); // 開遊戲時給的是毫秒
  const x = ensureXia(state); const n = eggsDue(x); const week = eggOn() && full && !weekEggDone(x, now);
  if (!n && !week) return 0;
  x.eggs ||= { n: 0, week: '' };
  for (let i = 0; i < n; i += 1) giveEgg(state, 'xia-chapter', now);
  x.eggs.n += n;
  if (week) { x.eggs.week = weekOf(now); for (let i = 0; i < WEEK_EGGS; i += 1) giveEgg(state, 'xia-week', now); }
  return n + (week ? WEEK_EGGS : 0);
}
export const eggCards = (state) => { const all = Object.keys(EGGS.xia.pool); return { got: all.filter((no) => state.dex?.[no]).length, all: all.length }; };
const idOfCard = (no) => Object.keys(PEOPLE).find((id) => PEOPLE[id].no === no) || null;
// 圖鑑裡「怎麼拿」「怎麼遇見的」兩行字
export function cardHow(state, no) {
  if (no === WEN_CARD) return '夏宅第二季：第六章的婚禮看完，她就會來坐第八張椅子';
  if (EGGS.xia.pool[no]) return '夏宅蛋可能孵出：夏宅的前導和每一章看完各送 1 顆，之後每週第一次全家到齊吃晚餐，再送 2 顆';
  const id = idOfCard(no); if (!id) return '';
  return id === 'xiang' ? '夏宅：看完前導，她就在家裡等哥哥們回來' : `夏宅：他回家以後，羈絆滿 ${BOND_CARD} 就會進圖鑑（目前 ${Math.min(state.xia?.people?.[id]?.bond || 0, BOND_CARD)} / ${BOND_CARD}）`;
}
export function cardMet(no, date, meals) {
  if (no === WEN_CARD) return `${date}，她跟夏湘結婚了，你坐在第一排。`;
  return idOfCard(no) === 'xiang' ? `${date}，你翻開夏宅，她坐在餐桌旁邊等哥哥們回家。` : `${date}，他在夏宅的羈絆滿了 ${BOND_CARD}，那時候已經回家吃過 ${meals} 頓晚餐。`;
}

// ── 擺設加成 ──（買了就算，收著也有）
export function fx(x) {
  const f = { bond: [], calm: 0, time: 0, dinnerEvil: 0, xiangFund: 0, firstFund: 0, fundOf: {}, frag: 0, fundAll: 0, evilOf: {}, odds: false, safe: 0, candy: false };
  for (const id of Object.keys(x.decor)) {
    const d = DECOR[id].fx;
    for (const [k, v] of Object.entries(d)) {
      if (k === 'fundOf' || k === 'evilOf') f[k][v[0]] = (f[k][v[0]] || 0) + v[1];
      else if (k === 'bond') f.bond.push(v); // 一件一件分開算，見 bondOf
      else if (typeof v === 'boolean') f[k] = f[k] || v;
      else f[k] += v;
    }
  }
  return f;
}

// 吃一頓飯加多少羈絆：每件擺設各加幾 %、至少 +1（家常便飯只有 5，+5% 四捨五入以後等於沒有加）
const bondOf = (base, f) => base + f.bond.reduce((n, p) => n + Math.max(1, Math.round(base * p)), 0);

// ── 打工 ──
export function canTake(x, who, jobId, now = new Date()) {
  const job = JOBS[jobId]; const p = x.people[who];
  if (!job || !p?.joined) return '還沒回家的人不能派。';
  if (jobOf(x, who)) return outOf(x, who, now) ? `${PEOPLE[who].name}已經出門了。` : `${PEOPLE[who].name}回來了，先到「家宅」收下帶回來的東西。`;
  if (who === 'xiang' && job.kind !== 'gentle') return '小湘只能接溫和的工作。';
  return '';
}
export function riskOf(x, who, jobId) {
  const k = KINDS[JOBS[jobId]?.kind]; const p = x.people[who];
  if (!k?.risk || !p) return 0;
  const base = Math.max(0, p.evil - 50) / 100 * (JOBS[jobId].kind === 'harsh' ? 1 : 0.5);
  return Math.round(base * (1 - fx(x).safe) * 100) / 100;
}
export const minutesOf = (x, jobId) => Math.round(KINDS[JOBS[jobId].kind].minutes * (1 - fx(x).time));
// speed：測試服把分鐘當秒（xia-ui 傳 60）
export function dispatch(state, who, jobId, now = new Date(), speed = 1) {
  const x = ensureXia(state);
  const err = canTake(x, who, jobId, now); if (err) return err;
  const ms = minutesOf(x, jobId) * 60e3 / speed;
  const j = { who, job: jobId, start: now.getTime(), end: now.getTime() + ms };
  x.jobs.push(j); markToday(state, 'adventure');
  return { job: j };
}
export const doneJobs = (x, now = new Date()) => x.jobs.filter((j) => j.end <= now.getTime());
// 打工回來、東西還沒收的人（只看不存）：首頁「夏宅」按鈕的小數字，湘 12/27。key＝哪一趟，講過一次就不再講
export const backFromWork = (state, now = new Date()) => doneJobs(ensureXia({ xia: structuredClone(state.xia || {}) }), now).map((j) => ({ key: `${j.who}-${j.end}`, name: PEOPLE[j.who].name }));

function rollDaily(x, now) { const d = dayOf(now); if (x.daily.date !== d) x.daily = newDaily({ date: d }); return x.daily; }
// 副獎今天拿了多少、這份工還拿得到多少（棲川分頁用）
const gotToday = (x, now) => (x.daily.date === dayOf(now) ? x.daily : newDaily({}));
export const dailyExtras = (x, now = new Date()) => { const d = gotToday(x, now); return Object.entries(DAILY_CAP).map(([key, cap]) => ({ key, name: EXTRA_NAME[key], got: Math.min(cap, d[key]), cap })); };
const extraOf = (jobId, f) => Object.entries(JOBS[jobId].extra).map(([key, n]) => [key, n + (key === 'frag' ? f.frag : 0)]);
export const extrasOf = (x, jobId, now = new Date()) => { const d = gotToday(x, now); return extraOf(jobId, fx(x)).map(([key, n]) => ({ key, name: EXTRA_NAME[key], n: Math.max(0, Math.min(n, DAILY_CAP[key] - d[key])) })); };

// 收回來的人：資金、惡值、副獎、可能出事。rand 給測試用
export function collect(state, now = new Date(), rand = Math.random) {
  const x = ensureXia(state); const f = fx(x); const daily = rollDaily(x, now);
  const done = doneJobs(x, now); if (!done.length) return [];
  x.jobs = x.jobs.filter((j) => !done.includes(j));
  return done.map((j) => {
    const job = JOBS[j.job]; const k = KINDS[job.kind]; const p = x.people[j.who];
    let fund = k.fund[0] + Math.floor(rand() * (k.fund[1] - k.fund[0] + 1));
    let mul = 1 + f.fundAll + (f.fundOf[j.who] || 0) + (j.who === 'xiang' ? f.xiangFund : 0);
    if (job.best === j.who) mul += 0.5;
    if (!daily.first) { daily.first = true; mul += f.firstFund; }
    const accident = rand() < riskOf(x, j.who, j.job);
    fund = Math.round(fund * mul * (accident ? 0.5 : 1));
    let evil = k.evil > 0 ? k.evil * (1 - (f.evilOf[j.who] || 0)) : k.evil;
    if (accident) evil += 5;
    const before = p.evil; p.evil = clamp(p.evil + evil);
    x.fund += fund;
    const gains = []; const full = []; // gains＝[{ key, n }]；full＝今天已經拿滿、這趟沒有的
    for (const [key, want] of extraOf(j.job, f)) {
      const n = Math.max(0, Math.min(want, DAILY_CAP[key] - daily[key]));
      if (!n) { full.push(key); continue; }
      daily[key] += n; GIVE[key](state, x, n); gains.push({ key, n });
    }
    if (j.who === 'xiang' && f.candy && !daily.shelf) { daily.shelf = true; GIVE.candy(state, x, 1); gains.push({ key: 'candy', n: 1, shelf: true }); } // 布丁杯收藏架：不算在上限裡
    let eggs = 0; while (x.frag >= FRAG_PER_EGG) { x.frag -= FRAG_PER_EGG; ensureWishEgg(state).stock += 1; eggs += 1; }
    const d = dayOf(now); x.log[d] ||= {}; (x.log[d][j.who] ||= []).push(j.job);
    for (const old of Object.keys(x.log)) if (old < dayOf(new Date(now.getTime() - 7 * 864e5))) delete x.log[old];
    albumCheck(x, now);
    return { who: j.who, job: j.job, fund, accident, evil: p.evil - before, gains, full, eggs };
  });
}

// ── 晚餐 ──
export const portions = (x) => house(x).portions;
export const ateToday = (x, now = new Date()) => (x.dinner.date === dayOf(now) ? x.dinner.ate : []);
export const dinnerDone = (x, now = new Date()) => x.dinner.date === dayOf(now);
// 還沒回家吃飯的哥哥（今天還沒吃、而且已經回家）
export const notHome = (x, now = new Date()) => (dinnerDone(x, now) ? [] : brothersIn(x));
const likes = (who, dish) => Boolean(dish && dish.ings.some((i) => PEOPLE[who].likes.includes(i)));
export function backtalk(x, who) { return (x.people[who]?.evil || 0) >= 70 + fx(x).calm; }

// picks：[{ who, dish（state.kitchen.meals 的料理 id，可省略＝家常便飯）}]；小湘一定在。
export function dinner(state, picks, now = new Date()) {
  const x = ensureXia(state); const f = fx(x);
  if (dinnerDone(x, now)) return '今天已經吃過晚餐了。';
  const list = (picks || []).filter((p) => p && BROTHERS.includes(p.who) && x.people[p.who]?.joined);
  if (!list.length) return '先叫一個哥哥回家。';
  if (list.length > portions(x)) return `今天只準備得出 ${portions(x)} 份。`;
  if (new Set(list.map((p) => p.who)).size !== list.length) return '同一個人只能坐一個位子。';
  const busy = list.find((p) => outOf(x, p.who, now)); if (busy) return `${PEOPLE[busy.who].name}還在打工，等他回來。`;
  const meals = { ...(state.kitchen?.meals || {}) };
  for (const p of list) if (p.dish) { if (!(meals[p.dish] > 0)) return '那道料理不夠了。'; meals[p.dish] -= 1; }
  const out = [];
  for (const p of [...list, { who: 'xiang', dish: null }]) {
    const dish = p.dish ? dishById(p.dish) : null; const liked = likes(p.who, dish); const person = x.people[p.who];
    const talk = p.who !== 'xiang' && backtalk(x, p.who);
    const evilDrop = Math.round(((dish ? 10 : 6) + f.dinnerEvil) * (liked ? 2 : 1));
    const bondUp = bondOf((dish ? 10 : 5) * (liked ? 2 : 1), f);
    const before = person.evil; person.evil = clamp(person.evil - evilDrop); person.bond += bondUp; person.meals += 1;
    if (p.dish) { state.kitchen.meals[p.dish] -= 1; if (!state.kitchen.meals[p.dish]) delete state.kitchen.meals[p.dish]; }
    out.push({ who: p.who, dish: dish?.name || '家常便飯', liked, talk, evil: person.evil - before, bond: bondUp, storyReady: p.who !== 'xiang' && person.meals === STORY_MEALS });
  }
  x.dinner = { date: dayOf(now), ate: out.map((r) => r.who), dish: Object.fromEntries(list.map((p) => [p.who, p.dish || null])) };
  const unlocked = albumCheck(x, now); markToday(state, 'care');
  return { seats: out, unlocked, cards: grantCards(state, now), eggs: grantEggs(state, now, BROTHERS.every((w) => x.dinner.ate.includes(w))) };
}

// ── 相簿 ──
function albumCheck(x, now) {
  const got = []; const at = now.toISOString(); const ate = x.dinner.date === dayOf(now) ? x.dinner.ate : [];
  const log = x.log[dayOf(now)] || {};
  const cond = {
    firstEgg: ate.includes('you'),
    pudding: ['xiang', 'cheng', 'you'].every((w) => ate.includes(w)),
    fullTable: BROTHERS.every((w) => ate.includes(w)),
    casinoDuo: (log.du || []).some((j) => j === 'casino' || j === 'gym') && (log.you || []).some((j) => j === 'casino' || j === 'gym'),
  };
  for (const [k, ok] of Object.entries(cond)) if (ok && !x.album[k]) { x.album[k] = at; got.push(k); }
  return got;
}

// ── 章節 ──
export function advanceInfo(x) {
  const ch = nextChapter(x); if (!x.chapter || !ch) return { ch: null, ok: false, why: x.chapter ? '童年篇全部看完了' : '先看前導' };
  if (x.fund < ch.cost) return { ch, ok: false, why: `夏宅資金還差 ${ch.cost - x.fund}` };
  if (ch.needAllAte && brothersIn(x).some((w) => !x.people[w].meals)) return { ch, ok: false, why: '每個哥哥都要一起吃過一次晚餐' };
  return { ch, ok: true, why: '' };
}
export function advance(state, now = new Date()) {
  const x = ensureXia(state); const info = advanceInfo(x);
  if (!info.ok) return info.why;
  const oldHouse = houseLevel(x);
  x.fund -= info.ch.cost; x.chapter = info.ch.n; x.seen[info.ch.n] = now.toISOString();
  if (info.ch.who) join(x, info.ch.who, now);
  if (houseLevel(x) > oldHouse) x.show = 0; // 搬家了，先看新家
  return { eggs: grantEggs(state, now), chapter: info.ch, joined: info.ch.who, houseUp: houseLevel(x) > oldHouse ? HOUSES[houseLevel(x)] : null };
}

// 首頁要問的（只看不存）：傍晚的活動卡、今天的三件事
export function homeNow(state, now = new Date()) {
  const x = ensureXia({ xia: structuredClone(state.xia || {}) }); const away = notHome(x, now); const night = isNight(now);
  return { started: x.chapter > 0, night, away, family: 1 + brothersIn(x).length, back: doneJobs(x, now).map((j) => j.who),
    eat: away.some((id) => !outOf(x, id, now)), // 有人在家可以叫來吃飯
    free: night && away.length ? [] : brothersIn(x).filter((id) => !jobOf(x, id)), // 可以派出門的哥哥；晚上還沒吃飯就先不催人出門
    event: !(x.event.date === dayOf(now) && x.event.pick), next: advanceInfo(x).ok,
    love: loveReady(x) && !x.love?.at, // 第一季看完、第二季還沒翻開
    memory: memoryReady(x, now) && !x.memory }; // 大哥的記憶修復開了（1/17）、還沒進去過
}

// ── 個人故事 ──
export const storyOpen = (x, who) => (x.people[who]?.meals || 0) >= STORY_MEALS;

// ── 擺設 ──
// 買了就一直有效果，要不要擺出來自己選（湘 12/25「讓他們選他們要放還是不要放」）：收著只是房間裡看不到
export const placed = (x, id) => Boolean(x.decor[id]) && !x.stowed[id];
export function buyDecor(state, id, now = new Date()) {
  const x = ensureXia(state); const d = DECOR[id];
  if (!d) return '沒有這樣東西。';
  if (x.decor[id]) return '已經買過了。';
  if ((d.house || 1) > houseLevel(x)) return `要搬到${HOUSES[d.house].name}才擺得下。`;
  if (d.owner && !x.people[d.owner]?.joined) return `等${PEOPLE[d.owner].name}回家再買。`;
  if ((state.fossils || 0) < d.cost) return `化石不夠（要 ${d.cost}）。`;
  state.fossils -= d.cost; x.decor[id] = now.toISOString(); x.stowed[id] = 'new'; // 還沒選之前先收著，畫面關掉也不會不見
  return { id, decor: d };
}
// on：true 擺出來、false 收起來。first＝第一次擺出來（要播那一段）
export function placeDecor(state, id, on) {
  const x = ensureXia(state); if (!x.decor[id]) return '還沒有這樣東西。';
  const first = on && x.stowed[id] === 'new';
  if (on) delete x.stowed[id]; else x.stowed[id] ||= 'away';
  return { id, decor: DECOR[id], on, first };
}
