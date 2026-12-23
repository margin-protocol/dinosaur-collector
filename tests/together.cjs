// 居民記得你（健檢 E9，湘 12/23）：隔天打開首頁有人提起昨天一件具體的事、只提一次；居民頁看得到事件和日期；
// 出門、回答小恐龍、隨手收藏、《以龍之名》走完，都會記下來
const { chromium } = require('playwright'), assert = require('node:assert/strict');
const KEY = 'siang-collector:v1';
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', reducedMotion: 'reduce' }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.setDefaultTimeout(15000);
  const save = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  const edit = (fn, arg) => p.evaluate(async ({ k, fn, arg }) => { const s = JSON.parse(localStorage.getItem(k)); await (0, eval)(`(${fn})`)(s, arg); localStorage.setItem(k, JSON.stringify(s)); }, { k: KEY, fn: String(fn), arg });
  const shut = () => p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelectorAll('.dfx-stamp, .dfx-mark').forEach((n) => n.remove()); });
  await p.addInitScript(() => { window.__testRecall = true; });
  await p.goto('http://127.0.0.1:8000');
  await edit((s) => {
    s.seenIntro = true; s.tutorial = null; s.hatched = 5; s.gifts = { eggs: [] };
    s.dex = { '001': { at: '2026-11-20T04:00:00Z' }, '003': { at: '2026-12-23T01:00:00Z' }, '004': { at: '2026-11-22T04:00:00Z' }, 'MO-001': { at: '2026-11-27T04:00:00Z' }, 'MO-008': { at: '2026-11-27T04:00:00Z' } };
    s.together = { '003': [{ k: 'trip', at: '2026-12-22', d: 'conv', t: '買了兩個布丁。' }] };
    s.recall = { last: '', next: [{ no: '003', k: 'trip', at: '2026-12-22', d: 'conv' }, { no: 'MO-001', k: 'win', at: '2026-12-22', d: '焦糖大王' }], said: [] };
    s.anniv = Object.fromEntries(Object.keys(s.dex).map((no) => [no, 9999]));
    localStorage.setItem('siang-collector:residents:v1', JSON.stringify(['001', '003', '004'])); localStorage.setItem('siang-collector:player-name:v1', '小魚');
  });

  // ── 隔天打開首頁：在場的那位自己說，叫得出名字、說得出地點，放在左右按鈕中間
  await p.reload(); await shut();
  const said = p.locator('.resident-bubble.is-recall'); await said.waitFor();
  assert.match(await said.textContent(), /^小魚，昨天(去|在)便利商店/); assert.equal(await p.locator('.resident-slot:has(.is-recall)').getAttribute('data-character'), '003');
  const box = await p.evaluate(() => { const r = document.querySelector('.is-recall').getBoundingClientRect(); const all = (q) => [...document.querySelectorAll(q)].map((e) => e.getBoundingClientRect()).filter((o) => o.width); return { left: r.left - Math.max(0, ...all('.room-snack').map((o) => o.right)), right: Math.min(innerWidth, ...all('.room-letter').map((o) => o.left)) - r.right, top: r.top, size: getComputedStyle(document.querySelector('.is-recall')).fontSize }; });
  assert.ok(box.left >= 0 && box.right >= 0 && box.top > 0, JSON.stringify(box)); assert.equal(box.size, '14px');
  let s = await save(); assert.equal(s.recall.last, '2026-12-23'); assert.deepEqual(s.recall.next.map((e) => e.no), ['MO-001'], '說過的拿掉，其他的還在');
  // 按「看圖鑑」到她的居民頁
  await p.click('.resident-dex'); await p.locator('#dex-detail[open]').waitFor();
  assert.deepEqual(await p.locator('#dex-together-list .together').allTextContents(), ['12/22第一次出門便利商店買了兩個布丁。']); assert.equal(await p.locator('#dex-together-empty').isVisible(), false);
  await shut();
  // 三天內不再提：回首頁等一下，誰都沒開口
  await p.evaluate(() => { location.hash = 'dex'; }); await p.evaluate(() => { location.hash = 'home'; }); await p.waitForTimeout(3200); assert.equal((await save()).recall.next.length, 1);
  // 過了三天、那位不在首頁：小恐龍轉達
  await edit((x) => { x.recall.last = '2026-12-20'; }); await p.reload(); await p.evaluate(() => document.getElementById('daily-gift').click()); await shut();
  await p.waitForFunction(() => /^聞止水要我跟你說：「小魚，昨日.*焦糖大王.*」$/.test(document.getElementById('bubble-text').textContent), null, { timeout: 20000 });
  assert.equal((await save()).recall.next.length, 0);

  // ── 還沒有紀錄的居民：一行說明
  await p.evaluate(() => { document.querySelector('button[data-view="dex"]').click(); }); await p.evaluate(() => document.querySelector('[data-dex-no="001"]').click());
  assert.match(await p.textContent('#dex-together-empty'), /派她出門/); assert.equal(await p.locator('#dex-together-list .together').count(), 0); await shut();

  // ── 出門回來、回答小恐龍的問題，都會記下來
  await edit(async (x) => { const { depart } = await import('/js/errands.js'); const r = depart(x, { place: 'conv', nos: ['001'] }, new Date(Date.now() - 6 * 36e5)); if (typeof r === 'string') throw new Error(r); x.wishes = { ...x.wishes, done: [], ids: ['red', 'quiz:3', 'theme:1'] }; localStorage.setItem('siang-collector:presenter:v1', '004'); });
  await p.goto('http://127.0.0.1:8000/#home'); await p.reload(); await shut();
  await p.evaluate(() => document.getElementById('home-errand').click()); await p.locator('#errands[open], dialog[open]').first().waitFor(); await p.locator('dialog[open] button', { hasText: /^收下$/ }).first().click();
  await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).together['001'], KEY); s = await save();
  assert.deepEqual(s.together['001'].map((e) => [e.k, e.at, e.d]), [['trip', '2026-12-23', 'conv']]); assert.ok(s.together['001'][0].t.length > 3, '帶回來的那句也留著'); await shut();
  await p.evaluate(() => { location.hash = 'wish'; }); await p.locator('#book-gems button').nth(1).click();
  await p.locator('.mission[data-wish="quiz:3"] .mission-quiz button').first().click(); await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).wishes.done.includes('quiz:3'), KEY); s = await save();
  const heard = Object.entries(s.together).filter(([, list]) => list.some((e) => e.k === 'quiz')); assert.equal(heard.length, 1, '陪你許願的那位聽到了'); assert.deepEqual(heard[0][1].find((e) => e.k === 'quiz').d, '3:0'); await p.waitForTimeout(400); await shut();

  // ── 隨手收藏：留一張小圖，另外一格，不擠掉每日主題
  const png = Buffer.from(await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 640; c.height = 480; const x = c.getContext('2d'); for (let i = 0; i < 60; i++) { x.fillStyle = `hsl(${i * 53 % 360} 70% 55%)`; x.fillRect(i * 41 % 600, i * 29 % 440, 90, 70); } return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  await p.setInputFiles('#snap-input', { name: 'a.png', mimeType: 'image/png', buffer: png }); await p.waitForFunction(() => JSON.parse(localStorage.getItem('siang-collector:snap-album:v1') || '[]').length === 1); await shut();
  await p.evaluate(() => document.getElementById('open-album').click()); assert.equal(await p.locator('.album-item').count(), 0); await p.click('[data-album="snaps"]');
  await p.waitForFunction(() => document.querySelector('.album-item img')?.naturalWidth === 220); assert.equal((await p.textContent('.album-item')).trim(), '12/23'); assert.ok(JSON.stringify(await save()).indexOf('data:image') < 0, '照片不進存檔');
  await p.click('[data-album="daily"]'); assert.equal(await p.locator('.album-item').count(), 0); await shut();

  // ── 《以龍之名》走完：回家的路上三位各說一句、好感 +6
  await edit(async (x) => { const m = await import('/js/dice.js'); m.ensureDice(x); x.dice.run = { ...m.newRun(['001', '003', 'MO-008']), at: 'E13', stance: 'help', met: [], route: ['E01'] }; x.affection = {}; });
  await p.goto('http://127.0.0.1:8000/#dice'); await p.reload(); await shut(); await p.locator('button[data-final]').first().waitFor(); const before = (await save()).affection; await p.locator('button[data-final]').first().click();
  for (let i = 0; i < 40 && !(await p.locator('.dice-home').isVisible()); i++) { await p.waitForTimeout(150); await shut(); }
  for (let i = 0; i < 6; i++) { await p.waitForTimeout(150); await shut(); }
  assert.equal(await p.locator('.dice-home__one').count(), 3); assert.deepEqual(await p.locator('.dice-home__one em').allTextContents(), ['♡+6', '♡+6', '♡+6']); s = await save();
  for (const no of ['001', '003', 'MO-008']) { assert.equal(s.affection[no].pts - (before[no]?.pts || 0), 6, no); assert.ok(s.together[no].some((e) => e.k === 'book' && e.d === 'dice'), no); }
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '手機寬度不會左右捲');
  assert.deepEqual(errs, []); console.log('together: 首頁提起／轉達／只提一次、居民頁、出門、問答、隨手收藏、骰命回家 PASS'); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
