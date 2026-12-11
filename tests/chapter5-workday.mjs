// node --test tests/chapter5-workday.mjs — 主線第五章《沒有下班的國度》（湘 12/11）：測試服才有、敵人技能與破解、信物、五件收齊送 No.142、隱藏成就
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = true; // 第五章只有測試服
const B = await import('../js/battle.js');
const S = await import('../js/side.js');
const { CHARACTERS } = await import('../js/eggs.js');
const { ACHIEVEMENTS } = await import('../js/achievements.js');
const IDS = ['honey-contract', 'dusk-chameleon', 'audit-owl', 'wage-devourer', 'tower-lord'];
const now = new Date('2026-12-11T14:00:00+08:00');
const old = new Date(now.getTime() - 40 * 864e5).toISOString(); // 相遇 40 天
const base = (dexAt = now.toISOString()) => { const s = { dex: Object.fromEntries(['001', '002', '003', '004', '005', '115', '061', '062'].map((n) => [n, { at: dexAt }])), energy: 0, fossils: 0, affection: {}, gifts: { eggs: [] }, battle: { stages: {}, train: {} }, wishEgg: { stock: 0 } }; B.ensureBattle(s); return s; };
const lv = (pts) => ({ pts });

test('chapter 5 opens 12/11 14:00, five stages, each has a skill and a keepsake', () => {
  const ch = B.CHAPTERS.find((c) => c.id === 5); assert.ok(ch); assert.deepEqual(ch.stages, IDS);
  assert.equal(ch.openAt, '2026-12-11T14:00:00+08:00', '湘 12/11 說直接上正式服');
  for (const id of IDS) { const e = B.ENEMIES[id]; assert.ok(S.SKILL_INFO[e.skill], id); assert.ok(B.WORKDAY_KEEPSAKES.find((k) => k.id === e.keepsake), id); }
  assert.ok(CHARACTERS['142'] && CHARACTERS['142'].rarity === 'SSR');
});

test('debuffs apply and counters lift them', () => {
  // family：好感 Lv.5 破解；沒破解＝−10%、時間 +25%
  const fam = S.skillEffect('family', ['001', '002'], { level: () => 1 });
  assert.equal(fam.mult, 0.9); assert.equal(fam.slow, 0.25); assert.deepEqual(Object.keys(fam.cut), ['001', '002']);
  assert.ok(S.skillEffect('family', ['001', '002'], { level: (no) => (no === '002' ? 5 : 1) }).countered);
  // flipflop：ㄊㄧ律師破解
  const ff = S.skillEffect('flipflop', ['001', '002'], { power: (no) => (no === '001' ? 50 : 10) });
  assert.ok(ff.noWeak); assert.deepEqual(ff.cut, { '001': 0.5 });
  assert.ok(S.skillEffect('flipflop', ['001', '115']).countered);
  // audit：相遇 30 天破解
  assert.ok(S.skillEffect('audit', ['001'], { met: () => 1 }).noBuffs);
  assert.ok(S.skillEffect('audit', ['001'], { met: () => 30 }).countered);
  // wage：三位同系列破解
  const w = S.skillEffect('wage', ['001', '061', '115']); assert.ok(w.noFood && w.lootHalf); assert.equal(w.mult, 0.85);
  const same = ['001', '002', '003'].filter((n) => CHARACTERS[n].series === CHARACTERS['001'].series);
  if (same.length === 3) assert.ok(S.skillEffect('wage', same).countered);
  // tower：四個各自破解
  const t1 = S.skillEffect('tower', ['001', '061'], { level: () => 1, met: () => 1, power: (no) => (no === '061' ? 40 : 10) });
  assert.deepEqual(t1.parts, { case: true, always: true, leave: true, forever: true }); assert.equal(t1.out, '061');
  const t2 = S.skillEffect('tower', ['001', '115'], { level: () => 5, met: () => 31 });
  assert.equal(t2.parts.case, false); assert.equal(t2.parts.always, false); assert.equal(t2.parts.leave, false); assert.equal(t2.mult, 1);
  for (const id of IDS) { const e = B.ENEMIES[id]; const eff = S.skillEffect(e.skill, ['001']); assert.ok(S.skillLines(e.skill, eff, ['001']).length, `${id} 戰報有技能行`); }
});

test('team power uses the skill; slow makes the trip longer; met days counter works', () => {
  const s = base(); s.battle.stages = Object.fromEntries(B.CHAPTERS.flatMap((c) => c.stages).slice(0, 17).map((id) => [id, { clears: 1, stars: 1, best: 1, last: 1, tries: 1 }]));
  const f = B.forecast(s, ['001'], 'honey-contract');
  assert.ok(f.sideSkill && f.sideSkill.mult === 0.9);
  assert.equal(f.minutes, Math.round(90 * (f.weakHit ? .75 : 1) * 1.25));
  const a = B.forecast(s, ['001'], 'audit-owl'); assert.ok(a.sideSkill.noBuffs);
  const s2 = base(old); const a2 = B.forecast(s2, ['001'], 'audit-owl'); assert.ok(a2.sideSkill.countered, '相遇 40 天破解');
  assert.equal(B.metDays(s2, '001', now.getTime()), 41);
});

test('first win gives a keepsake; all five sends No.142 once; hidden achievement', () => {
  const s = base(old);
  s.battle.stages = Object.fromEntries(B.CHAPTERS.flatMap((c) => c.stages).filter((id) => !IDS.includes(id)).map((id) => [id, { clears: 1, stars: 1, best: 1, last: 1, tries: 1 }]));
  for (const no of ['001', '002', '003', '004', '005', '115']) { s.battle.train[no] = 10; s.affection[no] = lv(99999); }
  let t = now.getTime();
  for (const id of IDS) {
    assert.equal(B.unlocked(s, id), true, id);
    const r = B.startBattle(s, id, ['001', '002', '115'], { now: new Date(t), rand: () => 0 });
    assert.equal(typeof r, 'object', `${id}: ${r}`);
    t += 400 * 60e3;
    const out = B.collectBattle(s, r.id, new Date(t), () => 0);
    assert.ok(out.report.win, `${id} 要打贏（power ${out.report.power} vs ${out.report.enemyPower}）`);
    assert.ok(out.workday?.keepsake, id); s.battle.rest = {};
    if (id !== 'tower-lord') assert.equal(s.gifts.eggs.length, 0);
  }
  assert.equal(B.workdayKeepsakes(s).length, 5);
  assert.deepEqual(s.gifts.eggs.map((g) => [g.egg, g.character, g.from]), [['keepsake', '142', 'main:5']]);
  const ach = ACHIEVEMENTS.find((a) => a.id === 'workday-5'); assert.ok(ach.secret); assert.equal(ach.value(s), 5);
  assert.equal(ach.story, '因為提出爭議的人都已經離職了。');
});
