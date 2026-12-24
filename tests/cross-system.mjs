// node tests/cross-system.mjs — 跨系統整合（MASTER AUDIT 12/24）：同一位居民不能同時做兩件事、資源換來換去不會生錢、每一步存檔再打開都一樣
// @day 2026-12-24
import assert from 'node:assert/strict';
import { newSave, reopen } from './_node-save.mjs';
import { known } from './_known.mjs';
const { CHARACTERS, EGGS } = await import('../js/eggs.js');
const battle = await import('../js/battle.js');
const errands = await import('../js/errands.js');
const lab = await import('../js/lab.js');
const { RECIPES } = await import('../js/recipes.js');
const candy = await import('../js/candy.js');
const kitchen = await import('../js/kitchen.js');
const orders = await import('../js/kitchen-orders.js');
const wishEgg = await import('../js/wish-egg.js');
const trade = await import('../js/egg-trade.js');
const { todayKey } = await import('../js/wishes.js');

const TEAM = ['001', '002', '003'];
async function player(nos) {
  const s = await newSave();
  for (const no of nos) { s.dex[no] = { at: '2026-12-01T00:00:00.000Z', story: '', dup: 2 }; s.affection[no] = { pts: 60, day: '', today: 0, home: '' }; }
  s.energy = 500; return reopen(s);
}
// 換日會重算的東西（今日願望、點菜單）不比；多補的空欄位不算不一樣
const bag = (s) => ({ energy: s.energy, fossils: s.fossils || 0, badges: s.battle.badges, dex: s.dex, candy: s.candy, ing: s.kitchen.ingredients, meals: s.kitchen.meals, train: s.battle.train, battle: s.battle.active, errands: s.errands.active, lab: s.lab, wish: s.wishEgg.stock, gifts: s.gifts.eggs, aff: s.affection });
async function same(s, step) { const a = JSON.parse(JSON.stringify(bag(s))); const b = await reopen(s); assert.deepEqual(JSON.parse(JSON.stringify(bag(b))), a, `${step}：存檔再打開不一樣`); return b; }

// ── 一人一地：討伐、出門、研究室互相要擋 ──
const recipe = RECIPES.find((r) => !r.bond && !r.story && r.members.every((n) => CHARACTERS[n]));
{
  let s = await player([...TEAM, ...recipe.members, '004', '005']);
  assert.ok(typeof errands.depart(s, { place: 'park', nos: ['001'] }) !== 'string');
  assert.equal(typeof battle.startBattle(s, 'mochi', TEAM, { rand: () => 0, busy: errands.busyNos(s) }), 'string', '出門中不能討伐');
  s = await same(s, '出門');
  assert.ok(typeof lab.startBrew(s, recipe.id, { busy: new Set([...errands.busyNos(s), ...battle.battleNos(s)]) }) !== 'string');
  assert.equal(typeof errands.depart(s, { place: 'park', nos: [recipe.members[0]] }), 'string', '調配中不能出門');
  assert.equal(typeof battle.startBattle(s, 'mochi', [recipe.members[0], '004', '005'], { rand: () => 0, busy: errands.busyNos(s) }), 'string', '調配中不能討伐');
  await same(s, '調配');
}
await known('MA-01', async () => { // 出門沒有擋討伐中的居民
  const s = await player(TEAM);
  assert.ok(typeof battle.startBattle(s, 'mochi', TEAM, { rand: () => 0 }) !== 'string');
  assert.equal(typeof errands.depart(s, { place: 'park', nos: ['001'], busy: battle.battleNos(s) }), 'string', '討伐中的居民還能出門');
});

// ── 討伐 → 食材 → 點菜 → 好感；徽章 → 特訓 ──
{
  let s = await player(TEAM);
  assert.ok(typeof battle.startBattle(s, 'mochi', TEAM, { rand: () => 0 }) !== 'string'); s = await same(s, '派出');
  s.battle.active[0].until = new Date(Date.now() - 1000).toISOString();
  const badges = s.battle.badges; battle.collectBattle(s, s.battle.active[0].id); assert.ok(s.battle.badges > badges, '打贏有徽章'); s = await same(s, '收戰報');
  for (const i of kitchen.BASE_INGREDIENTS) s.kitchen.ingredients[i.id] = 10;
  kitchen.cook(s, kitchen.BASE_INGREDIENTS.slice(0, 2).map((i) => i.id)); // 煮過第一道菜才有點菜單
  const o = orders.ensureOrders(s, todayKey())[0]; const pts = s.affection[o.no].pts;
  assert.equal(typeof orders.serveOrder(s, { day: todayKey(), ...o }, todayKey()), 'object'); assert.ok(s.affection[o.no].pts > pts, '點菜加好感');
  assert.equal(typeof orders.serveOrder(s, { day: todayKey(), ...o }, todayKey()), 'string', '同一張單只能送一次'); s = await same(s, '點菜');
  s.battle.badges = 50; const p = battle.siangPower(s, '001').power; battle.train(s, '001'); assert.ok(battle.siangPower(s, '001').power > p, '特訓變強'); await same(s, '特訓');
}

// ── 資源換一圈不會變多 ──
{
  const T = candy.CANDY_TIERS; const last = candy.CANDY_PRICES.UR;
  assert.ok(candy.UR_CANDY_FOSSILS < last, 'UR 糖賣掉不能比買便宜');
  T.forEach((r, i) => assert.ok(candy.CANDY_PRICES[r] * candy.MERGE_CANDY ** (T.length - 1 - i) > candy.UR_CANDY_FOSSILS, `買 ${r} 糖合成 UR 再賣，不能賺化石`));
  const s = await player(['001']); s.wishEgg.stock = 5; trade.tradeEgg(s, 'wish', 'star'); assert.equal(s.wishEgg.stock, 0); assert.equal(s.gifts.eggs.filter((e) => e.egg === 'star').length, 1, '5 換 1');
  assert.ok(!trade.TRADE_FROM.includes('star'), '星光蛋不能換回來');
  s.gifts.eggs.push({ egg: 'cipher', character: '001', from: 't', at: '' }); assert.equal(trade.tradeable(s, 'cipher'), 0, '指定居民的蛋不能拿去換');
}
{ // 三天印記一顆願望蛋，同一天蓋不到第二枚
  const s = await player(['001']); for (const d of ['2026-12-20', '2026-12-20', '2026-12-21']) wishEgg.stampDay(s, d); assert.equal(s.wishEgg.stock, 0); wishEgg.stampDay(s, '2026-12-22'); assert.equal(s.wishEgg.stock, 1);
}
assert.ok(EGGS.ordinary && EGGS.star);
console.log('跨系統整合 PASS');
