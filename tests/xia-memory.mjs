// 大哥的記憶修復：碎片一天最多兩包、三包才能拼、一段一段往下走、小豬最後才擺、存檔洗得乾淨、台詞和圖都接得到、正式服 1/17 00:00 才開
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import * as R from '../js/xia-memory-rules.js';
import { MEMORY_DU as D } from '../js/xia-memory-du.js';
import { memoryStory, memoryBg } from '../js/xia-theater.js';
import { epilogueFor, resolveBeats } from '../js/chapter-epilogue.js';
import { BROTHERS } from '../js/xia-data.js';
import * as xia from '../js/xia.js';
assert.deepEqual(D.items.map((i) => i.id), R.KEEPS); assert.equal(D.opens, R.OPENS);
let n = 0; const all = [...D.intro.acts, ...D.ending.acts, ...D.items.flatMap((i) => [...i.bits, ...i.acts])];
for (const a of all) { n += a.lines.length; for (const k of [a.scene, ...Object.values(a.then || {})]) assert.ok(existsSync(memoryBg(k)), `背景 ${k}`); for (const k of Object.keys(a.then || {})) assert.ok(a.lines[k], a.title); }
for (const i of D.items) { assert.equal(i.bits.length, R.PACKS); assert.ok(i.name && i.when && i.note && i.ask.length && i.after.length); }
assert.ok(n > 1000, `句數 ${n}`); assert.doesNotMatch(JSON.stringify(D), /熊貓|晒|undefined|德寶|測試服/);
// 三包：一天大哥打工一包、全家晚餐一包；同一天不能拿兩次
const x = { log: { d1: { du: ['casino'] }, d2: { cheng: ['books'] } }, dinner: { date: 'd1', ate: [...BROTHERS, 'xiang'] } }; const m = R.ensureMemory(null);
assert.equal(R.takePack(x, m, 'job', 'd1'), 0, '還沒看開場'); assert.equal(R.watched(m, D.intro.acts.length, D.intro.acts.length), ''); assert.equal(m.at, 'key');
assert.equal(R.takePack(x, m, 'job', 'd1'), 1); assert.equal(R.takePack(x, m, 'job', 'd1'), 0); assert.equal(R.solve(m), false); assert.equal(R.takePack(x, m, 'meal', 'd1'), 2); assert.equal(R.takePack(x, m, 'meal', 'd1'), 0);
assert.equal(R.takePack(x, m, 'job', 'd2'), 0, '大哥今天沒出門'); x.dinner = { date: 'd2', ate: BROTHERS.slice(1) }; assert.equal(R.takePack(x, m, 'meal', 'd2'), 0, '少一個人'); x.log.d3 = { du: ['gym'] }; assert.equal(R.takePack(x, m, 'job', 'd3'), 3); assert.equal(R.takePack(x, m, 'meal', 'd2'), 0);
assert.equal(R.canWatch(m), false); assert.ok(R.solve(m));
// 看到一半離開：從同一幕接；看完擺進房間、換下一樣
assert.equal(R.watched(m, 2, 6), ''); assert.equal(m.act, 2); assert.equal(R.watched(m, 1, 6), ''); assert.equal(m.act, 2); assert.equal(R.watched(m, 6, 6, 't'), 'key'); assert.deepEqual([m.at, m.act, m.packs, m.solved, m.hung], ['foil', 0, 0, false, { key: 't' }]);
for (const k of ['foil', 'promise', 'seat', 'pig']) { for (let i = 0; i < 3; i++) assert.ok(R.takePack(x, m, 'job', 'z', true)); assert.ok(R.solve(m)); assert.equal(R.watched(m, 9, 9, 't'), k === 'pig' ? '' : k); }
assert.equal(m.at, 'ending'); assert.ok(!m.hung.pig, '小豬要等尾聲'); assert.equal(R.watched(m, 3, 3, 't'), 'pig'); assert.equal(m.at, 'end'); assert.deepEqual(Object.keys(m.hung), R.KEEPS); assert.equal(R.watched(m, 9, 9), '');
assert.deepEqual(R.ensureMemory(JSON.parse(JSON.stringify(m))), m); assert.deepEqual(R.ensureMemory({ at: '哈', act: NaN, packs: 99, solved: 1, hung: { key: 1, foil: 'a', no: 'b' } }), { at: 'intro', act: 0, packs: 3, solved: true, job: '', meal: '', hung: { foil: 'a' } });
const st = { xia: { memory: { at: 'seat', act: 5, packs: 3, solved: true } } }; xia.ensureXia(st); xia.ensureXia(st); assert.equal(st.xia.memory.act, 5); const e = {}; xia.ensureXia(e); assert.ok(!('memory' in e.xia));
const before = Date.parse('2027-01-16T23:59:59+08:00'), open = Date.parse('2027-01-17T00:00:00+08:00'); assert.equal(R.memoryReady({ chapter: 7 }, before), false); assert.ok(R.memoryReady({ chapter: 7 }, open)); assert.equal(R.memoryReady({ chapter: 6 }, open), false);
assert.equal(xia.homeNow({ xia: { chapter: 7 } }, new Date(before)).memory, false); assert.equal(xia.homeNow({ xia: { chapter: 7 } }, new Date(open)).memory, true); assert.equal(xia.homeNow({ xia: { chapter: 7, memory: { at: 'key' } } }, new Date(open)).memory, false); globalThis.__SIANG_TEST__ = true; assert.ok(R.memoryReady({ chapter: 7 }));
// 劇場：每一段都演得出來；onAct 照幕數走，演到最後一句才算看完；包廂和大哥的兩套立繪接對
for (const [t, acts] of [['intro', D.intro.acts], ...D.items.map((i) => [i.id, i.acts]), ['ending', D.ending.acts]]) for (const from of [0, acts.length - 1]) {
  const got = []; const ep = epilogueFor(memoryStory({ title: t, sub: 's', acts, from, noChair: (k) => t === 'seat' && k < 7, onAct: (k) => got.push(k) })); const b = resolveBeats(ep); assert.equal(b.filter((v) => v.kind === 'card').length, acts.length - from); b.forEach((_, i) => ep.onBeat(i));
  assert.deepEqual(got, Array.from({ length: acts.length - from + 1 }, (_, i) => from + i));
  if (t === 'seat' && !from) { const s = JSON.stringify(b); assert.match(s, /xiaG_du2/); assert.match(s, /xiaG_du"/); assert.match(s, /xiaM:suite/); } }
console.log('xia-memory ok', n, '句');
