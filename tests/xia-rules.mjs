// 夏宅（棲川夏氏 XS，湘 12/19 企劃，12/24 正式服開放）規則：前導開局、打工（時間／資金／惡值／出事）、副獎（每樣每天有上限、碎片換棲川之蛋）、
// 晚餐（份數、廚房料理、喜歡的菜加倍、一天一次）、章節（資金、哥哥回家、家宅升級、第七章全員吃過）、擺設（化石、哥哥回家才買得到）
import assert from 'node:assert/strict';
import * as xia from '../js/xia.js';
import { existsSync, readFileSync } from 'node:fs';
import { CALL_LINES, CHAPTERS, BROTHERS, DAILY_CAP, DECOR, DECOR_ORDER, DECOR_PHOTO, EXTRA_NAME, GROWN_ART, HOUSES, JOBS, KINDS, NPC_ART, PEOPLE, ROOM_LAYERS, SCENES, STORIES } from '../js/xia-data.js';
import { CHARACTERS, XIA_EGG } from '../js/eggs.js';
import { doneToday, restartToday } from '../js/today.js';
import { FEATURES } from '../js/guide.js';
import { houseOf } from '../js/xia-daily.js';

const T = (h, d = 20) => new Date(2026, 11, d, h, 0, 0);
// 正式服（這裡沒有 __SIANG_TEST__）：開著、七張卡都在、給玩家看的字不提測試服
assert.equal(globalThis.__SIANG_TEST__, undefined); assert.equal(xia.xiaOn(), true);
for (const p of Object.values(PEOPLE)) assert.ok(CHARACTERS[p.no], `${p.no} 正式服要有`);
assert.doesNotMatch(JSON.stringify([JOBS, DECOR, EXTRA_NAME]), /測試服|之後換|之後接|暫用/);
assert.match(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /id="open-xia"[\s\S]{0,260}<small class="nav__sub">棲川市的地下世界<\/small>/); assert.doesNotMatch(FEATURES.xia.first + FEATURES.xia.tip, /測試/);
const s = { fossils: 0, energy: 0, kitchen: { meals: { 'pudding+milk': 1 } } };
assert.equal(xia.ensureXia(s).chapter, 0);
assert.equal(xia.advance(s, T(10)), '先看前導');
assert.ok(xia.begin(s, T(10)));
assert.equal(s.xia.chapter, 1); assert.deepEqual(xia.joined(s.xia), ['xiang', 'du']); assert.equal(xia.portions(s.xia), 2);
assert.equal(xia.isNight(T(16)), false); assert.equal(xia.isNight(T(17)), true); assert.equal(xia.isNight(T(3)), true);

// 打工
assert.ok(typeof xia.canTake(s.xia, 'xiang', 'casino') === 'string', '小湘只能接溫和的工作');
assert.equal(xia.canTake(s.xia, 'cheng', 'letters') && true, true, '還沒回家的人不能派');
const r0 = xia.dispatch(s, 'du', 'casino', T(10)); assert.ok(r0 && typeof r0 === 'object');
assert.ok(typeof xia.dispatch(s, 'du', 'flea', T(10)) === 'string', '同一個人不能同時兩份工');
assert.deepEqual(xia.collect(s, T(11), () => 0), [], '還沒回來');
const got = xia.collect(s, T(13, 20), () => 0.99);
assert.equal(got.length, 1); assert.equal(got[0].accident, false);
const k = KINDS.harsh; assert.equal(got[0].fund, Math.round(k.fund[1] * 1.5), '最擅長 ×1.5');
assert.equal(s.xia.people.du.evil, PEOPLE.du.evil + k.evil); assert.equal(s.fossils, JOBS.casino.extra.fossils);
// 化石每日上限（湘 12/19 定 30）
for (let i = 0; i < 10; i++) { xia.dispatch(s, 'du', 'casino', T(14)); xia.collect(s, T(18), () => 0.99); }
assert.equal(DAILY_CAP.fossils, 30); assert.equal(s.fossils, 30, '一天最多 30 化石');
// 惡值太高會出事：資金減半、惡值 +5
s.xia.people.du.evil = 90; const before = s.xia.fund;
xia.dispatch(s, 'du', 'casino', T(19)); const bad = xia.collect(s, T(23), () => 0);
assert.equal(bad[0].accident, true); assert.equal(s.xia.fund - before, Math.round(k.fund[0] * 1.5 * 0.5));
assert.equal(s.xia.people.du.evil, 100);
assert.ok(xia.backtalk(s.xia, 'du'), '惡值高會頂嘴');
// 六個哥哥都有：頂嘴不回來、小湘哭哭、投降、坐上餐桌（湘 12/30）
for (const id of BROTHERS) for (const k of ['ok', 'no', 'cry', 'back', 'sit']) assert.match(CALL_LINES[id]?.[k] || '', /^「.+」$/, `${id} 少了 ${k}`);

// 副獎每一樣每天都有上限，拿滿了照實說；隔天重新算。碎片滿 3 片換一顆棲川之蛋；星光糖進糖罐
{ const a = { fossils: 0, energy: 0 }; xia.begin(a, T(8)); xia.ensureXia(a); for (const id of BROTHERS) a.xia.people[id] = { evil: 0, bond: 0, meals: 0, joined: 'x' };
  const bag = () => ({ fossils: a.fossils, energy: a.energy, badges: a.battle?.badges || 0, frag: (a.wishEgg?.stock || 0) * xia.FRAG_PER_EGG + a.xia.frag, candy: a.candy?.R || 0 });
  const once = (day) => { for (const jid of Object.keys(JOBS)) { const who = JOBS[jid].kind === 'gentle' ? 'xiang' : 'you'; a.xia.people.you.evil = 0; assert.ok(xia.dispatch(a, who, jid, T(8, day)).job); const [r] = xia.collect(a, T(12, day), () => 0.99);
    assert.deepEqual([...r.gains.map((g) => g.key), ...r.full].sort(), Object.keys(JOBS[jid].extra).sort(), `${jid} 每樣副獎不是拿到就是寫拿滿了`); } };
  once(20); assert.deepEqual(bag(), { fossils: 15, energy: 50, badges: 4, frag: 2, candy: 1 }, '十二個工作各一趟');
  assert.deepEqual(xia.dailyExtras(a.xia, T(12)).map((e) => `${e.name} ${e.got}/${e.cap}`), ['化石 15/30', '能量 50/90', '討伐徽章 4/10', '棲川之蛋碎片 2/3', 'R 星光糖 1/1']);
  assert.deepEqual(xia.extrasOf(a.xia, 'street', T(12)).map((e) => e.n), [5, 0], '菜市場：能量還有、糖今天拿過了'); assert.deepEqual(xia.extrasOf(a.xia, 'street', T(12, 21)).map((e) => e.n), [5, 1], '隔天又有');
  for (let i = 0; i < 12; i++) once(20); assert.deepEqual(bag(), DAILY_CAP, '一整天一直派也只到上限'); assert.equal(a.wishEgg.stock, 1, '一天最多一顆棲川之蛋'); assert.ok(a.xia.fund > 0);
  assert.ok(xia.extrasOf(a.xia, 'clinic', T(13)).every((e) => e.n === 0)); once(21); assert.deepEqual(bag(), { fossils: 45, energy: 140, badges: 14, frag: 5, candy: 2 }, '隔天重新算');
  // 布丁杯收藏架：小湘那天第一趟多一顆，不佔菜市場那顆；國文課本：代寫書信多一片，一樣不會超過上限
  a.xia.decor.puddings = 'x'; a.xia.decor.textbook = 'x'; const shelf = [1, 2].map(() => { xia.dispatch(a, 'xiang', 'books', T(13, 22)); return xia.collect(a, T(15, 22), () => 0.99)[0].gains.some((g) => g.shelf); }); assert.deepEqual(shelf, [true, false]); assert.equal(a.candy.R, 3); assert.equal(a.xia.daily.candy, 0);
  const frags = [1, 2, 3].map(() => { xia.dispatch(a, 'cheng', 'letters', T(15, 22)); const [r] = xia.collect(a, T(17, 22), () => 0.99); return r.gains.find((g) => g.key === 'frag')?.n || 0; }); assert.deepEqual(frags, [2, 1, 0]);
  a.xia.daily = { date: '2026-12-22', fossils: 12, first: true, candy: true }; assert.deepEqual(xia.ensureXia(a).daily, { date: '2026-12-22', first: true, shelf: false, fossils: 12, energy: 0, badges: 0, frag: 0, candy: 0 }, '測試服以前的存檔'); }
// 今天的三件事：派人出門算「冒險」、一起吃飯算「照顧」；首頁問得到現在能做什麼
{ const a = { kitchen: { meals: {} } }; assert.deepEqual(xia.homeNow(a, T(10)), { started: false, night: false, away: [], family: 1, back: [], eat: false, free: [], event: true, next: false, love: false, memory: false }); assert.equal(a.xia, undefined, '只看不存');
  restartToday(a); xia.begin(a, T(10)); assert.deepEqual(xia.homeNow(a, T(10)).free, ['du']); assert.deepEqual(doneToday(a), { care: false, adventure: false, story: false });
  xia.dispatch(a, 'du', 'casino', T(10)); assert.deepEqual(doneToday(a), { care: false, adventure: true, story: false }); { const h = xia.homeNow(a, T(11)); assert.deepEqual([h.free, h.back, h.eat], [[], [], false], '大哥在外面：不催打工，也還不能叫他吃飯'); }
  { const h = xia.homeNow(a, T(18)); assert.deepEqual([h.back, h.eat, h.night, h.away.length, h.family], [['du'], true, true, 1, 2]); }
  assert.deepEqual([xia.backFromWork(a, T(11)), xia.backFromWork(a, T(18)).map((j) => j.name), xia.backFromWork({})], [[], ['杜今朝'], []], '首頁夏宅按鈕的小數字'); assert.equal(a.xia.jobs.length, 1, '只看不存');
  xia.collect(a, T(18)); assert.deepEqual(xia.homeNow(a, T(18)).free, [], '晚上先吃飯，不催人出門');
  xia.dinner(a, [{ who: 'du' }], T(18)); assert.deepEqual(doneToday(a), { care: true, adventure: true, story: false }); { const h = xia.homeNow(a, T(18)); assert.deepEqual([h.eat, h.away, h.free], [false, [], ['du']]); } }

// 晚餐
assert.deepEqual(xia.notHome(s.xia, T(19)), ['du']);
assert.equal(xia.dinner(s, [], T(19)), '先叫一個哥哥回家。');
assert.equal(xia.dinner(s, [{ who: 'du', dish: 'nope' }], T(19)), '那道料理不夠了。');
const d = xia.dinner(s, [{ who: 'du', dish: 'pudding+milk' }], T(19));
assert.equal(d.seats.length, 2, '小湘一定一起吃');
assert.equal(s.kitchen.meals['pudding+milk'], undefined, '用掉廚房料理');
const xiang = d.seats.find((r) => r.who === 'xiang'); assert.equal(xiang.dish, '家常便飯');
assert.equal(s.xia.people.du.meals, 1); assert.ok(s.xia.people.du.evil < 100);
assert.equal(xia.dinner(s, [{ who: 'du' }], T(20)), '今天已經吃過晚餐了。');
assert.deepEqual(xia.notHome(s.xia, T(20)), [], '吃過飯就都在家');
assert.deepEqual(xia.notHome(s.xia, T(19, 21)), ['du'], '隔天又要叫');

// 章節：資金、哥哥回家、家宅升級
s.xia.fund = 0; assert.match(xia.advance(s, T(10, 21)), /夏宅資金還差/);
for (let n = 2; n <= 6; n++) { s.xia.fund = CHAPTERS[n - 1].cost; const a = xia.advance(s, T(10, 21)); assert.equal(a.chapter.n, n); assert.equal(a.joined, CHAPTERS[n - 1].who); }
assert.equal(xia.portions(s.xia), 5); assert.equal(xia.brothersIn(s.xia).length, 6);
s.xia.fund = CHAPTERS[6].cost; assert.equal(xia.advance(s, T(10, 21)), '每個哥哥都要一起吃過一次晚餐');
for (const b of BROTHERS) s.xia.people[b].meals ||= 1;
const fin = xia.advance(s, T(10, 21)); assert.equal(fin.chapter.n, 7); assert.equal(fin.houseUp?.portions, 8);
assert.equal(xia.advance(s, T(10, 21)), '童年篇全部看完了');

// 擺設
const s2 = { fossils: 1000 }; xia.begin(s2, T(10));
const ownerItem = Object.keys(DECOR).find((id) => DECOR[id].owner && DECOR[id].owner !== 'du');
assert.match(xia.buyDecor(s2, ownerItem, T(10)), /回家再買/);
const free = Object.keys(DECOR).find((id) => !DECOR[id].owner);
assert.ok(xia.buyDecor(s2, free, T(10)).id); assert.equal(s2.fossils, 1000 - DECOR[free].cost);
assert.equal(xia.buyDecor(s2, free, T(10)), '已經買過了。'); assert.equal(s2.fossils, 1000 - DECOR[free].cost, '不會扣第二次');
// 湘 12/25「讓他們選他們要放還是不要放」：剛買的先收著，擺不擺自己選；加成只看有沒有買，收著也一樣
{
  const x = s2.xia; const bonus = JSON.stringify(xia.fx(x)); assert.equal(x.stowed[free], 'new'); assert.equal(xia.placed(x, free), false, '還沒選之前不會自己跑進房間');
  let r = xia.placeDecor(s2, free, true); assert.deepEqual([r.on, r.first, xia.placed(s2.xia, free)], [true, true, true], '第一次擺出來要播那一段');
  r = xia.placeDecor(s2, free, false); assert.deepEqual([r.on, r.first, xia.placed(s2.xia, free), s2.xia.stowed[free]], [false, false, false, 'away']);
  assert.equal(JSON.stringify(xia.fx(s2.xia)), bonus, '收起來加成不變'); assert.notEqual(bonus, JSON.stringify(xia.fx({ decor: {} })), '這一樣本來就有加成');
  r = xia.placeDecor(s2, free, true); assert.equal(r.first, false, '第二次擺不再播'); assert.deepEqual(s2.xia.stowed, {});
  const kept = { fossils: 500 }; xia.begin(kept, T(10)); xia.buyDecor(kept, free, T(10)); xia.placeDecor(kept, free, false); assert.equal(kept.xia.stowed[free], 'new', '先收著的，以後第一次擺還是會播'); assert.equal(xia.placeDecor(kept, free, true).first, true);
  assert.equal(xia.placeDecor(s2, 'mirror', true), '還沒有這樣東西。'); assert.equal(s2.xia.decor.mirror, undefined);
  // 舊存檔沒有 stowed：買過的都還擺著；亂寫的 stowed 會清掉
  const old = { xia: { chapter: 3, decor: { table: 'x', fan: 'x', shoes: 'x' }, stowed: { fan: 'away', shoes: 'maybe', mirror: 'new', ghost: 'new' } } }; xia.ensureXia(old); assert.deepEqual(old.xia.stowed, { fan: 'away' });
  const older = { xia: { chapter: 3, decor: { table: 'x' } } }; xia.ensureXia(older); assert.equal(xia.placed(older.xia, 'table'), true);
}
// 買家具的視窗：每一樣在買得到的每個家宅階段都有圖
for (const id of DECOR_ORDER) for (let lv = DECOR[id].house || 1; lv <= 4; lv += 1) { const f = DECOR_PHOTO[id]?.includes(lv) ? `photo-${id}-${lv}` : `item-${id}${id === 'name' ? `-${lv}` : ''}`; assert.ok(existsSync(new URL(`../assets/xia/${f}.webp`, import.meta.url)), `${DECOR[id].name} Lv.${lv} 要有圖 ${f}`); }
// 房間裡疊的那一層：每個階段買得到的都有圖，圖的比例跟寫的位置要對得上（換了圖沒改位置，擺出來會歪）
const sizeOf = (f) => { const b = readFileSync(new URL(`../${f}`, import.meta.url)); const k = b.toString('latin1', 12, 16);
  if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (k === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >>> 14) & 0x3fff)]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
for (const [lv, room] of Object.entries(ROOM_LAYERS)) {
  for (const id of DECOR_ORDER) if ((DECOR[id].house || 1) <= lv) assert.ok(room.layers[id], `Lv.${lv} 房間裡要有${DECOR[id].name}`);
  for (const [id, at] of [...Object.entries(room.layers), ...Object.entries(room.extra || {}).map(([k, e]) => [k, e.at])]) {
    const f = `${room.dir}cut-${id}.webp`; assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), `${f} 要在`); const [w, h] = sizeOf(f);
    assert.ok(Math.abs((w / h) / ((at[2] * 3) / (at[3] * 4)) - 1) < 0.02, `${f} 是 ${w}×${h}，跟 ROOM_LAYERS 寫的寬高對不上`); }
  for (const [id, base] of Object.entries(room.needs || {})) assert.ok(room.layers[id] && room.layers[base], `Lv.${lv} ${id} 要放在 ${base} 上面，兩樣都要有`);
}
assert.match(xia.buyDecor(s2, 'chandelier', T(10)), /要搬到夏氏宅邸/, 'Lv.3 才有的擺設，前面買不到');
// 湘 12/27「讓他們自己選擇要展示 lv 幾的家」：住過的都能選，只換看得到的；份數、買得到的擺設、章節都照現在住的那一間，搬家就換成新家
{
  assert.equal(xia.showHouse({}, 1), '沒有這一間家。', '還沒看前導'); const h = { fossils: 9999 }; xia.begin(h, T(10));
  assert.equal(xia.showHouse(h, 2), '還沒搬到這一間。'); assert.equal(xia.showHouse(h, 9), '沒有這一間家。'); assert.deepEqual([h.xia.show, xia.shownLevel(h.xia)], [0, 1]);
  h.xia.chapter = 4; for (const id of ['cheng', 'xu', 'you']) h.xia.people[id] = { evil: 0, bond: 0, meals: 1, joined: 'x' }; h.xia.fund = 99999;
  assert.equal(xia.shownLevel(h.xia), 2); assert.equal(xia.showHouse(h, 1).house, HOUSES[1]); assert.deepEqual([h.xia.show, xia.shownLevel(h.xia), xia.houseLevel(h.xia), xia.portions(h.xia)], [1, 1, 2, HOUSES[2].portions], '只換樣子，份數照現在住的');
  assert.equal(houseOf(h.xia, 'roach'), 1, '今天家裡的背景跟著展示的家'); xia.showHouse(h, 2); assert.equal(h.xia.show, 0, '選回現在住的，以後搬家會跟著走'); assert.equal(houseOf(h.xia, 'roach'), 2);
  xia.showHouse(h, 1); const up = xia.advance(h, T(10)); assert.equal(up.houseUp, HOUSES[3]); assert.deepEqual([h.xia.show, xia.shownLevel(h.xia)], [0, 3], '搬家了先看新家');
  xia.showHouse(h, 2); xia.advance(h, T(10)); assert.deepEqual([h.xia.chapter, xia.shownLevel(h.xia)], [6, 2], '沒有搬家的那一章，選的不動');
  xia.showHouse(h, 1); assert.ok(xia.buyDecor(h, 'chandelier', T(10)).id, '展示舊家的時候，買得到的還是照現在住的'); assert.equal(xia.ensureXia(structuredClone(h)).show, 1, '存檔記得住');
  for (const bad of [3, 4, -1, 1.5, '1', null]) assert.equal(xia.ensureXia({ xia: { chapter: 5, show: bad } }).show, 0, `show: ${bad} 要清掉`);
  for (const lv of Object.keys(HOUSES)) { const [w, k] = sizeOf(`assets/xia/home-${lv}.webp`); assert.ok(Math.abs(w / k - 0.75) < 0.01, `home-${lv} 要是 3:4`); }
}
// 湘 12/22：每章三幕、約 30 句；舊擺設搬家後每級一句新的
for (const ch of CHAPTERS) { assert.equal(ch.acts.length, 3, `第 ${ch.n} 章三幕`); assert.ok(ch.lines.length >= 30, `第 ${ch.n} 章至少 30 句`); }
for (const id of ['table', 'note', 'name', 'shoes', 'quilt', 'scallion', 'fan', 'osmanthus', 'textbook', 'musicbox', 'mirror', 'copybook', 'firstaid', 'puddings']) for (const lv of [2, 3, 4]) assert.ok(DECOR[id].lines?.[lv], `${id} Lv.${lv} 要有搬家台詞`);
// 湘 12/22 畫的配角：劇場裡講話的人都有立繪、每一幕都有背景，檔案真的在
const named = new Set(Object.values(PEOPLE).map((p) => p.name)); const has = (f) => existsSync(new URL(`../${f}`, import.meta.url));
const speakers = (lines) => lines.map((l) => l.match(/^([^：]{1,8})：/)?.[1]).filter((n) => n && n !== '旁白' && n !== '{who}' && !named.has(n));
for (const ch of CHAPTERS) { for (const n of speakers(ch.lines)) { const a = ch.npc[n] || NPC_ART[n]; assert.ok(a && has(a.src || a), `第 ${ch.n} 章的${n}要有立繪`); } for (const a of ch.acts) { for (const k of [a.scene, ...Object.values(a.then || {})]) assert.ok(SCENES[k] && has(SCENES[k]), `第 ${ch.n} 章〈${a.title}〉要有背景`); for (const i of Object.keys(a.then || {})) assert.ok(i > 0 && i < a.lines.length, `第 ${ch.n} 章〈${a.title}〉換背景的句數要在範圍內`); } }
// 湘 12/23：六個人各一篇完整的個人故事。目前沒有立繪、只出名字的是林晏洄的爸爸（院長 1/3 湘畫了），再多一個就是漏接了
const noArt = new Set();
for (const id of BROTHERS) { const s = STORIES[id]; const name = PEOPLE[id].name;
  assert.ok(s.lines.length >= 30, `《${s.title}》至少 30 句`); assert.ok(s.lines.some((l) => l.startsWith(`${name}：`)), `《${s.title}》${name}自己要講話`);
  for (const a of s.acts) { assert.ok(SCENES[a.scene] && has(SCENES[a.scene]), `《${s.title}》的 ${a.scene} 要有背景`); assert.ok(a.lines.every((l) => /^[^：]{1,8}：(「.+」|[^「].*)$/.test(l)), `《${s.title}》每句都是「誰：」開頭`); }
  for (const n of speakers(s.lines)) { const a = s.npc?.[n] || NPC_ART[n]; if (a) assert.ok(has(a.src || a), `${n}的立繪要在`); else noArt.add(n); } }
assert.deepEqual([...noArt].sort(), ['爸爸']);
for (const f of Object.values(GROWN_ART)) assert.ok(has(f), `${f} 要在`);
for (const id of BROTHERS) assert.ok(Object.values(JOBS).some((j) => j.best === id && j.kind === 'harsh'), `${id} 要有一個狠的工作`);
for (const j of Object.values(JOBS)) for (const n of speakers(j.lines)) assert.ok(has(NPC_ART[n] || ''), `${j.name}的${n}要有立繪`);
// 夏宅蛋（湘 12/30「第一季全收，15 張」）：前導＋每章各 1 顆、看過的補齊、每週第一次全家到齊再 2 顆；正式服先關著
{
  const e = { xia: { chapter: 7 } }; for (const id of BROTHERS) (e.xia.people ||= {})[id] = { evil: 0, bond: 0, meals: 0, joined: 'x' };
  const eggs = (st) => (st.gifts?.eggs || []).filter((g) => g.egg === 'xia').length;
  if (XIA_EGG) { assert.equal(xia.grantEggs(e, T(18), true), 0, '正式服還沒開，一顆都不送'); assert.equal(eggs(e), 0); assert.equal(e.xia.eggs, undefined, '沒開的時候不留記號，開了才補得到'); assert.ok(!FEATURES.xia.tip.includes('夏宅蛋'), '正式服的說明先不提'); }
  globalThis.__SIANG_TEST__ = true;
  assert.equal(xia.grantEggs(e, T(12)), 8, '看完第一季的補 8 顆'); assert.equal(xia.grantEggs(e, T(12)), 0, '不會補第二次');
  // 12/21 是星期一
  assert.equal(xia.grantEggs(e, T(18, 21), true), 2); assert.equal(xia.grantEggs(e, T(18, 27), true), 0, '同一週只送一次'); assert.equal(xia.grantEggs(e, T(18, 28), true), 2, '星期一換週'); assert.equal(xia.grantEggs(e, T(18, 28)), 0); assert.equal(eggs(e), 12);
  const back = xia.ensureXia(JSON.parse(JSON.stringify(e))); assert.deepEqual(back.eggs, { n: 8, week: '2026-12-28' }, '存檔記得住');
  const d = { xia: { chapter: 1 } }; assert.equal(xia.grantEggs(d, T(12)), 2, '前導＋第一章'); assert.equal(eggs({ xia: {} }), 0); assert.equal(xia.grantEggs({ xia: {} }, T(12), true), 2, '還沒翻開不補章節的');
  for (const bad of [5, 'x', null, []]) assert.ok(xia.ensureXia({ xia: { chapter: 1, eggs: bad } }));
  delete globalThis.__SIANG_TEST__;
}
// 壞存檔不會炸
const s3 = { xia: { chapter: 'x', people: 5, jobs: [{ who: 'nobody' }], decor: [] } }; xia.ensureXia(s3); assert.equal(s3.xia.chapter, 0); assert.deepEqual(s3.xia.jobs, []);
console.log('xia-rules ok');
