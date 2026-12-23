// node tests/audit-p3.mjs — Phase II 稽核（12/23）的 17 個小錯，規則的部分。畫面的部分在 audit-p3.cjs，第五章插畫在 cg-gallery.cjs
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = false;
const { EGGS, CHARACTERS, eggDef, isRandomEgg, rollFor } = await import('../js/eggs.js');
const dice = await import('../js/dice.js');
const { ENCOUNTERS, PAGE_EXTRA, DAILY } = await import('../js/dice-data.js');
const { pageStory } = await import('../js/dice-theater.js');
const { EPILOGUES } = await import('../js/chapter-epilogue.js');
const qh = await import('../js/qh.js');
const { METER_ORDER } = await import('../js/qh-data.js');
const { SAID, RES_TIERS, resTier } = await import('../js/tide-data.js');
const xia = await import('../js/xia.js');
const { DECOR } = await import('../js/xia-data.js');

// 18 打中過又失手：牠帶傷逃走，不熄燭火，也不寫成「亡者替身」
{
  const at = Object.keys(ENCOUNTERS).find((id) => dice.foeHits(id) === 3 && ENCOUNTERS[id].options.some((o) => o.hit)); const opt = ENCOUNTERS[at].options.findIndex((o) => o.hit);
  const run = { ...dice.newRun(['001', '002', '003']), at, stop: null };
  assert.ok(dice.choose(run, opt, CHARACTERS, () => 17 / 20).partial); dice.again(run); const candles = run.candles;
  const p = dice.choose(run, opt, CHARACTERS, () => 0.1); assert.equal(p.ok, false); assert.ok(p.fled); assert.equal(run.candles, candles);
  assert.ok(!(p.log || []).some(([k]) => k === 'ward'), '沒有死靈法師，也沒人用過亡者替身');
}
// 20 「撬開一個寶箱」：動手撬才算，走進去不碰它不算；改版前開始的那趟照舊
{
  const goal = DAILY.find((g) => g.id === 'chest'); const run = { ...dice.newRun(['001', '002', '003']), rooms: ['chest'], room: { kind: 'chest' }, stop: { kind: 'room', room: 'chest' } };
  assert.equal(dice.dailyMet(goal, run, CHARACTERS), false); assert.equal(dice.dailyMet(goal, { ...run, chest: 1 }, CHARACTERS), true, '沒撬開也算');
  const { chest, ...old } = run; assert.equal(dice.dailyMet(goal, old, CHARACTERS), true); assert.equal(chest, 0);
}
// 21 小龍蛋補發過的記號留得住；26 重看書頁時，那趟記下的事多出來的台詞還在
{
  const x = PAGE_EXTRA[0]; const s = { dice: { pages: {}, runs: 0, team: [], hatchFix: 123, pageFlags: { [x.page]: [x.flag, '沒有這件事'], nope: ['a'] } } };
  const d = dice.ensureDice(JSON.parse(JSON.stringify(s))); assert.equal(d.hatchFix, 123); assert.deepEqual(d.pageFlags, { [x.page]: [x.flag] });
  const s2 = { fossils: 0, gifts: { eggs: [] }, dice: { pages: {}, runs: 0, team: [], run: { ...dice.newRun(['001', '002', '003']), end: x.page, flags: [x.flag] } } };
  assert.equal(dice.finishRun(s2, () => 0.9, Date.parse('2026-12-23T12:00:00+08:00'), CHARACTERS).page, x.page); assert.deepEqual(s2.dice.pageFlags, { [x.page]: [x.flag] });
  const told = (flags) => JSON.stringify(EPILOGUES[pageStory(x.page, ['001', '002', '003'], flags)]).includes('她還記得你們'); assert.equal(told(s2.dice.pageFlags[x.page]), true, '重看時那一句還在'); assert.equal(told([]), false);
}
// 22 權衡：只有兩項掉到 0 會提早結束，畫面寫的跟規則一樣（文字在 audit-p3.cjs）
{
  const early = METER_ORDER.filter((k) => { const run = qh.newRun(['wen', 'xu', 'jian']); run.meters[k] = 0; qh.begin(run); return run.early; });
  assert.deepEqual(early.sort(), ['fund', 'share']);
}
// 23 共振分級：同一組文字從 0 接到滿、不重疊不漏；第五章起低的那幾級看得到（切點跟著長大）
{
  assert.deepEqual(RES_TIERS, [0, 60, 80]); assert.deepEqual([0, 59, 60, 79, 80, 100].map(resTier), [0, 0, 1, 1, 2, 2]);
  let groups = 0;
  for (const n of ['05', '07', '08', '09', '10']) {
    const ch = (await import(`../js/tide-ch${n}.js`)).default;
    const walk = (x, where) => {
      if (!x || typeof x !== 'object') return;
      if (Array.isArray(x)) {
        const tiers = x.map((y) => y?.if).filter((c) => c?.stat === 'res').map((c) => (c.op === 'in' ? c.v : c.op === '>=' ? [c.v, 100] : null));
        if (tiers.length > 1 && tiers.every(Boolean) && tiers[0][0] === 0) {
          const uniq = [...new Map(tiers.map((t) => [t.join(), t])).values()].sort((a, b) => a[0] - b[0]);
          if (uniq.at(-1)[1] >= 100) { groups++; uniq.forEach((t, i) => { if (i) assert.equal(t[0], uniq[i - 1][1] + 1, `CH${n} ${where} 接得起來`); assert.ok(t[0] <= t[1]); }); assert.ok(uniq[0][1] >= 44, `CH${n} ${where} 低共振看得到`); }
        }
      }
      for (const [k, v] of Object.entries(x)) walk(v, Array.isArray(x) && v?.id ? v.id : where || k);
    };
    walk(ch.scenes, '');
  }
  assert.ok(groups >= 9, `查到 ${groups} 組`);
}
// 24 證詞簿：劇本會記下的每一句證詞都有內容，沒有多寫的
{
  const said = new Set();
  for (const n of ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10']) { const s = JSON.stringify((await import(`../js/tide-ch${n}.js`)).default); for (const m of s.matchAll(/"said":"([^"]+)","who":"([^"]+)"/g)) said.add(`${m[1]}｜${m[2]}`); }
  assert.deepEqual([...said].sort(), Object.entries(SAID).flatMap(([k, x]) => Object.keys(x.by).map((who) => `${k}｜${who}`)).sort());
}
// 27 夏宅：每件「羈絆 +N%」的擺設，一頓飯至少多 1；28 打工回來了、東西還沒收，也能坐下來吃飯
{
  const T = (h) => new Date(2026, 11, 20, h); const home = (decor) => { const s = { fossils: 0, energy: 0, kitchen: { meals: {} } }; xia.ensureXia(s); xia.begin(s, T(10)); for (const id of decor) s.xia.decor[id] = 1; return s; };
  const gain = (decor) => { const s = home(decor); const r = xia.dinner(s, [{ who: 'du' }], T(19)); return r.seats.find((x) => x.who === 'du').bond; };
  const bonds = Object.keys(DECOR).filter((id) => DECOR[id].fx?.bond); assert.deepEqual(bonds.sort(), ['chandelier', 'name', 'table']);
  const base = gain([]); for (const id of bonds) { assert.ok(gain([id]) >= base + 1, `${DECOR[id].name} 有用`); assert.match(DECOR[id].fxText, /一起吃飯的羈絆 \+\d+%（至少 \+1）/); }
  assert.equal(gain(bonds), base + 3, '一件一件分開算');
  const s = home([]); xia.dispatch(s, 'du', 'casino', T(10)); assert.match(xia.dinner(s, [{ who: 'du' }], T(11)), /還在打工/); assert.match(xia.canTake(s.xia, 'du', 'flea', T(11)), /已經出門了/);
  assert.match(xia.canTake(s.xia, 'du', 'flea', T(19)), /回來了，先到「家宅」收下/); assert.ok(xia.dinner(s, [{ who: 'du' }], T(19)).seats.some((x) => x.who === 'du'), '回來了就能吃飯'); assert.equal(xia.collect(s, T(19), () => 0.99).length, 1, '東西還在，之後收');
}
// 31 認不得的蛋：當普通蛋看，孵得出來，存檔裡的 id 不動
{
  assert.equal(eggDef('space-egg'), EGGS.ordinary); assert.equal(eggDef('wish'), EGGS.wish); const egg = { id: 'space-egg', warmth: 100, since: '2026-12-23T00:00:00.000Z' };
  assert.equal(isRandomEgg(egg), true); assert.ok(EGGS.ordinary.pool[rollFor(egg)]); assert.equal(egg.id, 'space-egg'); assert.equal(rollFor({ ...egg, character: '015' }), '015', '專屬蛋照樣孵出那一位');
}
console.log('Phase II P3 規則 PASS');
