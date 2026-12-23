// 存檔裡的網頁標籤（12/23 資安健檢）：js/save-clean.js 要在進遊戲前把標籤變成普通文字；
// 湘的信、委託和玩家寫的字照原樣留著；正常存檔一個字都不能動。
import assert from 'node:assert/strict';

const mem = new Map();
globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
const { parseSave } = await import('../js/save-clean.js');
const { checkSaveText, loadState } = await import('../js/state.js');
const { testSeed } = await import('../js/test-server.js');
const { hydrateProgression } = await import('../js/progression.js');

const EVIL = '"><img src=x onerror=alert(1)>\'`&';
const FREE = ['letters', 'missions', 'memories'];
const strings = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { out.push(k); strings(x, out); } return out; };
const MARKUP = /[<>"'`&]/;

// 1. 正常存檔（測試服那份全滿的）讀進來一模一樣
const seed = hydrateProgression(testSeed({ seenIntro: true, egg: { id: 'origin', warmth: 0, since: '2026-12-23T00:00:00.000Z' }, dex: {}, energy: 0, fossils: 0, hatched: 0, wishes: null }));
const text = JSON.stringify(seed);
assert.ok(text.length > 20000, '要拿夠大的存檔來比');
assert.deepEqual(parseSave(text), JSON.parse(text));
assert.deepEqual(strings(Object.fromEntries(Object.entries(seed).filter(([k]) => !FREE.includes(k)))).filter((s) => MARKUP.test(s)), [], '遊戲自己存的東西用不到這些符號；新系統存了的話會被換成全形，改用別的寫法或加進 FREE_TEXT');

// 2. 每一個值都換成標籤：進遊戲後一個都不剩
const poison = (v) => (typeof v === 'string' || typeof v === 'number' ? EVIL : Array.isArray(v) ? v.map(poison) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, poison(x)])) : v);
const bad = poison(JSON.parse(text)); bad[EVIL] = { [EVIL]: [EVIL] };
for (const raw of [JSON.stringify(bad), JSON.stringify(bad).replaceAll('<', '\\u003c').replaceAll('>', '\\u003E')]) { // 第二種：用編碼藏起來
  const out = parseSave(raw);
  for (const k of FREE) delete out[k];
  assert.deepEqual(strings(out).filter((s) => MARKUP.test(s)), []);
  assert.equal(out.energy, '＂＞＜img src=x onerror=alert(1)＞＇｀＆', '變成普通文字，不是整段消失');
}
// 3. 湘的信、委託批註、玩家寫的字：照原樣
const words = { letters: { mail: [{ id: 'a', title: 'A&B <3', body: "It's \"ok\"" }] }, missions: { list: [{ id: 'm', title: "媽媽's" }] }, memories: [{ id: 'p', text: '1 < 2 && 3 > 2' }] };
assert.deepEqual(parseSave(JSON.stringify({ ...words, dex: { "0'1": '<b>' } })), { ...words, dex: { '0＇1': '＜b＞' } });
// 4. 不會動到其他物件的原型
const proto = parseSave('{"__proto__":{"polluted":1},"dex":{"__proto__":{"polluted":1},"001":{"at":"x"}}}');
assert.equal({}.polluted, undefined); assert.equal(proto.polluted, undefined); assert.equal(proto.dex.polluted, undefined); assert.deepEqual(Object.keys(proto.dex), ['001']);
// 5. 還原前的檢查和開遊戲讀檔都走這一關
const one = JSON.stringify({ ...JSON.parse(text), dice: { run: { at: 'E01', team: [], clues: [], items: [], flags: [], candles: EVIL } } });
const state = checkSaveText(one); assert.ok(state.ok); assert.doesNotMatch(JSON.stringify(state.state.dice), /<img/);
mem.set('siang-collector:v1', one); assert.doesNotMatch(JSON.stringify(loadState().dice), /<img/);
assert.equal(checkSaveText('{"dex":').ok, false, '壞掉的 JSON 還是讀不懂');
console.log('save markup: normal save untouched, every field neutralised, letters kept, no prototype tricks, load + restore covered PASS');
