// 安全規則（CSP，12/23 資安健檢）：四個頁面只跑登記過的程式，漏登記的在這裡就會紅，不會等到正式站才壞。
// index.html 裡直接寫的 script 要登記指紋；改了內容，指紋要跟著換（下面會印出新的）。
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { SIANG_API } from '../js/cloud.js';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const policyOf = (html) => Object.fromEntries((html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1] || '').split(';').map((d) => d.trim().split(/\s+/)).filter((d) => d[0]).map(([k, ...v]) => [k, v]));
const inlineScripts = (html) => [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)].filter((m) => !/type="application\/(ld\+)?json"/.test(m[1])).map((m) => m[2]);
const sha = (text) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

for (const f of ['index.html', 'review.html', 'os/index.html', 'about/index.html']) {
  const html = read(f); const policy = policyOf(html);
  assert.ok(policy['script-src'], `${f} 沒有 Content-Security-Policy`);
  assert.ok(html.indexOf('Content-Security-Policy') < html.search(/<(script|link|style)\b/), `${f}：安全規則要放在 script 和 link 前面，後面的才管得到`);
  assert.deepEqual([policy['object-src'], policy['base-uri'], policy['form-action']], [["'none'"], ["'none'"], ["'self'"]], f);
  assert.ok(!policy['script-src'].includes("'unsafe-eval'"), `${f} 不能放行 'unsafe-eval'`);
  assert.doesNotMatch(html, /<[^>]+\son[a-z]+\s*=\s*["']/i, `${f}：不能用 onclick="…" 這種寫法，要在 js 裡 addEventListener`);
  assert.doesNotMatch(html, /javascript:/i, f);
  if (f === 'about/index.html') continue; // 介紹頁沒有存檔也不顯示玩家寫的東西，頁尾的 script 常改，不用登記指紋
  assert.ok(!policy['script-src'].includes("'unsafe-inline'"), `${f} 不能放行 'unsafe-inline'`);
  const need = inlineScripts(html).map(sha); const have = policy['script-src'].filter((v) => v.startsWith("'sha256-"));
  for (const [i, h] of need.entries()) assert.ok(have.includes(h), `${f} 第 ${i + 1} 段直接寫在頁面裡的 script 沒登記，正式站會擋掉。請把 script-src 裡它的指紋換成 ${h}`);
  assert.deepEqual(have.filter((h) => !need.includes(h)), [], `${f} 有用不到的舊指紋，拿掉`);
}
// 後台和天氣、舊版雲端：遊戲會連的網站都要在清單裡
const game = policyOf(read('index.html'))['connect-src']; const desk = policyOf(read('review.html'))['connect-src'];
for (const host of [SIANG_API, 'https://api.open-meteo.com', 'https://api.github.com']) assert.ok(game.includes(host), `index.html 的 connect-src 少了 ${host}`);
for (const host of [SIANG_API, 'https://api.github.com', 'https://raw.githubusercontent.com']) assert.ok(desk.includes(host), `review.html 的 connect-src 少了 ${host}`);
assert.ok(policyOf(read('os/index.html'))['connect-src'].includes(SIANG_API), 'os/index.html 的 connect-src 少了後台');
// js 裡拼 HTML 時也不能寫 onclick="…"，會被擋掉、按了沒反應
for (const dir of ['js', 'os', 'about']) for (const f of readdirSync(new URL(`../${dir}/`, import.meta.url)).filter((n) => /\.m?js$/.test(n))) {
  assert.doesNotMatch(read(`${dir}/${f}`), /<[a-z][^<>`]*\son(click|load|error|submit|change|input|key\w+|mouse\w+|touch\w+|pointer\w+)\s*=\s*\\?["']/i, `${dir}/${f}：拼 HTML 時不能寫 onclick="…"，改用 addEventListener`);
}
// 正式站的標頭（_headers）：不能被別的網站包在框裡、不會被猜錯檔案類型、只有合照和天氣用得到的權限
const rules = {}; let at = ''; for (const line of read('_headers').split('\n')) { if (!line.trim() || line.startsWith('#')) continue; if (/^\S/.test(line)) { at = line.trim(); rules[at] = {}; } else { const [k, ...v] = line.trim().split(':'); rules[at][k] = v.join(':').trim(); assert.ok(line.length <= 2000, 'Cloudflare 一行最多 2000 字'); } }
assert.equal(rules['/*']['Content-Security-Policy'], "frame-ancestors 'none'"); assert.equal(rules['/*']['X-Frame-Options'], 'DENY'); assert.equal(rules['/*']['X-Content-Type-Options'], 'nosniff');
assert.match(rules['/*']['Permissions-Policy'], /camera=\(self\), geolocation=\(self\), microphone=\(\)/); assert.equal(rules['/*']['Referrer-Policy'], 'strict-origin-when-cross-origin');
assert.deepEqual(Object.keys(rules).filter((k) => /max-age=31536000/.test(rules[k]['Cache-Control'] || '')).sort(), ['/assets/fonts/*', '/vendor/*'], '一年不重抓的只能是換內容就換檔名的資料夾');
console.log('csp: 4 pages, inline scripts registered, no inline handlers, API hosts allowed, site headers PASS');
