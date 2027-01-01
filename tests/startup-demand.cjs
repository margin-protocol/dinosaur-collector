// @day 2027-01-08
// 測真實點擊、收合、重試和節省數據。Service Worker 換版另見 sw-update.mjs。
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');

(async () => {
  const safari = Boolean(process.env.STARTUP_WEBKIT);
  const browser = await (safari ? webkit : chromium).launch(
    safari
      ? {}
      : {
          executablePath: process.env.CHROMIUM_PATH || undefined,
          args: ['--no-sandbox'],
        },
  );
  try {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    const errors = [],
      requests = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => requests.push(new URL(r.url()).pathname));
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'connection', { value: { saveData: true } });
    });
    await page.goto('http://127.0.0.1:8000/?test');
    await page.waitForFunction(() => window.__siangBooted);
    await page.waitForTimeout(2400);
    const late =
      /\/(resident-lines|bond-copy|intros|team-ui|battle-report|battle-theater|main-story-theater|side-theater|research|tide(-ui|-data)?|qh(-ui|-data)?|xia-ui|dice-ui|ocean-ui|sudoku-ui)\.(js|css)$/;
    assert.deepEqual(
      requests.filter((r) => late.test(r)),
      [],
    );
    const snapshot = () =>
      page.evaluate(() => {
        const { dex, battle, energy, fossils, teamBonds } = JSON.parse(localStorage.getItem('siang-collector:v1'));
        return { ids: Object.keys(dex), story: battle.story, energy, fossils, unlocked: teamBonds?.unlocked };
      });
    const before = await snapshot();
    assert.ok(before.ids.length > 200);
    // 首頁不建立尚未打開的主題選單，選到的配色仍須先套好。
    assert.equal(await page.locator('#theme-choices button').count(), 0);
    const selected = await page.getAttribute('html', 'data-theme');
    await page.tap('#open-center');
    await page.tap('#open-themes');
    const current = page.locator('#theme-choices [aria-pressed="true"]');
    assert.equal(await current.count(), 1);
    assert.equal(await current.getAttribute('data-palette'), selected);
    await page.tap('#theme-done');
    await page.tap('#open-center');
    await page.locator('#function-center[open]').waitFor();
    let release;
    const stalled = new Promise((resolve) => {
      release = resolve;
    });
    await page.route('**/js/battle-report.js', async (r) => {
      await stalled;
      await r.continue();
    });
    const requested = page.waitForRequest('**/js/battle-report.js');
    await page.tap('#open-battle');
    await requested;
    await page.tap('#tab-atlas');
    await page.locator('#atlas-pane:not([hidden])').waitFor();
    release();
    await page.waitForResponse('**/js/battle-report.js');
    await page.waitForTimeout(350);
    assert.equal(await page.getAttribute('#tab-atlas', 'aria-selected'), 'true');
    await page.tap('#tab-battle');
    await page.locator('#battle-pane:not([hidden])').waitFor();
    assert.ok(requests.includes('/js/main-story-theater.js') && requests.includes('/js/side-theater.js'));
    assert.equal(requests.filter((p) => p === '/css/battle-theater.css').length, 1);
    await page.tap('#open-archive-battle');
    await page.locator('#archive[open]').waitFor();
    await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close()));
    // 弱網第一次樣式下載失敗，再次進入可以復原。
    await page.route('**/css/research.css', (r) => r.abort(), { times: 1 });
    const failed = page.waitForEvent('requestfailed', (r) => r.url().endsWith('research.css'));
    await page.evaluate(() => {
      location.hash = 'research';
    });
    await failed;
    await page.waitForFunction(() => !document.querySelector('link[href="css/research.css"]'));
    await page.tap('#back-home');
    await page.evaluate(() => {
      location.hash = 'research';
    });
    await page.waitForFunction(
      () =>
        document.querySelector('#research-root')?.children.length > 0 &&
        document.querySelector('link[href="css/research.css"]')?.sheet != null,
    );
    await page.tap('#back-home');
    assert.equal(await page.getAttribute('body', 'data-view'), 'home');
    assert.deepEqual(await snapshot(), before);
    assert.deepEqual(errors, []);
    console.log('startup demand: save-data, tab race, archive, CSS retry, progress PASS');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
