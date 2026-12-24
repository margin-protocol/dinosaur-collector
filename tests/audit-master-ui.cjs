// node tests/run.mjs audit-master-ui — MASTER AUDIT 12/24 的畫面修正：出門擋討伐中（MA-01）、骰命頁接到潮汐（MA-05）、沒人可派不叫你派（MA-07）、隔很久回來看得到還有幾筆（MA-11）、活動和支線分頁的內容排前面（MA-09）
// @day 2026-12-24
const { chromium } = require('playwright'), assert = require('node:assert/strict');
const KEY = 'siang-collector:v1', W = Number(process.env.W || 360);
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] }); const errs = [];
  async function open(nos, { at = '', news = false } = {}) {
    const c = await b.newContext({ viewport: { width: W, height: 780 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', timezoneId: 'Asia/Taipei', serviceWorkers: 'block', deviceScaleFactor: process.env.SHOT ? 2 : 1 });
    await c.addInitScript(([at, news]) => { globalThis.__testWhatsNew = news; if (at) { const off = Date.parse(at) - Date.now(), now = Date.now.bind(Date), D = Date; Date.now = () => now() + off; globalThis.Date = new Proxy(D, { construct: (T, a) => (a.length ? new T(...a) : new T(T.now())) }); } }, [at, news]);
    const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('http://127.0.0.1:8000'); await p.waitForTimeout(400);
    await p.evaluate(([key, nos]) => { const s = JSON.parse(localStorage.getItem(key)); s.seenIntro = true; s.tutorial = null; s.hatched = nos.length; s.dex = Object.fromEntries(nos.map((no) => [no, { at: new Date().toISOString() }])); s.guide = { v: 2, seen: [], unlocked: [], full: true }; delete s.guide; localStorage.setItem(key, JSON.stringify(s)); localStorage.setItem('siang-collector:hello:v1', 'done'); }, [KEY, nos]);
    if (news) await p.evaluate(() => { localStorage.setItem('siang-collector:seen-version', '2026.11.18'); });
    await p.reload(); await p.waitForTimeout(600); return p;
  }
  const save = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  const shot = (p, n) => process.env.SHOT && p.screenshot({ path: `${process.env.SHOT}-${n}.png` });

  // MA-01：出門選好 001，又把她派去討伐，回來按出發 → 不會兩邊都在
  let p = await open(['001', '002', '003', '004']);
  await p.locator('#home-errand').click(); await p.locator('#errand-places button').first().click(); await p.locator('#errand-siangs [data-siang="001"]').click();
  assert.equal(await p.locator('#errand-go').isDisabled(), false);
  await p.evaluate(async () => { const { updateState } = await import('/js/state.js'); const B = await import('/js/battle.js'); await updateState((c) => B.startBattle(c, 'mochi', ['001'], { rand: () => 0 })); }); // 像另一個分頁派出去，這頁還不知道
  await p.locator('#errand-go').click(); await p.waitForFunction(() => document.getElementById('errand-status').textContent.includes('已經在忙了'));
  let s = await save(p); assert.equal(s.errands.active.length, 0); assert.equal(s.battle.active.length, 1); await p.context().close();

  // MA-07：只有一位、已經在外面 → 清單不提「派一位居民出門」
  p = await open(['001']); const items = async () => { await p.locator('#today-strip .today-all').click(); const t = await p.locator('#today-dialog .today-item b').allTextContents(); await p.locator('#close-today').click(); return t; };
  assert.ok((await items()).includes('派一位居民出門'));
  await p.evaluate(async () => { const { updateState } = await import('/js/state.js'); const E = await import('/js/errands.js'); await updateState((c) => { E.depart(c, { place: 'park', nos: ['001'] }); }); }); await p.reload(); await p.waitForTimeout(600);
  assert.equal((await items()).includes('派一位居民出門'), false, '沒有人可以派'); await p.context().close();

  // MA-05：1/2 從骰命頁走得到潮汐；手記不寫「試玩中」
  p = await open(['001', '002', '003'], { at: '2027-01-02T12:00:00+08:00' }); await p.evaluate(() => { location.hash = '#dice'; }); await p.locator('[data-act="tide"]').waitFor(); await shot(p, 'dice');
  const txt = await p.locator('#dice-root').innerText(); assert.ok(!/準備中|必給骰命蛋/.test(txt), txt); await p.locator('[data-act="tide"]').click(); await p.waitForFunction(() => document.body.dataset.view === 'tide');
  assert.ok(!(await p.locator('#open-tide').textContent()).includes('試玩')); await p.context().close();

  // MA-11：一個多月沒來 → 三筆＋還有幾筆＋大事；點下去是全部，沒看過的都標 NEW
  p = await open(['001', '002'], { news: true }); await p.locator('#whats-new[open]').waitFor({ timeout: 15000 });
  assert.equal(await p.locator('.whats-new__entry').count(), 3); assert.match(await p.locator('#whats-new-all').innerText(), /還有 \d{3} 筆/); assert.ok(await p.locator('#whats-new-big li').count() >= 4); await p.locator('#whats-new-more').scrollIntoViewIfNeeded(); await shot(p, 'news');
  await p.locator('#whats-new-all').click(); await p.waitForFunction(() => document.querySelectorAll('.whats-new__entry').length > 100); assert.ok(await p.locator('.whats-new__entry.is-new').count() > 100); assert.ok(await p.locator('#whats-new-more').isHidden());
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false); await p.context().close();
  // MA-09：活動、支線分頁內容先出現，常用隊伍、檔案館、出勤在下面；切回主線回到原本的位置
  p = await open(['001', '002', '003', '004']); await p.locator('#home-errand').click(); await p.locator('#tab-battle').click();
  const top = (sel) => p.locator(sel).evaluate((n) => n.getBoundingClientRect().top); const tab = (t) => p.locator('.battle-tabs button', { hasText: t }).click();
  const aboveMap = async () => (await top('#open-archive-battle')) < (await top('#battle-map')) && (await top('#team-presets-glance')) <= (await top('#battle-map'));
  await tab('主線'); assert.ok(await aboveMap());
  for (const t of ['活動', '支線']) {
    await tab(t); await p.waitForTimeout(500); await shot(p, `tab-${t}`);
    assert.equal(await aboveMap(), false, t); assert.ok((await top('#battle-map > :first-child')) < (await top('#siang-roster')), t); assert.ok((await top('#siang-roster')) < (await top('#open-archive-battle')), t);
    if (process.env.SHOT) { await p.locator('#open-archive-battle').scrollIntoViewIfNeeded(); await shot(p, `tab-${t}-end`); }
  }
  await tab('主線'); assert.ok(await aboveMap(), '切回主線'); await p.context().close();
  assert.deepEqual(errs, []); await b.close(); console.log('audit-master-ui PASS');
})().catch((e) => { console.error(e); process.exit(1); });
