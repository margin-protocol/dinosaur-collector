// Seed a separate browser profile with all earlier bonds and two sample discoveries.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
      serviceWorkers: 'block', reducedMotion: 'reduce',
    });
    const errors = [], images = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', req => { if (req.url().includes('/assets/bonds/')) images.push(req.url()); });
    await page.goto(process.env.TEST_URL || 'http://127.0.0.1:8000');
    if (await page.locator('#intro-ok').isVisible()) await page.click('#intro-ok');await page.locator('#intro').waitFor({state:'hidden'});
    const locked = await page.evaluate(async () => {
      const { TEAM_BONDS } = await import('./js/team-bonds.js');
      const { BOND_ART, bondArtSrc } = await import('./js/bond-art.js');
      const { loadState } = await import('./js/state.js');
      const state = loadState(), at = '2026-12-15T04:00:00Z';
      const discovered = b => !/^v[345]-/.test(b.album||'') || ['sofa-snow', 'snow-hat'].includes(b.id);
      state.dex = Object.fromEntries(TEAM_BONDS.flatMap(b => b.nos).map(no => [no, { at }]));
      state.affection = Object.fromEntries(Object.keys(state.dex).map(no => [no, { pts: 150 }]));
      state.hatched = 99;
      state.tutorial = null;
      state.guide = { seen: ['battle', 'errand', 'atlas'], unlocked: ['errand', 'wheel', 'battle', 'archive'] };
      state.teamBonds = { unlocked: Object.fromEntries(TEAM_BONDS.filter(discovered).map(b => [b.id, at])) };
      localStorage.setItem('siang-collector:v1', JSON.stringify(state));
      localStorage.setItem('siang-collector:residents:v1', '[]');
      return TEAM_BONDS.filter(b => !discovered(b)).flatMap(b => [bondArtSrc(b.id), BOND_ART[b.id].thumb]);
    });
    await page.reload();
    await page.click('#home-errand');
    await page.click('#tab-atlas');
    const save = () => page.evaluate(() => localStorage.getItem('siang-collector:v1'));
    const before = await save();
    const select = page.getByRole('combobox', { name: '翻閱羈絆相簿' });
    assert.match(await select.textContent(), /全部合照 27\/55/);
    const shot = process.env.SHOT;
    if (shot) fs.mkdirSync(shot, { recursive: true });
    for (const [id, count, photo, theme] of [['animals', 6, 'sofa-snow', 'sakura'], ['weather', 2, 'snow-hat', 'blue']]) {
      await page.evaluate(t => { document.documentElement.dataset.theme = t; }, theme);
      await select.selectOption('v3-' + id);
      const cards = page.locator('[data-pane="bond"] .team-bond-card');
      assert.equal(await cards.count(), count);
      assert.match(await select.locator('option:checked').textContent(), new RegExp('1/' + count));
      assert.equal(await cards.locator('img').count(), 1);
      const hint = cards.first().locator('details');
      await hint.locator('summary').click();
      assert(await hint.locator('p').isVisible());
      const open = page.locator('[data-bond-art="' + photo + '"]');
      const dialog = page.locator('#bond-photo-viewer[open]');
      for (const width of [360, 390, 430]) {
        await page.setViewportSize({ width, height: 844 });
        await open.scrollIntoViewIfNeeded();
        await open.locator('img').evaluate(i => i.decode());
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        if (shot && width === 390) await page.screenshot({ path: shot + '/' + id + '-album.png' });
        await open.click();
        await dialog.locator('img').evaluate(i => i.decode());
        await dialog.getByText('重看合照小故事').click();
        assert(await dialog.evaluate(d => d.scrollWidth <= d.clientWidth));
        if (shot && width === 390) await page.screenshot({ path: shot + '/' + id + '-story.png' });
        await dialog.getByText('直接看合照').click();
        await dialog.getByRole('button', { name: '關閉羈絆合照' }).click();
      }
    }
    assert(!images.some(url => locked.some(path => url.includes('/' + path))));
    assert.equal(await save(), before);
    await page.goto(new URL('docs/review/team-bonds-v3/', page.url()).href);
    await page.locator('article').last().waitFor();
    assert.equal(await page.locator('article').count(), 8);
    for (const button of await page.locator('article button').all()) {
      await button.locator('img').evaluate(i => i.decode());
      await button.click();
      await page.locator('dialog[open] img').evaluate(i => i.decode());
      await page.locator('dialog button').click();
    }
    assert.deepEqual(errors, []);
    console.log('PASS third album progress, hints, locked art privacy, replay, stable save, both themes at 360/390/430, all 8 review images');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
