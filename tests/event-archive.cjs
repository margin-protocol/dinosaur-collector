// 故事檔案館「活動」：結束、撤下的活動也是大封面，點開有上卷、下卷、信物、隱藏劇情；討伐頁「活動」分頁點進來直接翻到這一頁
// @day 2026-12-23
// 預覽：SHOT=檔名開頭 W=390 THEME=cream
const { chromium } = require('playwright'), assert = require('node:assert/strict'), { sameButStory } = require('./_save.cjs');
const KEY = 'siang-collector:v1', at = '2026-12-05T12:00:00.000Z';
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  for (const W of process.env.W ? [Number(process.env.W)] : [360, 430]) {
    const c = await b.newContext({ viewport: { width: W, height: 780 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' }); const p = await c.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((t) => { if (t) localStorage.setItem('siang-collector:theme:v1', t); }, process.env.THEME || '');
    await p.goto('http://127.0.0.1:8000'); await p.click('#intro-ok'); await p.locator('#intro').waitFor({ state: 'hidden' });
    const shot = async (n) => { if (process.env.SHOT) { await p.waitForTimeout(500); await p.screenshot({ path: `${process.env.SHOT}-${W}-${n}.png` }); } };
    const seed = async (n) => {
      await p.evaluate(async ({ k, n, at }) => {
        const E = await import('/js/events.js'); const s = JSON.parse(localStorage.getItem(k)); s.dex = { '001': { at: 'x' } }; s.hatched = 1; s.tutorial = null; s.guide = { seen: ['battle', 'errand', 'archive'], unlocked: ['errand', 'battle', 'archive'], full: true };
        s.battle = { ...(s.battle || {}), total: 1, stages: { mochi: { clears: 1, tries: 1, stars: 1, best: 1, firstAt: at } } };
        const prog = (def, stages, ks) => ({ stages: Object.fromEntries(E.stageOrder(def).slice(0, stages).map((id) => [id, { stars: 3, best: 1900, clears: 1, tries: 1, firstAt: at }])), story: Object.fromEntries(E.stageOrder(def).slice(0, stages).map((id) => [`${id}:before`, at])), keepsakes: Object.fromEntries(def.keepsakes.list.slice(0, ks).map((x) => [x.id, at])), keepsakeSeen: {}, leftoverAt: at });
        s.events = n.mo ? { mo: prog(E.EVENT_DEFS.mo, n.mo, n.ks) } : {}; if (n.nl) { s.events.nl = prog(E.EVENT_DEFS.nl, n.nl, 0); delete s.events.nl.leftoverAt; } s.studioJh = { seen: n.tea ? { opening: at, merge: at } : {} };
        localStorage.setItem(k, JSON.stringify(s));
      }, { k: KEY, n, at });
      await p.reload(); await p.waitForFunction(() => globalThis.__siangBooted);
    };
    const open = async () => { await p.evaluate(() => document.getElementById('open-archive').click()); await p.locator('#archive[open]').waitFor(); await p.click('[data-archive-tab="event"]'); };
    const body = async () => (await p.innerText('#archive-body')).replace(/\s+/g, ' '); const count = () => p.textContent('#archive-count-event');
    const wide = () => p.evaluate(() => { const n = document.getElementById('archive-body'); return n.scrollWidth > n.clientWidth || document.documentElement.scrollWidth > innerWidth; });
    const epi = p.locator('#chapter-epilogue[open]'); const end = async () => { await epi.waitFor(); await p.locator('#chapter-epilogue [data-a="skip"]').dispatchEvent('click'); await p.locator('.epi__end:not([hidden])').waitFor(); return (await p.innerText('.epi__end')).replace(/\s+/g, ' '); };
    const close = async () => { await p.click('.epi__end [data-a="close"]'); await epi.waitFor({ state: 'hidden' }); };

    // 沒參加過活動：墨痕江湖的名字不出現，只說冬日奇譚正開著
    await seed({}); await open(); assert.match(await body(), /《聖誕老人離職了！》現在正開著，到討伐頁的「活動」打過就會收進來/); assert.doesNotMatch(await body(), /墨痕|十萬兩/); assert.equal(await count(), '0/20'); assert.equal(await p.locator('.side-book').count(), 0);

    // 兩檔都參加過：兩本封面都闔著、第一眼看得到，已經結束的在上面
    await seed({ mo: 10, ks: 5, tea: true, nl: 5 }); const before = await p.evaluate((k) => localStorage.getItem(k), KEY); await open(); await shot('covers');
    assert.equal(await count(), '38/48'); assert.deepEqual(await p.locator('.side-book').evaluateAll((l) => l.map((n) => [n.dataset.line, n.open])), [['mo', false], ['nl', false]]); assert.equal(await wide(), false);
    assert.deepEqual(await p.locator('.side-book__title').allTextContents(), ['十萬兩紅妝', '聖誕老人離職了！']);
    const seen = await p.evaluate(() => { const box = document.getElementById('archive-body').getBoundingClientRect(); return [...document.querySelectorAll('.side-book__cover')].map((n) => { const r = n.getBoundingClientRect(); return (Math.min(r.bottom, box.bottom) - r.top) / r.height; }); }); assert.ok(seen[0] >= 1 && seen[1] > 0.6, `兩本封面都在第一個畫面裡（${seen.map((x) => x.toFixed(2))}）`);
    // 封面上的字留在圖的左半，不蓋到右邊的人
    for (const n of await p.locator('.side-book__cover').all()) assert.ok(await n.evaluate((x) => { const r = document.createRange(); r.selectNodeContents(x.querySelector('.side-book__title')); const a = x.getBoundingClientRect(), t = r.getBoundingClientRect(); return t.right <= a.left + a.width * 0.6 && t.left > a.left && t.bottom < a.bottom; }));
    const mo = p.locator('.side-book[data-line="mo"]'); await mo.locator('summary').click(); const text = (await mo.innerText()).replace(/\s+/g, ' '); await shot('open');
    assert.match(text, /墨痕江湖 看過 28 \/ 28 段/); assert.match(text, /上卷・紅妝出逃 MO-01 花轎空空[\s\S]*下卷・江湖不嫁 MO-06 桃源歇腳[\s\S]*信物 5 \/ 5 染朱婚書[\s\S]*收齊 五件信物[\s\S]*隱藏劇情 茶肆 江湖開業第一日[\s\S]*茶肆 不祥的金光[\s\S]*2026\/11\/26～12\/10 的活動，故事留著/);
    assert.equal(await wide(), false); for (const t of await mo.locator('.side-book__row,button.side-book__k').all()) assert.ok((await t.boundingBox()).height >= 43.5, '每一列都好按');
    // 點一關從開打前一路接下去；信物、茶肆各自接自己的
    await mo.locator('.side-book__row').first().click(); assert.match(await end(), /MO-01・開打前[\s\S]*隨時可以再翻[\s\S]*接著看 MO-01・打完後[\s\S]*先看到這裡/); await p.click('.epi__end [data-a="sequel"]'); await p.waitForFunction(() => document.querySelector('.epi__end').hidden); assert.match(await end(), /接著看 MO-02・開打前/); await close();
    await mo.locator('.side-book__row').nth(9).click(); assert.match(await end(), /接著看 MO-10・打完後/); await p.click('.epi__end [data-a="sequel"]'); await p.waitForFunction(() => document.querySelector('.epi__end').hidden); assert.match(await end(), /看完了/); await close();
    await mo.locator('button.side-book__k').first().click(); assert.match(await end(), /《染朱婚書》[\s\S]*接著看《鎖命金扣》/); await close();
    await mo.locator('button.side-book__k').last().click(); assert.match(await end(), /《墨色劍穗》[\s\S]*接著看 信物・收齊/); await close();
    await mo.locator('.side-book__row', { hasText: '江湖開業第一日' }).click(); assert.match(await end(), /接著看《不祥的金光》/); await close();
    sameButStory(await p.evaluate((k) => localStorage.getItem(k), KEY), before, '重讀活動不給獎勵，存檔只多記一筆「今天看過故事」');
    // 換頁再回來：翻開的那本還開著，自己闔上的就闔著；討伐那一頁不再放墨痕江湖
    await p.click('[data-archive-tab="battle"]'); assert.doesNotMatch(await body(), /墨痕江湖/); await p.click('[data-archive-tab="event"]'); assert.equal(await mo.evaluate((n) => n.open), true);
    await mo.locator('summary').click(); await p.waitForTimeout(100); await p.click('[data-archive-tab="side"]'); await p.click('[data-archive-tab="event"]'); assert.equal(await mo.evaluate((n) => n.open), false);

    // 從討伐頁「活動」分頁點進來：入口寫著墨痕江湖，直接翻到活動
    await p.click('#close-archive'); await p.evaluate(() => { localStorage.setItem('siang-collector:battle-tab:v1', 'event'); document.getElementById('open-battle').click(); }); await p.waitForFunction(() => /墨痕江湖可以在這裡重看/.test(document.getElementById('open-archive-battle').textContent)); await shot('hunt');
    await p.evaluate(() => document.getElementById('open-archive-battle').click()); await p.locator('#archive[open]').waitFor(); assert.equal(await p.getAttribute('[data-archive-tab="event"]', 'aria-selected'), 'true');

    // 只打到一半：這本先翻開，沒打到的不露標題，沒看過的隱藏劇情不提
    await seed({ mo: 6, ks: 2 }); await open(); await shot('half'); assert.equal(await mo.evaluate((n) => n.open), true, '只有一本就先翻開'); const half = (await mo.innerText()).replace(/\s+/g, ' ');
    assert.match(half, /看過 14 \/ 26 段/); assert.match(half, /MO-06 桃源歇腳 ▶ MO-07 活動結束前沒打到/); assert.doesNotMatch(half, /子夜鬼市|隱藏劇情|斷裂玉鐲|收齊/); assert.equal(await mo.locator('.side-book__row:disabled').count(), 4); assert.equal(await wide(), false);
    assert.deepEqual(errs, []); await c.close();
  }
  await b.close(); console.log('event archive: covers first, parts/keepsakes/hidden chained, entry from the hunt page, no spoilers, read-only PASS');
})().catch((e) => { console.error(e); process.exit(1); });
