// node tests/audit-master.mjs — MASTER AUDIT 12/24 的規則和文字修正：簽到不怕調日期、閒聊不會講到自己、代名詞、過期主題、敵人技能說明對得上規則
// @day 2026-12-24
import './_full-roster.mjs';
import assert from 'node:assert/strict';
const { CHARACTERS, pronoun } = await import('../js/eggs.js');
const { checkIn, ensureCheckin } = await import('../js/checkin.js');
const { chatPick } = await import('../js/home-life.js');
const { THEMES, themeOver } = await import('../js/themes.js');
const { SKILL_INFO, skillEffect } = await import('../js/side.js');

// MA-36：手機調到下個月再調回來，這個月的簽到還在，獎勵也不會再領一次
{ const s = { gifts: { eggs: [] } }; for (let d = 1; d <= 7; d++) checkIn(s, new Date(2026, 11, d, 12)); const e = s.energy; assert.ok(e > 0);
  ensureCheckin(s, new Date(2027, 0, 3, 12)); assert.equal(s.checkin.days.length, 0, '新的月份從頭開始');
  ensureCheckin(s, new Date(2026, 11, 8, 12)); assert.equal(s.checkin.days.length, 7); checkIn(s, new Date(2026, 11, 8, 12)); assert.equal(s.checkin.days.length, 8); assert.equal(s.energy, e, '7 天獎勵不會再領');
  const again = JSON.parse(JSON.stringify(s)); ensureCheckin(again, new Date(2026, 11, 8, 12)); assert.deepEqual(again.checkin, s.checkin); }

// MA-20：在場的兩位不會用名字講到自己
const NAME = ['止水', '汀云', '未遲', '今朝', '不言', '晏洄', '牧陽', 'ㄅㄅ', '海妖', '魯道夫', '雪人', '薑餅', '墨龍'];
for (const pre of ['OC-', 'NL-', 'SX-']) { const nos = Object.keys(CHARACTERS).filter((n) => n.startsWith(pre));
  for (const a of nos) for (const b of nos) { if (a === b) continue; const r = chatPick([a, b], { rain: true, night: true }, () => 0.5); if (!r || r.script) continue; assert.ok(r.pool.length, `${a}×${b} 沒有台詞`);
    for (const [x, y] of r.pool) for (const w of NAME) if ((CHARACTERS[a].name + CHARACTERS[b].name).includes(w)) assert.ok(!(x + y).includes(w), `${a}×${b}：${x}／${y}`); } }

// MA-21
assert.equal(pronoun('DI-001'), '牠'); assert.equal(pronoun('MO-012'), '她們'); assert.equal(pronoun('NL-017'), '它');
// MA-15
assert.ok(themeOver(THEMES.find((t) => t.id === 'yanyu'))); assert.ok(!themeOver(THEMES.find((t) => t.id === 'noel'))); assert.ok(themeOver(THEMES.find((t) => t.id === 'noel'), Date.parse('2027-01-05T00:00:00+08:00')));
// MA-02：規則把稱號加成關掉的技能，說明一定要寫稱號
let checked = 0;
for (const [id, info] of Object.entries(SKILL_INFO)) { let e = null; try { e = skillEffect(id, ['001', '002', '003'], { level: () => 1, power: () => 1, met: () => 0, ran: () => false}); } catch { continue; } if (e?.noBuffs) { checked += 1; assert.match(info.text, /稱號/, `${info.name} 沒寫稱號加成不算`); } }
assert.ok(checked >= 5, `只檢查到 ${checked} 個`);
console.log('MASTER AUDIT 規則 PASS');
