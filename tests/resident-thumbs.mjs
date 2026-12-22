// node tests/resident-thumbs.mjs：每張居民立繪都要有跟得上的小圖（圖鑑、選隊的格子用，健檢 E17）
import './_full-roster.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const { CHARACTERS, thumbSources, characterSources } = await import('../js/eggs.js');
const ART = new URL('../assets/characters/', import.meta.url), THUMB = new URL('thumb/', ART);
const webp = (dir, deep) => readdirSync(dir, { recursive: deep }).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.webp'));
const residents = Object.values(CHARACTERS).map((c) => `${c.image}.webp`); // No.001 的立繪在子資料夾
const art = [...new Set([...webp(ART), ...residents])], thumbs = webp(THUMB, true);
const mark = (f) => `src:${createHash('sha1').update(readFileSync(new URL(f, ART))).digest('hex').slice(0, 12)}`;

const missing = art.filter((f) => !existsSync(new URL(f, THUMB)));
const old = art.filter((f) => !missing.includes(f) && !readFileSync(new URL(f, THUMB)).includes(mark(f)));
const extra = thumbs.filter((f) => !art.includes(f));
assert.deepEqual({ missing, old, extra }, { missing: [], old: [], extra: [] }, '小圖沒跟上立繪，跑一次 python3 tools/resident-thumbs.py 再一起推');

const total = thumbs.reduce((n, f) => n + readFileSync(new URL(f, THUMB)).length, 0);
assert(total / thumbs.length < 30e3, `小圖平均太大：${Math.round(total / thumbs.length / 1000)} KB`);
assert.deepEqual(thumbSources('x'), ['assets/characters/thumb/x.webp', ...characterSources('x')], '沒有小圖就退回原圖');
console.log(`居民小圖 ${thumbs.length} 張，共 ${(total / 1e6).toFixed(1)} MB PASS`);
