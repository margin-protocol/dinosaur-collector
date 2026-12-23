// 異世・骰命之書《以龍之名》的規則（湘 11/29）：純函式，不碰畫面。文字在 dice-data.js。
// 一趟：E01 → E02／E03（看 E01 的結果）→ 小房間 → 中層選門 ×2 → 小房間 → 中層選門 → 深層選門 → 營火小房間 → E12 首領 → E13 孵化＋最終抉擇。
// 地城擴充（湘 11/29）：岔路兩扇門自己選、小房間（寶箱／營火／商人／神秘）、背包 3 格、優勢骰、八職業招式（每趟一次）。
// run.stop：停在岔路或小房間（這時 run.at 還是剛走完的那一格）；run.queue：走完一格之後還要經過的步驟。
// 擲骰結果先存檔再演出（重開遊戲不能重擲）。
// 燭火 3 盞（湘 11/29 試過 5 盞太多又改回 3）：失敗 −1、最多 3 盞；燭火用完就翻到第一頁（不進 E13）。
// 存檔 state.dice = { run, pages:{ '01': 時間 }, runs, hatched, team, lib }（沒玩過就沒有這個欄位）
import { BOOK, CLASSES, SERIES_CLASS, COVER, ENCOUNTERS, MIDDLE, DEEP, FINAL, PAGES, PAGE_ORDER, PAGE_EXTRA, MAX_FLAGS, CLUES, ITEMS, BAG, BAG_SIZE, BAG_LOOT, SKILLS, ROOMS, MYSTERY, DAILY, DAILY_FOSSILS, SIDES, SIDE_VAGUE_CHANCE, FOES } from './dice-data.js';

export const TEAM_SIZE = 3;
export const PAGE_FOSSILS = 50; // 每頁第一次翻到：化石 50＋骰命蛋 1 顆
export const EGG_CHANCE = 0.2; // 之後每走完一趟 20% 再拿一顆骰命蛋
// 每天（台灣時間）第一趟走完必給一顆骰命蛋（湘 12/4）；那趟剛好是新頁首翻也只給一顆。存檔 d.eggDay＝最後一次拿每日蛋的日期
// 正式開放時間（湘 11/30 推上正式服）。測試服、內測資格不受限；跟 js/eggs.js DICE_OPEN 同一個時間
export const DICE_OPEN_AT = '2026-12-01T00:00:00+08:00';

// 《以龍之名》只開一個月（湘 12/1）：到 12/31 23:59，之後不能再開新的一趟（已經翻到一半的那趟可以走完）。
// 骰命之書入口、居民、書頁、稱號、宣傳片、小舖主題都留著（湘選「只收這個故事」）。測試服不受限
export const STORY_END_AT = '2027-01-01T00:00:00+08:00';
export const storyOpen = (now = Date.now()) => Boolean(globalThis.__SIANG_TEST__) || now < Date.parse(STORY_END_AT);

export function diceOn(state, now = Date.now()) {
  if (globalThis.__SIANG_TEST__) return true;
  if (state?.dice?.beta) return true;
  return Boolean(DICE_OPEN_AT && now >= Date.parse(DICE_OPEN_AT));
}

export function ensureDice(state) {
  const d = state.dice && typeof state.dice === 'object' ? state.dice : {};
  const pages = d.pages && typeof d.pages === 'object' ? Object.fromEntries(Object.entries(d.pages).filter(([k, v]) => PAGES[k] && Number.isFinite(v))) : {};
  const team = Array.isArray(d.team) ? d.team.filter((n) => typeof n === 'string').slice(0, TEAM_SIZE) : [];
  state.dice = {
    ...(d.run && typeof d.run === 'object' && ENCOUNTERS[d.run.at] || d.run?.at === 'E13' ? { run: fixRun(d.run) } : {}),
    pages, runs: Number.isSafeInteger(d.runs) ? d.runs : 0, team,
    ...(Number.isFinite(d.hatched) ? { hatched: d.hatched } : {}),
    ...(Number.isFinite(d.hatchFix) ? { hatchFix: d.hatchFix } : {}), // 小龍蛋補發過的時間（repairHatchGift 只補一次）
    ...(d.pageFlags && typeof d.pageFlags === 'object' ? { pageFlags: Object.fromEntries(Object.entries(d.pageFlags).map(([k, v]) => [k, pageFlagsOf(k, v)]).filter(([, v]) => v.length)) } : {}), // 重看書頁時，那趟記下的事多出來的台詞也要在
    ...(Number.isFinite(d.lib) ? { lib: d.lib } : {}),
    ...(Number.isFinite(d.notice) ? { notice: d.notice } : {}),
    ...(d.hints && typeof d.hints === 'object' ? { hints: Object.fromEntries(Object.entries(d.hints).filter(([k, v]) => SIDES[k] && Number.isSafeInteger(v) && v >= 0)) } : {}), // 聊到還沒用的情報：{ npc: 第幾段 }
    ...(d.sides && typeof d.sides === 'object' ? { sides: Object.fromEntries(Object.entries(d.sides).filter(([k, v]) => SIDES[k] && Number.isSafeInteger(v) && v > 0)) } : {}), // NPC 支線看完幾段
    ...(d.daily && typeof d.daily.day === 'string' ? { daily: { day: d.daily.day, done: Boolean(d.daily.done) } } : {}), // 今日委託：哪一天完成了 // 看過「公會的三張告示」的時間
    ...(d.beta ? { beta: true } : {}),
    ...(typeof d.eggDay === 'string' ? { eggDay: d.eggDay } : {}), // 每天第一趟必給蛋：哪一天給過了（12/4）
    ...(d.tix && typeof d.tix.day === 'string' ? { tix: { day: d.tix.day, used: Number.isSafeInteger(d.tix.used) ? d.tix.used : 0, fails: Number.isSafeInteger(d.tix.fails) ? d.tix.fails : 0, ...(d.tix.bonus ? { bonus: true } : {}) } } : {}), // 今天的冒險卷（12/1）
    ...(Number.isSafeInteger(d.extra) && d.extra > 0 ? { extra: d.extra } : {}), // 化石小舖買的冒險卷（故事收起來時沒用完的退化石，settleSupply）
    ...(Array.isArray(d.supply) && d.supply.length ? { supply: d.supply.filter((k) => SUPPLY_ITEMS.includes(k)).slice(0, BAG_SIZE) } : {}), // 化石小舖買的補給：下一趟出發時放進背包
    ...(d.shopBuy && typeof d.shopBuy.week === 'string' ? { shopBuy: { week: d.shopBuy.week, ...Object.fromEntries(Object.keys(DICE_SHOP).map((k) => [k, Number.isSafeInteger(d.shopBuy[k]) ? d.shopBuy[k] : 0])) } } : {}), // 這週在小舖買了幾個
    ...(Number.isFinite(d.unlucky) ? { unlucky: d.unlucky } : {}),
    ...(d.feats && typeof d.feats === 'object' ? { feats: Object.fromEntries(Object.entries(d.feats).filter(([k, v]) => ['n20', 'n1', 'bright'].includes(k) && Number.isFinite(v))) } : {}), // 成就：第一次做到的時間 // 拿到「不被骰子眷顧的人」的時間
  };
  return state.dice;
}

// 這一頁會多一句台詞的「記下的事」（PAGE_EXTRA）
const pageFlagsOf = (page, flags) => (Array.isArray(flags) ? flags : []).filter((f) => PAGE_EXTRA.some((x) => x.page === page && x.flag === f));

// 擴充前開始的那一趟：補上新欄位
function fixRun(r) {
  for (const [k, v] of [['bag', []], ['skills', []], ['rooms', []], ['queue', []], ['met', []], ['chats', []], ['hints', []], ['sideDone', []]]) if (!Array.isArray(r[k])) r[k] = v;
  if (!r.sideNext || typeof r.sideNext !== 'object') r.sideNext = {};
  if (!r.armed || typeof r.armed !== 'object') r.armed = {};
  if (r.stop === undefined) r.stop = null;
  return r;
}

// 小湘：創始系列（編號是純數字、名字有「小湘」）
export const isFoundingSiang = (no, chars) => /^\d+$/.test(no) && /小湘/.test(chars[no]?.name || '');
export function coverOf(no) { return Object.entries(COVER).find(([, c]) => c.nos.includes(no))?.[0] || null; }

// 書裡的原生居民（12/1 R 卡）照人設給職業：醫師→德魯伊（感知）、屠龍者→聖騎士（力量）、學者→法師（智力）
const NATIVE_CLASS = { 'DI-010': 'druid', 'DI-011': 'paladin', 'DI-012': 'wizard' };
export function classOf(no, chars) {
  const cover = coverOf(no);
  if (cover) return COVER[cover].cls;
  if (NATIVE_CLASS[no]) return NATIVE_CLASS[no];
  return SERIES_CLASS[chars[no]?.series] || 'paladin';
}

export function modOf(no, ab, chars) {
  const c = CLASSES[classOf(no, chars)];
  const base = c.main === ab ? 4 : c.sub === ab ? 2 : 0;
  return base + (['SSR', 'UR'].includes(chars[no]?.rarity) ? 1 : 0);
}

// 隊上能力加值最高的那位出手（同分取隊伍順序前面的）
export function bestRoller(team, ab, chars) {
  let best = null;
  for (const no of team) { const mod = modOf(no, ab, chars); if (!best || mod > best.mod) best = { no, mod }; }
  return best || { no: null, mod: 0 };
}

// 封面台詞：講話的人有在隊上才播。小湘＝任何一位創始小湘、117、DI-009；其他七位＝職業卡或墨痕版（棲川童年版不算）
export function coverPresent(name, team, chars) {
  const c = COVER[name]; if (!c) return true;
  return team.some((no) => c.nos.includes(no) || (c.origin && isFoundingSiang(no, chars)));
}
export const coverFilter = (pairs = [], team, chars) => pairs.filter(([who]) => coverPresent(who, team, chars));

const shuffle = (arr, rng) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// sideNext：出發時每位 NPC 下一段是第幾段（從存檔 state.dice.sides 算）
export function newRun(team, rng = Math.random, now = Date.now(), sideNext = {}, hints = {}) {
  const known = Object.keys(hints).filter((k) => SIDES[k] && hints[k] === (sideNext[k] || 0)); // 上一趟聊到、還沒進門的情報（跨趟保存）
  // met：這趟介紹過的 NPC（名字卡只跳一次）；bag：背包；skills：用過的職業招式；armed：下一次擲骰的加成；rooms：走過的小房間；scout：鷹眼偵查用過
  return { team: [...team], at: 'E01', candles: BOOK.candles, route: [], clues: [], items: [], flags: [], stance: null, pending: null, removed: [], met: [], bag: [], skills: [], armed: {}, rooms: [], queue: [], stop: null, scout: false, sideNext: { ...sideNext }, chats: [], hints: known, sideDone: [], chest: 0, start: now };
}

export const has = (run, name) => run.clues.includes(name) || run.items.includes(name);
// 鷹眼偵查（湘 12/6 選 B）：門後這一格成功時拿得到的線索／道具（照選項順序、不重複）
export function lootOf(id) {
  const out = [];
  for (const o of ENCOUNTERS[id]?.options || []) for (const [k, v] of o.okFx || []) if ((k === 'clue' || k === 'item') && !out.includes(v)) out.push(v);
  return out;
}

// 下一個遭遇：E01 的 goto 決定 E02／E03，之後照出發時抽好的路線
export function nextOf(run, goto) {
  const r = run.route;
  if (run.at === 'E01') return goto || 'E02';
  if (run.at === 'E02' || run.at === 'E03') return run.plan.mid[0];
  const i = run.plan.mid.indexOf(run.at);
  if (i >= 0) return i < run.plan.mid.length - 1 ? run.plan.mid[i + 1] : run.plan.deep;
  if (DEEP.includes(run.at)) return 'E12';
  if (run.at === 'E12') return 'E13';
  return r.length ? 'E13' : 'E01';
}

// 燭火增減：要熄的時候，背包有燭火燈罩就自動擋下（燈罩用掉）
// ward：true＝死靈法師的亡者替身擋下；'fled'＝牠帶傷逃走，本來就不熄，不用寫成亡者替身
function candle(run, v, log, ward = false) {
  if (v < 0 && ward) { if (ward !== 'fled') log.push(['ward', '亡者替身']); return; }
  if (v < 0 && bagHas(run, 'lantern')) { bagUse(run, 'lantern'); log.push(['used', 'lantern']); return; }
  const before = run.candles; run.candles = Math.max(0, Math.min(BOOK.candles, run.candles + v));
  if (run.candles < before) run.dim = 1; // 這趟熄過燭火（成就「燭火未熄」）
  if (run.candles !== before) log.push(['candle', run.candles - before]);
  if (run.candles < before) run.lost = (run.lost || 0) + (before - run.candles); // 今日委託「燭火一盞都不熄」
}
export const bagHas = (run, k) => (run.bag || []).includes(k);
function bagUse(run, k) { const i = run.bag.indexOf(k); if (i >= 0) run.bag.splice(i, 1); }
function bagGain(run, k, log) {
  run.bag = run.bag || [];
  if (run.bag.length >= BAG_SIZE) { log.push(['bagfull', k]); return false; }
  run.bag.push(k); log.push(['bag', k]); if (run.bag.length >= BAG_SIZE) run.fullBag = true; return true;
}
const pickOf = (arr, rng) => arr[Math.floor(rng() * arr.length)];

function apply(run, fx, ward = false) {
  const log = []; let goto = null;
  for (const [k, v] of fx) {
    if (k === 'candle') candle(run, v, log, ward);
    else if (k === 'clue' && !run.clues.includes(v)) { run.clues.push(v); log.push(['clue', v]); }
    else if (k === 'item' && !run.items.includes(v)) { run.items.push(v); log.push(['item', v]); }
    else if (k === 'flag' && !run.flags.includes(v) && run.flags.length < MAX_FLAGS) { run.flags.push(v); log.push(['flag', v]); }
    else if (k === 'stance') run.stance = v;
    else if (k === 'goto') goto = v;
  }
  return { log, goto };
}

const d20 = (rng) => 1 + Math.floor(rng() * 20);

// 擲一次骰：吃掉 armed 的優勢／劣勢、幸運護符 +2。回傳 { die, dice:[兩顆時], bonus, adv }
// 成就用（12/1）：這趟擲出過 20／1
const markDie = (run, die) => { if (die === 20) run.n20 = 1; if (die === 1) run.n1 = 1; };
function rollDie(run, rng) {
  const a = run.armed || {}; const adv = a.adv || 0;
  const d1 = d20(rng); const d2 = adv ? d20(rng) : null;
  const die = adv > 0 ? Math.max(d1, d2) : adv < 0 ? Math.min(d1, d2) : d1;
  const bonus = a.charm ? 2 : 0;
  run.armed = {}; markDie(run, die);
  return { die, dice: adv ? [d1, d2] : null, bonus, adv };
}

// 這趟還能用的招式（隊上有這個職業、還沒用過）
export function skillsReady(run, chars) {
  const have = new Set(run.team.map((no) => classOf(no, chars)));
  return Object.keys(SKILLS).filter((k) => have.has(k) && !(run.skills || []).includes(k));
}
const skillOk = (run, k, chars) => skillsReady(run, chars).includes(k);

// 選一個選項、擲骰。失敗又有羽毛／亡者替身可用時先停在 wait（還沒套結果），讓玩家決定
export function choose(run, idx, chars, rng = Math.random) {
  if (run.pending) return run.pending;
  const enc = ENCOUNTERS[run.at]; const opt = enc?.options[idx];
  if (!opt) return null;
  let { no, mod } = bestRoller(run.team, opt.ab, chars);
  const a = run.armed || {};
  if (a.paladin) { const pal = run.team.find((n) => classOf(n, chars) === 'paladin'); if (pal) { no = pal; mod = Math.max(mod, 4 + (['SSR', 'UR'].includes(chars[pal]?.rarity) ? 1 : 0)); } }
  const dc = Math.max(2, opt.dc - (a.wizard ? 3 : 0));
  let p;
  if (a.pact) { const { pact, wizard, paladin, ...rest } = a; run.armed = rest; p = { die: null, dice: null, bonus: 0, adv: 0, total: null, ok: true, pact: true }; }
  else { const r = rollDie(run, rng); const total = r.die + mod + r.bonus; p = { ...r, total, ok: total >= dc }; }
  run.pending = { enc: run.at, opt: idx, by: no, mod, dc, ...p, crit: p.die === 20, fumble: p.die === 1, log: [], next: null };
  if (p.pact) { const log = []; candle(run, -1, log); run.pending.pactLog = log; }
  if (a.wizard || a.paladin) run.pending.keep = { ...(a.wizard ? { wizard: true } : {}), ...(a.paladin ? { paladin: true } : {}) }; // 法術解析、挺身而出管整格：打怪要打好幾下時留到打完
  if (hitCheck(run)) return run.pending;
  if (!p.ok && wounded(run)) return settle(run, 'fled'); // 打中過：牠帶傷逃走，不熄燭火
  if (!p.ok && failSaves(run, opt, chars).length) { run.pending.wait = true; return run.pending; }
  return settle(run);
}
// 打怪要打好幾下（湘 11/29「試試」）：只限攻擊選項（hit: true），小怪 2 下、首領 3 下；擲出 20 一擊擊退；代價契約直接擊退
export const foeHits = (enc) => { const f = FOES[ENCOUNTERS[enc]?.foe]; return f ? (f.boss ? 3 : 2) : 1; };
export const foeHp = (run, enc = run.at) => { const n = run.hit?.enc === enc ? run.hit.n : 0; return Math.round(100 * (1 - n / foeHits(enc))); };
const wounded = (run) => run.hit?.enc === run.pending?.enc && run.hit.n > 0;
function hitCheck(run) {
  const p = run.pending; if (!p.ok || p.crit || p.pact || !ENCOUNTERS[p.enc]?.options[p.opt]?.hit) return false; // 只有攻擊選項（hit: true）要打好幾下
  const need = foeHits(p.enc); const n = (run.hit?.enc === p.enc ? run.hit.n : 0) + 1;
  if (n >= need) return false;
  if (p.keep) run.armed = { ...run.armed, ...p.keep };
  p.hpFrom = foeHp(run, p.enc); run.hit = { enc: p.enc, n }; p.hp = foeHp(run, p.enc); p.partial = true; p.wait = false; p.log = [...(p.pactLog || [])]; delete p.pactLog;
  return true;
}
// 打中但還沒倒：回到同一格再選一次
export function again(run) { if (run.pending?.partial) run.pending = null; return run; }
// 失敗時能用的：羽毛重擲、亡者替身（這次會熄燭火才有意義）
export function failSaves(run, opt, chars) {
  opt = opt || ENCOUNTERS[run.pending?.enc]?.options[run.pending?.opt];
  const out = [];
  if (bagHas(run, 'feather')) out.push('feather');
  if (skillOk(run, 'necromancer', chars) && (opt?.failFx || []).some(([k, v]) => k === 'candle' && v < 0)) out.push('necromancer');
  return out;
}
function settle(run, ward = false) {
  const p = run.pending; if (!p.ok && wounded(run)) p.fled = true; const opt = ENCOUNTERS[p.enc].options[p.opt];
  const { log, goto } = apply(run, p.ok ? opt.okFx : opt.failFx, ward);
  p.log = [...(p.pactLog || []), ...log]; delete p.pactLog; p.wait = false; p.goto = goto;
  p.next = run.candles <= 0 ? 'END' : 'GO';
  return p;
}
// 失敗後：用羽毛重擲（不吃優勢）／用亡者替身／接受
export function resolveFail(run, how, chars, rng = Math.random) {
  const p = run.pending; if (!p?.wait) return p;
  if (how === 'feather' && bagHas(run, 'feather')) {
    bagUse(run, 'feather'); const die = d20(rng); markDie(run, die); const total = die + p.mod + (p.bonus || 0);
    Object.assign(p, { first: p.die, die, dice: null, total, ok: total >= p.dc, crit: die === 20, fumble: die === 1, reroll: true });
    if (hitCheck(run)) return p;
    if (!p.ok && failSaves(run, null, chars).length) return p;
    return settle(run);
  }
  if (how === 'necromancer' && skillOk(run, 'necromancer', chars)) { run.skills.push('necromancer'); return settle(run, true); }
  return settle(run);
}

// 走完一格之後的步驟
function stepsAfter(run, id) {
  if (id === 'E02' || id === 'E03') return ['room', 'fork-mid'];
  if (MIDDLE.includes(id)) { const n = run.route.filter((x) => MIDDLE.includes(x)).length; return n === 1 ? ['fork-mid'] : n === 2 ? ['room', 'fork-mid'] : ['fork-deep']; }
  if (DEEP.includes(id)) return ['camp', 'E12'];
  if (id === 'E12') return ['E13'];
  return ['E13'];
}
// 往下走：遇到小房間、岔路就停（run.stop），遇到遭遇就到那一格
export function proceed(run, rng = Math.random) {
  run.stop = null;
  while (run.queue?.length) {
    const s = run.queue.shift();
    if (s === 'room' || s === 'camp') {
      const pool = Object.keys(ROOMS).filter((k) => k !== 'camp');
      const a = pickOf(s === 'camp' ? pool : [...pool, 'camp'], rng);
      const b = s === 'camp' ? 'camp' : pickOf([...pool, 'camp'].filter((k) => k !== a), rng);
      const doors = rng() < 0.5 ? [a, b] : [b, a];
      const side = sideDoorFor(run, rng);
      if (side) doors[doors[0] === 'camp' && s === 'camp' ? 1 : 0] = side; // 首領前的營火留著
      run.stop = { kind: 'room', doors }; return run;
    }
    if (s === 'fork-mid') { const left = shuffle(MIDDLE.filter((x) => !run.route.includes(x)), rng); run.stop = { kind: 'fork', doors: left.slice(0, 2) }; return run; }
    if (s === 'fork-deep') { run.stop = { kind: 'fork', doors: shuffle(DEEP, rng) }; return run; }
    run.at = s; return run;
  }
  return run;
}

// ── NPC 支線 ──
export const sidePart = (run, key) => SIDES[key]?.parts[run.sideNext?.[key] || 0] || null;
const roomStage = (run) => { const last = run.route[run.route.length - 1]; return MIDDLE.includes(last) ? 'middle' : DEEP.includes(last) ? 'deep' : 'entrance'; };
// 這一格可以聊天的 NPC（下一段的 chat.at 有這一格、這趟還沒聊過）
export function chatsHere(run) {
  const here = run.stop ? (run.stop.kind === 'room' && run.stop.type) || null : run.at; // 小房間裡用房間種類（咕嚕金的攤位＝shop）
  return Object.keys(SIDES).filter((k) => { const p = sidePart(run, k); return here && p?.chat?.at?.includes(here) && !run.chats.includes(k); });
}
// 搭話要擲骰（湘 11/29：沒過 NPC 就不理你）：魅力對 SIDES[k].chatDc，不扣燭火、不用掉這一格；一趟每位只能試一次
export function chatRoll(run, key, chars, rng = Math.random) {
  if (!chatsHere(run).includes(key)) return null;
  const sd = SIDES[key]; const dc = sd.chatDc || 10; const { no, mod } = bestRoller(run.team, 'cha', chars);
  const die = 1 + Math.floor(rng() * 20); markDie(run, die); const total = die + mod; const ok = die === 20 || (die !== 1 && total >= dc);
  const here = run.stop ? run.stop.type : run.at;
  if (ok) chatWith(run, key); else run.chats.push(key);
  run.lastChat = { key, here, die, mod, total, dc, ok, by: no, crit: die === 20, fumble: die === 1 };
  return run.lastChat;
}
export function chatWith(run, key) {
  if (!chatsHere(run).includes(key)) return null;
  run.chats.push(key); if (!run.hints.includes(key)) run.hints.push(key);
  return sidePart(run, key);
}
function sideDoorFor(run, rng) {
  const stage = roomStage(run); const seen = new Set((run.sideDone || []).map((x) => x.key));
  const open = Object.keys(SIDES).filter((k) => { const p = sidePart(run, k); return p && !seen.has(k) && (p.where || ['entrance', 'middle', 'deep']).includes(stage); });
  const known = open.filter((k) => run.hints.includes(k));
  if (known.length) return `side:${known[0]}:door`;
  if (open.length && rng() < SIDE_VAGUE_CHANCE) return `side:${pickOf(open, rng)}:vague`;
  return null;
}
export const sideDoorKey = (d) => (String(d).startsWith('side:') ? String(d).split(':')[1] : null);

// 看完結果：前往下一步。燭火用完 → run.end＝'01'
export function advance(run, rng = Math.random) {
  const p = run.pending; if (!p || p.wait) return run;
  if (p.partial) return run;
  run.route.push(p.enc); run.pending = null; run.lastChat = null; run.hit = null;
  if (p.next === 'END') { run.at = 'E13'; run.end = '01'; return run; }
  if (p.enc === 'E01') { run.at = p.goto || (ENCOUNTERS[p.next] ? p.next : 'E02'); return run; } // 擴充前存的結果 next 是下一格編號
  run.queue = stepsAfter(run, p.enc);
  return proceed(run, rng);
}

// 岔路選門
export function chooseDoor(run, i, rng = Math.random) {
  const st = run.stop; if (!st || st.type) return null;
  const pick = st.doors[i]; if (!pick) return null; run.lastChat = null;
  if (st.kind === 'fork') { run.stop = null; run.at = pick; return proceed(run, rng); }
  if (sideDoorKey(pick)) { const key = sideDoorKey(pick); run.stop = { kind: 'room', type: 'side', side: key, part: run.sideNext?.[key] || 0 }; return run; }
  const room = { kind: 'room', type: pick };
  if (pick === 'mystery') room.sub = pickOf(Object.keys(MYSTERY), rng);
  run.stop = room; return run;
}

// 小房間裡的動作。結果記在 run.stop.done，按「繼續」才 leaveRoom
export function roomAct(run, act, chars, rng = Math.random) {
  const st = run.stop; if (!st || st.kind !== 'room' || !st.type || st.done) return null;
 const R = ROOMS[st.type]; const M = st.sub ? MYSTERY[st.sub] : null; const log = []; let text = ''; let roll = null;
  const doRoll0 = (ab, dc) => { const { no, mod } = bestRoller(run.team, ab, chars); const r = rollDie(run, rng); const total = r.die + mod + r.bonus; return { by: no, mod, dc, ...r, total, ok: total >= dc, crit: r.die === 20, fumble: r.die === 1 }; };
  if (st.type === 'side') {
    const p = SIDES[st.side]?.parts[st.part]; if (!p) return null;
    if (p.roll && act === 'roll') { roll = doRoll0(p.roll.ab, p.roll.dc); text = roll.ok ? p.roll.ok : p.roll.fail; }
    else if (p.roll) return null;
    st.done = { text, log, roll }; return run;
  }
  const doRoll = (ab, dc) => { const { no, mod } = bestRoller(run.team, ab, chars); const r = rollDie(run, rng); const total = r.die + mod + r.bonus; roll = { by: no, mod, dc, ...r, total, ok: total >= dc, crit: r.die === 20, fumble: r.die === 1 }; return roll; };
  if (st.type === 'chest') {
    if (act === 'open') { run.chest = 1; const r = doRoll('dex', 12); if (r.ok) { text = R.ok; bagGain(run, pickOf(BAG_LOOT, rng), log); if (r.crit) { text += R.crit; bagGain(run, pickOf(BAG_LOOT, rng), log); } } else text = R.fail; }
    else text = R.leave;
  } else if (st.type === 'camp') {
    if (act === 'rest' && run.candles < BOOK.candles) { text = R.rest; candle(run, 1, log); }
    else { text = act === 'rest' ? R.restFull : R.train; run.armed = { ...run.armed, adv: 1 }; log.push(['adv', 1]); }
  } else if (st.type === 'shop') {
    if (st.offer) { if (!st.offer.includes(act)) return null; bagGain(run, act, log); text = '咕嚕金：「謝謝惠顧，下次再來！」'; }
    else if (act === 'haggle') { const r = doRoll('cha', 13); if (r.ok) { st.offer = shuffle(BAG_LOOT, rng).slice(0, 3); st.roll = roll; st.say = R.ok; return run; } text = R.fail; bagGain(run, 'tomato', log); }
    else { text = R.take; bagGain(run, rng() < 0.5 ? 'tomato' : pickOf(BAG_LOOT, rng), log); }
    roll = roll || st.roll || null;
  } else if (M) {
    if (st.sub === 'trap') {
      if (bagHas(run, 'rope')) { bagUse(run, 'rope'); log.push(['used', 'rope']); text = M.rope; }
      else { const r = doRoll('dex', 12); if (r.ok) text = M.ok; else { text = M.fail; candle(run, -1, log); } }
    } else if (st.sub === 'shrine') { if (act === 'pray') { text = M.pray; run.armed = { ...run.armed, adv: 1 }; log.push(['adv', 1]); } else text = M.leave; }
    else if (st.sub === 'cache') { if (act === 'take') { text = M.take; bagGain(run, pickOf(BAG_LOOT, rng), log); } else text = M.leave; }
  }
  st.done = { text, log, roll };
  return run;
}
export function leaveRoom(run, rng = Math.random) {
  const st = run.stop; if (!st?.done) return run;
  run.rooms = [...(run.rooms || []), st.type === 'side' ? 'side' : st.type];
  if (st.type === 'side') run.sideDone = [...(run.sideDone || []), { key: st.side, part: st.part, ok: st.done.roll ? st.done.roll.ok : true }];
  if (run.candles <= 0) { run.stop = null; run.queue = []; run.at = 'E13'; run.end = '01'; return run; }
  return proceed(run, rng);
}

// 背包道具：護符帶上、喝藥水
export function useItem(run, k, rng = Math.random) {
  if (!bagHas(run, k)) return null; const it = BAG[k]; const log = [];
  if (k === 'charm') { if (run.armed?.charm) return null; run.armed = { ...run.armed, charm: true }; bagUse(run, k); log.push(['armed', 'charm']); }
  else if (k === 'potion') { if (run.candles >= BOOK.candles) return null; bagUse(run, k); candle(run, 1, log); }
  else if (k === 'tomato') { bagUse(run, k); log.push(['tomato', rng() < 0.1 ? 'lucky' : 'plain']); if (log[0][1] === 'lucky') run.armed = { ...run.armed, adv: 1 }; }
  else if (!it.use) return null;
  return log;
}

// 職業招式。where：'enc'（在遭遇選項前）、'fork'、'any'（遭遇／岔路／小房間都能按）
export function useSkill(run, k, chars, rng = Math.random) {
  if (!skillOk(run, k, chars) || run.pending) return null;
  const log = [];
  if (k === 'ranger') { if (run.stop?.kind !== 'fork') return null; run.scout = true; }
  else if (k === 'wizard' || k === 'paladin') { if (run.stop || run.at === 'E13') return null; run.armed = { ...run.armed, [k]: true }; }
  else if (k === 'warlock') { if (run.stop || run.at === 'E13' || run.candles < 2) return null; run.armed = { ...run.armed, pact: true }; }
  else if (k === 'druid') { if (run.candles >= BOOK.candles) return null; candle(run, 1, log); }
  else if (k === 'artificer') { if ((run.bag || []).length >= BAG_SIZE) return null; bagGain(run, pickOf(BAG_LOOT, rng), log); }
  else if (k === 'bard') { if (run.armed?.adv > 0) return null; run.armed = { ...run.armed, adv: 1 }; }
  else if (k === 'necromancer') return null; // 失敗時在 resolveFail 用
  run.skills.push(k); return log;
}

// E13：可以選的結局（線索解鎖；擲骰失敗的選項會消失）
export function finalChoices(run) {
  return FINAL.choices.filter((c) => !run.removed.includes(c.page) && (c.need || []).every((n) => has(run, n)));
}
export function lockedChoices(run) {
  return FINAL.choices.filter((c) => !run.removed.includes(c.page) && !(c.need || []).every((n) => has(run, n)));
}

// 選結局。要擲骰的（第八頁）失敗：選項消失、不扣燭火、回選單
export function chooseFinal(run, page, chars, rng = Math.random) {
  const c = finalChoices(run).find((x) => x.page === page); if (!c) return null;
  if (!c.roll) { run.end = page; return { page, ok: true }; }
  const { no, mod } = bestRoller(run.team, c.roll.ab, chars);
  const r = rollDie(run, rng); let total = r.die + mod + r.bonus; let ok = total >= c.roll.dc;
  if (!ok && bagHas(run, 'feather')) { // 命運羽毛：第八頁失敗自動重擲一次（湘 12/5 小舖補給）
    bagUse(run, 'feather'); const die = d20(rng); markDie(run, die);
    Object.assign(r, { first: r.die, die, dice: null, reroll: true }); total = die + mod + r.bonus; ok = total >= c.roll.dc;
  }
  if (ok) run.end = page; else run.removed.push(page);
  run.finalRoll = { page, by: no, mod, total, dc: c.roll.dc, ok, ...r };
  return { page, ok, ...run.finalRoll };
}

// 今日委託：用台灣日期挑，同一天大家同一個
export const dayKey = (now = Date.now()) => new Date(now).toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' });
export function dailyOf(now = Date.now()) {
  const k = dayKey(now); let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return DAILY[h % DAILY.length];
}
export function dailyMet(goal, run, chars) {
  switch (goal.id) {
    case 'chest': return run.chest === undefined ? (run.rooms || []).includes('chest') : Boolean(run.chest); // 動手撬才算，不碰它不算（這個欄位之前開始的那趟照舊）
    case 'nocandle': return !run.lost && run.end !== '01';
    case 'egg': return run.end && run.end !== '01';
    case 'clues': return run.clues.length + run.items.length >= 3;
    case 'skills': return (run.skills || []).length >= 2;
    case 'shop': return (run.rooms || []).includes('shop');
    case 'bag': return Boolean(run.fullBag);
    default: return goal.cls ? run.team.some((no) => classOf(no, chars) === goal.cls) : false;
  }
}

// 翻到結局：記頁、發獎勵。回傳這次拿到什麼（畫面用）。gifts：要放進 state.gifts.eggs 的蛋
export function finishRun(state, rng = Math.random, now = Date.now(), chars = null) {
  const d = ensureDice(state); const run = d.run; if (!run?.end) return null;
  const goal = dailyOf(now); const today = dayKey(now);
  const dailyNow = Boolean(chars) && !(d.daily?.day === today && d.daily.done) && dailyMet(goal, run, chars);
  if (dailyNow) d.daily = { day: today, done: true };
  const page = run.end; const first = !d.pages[page];
  const out = { page, first, fossils: 0, eggs: 0, all: false, flags: [...run.flags], stance: run.stance, team: [...run.team], daily: dailyNow ? goal.id : null };
  if (dailyNow) out.fossils += DAILY_FOSSILS;
  const dayFirst = d.eggDay !== today; d.eggDay = today; out.dayFirst = dayFirst;
  const kept = pageFlagsOf(page, run.flags); if (kept.length) d.pageFlags = { ...(d.pageFlags || {}), [page]: kept };
  if (first) { d.pages[page] = now; out.fossils += PAGE_FOSSILS; out.eggs = 1; }
  else if (dayFirst || rng() < EGG_CHANCE) out.eggs = 1;
  d.runs += 1; d.team = [...run.team];
  // 支線：這趟看完的段落記進存檔；整條看完 → 信物＋後日談＋支線成就（畫面看 out.sides）
  out.sides = [];
  for (const x of run.sideDone || []) {
    const now2 = d.sides?.[x.key] || 0; if (x.part !== now2) continue;
    d.sides = { ...(d.sides || {}), [x.key]: now2 + 1 };
    out.sides.push({ key: x.key, part: x.part, complete: now2 + 1 >= SIDES[x.key].parts.length });
  }
  // 情報跨趟保存：這趟聊到、還沒進門的，下一趟還有效（例如在首領前才聊到的）
  const hints = {};
  for (const k of run.hints || []) { const part = run.sideNext?.[k] || 0; if ((d.sides?.[k] || 0) === part) hints[k] = part; }
  if (Object.keys(hints).length) d.hints = hints; else delete d.hints;
  out.tix = run.paid ? null : tixAfter(state, page, run.start, now); // 小舖買的卷那趟不算補償
  // 成就（12/1）：擲出 20／1、三盞燭火都沒熄就走到結局
  const f = d.feats || {}; const add = (k) => { if (!f[k]) f[k] = now; };
  if (run.n20) add('n20'); if (run.n1) add('n1'); if (page !== '01' && !run.dim) add('bright');
  if (Object.keys(f).length) d.feats = f;
  out.all = PAGE_ORDER.every((p) => d.pages[p]);
  out.allNow = out.all && first;
  delete d.run;
  return out;
}

// 冒險卷（湘 12/1）：一天 3 張，翻開書（出發）用 1 張。三趟都沒走到結局（燭火燒完＝第一頁）補 1 張；
// 補的那趟還是沒走到 → 稱號「不被骰子眷顧的人」。換日照台灣時間。測試服不限
export const DAILY_TIX = 3;
export const UNLUCKY_TITLE = { name: '不被骰子眷顧的人', text: '一天之內四次燭火燒盡。骰子不站在你這邊，但你還是翻開了第四次。' };
function tixOf(d, now) { const day = dayKey(now); return d.tix?.day === day ? d.tix : { day, used: 0, fails: 0 }; }
export function tixLeft(state, now = Date.now()) {
  if (globalThis.__SIANG_TEST__) return Infinity;
  const d = state.dice || {}; const t = tixOf(d, now); return Math.max(0, DAILY_TIX + (t.bonus ? 1 : 0) - t.used) + (d.extra || 0);
}
// 今天的免費卷還剩幾張（不含小舖買的）
export function dailyTixLeft(state, now = Date.now()) { const t = tixOf(state.dice || {}, now); return Math.max(0, DAILY_TIX + (t.bonus ? 1 : 0) - t.used); }
export const extraTix = (state) => state.dice?.extra || 0;
export const tixBonus = (state, now = Date.now()) => Boolean(tixOf(state.dice || {}, now).bonus);
export function useTix(state, now = Date.now()) {
  if (tixLeft(state, now) <= 0) return false; const d = state.dice || (state.dice = ensureDice(state)); // 不重建 state.dice（呼叫的人手上拿著同一個物件）
  if (!globalThis.__SIANG_TEST__ && dailyTixLeft(state, now) <= 0) { d.extra = Math.max(0, (d.extra || 0) - 1); if (!d.extra) delete d.extra; return 'extra'; } // 免費的用完才用買的
  const t = tixOf(d, now); d.tix = { ...t, used: t.used + 1 }; return true;
}

// 化石小舖・骰命補給（湘 12/5 選 C：冒險卷＋出發補給）：每週一換週，故事收起來（STORY_END_AT）後就不賣
export const DICE_SHOP = {
  tix: { price: 60, week: 5, name: '冒險卷', desc: '免費的用完後可以多翻一次書。' },
  charm: { price: 40, week: 3, name: '幸運護符', desc: '放進下一趟背包，帶上後下一次擲骰＋2，第八頁也能用。' },
  feather: { price: 60, week: 3, name: '命運羽毛', desc: '放進下一趟背包，擲骰失敗重擲一次，第八頁失敗會自動用。' },
};
export const SUPPLY_ITEMS = ['charm', 'feather'];
// 故事收起來以後，還沒用掉的冒險卷和補給照原價退成化石（湘 12/23）。退完就清掉，所以只會退一次
export function settleSupply(state, now = Date.now()) {
  const d = state.dice; if (storyOpen(now) || !d || (!d.extra && !d.supply?.length)) return null;
  const tix = d.extra || 0; const items = (d.supply || []).filter((k) => DICE_SHOP[k]);
  const fossils = tix * DICE_SHOP.tix.price + items.reduce((n, k) => n + DICE_SHOP[k].price, 0);
  delete d.extra; delete d.supply; state.fossils = (state.fossils || 0) + fossils;
  return { tix, items: items.length, fossils };
}
// 出發時把補給放進背包（背包 3 格，補給最多也 3 個）
export function packSupply(d, run) {
  const s = (d.supply || []).slice(0, BAG_SIZE); if (!s.length) return [];
  run.bag = [...s]; if (run.bag.length >= BAG_SIZE) run.fullBag = true; delete d.supply; return s;
}
// 一趟結束時算：回傳 'bonus'（補一張）、'title'（拿到稱號）或 null。只算今天出發的那幾趟
export function tixAfter(state, page, startedAt, now = Date.now()) {
  if (globalThis.__SIANG_TEST__) return null;
  const d = state.dice || ensureDice(state); const t = tixOf(d, now); // 不重建 state.dice（finishRun 手上拿著同一個物件）
  if (!Number.isFinite(startedAt) || dayKey(startedAt) !== t.day || page !== '01') return null;
  const fails = t.fails + 1; d.tix = { ...t, fails };
  if (!t.bonus && t.used >= DAILY_TIX && fails >= DAILY_TIX) { d.tix.bonus = true; return 'bonus'; }
  if (t.bonus && fails >= DAILY_TIX + 1 && !d.unlucky) { d.unlucky = now; return 'title'; }
  return null;
}

// 走到 E13 的那一刻：第一次孵化送小龍
export function hatchGift(state, now = Date.now()) {
  const d = ensureDice(state);
  if (d.hatched) return false;
  d.hatched = now; return true;
}

// 補發小龍（12/1 湘抓到）：開放前就開著遊戲、跨過 00:00 沒重整，專屬蛋被當成隨機蛋孵掉了。
// 領過（hatched）但圖鑑沒有、身上也沒有那顆蛋 → 再給一顆，只補一次
export function repairHatchGift(state, now = Date.now()) {
  const d = state.dice;
  if (!d?.hatched || d.hatchFix || state.dex?.['DI-001'] || !state.gifts?.eggs) return false;
  if ([state.egg, ...(state.shelf || []), ...state.gifts.eggs].some((e) => e?.character === 'DI-001')) return false;
  state.gifts.eggs.push({ egg: 'dice', character: 'DI-001', from: 'dice-repair', at: new Date(now).toISOString() });
  d.hatchFix = now; return true;
}

export const pagesSeen = (state) => PAGE_ORDER.filter((p) => state.dice?.pages?.[p]);

// 路線檢查（測試用）：每個遭遇的結果都只寫已知的線索／道具，每頁結局都有辦法翻到
export function checkData() {
  const errs = [];
  const known = new Set([...CLUES, ...Object.keys(ITEMS)]);
  for (const [id, e] of Object.entries(ENCOUNTERS)) {
    for (const o of e.options) {
      if (!CLASSES_AB.has(o.ab)) errs.push(`${id} ${o.label}：能力 ${o.ab}`);
      for (const [k, v] of [...o.okFx, ...o.failFx]) {
        if ((k === 'clue' || k === 'item') && !known.has(v)) errs.push(`${id} ${o.label}：不認識的 ${v}`);
        if (k === 'clue' && !CLUES.includes(v)) errs.push(`${id} ${o.label}：${v} 不是線索`);
        if (k === 'item' && !ITEMS[v]) errs.push(`${id} ${o.label}：${v} 不是道具`);
        if (k === 'goto' && !ENCOUNTERS[v]) errs.push(`${id}：goto ${v}`);
      }
    }
  }
  for (const c of FINAL.choices) for (const n of c.need || []) if (!known.has(n)) errs.push(`結局 ${c.page}：${n}`);
  return errs;
}
const CLASSES_AB = new Set(Object.values(CLASSES).flatMap((c) => [c.main, c.sub]).concat(['str', 'dex', 'con', 'int', 'wis', 'cha']));

// 列出所有路線（入口 2 × 中層 3 個的組合 20 × 深層 2＝80 種），回報每條路線最多拿得到的線索、能不能翻到每一頁
export function routeTable() {
  const combos = [];
  for (let a = 0; a < MIDDLE.length; a++) for (let b = a + 1; b < MIDDLE.length; b++) for (let c = b + 1; c < MIDDLE.length; c++) combos.push([MIDDLE[a], MIDDLE[b], MIDDLE[c]]);
  const rows = [];
  for (const entry of ['E02', 'E03']) for (const mid of combos) for (const deep of DEEP) {
    const route = ['E01', entry, ...mid, deep, 'E12'];
    const can = new Set();
    for (const id of route) for (const o of ENCOUNTERS[id].options) for (const [k, v] of o.okFx) if (k === 'clue' || k === 'item') can.add(v);
    const pages = FINAL.choices.filter((c) => (c.need || []).every((n) => can.has(n))).map((c) => c.page);
    rows.push({ route, can: [...can], pages: ['01', ...pages] });
  }
  return rows;
}
