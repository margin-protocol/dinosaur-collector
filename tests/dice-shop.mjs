// node tests/dice-shop.mjs — 化石小舖・骰命補給（湘 12/5 選 C：冒險卷 60／週 5、護符 40／羽毛 60 週各 3，帶進下一趟背包）
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = false;
const shop = await import('../js/shop.js');
const dice = await import('../js/dice.js');
const { FINAL } = await import('../js/dice-data.js');

const now = new Date('2026-12-05T12:00:00+08:00'); // 星期六
const base = () => ({ fossils: 1000, dex: {}, dice: { pages: {}, runs: 0, team: [] } });
assert.equal(shop.DICE_SHOP_OPEN, true, '湘 12/5 說上');
assert.equal(shop.buyDiceItem(base(), 'tix', new Date('2027-01-01T12:00:00+08:00')), null, '故事收起來後不賣');

// 測試服開著：價錢、每週限量、背包 3 格、隔週補貨
globalThis.__SIANG_TEST__ = true;
let s = base();
assert.deepEqual(shop.buyDiceItem(s, 'tix', now), { id: 'tix', cost: 60, left: 4, extra: 1, supply: [] }); assert.equal(s.fossils, 940);
for (let k = 0; k < 4; k++) assert(shop.buyDiceItem(s, 'tix', now));
assert.equal(shop.buyDiceItem(s, 'tix', now), null, '週限 5'); assert.equal(s.dice.extra, 5); assert.equal(s.fossils, 700);
assert(shop.buyDiceItem(s, 'charm', now)); assert(shop.buyDiceItem(s, 'feather', now)); assert(shop.buyDiceItem(s, 'charm', now));
assert.equal(shop.supplyFull(s), true); assert.equal(shop.buyDiceItem(s, 'charm', now), null, '背包滿了');
assert.equal(s.fossils, 700 - 40 - 60 - 40); assert.deepEqual(s.dice.supply, ['charm', 'feather', 'charm']);
s.dice.supply = []; assert(shop.buyDiceItem(s, 'charm', now)); assert.equal(shop.buyDiceItem(s, 'charm', now), null, '護符週限 3');
const next = new Date('2026-12-07T12:00:00+08:00'); assert.equal(shop.diceBuyLeft(s, 'tix', next), 5, '星期一補貨'); assert(shop.buyDiceItem(s, 'tix', next));
s.fossils = 39; assert.equal(shop.buyDiceItem(s, 'charm', next), null, '化石不夠'); assert.equal(s.fossils, 39);
assert.equal(shop.buyDiceItem(s, 'potion', next), null, '不賣別的');
globalThis.__SIANG_TEST__ = false;
// 冒險卷：tixLeft 加上買的、免費的先用
s = base(); dice.ensureDice(s); s.dice.extra = 2;
const t0 = now.getTime();
assert.equal(dice.tixLeft(s, t0), 5);
assert.equal(dice.useTix(s, t0), true); assert.equal(dice.useTix(s, t0), true); assert.equal(dice.useTix(s, t0), true);
assert.equal(dice.dailyTixLeft(s, t0), 0); assert.equal(dice.tixLeft(s, t0), 2);
assert.equal(dice.useTix(s, t0), 'extra'); assert.equal(s.dice.extra, 1);
assert.equal(dice.useTix(s, t0), 'extra'); assert.equal(s.dice.extra, undefined);
assert.equal(dice.useTix(s, t0), false, '都用完');
// 隔天免費的回來、買的不過期
s.dice.extra = 1; assert.equal(dice.tixLeft(s, t0 + 86400e3), 4);
// ensureDice 保留 extra／supply／shopBuy、丟掉亂七八糟的
s.dice.supply = ['charm', 'potion', 'feather', 'feather', 'charm']; s.dice.shopBuy = { week: '2026-11-30', tix: 2, charm: 'x' };
dice.ensureDice(s);
assert.equal(s.dice.extra, 1); assert.deepEqual(s.dice.supply, ['charm', 'feather', 'feather']); assert.deepEqual(s.dice.shopBuy, { week: '2026-11-30', tix: 2, charm: 0, feather: 0 });
// 出發時補給進背包、補給清空
const run = dice.newRun(['a', 'b', 'c'], Math.random, t0);
assert.deepEqual(dice.packSupply(s.dice, run), ['charm', 'feather', 'feather']); assert.deepEqual(run.bag, ['charm', 'feather', 'feather']); assert.equal(s.dice.supply, undefined);
assert.deepEqual(dice.packSupply(s.dice, dice.newRun(['a'], Math.random, t0)), [], '沒買就空背包');
// 小舖買的卷那趟燒完不算補償
s = base(); dice.ensureDice(s); for (let i = 0; i < 3; i++) dice.useTix(s, t0);
assert.equal(dice.tixAfter(s, '01', t0, t0), null); assert.equal(dice.tixAfter(s, '01', t0, t0), null);
// 第八頁：羽毛失敗自動重擲
const p8 = FINAL.choices.find((c) => c.page === '08');
const fr = { team: ['x'], bag: ['feather'], removed: [], clues: [...p8.need], items: [...p8.need], armed: {} };
const seq = [0, 0.99]; let i = 0; const rng = () => seq[i++];
const out = dice.chooseFinal(fr, '08', { x: { rarity: 'R' } }, rng);
assert.equal(out.reroll, true); assert.equal(out.first, 1); assert.equal(out.die, 20); assert.equal(out.ok, true); assert.deepEqual(fr.bag, []);
console.log('dice-shop ok');
