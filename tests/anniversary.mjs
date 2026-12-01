// node tests/anniversary.mjs — 相遇紀念日：天數用當地日期算、里程碑、每位每個紀念日只講一次、男生居民用「他」
import assert from 'node:assert/strict';
import { daysSince, isMilestone, dueAnniversaries, markAnniversaries, anniversaryLine, localYmd } from '../js/anniversary.js';

assert.equal(daysSince('2026-11-01', '2026-12-01'), 30);
assert.equal(daysSince('2025-12-01', '2026-12-01'), 365);
assert.equal(daysSince('garbage', '2026-12-01'), null);
assert.equal(localYmd(undefined), null);
for (const d of [30, 100, 200, 365, 730, 1000, 1095, 1460]) assert(isMilestone(d), `milestone ${d}`);
for (const d of [0, 1, 29, 31, 99, 364]) assert(!isMilestone(d), `not milestone ${d}`);

const chars = { '001': { name: '原味小湘' }, '002': { name: '草莓小湘' }, '120': { name: '法官ㄊㄧ', he: true }, '003': { name: '雨傘小湘' } };
const state = { dex: { '001': { at: '2026-08-23' }, '002': { at: '2025-12-01' }, '120': { at: '2026-11-01' }, '003': { at: '2026-11-30' }, '999': { at: '2026-11-01' } } };
const due = dueAnniversaries(state, chars, '2026-12-01');
assert.deepEqual(due.map(a => [a.no, a.days]), [['002', 365], ['001', 100], ['120', 30]], '照天數多到少、只列存在的居民');
assert.match(anniversaryLine(due), /草莓小湘滿 1 年.*還有原味小湘、法官ㄊㄧ/);
assert.match(anniversaryLine([due.find(a => a.no === '120')].map(a => ({ ...a, days: 100 }))), /跟他打個招呼/);
markAnniversaries(state, due);
assert.equal(dueAnniversaries(state, chars, '2026-12-01').length, 0, '講過就不再講');
assert.equal(dueAnniversaries(state, chars, '2026-12-02').length, 0);
assert.deepEqual(dueAnniversaries(state, chars, '2027-02-09').map(a => a.no), ['120'], '下一個里程碑（100 天）還會講');
console.log('anniversary: day math, milestones, once per milestone, pronouns PASS');
