import './_full-roster.mjs'; // 還沒開放的也一起檢查
import test from 'node:test';
import assert from 'node:assert/strict';
const { EGGS, CHARACTERS, activePool, rollFor, JOIN_WHEN_OWNED, OWNED_WEIGHT, REALM_EGGS, WORLDS, worldOf } = await import('../js/eggs.js');

// 湘 11/21：加班皮寶、崩潰德寶、非酋／歐皇三部曲拿到之後才進普通蛋＋星光蛋
// 湘 12/15：深海綺譚 OC-001～011 平常只在深海蛋，拿到後只進普通蛋、不進星光蛋
// 湘 12/19：棲川夏氏 XS-001～007 只從夏宅拿，拿到後也只進普通蛋（同深海綺譚）
const ocean = (no) => no.startsWith('OC-'), xia = (no) => no.startsWith('XS-');
test('specials stay out of every pool until owned (ocean residents only live in the ocean egg)', () => {
  for (const egg of Object.values(EGGS)) {
    const pool = activePool(egg, new Date(), {}) || {};
    for (const no of JOIN_WHEN_OWNED) if (!(ocean(no) && egg.id === 'ocean') && !(egg.id === 'xia' && EGGS.xia.pool[no])) assert.equal(pool[no], undefined, `${egg.id} ${no}`);
  }
  for (const no of JOIN_WHEN_OWNED.filter(ocean)) assert.ok(EGGS.ocean.pool[no] > 0, `深海蛋 ${no}`);
  assert.equal(JOIN_WHEN_OWNED.filter(xia).length, 22, '夏氏小時候七位＋夏宅蛋 15 位都要收過才進普通蛋');
  assert.deepEqual(Object.keys(EGGS.xia.pool).sort(), JOIN_WHEN_OWNED.filter((no) => xia(no) && no > 'XS-008'), '夏宅蛋剛好這 15 位'); // 湘 12/30
});
test('once owned they join ordinary, star and their own realm egg, at same-rarity weights', () => {
  const dex = Object.fromEntries(JOIN_WHEN_OWNED.map((no) => [no, { at: '2026-11-21' }]));
  const ord = activePool(EGGS.ordinary, new Date(), dex), star = activePool(EGGS.star, new Date(), dex);
  const want = { ordinary: { R: 3, SR: 2, SSR: 0.6, UR: 0.3 }, star: { SR: 3, SSR: 1, UR: 1 } };
  assert.deepEqual(OWNED_WEIGHT, want);
  for (const no of JOIN_WHEN_OWNED) {
    assert.equal(ord[no], want.ordinary[CHARACTERS[no].rarity], no);
    assert.equal(star[no], ocean(no) || xia(no) ? undefined : want.star[CHARACTERS[no].rarity], no);
  }
  for (const id of ['weather', 'date']) for (const no of JOIN_WHEN_OWNED) assert.equal(activePool(EGGS[id], new Date(), dex)[no], undefined);
  // 召喚蛋改版（湘 1/2）：進得了普通蛋的，也進自己那一類的專屬蛋，別類的不進
  for (const [id, realm] of Object.entries(REALM_EGGS)) for (const no of JOIN_WHEN_OWNED) assert.equal(Boolean(activePool(EGGS[id], new Date(), dex)[no]), (WORLDS[worldOf(CHARACTERS[no])].realm || '') === realm, `${id} ${no}`);
  assert.equal(Object.keys(EGGS.ordinary.pool).some((no) => JOIN_WHEN_OWNED.includes(no)), false, 'static pool untouched');
  const only = { '086': { at: 'x' } };
  assert.deepEqual(Object.keys(activePool(EGGS.ordinary, new Date(), only)).filter((no) => JOIN_WHEN_OWNED.includes(no)), ['086']);
});
test('hero squad (062-064) joins after badge redeem', () => {
  for (const no of ['062', '063', '064']) assert.ok(JOIN_WHEN_OWNED.includes(no), no);
  const dex = { '062': { at: 'x' }, '064': { at: 'x' } };
  const ord = activePool(EGGS.ordinary, new Date(), dex), star = activePool(EGGS.star, new Date(), dex);
  assert.equal(ord['062'], 2); assert.equal(ord['064'], 0.6); assert.equal(ord['063'], undefined);
  assert.equal(star['062'], 3); assert.equal(star['064'], 1);
});
test('rollFor can hatch an owned special from an ordinary egg', () => {
  const dex = { '101': { at: 'x' } };
  const orig = Math.random; let hit = false;
  try { for (let i = 0; i < 20000 && !hit; i++) hit = rollFor({ id: 'ordinary' }, [], { dex }) === '101'; } finally { Math.random = orig; }
  assert.ok(hit);
});
