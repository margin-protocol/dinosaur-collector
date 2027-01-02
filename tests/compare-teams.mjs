// node tests/compare-teams.mjs — 選隊推薦：跳過「不可能更好」的組合之後，結果要跟每一組都算一次相同；250 位時也要夠快（Phase II 稽核 P2A-01）
import assert from 'node:assert/strict';
globalThis.__SIANG_TEST__ = true;
const B = await import('../js/battle.js');
const { CHARACTERS } = await import('../js/eggs.js');
const { seriesTags } = await import('../js/recipes.js');
const { TEAM_BONDS } = await import('../js/team-bonds.js');
const { EVENT_DEFS } = await import('../js/events.js');
const { SIDE_LINES } = await import('../js/side.js');
const { levelOf } = await import('../js/affection.js');

let seed = 20261223; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const ALL = Object.keys(CHARACTERS);
const sample = (k) => { const a = [...ALL]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, k); };
function save(nos, { lv5 = .4 } = {}) {
  const s = { dex: {}, affection: {}, battle: { stages: {}, train: {}, wild: { list: [] }, active: [] }, kitchen: { buffs: {} }, side: { ran: { daily: nos.slice(0, 1) } }, teamBonds: { unlocked: {}, runs: {} }, events: {}, title: rnd() < .5 ? null : { buff: { power: .02, food: .05, event: 'nl', eventPower: .03 } } };
  for (const no of nos) {
    s.dex[no] = { at: new Date(Date.now() - Math.floor(rnd() * 40) * 864e5).toISOString(), dup: Math.floor(rnd() * 6) };
    s.affection[no] = { pts: rnd() < lv5 ? 150 : Math.floor(rnd() * 100) }; s.battle.train[no] = Math.floor(rnd() * 10);
    if (rnd() < .1) s.kitchen.buffs[no] = { kind: rnd() < .5 ? 'power' : 'speed', value: .1 + rnd() * .15, dish: 'x' };
  }
  for (const b of TEAM_BONDS) { if (rnd() < .5) s.teamBonds.unlocked[b.id] = 'x'; if (rnd() < .5) s.teamBonds.runs[b.id] = 9; }
  for (const [id, d] of Object.entries(EVENT_DEFS)) s.events[id] = { keepsakes: Object.fromEntries((d.keepsakes?.list || []).filter(() => rnd() < .6).map((k) => [k.id, 'x'])) };
  return s;
}
// 每一組都算一次（以前的做法）
function everyTeam(s, id, pool) {
  const power = (n) => B.siangPower(s, n).power; const buckets = new Map(); const sorted = [...pool].sort((a, b) => power(b) - power(a));
  for (const no of sorted) { const key = `${seriesTags(no).join()}:${levelOf(s.affection[no].pts) === 5}`; const l = buckets.get(key) || []; if (l.length < 3) l.push(no); buckets.set(key, l); }
  const c = [...buckets.values()].flat(); const e = B.enemyFor(s, id);
  if (e.first) { const lv = (n) => levelOf(s.affection[n].pts); const who = sorted.find((n) => (e.skill === 'loudest' ? lv(n) >= 3 : e.skill === 'signedAway' ? B.metDays(s, n) >= 7 : false)); if (who && !c.includes(who)) c.push(who); }
  const teams = []; const add = (nos) => { if (!nos.length || !nos.every((n) => pool.includes(n))) return; const f = B.forecast(s, nos, id); if (f.bond && !['general', 'heroes'].includes(f.bond.id) && !s.teamBonds.unlocked[f.bond.id]) return; teams.push({ nos: [...nos], ...f }); };
  if (c.length < 3) add(c);
  for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) for (let k = j + 1; k < c.length; k++) add([c[i], c[j], c[k]]);
  for (const b of TEAM_BONDS) add(b.nos);
  const strength = teams.reduce((a, t) => (!a || t.total > a.total ? t : a), null); const safe = teams.filter((t) => t.chance === 1);
  const fastest = (safe.length ? safe : teams).reduce((a, t) => (!a || t.minutes < a.minutes || (t.minutes === a.minutes && t.total > a.total) ? t : a), null);
  return { strength, fastest, heroes: teams.find((t) => t.heroParty) || null };
}
const stages = [...Object.keys(B.ENEMIES), ...Object.values(EVENT_DEFS).flatMap((d) => Object.keys(d.stages).map((id) => `event:${d.id}:${id}`)), ...Object.values(SIDE_LINES).flatMap((l) => l.stages.map((x) => `side:${l.id}:${x.id}`))];
assert.ok(stages.length > 60);
let n = 0;
for (const id of stages) for (const size of [2, 14, 26]) {
  const pool = sample(size); if (size === 26) for (const no of [...TEAM_BONDS[n % TEAM_BONDS.length].nos, '062', '063', '064']) if (!pool.includes(no)) pool.push(no);
  const s = save(pool, { lv5: [.2, .5, .9][n % 3] }); n++;
  assert.deepEqual(B.compareTeams(s, id, pool), everyTeam(s, id, pool), `${id}・${size} 位的推薦要一樣`);
}
// 養成狀態變了要重算，不能拿到舊結果
{ const pool = sample(12); const s = save(pool); const a = B.compareTeams(s, 'mochi', pool).strength.total; assert.equal(B.compareTeams(s, 'mochi', pool).strength.total, a);
  for (const no of pool) s.battle.train[no] = 10; assert.ok(B.compareTeams(s, 'mochi', pool).strength.total > a, '特訓後推薦跟著變'); }
// 250 位：第一次不到 1.2 秒（舊的要 3～4 秒），同一關再點一次幾乎不花時間
{ const pool = sample(250); const s = save(pool, { lv5: .5 }); let t = performance.now(); B.compareTeams(s, 'caramel-king', pool); const first = performance.now() - t;
  t = performance.now(); for (let i = 0; i < 5; i++) B.compareTeams(s, 'caramel-king', pool); const again = (performance.now() - t) / 5;
  assert.ok(first < 1200, `第一次 ${first.toFixed(0)}ms`); assert.ok(again < 60, `再點一次 ${again.toFixed(0)}ms`); console.log(`ok compare-teams：${n} 組一樣；250 位第一次 ${first.toFixed(0)}ms、之後 ${again.toFixed(1)}ms`); }
