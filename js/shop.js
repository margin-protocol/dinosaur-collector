// 化石小舖（湘 11/29：化石有點通膨 → 1 主題配色、4 小花束、5 今日食材；版面選 B 交換所分頁）
// 主題買一次永久；花束、食材每天補。價錢先照草案，之後要調改這裡就好。
import { CHARACTERS } from './eggs.js';
import { LEVELS, gain } from './affection.js';
import { INGREDIENTS, ensureKitchen } from './kitchen.js';
import { CHAPTERS, unlocked } from './battle.js';
import { sideOn } from './side.js';
import { diceOn, storyOpen, ensureDice, DICE_SHOP, SUPPLY_ITEMS } from './dice.js';
import { weekKey } from './candy.js';
import { BAG_SIZE } from './dice-data.js';
import { IS_TEST } from './test-server.js';
import { TI_BDAY_LIVE, START as TI_START } from './ti-birthday.js';
import { TIDE_OPEN_AT } from './tide-schedule.js';

export const shopOn = true; // 湘 11/29 晚上：小舖開正式服
// 支線主題跟著那條線一起開（湘 11/29）：島嶼不歸檔 12/5 中午、以龍之名等骰命之書正式開；測試服全部看得到
// 徐汀云生日主題（12/3）：先放測試服，湘確認後把 TINGYUN_OPEN 改 true
export const TINGYUN_OPEN = true; // 湘 12/3 17:00 說「上」
// 潮汐之下兩款主題（湘 12/11 選 A＋C）：測試服先上；湘說「上」把 TIDE_THEMES_LIVE 改 true，正式服就跟《潮汐之下》1/1 00:00 一起出現
export const TIDE_THEMES_LIVE = true; // 湘 12/11 22:05 說「上」
const TIDE_THEMES = ['mistharbor', 'seawindow'];
export const themeOpen = (state, id) => (TIDE_THEMES.includes(id) ? (IS_TEST || (TIDE_THEMES_LIVE && Date.now() >= Date.parse(TIDE_OPEN_AT))) : id === 'island' ? sideOn() : id === 'dragon' ? diceOn(state) : id === 'tingyun' ? (TINGYUN_OPEN || IS_TEST) : id === 'bureau' ? (IS_TEST || (TI_BDAY_LIVE && Date.now() >= TI_START)) : SHOP_THEMES.includes(id));
export const openThemes = (state) => SHOP_THEMES.filter((id) => themeOpen(state, id));

export const SHOP_THEMES = ['amber', 'seasalt', 'yozakura', 'island', 'dragon', 'tingyun', 'bureau', 'mistharbor', 'seawindow']; // themes.js 裡 shop: true 的主題
export const THEME_PRICE = 200;
export const BOUQUET = { cost: 10, bond: 5 }; // 好感 +5 寫在 affection.js GAIN.gift
export const ING_SHOP = { kinds: 3, perKind: 5, price: 4 };

const MAX_PTS = LEVELS[LEVELS.length - 1];
const isStr = (v) => typeof v === 'string';

export function ensureShop(state) {
  const old = state.shop && typeof state.shop === 'object' ? state.shop : {};
  const bought = old.bought && typeof old.bought === 'object' ? old.bought : {};
  state.shop = {
    themes: Array.isArray(old.themes) ? [...new Set(old.themes.filter((id) => SHOP_THEMES.includes(id)))] : [],
    day: isStr(old.day) ? old.day : '',
    bought: Object.fromEntries(Object.entries(bought).filter(([id, n]) => INGREDIENTS.some((i) => i.id === id) && Number.isSafeInteger(n) && n > 0)),
  };
  return state.shop;
}
const shopToday = (state, today) => { const s = ensureShop(state); if (s.day !== today) { s.day = today; s.bought = {}; } return s; };

export const ownsShopTheme = (state, id) => Boolean(state.shop?.themes?.includes(id));
export function buyTheme(state, id) {
  if (!SHOP_THEMES.includes(id) || !themeOpen(state, id)) return null;
  const s = ensureShop(state);
  if (s.themes.includes(id) || (state.fossils || 0) < THEME_PRICE) return null;
  state.fossils -= THEME_PRICE; s.themes.push(id);
  return { id, cost: THEME_PRICE };
}

// 小花束：已經滿級、今天送過的不能送
export const bouquetSent = (state, no, today) => state.affection?.[no]?.gift === today;
export const bondMaxed = (state, no) => (state.affection?.[no]?.pts || 0) >= MAX_PTS;
export const canBouquet = (state, no, today) => Boolean(CHARACTERS[no] && state.dex?.[no]) && !bondMaxed(state, no) && !bouquetSent(state, no, today);
export function sendBouquet(state, no, today) {
  if (!canBouquet(state, no, today) || (state.fossils || 0) < BOUQUET.cost) return null;
  state.fossils -= BOUQUET.cost;
  const g = gain(state, no, 'gift', today);
  return { no, cost: BOUQUET.cost, added: g.added, level: g.level, up: g.up };
}

// 今日食材：從已經解鎖的章節食材裡，用日期挑 3 種（大家同一天看到的一樣）
const hash = (text) => [...text].reduce((h, ch) => (Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0), 2166136261);
export function ingredientPool(state) {
  const open = CHAPTERS.filter((c) => c.id === 1 || unlocked(state, c.stages[0])).map((c) => c.id);
  return INGREDIENTS.filter((i) => !i.event && open.includes(i.chapter));
}
export function todaysIngredients(state, today) {
  const pool = [...ingredientPool(state)];
  const out = []; let h = hash(today);
  while (out.length < ING_SHOP.kinds && pool.length) { h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; out.push(pool.splice(h % pool.length, 1)[0]); }
  return out;
}
export const ingredientLeft = (state, id, today) => (state.shop?.day === today ? Math.max(0, ING_SHOP.perKind - (state.shop.bought?.[id] || 0)) : ING_SHOP.perKind);
export function buyIngredient(state, id, today) {
  if (!todaysIngredients(state, today).some((i) => i.id === id)) return null;
  if (ingredientLeft(state, id, today) <= 0 || (state.fossils || 0) < ING_SHOP.price) return null;
  const s = shopToday(state, today); const k = state.kitchen || ensureKitchen(state);
  state.fossils -= ING_SHOP.price; s.bought[id] = (s.bought[id] || 0) + 1;
  k.ingredients[id] = (k.ingredients[id] || 0) + 1;
  return { id, cost: ING_SHOP.price, have: k.ingredients[id], left: ingredientLeft(state, id, today) };
}


// 骰命補給（湘 12/5 選 C）：冒險卷 60（週 5 張）、幸運護符 40／命運羽毛 60（週各 3 個，帶進下一趟背包，最多 3 個）
// 新賣法先放測試服；湘說「上」把 DICE_SHOP_OPEN 改 true。骰命開著、《以龍之名》還沒收起來才賣
export const DICE_SHOP_OPEN = true; // 湘 12/5 9:53 說「上」
const testOn = () => IS_TEST || Boolean(globalThis.__SIANG_TEST__);
export const diceShopOn = (state, now = Date.now()) => (DICE_SHOP_OPEN || testOn()) && diceOn(state, now) && (testOn() || storyOpen(now));
export function diceBought(state, id, now = new Date()) {
  const b = state.dice?.shopBuy; return b && b.week === weekKey(now) ? (b[id] || 0) : 0;
}
export const diceBuyLeft = (state, id, now = new Date()) => (DICE_SHOP[id] ? Math.max(0, DICE_SHOP[id].week - diceBought(state, id, now)) : 0);
export const supplyFull = (state) => (state.dice?.supply || []).length >= BAG_SIZE;
export function buyDiceItem(state, id, now = new Date()) {
  const it = DICE_SHOP[id]; if (!it || !diceShopOn(state, now.getTime())) return null;
  if (diceBuyLeft(state, id, now) <= 0 || (state.fossils || 0) < it.price) return null;
  if (SUPPLY_ITEMS.includes(id) && supplyFull(state)) return null;
  const d = state.dice || ensureDice(state); const week = weekKey(now);
  if (!d.shopBuy || d.shopBuy.week !== week) d.shopBuy = { week, tix: 0, charm: 0, feather: 0 };
  d.shopBuy[id] = (d.shopBuy[id] || 0) + 1; state.fossils -= it.price;
  if (id === 'tix') d.extra = (d.extra || 0) + 1; else d.supply = [...(d.supply || []), id];
  return { id, cost: it.price, left: diceBuyLeft(state, id, now), extra: d.extra || 0, supply: [...(d.supply || [])] };
}
