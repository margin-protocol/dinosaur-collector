// 權衡之書《千金之重》規則（湘 12/1，皮寶第一版）：調查花時間、顧問專屬調查、解鎖方案、看見延遲後果、抵達時發生、旗標、回音、
// 提早退場、E12 入口、E13 只敘事、UR、收藏；最後把 35 種顧問組合的所有走法跑一遍，確認八頁都翻得到
import assert from 'node:assert/strict';
import * as qh from '../js/qh.js';
import { EVENTS, ADVISORS, ADVISOR_ORDER, ROUTE, ENDS, END_ORDER } from '../js/qh-data.js';

assert.equal(qh.newRun(['wen', 'xu']), null, '要剛好三位');
const r = qh.newRun(['wen', 'xu', 'jian']);
assert.deepEqual(r.meters, { fund: 80, trust: 65, share: 75, rep: 70, family: 60 });
qh.begin(r); assert.equal(r.at, 'E02'); assert.equal(r.time, 3);
assert.ok(!qh.looksOf(r).some((l) => l.by && !r.team.includes(l.by)));
assert.deepEqual(qh.optionsOf(r).map((o) => o.key), ['A', 'B']); assert.equal(qh.hiddenOptions(r), 1);
qh.look(r, 'union'); qh.look(r, 'risk'); qh.look(r, 'photo');
assert.equal(r.time, 0); assert.equal(r.full, 1, '用完三小時＝完整調查');
assert.equal(qh.look(r, 'books'), null);
assert.deepEqual(qh.optionsOf(r).find((o) => o.key === 'A').seen.map((x) => x.key), ['a-skill', 'a-town']);
qh.decide(r, 'C');
assert.equal(qh.toLetter(r).from, '包裝線的阿芳');
qh.advance(r); assert.equal(r.at, 'E04'); assert.equal(r.step, 'event');
assert.ok(!r.flags.includes('e02-negotiate'), '旗標在後果發生時才寫入');
// 一路走到 E09：E02 的後果在這裡發生、回音出現、D 方案要旗標＋調查 town
for (const at of ['E04', 'E05', 'E06']) { assert.equal(r.at, at); qh.decide(r, 'A'); qh.toLetter(r); qh.advance(r); }
assert.equal(r.at, 'E09');
assert.deepEqual(r.arrive.map((a) => a.key).sort(), ['b-contract', 'c-income'].filter((k) => r.arrive.some((a) => a.key === k)).sort());
assert.ok(r.flags.includes('e02-negotiate'));
assert.deepEqual(qh.echoesOf(r).map((e) => e.flag), ['e02-negotiate']);
assert.ok(!qh.optionsOf(r).some((o) => o.key === 'D'));
qh.look(r, 'town'); assert.ok(qh.optionsOf(r).some((o) => o.key === 'D'));
// E12 進場時拿到 UR；選 A＝END01，不改數值
const s = JSON.parse(JSON.stringify(r));
qh.decide(s, 'A'); qh.toLetter(s); qh.advance(s); assert.equal(s.at, 'E11'); qh.decide(s, 'A'); qh.toLetter(s); qh.advance(s);
assert.equal(s.at, 'E12'); assert.equal(s.ur, true);
const before = { ...s.meters }; qh.decide(s, 'A'); assert.deepEqual(s.meters, before); assert.equal(s.end, 'END01');
qh.toLetter(s); qh.advance(s); assert.equal(s.step, 'end');
assert.ok(s.e13.some((x) => x.text.includes('小鎮逐漸縮小')), 'E09 A 的後果排到 E13');
assert.equal(s.later.length, 0);
const st = { qh: { run: s } }; const out = qh.finishRun(st);
assert.deepEqual([out.end, out.first, out.ur], ['END01', true, true]); assert.ok(st.qh.letters.E12A && st.qh.ends.END01 && st.qh.ur);
// 提早退場：資金歸零 → END02（同時歸零先算 END02），不送 UR，中途後果不執行、E13 的照樣揭露
const e = qh.newRun(['wen', 'xu', 'jian']); qh.begin(e); qh.decide(e, 'A'); e.meters.fund = 1; e.meters.share = 1;
qh.toLetter(e); qh.advance(e); qh.decide(e, 'B'); assert.equal(e.early, 'END02'); assert.equal(e.end, 'END02');
qh.toLetter(e); qh.advance(e); assert.equal(e.step, 'end'); assert.equal(e.ur, false);
assert.deepEqual(e.e13.map((x) => x.from), ['E02']);
// END04 第 4 行條件式替換
const f = qh.newRun(['wen', 'xu', 'jian']); f.end = 'END04'; f.flags = ['e05-audit'];
assert.equal(qh.nowLines(f)[3], ENDS.END04.swap.text);

// 資料檢查
for (const at of ROUTE) {
  const ev = EVENTS[at]; const keys = new Set(Object.values(ev.options).flatMap((o) => (o.later || []).map((l) => l.key)));
  for (const l of ev.look) { if (l.by) assert.ok(ADVISORS[l.by], `${at} ${l.key}`); if (l.reveal) assert.ok(keys.has(l.reveal), `${at} ${l.key} reveal ${l.reveal}`); }
  for (const [k, o] of Object.entries(ev.options)) {
    if (o.need?.look) { const l = ev.look.find((x) => x.key === o.need.look); assert.ok(l && !l.by, `${at} ${k} 要的調查人人都能做`); }
    assert.ok(o.letter, `${at} ${k} 來信`);
    for (const l of o.later || []) assert.ok(l.at === 'E13' || ROUTE.indexOf(l.at) > ROUTE.indexOf(at), `${at} ${k} ${l.key} 排在之後`);
    if (ev.final) assert.ok(ENDS[o.end] && !o.fx, `${at} ${k} 終局入口`);
  }
}

// 路線檢查：每種顧問組合、每個事件的每個方案（要調查的就先查；能查滿三小時就分查滿／不查滿）跑一遍
const combos = []; for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) for (let c = b + 1; c < 7; c++) combos.push([ADVISOR_ORDER[a], ADVISOR_ORDER[b], ADVISOR_ORDER[c]]);
const clone = (x) => JSON.parse(JSON.stringify(x));
const short = [];
for (const team of combos) {
  const reach = new Set(); const seen = new Set();
  const walk = (run) => {
    const id = `${run.at}|${run.step}|${run.end}|${Object.values(run.meters)}|${run.flags.sort()}|${run.full}|${run.later.map((l) => l.key + l.from)}`;
    if (seen.has(id)) return; seen.add(id);
    if (run.step === 'end') { reach.add(run.end); return; }
    const looks = qh.looksOf(run); const ev = EVENTS[run.at];
    for (const [k, o] of Object.entries(ev.options)) {
      for (const full of looks.length >= 3 ? [false, true] : [false]) {
        const x = clone(run); if (o.need?.look) qh.look(x, o.need.look);
        if (full) for (const l of qh.looksOf(x)) if (x.time > 0) qh.look(x, l.key);
        if (!qh.optionsOf(x).some((y) => y.key === k)) continue;
        qh.decide(x, k); qh.toLetter(x); qh.advance(x); walk(x);
      }
    }
  };
  const r0 = qh.newRun(team); qh.begin(r0); walk(r0);
  const miss = END_ORDER.filter((k) => !reach.has(k)); if (miss.length) short.push(`${team.join('+')}：${miss.join('、')}`);
}
if (short.length) console.log('翻不到的終局：\n' + short.join('\n'));
assert.equal(short.length, 0, '每種顧問組合都要翻得到八頁');
console.log('qh-rules ok（35 種顧問組合都翻得到八頁）');
