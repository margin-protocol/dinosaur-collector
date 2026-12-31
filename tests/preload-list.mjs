// 先下載清單（12/23 效能）：index.html 的樣式檔寫在載入畫面後面，瀏覽器會載完一個才找下一個。
// 每一個都要在 <head> 裡先列一行 preload，才會一起下載；這裡檢查有沒有漏列、多列。
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const head = html.slice(0, html.indexOf('</head>')), body = html.slice(html.indexOf('</head>'));
const hrefs = (text, re) => [...text.matchAll(re)].map((m) => m[1]);
const listed = hrefs(head, /<link rel="preload" as="style" href="([^"]+)">/g), used = hrefs(body, /<link rel="stylesheet" href="([^"]+)">/g);
const deferred = hrefs(body, /<template data-css="([^"]+)"><\/template>/g);
assert.ok(used.length + deferred.length > 30);
const app = readFileSync(new URL('js/app.js', root), 'utf8');
for (const name of deferred) {
  assert.ok(existsSync(new URL('css/'+name+'.css',root)));
  assert.ok(app.includes("'"+name+"'"), name);
}
assert.deepEqual(used.filter((f) => !listed.includes(f)), [], '這些樣式檔沒有先列在 <head>，會排隊下載：各加一行 <link rel="preload" as="style" href="…">');
assert.deepEqual(listed.filter((f) => !used.includes(f)), [], '這些樣式檔已經沒在用了，<head> 裡先下載的那一行也要拿掉');
// 其他先下載的（程式、字型）：檔案要在，後面也真的有用到
for (const f of hrefs(head, /<link rel="(?:modulepreload|preload)"[^>]*? href="([^"]+)"/g)) {
  assert.ok(existsSync(new URL(f, root)), `先下載清單裡的 ${f} 不見了`);
  if (f.startsWith('js/')) assert.ok(html.includes(` src="${f}"`) || app.includes(`from './${f.slice(3)}'`), `${f} 已經不是頁面直接載的程式，先下載的那一行要拿掉`);
}
console.log(`ok preload-list：${used.length} 個樣式檔都會一起下載`);
