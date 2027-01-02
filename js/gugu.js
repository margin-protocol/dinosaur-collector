// 書靈咕咕加動力（湘 11/28 選 A＋B）
// B 書架層數：每贏一次往上爬一層，戰力和獎勵跟著變高；每 5 層第一次爬上去有里程碑獎勵
// A 禁書書頁：贏咕咕有機會掉「禁書一頁」（咕咕偷記的居民八卦），收在檔案館的特殊書頁
// 上線前只有測試服（?test）看得到：GUGU_LIVE 改成 true 才對所有玩家開放
import { WISH_EGG } from './egg-names.js';
import { GUGU_PAGES, GUGU_BOOK } from './gugu-pages.js';

export const GUGU_LIVE = true; // 湘 11/28 下午說直接上
export const guguOn = () => GUGU_LIVE || Boolean(globalThis.__SIANG_TEST__);
export { GUGU_PAGES, GUGU_BOOK };

export const SHELF = { base: 48, step: 12, max: 30, every: 5, three: 1.6 }; // three：書架三星要戰力達對手幾倍（湘 12/6 先調 1.45，同晚特訓開到 10 級後改回 1.6：頂層三星還是只有滿配拿得到）
// 重刷拿三星＋星星獎勵（湘 12/3）：每層記最高星，星星加起來每 3 顆一份獎勵；先只在測試服
export const GUGU_STARS_LIVE = true; // 湘 12/3 晚上說「上」
export const guguStarsOn = () => GUGU_STARS_LIVE || Boolean(globalThis.__SIANG_TEST__);
export const PAGE_DROP = { chance: 0.3, pity: 5 }; // 30%；連續 4 場沒掉，第 5 場一定掉

// 現在要挑戰的層數（爬過的最高層 +1，最高 30 層，爬到頂就一直打第 30 層）
export const shelfCleared = (state) => Math.min(SHELF.max, state.battle?.gugu?.floor | 0);
export const shelfTop = (state) => Math.min(SHELF.max, shelfCleared(state) + 1); // 最新一層（還沒爬過的那層；爬到頂就是 30）
// 現在要打的層：重刷星級開著時，可以點回去打爬過的層（pick）；沒選就是最新一層
export const shelfFloor = (state) => { const top = shelfTop(state); const p = guguStarsOn() ? state.battle?.gugu?.pick | 0 : 0; return p >= 1 && p <= top ? p : top; };
export const floorPower = (n) => SHELF.base + SHELF.step * (Math.max(1, n) - 1);
export const floorBadges = (n) => 1 + Math.floor((Math.max(1, n) - 1) / 10); // 1～10 層 1 個、11～20 層 2 個、21～30 層 3 個
export const floorMilestone = (n) => (n > 0 && n % SHELF.every === 0 ? { floor: n, fossils: n * 2, badges: 2 } : null);
export const nextMilestone = (state) => { const c = shelfCleared(state); const n = Math.ceil((c + 1) / SHELF.every) * SHELF.every; return n <= SHELF.max ? floorMilestone(n) : null; };
export const milestoneText = (m) => `+${m.fossils} 化石、徽章 +${m.badges}`;

// 每層最高星：這功能上線前就爬過的層沒有紀錄，至少算 1 星（打贏一定有 1 星）
export const floorStars = (state, n) => { const g = state.battle?.gugu; if (!g || n < 1 || n > shelfCleared(state)) return 0; return Math.max(1, Math.min(3, g.stars?.[n] | 0)); };
export const totalStars = (state) => { let t = 0; for (let n = 1, c = shelfCleared(state); n <= c; n++) t += floorStars(state, n); return t; };
export const MAX_STARS = SHELF.max * 3;
// 星星獎勵：每 3 顆一份（3、6、9…90）。平常是徽章＋能量，每 15 顆一份大的；化石全部加起來只有 45，避免通膨
const BIG = { 15: { fossils: 10, badges: 5 }, 30: { wish: 1, badges: 5 }, 45: { fossils: 15, badges: 5 }, 60: { wish: 1, badges: 5 }, 75: { fossils: 20, badges: 5 }, 90: { wish: 1, badges: 10, title: true } };
export const STAR_REWARDS = Array.from({ length: MAX_STARS / 3 }, (_, i) => { const at = (i + 1) * 3; return { at, ...(BIG[at] || { badges: 2, energy: 50 }), ...(BIG[at] ? { big: true } : {}) }; });
export const STAR_TITLE = { name: '咕咕認證・滿星讀者', text: '三十層書架每一層都拿到三星。咕咕嘴上說「本咕才沒有被嚇到」，偷偷在借書證上蓋了金色印章。' };
export const starRewardText = (r) => [r.wish && `${WISH_EGG} +${r.wish}`, r.fossils && `化石 +${r.fossils}`, r.badges && `徽章 +${r.badges}`, r.energy && `能量 +${r.energy}`, r.title && `稱號「${STAR_TITLE.name}」`].filter(Boolean).join('、');
export const starsGot = (state) => state.battle?.gugu?.got | 0; // 已經發到第幾顆的獎勵
export const nextStarReward = (state) => STAR_REWARDS.find((r) => r.at > starsGot(state)) || null;
// 星星數到了就自動發（不用按領取、不放紅點）
export function grantStarRewards(state) {
  const g = state.battle?.gugu; if (!g || !guguStarsOn()) return [];
  const total = totalStars(state); const out = [];
  for (const r of STAR_REWARDS) {
    if (r.at <= (g.got | 0) || r.at > total) continue;
    if (r.fossils) state.fossils = (state.fossils || 0) + r.fossils;
    if (r.badges) state.battle.badges += r.badges;
    if (r.energy) state.energy = (state.energy || 0) + r.energy;
    if (r.wish && state.wishEgg) state.wishEgg.stock += r.wish;
    g.got = r.at; out.push(r);
  }
  return out;
}

export const pagesOwned = (state) => (state.battle?.pages || []).filter((id) => GUGU_PAGES.some((p) => p.id === id));
export const pageById = (id) => GUGU_PAGES.find((p) => p.id === id) || null;

// 收下咕咕的戰報時呼叫：爬層、里程碑、禁書書頁。只在打贏時有東西
export function recordGugu(state, r, rand = Math.random) {
  const b = state.battle;
  const g = (b.gugu = { ...(b.gugu || {}), floor: b.gugu?.floor | 0, dry: b.gugu?.dry | 0 });
  if (!r.win) return null;
  const out = {};
  if (r.floor && r.floor === g.floor + 1 && g.floor < SHELF.max) {
    g.floor = r.floor; out.floor = r.floor;
    const m = floorMilestone(r.floor);
    if (m) { state.fossils = (state.fossils || 0) + m.fossils; b.badges += m.badges; out.milestone = m; }
  }
  if (guguStarsOn() && r.floor && r.floor <= g.floor) {
    const before = floorStars(state, r.floor); const now = Math.max(1, Math.min(3, r.stars | 0));
    const known = g.stars?.[r.floor] | 0; // 沒紀錄的舊層，打完就記下真正的星數
    if (now > known) { g.stars = { ...(g.stars || {}), [r.floor]: Math.max(now, known) }; if (now > before) out.starUp = { floor: r.floor, from: before, to: now }; }
    const got = grantStarRewards(state); if (got.length) { out.starRewards = got; out.totalStars = totalStars(state); }
  }
  const owned = new Set(b.pages || []);
  const left = GUGU_PAGES.filter((p) => !owned.has(p.id));
  if (left.length) {
    g.dry += 1;
    if (rand() < PAGE_DROP.chance || g.dry >= PAGE_DROP.pity) {
      const page = left[Math.floor(rand() * left.length) % left.length];
      b.pages = [...(b.pages || []), page.id]; g.dry = 0;
      out.page = page; out.pages = b.pages.length; out.complete = left.length === 1;
    }
  }
  return out;
}
