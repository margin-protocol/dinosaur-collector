// node --test tests/boss-rules.mjs — 主線第二～四章 Boss 的規則（健檢 E16，湘 12/23）：
// 只在第一次打贏之前有、帶對居民就破解、選隊看得到「破解」、第一章和第五章不受影響
import test from 'node:test';
import assert from 'node:assert/strict';
const B = await import('../js/battle.js');
const S = await import('../js/side.js');
const { CHARACTERS } = await import('../js/eggs.js');
const RULES = { 'thunder-king': 'loudest', 'director-giggle': 'smileFix', 'nameless-book': 'signedAway' };
const now = new Date('2026-12-23T12:00:00+08:00');
const ago = (days) => new Date(now.getTime() - days * 864e5).toISOString();
const seriesOf = (no) => CHARACTERS[no].series;
// 三位同系列、三位不同系列（從圖鑑裡挑，不寫死編號）
const ORIGINALS = Object.keys(CHARACTERS).filter((no) => /^\d{3}$/.test(no) && !CHARACTERS[no].sidePreview);
const SAME = Object.values(Object.groupBy(ORIGINALS, seriesOf)).find((l) => l.length >= 3 && seriesOf(l[0]) === 'daily').slice(0, 3);
const MIXED = [...new Map(ORIGINALS.map((no) => [seriesOf(no), no])).values()].slice(0, 3);
const base = ({ nos = [...SAME, ...MIXED], met = 0, pts = 0, stages = {} } = {}) => { const s = { dex: Object.fromEntries(nos.map((n) => [n, { at: ago(met) }])), energy: 0, fossils: 0, affection: Object.fromEntries(nos.map((n) => [n, { pts }])), gifts: { eggs: [] }, battle: { stages, train: {} }, wishEgg: { stock: 0 } }; B.ensureBattle(s); return s; };
const LV3 = (await import('../js/affection.js')).LEVELS[2];

test('three chapter bosses carry one rule each, chapter 1 has none and chapter 5 keeps its own', () => {
  for (const [id, skill] of Object.entries(RULES)) { assert.equal(B.ENEMIES[id].firstSkill, skill); assert.ok(B.ENEMIES[id].boss); const k = S.SKILL_INFO[skill]; assert.ok(k.name && k.text && k.counter, skill); }
  assert.equal(B.ENEMIES['caramel-king'].firstSkill, undefined, '第一章不加：新玩家常常只有兩位居民');
  assert.equal(B.enemyFor(base(), 'caramel-king').skill, undefined);
  const others = Object.entries(B.ENEMIES).filter(([id, e]) => e.firstSkill && !RULES[id]); assert.deepEqual(others.map(([id]) => id), []);
  assert.equal(B.ENEMIES['tower-lord'].skill, 'tower');
});

test('the rule is gone after the first win', () => {
  for (const [id, skill] of Object.entries(RULES)) {
    const first = B.enemyFor(base(), id); assert.equal(first.skill, skill); assert.equal(first.first, true);
    assert.equal(B.enemyFor(base({ stages: { [id]: { tries: 3, clears: 0, stars: 0 } } }), id).skill, skill, '打輸不算');
    const again = B.enemyFor(base({ stages: { [id]: { tries: 1, clears: 1, stars: 1 } } }), id); assert.equal(again.skill, undefined); assert.equal(again.first, undefined);
    assert.equal(B.teamPower(base({ stages: { [id]: { clears: 1 } } }), SAME, id).sideSkill, null, '已經通關的人跟以前一樣');
  }
});

test('loudest: −15% unless someone at bond Lv.3 shouts back', () => {
  const off = B.teamPower(base({ stages: { 'thunder-king': { clears: 1 } } }), SAME, 'thunder-king').total;
  const hit = B.teamPower(base(), SAME, 'thunder-king'); assert.ok(Math.abs(hit.total / off - 0.85) < 0.01, `${hit.total} / ${off}`); assert.equal(hit.sideSkill.countered, undefined);
  const s = base(); s.affection[SAME[1]] = { pts: LV3 }; const ok = B.teamPower(s, SAME, 'thunder-king'); assert.ok(ok.sideSkill.countered); assert.equal(ok.sideSkill.who, SAME[1]);
  assert.match(S.skillLines('loudest', ok.sideSkill, SAME).join('\n'), new RegExp(CHARACTERS[SAME[1]].name));
  assert.match(S.skillLines('loudest', hit.sideSkill, SAME).join('\n'), /−15%/);
});

test('smileFix: the weakest one is taken away, three different series break it (+10%)', () => {
  const s = base(); const hit = B.teamPower(s, SAME, 'director-giggle'); const low = hit.sideSkill.low;
  const power = (no) => B.siangPower(s, no).power; assert.equal(power(low), Math.min(...SAME.map(power))); assert.deepEqual(hit.sideSkill.cut, { [low]: 1 });
  const off = B.teamPower(base({ stages: { 'director-giggle': { clears: 1 } } }), SAME, 'director-giggle').total; assert.ok(hit.total < off * 0.75, `${hit.total} / ${off}`);
  const ok = B.teamPower(s, MIXED, 'director-giggle'); assert.ok(ok.sideSkill.countered); assert.equal(ok.sideSkill.mult, 1.1);
  const mixedOff = B.teamPower(base({ stages: { 'director-giggle': { clears: 1 } } }), MIXED, 'director-giggle').total; assert.ok(Math.abs(ok.total / mixedOff - 1.1) < 0.01);
  assert.equal(S.skillEffect('smileFix', MIXED.slice(0, 2), {}).countered, undefined, '要三位');
  // 第三章怕勇者系列：勇者小隊（都是同系列）照樣打得贏，羈絆小隊也不會被拆開
  const heroes = ['062', '063', '064']; const h = base({ nos: heroes, pts: LV3 }); const f = B.forecast(h, heroes, 'director-giggle'); assert.ok(f.sideSkill.countered && f.sideSkill.bonded); assert.ok(f.ratio >= 1, `勇者小隊 ${f.ratio}`); assert.equal(f.total, B.teamPower(base({ nos: heroes, pts: LV3, stages: { 'director-giggle': { clears: 1 } } }), heroes, 'director-giggle').total);
  assert.match(S.skillLines('smileFix', f.sideSkill, heroes).join('\n'), /笑成一團/);
  assert.match(S.skillLines('smileFix', hit.sideSkill, SAME).join('\n'), new RegExp(CHARACTERS[low].name));
});

test('signedAway: extra boosts stop counting unless someone met 7 days ago is there', () => {
  const s = base({ met: 3 }); s.title = { buff: { kind: 'power', value: 0.05 } };
  const hit = B.teamPower(s, SAME, 'nameless-book'); assert.ok(hit.sideSkill.noBuffs && hit.sideSkill.noBond); assert.equal(hit.bond, null); assert.equal(hit.food, null); assert.deepEqual(hit.skills.list, []); assert.ok(!hit.titlePower);
  s.dex[SAME[2]] = { at: ago(8) }; const ok = B.teamPower(s, SAME, 'nameless-book'); assert.ok(ok.sideSkill.countered); assert.equal(ok.sideSkill.who, SAME[2]);
  assert.match(S.skillLines('signedAway', ok.sideSkill, SAME).join('\n'), new RegExp(CHARACTERS[SAME[2]].name));
});

test('an empty team is not punished, and the picker marks who can break the rule', () => {
  for (const skill of Object.values(RULES)) assert.ok(S.skillEffect(skill, [], {}).countered);
  const s = base({ met: 1 }); s.affection[SAME[0]] = { pts: LV3 }; s.dex[SAME[1]] = { at: ago(9) };
  const tag = (no, id, st = s) => B.stageBoosts(st, no, id).tags.some((x) => x.s === '破解');
  assert.equal(tag(SAME[0], 'thunder-king'), true); assert.equal(tag(SAME[1], 'thunder-king'), false);
  assert.equal(tag(SAME[1], 'nameless-book'), true); assert.equal(tag(SAME[0], 'nameless-book'), false);
  s.battle.stages['thunder-king'] = { clears: 1 }; assert.equal(tag(SAME[0], 'thunder-king'), false, '打贏以後不標');
});

test('the recommended team considers the one who breaks the rule, and the losing report says how', () => {
  const strong = ORIGINALS.filter((no) => seriesOf(no) === 'daily').slice(0, 6); const helper = ORIGINALS.find((no) => seriesOf(no) !== 'daily' && seriesOf(no) !== 'weather');
  const s = base({ nos: [...strong, helper], met: 1 }); for (const no of strong) s.battle.train[no] = 4; s.affection[helper] = { pts: LV3 };
  const best = B.bestTeam(s, 'thunder-king', [...strong, helper]); assert.ok(best.sideSkill.countered === true || best.total >= B.teamPower(s, [strong[0], strong[1], helper], 'thunder-king').total, '有比過能破解的隊');
  const weak = base({ met: 1 }); const d = B.diagnose(weak, SAME, 'nameless-book', SAME); assert.match(d.text, /收進名簿/); assert.match(d.text, /相遇滿 7 天/);
});
