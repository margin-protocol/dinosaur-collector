// 圖鑑是收藏冊的一頁（湘 12/23 選 A）：同一張紙上的細線格子，沒有圓角卡片、金框和掃光；好感滿級只在格子裡放燙金書角；還沒收集的是淡影子
// 三欄對齊、最後一排少幾格底線也接得起來、字至少 12px、按鈕按得到、320 寬不會超出去
const { chromium } = require('playwright'), assert = require('node:assert/strict');
const KEY = 'siang-collector:v1';
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] }); const errs = [];
  for (const [width, theme] of [[320, 'lilac'], [390, 'cream'], [834, 'lilac']]) {
    const c = await b.newContext({ viewport: { width, height: 844 }, isMobile: width < 700, hasTouch: width < 700, timezoneId: 'Asia/Taipei', serviceWorkers: 'block' }); const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('http://127.0.0.1:8000'); await p.waitForTimeout(300);
    await p.evaluate(({ key, theme }) => {
      const s = JSON.parse(localStorage.getItem(key)); s.seenIntro = true; s.tutorial = { status: 'done' }; s.hatched = 4; s.dex = { '001': { at: 'x', dup: 5 }, '002': { at: 'x' }, '003': { at: 'x', dup: 1 }, '015': { at: 'x' } }; s.affection = { '001': { pts: 180, day: '', today: 0, home: '' }, '002': { pts: 30, day: '', today: 0, home: '' } };
      localStorage.setItem(key, JSON.stringify(s)); localStorage.setItem('siang-collector:theme:v1', theme); location.hash = 'dex';
    }, { key: KEY, theme });
    await p.reload(); await p.waitForTimeout(700); await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelectorAll('.dfx-stamp, .dfx-mark').forEach((n) => n.remove()); location.hash = 'dex'; }); await p.waitForFunction(() => document.body.dataset.view === 'dex'); await p.waitForTimeout(200);
    const look = () => p.evaluate(() => [...document.querySelectorAll('.dex__grid')].map((g) => {
      const G = g.getBoundingClientRect(), cards = [...g.children], R = cards.map((e) => e.getBoundingClientRect()), S = cards.map((e) => getComputedStyle(e)), last = Math.floor((cards.length - 1) / 3) * 3;
      return { n: cards.length, top: parseFloat(getComputedStyle(g).borderTopWidth), bottom: parseFloat(getComputedStyle(g).borderBottomWidth), touch: R.every((r, i) => (i % 3 ? Math.abs(r.left - R[i - 1].right) < 0.5 : Math.abs(r.left - G.left) < 0.5) && (i < 3 || Math.abs(r.top - R[i - 3].bottom) < 0.5)), flat: S.every((s) => s.borderTopLeftRadius === '0px' && s.boxShadow === 'none' && s.backgroundImage === 'none'),
        lines: S.every((s, i) => (parseFloat(s.borderBottomWidth) > 0) === (i < last)), art: new Set(cards.map((e) => Math.round(e.querySelector('.dex__img').getBoundingClientRect().width * 10))).size };
    }));
    for (const mode of ['all', 'rarity']) { await p.click(`[data-dex-mode="${mode}"]`); await p.waitForTimeout(150); for (const g of await look()) { assert.ok(g.n > 0 && g.top > 0 && g.bottom > 0 && g.touch && g.flat && g.lines, `${width} ${mode} ${JSON.stringify(g)}`); assert.equal(g.art, 1, '三欄的圖一樣大'); } }
    if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}-${width}.png` });
    await p.click('[data-dex-mode="all"]');
    const r = await p.evaluate(() => {
      const card = (no) => document.querySelector(`[data-dex-no="${no}"]`), corner = (no) => { const s = getComputedStyle(card(no), '::after'); return s.content === 'none' ? null : [s.width, s.height, s.right, s.bottom, s.animationName].join(' '); };
      const small = [...document.querySelectorAll('.dex__card *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map((e) => e.className), img = getComputedStyle(card('004').querySelector('.dex__img'));
      return { shiny: corner('001'), plain: corner('002'), none: corner('004'), moving: document.getAnimations().filter((a) => a.effect?.target?.closest?.('.dex__grid')).length, small: [...new Set(small)], ghost: [img.filter, Number(img.opacity)], tag: card('004').querySelector('.dex__tag').textContent, wide: document.documentElement.scrollWidth - innerWidth,
        modes: [...document.querySelectorAll('.dex__modes button')].map((e) => { const q = e.getBoundingClientRect(), a = parseFloat(getComputedStyle(e, '::after').height); return q.left >= 16 && q.right <= innerWidth - 16 && a >= 44 && e.scrollWidth <= q.width + 1; }) };
    });
    assert.equal(r.shiny, '18px 18px 0px 0px none', '好感滿級：書角在格子裡面、不會動'); assert.equal(r.plain, null); assert.equal(r.none, null); assert.equal(r.moving, 0, '格子裡沒有一直在動的效果'); assert.deepEqual(r.small, [], '字至少 12px'); assert.equal(r.wide, 0);
    assert.match(r.ghost[0], theme === 'cream' ? /^brightness\(0\)$/ : /invert\(1\)/, '深色主題的影子是淺的，才看得到'); assert.ok(r.ghost[1] >= 0.12 && r.ghost[1] <= 0.3); assert.ok(r.tag.length > 0); assert.ok(r.modes.every(Boolean), `${width} 排列方式四顆都放得下、按得到`);
    // 鍵盤：外框畫在格子裡面，Enter 打得開
    await p.locator('[data-dex-no="002"]').focus(); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); assert.deepEqual(await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return [document.activeElement.dataset.dexNo, s.outlineStyle, parseFloat(s.outlineOffset) < 0]; }), ['002', 'solid', true]); await p.keyboard.press('Enter'); await p.locator('#dex-detail[open]').waitFor(); await c.close();
  }
  assert.deepEqual(errs, []); await b.close(); console.log('dex-page: 細線格子、燙金書角、淡影子、字級、按鈕、鍵盤、320／390／834 PASS');
})().catch((e) => { console.error(e); process.exit(1); });
