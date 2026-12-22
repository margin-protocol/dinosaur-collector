// No.100 一萬天小湘好感 Lv.5 劇場（湘 11/29）：好感沒到 Lv.5 不出按鈕；到了能播完、結尾卡標題對。SHOTS=資料夾 會存截圖。
const { chromium } = require('playwright'), assert = require('node:assert/strict');
const shots = process.env.SHOTS || '';
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  const c = await b.newContext({ viewport: { width: 360, height: 760 }, deviceScaleFactor: shots ? 2 : 1, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }); const p = await c.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const setup = async (pts) => {
    await p.evaluate((pts) => { const k = 'siang-collector:v1', s = JSON.parse(localStorage.getItem(k)); s.dex = { '001': { at: '2026-11-10T00:00:00Z' }, '100': { at: '2026-11-29T00:00:00Z' } }; s.hatched = 2; s.tutorial = null; s.affection = { ...(s.affection || {}), '100': { pts } }; localStorage.setItem(k, JSON.stringify(s)); }, pts);
    await p.reload(); await p.waitForTimeout(400); if (await p.locator('#intro-ok').isVisible()) await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
    await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); location.hash = 'dex'; }); await p.waitForTimeout(200);
    await p.locator('[data-dex-no="100"]').click(); await p.locator('#dex-detail[open]').waitFor();
  };
  await p.goto('http://127.0.0.1:8000'); if (await p.locator('#intro-ok').isVisible()) await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
  await setup(0);
  assert.equal(await p.locator('#dex-story-anim').isVisible(), false, '好感沒到 Lv.5 不該有劇場按鈕');
  await setup(99999);
  assert.equal(await p.locator('#dex-story-anim').isVisible(), true, '好感 Lv.5 要有劇場按鈕');
  assert.match(await p.locator('#dex-story-anim').textContent(), /第 10000 天的蛋糕/);
  if (shots) await p.screenshot({ path: `${shots}/button-360.png` });
  await p.click('#dex-story-anim'); await p.locator('#chapter-epilogue[open]').waitFor();
  const total = Number((await p.locator('.epi__count').textContent()).split('/')[1]);
  for (let i = 0; i < total; i++) {
    if (shots && [1, 7, 11, 16, 22, 34].includes(i)) { await p.waitForTimeout(1800); await p.locator('.epi__stage').click({ position: { x: 200, y: 200 } }); await p.waitForTimeout(300); await p.screenshot({ path: `${shots}/beat-${String(i).padStart(2, '0')}-360.png` }); await p.locator('.epi__stage').click({ position: { x: 200, y: 200 } }); continue; }
    await p.locator('.epi__stage').click({ position: { x: 200, y: 200 } }); await p.locator('.epi__stage').click({ position: { x: 200, y: 200 } });
    if (await p.locator('.epi__end').isVisible()) break;
  }
  await p.locator('.epi__end').waitFor({ timeout: 20000 });
  assert.equal(await p.locator('#epilogue-title').textContent(), '《第 10000 天的蛋糕》・完');
  if (shots) await p.screenshot({ path: `${shots}/end-360.png` });
  assert.deepEqual(errs, []); console.log(`siang-100-theater: Lv.5 才出按鈕、${total} 句播完 PASS`); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
