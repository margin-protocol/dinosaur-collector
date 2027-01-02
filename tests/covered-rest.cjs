// 有視窗蓋在上面的時候，後面會一直動的裝飾要先停住（12/23 效能）：它們每一格都要重畫，視窗裡捲清單會跟著卡。
// 首頁加了新的一直動的裝飾卻沒停，這裡會列出名字：加進 companion.css 的 .companion-room[data-active="false"] 那一行就好
const { chromium } = require('playwright'), assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), p = await ctx.newPage(); await ctx.addInitScript(() => { window.__testHoliday = true; }); // 送蛋：首頁多一顆會晃的蛋
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:8000/?test'); await p.waitForFunction(() => window.__siangBooted, null, { timeout: 30000 });
  const close = () => p.evaluate(() => { document.querySelectorAll('.dfx-card__later').forEach((x) => x.click()); document.querySelectorAll('dialog[open]').forEach((d) => d.close()); });
  const moving = (root) => p.evaluate((r) => [...new Set(document.getAnimations().filter((a) => a.playState === 'running' && a.effect.getTiming().iterations === Infinity && document.querySelector(r).contains(a.effect.target)).map((a) => `${a.animationName} ${a.effect.target.id ? '#' + a.effect.target.id : '.' + a.effect.target.className}${a.effect.pseudoElement || ''}`))], root);
  const until = async (root, want, text) => { let now; for (let i = 0; i < 40; i++) { now = await moving(root); if (Boolean(now.length) === want) return now; await p.waitForTimeout(100); } assert.fail(`${text}：${now.join('、') || '沒有東西在動'}`); };

  // 首頁：把會動的裝飾全部請出來（有的要看日子、看進度才有）
  await close(); await p.evaluate(() => {
    location.hash = '#home'; const room = document.getElementById('companion-room'), sky = document.createElement('div'); sky.className = 'ambience';
    for (const kind of ['rain', 'snow', 'heart', 'bat', 'confetti', 'star']) { const i = document.createElement('i'); i.className = `amb amb-${kind}`; i.style.animationDuration = '5s'; sky.append(i); }
    room.append(sky); for (const id of ['daily-gift', 'home-errand', 'explore', 'home-ocean', 'guide-alert']) document.getElementById(id).hidden = false;
    document.getElementById('home-errand').classList.add('is-back'); document.getElementById('explore').classList.add('is-fresh'); document.getElementById('home-ocean').classList.add('is-ready');
  });
  const home = await until('#companion-room', true, '首頁的裝飾要會動'); assert(home.length >= 10, home.join('、'));
  for (const id of ['open-residents', 'open-battle']) {
    await p.evaluate((x) => document.getElementById(x).click(), id); await until('#companion-room', false, `${id} 打開時，後面還在動`);
    await close(); await until('#companion-room', true, '視窗關掉要接著動');
  }
  // 臨時做的視窗（稱號小卡、巡邏寶箱）：打開也要停，關掉就整張拿走，首頁還是要接著動
  await p.evaluate(() => { const d = document.createElement('dialog'); d.id = 'made-now'; document.body.append(d); d.showModal(); }); await until('#companion-room', false, '臨時做的視窗打開時，後面還在動');
  await p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange')); const d = document.getElementById('made-now'); d.close(); d.remove(); }); await until('#companion-room', true, '臨時做的視窗拿走以後，首頁要接著動');

  // 圖鑑：看得到的卡才反光，打開居民檔案時先停住；離開圖鑑就不再盯著
  await p.evaluate(() => document.querySelector('button[data-view="dex"]').click()); await close();
  await until('#dex-grid', true, '圖鑑的反光要會動'); const near = await p.locator('.dex__card.is-near').count(); assert(near > 5 && near < 40, `反光的有 ${near} 張`);
  await p.evaluate(() => document.querySelector('.dex__card.is-owned').click()); await until('#dex-grid', false, '居民檔案打開時，圖鑑還在動');
  await close(); await until('#dex-grid', true, '居民檔案關掉要接著動');
  await p.evaluate(() => document.getElementById('back-home').click()); assert.equal(await p.locator('.dex__card.is-near').count(), 0, '離開圖鑑就不該再有反光的卡');
  assert.deepEqual(errs, []); console.log(`首頁 ${home.length} 種裝飾、圖鑑 ${near} 張反光，視窗打開都會停 PASS`); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
