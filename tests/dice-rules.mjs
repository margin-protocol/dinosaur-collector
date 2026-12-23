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
const again = dice.finishRun(state, () => 0.99, 1000);
assert.equal(again.first, false); assert.equal(again.fossils, 0); assert.equal(again.eggs, 0, '同一天第二趟、新頁首翻那趟已算當天第一趟，不重複給');
state.dice.run = { ...dice.newRun(['DI-002', 'DI-003', 'DI-004']), end: '02' };
assert.equal(dice.finishRun(state, () => 0.1, 1000).eggs, 1, '20% 再拿一顆');
// 每天（台灣時間）第一趟必給（12/4）
const T = Date.parse('2026-12-04T15:30:00Z'); // 台灣 12/4 23:30
state.dice.run = { ...dice.newRun(['DI-002', 'DI-003', 'DI-004']), end: '02' };
const dayOne = dice.finishRun(state, () => 0.99, T);
assert.equal(dayOne.eggs, 1, '今天第一趟必給'); assert.equal(dayOne.dayFirst, true); assert.equal(state.dice.eggDay, '2026-12-04');
state.dice.run = { ...dice.newRun(['DI-002', 'DI-003', 'DI-004']), end: '02' };
assert.equal(dice.finishRun(state, () => 0.99, T + 10 * 60e3).eggs, 0, '同一天第二趟不必給');
state.dice.run = { ...dice.newRun(['DI-002', 'DI-003', 'DI-004']), end: '02' };
assert.equal(dice.finishRun(state, () => 0.99, T + 40 * 60e3).eggs, 1, '過台灣午夜就是新的一天');
assert.equal(dice.ensureDice(state).eggDay, '2026-12-05', '存檔整理保留 eggDay');
assert.equal(dice.hatchGift(state), true); assert.equal(dice.hatchGift(state), false, '小龍只送一次');
// 存檔整理：亂掉的欄位不會讓遊戲壞掉
const messy = { dice: { pages: { '02': 5, '99': 3, '03': 'x' }, runs: 'a', team: ['a', 2] } };
dice.ensureDice(messy); assert.deepEqual(messy.dice.pages, { '02': 5 }); assert.equal(messy.dice.runs, 0); assert.deepEqual(messy.dice.team, ['a']);
// 正式服沒開
globalThis.__SIANG_TEST__ = false;
assert.equal(dice.diceOn({}, Date.parse('2026-11-30T23:59:00+08:00')), false); assert.equal(dice.diceOn({}, Date.parse(dice.DICE_OPEN_AT)), true, '12/1 正式開放'); assert.equal(dice.diceOn({ dice: { beta: true } }), true);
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

// 今日委託（湘 11/29）：每天一個，當天第一次達成送化石 30
{
  const day = Date.parse('2026-11-30T02:00:00Z');
  const g = dice.dailyOf(day); assert.ok(D.DAILY.includes(g)); assert.equal(dice.dailyOf(day + 3600e3), g, '同一天同一個委託');
  assert.equal(dice.dayKey(Date.parse('2026-11-29T16:30:00Z')), '2026-11-30', '用台灣日期');
  const mk = () => { const r = dice.newRun(['DI-007', 'DI-009', 'DI-005']); r.end = '02'; r.rooms = ['chest', 'shop']; r.chest = 1; r.clues = ['a', 'b', 'c']; r.skills = ['bard', 'druid']; r.fullBag = true; return r; };
  for (const goal of D.DAILY) assert.equal(dice.dailyMet(goal, mk(), CHARACTERS), true, `委託 ${goal.id} 判斷得到`);
  const st = { dice: { run: mk(), pages: { '02': 1 }, runs: 1 } };
  const o1 = dice.finishRun(st, () => 0.99, day, CHARACTERS); assert.equal(o1.daily, g.id); assert.equal(o1.fossils, D.DAILY_FOSSILS);
  st.dice.run = mk(); const o2 = dice.finishRun(st, () => 0.99, day, CHARACTERS); assert.equal(o2.daily, null, '同一天只送一次'); assert.equal(o2.fossils, 0);
  st.dice.run = mk(); const o3 = dice.finishRun(st, () => 0.99, day + 86400e3, CHARACTERS); assert.equal(o3.daily, dice.dailyOf(day + 86400e3).id, '隔天可以再拿');
  const lost = mk(); lost.lost = 1; assert.equal(dice.dailyMet({ id: 'nocandle' }, lost, CHARACTERS), false);
  console.log('dice-daily ok');
}

// NPC 的過往（支線，湘 11/29）：聊天拿情報 → 小房間冒出神秘的門 → 看完記進存檔，三段看完算完成
{
  const realReg = D.SIDES.reg.parts;
  D.SIDES.reg.parts = [0, 1, 2].map((i) => ({ title: `段${i}`, chat: { at: ['E04'], lines: '雷格：「北邊。」', hint: `情報${i}` }, where: ['middle', 'deep'], door: `門${i}`, vague: `模糊${i}`, theater: '（過往）', ...(i === 1 ? { roll: { label: '扶他', ab: 'str', dc: 10, ok: '好', fail: '不好' } } : {}) }));
  const r = dice.newRun(['DI-002', 'DI-006', 'DI-005'], Math.random, Date.now(), { reg: 0 });
  r.at = 'E04'; r.route = ['E01', 'E02'];
  assert.deepEqual(dice.chatsHere(r), ['reg']); assert.equal(dice.chatWith(r, 'reg').chat.hint, '情報0'); assert.deepEqual(dice.chatsHere(r), [], '一趟聊一次');
  r.route.push('E04', 'E05'); r.queue = ['room']; dice.proceed(r, () => 0.3);
  const i = r.stop.doors.findIndex((x) => dice.sideDoorKey(x) === 'reg'); assert.ok(i >= 0, '有情報：神秘的門出現'); assert.ok(r.stop.doors[i].endsWith(':door'));
  dice.chooseDoor(r, i); assert.equal(r.stop.type, 'side'); dice.roomAct(r, 'go', CHARACTERS); dice.leaveRoom(r, () => 0.3);
  assert.deepEqual(r.sideDone, [{ key: 'reg', part: 0, ok: true }]); assert.deepEqual(r.rooms.slice(-1), ['side']);
  // 沒聊過：入口後的房間不在 where 裡，不會出現
  const r2 = dice.newRun(['DI-002', 'DI-006', 'DI-005']); r2.route = ['E01', 'E02']; r2.queue = ['room']; dice.proceed(r2, () => 0.01);
  assert.ok(!r2.stop.doors.some((x) => dice.sideDoorKey(x) === 'reg'), 'where 不含入口');
  // 沒聊過但運氣好（5%）：模糊版
  const r3 = dice.newRun(['DI-002', 'DI-006', 'DI-005']); r3.route = ['E01', 'E02', 'E04', 'E05']; r3.queue = ['room']; dice.proceed(r3, () => 0.01);
  assert.ok(r3.stop.doors.some((x) => x === 'side:reg:vague'));
  // 存檔：只記這趟看的那一段；三段看完 complete
  const st = { dice: { run: { ...r, end: '02' }, pages: {}, runs: 0 } };
  const o = dice.finishRun(st, () => 0.99, Date.now(), CHARACTERS); assert.deepEqual(o.sides, [{ key: 'reg', part: 0, complete: false }]); assert.equal(st.dice.sides.reg, 1);
  st.dice.run = { ...dice.newRun(['DI-002', 'DI-006', 'DI-005']), end: '02', sideDone: [{ key: 'reg', part: 0, ok: true }] };
  assert.deepEqual(dice.finishRun(st, () => 0.99, Date.now(), CHARACTERS).sides, [], '看過的段落不重複算');
  st.dice.sides.reg = 2; st.dice.run = { ...dice.newRun(['DI-002', 'DI-006', 'DI-005']), end: '01', sideDone: [{ key: 'reg', part: 2, ok: false }] };
  assert.deepEqual(dice.finishRun(st, () => 0.99, Date.now(), CHARACTERS).sides, [{ key: 'reg', part: 2, complete: true }], '燭火熄了也算看過');
  // 有擲骰的段落：要擲才算看完
  const r4 = dice.newRun(['DI-002', 'DI-006', 'DI-005'], Math.random, Date.now(), { reg: 1 }); r4.route = ['E01', 'E02', 'E04', 'E05']; r4.stop = { kind: 'room', type: 'side', side: 'reg', part: 1 };
  assert.equal(dice.roomAct(r4, 'go', CHARACTERS), null); dice.roomAct(r4, 'roll', CHARACTERS, () => 0.999); assert.equal(r4.stop.done.roll.ok, true); assert.equal(r4.stop.done.text, '好');
  D.SIDES.reg.parts = realReg;
  console.log('dice-sides ok');
}

// 咕嚕金：在他的攤位（小房間）裡也能聊
{
  const r = dice.newRun(['DI-002', 'DI-006', 'DI-005']); r.at = 'E05'; r.route = ['E01', 'E02', 'E04', 'E05'];
  assert.ok(!dice.chatsHere(r).includes('goblin'), 'E05 沒有咕嚕金');
  r.stop = { kind: 'room', doors: ['shop', 'chest'] }; assert.ok(!dice.chatsHere(r).includes('goblin'), '還在選門');
  dice.chooseDoor(r, 0); assert.deepEqual(dice.chatsHere(r), ['goblin']); dice.chatWith(r, 'goblin'); assert.deepEqual(dice.chatsHere(r), []);
  assert.ok(r.hints.includes('goblin'));
  const r2 = dice.newRun(['DI-002', 'DI-006', 'DI-005']); r2.at = 'E02'; assert.ok(dice.chatsHere(r2).includes('goblin'), 'E02 市集也聊得到');
  assert.ok(D.ENCOUNTERS.E10.options.some((o) => o.okFx.some((f) => f[0] === 'flag' && f[1] === '保護受傷的龍')), 'E10 能記下保護受傷的龍');
  for (const k of ['reg', 'vera', 'elaine', 'goblin']) assert.ok(JSON.stringify(D.SIDES[k]).includes('【記下：保護受傷的龍】'), k);
  // 搭話要擲骰：沒過 → 不給情報、這趟不能再試；過了 → 有情報
  const r3 = dice.newRun(['DI-002', 'DI-006', 'DI-005']); r3.at = 'E02';
  const no = dice.chatRoll(r3, 'goblin', CHARACTERS, () => 0); assert.equal(no.ok, false); assert.equal(no.fumble, true); assert.ok(!r3.hints.includes('goblin')); assert.ok(!dice.chatsHere(r3).includes('goblin'), '一趟一次');
  const r5 = dice.newRun(['DI-002', 'DI-006', 'DI-005']); r5.at = 'E02';
  const yes = dice.chatRoll(r5, 'goblin', CHARACTERS, () => 0.99); assert.equal(yes.ok, true); assert.ok(r5.hints.includes('goblin')); assert.equal(yes.here, 'E02');
  console.log('dice-goblin ok');
}

// 打怪要打好幾下：小怪 2 下、首領 3 下、20 一擊；打中過再失敗＝牠逃走、不熄燭火
{
  const T = ['DI-002', 'DI-006', 'DI-005'];
  assert.equal(dice.foeHits('E03'), 2); assert.equal(dice.foeHits('E12'), 3); assert.equal(dice.foeHits('E02'), 1);
  const r = dice.newRun(T); r.at = 'E03'; r.route = ['E01', 'E02'];
  const p1 = dice.choose(r, 0, CHARACTERS, () => 0.9); assert.equal(p1.partial, true); assert.equal(p1.hp, 50); assert.equal(dice.foeHp(r), 50);
  dice.advance(r); assert.equal(r.at, 'E03', '打中還沒倒不能往前走'); dice.again(r); assert.equal(r.pending, null);
  const c0 = r.candles; const p2 = dice.choose(r, 0, CHARACTERS, () => 0.01); assert.equal(p2.ok, false); assert.equal(p2.fled, true); assert.equal(r.candles, c0, '逃走不熄燭火');
  dice.advance(r); assert.equal(r.hit, null);
  const r2 = dice.newRun(T); r2.at = 'E03'; r2.route = ['E01', 'E02'];
  assert.equal(dice.choose(r2, 0, CHARACTERS, () => 0.99).partial, undefined, '20 一擊擊退');
  const r3 = dice.newRun(T); r3.at = 'E03'; r3.route = ['E01', 'E02'];
  dice.choose(r3, 0, CHARACTERS, () => 0.9); dice.again(r3); const k = dice.choose(r3, 0, CHARACTERS, () => 0.9); assert.equal(k.ok, true); assert.ok(!k.partial); assert.equal(k.next, 'GO');
  const r4 = dice.newRun(T); r4.at = 'E05'; assert.ok(!dice.choose(r4, 2, CHARACTERS, () => 0.9).partial, '沒有怪的格子照舊');
  // 非攻擊選項成功：照劇情結算（湘 11/30 回報：悄悄離開被算成打中）
  const r6 = dice.newRun(T); r6.at = 'E10'; r6.route = ['E01', 'E02', 'E04', 'E05', 'E06', 'E07'];
  const sneak = D.ENCOUNTERS.E10.options.findIndex((o) => o.label === '悄悄離開魔物巢穴');
  const c6 = r6.candles; const q = dice.choose(r6, sneak, CHARACTERS, () => 0.9); assert.ok(!q.partial); assert.equal(q.next, 'GO'); assert.ok(r6.items.includes('吞王之牙'));
  const r7 = dice.newRun(T); r7.at = 'E12'; r7.route = ['E01', 'E02', 'E04', 'E05', 'E06', 'E10', 'E11'];
  const talk = D.ENCOUNTERS.E12.options.findIndex((o) => o.label === '說服赫爾迦停止戰鬥'); assert.ok(!dice.choose(r7, talk, CHARACTERS, () => 0.95).partial, '說服不扣血');
  const r8 = dice.newRun(T); r8.at = 'E12'; r8.route = ['E01', 'E02', 'E04', 'E05', 'E06', 'E10', 'E11'];
  const atk = D.ENCOUNTERS.E12.options.findIndex((o) => o.label === '正面迎擊赫爾迦'); assert.equal(dice.choose(r8, atk, CHARACTERS, () => 0.9).partial, true, '正面迎擊要打三下');
  assert.deepEqual(Object.entries(D.ENCOUNTERS).flatMap(([k, e]) => e.options.filter((o) => o.hit).map((o) => k)), ['E03', 'E06', 'E12'], '只有三個攻擊選項');
  console.log('dice-hits ok');
}

// 情報跨趟保存（伊萊恩第三段在首領前才聊得到，門在下一趟）
{
  const realEl = D.SIDES.elaine.parts;
  D.SIDES.elaine.parts = [{ title: 'x', chat: { at: ['E12'], lines: '伊萊恩：「嗯。」', hint: 'h' }, where: ['deep'], door: 'd', vague: 'v', theater: '（x）' }];
  const st = { dice: { pages: {}, runs: 0 } };
  const r = dice.newRun(['DI-002', 'DI-006', 'DI-005'], Math.random, Date.now(), {}, {}); r.at = 'E12'; dice.chatWith(r, 'elaine'); r.end = '02';
  st.dice.run = r; dice.finishRun(st, () => 0.99, Date.now(), CHARACTERS); assert.deepEqual(st.dice.hints, { elaine: 0 });
  dice.ensureDice(st); assert.deepEqual(st.dice.hints, { elaine: 0 }, '存檔留著');
  const r2 = dice.newRun(['DI-002', 'DI-006', 'DI-005'], Math.random, Date.now(), st.dice.sides || {}, st.dice.hints); assert.deepEqual(r2.hints, ['elaine']);
  r2.route = ['E01', 'E02', 'E04', 'E05', 'E06', 'E10']; r2.queue = ['camp']; dice.proceed(r2, () => 0.3);
  assert.ok(r2.stop.doors.includes('side:elaine:door'), '下一趟首領前的房間出現'); assert.ok(r2.stop.doors.includes('camp'));
  dice.chooseDoor(r2, r2.stop.doors.indexOf('side:elaine:door')); dice.roomAct(r2, 'go', CHARACTERS); dice.leaveRoom(r2); r2.end = '01';
  st.dice.run = r2; dice.finishRun(st, () => 0.99, Date.now(), CHARACTERS); assert.equal(st.dice.hints, undefined, '用掉了'); assert.equal(st.dice.sides.elaine, 1);
  D.SIDES.elaine.parts = realEl;
  console.log('dice-hints ok');
}

// 12/1 湘抓到：開著遊戲跨過開放時間，小龍專屬蛋被當成隨機蛋孵掉 → 開遊戲補發一次
{
  const mk = () => ({ dice: { hatched: 1 }, dex: {}, egg: { id: 'ordinary' }, shelf: [], gifts: { eggs: [] } });
  const s = mk();
  assert.equal(dice.repairHatchGift(s), true); assert.equal(s.gifts.eggs[0].character, 'DI-001');
  assert.equal(dice.repairHatchGift(s), false, '只補一次');
  const had = mk(); had.dex['DI-001'] = {}; assert.equal(dice.repairHatchGift(had), false, '有小龍不補');
  const pend = mk(); pend.shelf.push({ id: 'dice', character: 'DI-001' }); assert.equal(dice.repairHatchGift(pend), false, '蛋還在不補');
  const none = mk(); none.dice = {}; assert.equal(dice.repairHatchGift(none), false, '沒領過不補');
  console.log('dice-hatch-repair ok');
}

// 12/1 湘：冒險卷一天 3 張；三趟都燒完補 1 張；補的那趟也燒完 → 稱號
{
  globalThis.__SIANG_TEST__ = false;
  const day = Date.parse('2026-12-10T10:00:00+08:00');
  const s = { dice: {} };
  assert.equal(dice.tixLeft(s, day), 3);
  for (let i = 0; i < 3; i += 1) { assert.equal(dice.useTix(s, day + i), true); assert.equal(dice.tixAfter(s, '03', day + i, day + i + 1), null); }
  assert.equal(dice.tixLeft(s, day + 10), 0); assert.equal(dice.useTix(s, day + 10), false, '用完了');
  const s2 = { dice: {} };
  for (let i = 0; i < 3; i += 1) dice.useTix(s2, day);
  const r = ['01', '01', '01'].map((p) => dice.tixAfter(s2, p, day, day + 5));
  assert.deepEqual(r, [null, null, 'bonus']); assert.equal(dice.tixLeft(s2, day + 6), 1, '補一張');
  assert.equal(dice.useTix(s2, day + 6), true);
  assert.equal(dice.tixAfter(s2, '01', day + 6, day + 7), 'title'); assert.ok(Number.isFinite(s2.dice.unlucky));
  assert.equal(dice.ensureDice(s2).tix.bonus, true, 'ensureDice 留著卷');
  // 有走到結局就不補
  const s3 = { dice: {} }; for (let i = 0; i < 3; i += 1) dice.useTix(s3, day);
  assert.deepEqual(['01', '03', '01'].map((p) => dice.tixAfter(s3, p, day, day + 5)), [null, null, null]);
  // 隔天重新 3 張
  assert.equal(dice.tixLeft(s2, day + 86400e3), 3);
  globalThis.__SIANG_TEST__ = true;
  console.log('dice-tix ok');
}

// 12/1 成就：擲出 20／1、燭火未熄記在 dice.feats
{
  const { ACHIEVEMENTS } = await import('../js/achievements.js');
  const ids = ACHIEVEMENTS.map((a) => a.id).filter((id) => id.startsWith('di-'));
  assert.equal(ids.length, 10);
  const st = { dice: {}, dex: {} }; dice.ensureDice(st);
  const r = dice.newRun(['001', '002', '003'], () => 0.99, Date.now()); r.end = '03'; r.n20 = 1; st.dice.run = r;
  dice.finishRun(st, () => 0.99, Date.now()); assert.ok(st.dice.feats.n20 && st.dice.feats.bright && !st.dice.feats.n1);
  const r2 = dice.newRun(['001', '002', '003'], () => 0.99, Date.now()); r2.end = '04'; r2.dim = 1; r2.n1 = 1; st.dice.run = r2;
  dice.finishRun(st, () => 0.99, Date.now()); assert.ok(st.dice.feats.n1);
  assert.deepEqual(Object.keys(dice.ensureDice(st).feats).sort(), ['bright', 'n1', 'n20']);
  const val = (id) => ACHIEVEMENTS.find((a) => a.id === id).value(st);
  assert.equal(val('di-n20'), 1); assert.equal(val('di-first'), 1); assert.equal(val('di-unlucky'), 0);
  console.log('dice-achievements ok');
}

// 鷹眼偵查（湘 12/6 選 B）：門上列出這一格成功拿得到的線索／道具
{
  assert.deepEqual(dice.lootOf('E05'), ['古龍法典', '群山古地圖']);
  assert.deepEqual(dice.lootOf('E08'), ['吞王之牙']);
  assert.deepEqual(dice.lootOf('nope'), []);
  console.log('dice-scout-loot ok');
}
