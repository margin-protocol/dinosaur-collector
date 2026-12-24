// 研究室調配（湘 11/19）：找到配方的兩位小湘放進研究室，照配方設定的天數（recipe.days × 24 小時）調配，
// 時間到送來一顆紀念蛋。調配中的兩位不在首頁，也不能出門、討伐。
// 研究室是唯一配方發蛋入口，不看天氣和時段；舊入住日期僅保留作存檔歷史。
// 重複調配（湘 12/7 選 A）：配方完成後同一組可以再放進研究室，天數照舊（REPEAT_DAYS_MULT＝1），
// 時間到一樣送紀念蛋，孵出來算重複遇見（★+1，滿 ★5 給星光糖）。state.recipes[id].runs 記完成幾次。
// 第二個研究欄位（湘 11/25，玩家許願）：化石交換所或研究室花 500 化石開，之後可以同時調配兩組。
// 存檔：第一格沿用 state.lab，第二格是 state.lab2，state.labSlots 記開了幾格（沒有就是 1）。
import { storyDone as oceanDone } from './ocean.js';
import { ALL_RECIPES, RECIPES, ensureRecipes } from './recipes.js';
import { levelOf } from './affection.js';

export const DAY_MS = 24 * 60 * 60 * 1000;
export const LAB_SLOT_COST = 500; // 湘 11/25 定價
export const LAB_KEYS = ['lab', 'lab2'];
export const labSlots = (state) => Math.min(LAB_KEYS.length, Math.max(1, Number(state.labSlots) || 1));
const keysOf = (state) => LAB_KEYS.slice(0, labSlots(state));
export const labNos = (state) => LAB_KEYS.flatMap((k) => state[k]?.members || []);
export const recipeOf = (id) => ALL_RECIPES.find((r) => r.id === id) || null;
export const REPEAT_DAYS_MULT = 1; // 湘 12/7 選 A：再調配天數照舊（要變慢就改這裡）

// slot：0＝第一格、1＝第二格
export function labStatus(state, now = Date.now(), slot = 0) {
  const lab = state[LAB_KEYS[slot]];
  const recipe = lab && recipeOf(lab.recipe);
  if (!recipe) return null;
  const start = Date.parse(lab.start), until = Date.parse(lab.until);
  const days = Number(lab.days) || recipe.days;
  const left = Math.max(0, until - now);
  const day = Math.min(days, Math.floor((now - start) / DAY_MS) + 1);
  return { slot, recipe, members: lab.members, start, until, left, day, days, repeat: Boolean(lab.repeat), ready: left === 0 };
}
// 每一格的狀態（空的格子是 null），長度＝目前開了幾格
export const labStatuses = (state, now = Date.now()) => keysOf(state).map((_, i) => labStatus(state, now, i));
export const labStatusFor = (state, recipeId, now = Date.now()) => LAB_KEYS.map((_, i) => labStatus(state, now, i)).find((st) => st?.recipe.id === recipeId) || null;
export const freeSlot = (state) => keysOf(state).findIndex((k) => !state[k]);

// recipe.bond（例如此生護卿 5）：兩位好感都要到這個等級才出現在研究筆記、才能調配
export const bondReady = (state, recipe) => !recipe?.bond || recipe.members.every((no) => levelOf(state.affection?.[no]?.pts || 0) >= recipe.bond);
// 研究筆記要不要藏起來：secret＝兩位都到手才出現；bond＝好感也要到
// recipe.story（例如 'ocean'＝深海綺譚第 12 章讀完）：故事走完才出現在研究筆記、才能調配
export const storyReady = (state, recipe) => !recipe?.story || (recipe.story === 'ocean' && oceanDone(state));
export const recipeHidden = (state, recipe) => Boolean(recipe?.secret && !recipe.members.every((no) => state.dex?.[no])) || !bondReady(state, recipe) || !storyReady(state, recipe);
export const recipeDone = (state, recipe) => Boolean(state.recipes?.[recipe.id]?.done || state.dex?.[recipe.target]);
// 這次放進去要調配幾天：完成過（或已經有這位）就是再調配，天數 × REPEAT_DAYS_MULT
export const brewDays = (state, recipe) => recipe.days * (recipeDone(state, recipe) ? REPEAT_DAYS_MULT : 1);

// 回傳錯誤訊息字串，或 { recipe, slot }
export function startBrew(state, recipeId, { now = Date.now(), busy = new Set() } = {}) {
  const recipe = RECIPES.find((r) => r.id === recipeId); // 還沒開放的配方不能調配
  if (!recipe) return '找不到這個配方。';
  ensureRecipes(state);
  if (labStatusFor(state, recipe.id, now)) return '這個配方已經在研究室調配中了。';
  const slot = freeSlot(state);
  if (slot < 0) return labSlots(state) > 1 ? '研究室兩格都在調配，等其中一組完成再來吧。' : '研究室正在調配另一組，等他們調配完再來吧。';
  if (!recipe.members.every((no) => state.dex?.[no])) return '還沒遇見這組配方的兩位小湘。';
  if (!bondReady(state, recipe)) return `兩位的好感都要到 Lv.${recipe.bond}，才能一起放進研究室。`;
  if (!storyReady(state, recipe)) return '要先讀完深海綺譚的十二封信。';
  const inLab = new Set(labNos(state));
  if (recipe.members.some((no) => inLab.has(no))) return '其中一位正在研究室調配另一組，等那邊完成再來吧。';
  const out = recipe.members.find((no) => busy.has(no));
  if (out) return '其中一位正在出門或討伐，回來之後才能放進研究室。';
  const repeat = recipeDone(state, recipe), days = brewDays(state, recipe);
  state[LAB_KEYS[slot]] = { recipe: recipe.id, members: [...recipe.members], start: new Date(now).toISOString(), until: new Date(now + days * DAY_MS).toISOString(), days, ...(repeat ? { repeat: true } : {}) };
  return { recipe, slot, days, repeat };
}

// 時間到：每一格到時間的都送紀念蛋、清空那一格。回傳完成的配方陣列（沒有就是空陣列）
export function finishBrews(state, now = Date.now()) {
  const done = [];
  LAB_KEYS.forEach((key, slot) => {
    if (!state[key]) return;
    const st = labStatus(state, now, slot);
    if (!st) { state[key] = null; return; }
    if (!st.ready) return;
    ensureRecipes(state);
    const rec = state.recipes[st.recipe.id];
    rec.done = true; rec.runs = (rec.runs || 0) + 1;
    state.gifts = state.gifts || {}; state.gifts.eggs = state.gifts.eggs || [];
    state.gifts.eggs.push({ egg: 'keepsake', character: st.recipe.target, from: `recipe:${st.recipe.id}`, at: new Date(now).toISOString() });
    state[key] = null;
    done.push(st.recipe);
  });
  return done;
}
// 舊介面：回傳第一個完成的配方，沒到時間回傳 null
export const finishBrew = (state, now = Date.now()) => finishBrews(state, now)[0] || null;
export const anyReady = (state, now = Date.now()) => LAB_KEYS.some((_, i) => labStatus(state, now, i)?.ready);

// 提早帶回來：不會有紀念蛋，之後可以重新放
export function cancelBrew(state, slot = 0) {
  const key = LAB_KEYS[slot] || LAB_KEYS[0];
  const had = Boolean(state[key]);
  state[key] = null;
  return had;
}

// 開第二個研究欄位：回傳錯誤訊息字串，或 { slots }
export function buyLabSlot(state) {
  if (labSlots(state) >= LAB_KEYS.length) return '研究欄位已經全部開好了。';
  if ((state.fossils || 0) < LAB_SLOT_COST) return `化石還不夠，需要 ${LAB_SLOT_COST} 個。`;
  state.fossils -= LAB_SLOT_COST;
  state.labSlots = labSlots(state) + 1;
  return { slots: state.labSlots };
}

export function fmtLeft(ms) {
  const h = Math.ceil(ms / 3600000);
  if (h >= 24) { const d = Math.floor(h / 24), r = h % 24; return r ? `${d} 天 ${r} 小時` : `${d} 天`; }
  return `${Math.max(1, h)} 小時`;
}
