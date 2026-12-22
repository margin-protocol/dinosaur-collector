// 主頁會動的居民：每位的動態檔（assets/rigs/<編號>/）格式對不對、跟現在的立繪是不是同一張（湘 12/23「可以大家都有嗎」）
import './_full-roster.mjs';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
const { CHARACTERS, characterSources } = await import('../js/eggs.js');
const { RIGS } = await import('../js/home-rig-data.js');
const { fieldOf } = await import('../js/home-rig.js');
const FIX = (no) => `重做：python3 tools/home-rig/make.py ${no}（來不及做，先刪掉 assets/rigs/${no}/，主頁會退回原立繪）`;
const none = [], sleeping = []; let bytes = 0;
for (const no of Object.keys(CHARACTERS)) {
  const dir = `assets/rigs/${no}`;
  if (Object.hasOwn(RIGS, no)) { for (const l of RIGS[no].layers) assert(existsSync(`${dir}/${l.src}`), `${dir}/${l.src} 不見了`); continue; }
  if (!existsSync(`${dir}/rig.json`)) { none.push(no); continue; } // 沒做也沒關係，主頁用原立繪
  const r = JSON.parse(readFileSync(`${dir}/rig.json`, 'utf8')), art = characterSources(CHARACTERS[no].image).find((f) => existsSync(f));
  assert.equal(r.art, statSync(art).size, `${no} 的立繪換過了，眼睛會對不上。${FIX(no)}`);
  assert(r.people.length, `${no} 沒有臉的位置`);
  for (const [x, y, d] of r.people) assert(x > 0 && x < 1024 && y > 0 && y < 1024 && d > 20 && d < 400, `${no} 臉的位置怪怪的`);
  if (r.eyes) {
    const [x0, y0, x1, y1] = r.eyes; assert(x0 >= 0 && y0 >= 0 && x1 <= 1024 && y1 <= 1024 && x1 > x0 && y1 > y0, `${no} 眼睛補丁超出畫布`); assert(r.v, `${no} 沒有版本`);
    for (const f of ['eyes_shut', 'eyes_joy']) { const size = statSync(`${dir}/${f}.webp`).size; assert(size < 40000, `${no} 的 ${f} 太大（${size}）`); bytes += size; }
  } else sleeping.push(no);
  // 臉不能被風吹歪，也不能算出壞掉的數字
  const field = fieldOf(r), at = (x, y) => field.slice((Math.round(y / 1024 * 28) * 29 + Math.round(x / 1024 * 28)) * 4, (Math.round(y / 1024 * 28) * 29 + Math.round(x / 1024 * 28)) * 4 + 4);
  assert(field.every(Number.isFinite), `${no} 算出壞掉的數字`);
  assert(r.people.every(([x, y]) => at(x, y)[0] < 0.02), `${no} 的臉會被吹歪`);
}
for (const no of readdirSync('assets/rigs')) assert(CHARACTERS[no], `assets/rigs/${no} 沒有這位居民`);
assert(bytes < 4e6, `眼睛補丁加起來 ${Math.round(bytes / 1000)} KB，太大了`);
console.log(`home-rig-files: ${Object.keys(CHARACTERS).length - none.length} 位會動（${sleeping.length} 位閉著眼，不眨眼），眼睛補丁共 ${Math.round(bytes / 1000)} KB PASS`);
if (none.length) console.log(`還沒做動態檔（主頁先用原立繪，做法在 docs/NEW_RESIDENT.md）：${none.join('、')}`);
