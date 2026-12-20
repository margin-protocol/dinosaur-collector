// node --test tests/wild-chest.mjs — 野外巡邏加量＋全清巡邏寶箱（湘 12/17 選 B）
import test from 'node:test';
import assert from 'node:assert/strict';
const B = await import('../js/battle.js');
const now = new Date('2026-12-17T14:00:00+08:00');
const base = () => { const s = { dex: Object.fromEntries(['001', '002', '003', '004'].map((n) => [n, { at: now.toISOString() }])), energy: 0, fossils: 0, affection: {}, gifts: { eggs: [] }, battle: { stages: {}, train: {} }, wishEgg: { stock: 0 } }; B.ensureBattle(s); return s; };

test('each wild win gives +1 badge and +1 fossil over the old loot', () => {
  const e = { boss: false, reward: 1, trait: { id: 'hungry' } };
  assert.deepEqual(B.wildLoot({ ...e, power: 100 }), { badges: 2, energy: 40, fossils: 1 });
  assert.equal(B.wildLoot({ ...e, power: 100, trait: { id: 'shiny' }, reward: 2 }).fossils, 4);
});

test('chest rotates daily and opens once after all four are defeated', () => {
  const kinds = new Set(['2026-12-17', '2026-12-18', '2026-12-19'].map((d) => B.wildChestOf(d).kind));
  assert.equal(kinds.size, 3);
  const s = base(); const date = '2026-12-17'; B.ensureWild(s, date);
  for (const w of s.battle.wild.list.slice(0, 3)) w.defeated = true;
  assert.equal(B.openWildChest(s, now), null, '還沒全打跑');
  s.battle.wild.list[3].defeated = true;
  const c = B.openWildChest(s, now, () => 0);
  assert.ok(c && c.ingredients.length === 1);
  const gained = s.wishEgg.stock + (s.candy?.R || 0) + s.fossils;
  assert.ok(gained >= 1);
  assert.equal(B.openWildChest(s, now), null, '一天只開一次');
});

test('collecting the fourth wild win opens the chest in the report', () => {
  const s = base(); const date = B.ensureWild(s).date;
  for (const w of s.battle.wild.list.slice(0, 3)) w.defeated = true;
  const last = s.battle.wild.list[3];
  last.power = 1; // 一定打得贏
  const t0 = new Date();
  assert.equal(typeof B.startBattle(s, last.key, ['001', '002', '003'], { now: t0, rand: () => 0 }), 'object');
  const res = B.collectBattle(s, s.battle.active[0].id, new Date(t0.getTime() + 864e5 / 2), () => 0);
  assert.ok(res.gains.some((g) => g.includes('巡邏寶箱')), res.gains.join(' / '));
  assert.ok(s.battle.wild.chest && s.battle.wild.date === date);
});

test('wild enemies never exceed the strongest team (湘 12/20)', () => {
  const s = base(); const w = B.ensureWild(s, '2026-12-20');
  const top = Math.max(...w.list.map((x) => x.power));
  assert.deepEqual(B.WILD_RATIOS, [0.5, 0.7, 0.85, 1]);
  assert.equal(w.v, 2);
  // 舊的那批（沒有 v）會照新比例縮小，打跑的不動
  const s2 = base(); s2.battle.wild = { date: '2026-12-20', list: [0, 1, 2, 3].map((i) => ({ key: `wild:2026-12-20:${i}`, power: 1350, defeated: i === 0 })) };
  B.ensureWild(s2, '2026-12-20');
  assert.deepEqual(s2.battle.wild.list.map((x) => x.power), [1350, Math.round(1350 * 0.7 / 0.85), Math.round(1350 * 0.85 / 1.05), 1000]);
  assert.ok(top > 0);
});
