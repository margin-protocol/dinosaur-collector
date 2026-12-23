// 居民點菜的規則（12/23，稽核 F-02 食材的出口）
import assert from 'node:assert/strict';
const store = new Map(); globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { loadState } = await import('../js/state.js');
const { CHARACTERS } = await import('../js/eggs.js');
const { TASTES } = await import('../js/taste-profiles.js');
const { LEVELS, COOK_CAP, cookLeft } = await import('../js/affection.js');
const K = await import('../js/kitchen.js'), O = await import('../js/kitchen-orders.js');
const { tally } = await import('../js/today.js');
const rng = (seed) => { let h = seed >>> 0; return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const { todayKey } = await import('../js/wishes.js');
const D = todayKey(), NEXT = '2099-12-24', ALL = Object.keys(CHARACTERS);
const pantry = (n) => Object.fromEntries(K.BASE_INGREDIENTS.map((i) => [i.id, n]));
const make = (nos, n = 40) => { store.clear(); const s = loadState(); for (const no of nos) s.dex[no] = { at: '2026-11-01T00:00:00Z', dup: 0 }; s.kitchen.ingredients = pantry(n); s.kitchen.cooked = 1; delete s.kitchen.orders; return s; };

// 正式服還沒開；測試服打開之後，煮過第一道菜才有人點
if (!O.ORDERS_LIVE) { const s = make(ALL.slice(0, 10)); assert.deepEqual(O.ensureOrders(s, D), []); assert.equal(s.kitchen.orders, undefined, '還沒開放，存檔不多東西'); }
globalThis.__SIANG_TEST__ = true;
{ const s = make(ALL.slice(0, 10)); s.kitchen.cooked = 0; assert.deepEqual(O.ensureOrders(s, D), []); s.kitchen.cooked = 1; store.set('siang-collector:v1', JSON.stringify(s)); assert.equal(loadState().kitchen.orders.list.length, 3, '打開遊戲就寫好今天的三張');
  const old = make(ALL.slice(0, 10)); old.kitchen.cooked = 0; old.kitchen.known = { 'milk+strawberry': '2026-11-20T00:00:00Z' }; assert.equal(O.ensureOrders(old, D).length, 3, '還沒開始記份數以前就煮過的人也有'); }

// 每位居民都點得出菜：喜歡的、不洩漏秘密最愛和沒做過的特色料理，愛吃怪味的才點黑暗料理
for (const no of ALL) {
  assert(TASTES[no], `${no} 沒有口味`);
  const s = make([no]); const list = O.ensureOrders(s, D, rng(7)); assert.equal(list.length, 1, `${no} ${CHARACTERS[no].name} 點不出菜`);
  const d = K.dishById(list[0].dish); assert.equal(K.rate(no, d), 2, `${no} 點了不喜歡的`); assert(!K.isSecret(no, d)); assert(!d.recipe, `${no} 點了還沒做出來的 ${d.name}`);
  if (d.dark) assert.equal(TASTES[no].like, '怪味', `${no} 不吃怪味卻點了黑暗料理`);
}
// 份數跟著冰箱走，而且不會一次吃掉半個冰箱
assert.deepEqual([0, 39, 40, 119, 120, 299, 300, 699, 700, 5000].map(O.orderSize), [1, 1, 2, 2, 3, 3, 4, 4, 5, 5]);
for (const n of [0, 1, 3, 6, 15, 60]) { const s = make(ALL.slice(0, 40), n); for (const o of O.ensureOrders(s, D, rng(n))) assert(o.n >= 1 && o.n <= Math.max(1, Math.floor(n / 2)) && o.n <= O.orderSize(O.fridge(s))); }
// 三位不同的人、三道不同的菜；同一天固定，隔天換人；食材花掉也不會改單
{
  const s = make(ALL.slice(0, 40)); const a = structuredClone(O.ensureOrders(s, D, rng(1))); assert.equal(a.length, 3); assert.equal(new Set(a.map((o) => o.no)).size, 3); assert.equal(new Set(a.map((o) => o.dish)).size, 3);
  store.set('siang-collector:v1', JSON.stringify(s)); assert.deepEqual(loadState().kitchen.orders, { day: D, list: a }, '存了再讀不變');
  s.kitchen.ingredients = {}; assert.deepEqual(O.ensureOrders(s, D, rng(9)), a); assert.deepEqual(O.ordersToday(s, NEXT), [], '過了一天，舊的單不能再送'); assert(!O.ordersStale(s, D)); assert(O.ordersStale(s, NEXT), '過了午夜要補寫今天的');
  const b = O.ensureOrders(s, NEXT, rng(2)); assert(!b.some((o) => a.some((x) => x.no === o.no)), '昨天點過的先休息');
}
// 送過去：做好的先用、不夠的當場煮；好感不佔每天的上限；一張只能送一次
{
  const [no] = ALL; const s = make([no]); const [o] = O.ensureOrders(s, D, rng(3)); o.n = 3; const d = K.dishById(o.dish); s.kitchen.meals = { [d.id]: 1 };
  const st = O.orderStatus(s, o); assert.deepEqual([st.ready, st.cook, st.ok], [1, 2, true]); assert.deepEqual(O.orderReward(s, o), { bond: 14, energy: 0 });
  const e0 = s.energy, care = tally(s).care; const r = O.serveOrder(s, 0, D); assert.equal(r.added, 14); assert.equal(r.energy, 0); assert(r.line);
  for (const id of d.ings) assert.equal(s.kitchen.ingredients[id], 38); assert.equal(s.kitchen.meals[d.id], undefined); assert.equal(s.kitchen.tasted[no][d.id], 2); assert.equal(s.kitchen.cooked, 3); assert.equal(s.kitchen.served, 1);
  assert.equal(s.energy, e0); assert.equal(cookLeft(s, no, D), COOK_CAP, '廚房每天的上限沒被用掉'); assert(tally(s).care > care, '算今天的「照顧」');
  assert.equal(O.serveOrder(s, 0, D), '這一份已經送到了。'); assert.equal(O.serveOrder(s, 5, D), '今天的點菜單換過了。'); assert.equal(O.serveOrder(s, 0, NEXT), '今天的點菜單換過了。');
}
// 食材不夠：什麼都不扣
{
  const [no] = ALL; const s = make([no]); const [o] = O.ensureOrders(s, D, rng(3)); s.kitchen.ingredients = {}; const before = JSON.stringify(s.kitchen);
  const st = O.orderStatus(s, o); assert(!st.ok); assert(st.need.every((x) => x.lack === o.n)); assert.equal(typeof O.serveOrder(s, 0, D), 'string'); assert.equal(JSON.stringify(s.kitchen), before);
}
// 好感滿了：改送能量，每個食材 2 點
{
  const [no] = ALL; const s = make([no]); s.affection[no] = { pts: LEVELS.at(-1), day: '', today: 0, home: '' }; const [o] = O.ensureOrders(s, D, rng(3)); const e0 = s.energy; const want = 2 * K.dishById(o.dish).ings.length * o.n;
  const r = O.serveOrder(s, 0, D); assert.equal(r.energy, want); assert.equal(s.energy, e0 + want); assert.equal(r.added, 0);
}
// 找到的秘密最愛、做過的特色料理才可能被點；身上已經有討伐加成不會被換掉
{
  const [no] = ALL; const s = make([no]); const secret = [...TASTES[no].secret].sort().join('+'); s.kitchen.orders = { day: D, list: [{ no, dish: secret, n: 1, done: false }] }; s.kitchen.tasted[no] = { [secret]: 3 };
  assert.equal(O.serveOrder(s, 0, D).rating, 3);
  const x = make([no]); x.kitchen.orders = { day: D, list: [{ no, dish: 'caramel+milk+pudding', n: 1, done: false }] }; x.kitchen.buffs[no] = { kind: 'power', value: 0.05, dish: 'gear+lightning' };
  O.serveOrder(x, 0, D); assert.equal(x.kitchen.buffs[no].dish, 'gear+lightning');
}
// 壞掉的點菜單：讀不懂的那張拿掉，其他照留
{
  const s = make(ALL.slice(0, 5)); s.kitchen.orders = { day: '2099-01-01', list: [{ no: '001', dish: 'milk+strawberry', n: 2, done: true }, { no: 'XX-1', dish: 'milk+strawberry', n: 1 }, { no: '002', dish: '不存在', n: 1 }, null] };
  store.set('siang-collector:v1', JSON.stringify(s)); const k = K.ensureKitchen(JSON.parse(store.get('siang-collector:v1'))); assert.deepEqual(k.orders.list, [{ no: '001', dish: 'milk+strawberry', n: 2, done: true }]);
}
console.log('kitchen-orders：每位都點得出喜歡的菜、份數看冰箱、先用做好的、好感另外算、滿級送能量、不爆雷 PASS');
