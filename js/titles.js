// 稱號櫃（湘 11/27）：成就稱號＋活動稱號＋系列支線稱號放在一起，全遊戲只戴一個，顯示在研究者等級旁邊
// key：成就＝`ach:<成就 id>`；活動＝`event:<活動>:<稱號>`；支線＝`side:<線>`；特別＝`special:<id>`
// 11/27 湘要 A＋B＋C：正式服開放（支線稱號、徽章仍等支線開放）、戴著才有加成（B）、集稱號給獎勵（C）
import { bookStars, BOOK_PAGES, BOOK_TITLE } from './sudoku.js';
import { EVENT_DEFS, wearTitle as wearEventTitle, wornTitle as wornEventTitle } from './events.js';
import { SIDE_LINES, ensureSide, sideOn, shownLines } from './side.js';
import { CHARACTERS, SERIES } from './eggs.js';
import { ACHIEVEMENTS } from './achievements.js';
import { candyOf } from './candy.js';
import { guguOn, guguStarsOn, pagesOwned, starsGot, MAX_STARS, STAR_TITLE, GUGU_PAGES, GUGU_BOOK } from './gugu.js';
import { diceOn, pagesSeen, UNLUCKY_TITLE } from './dice.js';
import { WITNESS_TITLE, PAGE_ORDER } from './dice-data.js';
import { bdayOn, hasTitle, TITLE_KEY as XU_TITLE, TITLE_NAME as XU_TITLE_NAME } from './xu-birthday.js';
import * as tiB from './ti-birthday.js';
import { tideOn } from './tide.js';
import { TI_TITLE, tiTitleOwned } from './tide-ti.js';

// 潮汐之下系列收藏稱號（湘 12/10）：集齊 MW-016～023 八位旅人
export const TIDE_SET_TITLE = { key: 'special:tide-passengers', name: '返程人數未定', en: 'Passengers Unaccounted For', text: '八位旅人抵達了霧汐鎮。返程車票已全數使用。感謝各位搭乘。', nos: ['MW-016', 'MW-017', 'MW-018', 'MW-019', 'MW-020', 'MW-021', 'MW-022', 'MW-023'] };
export const tideSetOwned = (state) => TIDE_SET_TITLE.nos.every((no) => state.dex?.[no]);
// 萬象歸檔者・ㄊㄧ合成專屬稱號（湘 12/10）：擁有 MW-026 才露名字
export const TIDE_ARCHIVIST_TITLE = { key: 'special:tide-abyss-closed', name: '深淵不受理急件', en: 'The Abyss Is Closed', text: '當你凝視深淵，深淵也在凝視你。並提醒你抽取號碼牌。', no: 'MW-026' };
export const tideArchivistOwned = (state) => Boolean(state.dex?.[TIDE_ARCHIVIST_TITLE.no]);

// 幕後金主・ㄊㄧ（No.140，湘 12/10）的開發系列稱號：擁有他才出現在稱號櫃；贊助只換裝飾，戴著不給加成（跟茶友一樣）
export const SPONSOR_TITLE = { key: 'special:sponsor', name: '不願具名的最大贊助商', no: '140' };
const sponsorOwned = (state) => Boolean(state.dex?.[SPONSOR_TITLE.no]);
// 準時下班・小湘（No.142，主線第五章，湘 12/11）的稱號：擁有她才出現在稱號櫃
export const CLOCKOUT_TITLE = { key: 'special:clock-out', name: '時間的所有者', no: '142' };
const clockOutOwned = (state) => Boolean(state.dex?.[CLOCKOUT_TITLE.no]);

const ACH_GROUP = { 孵化: '孵化', 收藏: '收藏', 願望: '願望', 旅行: '旅行', 陪伴: '陪伴', 廚房: '廚房', 討伐: '討伐', 數獨: '陪伴', 隱藏: '隱藏' }; // 數獨成就（12/10）的稱號歸陪伴
export const TITLE_GROUPS = ['限定', '孵化', '收藏', '願望', '旅行', '陪伴', '廚房', '討伐', '隱藏', '活動', '系列支線', '特別'];
// 限定稱號：畫面上本來就寫「稱號「…」」的成就
const LIMITED = new Set(['tsukimi-5', 'law-ti-2']);
// C：集稱號獎勵（湘 11/27）
export const TITLE_MILESTONES = [
  { n: 5, fossils: 30, text: '化石 30' },
  { n: 10, fossils: 60, text: '化石 60' },
  { n: 20, candy: 'SR', text: 'SR 星光糖 1' },
  { n: 30, candy: 'SSR', text: 'SSR 星光糖 1' },
  { n: 40, fossils: 150, title: 'collector', text: '化石 150＋稱號「稱號收藏家」' },
];
const SPECIAL = { collector: '稱號收藏家' };
// B：戴著才有效（湘 11/27 OK）。一次只戴一個，不疊加。buff 存在 state.title.buff，其他模組直接讀，不用再 import 這裡
const GROUP_BUFF = {
  孵化: { passive: 1, text: '自動保溫每小時 +1' }, 收藏: { power: 0.03, text: '討伐戰力 +3%' }, 旅行: { errand: 0.05, text: '出門時間 −5%' },
  願望: { wish: 0.1, text: '完成願望的能量 +10%' }, 陪伴: { bond: 1, text: '摸頭、打招呼的好感 +1' }, 廚房: { food: 0.02, text: '料理的戰力加成 +2%' }, 討伐: { power: 0.03, text: '討伐戰力 +3%' },
  限定: { power: 0.05, text: '討伐戰力 +5%' }, 隱藏: { power: 0.05, text: '討伐戰力 +5%' }, 特別: { power: 0.05, text: '討伐戰力 +5%' },
};
const EVENT_BUFF = { 'mo:mo-pen': { eventPower: 0.05, event: 'mo', text: '墨痕江湖關卡戰力 +5%' }, 'mo:mo-unwed': { eventPower: 0.08, event: 'mo', text: '墨痕江湖關卡戰力 +8%' } };
export function buffOf(key, group) {
  const [kind, a, b] = (key || '').split(':');
  if (kind === 'event') return EVENT_BUFF[`${a}:${b}`] || null;
  if (kind === 'side') return null;
  if (key === SPONSOR_TITLE.key) return null;
  return GROUP_BUFF[group] || null;
}
// 戴著的稱號 → state.title.buff（開遊戲時也同步一次，舊存檔戴著活動稱號的人也會有）
export function syncBuff(state) {
  const w = wornTitle(state); const t = titleState(state);
  const g = w && ownedTitles(state).find((x) => x.key === w.key)?.group;
  const buff = w ? buffOf(w.key, g) : null;
  if (buff) t.buff = buff; else delete t.buff;
  return t.buff || null;
}

function titleState(state) {
  const t = state.title && typeof state.title === 'object' ? state.title : {};
  const got = Array.isArray(t.got) ? [...new Set(t.got.filter((n) => Number.isSafeInteger(n)))] : [];
  const buff = t.buff && typeof t.buff === 'object' ? t.buff : null;
  state.title = { ...(typeof t.worn === 'string' ? { worn: t.worn } : {}), ...(typeof t.badge === 'string' ? { badge: t.badge } : {}), got, ...(buff ? { buff } : {}) };
  return state.title;
}

export function ownedTitles(state) {
  const out = [];
  const claimed = new Set(state.achievements?.claimed || []);
  for (const a of ACHIEVEMENTS) {
    const owned = claimed.has(a.id);
    out.push({ key: `ach:${a.id}`, name: a.title, group: LIMITED.has(a.id) ? '限定' : ACH_GROUP[a.group] || '收藏', owned, secret: Boolean(a.secret), how: a.secret ? (owned ? a.reveal : '隱藏成就') : `成就：${a.hint}` });
  }
  for (const [eid, def] of Object.entries(EVENT_DEFS)) for (const [tid, name] of Object.entries(def.titles || {})) {
    const owned = Boolean(state.events?.[eid]?.titles?.includes(tid));
    if (owned) out.push({ key: `event:${eid}:${tid}`, name, group: '活動', owned: true, how: def.name });
  }
  if (sideOn()) for (const line of shownLines()) if (line.title) { const id = line.id; out.push({ key: `side:${id}`, name: line.title, group: '系列支線', owned: Boolean(state.side?.lines?.[id]?.titleAt), how: `「${line.name}」全部三星` }); }
  // 咕咕禁書收齊的限定稱號（湘 11/28）
  if (guguOn()) out.push({ key: 'special:gugu-accomplice', name: GUGU_BOOK.title_reward.name, group: '限定', owned: pagesOwned(state).length >= GUGU_PAGES.length, how: `${GUGU_BOOK.title_reward.text}（收齊 ${GUGU_PAGES.length} 頁《咕咕禁書》）` });
  // 咕咕書架三十層全部三星（湘 12/3 重刷星級）
  if (guguStarsOn()) out.push({ key: 'special:gugu-fullstar', name: STAR_TITLE.name, group: '限定', owned: starsGot(state) >= MAX_STARS, how: `${STAR_TITLE.text}（書架 ${MAX_STARS} 顆星星收齊）` });
  // 骰命之書（湘 11/29）：八頁命運書頁收齊
  if (diceOn(state)) out.push({ key: 'special:dice-witness', name: WITNESS_TITLE.name, group: '限定', owned: pagesSeen(state).length >= PAGE_ORDER.length, how: `${WITNESS_TITLE.text}（翻遍《骰命之書》${PAGE_ORDER.length} 頁命運書頁）` });
  // 咕咕的謎題本（湘 12/8）：三十頁全部三星
  // 潮汐之下隱藏稱號（湘 12/10）：沒拿到前不露名字
  if (tideOn()) { const own = tiTitleOwned(state); out.push({ key: 'special:tide-on-duty', name: own ? TI_TITLE.name : '？？？', group: '限定', owned: own, how: own ? TI_TITLE.text : '《潮汐之下》的隱藏稱號' }); }
  if (tideOn() || tideArchivistOwned(state)) { const own = tideArchivistOwned(state); out.push({ key: TIDE_ARCHIVIST_TITLE.key, name: own ? TIDE_ARCHIVIST_TITLE.name : '？？？', group: '限定', owned: own, how: own ? `${TIDE_ARCHIVIST_TITLE.text}（擁有萬象歸檔者・ㄊㄧ）` : '《潮汐之下》的隱藏稱號' }); }
  if (tideOn() || tideSetOwned(state)) out.push({ key: TIDE_SET_TITLE.key, name: TIDE_SET_TITLE.name, group: '限定', owned: tideSetOwned(state), how: `${TIDE_SET_TITLE.text}（集齊潮汐之下系列 MW-016～023 八位旅人）` });
  out.push({ key: 'special:sudoku-book', name: BOOK_TITLE.name, group: '限定', owned: bookStars(state) >= BOOK_PAGES * 3, how: `${BOOK_TITLE.text}（每日數獨裡的《咕咕的謎題本》）` });
  // 冒險卷補償那趟也沒走到結局（湘 12/1）
  if (diceOn(state)) out.push({ key: 'special:dice-unlucky', name: UNLUCKY_TITLE.name, group: '限定', owned: Number.isFinite(state.dice?.unlucky), how: `${UNLUCKY_TITLE.text}（一天四趟燭火都燒完）` });
  // 徐汀云生日（12/3）：當天登入送；之後沒拿到的人就不顯示
  if (hasTitle(state) || bdayOn()) out.push({ key: XU_TITLE, name: XU_TITLE_NAME, group: '限定', owned: hasTitle(state), how: '徐汀云生日（12/3）當天打開遊戲' });
  // ㄊㄧ生日（12/16）：當天登入送
  if (tiB.hasTitle(state) || tiB.bdayOn()) out.push({ key: tiB.TITLE_KEY, name: tiB.TITLE_NAME, group: '限定', owned: tiB.hasTitle(state), how: 'ㄊㄧ生日（12/16）當天打開遊戲' });
  if (clockOutOwned(state)) out.push({ key: CLOCKOUT_TITLE.key, name: CLOCKOUT_TITLE.name, group: '限定', owned: true, how: '主線第五章《沒有下班的國度》：準時下班・小湘入住時一起送來' });
  if (sponsorOwned(state)) out.push({ key: SPONSOR_TITLE.key, name: SPONSOR_TITLE.name, group: '限定', owned: true, how: '開發團隊系列：幕後金主・ㄊㄧ入住時一起送來（純裝飾，沒有加成）' });
  const got = new Set(state.title?.got || []);
  for (const m of TITLE_MILESTONES) if (m.title) out.push({ key: `special:${m.title}`, name: SPECIAL[m.title], group: '特別', owned: got.has(m.n), how: `收集 ${m.n} 個稱號` });
  return out;
}
const ownedKey = (state, key) => ownedTitles(state).some((t) => t.key === key && t.owned);
export function wornTitle(state) {
  const tw = state.title?.worn; if (tw && ownedKey(state, tw)) return { key: tw, name: ownedTitles(state).find((t) => t.key === tw).name };
  const sw = state.side?.worn; if (sideOn() && sw && SIDE_LINES[sw]?.title && state.side.lines?.[sw]?.titleAt) return { key: `side:${sw}`, name: SIDE_LINES[sw].title };
  const ev = wornEventTitle(state); return ev ? { key: `event:${ev.eventId}:${ev.id}`, name: ev.name } : null;
}
// C：已經收集幾個（不算「特別」那一個）、下一個門檻、可以領的
export function titleCount(state) { return ownedTitles(state).filter((t) => t.owned && t.group !== '特別').length; }
export function milestones(state) {
  const n = titleCount(state); const got = new Set(state.title?.got || []);
  return TITLE_MILESTONES.map((m) => ({ ...m, ready: n >= m.n && !got.has(m.n), done: got.has(m.n) }));
}
export function claimMilestones(state) {
  const t = titleState(state); const n = titleCount(state); const out = [];
  for (const m of TITLE_MILESTONES) {
    if (n < m.n || t.got.includes(m.n)) continue;
    t.got.push(m.n);
    if (m.fossils) state.fossils = (state.fossils || 0) + m.fossils;
    if (m.candy) candyOf(state)[m.candy] += 1;
    out.push(m);
  }
  return out;
}
// key 為 null＝拿下來；回傳戴上的名字或 null
export function wearTitle(state, key) {
  const [kind, a, b] = (key || '').split(':');
  if (key && !ownedKey(state, key)) return null;
  wearEventTitle(state, Object.keys(EVENT_DEFS)[0], null); // 清掉活動稱號
  if (state.side) delete state.side.worn;
  const t = titleState(state); delete t.worn;
  let name = null;
  if (kind === 'side') { ensureSide(state).worn = a; name = SIDE_LINES[a].title; }
  else if (kind === 'event') name = wearEventTitle(state, a, b);
  else if (kind === 'ach' || kind === 'special') { t.worn = key; name = ownedTitles(state).find((x) => x.key === key).name; }
  syncBuff(state);
  return name;
}
// 圖鑑系列徽章：有支線的系列一枚。打通支線＝亮；系列居民也收齊＝金框
// 湘 11/27 畫了五枚（assets/badges/<系列>.webp）；還沒有支線的系列也先擺出來，標「之後開放」
// 湘 12/10：節日系列居民太少，徽章那格換成「日常」（順序照支線輪替）。日常徽章圖還沒畫，先用圖示代替
export const BADGE_SERIES = ['county', 'animals', 'weather', 'friends', 'daily'];
const BADGE_ART = new Set(['county', 'animals', 'weather', 'friends', 'daily']); // 有 assets/badges/<系列>.webp 的
export const badgeArt = (series) => (BADGE_ART.has(series) ? `assets/badges/${series}.webp` : null);
export function seriesBadges(state) {
  const seen = new Set(); const out = [];
  const series = [...new Set([...BADGE_SERIES, ...shownLines().map((l) => l.series)])];
  for (const sr of series) {
    if (seen.has(sr)) continue; seen.add(sr);
    const line = shownLines().find((l) => l.series === sr);
    if (!line) { out.push({ series: sr, name: SERIES[sr]?.short || sr, lit: false, gold: false, soon: true }); continue; }
    const lines = shownLines().filter((l) => l.series === line.series);
    const lit = lines.some((l) => state.side?.lines?.[l.id]?.doneAt);
    const nos = Object.keys(CHARACTERS).filter((no) => CHARACTERS[no].series === line.series);
    out.push({ series: line.series, name: SERIES[line.series]?.short || line.series, lit, gold: lit && nos.every((no) => state.dex?.[no]) });
  }
  return out;
}
// 首頁戴徽章（湘 12/8）：亮著的系列徽章可以挑一枚戴在首頁，存 state.title.badge（系列 id）。純裝飾，不給加成
export function wornBadge(state) {
  const sr = state.title?.badge; if (typeof sr !== 'string' || !sideOn()) return null;
  const x = seriesBadges(state).find((b) => b.series === sr && b.lit);
  return x ? { ...x, art: badgeArt(sr) } : null;
}
// series 為 null＝拿下來；回傳戴上的徽章或 null
export function wearBadge(state, series) {
  const t = titleState(state); delete t.badge;
  if (!series || !seriesBadges(state).some((b) => b.series === series && b.lit)) return null;
  t.badge = series; return wornBadge(state);
}
