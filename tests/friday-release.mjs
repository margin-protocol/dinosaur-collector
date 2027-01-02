// node tests/friday-release.mjs：每週五上新（健檢 E12，湘 12/23 選週五）。平常先推好，居民寫 sidePreview、公告寫 from，時間到自己開：
// ① 還沒開的居民不在圖鑑、不在任何蛋池，她的配方也看不到；時間到全部一起出現 ② 公告在那之前正式服不列，時間到才出現，看過別的更新也不會漏掉
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const OPEN = '2026-12-25T00:00:00+08:00', THU = '2026-12-24T23:59:00+08:00', FRI = '2026-12-25T00:00:01+08:00';

// ① 拿現在的程式，照 docs/NEW_RESIDENT.md 的寫法多放一位「週五小湘」（普通、暗號蛋＋一組配方）
const dir = mkdtempSync(join(tmpdir(), 'friday-'));
try {
  cpSync(new URL('../js/', import.meta.url), join(dir, 'js'), { recursive: true });
  const edit = (f, pairs) => { let s = readFileSync(join(dir, 'js', f), 'utf8'); for (const [at, add] of pairs) { const hit = s.match(at); assert(hit, `${f} 找不到 ${at}`); s = s.replace(at, () => hit[0] + add); } writeFileSync(join(dir, 'js', f), s); };
  edit('eggs.js', [
    [/const CHARACTER_TABLE = \{/, `\n  '998': { no: '998', name: '週五小湘', rarity: 'SR', line: '「週五見。」', image: 'siang-998', series: 'daily', sidePreview: '${OPEN}' },`],
    [/\n  ordinary: \{[\s\S]*?\n    pool: \{/, " '998': 2,"],
    [/\n  cipher: \{[\s\S]*?\n    pool: \{/, " '998': 4,"],
  ]);
  edit('recipes.js', [[/export const ALL_RECIPES = \[/, "\n  { id: 'friday', target: '998', members: ['001', '002'], days: 1, text: '', note: { title: '', poem: '', clues: [] } },"]]);
  writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
  const look = (at, test = false) => JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', `
    globalThis.__SIANG_TEST__ = ${test}; const at = Date.parse('${at}'); Date.now = () => at;
    const E = await import('${pathToFileURL(join(dir, 'js/eggs.js'))}'), R = await import('${pathToFileURL(join(dir, 'js/recipes.js'))}'), L = await import('${pathToFileURL(join(dir, 'js/lab.js'))}'), N = await import('${pathToFileURL(join(dir, 'js/research-notes.js'))}');
    const dex = { '001': {}, '002': {}, '003': {} }, s = { dex, gifts: { eggs: [] } };
    console.log(JSON.stringify({ known: Boolean(E.CHARACTERS['998']), hidden: E.timedHidden('998'),
      pools: Object.keys(E.EGGS).filter((id) => E.EGGS[id].pool?.['998']), stray: Object.entries(E.EGGS).flatMap(([id, e]) => Object.keys(e.pool || {}).filter((no) => !E.CHARACTERS[no]).map((no) => id + ':' + no)),
      recipe: R.RECIPES.some((r) => r.id === 'friday'), lost: R.RECIPES.filter((r) => !E.CHARACTERS[r.target]).map((r) => r.id), trial: N.studyPair(s, '001', '002').record.kind,
      brew: typeof L.startBrew(s, 'friday') === 'string' ? 'no' : 'yes', kept: Boolean(R.ensureRecipes({ recipes: { friday: { days: [], done: true } } }).friday.done) }));`], { encoding: 'utf8' }).trim().split('\n').pop());
  const thu = look(THU), fri = look(FRI), test = look(THU, true);
  assert.deepEqual([thu.known, thu.hidden, thu.pools, thu.recipe, thu.brew], [false, true, [], false, 'no'], '週四：圖鑑、蛋池、配方都還沒有她');
  assert.notEqual(thu.trial, 'match', '週四：兩位材料放在一起，不會先說找到配方');
  assert.deepEqual([fri.known, fri.pools, fri.recipe, fri.trial, fri.brew], [true, ['ordinary', 'cipher', 'star'], true, 'match', 'yes'], '週五 00:00：一起出現，SR 自動進星光蛋');
  assert.deepEqual([test.known, test.pools, test.recipe], [true, ['ordinary', 'star', 'founder'], true], '測試服隨時看得到；改版後自動進普通蛋和創始之蛋，不進異世之蛋');
  for (const [day, r] of [['週四', thu], ['週五', fri], ['測試服', test]]) { assert.deepEqual(r.stray, [], `${day}：蛋池裡有圖鑑不認識的居民，會孵出空的`); assert.deepEqual(r.lost, [], `${day}：配方指到還沒開放的居民`); assert(r.kept, `${day}：存檔裡的配方進度要留著`); }
} finally { rmSync(dir, { recursive: true, force: true }); }

// ② 更新公告
const box = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), m }; };
const realNow = Date.now; const at = (t) => { Date.now = () => Date.parse(t); };
try {
  const { unseen, markSeen, visibleEntry } = await import('../js/updates.js');
  const e = (version, extra = {}) => ({ version, title: version, items: ['x'], ...extra });
  const list = [e('c', { from: OPEN }), e('b'), e('a')], names = (l) => l.map((x) => x.version).join('');
  at(THU); assert.equal(names(list.filter(visibleEntry)), 'ba', '週四：更新紀錄不列');
  const old = box(); old.setItem('siang-collector:seen-version', 'a');
  assert.equal(names(unseen(list, { returning: true, storage: old })), 'b', '週四：只跳已經開的那筆');
  markSeen(list, old); assert.equal(names(unseen(list, { returning: true, storage: old })), '', '看過就不再跳');
  const fresh = box(); assert.equal(unseen(list, { returning: false, storage: fresh }).length, 0, '新玩家不跳');
  at(FRI); assert.equal(names(list.filter(visibleEntry)), 'cba', '週五：更新紀錄出現');
  assert.equal(names(unseen(list, { returning: true, storage: old })), 'c', '週四看過別的更新，週五照樣跳新居民那筆');
  assert.equal(names(unseen(list, { returning: true, storage: fresh })), 'c', '週四才來的新玩家，週五也看得到');
  markSeen(list, old); assert.equal(names(unseen(list, { returning: true, storage: old })), '', '看過就不再跳');
  const before = box(); before.setItem('siang-collector:seen-version', 'c'); // 舊版記的，沒有時間
  assert.equal(names(unseen(list, { returning: true, storage: before })), '', '沒有時間紀錄的舊存檔，不會把看過的再跳一次');
  globalThis.__SIANG_TEST__ = true; at(THU); assert.equal(names(list.filter(visibleEntry)), 'cba', '測試服隨時看得到'); delete globalThis.__SIANG_TEST__;
} finally { Date.now = realNow; }

// 現在這份公告：排好日期的都寫得對，當天的日期跟開放時間同一天
for (const x of JSON.parse(readFileSync(new URL('../changelog.json', import.meta.url), 'utf8')).filter((y) => 'from' in y)) {
  assert(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+08:00$/.test(x.from) && Number.isFinite(Date.parse(x.from)), `${x.version} 的 from 要寫成 2026-12-25T00:00:00+08:00`);
  assert.equal(x.date, x.from.slice(0, 10), `${x.version} 的 date 要寫開放那天`); assert(!x.test, `${x.version}：有 from 就不用寫 test`);
}
console.log('friday-release: resident, egg pools, recipe and player note all open together on time PASS');
