// 同行居民章末台詞：/mnt/project-files/dice-book-2/COMPANION_LINES.md → js/tide-companions.js
// 用法：node tools/tide-companions.mjs [md 路徑]
import fs from 'node:fs';
const src = process.argv[2] || '/mnt/project-files/dice-book-2/COMPANION_LINES.md';
const TONE = { '日常／生活': 'daily', '動物／自然': 'nature', '戰鬥／冒險': 'quest', '奇幻／神秘': 'mystic', '科技／研究': 'lab', '節慶／療癒': 'warm', 預設: 'other' };
const out = {}; let ch = null;
for (const raw of fs.readFileSync(src, 'utf8').split('\n')) {
  const h = raw.match(/^## CH(\d\d)/); if (h) { ch = h[1]; out[ch] = { cover: {}, series: {} }; continue; }
  const m = ch && raw.match(/^- ([^：]+)：(.+)$/); if (!m) continue;
  const lines = [...m[2].matchAll(/「([^」]+)」/g)].map((x) => x[1]); if (!lines.length) continue;
  if (TONE[m[1]]) out[ch].series[TONE[m[1]]] = lines; else out[ch].cover[m[1]] = lines[0];
}
for (const [k, v] of Object.entries(out)) if (Object.keys(v.cover).length !== 8 || Object.keys(v.series).length !== 7) throw new Error(`CH${k} 不完整：封面 ${Object.keys(v.cover).length}／系列 ${Object.keys(v.series).length}`);
fs.writeFileSync(new URL('../js/tide-companions.js', import.meta.url), `// 自動產生，別手改：node tools/tide-companions.mjs（來源 dice-book-2/COMPANION_LINES.md）\nexport const COMP_LINES = ${JSON.stringify(out, null, 1)};\n`);
console.log('章數', Object.keys(out).length);
