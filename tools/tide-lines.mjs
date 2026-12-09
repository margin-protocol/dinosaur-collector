// 把 js/tide-chNN.js 的台詞連同上下文列出來，給標說話者用：node tools/tide-lines.mjs <輸出資料夾> 1 2 …
// 每段（passage）一個編號；以「」『』開頭的是台詞（Q），其餘是旁白。標好的結果存成 CHNN-speakers.json：{ "P3": { "5": "MW-006" } }
import fs from 'node:fs';
const [out, ...nums] = process.argv.slice(2);
for (const n of nums) {
  const id = String(n).padStart(2, '0');
  const ch = (await import(`../js/tide-ch${id}.js`)).default;
  const ps = []; const walk = (bs, path) => { const lines = []; const flush = () => { if (lines.length) ps.push({ path, lines: lines.splice(0) }); };
    for (const b of bs || []) { if (b.p != null) lines.push(b.p); else if (b.if) { flush(); walk(b.then, `${path} [條件]`); walk(b.else, `${path} [否則]`); } else if (b.check) { flush(); for (const [k, v] of Object.entries(b.out || {})) walk(v, `${path} 檢定${k}`); } }
    flush(); };
  for (const sc of ch.scenes) {
    walk(sc.body, `${sc.id} ${sc.title || ''}`);
    for (const o of sc.options) for (const [k, v] of Object.entries(o.out || {})) walk(v, `${sc.id} 選項${o.key}「${o.label || ''}」${k}`);
    for (const l of sc.locs || []) for (const o of l.options || []) for (const [k, v] of Object.entries(o.out || {})) walk(v, `${sc.id} 地點${l.key} 選項${o.key}「${o.label || ''}」${k}`);
    walk(sc.tail, `${sc.id} 尾`); walk(sc.done, `${sc.id} 問完`);
  }
  if (ch.night) walk(ch.night, '旅館之夜');
  let txt = `# CH${id} ${ch.title}（${ch['主要人物'] || ''}）\n`; let q = 0;
  ps.forEach((p, i) => { if (!p.lines.some((l) => /^[「『]/.test(l))) return; txt += `\n## P${i} ${p.path}\n`; p.lines.forEach((l, j) => { const isQ = /^[「『]/.test(l); if (isQ) q++; txt += `${isQ ? 'Q' : ' '} ${j} ${l}\n`; }); });
  fs.writeFileSync(`${out}/CH${id}-lines.txt`, txt);
  fs.writeFileSync(`${out}/CH${id}-passages.json`, JSON.stringify(ps.map((p) => p.lines)));
  console.log(`CH${id}: ${q} 句台詞`);
}
