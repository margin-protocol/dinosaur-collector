// node tests/resident-thumbs.mjs：每張要用小圖的圖都要有跟得上的小圖（居民格子、討伐地圖的敵人、活動主視覺、章節橫幅；健檢 E17）
import './_full-roster.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const { CHARACTERS, thumbSources, characterSources, smallArt } = await import('../js/eggs.js');
const { ENEMIES, CHAPTERS } = await import('../js/battle.js');
const { EVENT_DEFS } = await import('../js/events.js');
const { SIDE_LINES } = await import('../js/side.js');
const ASSETS = new URL('../assets/', import.meta.url);
const webp = (dir, deep) => readdirSync(new URL(dir, ASSETS), { recursive: deep }).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.webp'));
const inside = (folder, paths) => paths.filter((p) => p?.startsWith(`assets/${folder}/`)).map((p) => p.slice(`assets/${folder}/`.length));
const cards = [...readFileSync(new URL('../js/app.js', import.meta.url), 'utf8').matchAll(/\bcard: '([^']+)'/g)].map((m) => m[1]); // 首頁支線卡（sidePvList）
const keyArt = [...Object.values(EVENT_DEFS), ...Object.values(SIDE_LINES)].map((d) => d.keyArt);
const GROUPS = {
  characters: [...webp('characters/', false), ...Object.values(CHARACTERS).map((c) => `${c.image}.webp`)], // No.001 的立繪在子資料夾
  enemies: webp('enemies/', true).filter((f) => !f.startsWith('thumb/')),
  events: inside('events', [...keyArt, ...cards]),
  scene: inside('scene', CHAPTERS.map((c) => c.scene)),
};

const missing = [], old = [], extra = [], heavy = [];
for (const [folder, names] of Object.entries(GROUPS)) {
  const art = [...new Set(names)], thumbs = webp(`${folder}/thumb/`, true);
  const read = (f) => readFileSync(new URL(`${folder}/${f}`, ASSETS));
  const mark = (f) => `src:${createHash('sha1').update(read(f)).digest('hex').slice(0, 12)}`;
  for (const f of art) if (!existsSync(new URL(`${folder}/thumb/${f}`, ASSETS))) missing.push(`${folder}/${f}`); else if (!read(`thumb/${f}`).includes(mark(f))) old.push(`${folder}/${f}`);
  extra.push(...thumbs.filter((f) => !art.includes(f)).map((f) => `${folder}/thumb/${f}`));
  const average = thumbs.reduce((n, f) => n + read(`thumb/${f}`).length, 0) / thumbs.length;
  if (average > { characters: 30e3, enemies: 20e3, events: 150e3, scene: 120e3 }[folder]) heavy.push(`${folder} 平均 ${Math.round(average / 1000)} KB`);
  console.log(`${folder} 小圖 ${thumbs.length} 張，平均 ${Math.round(average / 1000)} KB`);
}
assert.deepEqual({ missing, old, extra }, { missing: [], old: [], extra: [] }, '小圖沒跟上原圖，跑一次 python3 tools/resident-thumbs.py 再一起推');
assert.deepEqual(heavy, [], '小圖太大');
assert.deepEqual(thumbSources('x'), ['assets/characters/thumb/x.webp', ...characterSources('x')], '沒有小圖就退回原圖');
assert.equal(smallArt('assets/enemies/ex/a.webp'), 'assets/enemies/thumb/ex/a.webp');
assert.equal(smallArt('assets/enemies/thumb/ex/a.webp'), 'assets/enemies/thumb/ex/a.webp', '已經是小圖就不再改');
assert.equal(smallArt('assets/video/a.jpg'), 'assets/video/a.jpg', '沒有小圖的資料夾照原樣');
for (const e of Object.values(ENEMIES)) if (existsSync(new URL(`enemies/${e.art}.webp`, ASSETS))) assert(existsSync(new URL(`../${smallArt(`assets/enemies/${e.art}.webp`)}`, import.meta.url)), `${e.name} 沒有小圖`);
console.log('小圖 PASS');
