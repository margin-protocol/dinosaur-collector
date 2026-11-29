// 骰命之書規則（湘 11/29）：資料檢查、80 條路線每頁都翻得到、燭火上限、第八頁擲骰失敗選項消失、獎勵只在第一次翻到給
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = true;
const dice = await import('../js/dice.js');
const D = await import('../js/dice-data.js');
const { CHARACTERS } = await import('../js/eggs.js');

assert.deepEqual(dice.checkData(), []);
const rows = dice.routeTable();
assert.equal(rows.length, 80);
for (const p of D.PAGE_ORDER) assert.ok(rows.some((r) => r.pages.includes(p)), `第 ${p} 頁有路線翻得到`);
for (const r of rows) assert.ok(r.pages.includes('05'), '每條路線都拿得到書頁的縫隙');

// 職業與加值
assert.equal(dice.classOf('MO-001', CHARACTERS), 'ranger');
assert.equal(dice.classOf('DI-009', CHARACTERS), 'bard');
assert.equal(dice.classOf('117', CHARACTERS), 'bard');
assert.equal(dice.modOf('DI-002', 'dex', CHARACTERS), 5, 'SSR 遊俠敏捷 4＋1');
assert.equal(dice.modOf('DI-005', 'str', CHARACTERS), 4, 'SR 聖騎士力量 4');
assert.equal(dice.modOf('DI-005', 'con', CHARACTERS), 2);
// 封面台詞：棲川童年版不算、創始小湘算
assert.equal(dice.coverPresent('小湘', ['001'], CHARACTERS), true);
assert.equal(dice.coverPresent('杜今朝', ['CH-005'], CHARACTERS), false);
assert.equal(dice.coverPresent('杜今朝', ['MO-005'], CHARACTERS), true);

// 一趟：路線、燭火、上限（地城擴充 11/29：岔路、小房間）
const seq = (vals) => { let i = 0; return () => vals[i++ % vals.length]; };
const run = dice.newRun(['DI-002', 'DI-006', 'DI-005']);
const win = () => 0.999, lose = () => 0;
dice.choose(run, 2, CHARACTERS, win); // E01 C 成功：燭火 +1（已滿不加）、去 E03
assert.equal(run.candles, 3); assert.equal(run.pending.next, 'GO'); assert.equal(run.pending.goto, 'E03');
assert.equal(dice.choose(run, 0, CHARACTERS, lose), run.pending, '有結果還沒看完不能再擲');
dice.advance(run); assert.equal(run.at, 'E03'); assert.equal(run.stop, null);
dice.choose(run, 0, CHARACTERS, lose); assert.equal(run.candles, 2); assert.equal(run.pending.fumble, true); dice.advance(run, seq([0.1, 0.6, 0.3]));
assert.equal(run.stop.kind, 'room', 'E03 之後是小房間'); assert.equal(run.stop.doors.length, 2); assert.notEqual(run.stop.doors[0], run.stop.doors[1]);
// 小房間：營火休息點亮一盞
run.stop = { kind: 'room', doors: ['camp', 'chest'] }; dice.chooseDoor(run, 0);
dice.roomAct(run, 'rest', CHARACTERS); assert.equal(run.candles, 3); dice.leaveRoom(run, seq([0.2, 0.7]));
assert.equal(run.stop.kind, 'fork'); assert.equal(run.stop.doors.length, 2); assert.ok(run.stop.doors.every((x) => D.MIDDLE.includes(x)));
const door = run.stop.doors[1]; dice.chooseDoor(run, 1); assert.equal(run.at, door, '選哪扇門就去哪一格'); assert.equal(run.stop, null);
// 背包：燈罩擋一次燭火、羽毛失敗可以重擲、滿 3 格就拿不下
run.bag = ['lantern', 'feather'];
const p1 = dice.choose(run, 0, CHARACTERS, lose); assert.equal(p1.wait, true, '有羽毛：先停下來問');
dice.resolveFail(run, 'feather', CHARACTERS, win); assert.equal(run.pending.ok, true); assert.equal(run.pending.reroll, true); assert.deepEqual(run.bag, ['lantern']);
dice.advance(run);
assert.equal(run.stop.kind, 'fork'); dice.chooseDoor(run, 0);
dice.choose(run, 0, CHARACTERS, lose); assert.equal(run.candles, 3, '燈罩擋下來'); assert.deepEqual(run.bag, []);
dice.advance(run); assert.equal(run.stop.kind, 'room', '中層第二格之後是小房間');
// 優勢骰：營火整理裝備 → 下一次擲兩顆取大
run.stop = { kind: 'room', doors: ['camp', 'shop'] }; dice.chooseDoor(run, 0); dice.roomAct(run, 'train', CHARACTERS);
assert.equal(run.armed.adv, 1); dice.leaveRoom(run); dice.chooseDoor(run, 0);
const p2 = dice.choose(run, 0, CHARACTERS, seq([0, 0.999])); assert.deepEqual(p2.dice, [1, 20]); assert.equal(p2.die, 20); assert.deepEqual(run.armed, {});
dice.advance(run); assert.equal(run.stop.kind, 'fork'); assert.deepEqual([...run.stop.doors].sort(), D.DEEP);
// 招式：聖騎士挺身而出、契約術士付一盞直接成功、每趟一次
dice.chooseDoor(run, 0);
assert.deepEqual(dice.skillsReady(run, CHARACTERS).sort(), ['paladin', 'ranger', 'warlock']);
assert.ok(dice.useSkill(run, 'warlock', CHARACTERS)); const c0 = run.candles;
const p3 = dice.choose(run, 0, CHARACTERS, lose); assert.equal(p3.ok, true); assert.equal(p3.pact, true); assert.equal(run.candles, c0 - 1);
assert.equal(dice.useSkill(run, 'warlock', CHARACTERS), null, '一趟只能用一次');
dice.advance(run); assert.equal(run.stop.kind, 'room'); assert.ok(run.stop.doors.includes('camp'), '首領前一定有營火');
dice.chooseDoor(run, run.stop.doors.indexOf('camp')); dice.roomAct(run, 'rest', CHARACTERS); dice.leaveRoom(run); assert.equal(run.at, 'E12');
assert.ok(dice.useSkill(run, 'paladin', CHARACTERS)); run.candles = 1;
const p4 = dice.choose(run, 0, CHARACTERS, lose); assert.equal(p4.by, 'DI-005', '聖騎士出手');
assert.equal(run.pending.next, 'END'); dice.advance(run);
assert.equal(run.at, 'E13'); assert.equal(run.end, '01', '燭火用完翻到第一頁');
assert.deepEqual(run.rooms, ['camp', 'camp', 'camp']);
// 舊存檔（擴充前）補欄位不會壞
const old = { dice: { run: { team: ['DI-002', 'DI-003', 'DI-004'], at: 'E05', candles: 2, route: ['E01', 'E02'], clues: [], items: [], flags: [], removed: [] }, pages: {} } };
dice.ensureDice(old); assert.deepEqual(old.dice.run.bag, []); assert.equal(old.dice.run.stop, null);
dice.choose(old.dice.run, 0, CHARACTERS, win); dice.advance(old.dice.run); assert.equal(old.dice.run.stop.kind, 'fork');

// 第八頁：擲骰失敗選項消失、不扣燭火
const r2 = dice.newRun(['DI-006', 'DI-009', 'DI-004']);
r2.at = 'E13'; r2.clues.push('古龍法典'); r2.items.push('吞王之牙'); r2.candles = 1;
assert.ok(dice.finalChoices(r2).some((c) => c.page === '08'));
const fr = dice.chooseFinal(r2, '08', CHARACTERS, lose);
assert.equal(fr.ok, false); assert.equal(r2.end, undefined); assert.equal(r2.candles, 1);
assert.ok(!dice.finalChoices(r2).some((c) => c.page === '08'));
assert.equal(dice.chooseFinal(r2, '05', CHARACTERS), null, '沒有縫隙不能選第五頁');
dice.chooseFinal(r2, '02', CHARACTERS); assert.equal(r2.end, '02');

// 獎勵
const state = { dice: { run: r2, pages: {}, runs: 0 } };
const out = dice.finishRun(state, () => 0.99, 1000);
assert.equal(out.first, true); assert.equal(out.fossils, dice.PAGE_FOSSILS); assert.equal(out.eggs, 1);
assert.equal(state.dice.run, undefined); assert.equal(state.dice.runs, 1);
state.dice.run = { ...dice.newRun(['DI-002', 'DI-003', 'DI-004']), end: '02' };
const again = dice.finishRun(state, () => 0.99);
assert.equal(again.first, false); assert.equal(again.fossils, 0); assert.equal(again.eggs, 0);
state.dice.run = { ...dice.newRun(['DI-002', 'DI-003', 'DI-004']), end: '02' };
assert.equal(dice.finishRun(state, () => 0.1).eggs, 1, '20% 再拿一顆');
assert.equal(dice.hatchGift(state), true); assert.equal(dice.hatchGift(state), false, '小龍只送一次');
// 存檔整理：亂掉的欄位不會讓遊戲壞掉
const messy = { dice: { pages: { '02': 5, '99': 3, '03': 'x' }, runs: 'a', team: ['a', 2] } };
dice.ensureDice(messy); assert.deepEqual(messy.dice.pages, { '02': 5 }); assert.equal(messy.dice.runs, 0); assert.deepEqual(messy.dice.team, ['a']);
// 正式服沒開
globalThis.__SIANG_TEST__ = false;
assert.equal(dice.diceOn({}), false); assert.equal(dice.diceOn({ dice: { beta: true } }), true);
console.log('dice-rules ok');

// 內測資格（湘 11/29）：兌換碼獎勵 { type: 'beta', feature: 'dice' }
const G = await import('../js/gifts.js');
assert.equal(G.validReward({ type: 'beta', feature: 'dice' }, CHARACTERS), true);
assert.equal(G.validReward({ type: 'beta', feature: 'other' }, CHARACTERS), false);
const bs = { dice: { pages: { '02': 1 }, runs: 2 } };
G.applyReward(bs, { type: 'beta', feature: 'dice' }, 'giftcode');
assert.deepEqual(bs.dice, { pages: { '02': 1 }, runs: 2, beta: true }, '原本的進度留著');
assert.equal(G.describeReward({ type: 'beta', feature: 'dice' }, CHARACTERS, {}), '骰命之書內測資格');
assert.equal(dice.diceOn(bs), true);
console.log('dice-beta reward ok');
