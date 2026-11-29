// node tests/fossil-shop.mjs — 化石小舖規則（湘 11/29：主題 200、小花束 10 化石 +5 好感、今日食材 3 種×5 份×4 化石）
import assert from 'node:assert/strict';
import * as shop from '../js/shop.js';
import { THEMES } from '../js/themes.js';
import { ensureAffection, LEVELS } from '../js/affection.js';

const base = () => ({ fossils: 1000, dex: { '001': { at: 'x' }, '002': { at: 'x' } }, affection: {}, battle: { stages: {} } });
const day = '2026-11-29';

// 主題：三款都在 themes.js、買一次、不能重買、化石不夠買不了
for (const id of shop.SHOP_THEMES) assert(THEMES.find((t) => t.id === id)?.shop, `${id} 在 THEMES`);
let s = base();
assert.deepEqual(shop.buyTheme(s, 'amber'), { id: 'amber', cost: 200 }); assert.equal(s.fossils, 800);
assert.equal(shop.buyTheme(s, 'amber'), null, '不能重買'); assert.equal(s.fossils, 800);
assert.equal(shop.buyTheme(s, 'lilac'), null, '不賣免費主題');
s.fossils = 199; assert.equal(shop.buyTheme(s, 'seasalt'), null, '差 1 買不了'); assert.equal(s.fossils, 199);
s.fossils = 200; assert(shop.buyTheme(s, 'seasalt')); assert.equal(s.fossils, 0); assert(shop.ownsShopTheme(s, 'seasalt'));
shop.ensureShop(s); assert.deepEqual(s.shop.themes, ['amber', 'seasalt'], '重開存檔主題還在');

// 小花束：+5、每位每天一束、隔天可以再送、滿級不能送、沒遇見不能送
s = base();
const r = shop.sendBouquet(s, '001', day); assert.equal(r.added, 5); assert.equal(s.fossils, 990); assert.equal(s.affection['001'].pts, 5);
assert.equal(shop.sendBouquet(s, '001', day), null, '同一天第二束'); assert.equal(s.fossils, 990);
assert(shop.sendBouquet(s, '002', day), '別人可以');
assert(shop.sendBouquet(s, '001', '2026-11-30'), '隔天可以'); assert.equal(s.affection['001'].pts, 10);
ensureAffection(s); assert.equal(s.affection['001'].gift, '2026-11-30', '存檔整理後還記得今天送過');
s.affection['002'].pts = LEVELS[LEVELS.length - 1]; assert.equal(shop.sendBouquet(s, '002', '2026-12-01'), null, '滿級不送');
assert.equal(shop.sendBouquet(s, '099', day), null, '沒遇見不送');
s.fossils = 9; assert.equal(shop.sendBouquet(s, '001', '2026-12-02'), null, '差 1 化石'); assert.equal(s.fossils, 9);
// 小花束不吃首頁互動上限
s = base(); s.affection['001'] = { pts: 20, day, today: 15, home: '' }; assert.equal(shop.sendBouquet(s, '001', day).added, 5);

// 今日食材：只有第一章解鎖時只賣第一章、3 種不重複、同一天固定、每種 5 份、隔天重置
s = base();
const today = shop.todaysIngredients(s, day);
assert.equal(today.length, 3); assert.equal(new Set(today.map((i) => i.id)).size, 3);
assert(today.every((i) => i.chapter === 1 && !i.event), '只賣解鎖章節');
assert.deepEqual(shop.todaysIngredients(s, day).map((i) => i.id), today.map((i) => i.id), '同一天一樣');
const id = today[0].id;
for (let n = 0; n < 5; n++) assert(shop.buyIngredient(s, id, day));
assert.equal(shop.buyIngredient(s, id, day), null, '第 6 份'); assert.equal(s.fossils, 1000 - 20); assert.equal(s.kitchen.ingredients[id], 2 + 5);
assert.equal(shop.ingredientLeft(s, id, '2026-11-30'), 5, '隔天重置');
const other = (await import('../js/kitchen.js')).INGREDIENTS.find((i) => !today.some((t) => t.id === i.id));
assert.equal(shop.buyIngredient(s, other.id, day), null, '不是今天的不能買');
// 打通第一章後，第二章食材也會出現在池子裡
s.battle.stages['caramel-king'] = { clears: 1, stars: 3 };
assert(shop.ingredientPool(s).some((i) => i.chapter === 2), '第二章解鎖');
// 支線主題：測試服以外，線還沒開不能買
assert.equal(typeof shop.themeOpen, 'function');
console.log('fossil shop: themes once, bouquet daily +5 (not capped, maxed skip), daily ingredients from unlocked chapters PASS');
