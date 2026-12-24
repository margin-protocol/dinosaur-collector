// 夏宅「今天家裡」（湘 12/24「補」每日隨機家庭事件）＋羈絆滿 100 送 XS 卡（湘 12/24「好」）
// 文字：還沒回家的哥哥不能被提到、每件事最少兩個人能選、背景和立繪都在；規則：一天一件、先抽沒發生過的、換人處理才有新結局、80 篇全部收得齊（搬家以後靠舊家回憶）、滿 100 只送一次卡
import './_full-roster.mjs';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import * as xia from '../js/xia.js';
import * as daily from '../js/xia-daily.js';
import { EVENTS, EVENT_IDS, BOND_SCENES } from '../js/xia-events.js';
import { sceneAt } from '../js/xia-theater.js';
import { BROTHERS, CHAPTERS, NPC_ART, PEOPLE, SCENES } from '../js/xia-data.js';

const has = (f) => existsSync(new URL(`../${f}`, import.meta.url));
const T = (h, d = 24) => new Date(2026, 11, d, h, 0, 0);

// ── 文字 ──
const order = CHAPTERS.map((c) => c.who).filter(Boolean); assert.deepEqual([...order].sort(), [...BROTHERS].sort());
const at = (id) => (id === 'xiang' ? -1 : order.indexOf(id)); // 第幾個回家
const NAMES = order.map((id) => [PEOPLE[id].name, PEOPLE[id].short]);
const mentions = (text) => NAMES.map((ns, i) => (ns.some((n) => text.includes(n)) ? i : -1)).filter((i) => i >= 0);
const LINE = /^[^：]{1,8}：(「.+」|[^「].*)$/;
const known = new Set([...Object.values(PEOPLE).map((p) => p.name), '旁白']);
const noArt = new Set();
const check = (where, text, limit) => { for (const i of mentions(text)) assert.ok(i <= limit, `${where}：提到還沒回家的${NAMES[i][1]}（${text}）`); };
const lines = (where, list, limit) => { for (const l of list) { assert.match(l, LINE, `${where}：每句都是「誰：」開頭`); assert.ok(l.length <= 66, `${where}：太長，手機放不下（${l}）`); check(where, l, limit); const n = l.split('：')[0]; if (!known.has(n)) { if (NPC_ART[n]) assert.ok(has(NPC_ART[n])); else noArt.add(n); } } };
const scene = (where, key) => { for (const lv of [1, 2, 3, 4]) { const k = sceneAt(key, lv); assert.ok(SCENES[k] && has(SCENES[k]), `${where}：背景 ${k}`); } };
assert.ok(EVENT_IDS.length >= 20, '至少二十件');
for (const id of EVENT_IDS) {
  const e = EVENTS[id]; const base = Math.max(...e.need.map(at)); scene(id, e.scene);
  assert.ok(e.title && e.cry && e.hook, `${id} 標題、小湘喊的話、卡片上的說明`); assert.ok(e.cry.length <= 16, `${id} 小湘頭上的泡泡放得下`); assert.ok(e.hook.length <= 60, `${id} 卡片說明別太長`);
  check(`${id} 卡片`, e.hook + e.cry, base); lines(id, e.lines, base);
  const picks = Object.entries(e.picks); assert.ok(picks.filter(([w]) => at(w) <= base).length >= 2, `${id} 一發生就要有兩個人能選`);
  for (const [w, p] of picks) { assert.ok(PEOPLE[w], `${id} 的 ${w}`); assert.ok(p.say && p.diary && p.lines.length >= 7, `${id}・${w} 至少七句`); const lim = Math.max(base, at(w)); check(`${id}・${w}`, p.say + p.diary, lim); lines(`${id}・${w}`, p.lines, lim); if (p.scene) scene(`${id}・${w}`, p.scene); }
}
for (const w of BROTHERS) { const s = BOND_SCENES[w]; assert.ok(s?.title && s.lines.length >= 10, `${w} 羈絆滿 100 的那天`); lines(`羈絆・${w}`, s.lines, at(w)); scene(`羈絆・${w}`, s.scene); assert.ok(s.lines.some((l) => l.startsWith(`${PEOPLE[w].name}：`))); }
// 沒有立繪、只出名字的路人：多一個先想要不要畫
assert.deepEqual([...noArt].sort(), ['推銷員', '隔壁太太', '房東', '老師', '同學', '老先生', '電話裡的小湘'].sort());

// ── 規則：抽事件 ──
const s = {}; assert.equal(daily.roll(s, T(9)), false, '前導還沒看不會有事');
xia.begin(s, T(9)); assert.ok(daily.roll(s, T(9), () => 0)); const first = s.xia.event.id;
assert.equal(daily.roll(s, T(20), () => 0.99), false, '一天只抽一次'); assert.equal(s.xia.event.id, first);
for (const id of EVENT_IDS) if (daily.canHappen(s.xia, id)) assert.deepEqual(EVENTS[id].need, ['du'], '只有大哥在家時，只會抽到只要大哥的');
assert.ok(EVENT_IDS.filter((id) => daily.canHappen(s.xia, id)).length >= 5, '第一章就有五件以上，不會一直重複');
assert.equal(daily.handle(s, 'nobody', T(10)), '這件事他幫不上忙。');
const later = Object.keys(EVENTS[first].picks).find((w) => !s.xia.people[w]); if (later) assert.match(daily.handle(s, later, T(10)), /還沒回家/);
// 出門打工的人不能處理，回來就可以
xia.dispatch(s, 'du', 'casino', T(10)); assert.match(daily.handle(s, 'du', T(11)), /還在外面打工/); assert.equal(daily.cannot(s.xia, 'du', T(11)), '出門中');
const b0 = s.xia.people.du.bond, e0 = s.xia.people.du.evil, x0 = s.xia.people.xiang.bond;
const r = daily.handle(s, 'du', T(14)); assert.equal(r.id, first); assert.equal(s.xia.people.du.bond, b0 + daily.HANDLE.bond); assert.equal(s.xia.people.du.evil, e0 - daily.HANDLE.evil); assert.equal(s.xia.people.xiang.bond, x0 + daily.HANDLE.xiang);
assert.equal(daily.handle(s, 'xiang', T(15)), '今天的事已經處理好了。'); assert.deepEqual(daily.seenEnds(s.xia, first), ['du']);
// 沒發生過的先來：五天抽到五件不一樣的；都發生過就挑還有結局沒看的，而且不跟昨天同一件
const days = [first]; for (let d = 25; d < 29; d++) { assert.ok(daily.roll(s, T(9, d), () => 0.5)); days.push(s.xia.event.id); daily.handle(s, 'du', T(20, d)); }
assert.equal(new Set(days).size, 5, days.join());
assert.ok(daily.roll(s, T(9, 29), () => 0)); assert.notEqual(s.xia.event.id, days[4]); assert.deepEqual(daily.seenEnds(s.xia, s.xia.event.id), ['du'], '換個人處理才有新的一篇');
assert.ok(typeof daily.handle(s, 'xiang', T(10, 29)) === 'object'); assert.equal(daily.seenEnds(s.xia, s.xia.event.id).length, 2);
assert.equal(xia.ensureXia(structuredClone(s)).event.pick, 'xiang', '存檔讀回來還在'); assert.equal(Object.keys(xia.ensureXia(structuredClone(s)).diary).length, 5);
// 事件的資金、家宅搬大以後公寓的事不再發生
const all = {}; xia.begin(all, T(9)); for (const c of CHAPTERS.slice(1)) { all.xia.fund = c.cost; for (const b of BROTHERS) if (all.xia.people[b]) all.xia.people[b].meals ||= 1; assert.ok(typeof xia.advance(all, T(9)) === 'object'); }
assert.equal(daily.canHappen(all.xia, 'landlord'), false, '搬到大房子就沒有房東了'); assert.equal(daily.canHappen(all.xia, 'fever'), true);
all.xia.event = { date: xia.dayOf(T(9)), id: 'rain', pick: null }; const f0 = all.xia.fund; assert.equal(daily.handle(all, 'xu', T(9)).fund, EVENTS.rain.picks.xu.fund); assert.equal(all.xia.fund, f0 + EVENTS.rain.picks.xu.fund);
// 一整年都抽得出來，全部結局都遇得到
for (let i = 0; i < 400; i++) { const now = new Date(2027, 0, 1 + i, 9); daily.roll(all, now, () => (i * 7 % 10) / 10); const id = all.xia.event.id; const w = Object.keys(EVENTS[id].picks).find((k) => !daily.seenEnds(all.xia, id).includes(k)) || Object.keys(EVENTS[id].picks)[0]; assert.ok(typeof daily.handle(all, w, now) === 'object', `${id} ${w}`); }
for (const id of EVENT_IDS) if (daily.canHappen(all.xia, id)) assert.equal(daily.seenEnds(all.xia, id).length, Object.keys(EVENTS[id].picks).length, `${EVENTS[id].title}的每個結局都遇得到`);
// 舊家回憶（湘 12/25：先搬家，日記停在 74／80）：舊公寓才有的事搬家後抽不到，在相簿補寫。補寫不給任何東西，補完整本 80 篇收得齊
const now = new Date(2028, 1, 10, 9), total = (x) => EVENT_IDS.reduce((n, id) => n + daily.seenEnds(x, id).length, 0); const old2 = EVENT_IDS.filter((id) => EVENTS[id].max);
assert.deepEqual(daily.memories(s.xia, now), [], '還沒搬家，沒有舊家回憶'); assert.equal(total(all.xia), daily.ENDINGS - old2.reduce((n, id) => n + Object.keys(EVENTS[id].picks).length, 0));
assert.deepEqual(daily.memories(all.xia, now).map((m) => m.id), old2); assert.equal(daily.houseOf(all.xia, old2[0]), 1, '背景還是舊公寓'); assert.equal(daily.houseOf(all.xia, 'rain'), 4);
{ // 搬家那天抽到的還沒處理：先在家宅處理（有羈絆），處理完剩下的才放進回憶
  const mv = structuredClone(all); mv.xia.event = { date: xia.dayOf(now), id: old2[0], pick: null }; assert.ok(!daily.memories(mv.xia, now).some((m) => m.id === old2[0])); assert.equal(typeof daily.recall(mv, old2[0], 'du', now), 'string');
  assert.equal(daily.handle(mv, 'du', now).bond, daily.HANDLE.bond); assert.ok(!daily.memories(mv.xia, now).find((m) => m.id === old2[0]).left.includes('du'));
}
const bare = (st) => { const { diary, ...rest } = structuredClone(st.xia); return { ...structuredClone(st), xia: rest }; }; const beforeRecall = bare(all);
assert.equal(typeof daily.recall(all, 'fever', 'du', now), 'string', '現在還會發生的事，不能用補的'); assert.equal(typeof daily.recall(all, old2[0], 'nobody', now), 'string');
for (const { id, left } of daily.memories(all.xia, now)) for (const w of left) { assert.deepEqual(daily.recall(all, id, w, now), { id, who: w }); assert.equal(typeof daily.recall(all, id, w, now), 'string', '同一篇只補一次'); }
assert.equal(total(all.xia), daily.ENDINGS, '日記收得齊'); assert.deepEqual(daily.memories(all.xia, now), [], '補完就收起來'); assert.deepEqual(bare(all), beforeRecall, '補寫不加羈絆、惡值、資金，也不送卡');
// 壞存檔不會炸
const bad = { xia: { chapter: 1, event: { date: 5 }, diary: { roach: 'x', cat: { nobody: 1, du: T(9).toISOString() } } } }; xia.ensureXia(bad); assert.deepEqual(bad.xia.event, { date: '', id: '', pick: null }); assert.deepEqual(Object.keys(bad.xia.diary), ['cat']);

// ── 規則：羈絆滿 100 送卡 ──
const c = { dex: {} }; const beg = xia.begin(c, T(9)); assert.deepEqual(beg.cards, ['xiang'], '小湘的卡前導看完就有'); assert.equal(c.dex['XS-001'].from, 'xia');
c.xia.people.du.bond = xia.BOND_CARD - 5; const dn = xia.dinner(c, [{ who: 'du' }], T(19)); assert.ok(c.xia.people.du.bond >= xia.BOND_CARD); assert.deepEqual(dn.cards, ['du']); assert.equal(c.dex['XS-002'].story.meals, 1);
assert.deepEqual(xia.dinner(c, [{ who: 'du' }], T(19, 25)).cards, [], '只送一次'); assert.ok(xia.bondFull(c.xia, 'du'));
const got = c.dex['XS-002'].at; xia.grantCards(c, T(9, 30)); assert.equal(c.dex['XS-002'].at, got, '已經有的不會蓋掉');
c.xia.people.du.bond = 40; assert.deepEqual(xia.grantCards(c, T(9)), []); assert.ok(c.dex['XS-002'], '卡不會收回');
const old = { dex: {}, xia: { chapter: 2, people: { xiang: { joined: 'x', bond: 3 }, du: { joined: 'x', bond: 130 }, cheng: { joined: 'x', bond: 20 } } } }; assert.deepEqual(xia.cardsDue(old).sort(), ['du', 'xiang'], '早就滿的，打開夏宅時補'); assert.deepEqual(xia.grantCards(old, T(9)).sort(), ['du', 'xiang']); assert.deepEqual(xia.cardsDue(old), []);
assert.match(xia.cardHow({ xia: old.xia }, 'XS-003'), /目前 20 \/ 100/); assert.match(xia.cardHow({}, 'XS-001'), /前導/); assert.equal(xia.cardHow({}, 'MO-001'), '');
const ev100 = { dex: {}, xia: { chapter: 1, people: { xiang: { joined: 'x' }, du: { joined: 'x', bond: 96 } }, event: { date: xia.dayOf(T(9)), id: 'roach', pick: null } } }; assert.deepEqual(daily.handle(ev100, 'du', T(9)).cards.sort(), ['du', 'xiang'], '家裡的事也會加滿');
console.log('xia-events ok');
