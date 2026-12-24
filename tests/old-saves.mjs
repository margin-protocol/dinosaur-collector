// node tests/old-saves.mjs — 舊存檔相容（MASTER AUDIT 12/24）：五個歷史版本的存檔，現在打開東西都還在，也能接著玩
// tests/fixtures/old-saves.json 是用當時的程式產生的假存檔，不是玩家的。以後改存檔格式，把舊的留著、新的加一份。
// @day 2026-12-24
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { reopen } from './_node-save.mjs';
const { checkSaveText } = await import('../js/state.js');
const { hydrateErrors } = await import('../js/progression.js');
const battle = await import('../js/battle.js');
const errands = await import('../js/errands.js');
const events = await import('../js/events.js');
const { EGGS, CHARACTERS } = await import('../js/eggs.js');
const { achievementStatus } = await import('../js/achievements.js');

const saves = JSON.parse(fs.readFileSync(new URL('./fixtures/old-saves.json', import.meta.url), 'utf8'));
for (const [day, old] of Object.entries(saves)) {
  const text = JSON.stringify(old); assert.ok(checkSaveText(text).ok, `${day}：匯入檢查不過`);
  const s = await reopen(text); assert.deepEqual([...hydrateErrors], [], `${day}：補齊時出錯`);
  const kept = (what, a, b) => assert.deepEqual(b, a, `${day}：${what} 變了`);
  for (const [no, e] of Object.entries(old.dex)) { assert.ok(s.dex[no], `${day}：${no} 不見了`); kept(`${no} 星級`, e.dup || 0, s.dex[no].dup || 0); }
  for (const k of ['energy', 'fossils', 'hatched', 'candy']) if (old[k] !== undefined) kept(k, old[k], s[k]);
  for (const [no, a] of Object.entries(old.affection || {})) assert.ok(s.affection[no].pts >= a.pts, `${day}：${no} 好感變少`);
  kept('願望蛋', old.wishEgg?.stock ?? 0, s.wishEgg.stock); kept('天氣蛋', old.weather?.stock ?? 0, s.weather.stock); kept('禮物蛋', old.gifts?.eggs?.length ?? 0, s.gifts.eggs.length);
  if (old.battle) { kept('徽章', old.battle.badges, s.battle.badges); kept('特訓', old.battle.train, s.battle.train); for (const [id, x] of Object.entries(old.battle.stages)) assert.ok(s.battle.stages[id]?.clears >= x.clears, `${day}：關卡 ${id}`); }
  for (const [id, n] of Object.entries(old.kitchen?.ingredients || {})) kept(`食材 ${id}`, n, s.kitchen.ingredients[id] ?? 0);
  // 接著玩：收戰報、收伴手禮、活動代幣結算、成就
  for (const b of [...s.battle.active]) assert.ok(battle.collectBattle(s, b.id), `${day}：戰報收不了`);
  for (const e of [...s.errands.active]) assert.ok(errands.collect(s, e.id, { eggs: EGGS }), `${day}：伴手禮收不了`);
  events.settleLeftovers(s, Date.now()); assert.ok(achievementStatus(s, CHARACTERS).length > 0);
  const again = await reopen(s); assert.deepEqual(Object.keys(again.dex).sort(), Object.keys(s.dex).sort());
}
console.log(`舊存檔相容 PASS（${Object.keys(saves).join('、')}）`);
