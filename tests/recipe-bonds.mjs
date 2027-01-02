// @day 2027-01-05
// 隱藏配方的系列標籤＋第五輯配方羈絆（湘 1/2）
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ALL_RECIPES, seriesTags, hasSeries } from '../js/recipes.js';
import { CHARACTERS } from '../js/eggs.js';
import { TEAM_BONDS, BOND_ALBUMS, teamBond, ensureTeamBonds, discoverBond } from '../js/team-bonds.js';
import { ALL_RECIPE_BONDS } from '../js/team-bonds-v5.js';
import { bondArtSrc, BOND_ART } from '../js/bond-art.js';
import { ENEMIES, ensureBattle, forecast, stageBoosts } from '../js/battle.js';
import { lineSeriesBonus, feedSeriesCandy, candySeries } from '../js/side.js';
import { seriesBadges } from '../js/titles.js';

// 標籤：自己的系列排第一，再加兩位搭檔的；不是配方的居民只有自己的
for (const r of ALL_RECIPES) {
  const tags = seriesTags(r.target);
  assert.equal(tags[0], CHARACTERS[r.target].series); assert.equal(new Set(tags).size, tags.length);
  for (const no of r.members) assert(hasSeries(r.target, CHARACTERS[no].series), `${r.id} 有搭檔 ${no} 的系列`);
}
assert.deepEqual(seriesTags('011'), ['recipe', 'daily']); assert.deepEqual(seriesTags('078'), ['recipe', 'animals', 'daily']);
assert.deepEqual(seriesTags('001'), ['daily']); assert.deepEqual(seriesTags('沒這個人'), []);

// 每個配方都有「配方居民＋兩位搭檔」的羈絆
for (const r of ALL_RECIPES) {
  const trio = [r.target, ...r.members];
  const own = TEAM_BONDS.filter((b) => b.nos.length === 3 && trio.every((n) => b.nos.includes(n)));
  assert.equal(own.length, 1, `${r.id} 要有一組專屬羈絆（js/team-bonds-v5.js）`);
}
const maxed = (nos) => { const s = { dex: Object.fromEntries(nos.map((n) => [n, { at: 'x' }])), affection: Object.fromEntries(nos.map((n) => [n, { pts: 150 }])), battle: {} }; ensureBattle(s); ensureTeamBonds(s); return s; };
assert.equal(new Set(TEAM_BONDS.map((b) => b.id)).size, TEAM_BONDS.length);
for (const b of ALL_RECIPE_BONDS) {
  const r = ALL_RECIPES.find((x) => x.target === b.nos[0]); assert.deepEqual(b.nos.slice(1), r.members);
  assert(BOND_ALBUMS.some((a) => a.id === b.album)); assert(b.power + b.speed <= .200001 && b.power >= 0 && b.speed >= 0);
  assert(b.clue && b.clue2 && b.caption && b.story.length >= 4 && b.story.length <= 6 && b.story.every(([n, t]) => b.nos.includes(n) && t));
  for (const no of b.nos) assert(!`${b.clue}${b.clue2}`.includes(CHARACTERS[no].name), `${b.id} 線索不寫名字`);
  assert(existsSync(new URL(`../${bondArtSrc(b.id)}`, import.meta.url)) && existsSync(new URL(`../${BOND_ART[b.id].thumb}`, import.meta.url)), `${b.id} 合照`);
  const s = maxed(b.nos); assert.equal(teamBond(s, b.nos).id, b.id); assert.equal(forecast(s, b.nos, 'mochi').bond.id, b.id);
  const low = structuredClone(s); low.affection[b.nos[0]].pts = 149; assert.equal(teamBond(low, b.nos), null);
  assert.equal(discoverBond(s, b.nos).id, b.id); assert.equal(discoverBond(s, b.nos), null);
}
// 搭檔原本的羈絆不受影響
assert.equal(teamBond(maxed(['001', '002', '005']), ['001', '002', '005']).id, 'dessert');

// 討伐：標籤算剋制、同系列、支線主場
const s = maxed(['011', '002', '138', '136', '152', '003']);
const weakDaily = Object.keys(ENEMIES).find((id) => ENEMIES[id].weak.includes('daily') && !ENEMIES[id].weak.includes('recipe') && !ENEMIES[id].skill);
if (weakDaily) { assert(forecast(s, ['011'], weakDaily).weakHit); assert(stageBoosts(s, '011', weakDaily).tags.some((t) => t.k === 'weak')); }
assert(forecast(s, ['011', '002'], 'mochi').sameSeries, '草莓蛋糕＋草莓＝同系列（日常）');
assert(!forecast(s, ['138', '152'], 'mochi').sameSeries);
assert.equal(lineSeriesBonus('daily', ['011', '002', '003']).n, 2); assert.equal(lineSeriesBonus('animals', ['138', '136']).n, 2);

// 系列糖：吃手上有的那一種
s.side = { candy: { daily: 50 } }; assert.equal(candySeries(s, '011'), 'daily');
const fed = feedSeriesCandy(s, '011'); assert(fed && fed.series === 'daily' && fed.left === 50 - fed.cost);
assert.equal(feedSeriesCandy(s, '138'), null, '動物標籤不能吃日常糖');

// 收集完成度不變：集滿日常系列的人，不會因為多了配方居民就少一位
const nos = Object.keys(CHARACTERS).filter((n) => CHARACTERS[n].series === 'daily');
const line = { dex: Object.fromEntries(nos.map((n) => [n, {}])) }; const badge = seriesBadges(line).find((b) => b.series === 'daily');
assert(badge && !('missing' in badge)); assert(nos.every((n) => !ALL_RECIPES.some((r) => r.target === n)));
console.log(`PASS: ${ALL_RECIPES.length} 組配方的系列標籤與專屬羈絆（第五輯 ${ALL_RECIPE_BONDS.length} 組）`);
