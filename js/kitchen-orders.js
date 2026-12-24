// 居民點菜（12/23，稽核 F-02）：食材撿得比煮得多，玩兩個月會剩好幾百份 → 每天三位居民各點一道自己喜歡的菜。
// 照單煮好送過去，好感另外加（不佔廚房每天的上限）；好感已經滿了的人改送能量。冰箱越滿，一張單的份數越多。
// 沒做不會怎樣，隔天換三張新的。不爆雷：還沒找到的秘密最愛、還沒做出來的特色料理不會出現在單子上。
// 煮過第一道菜才開始有人點。畫面在 kitchen-orders-ui.js，測試 tests/kitchen-orders.mjs／.cjs
import { CHARACTERS } from './eggs.js';
import { TASTES } from './taste-profiles.js';
import { LEVELS, gain } from './affection.js';
import { BASE_INGREDIENTS, dishOf, dishById, rate, eat, cook, reaction } from './kitchen.js';
import { ingredientPool } from './shop.js';
import { IS_TEST } from './test-server.js';

export const ORDERS_LIVE = true; // 湘 12/23 選好樣式，正式服開放（改 false 就只剩測試服看得到）
export const ordersOn = () => ORDERS_LIVE || IS_TEST || Boolean(globalThis.__SIANG_TEST__);
export const ORDERS_A_DAY = 3;
const SIZES = [[40, 1], [120, 2], [300, 3], [700, 4], [Infinity, 5]]; // 冰箱裡不到幾份食材 → 一張單最多點幾份
const hasCooked = (k) => (k?.cooked || 0) > 0 || Object.keys(k?.known || {}).length > 0; // 總份數比較晚才開始記，更早煮過的看料理小書
export const ordersOpen = (state) => ordersOn() && (IS_TEST || hasCooked(state.kitchen)); // 測試服不用先煮過
export const fridge = (state) => BASE_INGREDIENTS.reduce((n, i) => n + (state.kitchen?.ingredients?.[i.id] || 0), 0);
export const orderSize = (total) => SIZES.find(([max]) => total < max)[1];
const isFull = (state, no) => (state.affection?.[no]?.pts || 0) >= LEVELS[LEVELS.length - 1];

let menu = null; // 全部 680 道（活動食材不算，活動結束就撿不到了）
function allDishes() {
  if (menu) return menu;
  const ids = BASE_INGREDIENTS.map((i) => i.id); menu = [];
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b, j) => { menu.push(dishOf([a, b])); for (const c of ids.slice(i + j + 2)) menu.push(dishOf([a, b, c])); }));
  return menu;
}
// 這位居民今天會點什麼：喜歡的菜，冰箱裡夠煮的先挑；一樣都不夠就挑最接近的
function pickDish(state, no, size, used, rand) {
  const k = state.kitchen; const have = (id) => k.ingredients[id] || 0; const open = new Set(ingredientPool(state).map((i) => i.id));
  const likes = allDishes().filter((d) => {
    if (used.has(d.id) || !d.ings.every((id) => open.has(id) || have(id))) return false;
    const r = rate(no, d);
    return r === 3 ? k.tasted?.[no]?.[d.id] === 3 : r === 2 && (!d.recipe || Boolean(k.known?.[d.id]));
  });
  const light = likes.filter((d) => !d.dark); const pool = light.length ? light : likes; // 愛吃怪味的人才會點黑暗料理
  if (!pool.length) return null;
  const least = (d) => Math.min(...d.ings.map(have)); const sum = (d) => d.ings.reduce((n, id) => n + have(id), 0);
  const enough = pool.filter((d) => least(d) >= size * 2);
  const from = enough.length ? enough : [...pool].sort((a, b) => least(b) - least(a) || sum(b) - sum(a)).slice(0, 8);
  const draw = () => from[Math.floor(rand() * from.length) % from.length];
  const d = [draw(), draw(), draw()].sort((a, b) => sum(b) - sum(a))[0]; // 抽三道，用掉最多的那幾樣
  return { no, dish: d.id, n: Math.max(1, Math.min(size, Math.floor(least(d) / 2))), done: false };
}
function makeOrders(state, last, rand) {
  const all = Object.keys(state.dex || {}).filter((no) => CHARACTERS[no] && TASTES[no]);
  const size = orderSize(fridge(state)); const used = new Set(); const list = [];
  // 昨天點過的先讓別人點；居民還少、或別人愛吃的食材還拿不到，點不滿三張才又輪到他們
  for (const pool of [all.filter((no) => !last.includes(no)), all.filter((no) => last.includes(no))]) {
    while (pool.length && list.length < ORDERS_A_DAY) {
      const w = pool.map((no) => (isFull(state, no) ? 1 : 3)); let x = rand() * w.reduce((a, b) => a + b, 0); // 好感還沒滿的比較常點
      const i = Math.max(0, w.findIndex((v) => (x -= v) < 0)); const [no] = pool.splice(i, 1);
      const o = pickDish(state, no, size, used, rand); if (o) { list.push(o); used.add(o.dish); }
    }
  }
  return list;
}
// 今天的點菜單：每天第一次讀存檔時寫好，那一天就固定不變
export function ensureOrders(state, today, rand = Math.random) {
  const k = state.kitchen; if (!k || !ordersOpen(state)) return [];
  if (k.orders?.day !== today || !k.orders.list.length) k.orders = { day: today, list: makeOrders(state, (k.orders?.list || []).map((o) => o.no), rand) };
  return k.orders.list;
}
export const ordersStale = (state, today) => ordersOpen(state) && state.kitchen.orders?.day !== today; // 剛煮完第一道菜、或開著遊戲過了午夜：今天的還沒寫
export const ordersToday = (state, today) => (ordersOpen(state) && state.kitchen.orders?.day === today ? state.kitchen.orders.list : []);

// 這張單還差什麼：手上做好的先用，不夠的才開煮
export function orderStatus(state, order) {
  const k = state.kitchen; const dish = dishById(order.dish); const ready = Math.min(order.n, k.meals[dish.id] || 0); const cookN = order.n - ready;
  const need = dish.ings.map((id) => { const have = k.ingredients[id] || 0; return { id, want: cookN, have, lack: Math.max(0, cookN - have) }; });
  return { dish, ready, cook: cookN, need, ok: need.every((x) => !x.lack) };
}
export function orderReward(state, order) {
  const ings = dishById(order.dish).ings.length;
  return isFull(state, order.no) ? { bond: 0, energy: 2 * ings * order.n } : { bond: 8 + 2 * order.n, energy: 0 };
}
// 煮好送過去。回傳錯誤字串或結果（跟餵食的結果同一種樣子）
// seen＝玩家按的那張單 { day, no, dish, n }。不能只看第幾格：存檔一讀就會換成今天的單，開著廚房過了午夜會送出別人的菜（湘 12/24 抓到）
export const ORDERS_CHANGED = '換成今天的了，食材沒有動';
export function serveOrder(state, seen, today, now = new Date()) {
  const order = seen.day === today && ordersToday(state, today).find((o) => o.no === seen.no && o.dish === seen.dish && o.n === seen.n);
  if (!order) return ORDERS_CHANGED;
  if (order.done) return '這一份已經送到了。';
  if (!state.dex?.[order.no]) return '還沒遇見這位居民。';
  const st = orderStatus(state, order); const { dish } = st; const k = state.kitchen;
  if (!st.ok) return '食材還不夠，去討伐撿一些回來吧。';
  if (st.cook) cook(state, dish.ings, now, st.cook);
  k.meals[dish.id] -= order.n; if (!k.meals[dish.id]) delete k.meals[dish.id];
  const reward = orderReward(state, order); const ate = eat(state, order.no, dish, { keepBuff: true });
  const g = gain(state, order.no, 'order', today, reward.bond); state.energy = (state.energy || 0) + reward.energy;
  order.done = true; k.served = (k.served || 0) + 1;
  return { no: order.no, dish, n: order.n, ...ate, added: g.added, up: g.up, energy: reward.energy, line: reaction(order.no, dish, ate.rating) };
}
