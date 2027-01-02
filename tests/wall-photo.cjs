// 房間牆上的照片（健檢 E19，湘 12/23 選做）：每日相簿挑一張掛在首頁標題右邊
// 掛、換、拿下來；重開還在；相簿滿 60 張時掛著的那張不刪；三種手機寬度都不會被小湘、按鈕擋到，也不會擋到標題
// 預覽：SHOT=檔名開頭 W=360 THEME=cream
const { chromium } = require('playwright'); const assert = require('node:assert/strict');
const SAVE = 'siang-collector:v1', ALBUM = 'siang-collector:daily-album:v1', WALL = 'siang-collector:wall-photo:v1', HINT = 'siang-collector:wall-hint:v1', SNAPS = 'siang-collector:snap-album:v1';
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  const W = Number(process.env.W || 390);
  const c = await b.newContext({ viewport: { width: W, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', timezoneId: 'Asia/Taipei', serviceWorkers: 'block', deviceScaleFactor: process.env.SHOT ? 2 : 1 });
  const p = await c.newPage(); p.setDefaultTimeout(8000); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:8000'); await p.click('#intro-ok'); await p.locator('#intro').waitFor({ state: 'hidden' });
  const click = (sel) => p.evaluate((s) => document.querySelector(s).click(), sel);
  const wall = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), WALL);
  const shot = async (n) => { if (process.env.SHOT) { await p.waitForTimeout(350); await p.screenshot({ path: `${process.env.SHOT}-${n}.png` }); } };
  const toastSays = (text) => p.waitForFunction((t) => document.getElementById('toast').textContent.includes(t), text);
  const thumb = (key) => p.evaluate((k) => new Promise((ok, no) => { const r = indexedDB.open('siang-thumbs', 1); r.onupgradeneeded = () => r.result.createObjectStore('thumbs'); r.onerror = () => no(r.error); r.onsuccess = () => { const q = r.result.transaction('thumbs').objectStore('thumbs').get(k); q.onsuccess = () => { r.result.close(); ok(q.result || null); }; q.onerror = () => no(q.error); }; }), key);

  // 三位小湘入住；相簿放三張照片（一張紅、一張藍、一張舊格式直接帶圖）和一句話
  await p.evaluate(({ SAVE, theme }) => {
    const s = JSON.parse(localStorage.getItem(SAVE)); s.seenIntro = true; s.tutorial = { status: 'done' };
    for (const no of ['001', '003', '004']) s.dex[no] = { count: 1, at: Date.now(), stars: 1 };
    s.wishes = { ...s.wishes, date: new Date().toLocaleDateString('sv'), ids: ['red', 'act:pet', 'theme:2'], done: [], swapped: false, base: {} };
    localStorage.setItem(SAVE, JSON.stringify(s)); localStorage.setItem('siang-collector:residents:v1', JSON.stringify(['001', '004', '003'])); if (theme) localStorage.setItem('siang-collector:theme:v1', theme);
  }, { SAVE, theme: process.env.THEME });
  const color = (hex) => p.evaluate((hex) => { const n = document.createElement('canvas'); n.width = n.height = 200; const g = n.getContext('2d'); g.fillStyle = hex; g.fillRect(0, 0, 200, 200); return n.toDataURL('image/jpeg', 0.8); }, hex);
  const red = await color('#b0332a'), blue = await color('#2f5fa8');
  const seed = (list) => p.evaluate(({ k, list }) => localStorage.setItem(k, JSON.stringify(list)), { k: ALBUM, list });
  await seed([{ id: 'theme:1', date: '2026-12-21', title: '拍今天喝的東西', img: red }, { id: 'theme:3', date: '2026-12-20', title: '拍今天的天空', text: '傍晚的雲像被誰揉過一遍' }, { id: 'theme:4', date: '2026-12-19', title: '拍一個藍色的角落', img: blue }]);
  const boot = async () => { await p.reload(); await p.waitForFunction(() => globalThis.__siangBooted && location.hash === '#' + document.body.dataset.view); await p.waitForTimeout(500); };
  await boot();

  // 沒掛的人：首頁跟以前一樣
  assert.equal(await p.locator('#wall-photo').isHidden(), true); assert.equal(await p.locator('.home-title-row').evaluate((n) => getComputedStyle(n).paddingRight), '0px');

  // 入住安排 → 每日相簿 → 看大張 → 掛到房間
  await click('#open-residents'); assert.equal(await p.locator('#residents-wall-note').innerText(), '從每日相簿挑一張，掛在首頁'); await shot('row');
  await click('#residents-wall'); await p.locator('#album-dialog[open]').waitFor(); assert.equal(await p.locator('.album-item').count(), 3); assert.equal(await p.locator('.album-item.is-hung').count(), 0);
  await p.waitForFunction(() => document.querySelector('#album-grid img')?.src.startsWith('data:image/jpeg')); await shot('album');
  await p.locator('.album-item__open').first().click(); await p.locator('#album-view[open]').waitFor(); assert.equal(await p.locator('#album-view-title').innerText(), '今天喝的東西'); assert.equal(await p.locator('#album-view-hang').innerText(), '掛到房間'); assert.equal(await p.locator('#album-view-down').isHidden(), true); await shot('view');
  const apart = (a, z) => p.evaluate(([a, z]) => { const [m, n] = [a, z].map((s) => document.querySelector(s).getBoundingClientRect()); return m.right <= n.left || n.right <= m.left || m.bottom <= n.top || n.bottom <= m.top; }, [a, z]);
  await p.locator('#album-view-pic img').waitFor({ state: 'visible' });
  assert.ok(await apart('#close-album-view', '#album-view-pic img'), '關閉鈕不壓到照片');
  await click('#album-view-hang'); await p.locator('#wall-photo').waitFor({ state: 'visible' }); await toastSays('掛好了');
  assert.equal(await p.locator('dialog[open]').count(), 0); assert.equal(await p.evaluate(() => document.body.dataset.view), 'home');
  assert.deepEqual(await wall(), { id: 'theme:1', date: '2026-12-21', title: '拍今天喝的東西' }, '只記是哪一張，照片不再存一份');
  assert.equal(await p.locator('#wall-photo-pic img').getAttribute('src'), red); assert.match(await p.locator('#wall-photo').getAttribute('aria-label'), /今天喝的東西/); await shot('home');

  // 重開還在
  await boot(); await p.locator('#wall-photo').waitFor({ state: 'visible' }); assert.equal(await p.locator('#wall-photo-pic img').getAttribute('src'), red);

  // 三種手機寬度、再長的稱號：不擋到別人，也不會被小湘走過去擋住
  for (const w of [360, 390, 430]) for (const title of ['', '不願具名的最大贊助商']) {
    await p.setViewportSize({ width: w, height: 844 });
    const bad = await p.evaluate(({ title }) => {
      const t = document.getElementById('home-title'); t.hidden = !title; t.className = 'home-title'; t.textContent = title; window.scrollTo(0, 0);
      const box = (n) => n.getBoundingClientRect(); const me = box(document.getElementById('wall-photo')); const out = [];
      const hit = (name, r) => { if (r.width && r.right > me.left && r.left < me.right && r.bottom > me.top && r.top < me.bottom) out.push(name); };
      for (const id of ['chip-energy', 'chip-fossil', 'home-title', 'explore', 'open-residents', 'home-letter']) { const n = document.getElementById(id); if (n && !n.hidden) hit(id, box(n)); }
      for (const n of document.querySelectorAll('#today-strip .today-bar, #today-strip small, #today-strip span')) hit('today-strip', box(n)); // 今天的三件事：字不壓到照片（按鈕看不見的邊可以碰到）
      { const line = document.querySelector('#today-strip .today-go span'); if (line) { const was = line.textContent; line.textContent = '重讀一篇看過的故事'; hit('today-strip 最長的字', box(line)); line.textContent = was; } }
      const h1 = document.createRange(); h1.selectNodeContents(document.querySelector('.home-heading h1')); hit('h1', h1.getBoundingClientRect());
      const lanes = [...document.querySelectorAll('.resident-slot')]; for (const l of lanes) { const r = box(l.querySelector('.resident-static')); hit(l.dataset.character, { left: 0, right: innerWidth, width: innerWidth, top: r.top + r.height * 0.02, bottom: r.bottom }); } // 左右整條都算：她會走動
      if (me.width < 44 || me.height < 44) out.push('太小'); if (me.right > innerWidth || me.top < 0) out.push('超出畫面'); if (document.documentElement.scrollWidth > innerWidth) out.push('左右會滑');
      return { out, lanes: lanes.length };
    }, { title });
    assert.deepEqual(bad, { out: [], lanes: 3 }, `${w}px ${title}`);
  }
  await p.setViewportSize({ width: W, height: 844 }); await boot();

  // 右上角本來就有圖的主題：汀云的臉、「核准」章
  for (const theme of ['tingyun', 'bureau']) {
    await p.evaluate((t) => { document.documentElement.dataset.theme = t; }, theme);
    const r = await p.evaluate(() => ({ top: document.getElementById('wall-photo').getBoundingClientRect().top, stamp: getComputedStyle(document.body, '::before').display }));
    if (theme === 'tingyun') assert.ok(r.top >= 160, `不蓋到汀云的臉：${r.top}`); else assert.equal(r.stamp, 'none');
  }
  await p.evaluate((t) => { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; }, process.env.THEME || '');

  // 從首頁點照片：換成那句話
  await click('#wall-photo'); await p.locator('#album-view[open]').waitFor(); assert.equal(await p.locator('#album-view-hang').innerText(), '換一張'); await click('#album-view-hang'); await p.locator('#album-dialog[open]').waitFor(); assert.equal(await p.locator('#album-view[open]').count(), 0);
  assert.match(await p.locator('.album-item.is-hung').innerText(), /掛著/); await p.locator('.album-item__open').nth(1).click(); await click('#album-view-hang');
  await p.waitForFunction(() => document.querySelector('#wall-photo-pic .album-note')?.textContent === '傍晚的雲像被誰揉過一遍'); assert.ok(await p.locator('#wall-photo-pic .album-note').evaluate((n) => n.scrollHeight <= n.clientHeight + 1 && n.scrollWidth <= n.clientWidth + 1)); await shot('note');
  await click('#open-residents'); assert.equal(await p.locator('#residents-wall-note').innerText(), '掛著 12/20「今天的天空」'); assert.equal(await p.locator('#residents-wall').innerText(), '換一張');
  await click('#residents-wall'); await p.locator('.album-item__open').nth(2).click(); await click('#album-view-hang'); await p.waitForFunction((src) => document.querySelector('#wall-photo-pic img')?.src === src, blue);

  // 寫滿 30 個字也放得下
  await p.evaluate((k) => localStorage.setItem(k, JSON.stringify({ id: 'theme:9', date: '2026-12-18', title: '拍一個圓形的東西', text: '月'.repeat(30) })), WALL); await boot(); await p.locator('#wall-photo').waitFor({ state: 'visible' });
  assert.ok(await p.locator('#wall-photo-pic .album-note').evaluate((n) => n.scrollHeight <= n.clientHeight + 1 && n.scrollWidth <= n.clientWidth + 1), '30 個字放得下');

  // 相簿滿 60 張再加一張：掛著的那張照片留著，沒掛的收掉；拿下來之後才一起收掉
  const day = (i) => new Date(Date.UTC(2026, 11, 20) - i * 864e5).toISOString().slice(0, 10);
  await seed(Array.from({ length: 60 }, (_, i) => ({ id: 'theme:1', date: day(i), title: '拍今天喝的東西', img: i % 2 ? red : blue })));
  await p.evaluate(({ k, date }) => localStorage.setItem(k, JSON.stringify({ id: 'theme:1', date, title: '拍今天喝的東西' })), { k: WALL, date: day(59) }); await p.evaluate((k) => localStorage.removeItem(k), HINT); await boot();
  await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).every((e) => !e.img), ALBUM); const oldest = `album/${day(59)}/theme:1.jpg`; assert.ok(await thumb(oldest));
  await p.evaluate(() => { location.hash = '#wish'; }); await p.locator('.view--wish:not([hidden])').waitFor(); await p.locator('#book-gems button').nth(2).click(); await click('.mission:not([hidden]) .mission-nophoto'); await p.locator('.nophoto__write input').fill('窗外那盞燈'); await click('.nophoto__write button');
  await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k))[0].text === '窗外那盞燈', ALBUM); assert.equal(await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).length, ALBUM), 60);
  assert.ok(await thumb(oldest), '掛著的那張不刪'); await p.waitForTimeout(6500); assert.equal(await p.evaluate((k) => localStorage.getItem(k), HINT), null, '已經掛著照片就不用提');
  await p.evaluate(() => { location.hash = '#home'; }); await click('#wall-photo'); await p.locator('#album-view[open]').waitFor(); await click('#album-view-down'); await toastSays('收回相簿了'); assert.equal(await p.locator('#wall-photo').isHidden(), true); assert.equal(await wall(), null);
  await p.waitForTimeout(200); assert.equal(await thumb(oldest), null, '相簿裡沒有、牆上也沒有，就收掉'); await boot(); assert.equal(await p.locator('#wall-photo').isHidden(), true);

  // 沒掛過的人，第一次把那句話收進相簿：提一次就好
  const again = async (text) => {
    await p.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)); s.wishes.done = s.wishes.done.filter((id) => id !== 'theme:2'); localStorage.setItem(k, JSON.stringify(s)); }, SAVE); await boot();
    await p.evaluate(() => { location.hash = '#wish'; window.__said = []; new MutationObserver(() => window.__said.push(document.getElementById('toast').textContent)).observe(document.getElementById('toast'), { childList: true, characterData: true, subtree: true }); });
    await p.locator('#book-gems button').nth(2).click(); await click('.mission:not([hidden]) .mission-nophoto'); await p.locator('.nophoto__write input').fill(text); await click('.nophoto__write button');
    await p.waitForFunction(({ k, text }) => JSON.parse(localStorage.getItem(k))[0].text === text, { k: ALBUM, text }); await p.waitForTimeout(6500); return p.evaluate(() => window.__said.filter((t) => t.includes('掛在房間牆上')).length);
  };
  assert.equal(await again('第一次'), 1); assert.equal(await again('第二次'), 0);

  // 隨手收藏的照片也能掛（跟每日主題各一頁）
  const png = Buffer.from(await p.evaluate(() => { const n = document.createElement('canvas'); n.width = 640; n.height = 480; const g = n.getContext('2d'); for (let i = 0; i < 60; i++) { g.fillStyle = `hsl(${i * 53 % 360} 70% 55%)`; g.fillRect(i * 41 % 600, i * 29 % 440, 90, 70); } return n.toDataURL('image/png').split(',')[1]; }), 'base64');
  await p.setInputFiles('#snap-input', { name: 'a.png', mimeType: 'image/png', buffer: png }); await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k) || '[]').length === 1, SNAPS);
  await click('#open-album'); await click('[data-album="snaps"]'); assert.equal(await p.locator('.album-item').count(), 1); await p.locator('.album-item__open').click(); assert.equal(await p.locator('#album-view-title').innerText(), '隨手收藏'); await click('#album-view-hang');
  await p.waitForFunction(() => document.querySelector('#wall-photo-pic img')?.naturalWidth === 320); assert.equal((await wall()).snap, true); await boot(); await p.locator('#wall-photo').waitFor({ state: 'visible' });
  await click('#wall-photo'); await click('#album-view-hang'); assert.equal(await p.locator('[data-album="snaps"]').getAttribute('aria-pressed'), 'true', '換一張先翻到掛著的那一頁'); assert.equal(await p.locator('.album-item.is-hung').count(), 1);
  await click('[data-album="daily"]'); assert.equal(await p.locator('.album-item.is-hung').count(), 0); await click('#close-album');

  // 照片不見了（瀏覽器資料被清掉）：不留一個空框
  await p.evaluate((k) => localStorage.setItem(k, JSON.stringify({ id: 'theme:77', date: '2026-01-01', title: '拍一把椅子' })), WALL); await boot(); assert.equal(await p.locator('#wall-photo').isHidden(), true);
  assert.deepEqual(errs, []); await b.close(); console.log('wall-photo ok');
})().catch((e) => { console.error(e); process.exit(1); });
