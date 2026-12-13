// node --test tests/memorial-egg-clock.mjs — 通關紀念蛋漏發（湘 12/13 抓到）：
// 手機時間慢、伺服器時間已開放支線 → 141 被 sidePreview 藏起來，舊寫法記成已通關卻不發蛋、之後也不補。
// 現在「已通關」跟「紀念蛋已發」分開：信物齊、圖鑑沒有、蛋庫／主架／副架都沒有 → 補發一次。第五章 142 同一套。
import test from 'node:test';
import assert from 'node:assert/strict';
const realNow = Date.now;
Date.now = () => Date.parse('2026-12-10T13:00:00+08:00'); // 正式服、手機時間慢：141（12/21）、142（12/11 14:00）都還藏著
const E = await import('../js/eggs.js');
const S = await import('../js/side.js');
const B = await import('../js/battle.js');
Date.now = realNow;
const now = new Date('2026-12-21T09:00:00+08:00');
const win = { win: true, stars: 3, score: 100 };
const fresh = () => ({ fossils: 0, gifts: { eggs: [] }, dex: {}, shelf: [], egg: { id: 'ordinary' }, battle: { keepsakes: {} } });
const clearWeather = (st) => { for (const s of S.SIDE_LINES.weather.stages) S.recordSideRun(st, 'weather', s.id, win, ['001'], { now }); };
const eggsOf = (st, no) => st.gifts.eggs.filter((g) => g.character === no).length;

test('phone clock behind: 141/142 hidden but still known', () => {
  assert.ok(!E.CHARACTERS['141'] && E.timedHidden('141'));
  assert.equal(E.characterDef('141').name, '拾光而不藏・小湘');
  assert.ok(E.characterDef('142'));
});

test('clearing all five stages sends the 141 egg even when hidden by phone time', () => {
  const st = fresh(); clearWeather(st);
  assert.ok(S.lineCleared(st, 'weather'));
  assert.equal(eggsOf(st, '141'), 1);
  assert.ok(st.side.lines.weather.residentAt);
  S.recordSideRun(st, 'weather', 'wea-5', win, ['001'], { now }); // 再打一次不會多發
  assert.equal(eggsOf(st, '141'), 1);
});

test('old buggy save (cleared, no egg) gets one egg on boot and on next win, only once', () => {
  const st = fresh(); clearWeather(st);
  st.gifts.eggs = []; delete st.side.lines.weather.residentAt; // 舊 bug 的存檔：doneAt 有、蛋沒有
  assert.deepEqual(S.repairLineResidents(st, now), ['141']);
  assert.equal(eggsOf(st, '141'), 1);
  assert.deepEqual(S.repairLineResidents(st, now), []);
  const st2 = fresh(); clearWeather(st2); st2.gifts.eggs = []; delete st2.side.lines.weather.residentAt;
  const g = S.recordSideRun(st2, 'weather', 'wea-5', win, ['001'], { now });
  assert.equal(g.resident, '141'); assert.equal(eggsOf(st2, '141'), 1);
});

test('no extra egg when already owned or the egg sits on the rack / side shelf', () => {
  for (const put of [(s) => { s.dex['141'] = { at: now.toISOString() }; }, (s) => { s.egg = { id: 'keepsake', character: '141' }; }, (s) => { s.shelf = [{ id: 'keepsake', character: '141', warmth: 3 }]; }]) {
    const st = fresh(); put(st); clearWeather(st);
    assert.equal(eggsOf(st, '141'), 0); assert.ok(!st.side.lines.weather.residentAt);
  }
});

test('missing keepsake = no egg yet', () => {
  const st = fresh(); clearWeather(st); st.gifts.eggs = []; delete st.side.lines.weather.residentAt;
  const k = S.SIDE_LINES.weather.stages.find((s) => s.keepsake).keepsake.id; delete st.side.lines.weather.keepsakes[k];
  assert.deepEqual(S.repairLineResidents(st, now), []);
});

test('chapter 5: five keepsakes with 142 hidden by phone time → one egg, once', () => {
  const st = fresh();
  for (const k of B.WORKDAY_KEEPSAKES.slice(0, 4)) st.battle.keepsakes[k.id] = now.toISOString();
  assert.ok(!B.grantWorkdayResident(st, now));
  st.battle.keepsakes[B.WORKDAY_KEEPSAKES[4].id] = now.toISOString();
  assert.ok(B.grantWorkdayResident(st, now)); assert.equal(eggsOf(st, '142'), 1);
  assert.ok(!B.grantWorkdayResident(st, now)); assert.equal(eggsOf(st, '142'), 1);
  const owned = fresh(); owned.dex['142'] = { at: 'x' }; for (const k of B.WORKDAY_KEEPSAKES) owned.battle.keepsakes[k.id] = 'x';
  assert.ok(!B.grantWorkdayResident(owned, now));
});
