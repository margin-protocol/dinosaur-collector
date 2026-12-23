// 故事檔案館「支線故事」（健檢 E10）：輪替收起來之後，看過的段落能重讀；沒看過的不露標題；下檔的《島嶼不歸檔》打完第 2 章就能讀，不給獎勵
// @day 2026-12-23
// 預覽：SHOT=檔名開頭 W=390 THEME=cream
const { chromium } = require('playwright'), assert = require('node:assert/strict'), { sameButStory } = require('./_save.cjs');
const KEY = 'siang-collector:v1', W = Number(process.env.W || 360), at = '2026-12-16T12:00:00.000Z';
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  const c = await b.newContext({ viewport: { width: W, height: 780 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' }); const p = await c.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((t) => { if (t) localStorage.setItem('siang-collector:theme:v1', t); }, process.env.THEME || '');
  await p.goto('http://127.0.0.1:8000'); await p.click('#intro-ok'); await p.locator('#intro').waitFor({ state: 'hidden' });
  const shot = async (n) => { if (process.env.SHOT) { await p.waitForTimeout(500); await p.screenshot({ path: `${process.env.SHOT}-${n}.png` }); } };
  const seed = async (fn, arg) => { await p.evaluate(({ k, fn, arg }) => { const s = JSON.parse(localStorage.getItem(k)); s.dex = { '001': { at: 'x' } }; s.hatched = 1; s.tutorial = null; s.guide = { seen: ['battle', 'errand', 'archive'], unlocked: ['errand', 'wheel', 'battle', 'archive'] }; new Function('s', 'arg', fn)(s, arg); localStorage.setItem(k, JSON.stringify(s)); }, { k: KEY, fn, arg }); await p.reload(); await p.waitForFunction(() => document.body.dataset.view); await p.waitForTimeout(400); };
  const open = async () => { await p.evaluate(() => document.getElementById('open-archive').click()); await p.locator('#archive[open]').waitFor(); await p.click('[data-archive-tab="side"]'); };
  const body = () => p.textContent('#archive-body'); const count = () => p.textContent('#archive-count-side');
  const wide = () => p.evaluate(() => { const n = document.getElementById('archive-body'); return n.scrollWidth > n.clientWidth || document.documentElement.scrollWidth > innerWidth; });

  // 還沒打完第 2 章：只有一句話，什麼都不露
  await seed(''); await open(); assert.match(await body(), /打完第 2 章之後，支線才會開/); assert.doesNotMatch(await body(), /萬物不標價|島嶼不歸檔/); assert.equal(await count(), '0/33');

  // 打完第 2 章、支線一關都沒打：島嶼整本能讀，這週和上週的線只說什麼時候輪到，還沒開過的線不先講
  await seed("s.battle.stages = { 'thunder-king': { clears: 1, tries: 1, stars: 1, best: 1, firstAt: arg } }", at); await open();
  assert.match(await body(), /《萬物不標價》下次輪到 1\/11（週一）/); assert.match(await body(), /《偷走天空的人》這週正開著/); assert.doesNotMatch(await body(), /無名親屬|今天沒什麼|本生命非賣品/);
  assert.equal(await p.locator('.side-book').count(), 1); assert.equal(await count(), '11/33'); assert.equal(await wide(), false); await shot('new');
  const before = await p.evaluate((k) => localStorage.getItem(k), KEY);
  const isle = p.locator('.side-book[data-line="island"]'); if (!(await isle.evaluate((n) => n.open))) await isle.locator('summary').click();
  assert.equal(await isle.locator('.side-book__row:not(:disabled)').count(), 6, '五章＋終章'); assert.equal(await isle.locator('.side-book__ks').count(), 0, '沒打過就沒有信物');
  await isle.locator('.side-book__row').first().click(); const epi = p.locator('#chapter-epilogue[open]'); await epi.waitFor();
  const end = async () => { await p.locator('#chapter-epilogue [data-a="skip"]').dispatchEvent('click'); await p.locator('.epi__end:not([hidden])').waitFor(); return (await p.innerText('.epi__end')).replace(/\s+/g, ' '); };
  assert.match(await end(), /EX-01・開打前[\s\S]*隨時可以再翻[\s\S]*接著看 EX-01・打完後[\s\S]*先看到這裡/); await shot('end');
  await p.click('.epi__end [data-a="sequel"]'); await p.waitForFunction(() => document.querySelector('.epi__end').hidden);
  const cards = await p.evaluate(async () => { const e = await import('/js/chapter-epilogue.js'); return e.epilogueFor('side:island:isl-1:after').beats.filter((x) => x.card).map((x) => x.card); }); assert.deepEqual(cards, ['獲得信物：未經批准的姓名牌']);
  await end(); assert.match(await p.evaluate(() => document.querySelector('.epi__card b').textContent), /^信物・未經批准的姓名牌$/, '只是來讀故事的人不會看到「獲得」');
  await p.click('.epi__end [data-a="close"]'); await epi.waitFor({ state: 'hidden' });
  await isle.locator('.side-book__row').last().click(); assert.match(await end(), /終章[\s\S]*看完了/); assert.equal(await p.locator('.epi__end [data-a="sequel"]').isVisible(), false); await p.click('.epi__end [data-a="close"]');
  sameButStory(await p.evaluate((k) => localStorage.getItem(k), KEY), before, '讀故事不給獎勵，存檔只多記一筆「今天看過故事」');

  // 上週打過《萬物不標價》三關、看過第四關開打前：這週收起來了還是能讀，接著看只接看過的
  await seed(`s.battle.stages = { 'thunder-king': { clears: 1, tries: 1, stars: 1, best: 1, firstAt: arg } }; const st = {}; for (const k of ['ani-1', 'ani-2', 'ani-3']) st[k] = { stars: 3, best: 2000, clears: 1, tries: 1, firstAt: arg };
    s.side = { lines: { animals: { stages: st, keepsakes: { 'torn-tag': arg } } }, countyRan: [], candy: {}, candyWeek: { week: '', n: {} }, seen: { 'ani-1:before': arg, 'ani-2:before': arg, 'ani-3:before': arg, 'ani-4:before': arg } };`, at);
  const ks = await p.evaluate(async () => (await import('/js/side.js')).SIDE_LINES.animals.stages.slice(0, 3).map((x) => x.keepsake.id));
  await p.evaluate(({ k, ks, at }) => { const s = JSON.parse(localStorage.getItem(k)); s.side.lines.animals.keepsakes = Object.fromEntries(ks.map((x) => [x, at])); localStorage.setItem(k, JSON.stringify(s)); }, { k: KEY, ks, at }); await p.reload(); await p.waitForFunction(() => document.body.dataset.view); await p.waitForTimeout(400);
  // 從討伐頁的支線分頁點進來，直接翻到支線故事
  await p.evaluate(() => { localStorage.setItem('siang-collector:battle-tab:v1', 'side'); }); await p.evaluate(() => document.getElementById('open-battle')?.click()); await p.evaluate(() => document.getElementById('open-archive-battle').click()); await p.locator('#archive[open]').waitFor();
  assert.equal(await p.getAttribute('[data-archive-tab="side"]', 'aria-selected'), 'true'); assert.equal(await count(), '18/33');
  const ani = p.locator('.side-book[data-line="animals"]'); assert.equal(await ani.evaluate((n) => n.open), true, '看過的那本先翻開'); const text = (await ani.innerText()).replace(/\s+/g, ' ');
  assert.match(text, /看過 7 \/ 11 段/); assert.match(text, /EX-04 這裡是我家/); assert.match(text, /EX-05 還沒看過/); assert.match(text, /終章 還沒看過/); assert.match(text, /信物 3 \/ 5/); assert.match(text, /下次輪到 1\/11（週一）/); assert.equal(await wide(), false); await shot('read');
  assert.equal(await ani.locator('.side-book__row:disabled').count(), 2);
  await ani.locator('.side-book__row').nth(3).click(); await epi.waitFor(); assert.match(await end(), /EX-04・開打前[\s\S]*看完了/); assert.equal(await p.locator('.epi__end [data-a="sequel"]').isVisible(), false, '還沒打贏第四關，不會接到打完後'); await p.click('.epi__end [data-a="close"]');
  for (const t of await ani.locator('.side-book__row').all()) assert.ok((await t.boundingBox()).height >= 43.5, '每一列都好按');
  assert.deepEqual(errs, []); await b.close(); console.log('side archive: rotation re-read, no spoilers, island for chapter-2 players, guest wording, chained reading, read-only PASS');
})().catch((e) => { console.error(e); process.exit(1); });
