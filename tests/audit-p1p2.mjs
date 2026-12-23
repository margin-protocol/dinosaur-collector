// node tests/audit-p1p2.mjs — Phase II 稽核（12/23）修好的 17 個錯，規則的部分。畫面的部分在 audit-p1p2.cjs，選隊在 compare-teams.mjs
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = false;
const { EGGS, CHARACTERS } = await import('../js/eggs.js');
const tide = await import('../js/tide.js');
const dice = await import('../js/dice.js');
const { ENCOUNTERS } = await import('../js/dice-data.js');
const letters = await import('../js/letters.js');
const { ACHIEVEMENTS } = await import('../js/achievements.js');
const { recordWeather } = await import('../js/weather.js');
const events = await import('../js/events.js');
const { pickable, exchange } = await import('../js/fossils.js');
const { traitPool } = await import('../js/egg-traits.js');
const energy = await import('../js/energy.js');
const errands = await import('../js/errands.js');
const sudoku = await import('../js/sudoku.js');

// 02 潮汐：同一份調查重翻舊章，同一位ㄊㄧ的蛋只送一次；新的調查可以再拿
{
  const s = {}; const t = tide.ensureTide(s); const start = Date.parse('2027-01-02T10:00:00+08:00');
  const mk = (at) => ({ ...tide.newRun({ prof: '偵探', team: [], slot: 0 }, at), ch: '01' });
  t.run = mk(start); const snap = JSON.parse(JSON.stringify(t.run)); t.files[0] = { start, prof: '偵探', snaps: {} };
  assert.equal(tide.tiEgg(s, 'sailor'), 'MW-024'); assert.equal(tide.tiEgg(s, 'ghost'), 'MW-025');
  for (let i = 0; i < 5; i++) { s.tide.run = JSON.parse(JSON.stringify(snap)); assert.equal(tide.tiEgg(s, 'sailor'), null, '重翻不再送'); }
  tide.ensureTide(s); s.tide = JSON.parse(JSON.stringify(s.tide)); assert.equal(tide.tiEgg(s, 'ghost'), null, '重開遊戲也記得');
  assert.equal(s.gifts.eggs.length, 2);
  s.tide.run = mk(start + 5000); assert.equal(tide.tiEgg(s, 'sailor'), 'MW-024', '另一份調查可以再遇到');
  const old = { tide: { run: { ...mk(start), tiEgg: { sailor: 1 } }, files: [] } }; assert.equal(tide.tiEgg(old, 'sailor'), null, '12/23 以前領過的也算');
}
// 04 冒險卷：12/31 還在，1/1 起照原價退一次
{
  const mk = () => ({ fossils: 10, dice: { pages: {}, runs: 0, team: [], extra: 2, supply: ['charm', 'feather'] } });
  let s = mk(); assert.equal(dice.settleSupply(s, Date.parse('2026-12-31T23:59:59+08:00')), null); assert.equal(s.dice.extra, 2);
  const after = Date.parse('2027-01-01T00:00:00+08:00');
  assert.deepEqual(dice.settleSupply(s, after), { tix: 2, items: 2, fossils: 220 }); assert.equal(s.fossils, 230); assert.equal(dice.extraTix(s), 0); assert.equal(s.dice.supply, undefined);
  assert.equal(dice.settleSupply(s, after), null, '只退一次'); assert.equal(s.fossils, 230); assert.equal(dice.settleSupply({}, after), null);
  globalThis.__SIANG_TEST__ = true; s = mk(); assert.equal(dice.settleSupply(s, after), null, '測試服故事一直開著'); globalThis.__SIANG_TEST__ = false;
  assert.doesNotMatch(dice.DICE_SHOP.tix.desc, /不會過期/);
}
// 05 法術解析、挺身而出：打怪要打好幾下時，每一下都有效；打完就沒了
{
  const at = Object.keys(ENCOUNTERS).find((id) => dice.foeHits(id) === 3 && ENCOUNTERS[id].options.some((o) => o.hit)); const opt = ENCOUNTERS[at].options.findIndex((o) => o.hit);
  const team = ['DI-003', 'DI-005', '001']; const run = { ...dice.newRun(team), at, stop: null };
  assert.ok(dice.useSkill(run, 'wizard', CHARACTERS)); assert.ok(dice.useSkill(run, 'paladin', CHARACTERS)); run.armed.charm = true;
  const base = ENCOUNTERS[at].options[opt].dc; const roll = () => 17 / 20; // 擲出 18
  for (let hit = 1; hit <= 3; hit++) {
    const p = dice.choose(run, opt, CHARACTERS, roll); assert.equal(p.dc, base - 3, `第 ${hit} 下難度也 −3`); assert.equal(p.by, 'DI-005', `第 ${hit} 下也由聖騎士出手`); assert.equal(p.bonus, hit === 1 ? 2 : 0, '護符只有一下');
    if (hit < 3) { assert.ok(p.partial); dice.again(run); }
  }
  assert.ok(!run.pending.partial); assert.deepEqual(run.armed, {}, '打完就用掉了');
}
// 09 雨中漫步、下雨天；10 收過的紙條一直在
{
  const s = { dex: {}, letters: {}, weather: {} }; letters.ensureLetters(s); const has = (id) => letters.unlockedMilestones(s, CHARACTERS).some((m) => m.id === id); const rain = ACHIEVEMENTS.find((a) => a.id === 'rain');
  recordWeather(s, 'clear', '2026-12-21'); assert.equal(rain.value(s), 0); assert.equal(has('first-rain'), false);
  recordWeather(s, 'rain', '2026-12-22'); assert.equal(rain.value(s), 1); assert.equal(has('first-rain'), true);
  recordWeather(s, 'clear', '2026-12-23'); recordWeather(s, 'cloudy', '2026-12-24'); assert.equal(rain.value(s), 1, '放晴之後還在'); assert.equal(has('first-rain'), true);
  for (const m of letters.MILESTONE_LETTERS) s.letters.seen[m.id] ||= 'x';
  assert.equal(letters.unlockedMilestones(s, CHARACTERS).length, letters.MILESTONE_LETTERS.length); assert.equal(letters.lockedMilestones(s, CHARACTERS).length, 0);
}
// 11 活動結算後才收到的代幣，也換得成能量，而且不會重複換
{
  const s = { energy: 0, events: {} }; const def = events.EVENT_DEFS.mo; const now = Date.parse('2027-06-01T00:00:00+08:00'); events.ensureEvents(s);
  const p = events.progressOf(s, 'mo'); p.tokens = 40; assert.equal(events.settleLeftover(s, def, now).energy, 40); assert.equal(events.settleLeftover(s, def, now), null);
  p.tokens = 25; assert.equal(events.settleLeftovers(s, now)[0].energy, 25); assert.equal(s.energy, 65); assert.equal(p.tokens, 0); assert.deepEqual(events.settleLeftovers(s, now), []);
}
// 12 數獨：開著的時候跨過午夜，同一盤還在；關掉再開才換新題
{
  const s = {}; sudoku.holdDay('2026-12-23'); sudoku.ensureSudoku(s, '2026-12-23'); const play = sudoku.playOf(s, 'easy1', '2026-12-23'); const i = [...play.g].indexOf('0'); const v = sudoku.puzzleOf(play, 'easy1').solution[i];
  sudoku.enter(s, 'easy1', '2026-12-23', i, v, 5); sudoku.ensureSudoku(s, '2026-12-24'); assert.equal(s.sudoku.play.easy1.g[i], String(v), '午夜後存檔，盤面還在'); assert.equal(s.sudoku.date, '2026-12-23');
  sudoku.holdDay(null); sudoku.ensureSudoku(s, '2026-12-24'); assert.equal(s.sudoku.play.easy1, undefined, '關掉後換今天的'); assert.equal(s.sudoku.date, '2026-12-24');
}
// 14 指定過、還沒孵的，不能再指定一次
{
  const s = { fossils: 9999, dex: {}, gifts: { eggs: [] }, wishEgg: { stock: 0 }, shelf: [] }; const no = pickable(s, EGGS, CHARACTERS)[0]; const ctx = { eggs: EGGS, chars: CHARACTERS, no };
  assert.ok(exchange(s, 'pick', ctx)); const left = s.fossils; assert.ok(!pickable(s, EGGS, CHARACTERS).includes(no)); assert.equal(exchange(s, 'pick', ctx), null); assert.equal(s.fossils, left);
  s.egg = s.gifts.eggs.pop(); assert.ok(!pickable(s, EGGS, CHARACTERS).includes(no), '放上培養架也算'); s.shelf = [s.egg]; s.egg = {}; assert.ok(!pickable(s, EGGS, CHARACTERS).includes(no), '在副架上也算');
}
// 15 全圖鑑：只要現在還遇得到的
{
  const a = ACHIEVEMENTS.find((x) => x.id === 'dex-all'); const s = { dex: {} }; const gone = ['089', '090', '091', '118', '130', '131', '132', '133', '140'];
  for (const c of Object.values(CHARACTERS)) if (!gone.includes(c.no)) s.dex[c.no] = { at: 'x' };
  assert.equal(a.value(s, CHARACTERS), a.goal(s, CHARACTERS)); assert.ok(a.goal(s, CHARACTERS) > 100);
}
// 16 夜市布丁：跨日收、今天還沒餵、今天餵過，都多一次
{
  for (const [name, snacks, before] of [['跨日', { date: '2026-12-22', count: 3 }, 3], ['還沒餵', { date: '2026-12-23', count: 0 }, 3], ['餵了兩次', { date: '2026-12-23', count: 2 }, 1], ['沒有紀錄', undefined, 3]]) {
    const s = { energy: 0, bonus: snacks ? { snacks } : {} }; assert.equal(energy.snacksLeft(s, '2026-12-23'), before); energy.addSnack(s, '2026-12-23'); energy.ensureBonus(s);
    assert.equal(energy.snacksLeft(s, '2026-12-23'), before + 1, name); let fed = 0; while (energy.feedSnack(s, '2026-12-23')) fed++; assert.equal(fed, before + 1, name); assert.equal(energy.snacksLeft(s, '2026-12-24'), 3, '隔天回到 3 次');
  }
  const now = new Date('2026-12-23T12:00:00+08:00'); const s = { energy: 0, dex: { '001': { at: 'x' } }, bonus: { snacks: { date: '2026-12-22', count: 1 } }, letters: { mail: [] }, errands: {} }; const er = errands.ensureErrands(s);
  er.active.push({ id: 'e1', nos: ['001'], place: 'market', start: '2026-12-22T10:00:00+08:00', until: '2026-12-22T13:00:00+08:00', back: '2026-12-22T13:00:00+08:00', loot: { snack: 1 } });
  const r = errands.collect(s, 'e1', { eggs: EGGS, now }); assert.match(JSON.stringify(r), /可以多餵一次/); assert.equal(energy.snacksLeft(s, '2026-12-23'), 4);
}
// 17 閃亮的蛋、閃著星光的蛋：SR、SSR、UR 都不比普通蛋少
{
  const pool = EGGS.ordinary.pool; const share = (p, r) => { let n = 0, all = 0; for (const [no, w] of Object.entries(p)) { all += w; if (CHARACTERS[no]?.rarity === r) n += w; } return n / all; };
  for (const egg of [{ flavor: 'starry' }, { shiny: true }, { flavor: 'starry', shiny: true }]) for (const r of ['SR', 'SSR', 'UR']) assert.ok(share(traitPool(pool, egg, CHARACTERS), r) >= share(pool, r), `${JSON.stringify(egg)} ${r}`);
}
console.log('ok audit-p1p2');
