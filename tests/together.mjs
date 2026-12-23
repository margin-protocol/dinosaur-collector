// 居民記得你（健檢 E9，湘 12/23）：記什麼、隔天提哪一件、同一件只提一次、台詞的寫法
import assert from 'node:assert/strict';
import { CHARACTERS } from '../js/eggs.js';
import { PLACES } from '../js/errands.js';
import { QUIZZES } from '../js/wishes.js';
import { GAIN } from '../js/affection.js';
import { ADVISOR_ORDER } from '../js/qh-data.js';
import { SIANG, PEOPLE, PLAIN, WALK_HOME, AFTER_WORK } from '../js/together-lines.js';
import { BOOKS, SINCE, ensureTogether, noteTogether, bookTogether, tripEntry, pickRecall, markRecalled, relayLine, speakerOf, togetherRows, walkHome } from '../js/together.js';

// ── 台詞：每種事、每個地點、每一題的兩個答案都有話說
const flat = (x) => (typeof x === 'string' ? [x] : Object.values(x).flatMap(flat));
for (const place of Object.keys(PLACES)) assert.ok(SIANG.trip[place]?.length, `小湘沒有寫去「${PLACES[place].name}」的話`);
assert.equal(SIANG.quiz.length, QUIZZES.length, '小恐龍的問題有增減，together-lines.js 的 quiz 要一起改');
for (const [i, pair] of SIANG.quiz.entries()) assert.equal(pair.filter(Boolean).length, 2, `第 ${i + 1} 題兩個答案都要有話說`);
for (const [who, set] of [['小湘', SIANG], ...Object.entries(PEOPLE), ['其他人', PLAIN]]) {
  for (const k of ['trip', 'win', 'photo', 'book', 'quiz']) assert.ok(flat(set[k]).length, `${who}少了 ${k}`);
  if (!Array.isArray(set.book)) assert.deepEqual(Object.keys(set.book).sort(), ['dice', 'tide'], `${who}的副本：《千金之重》只有七位顧問會去，其他兩本都要寫`);
}
for (const [who, set] of Object.entries(PEOPLE)) assert.ok(set.home, `${who}沒有回家路上那句`);
assert.deepEqual(Object.keys(AFTER_WORK).sort(), [...ADVISOR_ORDER].sort(), '七位顧問各一句');
const all = [SIANG, PEOPLE, PLAIN, WALK_HOME, AFTER_WORK].flatMap(flat);
assert.equal(new Set(all).size, all.length, '有重複的句子');
for (const line of all) {
  assert.doesNotMatch(line, /好久沒|怎麼沒來|等你(好|很)久|一直在等/, `不寫讓人有壓力的話：${line}`);
  assert.doesNotMatch(line, /不是.{1,12}而是|晒|熊貓|→|——/, line);
  assert.ok((line.match(/\{\w+\}/g) || []).every((x) => ['{w}', '{place}', '{enemy}', '{book}', '{a}'].includes(x)), `認不得的空格：${line}`);
  assert.ok(line.length <= 44, `太長，泡泡放不下：${line}`);
}
for (const line of [...flat({ ...PLAIN }), ...WALK_HOME.plain]) assert.ok(!line.includes('我'), `其他人共用的句子不能出現「我」：${line}`);
for (const set of [SIANG, ...Object.values(PEOPLE), PLAIN]) for (const k of ['trip', 'win', 'photo', 'book', 'quiz']) for (const line of flat(set[k])) assert.ok(line.includes('{w}'), `要講是哪一天：${line}`);

// ── 誰用什麼口氣：雙人卡、ㄊㄧ 用中性句；七位不管在哪個世界都是自己；橘貓不說話
assert.equal(speakerOf('001'), 'siang'); assert.equal(speakerOf('MO-012'), 'plain'); assert.equal(speakerOf('120'), 'plain'); assert.equal(speakerOf('NL-016'), null);
for (const no of ['MO-001', 'CH-001', 'DI-002', 'OC-002', 'SX-005']) assert.equal(speakerOf(no), '聞止水', no);

const fresh = (nos = ['001', '003', 'MO-001', 'NL-016'], met = '2026-12-23T04:00:00Z') => ({ energy: 0, fossils: 0, affection: {}, errands: { album: [] }, dex: Object.fromEntries(nos.map((no) => [no, { at: met }])) });
const done = (n) => `2026-12-${n}`;

// ── 記一件事：每種只留第一次，問答留最近兩題；沒收集的不記
{
  const s = fresh(); ensureTogether(s); assert.deepEqual(s.together, {});
  noteTogether(s, ['001', '999', '002'], tripEntry({ place: 'conv', line: '買了布丁。' }, done(23)), done(23));
  noteTogether(s, ['001'], tripEntry({ place: 'park', line: '看到鴿子。' }, done(24)), done(24));
  assert.deepEqual(Object.keys(s.together), ['001']); assert.equal(s.together['001'].length, 1); assert.equal(s.together['001'][0].d, 'conv', '居民頁留第一次');
  assert.deepEqual(s.recall.next, [{ no: '001', k: 'trip', at: done(24), d: 'park' }], '首頁提的是最近一次');
  for (const [d, q] of [[24, '0:0'], [25, '1:1'], [26, '3:1']]) noteTogether(s, ['001'], { k: 'quiz', d: q }, done(d));
  noteTogether(s, ['001'], { k: 'quiz', d: '3:0' }, done(27)); // 同一題改了答案：留新的
  assert.deepEqual(s.together['001'].filter((e) => e.k === 'quiz').map((e) => e.d), ['1:1', '3:0']);
  const rows = togetherRows(s, '001');
  assert.deepEqual(rows.map((r) => [r.date, r.title, r.what]), [['12/23', '第一次出門', '便利商店'], ['12/25', '你跟小恐龍說', `「${QUIZZES[1][2]}」`], ['12/27', '你跟小恐龍說', `「${QUIZZES[3][1]}」`]]);
  assert.equal(rows[0].detail, '買了布丁。'); assert.equal(rows[1].detail, QUIZZES[1][0]);
  noteTogether(s, ['001'], tripEntry({ place: 'park', story: { title: '傘下' }, line: 'x' }, done(28)), done(28)); assert.equal(tripEntry({ place: 'park', story: { title: '傘下' } }, done(28)).t, '路上的故事《傘下》');
}
// ── 開始記以前就認識的居民：不寫「第一次」
{
  const s = fresh(['001'], '2026-11-20T04:00:00Z'); noteTogether(s, ['001'], { k: 'win', d: '焦糖大王' }, SINCE);
  assert.deepEqual(togetherRows(s, '001').map((r) => [r.title, r.what]), [['一起打贏', '焦糖大王']]);
}
// ── 舊存檔：旅行相簿和合照日期補進來，重開幾次都一樣
{
  const s = fresh(['001', '003'], '2026-11-20T04:00:00Z'); s.affection = { '003': { pts: 3, photo: '2026-12-20' } };
  s.errands.album = [{ at: '2026-12-21T04:00:00Z', place: 'park', nos: ['001'], line: '第二趟' }, { at: '2026-12-10T04:00:00Z', place: 'conv', nos: ['001', '003', '404'], line: '第一趟' }];
  ensureTogether(s); assert.equal(s.together['001'][0].t, '第一趟', '從最舊的開始補'); assert.deepEqual(s.together['003'].map((e) => e.k), ['trip', 'photo']); assert.equal(s.together['404'], undefined);
  const once = JSON.stringify([s.together, s.recall]); ensureTogether(s); assert.equal(JSON.stringify([s.together, s.recall]), once);
  const hit = pickRecall(s, ['001'], '2026-12-23', () => 0); assert.equal(hit.no, '001'); assert.equal(hit.d, 'park'); assert.match(hit.text, /^前天去公園/);
}
// ── 壞掉的存檔不會讓遊戲開不起來
for (const bad of [{ together: [], recall: 3 }, { together: { '001': 'x', '404': [{}] }, recall: { next: [null, { no: '001' }], said: 'x', last: 9 } }]) { const s = { ...fresh(), ...bad }; ensureTogether(s); assert.deepEqual(s.together, {}); assert.deepEqual(s.recall, { last: '', next: [], said: [] }); }

// ── 首頁提起：當天不提、隔天提、同一件只提一次、三天最多一次、太久的不提
{
  const s = fresh(); noteTogether(s, ['001'], { k: 'trip', d: 'conv' }, done(23)); noteTogether(s, ['003'], { k: 'photo' }, done(23)); noteTogether(s, ['003'], { k: 'win', d: '黏黏果凍王' }, done(24));
  assert.equal(pickRecall(s, ['001', '003'], done(23)), null, '當天不提');
  let hit = pickRecall(s, ['001'], done(24)); assert.equal(hit.no, '001', '在首頁的先說'); assert.equal(hit.relay, false); assert.match(hit.text, /^昨天/); assert.ok(!/[{}]/.test(hit.text));
  assert.equal(pickRecall(s, ['MO-001'], done(24)).relay, true, '都不在首頁就請小恐龍轉達');
  markRecalled(s, hit, done(24)); assert.equal(s.recall.last, done(24));
  for (const d of [24, 25, 26]) assert.equal(pickRecall(s, ['001', '003'], done(d)), null, `${d} 號：三天最多一次`);
  hit = pickRecall(s, ['001', '003'], done(27)); assert.equal(hit.no, '003'); assert.equal(hit.k, 'win', '先提最近的'); assert.match(hit.text, /黏黏果凍王/); markRecalled(s, hit, done(27));
  assert.equal(pickRecall(s, ['001', '003'], '2027-01-05'), null, '太久以前的不提'); assert.ok(!s.recall.next.some((e) => e.k === 'win' || e.no === '001'), '提過的不會再提');
}
// ── 同一種事再做一次：換一句沒講過的
{
  const s = fresh(); const heard = [];
  for (const d of [10, 14, 18, 22]) { noteTogether(s, ['001'], { k: 'win', d: '焦糖大王' }, done(d)); const hit = pickRecall(s, ['001'], done(d + 1), () => 0); heard.push(hit.key); markRecalled(s, hit, done(d + 1)); }
  assert.equal(new Set(heard).size, SIANG.win.length, '四次四句都不一樣');
}
// ── 墨痕江湖說「昨日」；橘貓不說話；小恐龍轉達時引號不打架
{
  const s = fresh(); noteTogether(s, ['MO-001'], { k: 'win', d: '焦糖大王' }, done(23)); assert.match(pickRecall(s, ['MO-001'], done(24)).text, /昨日/);
  const cat = fresh(['NL-016']); noteTogether(cat, ['NL-016'], { k: 'photo' }, done(23)); assert.equal(pickRecall(cat, ['NL-016'], done(24)), null); assert.equal(togetherRows(cat, 'NL-016').length, 1, '居民頁照樣記');
  assert.equal(relayLine('聞止水', '昨日你說「貓」。'), '聞止水要我跟你說：「昨日你說『貓』。」');
}
// ── 副本同行：好感比照出門一趟，每位每天一次；沒收集的不算
{
  assert.equal(GAIN.book, GAIN.errand); const s = fresh();
  assert.deepEqual(bookTogether(s, ['001', 'MO-001', '002'], 'dice', done(23)).map((x) => [x.no, x.added]), [['001', GAIN.book], ['MO-001', GAIN.book]]);
  assert.deepEqual(bookTogether(s, ['001'], 'tide', done(23)).map((x) => x.added), [0], '同一天只加一次'); assert.equal(bookTogether(s, ['001'], 'tide', done(24))[0].added, GAIN.book);
  assert.deepEqual(togetherRows(s, '001').map((r) => r.what), [BOOKS.dice]);
}
// ── 回家的路上：三位三句不重複
for (let i = 0; i < 30; i++) for (const team of [['001', '002', '003'], ['MO-001', 'DI-002', 'CH-001'], ['120', '132', 'MO-012'], ['NL-016', '001', 'MO-008']]) {
  const said = walkHome(team); assert.equal(said.length, 3, team.join()); assert.equal(new Set(said.map((x) => x.text)).size, 3, team.join());
}
assert.match(walkHome(['NL-016'])[0].text, /^（/);
// ── 每一位都找得到話（橘貓除外）
for (const no of Object.keys(CHARACTERS)) if (no !== 'NL-016') for (const [k, d] of [['trip', 'mountain'], ['win', '焦糖大王'], ['photo', ''], ['book', 'tide'], ['quiz', '19:1']]) {
  const s = fresh([no]); noteTogether(s, [no], { k, d }, done(23)); const hit = pickRecall(s, [no], done(24)); assert.ok(hit?.text && !/[{}]|undefined/.test(hit.text), `${no} ${k}：${hit?.text}`); assert.ok(hit.text.length <= 52, `${no} ${hit.text}`);
}
console.log(`together: ${all.length} 句，規則都對`);
