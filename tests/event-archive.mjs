// 故事檔案館「活動」的規則：看過的才讀得到、沒看過的不露標題、隱藏劇情看過才出現、撤下的照樣在
import assert from 'node:assert/strict';
globalThis.localStorage ||= { getItem: () => null, setItem() {}, removeItem() {} };
const { eventArchive } = await import('../js/archive.js');
const { EVENT_DEFS, stageOrder } = await import('../js/events.js');
const { epilogueFor } = await import('../js/chapter-epilogue.js');
const { buildStories } = await import('../js/event-theater.js'); const { buildNlStories } = await import('../js/event-nl-theater.js'); buildStories(); buildNlStories('');
const has = (id) => Boolean(epilogueFor(id)); const at = '2026-12-05T12:00:00.000Z'; const mo = EVENT_DEFS.mo;
const now = Date.parse('2026-12-23T12:00:00+08:00'), after = Date.parse('2027-01-05T12:00:00+08:00');
const prog = (id, n, ks = 0) => ({ stages: Object.fromEntries(stageOrder(EVENT_DEFS[id]).slice(0, n).map((k) => [k, { stars: 3, best: 1, clears: 1, tries: 1 }])), story: {}, keepsakes: Object.fromEntries(EVENT_DEFS[id].keepsakes.list.slice(0, ks).map((k) => [k.id, at])) });
const see = (state, ms = now) => eventArchive(state, ms, has); const book = (r, id) => r.books.find((b) => b.id === id);

// 沒參加過：撤下的不列（不會冒出沒看過的名字），正開著的只說一聲
{ const r = see({}); assert.deepEqual(r.books, []); assert.deepEqual(r.waiting.map((x) => x.id), ['nl']); assert.equal(r.read, 0); assert.equal(r.total, 20); }
{ const r = see({}, after); assert.deepEqual([r.books.length, r.waiting.length, r.total], [0, 0, 0]); }

// 全看完：十關 20 段＋信物 5＋收齊 1＋茶肆 2；每一段都真的有劇場
{ const r = see({ events: { mo: prog('mo', 10, 5), nl: prog('nl', 5) }, studioJh: { seen: { opening: at, merge: at } } }); const b = book(r, 'mo');
  assert.deepEqual([b.read, b.total, b.over, b.name, b.title], [28, 28, true, '墨痕江湖', '十萬兩紅妝']); assert.deepEqual(b.hidden.map((h) => h.title), ['江湖開業第一日', '不祥的金光']);
  assert.deepEqual(b.phases.map((ph) => ph.chapters.length), [5, 5]); assert.equal(b.parts.length, 20); assert.ok(b.parts.every((x) => x.open && has(x.id)));
  assert.ok([...b.keepsakes.list.map((k) => k.play), b.keepsakes.complete, ...b.hidden.map((h) => h.play)].every((id) => id && has(id)));
  assert.deepEqual(r.books.map((x) => x.id), ['mo', 'nl'], '已經結束的放前面'); assert.deepEqual(r.over, ['墨痕江湖']); assert.deepEqual([r.read, r.total], [38, 48]); }

// 看到一半：沒打到的不露標題，信物只列拿到的，沒看過的隱藏劇情連有這回事都不提
{ const p = prog('mo', 6, 2); p.story['mo-07:before'] = at; const b = book(see({ events: { mo: p } }), 'mo'); const flat = b.phases.flatMap((ph) => ph.chapters);
  assert.deepEqual([b.read, b.total], [6 * 2 + 1 + 2, 26]); assert.equal(flat[6].title, '子夜鬼市', '看過開打前就有標題'); assert.equal(flat[6].after, false);
  assert.deepEqual(flat.slice(7).map((c) => c.title), [null, null, null]); assert.equal(b.keepsakes.list.length, 2); assert.equal(b.keepsakes.complete, null); assert.deepEqual(b.hidden, []); }

// 活動照日期收起來：冬日奇譚 1/4 封存之後自己變成結束的那一本，不用撤下也讀得到
{ const s = { events: { nl: prog('nl', 3) } }; assert.equal(book(see(s), 'nl').over, false); const b = book(see(s, after), 'nl'); assert.equal(b.over, true); assert.deepEqual([b.read, b.total], [6, 20]); }
console.log('event archive rules: read-only list, no spoilers, retired and archived events, hidden stories PASS');
