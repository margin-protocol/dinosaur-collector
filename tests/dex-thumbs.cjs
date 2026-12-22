// 圖鑑格子用小圖、點開才載原圖（健檢 E17）：收滿的圖鑑從頭捲到尾，平均一格要小於 22 KB（做的時候 152 格共 2.9 MB，原圖是 32 MB）
const { chromium } = require('playwright'), assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, serviceWorkers: 'block' }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:8000');
  await p.evaluate(async () => {
    const { CHARACTERS } = await import('/js/eggs.js'); const k = 'siang-collector:v1', s = JSON.parse(localStorage.getItem(k));
    s.seenIntro = true; s.tutorial = null; s.hatched = 300; s.dex = Object.fromEntries(Object.keys(CHARACTERS).map((no) => [no, { at: '2026-12-01T04:00:00Z' }]));
    localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('siang-collector:dex-mode:v1', 'all');
  });
  await p.reload(); await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
  const got = new Map(); // 圖鑑打開之後才下載的居民圖
  const lost = []; // 找不到的小圖（會慢一秒多才退回原圖）
  p.on('response', (r) => { const f = new URL(r.url()).pathname; if (!f.includes('/assets/characters/')) return; if (r.ok() || r.status() === 304) got.set(f, Number(r.headers()['content-length'] || 0)); else lost.push(f); });
  await p.evaluate(() => document.querySelector('button[data-view="dex"]').click());
  await p.locator('.dex__img').first().waitFor();
  const cards = await p.locator('.dex__img').count(); assert(cards > 100, `圖鑑有 ${cards} 格`);
  for (let y = 0; ; y += 700) { const end = await p.evaluate((t) => { scrollTo(0, t); return scrollY + innerHeight >= document.documentElement.scrollHeight - 2; }, y); await p.waitForTimeout(60); if (end) break; }
  await p.waitForFunction(() => [...document.querySelectorAll('.dex__img')].every((i) => i.complete && i.naturalWidth), null, { timeout: 20000 });
  const big = [...got.keys()].filter((f) => !f.includes('/thumb/')), bytes = [...got.values()].reduce((a, n) => a + n, 0);
  assert.deepEqual(lost, [], '每一格都要有小圖'); assert.deepEqual(big, [], '格子不該載原圖'); assert(got.size > 100); assert(bytes / got.size < 22e3, `平均一格 ${Math.round(bytes / got.size / 1000)} KB`);
  // 點開：先看到小圖，再換成原圖
  let release; const hold = new Promise((r) => { release = r; });
  await p.route('**/assets/characters/siang-002-strawberry.webp', async (r) => { await hold; await r.continue(); });
  await p.evaluate(() => document.querySelector('[data-dex-no="002"]').click());
  const img = p.locator('#dex-detail-img'); await img.waitFor();
  assert.match(await img.getAttribute('src'), /thumb\/siang-002-strawberry\.webp/, '原圖還沒到之前先放小圖');
  release(); await p.waitForFunction(() => { const i = document.getElementById('dex-detail-img'); return /characters\/siang-002-strawberry\.webp$/.test(i.src) && i.naturalWidth === 1024; });
  await p.evaluate(() => document.querySelector('dialog[open]').close());
  // 連點兩位：慢到的那張不能蓋掉後來點的
  let late; const slow = new Promise((r) => { late = r; });
  await p.route('**/assets/characters/siang-003-umbrella.webp', async (r) => { await slow; await r.continue(); });
  await p.evaluate(() => { document.querySelector('[data-dex-no="003"]').click(); document.querySelector('dialog[open]').close(); document.querySelector('[data-dex-no="005"]').click(); });
  await p.waitForFunction(() => /characters\/siang-005[^/]*\.webp$/.test(document.getElementById('dex-detail-img').src)); late(); await p.waitForTimeout(500);
  assert.match(await img.getAttribute('src'), /siang-005/);
  await p.evaluate(() => document.querySelector('dialog[open]').close());
  // 沒有小圖就退回原圖
  const src = await p.evaluate(async () => { const { loadWithFallback, thumbSources } = await import('/js/eggs.js'); const i = new Image(); const s = thumbSources('siang-006-gardener'); s[0] = 'assets/characters/thumb/沒有這張.webp'; loadWithFallback(i, s); await new Promise((r) => { i.onload = r; }); return i.src; });
  assert.match(src, /characters\/siang-006-gardener\.webp$/);
  assert.deepEqual(errs, []); console.log(`圖鑑 ${cards} 格，居民圖共 ${(bytes / 1e6).toFixed(2)} MB PASS`); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
