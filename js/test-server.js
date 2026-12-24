// 測試服的全滿存檔（湘 11/25）。只有網址帶 ?test（js/test-boot.js 設好 __SIANG_TEST__）才會用到。
// 全部小湘和異世居民都在圖鑑裡：好感 Lv.5、5 星、特訓滿級；主線關卡都打完了；活動進度從零開始，墨玉先給 1,000。
// 棲川夏氏（XS）例外：要在夏宅把羈絆養滿才會進圖鑑，先不放，測試服才看得到送卡（js/xia.js grantCards）。
import { CHARACTERS } from './eggs.js';
import { LEVELS, BOND_SCALE } from './affection.js';
import { ENEMIES, MAX_STARS, MAX_TRAIN } from './battle.js';

export const IS_TEST = Boolean(globalThis.__SIANG_TEST__);
export const TEST_EVENT_HOURS_IN = 73; // 測試服：活動當作已經開跑 73 小時（下卷 72 小時後開放）

const everyone = () => Object.keys(CHARACTERS).filter((no) => !no.startsWith('XS-'));

export function testSeed(base, now = new Date()) {
  const at = now.toISOString();
  const nos = everyone();
  const maxPts = LEVELS[LEVELS.length - 1];
  const stages = Object.fromEntries(Object.keys(ENEMIES).map((id) => [id, { stars: 3, best: 1500, last: 1500, clears: 1, tries: 1, firstAt: at }]));
  return {
    ...base,
    seenIntro: true,
    tutorial: { version: 1, status: 'complete', visitedEgg: true },
    dex: Object.fromEntries(nos.map((no) => [no, { at, dup: MAX_STARS }])),
    hatched: nos.length,
    energy: 9999,
    fossils: 9999,
    bondScale: BOND_SCALE,
    affection: Object.fromEntries(nos.map((no) => [no, { pts: maxPts, day: '', today: 0, home: '' }])),
    battle: { stages, badges: 999, train: Object.fromEntries(nos.map((no) => [no, MAX_TRAIN])), rest: {}, story: {}, active: [] },
    events: { mo: { tokens: 1000, earned: 1000 } },
    player: { version: 1, xp: 29 * 100, claimed: [], energyClaimed: [], stats: {} },
    testServer: at,
  };
}

// 測試服每次開遊戲：之後才上架的居民也補進圖鑑（湘 12/16「測試服可以全開圖鑑嗎」）。
// 只補缺的，已經有的進度不動。
export function testTopUp(state, now = new Date()) {
  const at = now.toISOString();
  const maxPts = LEVELS[LEVELS.length - 1];
  const missing = everyone().filter((no) => !state.dex?.[no]);
  if (!missing.length) return state;
  const dex = { ...state.dex }, affection = { ...state.affection };
  const train = { ...(state.battle?.train || {}) };
  for (const no of missing) {
    dex[no] = { at, dup: MAX_STARS };
    if (!affection[no]) affection[no] = { pts: maxPts, day: '', today: 0, home: '' };
    if (train[no] == null) train[no] = MAX_TRAIN;
  }
  return { ...state, dex, affection, battle: { ...(state.battle || {}), train } };
}
