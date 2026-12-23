// 夏宅（棲川夏氏 XS，湘 12/19）規則：前導開局、打工（時間／資金／惡值／出事）、副獎（化石每日上限、碎片換願望蛋）、
// 晚餐（份數、廚房料理、喜歡的菜加倍、一天一次）、章節（資金、哥哥回家、家宅升級、第七章全員吃過）、擺設（化石、哥哥回家才買得到）
import assert from 'node:assert/strict';
import * as xia from '../js/xia.js';
import { existsSync } from 'node:fs';
import { CHAPTERS, BROTHERS, DECOR, GROWN_ART, JOBS, KINDS, NPC_ART, PEOPLE, SCENES, STORIES } from '../js/xia-data.js';

const T = (h, d = 20) => new Date(2026, 11, d, h, 0, 0);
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
// 化石每日上限
for (let i = 0; i < 10; i++) { xia.dispatch(s, 'du', 'casino', T(14)); xia.collect(s, T(18), () => 0.99); }
assert.equal(s.fossils, xia.DAILY_FOSSIL_CAP, '一天最多 30 化石');
// 惡值太高會出事：資金減半、惡值 +5
s.xia.people.du.evil = 90; const before = s.xia.fund;
xia.dispatch(s, 'du', 'casino', T(19)); const bad = xia.collect(s, T(23), () => 0);
assert.equal(bad[0].accident, true); assert.equal(s.xia.fund - before, Math.round(k.fund[0] * 1.5 * 0.5));
assert.equal(s.xia.people.du.evil, 100);
assert.ok(xia.backtalk(s.xia, 'du'), '惡值高會頂嘴');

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
assert.equal(xia.buyDecor(s2, free, T(10)), '已經擺上去了。');
assert.match(xia.buyDecor(s2, 'chandelier', T(10)), /要搬到夏氏宅邸/, 'Lv.3 才有的擺設，前面買不到');
// 湘 12/22：每章三幕、約 30 句；舊擺設搬家後每級一句新的
for (const ch of CHAPTERS) { assert.equal(ch.acts.length, 3, `第 ${ch.n} 章三幕`); assert.ok(ch.lines.length >= 30, `第 ${ch.n} 章至少 30 句`); }
for (const id of ['table', 'note', 'name', 'shoes', 'quilt', 'scallion', 'fan', 'osmanthus', 'textbook', 'musicbox', 'mirror', 'copybook', 'firstaid', 'puddings']) for (const lv of [2, 3, 4]) assert.ok(DECOR[id].lines?.[lv], `${id} Lv.${lv} 要有搬家台詞`);
// 湘 12/22 畫的配角：劇場裡講話的人都有立繪、每一幕都有背景，檔案真的在
const named = new Set(Object.values(PEOPLE).map((p) => p.name)); const has = (f) => existsSync(new URL(`../${f}`, import.meta.url));
const speakers = (lines) => lines.map((l) => l.match(/^([^：]{1,8})：/)?.[1]).filter((n) => n && n !== '旁白' && n !== '{who}' && !named.has(n));
for (const ch of CHAPTERS) { for (const n of speakers(ch.lines)) { const a = ch.npc[n] || NPC_ART[n]; assert.ok(a && has(a.src || a), `第 ${ch.n} 章的${n}要有立繪`); } for (const a of ch.acts) { for (const k of [a.scene, ...Object.values(a.then || {})]) assert.ok(SCENES[k] && has(SCENES[k]), `第 ${ch.n} 章〈${a.title}〉要有背景`); for (const i of Object.keys(a.then || {})) assert.ok(i > 0 && i < a.lines.length, `第 ${ch.n} 章〈${a.title}〉換背景的句數要在範圍內`); } }
// 湘 12/23：六個人各一篇完整的個人故事。目前沒有立繪、只出名字的是院長和林晏洄的爸爸，再多一個就是漏接了
const noArt = new Set();
for (const id of BROTHERS) { const s = STORIES[id]; const name = PEOPLE[id].name;
  assert.ok(s.lines.length >= 30, `《${s.title}》至少 30 句`); assert.ok(s.lines.some((l) => l.startsWith(`${name}：`)), `《${s.title}》${name}自己要講話`);
  for (const a of s.acts) { assert.ok(SCENES[a.scene] && has(SCENES[a.scene]), `《${s.title}》的 ${a.scene} 要有背景`); assert.ok(a.lines.every((l) => /^[^：]{1,8}：(「.+」|[^「].*)$/.test(l)), `《${s.title}》每句都是「誰：」開頭`); }
  for (const n of speakers(s.lines)) { const a = s.npc?.[n] || NPC_ART[n]; if (a) assert.ok(has(a.src || a), `${n}的立繪要在`); else noArt.add(n); } }
assert.deepEqual([...noArt].sort(), ['爸爸', '院長'].sort());
for (const f of Object.values(GROWN_ART)) assert.ok(has(f), `${f} 要在`);
for (const j of Object.values(JOBS)) for (const n of speakers(j.lines)) assert.ok(has(NPC_ART[n] || ''), `${j.name}的${n}要有立繪`);
// 壞存檔不會炸
const s3 = { xia: { chapter: 'x', people: 5, jobs: [{ who: 'nobody' }], decor: [] } }; xia.ensureXia(s3); assert.equal(s3.xia.chapter, 0); assert.deepEqual(s3.xia.jobs, []);
console.log('xia-rules ok');
