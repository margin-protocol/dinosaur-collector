// 夏宅第二季的規則和劇本：每一步都接得起來、每件「玩家做事」都有內容、背景和人名都認得、存檔洗得乾淨、正式服不開
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import * as R from '../js/xia-love-rules.js';
import { DO } from '../js/xia-love-do.js';
import * as T from '../js/xia-theater.js';
import * as xia from '../js/xia.js';
const vols = []; for (const v of R.VOLS) { const m = (await import(`../js/xia-love/${v.id}.js`)).default; assert.equal(m.id, v.id); vols.push(m); }
const used = new Set(), photos = []; const kinds = new Set(['say', 'tap', 'ask', 'prep', 'match', 'clock', 'look', 'wax', 'sneak', 'guard', 'pour', 'half', 'grade', 'crane', 'claw', 'duel', 'photos']);
let at = '', n = 0; const seen = []; const l = R.ensureLove(null);
for (const v of vols) { assert.equal(new Set(v.steps.map((s) => s.id)).size, v.steps.length, `${v.id} 的步驟名字不能重複`);
  for (const s of v.steps) { const kind = ['lines', 'do', 'photo'].filter((k) => s[k] !== undefined); assert.equal(kind.length, 1, `${v.id}/${s.id}`);
    if (s.lines) { n += s.lines.length; assert.ok(T.LOVE_BG_KEYS.includes(s.bg), `背景 ${s.bg}`); assert.ok(existsSync(T.loveBgOf(s.bg)), `借的圖 ${s.bg}`); for (const t of s.lines) assert.match(t, /^[^：]{1,12}：/, t); }
    if (s.do) used.add(s.do); if (s.photo !== undefined) photos.push(s.photo); } }
assert.ok(n > 1800, `句數 ${n}`); assert.deepEqual([...used].sort(), Object.keys(DO).sort()); assert.deepEqual(photos, Array.from({ length: R.PHOTOS }, (_, i) => i));
// 台詞規矩
const all = JSON.stringify(vols) + JSON.stringify(DO); assert.doesNotMatch(all, /熊貓|晒|undefined|德寶|測試服/);
for (const [k, d] of Object.entries(DO)) { assert.ok(d.title && d.parts.length, k); for (const p of d.parts) { assert.ok(kinds.has(p.k), `${k} ${p.k}`);
  if (p.k === 'ask') assert.ok(p.opts.length >= 2 && p.opts.every((o) => o.t && o.say.length));
  if (p.k === 'match') for (const c of p.cards) assert.ok(p.spots.some((s) => s[0] === c[1]), `${k} ${c[0]}`);
  if (p.k === 'clock') assert.ok(p.opts.reduce((t, o) => t + o[1], p.from) >= p.to, '全部逛完一定到五點'); } }
assert.equal(DO.duel.parts[0].rounds.length, R.DUELS); assert.equal(DO.claw.parts[0].days.length, R.CLAW_DAYS); assert.equal(DO.white.parts[1].items.length, 8);
// 一步一步走到底
for (let g = 0; g < 400 && at !== 'end'; g++) { const v = vols.find((x) => x.id === (at.split('/')[0] || '0')); R.moveTo(l, at || `${v.id}/`, '2027-02-01'); const i = R.stepIndex(v, l); seen.push(`${v.id}/${v.steps[i].id}`); at = R.nextAt(v, i); }
assert.equal(at, 'end'); assert.equal(seen.length, vols.reduce((t, v) => t + v.steps.length, 0)); assert.equal(new Set(seen).size, seen.length);
// 一天兩場、一天投一輪
const d = R.ensureLove(null); for (let k = 0; k < 2; k++) { assert.ok(R.duelLeft(d, 'a')); R.duelDone(d, 'a'); } assert.equal(R.duelLeft(d, 'a'), 0); assert.equal(R.duelLeft(d, 'b'), 2);
assert.ok(R.clawDone(d, 'a')); assert.equal(R.clawDone(d, 'a'), false); for (let k = 0; k < 20; k++) R.clawDone(d, `x${k}`); assert.equal(d.claw.n, 10);
assert.deepEqual(R.ensureLove(JSON.parse(JSON.stringify(d))), d);
// 吃晚餐：那一步開始那天以後才算
const x = { dinner: { date: '2027-02-02', ate: ['you'] }, love: { since: '2027-02-02' } }; assert.ok(R.ateWith(x, 'you')); assert.ok(!R.ateWith(x, 'du')); x.love.since = '2027-02-03'; assert.ok(!R.ateWith(x, 'you'));
// 壞存檔
assert.equal(R.ensureLove({ at: '哈', look: NaN, prep: ['du', 'xu'], photos: { 3: 'x', 99: 'y', 1: 5 } }).at, ''); assert.deepEqual(R.ensureLove({ photos: { 3: 'x', 99: 'y', 1: 5 } }).photos, { 3: 'x' });
// 整理存檔時留著；沒翻開過就沒有這一欄。正式服要第一季看完
const st = { xia: { love: { at: '2b/duel', look: 7 } } }; xia.ensureXia(st); assert.equal(st.xia.love.at, '2b/duel'); xia.ensureXia(st); assert.equal(st.xia.love.look, 7); const e = {}; xia.ensureXia(e); assert.equal('love' in e.xia, false);
assert.equal(R.loveReady({ chapter: 6 }), false); assert.ok(R.loveReady({ chapter: 7 })); assert.equal(xia.homeNow({ xia: { chapter: 7 } }).love, true); assert.equal(xia.homeNow({ xia: { chapter: 6 } }).love, false); assert.equal(xia.homeNow({ xia: { chapter: 7, love: { at: '0/' } } }).love, false); globalThis.__SIANG_TEST__ = true; 
// 每一場劇場都做得出來
for (const v of vols) { const acts = v.steps.filter((s) => s.lines); for (const prep of [[], ['lin', 'xu', 'cheng']]) T.loveStory(v, acts, prep); }
// 小東西：舞台上每一條都真的對得到那一句、圖都在；做事的畫面用到的圖也都在
for (const [at, line, item] of T.LOVE_SHOW) { const [vid, sid] = at.split(':'); const s = vols.find((v) => v.id === vid)?.steps.find((x) => x.id === sid); assert.ok(s?.lines?.some((l) => l.includes(line)), `${at} 找不到「${line}」`); assert.ok(existsSync(T.loveItem(item)), item); }
for (const [, k] of JSON.stringify(DO).matchAll(/圖：([a-z0-9-]+)/g)) assert.ok(existsSync(T.loveItem(k)), k);
// 拍立得背面的手寫字：每個字那個人的字型裡都有（改了字要重跑 hand-fonts.py）、字型檔都在
{ const css = readFileSync('css/xia-love.css', 'utf8'); const font = {}; for (const [, who, url, range] of css.matchAll(/"Xia Hand (\w+)"; src: url\("\.\.\/(.*?)"\).*?unicode-range: (.*?);/g)) { assert.ok(existsSync(url), url); font[who] = new Set(range.split(', ').map((u) => String.fromCodePoint(parseInt(u.slice(2), 16)))); }
  const hand = { 夏湘: 'xiang', 聞止水: 'wen', 杜今朝: 'du', 程不言: 'cheng', 徐汀云: 'xu', 游未遲: 'you', 林晏洄: 'lin', 簡牧陽: 'jian', 陸景舟: 'lu' };
  const has = (by, t) => { for (const c of t) assert.ok(font[hand[by]]?.has(c), `${by}的手寫字少了「${c}」`); };
  for (const by in hand) has(by, by); has('夏湘', '這個是你！！'); for (const s of vols.flatMap((v) => v.steps)) if (s.back && s.by) has(s.by, s.back); }
console.log('xia-love ok', n, '句', seen.length, '步');
