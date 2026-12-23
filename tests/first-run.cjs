// 新玩家的第一次（12/22 健檢 E5＋E8＋E13，湘 12/23 選做）：收信 → 培育 → 一個願望 → 孵化問名字 → 派她出門 → 去挑下一顆蛋
// 中途關掉、按返回鍵、跨過半夜、我會玩、我有存檔、第二次打開、認識十位的提醒都走一遍
// 預覽：SHOT=檔名開頭 W=390 THEME=cream
const { chromium } = require('playwright'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const KEY = 'siang-collector:v1', NAME = 'siang-collector:player-name:v1', W = Number(process.env.W || 360), H = Number(process.env.H || 740);
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1';
const START = '2026-12-23T14:40:00+08:00', LATER = '2026-12-23T17:00:00+08:00';
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] });
  const errs = [];
  // 每次打開都是全新的一支手機；store 是上一支手機的 localStorage（接著玩）
  async function open({ at = START, store = null, ua = '', home = false, hash = '' } = {}) {
    const c = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', locale: 'zh-TW', timezoneId: 'Asia/Taipei', serviceWorkers: 'block', acceptDownloads: true, deviceScaleFactor: process.env.SHOT ? 2 : 1, ...(ua ? { userAgent: ua } : {}) });
    await c.addInitScript(({ store, home, theme }) => {
      globalThis.__testFirstRun = true; globalThis.__testGuide = true; globalThis.__testHoliday = true; // 節日蛋平常測試不送，這裡要看它有沒有等第二次打開
      if (home) Object.defineProperty(navigator, 'standalone', { value: true });
      if (sessionStorage.getItem('__seed')) return; sessionStorage.setItem('__seed', '1');
      for (const [k, v] of Object.entries(store || {})) localStorage.setItem(k, v);
      localStorage.setItem('siang-collector:hello:v1', 'done'); if (theme) localStorage.setItem('siang-collector:theme:v1', theme);
    }, { store, home, theme: process.env.THEME || '' });
    const p = await c.newPage(); p.setDefaultTimeout(10000); p.on('pageerror', (e) => errs.push(e.message));
    await p.clock.install({ time: new Date(at) });
    await p.goto(`http://127.0.0.1:8000/${hash}`); await p.waitForFunction(() => document.body.dataset.view); await p.waitForTimeout(400);
    return p;
  }
  const save = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  const keep = (p) => p.evaluate(() => Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)])));
  const dialogs = (p) => p.evaluate(() => [...document.querySelectorAll('dialog[open]')].map((d) => d.id).sort());
  const stepIs = (p, step) => p.waitForFunction((s) => (document.body.dataset.firstRun || '') === s, step);
  const seen = (p, sel) => p.locator(sel).isVisible();
  const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll('dialog[open]')].some((d) => d.scrollWidth > d.clientWidth + 1));
  const buttons = (p, root) => p.evaluate((r) => [...document.querySelectorAll(`${r} button, ${r} a.btn`)].filter((n) => n.checkVisibility?.({ checkVisibilityCSS: true }) && n.getBoundingClientRect().width > 1 && !n.closest('[hidden]')).map((n) => n.innerText.trim().replace(/\s+/g, ' ')).filter(Boolean), root);
  let n = 0; const shot = async (p, name) => { if (process.env.SHOT) await p.waitForFunction(() => !document.querySelector('dialog[open]') || !document.getElementById('toast').classList.contains('is-on')); assert.equal(await wide(p), false, `${name} 不能左右捲`); if (process.env.SHOT) { await p.waitForTimeout(400); await p.screenshot({ path: `${process.env.SHOT}-${String(++n).padStart(2, '0')}-${name}.png` }); } };
  const done = async (p) => { await p.context().close(); };

  // ── 走一遍
  let p = await open(); assert.deepEqual(await dialogs(p), ['intro']);
  assert.match(await p.locator('#intro').innerText(), /致親愛的飼養員[\s\S]*×35[\s\S]*收下這顆蛋/); assert.deepEqual(await buttons(p, '#intro'), ['收下這顆蛋', '我會玩，全部打開', '我有存檔']);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); assert.deepEqual(await dialogs(p), ['intro'], '返回鍵不會把信關掉'); await shot(p, 'letter');
  await p.click('#intro-ok'); await stepIs(p, 'wish'); await p.waitForFunction(() => document.getElementById('vitals-value').textContent === '065');
  let s = await save(p); assert.equal(s.egg.warmth, 65); assert.equal(s.energy, 0); assert.equal(s.player.stats.fed, 65); assert.equal(s.seenIntro, true); assert.equal(s.bonus.total.gifts, 1);
  await p.waitForTimeout(500); assert.match(await p.locator('#fr-copy').innerText(), /信裡的 35 加上今天的見面禮，都給它了。\s*還差 35 就會破殼。/);
  assert.deepEqual(await buttons(p, '.view--incubate'), ['完成一個願望', '我會玩，全部打開'], '培育頁一顆主要按鈕'); assert.equal(await seen(p, '#back-home'), false); await shot(p, 'incubate');
  const atWish = await keep(p);
  await p.evaluate(() => { location.hash = '#home'; }); await p.waitForTimeout(200); assert.equal(await p.evaluate(() => document.body.dataset.view), 'incubate', '還沒孵出來之前，首頁先不開');
  await p.click('#fr-go'); await p.waitForFunction(() => document.body.dataset.view === 'wish');
  assert.equal(await p.locator('#book .mission:not([hidden])').count(), 1); assert.equal(await seen(p, '#book-gems'), false); assert.equal(await p.locator('.mission-swap').isVisible().catch(() => false), false); await shot(p, 'wish');
  const card = p.locator('.mission:not([hidden])'); await card.locator('.mission-nophoto').click(); await shot(p, 'nophoto');
  await p.locator('.nophoto__color').first().click(); await card.locator('.mission-complete').waitFor(); await p.waitForFunction(() => /回去看它/.test(document.querySelector('.mission:not([hidden])').innerText)); await p.waitForTimeout(1500); await shot(p, 'wish-done');
  await card.locator('.btn').last().click(); await stepIs(p, 'feed'); assert.equal(await p.evaluate(() => document.body.dataset.view), 'incubate');
  assert.equal(await p.locator('#fr-copy').innerText(), '你帶回 35 能量，剛好夠。'); assert.equal(await p.locator('#fr-go').innerText(), '注入能量'); const atFeed = await keep(p); await shot(p, 'feed');
  await p.click('#fr-go'); await stepIs(p, 'meet'); await p.waitForTimeout(600); assert.equal(await p.locator('#fr-go').innerText(), '迎接新夥伴'); const atMeet = await keep(p); await shot(p, 'ready');
  await p.click('#fr-go'); await p.locator('#reveal[open]').waitFor(); assert.deepEqual(await buttons(p, '#reveal'), ['告訴她', '先跳過'], '相遇畫面先問名字');
  assert.match(await p.locator('#reveal').innerText(), /你就是我的飼養員嗎[\s\S]*我要怎麼叫你？[\s\S]*名字只存在這支手機，不會上傳。/); assert.notEqual(await p.evaluate(() => document.activeElement.id), 'reveal-name-input', '鍵盤不會自己跳出來');
  assert.ok(await p.locator('#reveal-name-input').evaluate((x) => parseFloat(getComputedStyle(x).fontSize)) >= 16, 'iPhone 點了不會自己放大');
  const atName = await keep(p); await shot(p, 'name');
  await p.fill('#reveal-name-input', '  阿寶\u200b '); await p.click('#reveal-name-form .btn'); await p.locator('#first-day[open]').waitFor(); assert.equal(await p.locator('#first-day-line').innerText(), '「阿寶……好，我記住了！\n我去買布丁，一小時就回來。」');
  const atTrip = await keep(p); assert.equal(atTrip[NAME], '阿寶'); assert.ok(!atTrip[KEY].includes('阿寶'), '名字不進存檔'); await shot(p, 'trip');
  await p.click('#first-day-go'); await p.waitForFunction(() => document.getElementById('first-day').dataset.step === 'rest'); assert.match(await p.locator('#first-day-line').innerText(), /^她下午 3:4\d 左右回來，會帶東西給你。\n等她的時候，先挑下一顆蛋吧。$/); assert.deepEqual(await buttons(p, '#first-day'), ['去挑蛋', '先把遊戲放到主畫面']); await shot(p, 'rest');
  const atRest = await keep(p); await p.keyboard.press('Escape'); await p.waitForTimeout(2500); assert.deepEqual(await dialogs(p), [], '走完不會再冒視窗');
  s = await save(p); assert.equal(s.hatched, 1); assert.deepEqual(Object.keys(s.dex), ['001']); assert.equal(s.player.stats.wishes, 1); assert.equal(s.player.stats.fed, 100); assert.equal(s.errands.active.length, 1); assert.equal(s.errands.active[0].place, 'conv'); assert.ok(s.firstRun.done && s.firstRun.named && s.firstRun.trip); assert.deepEqual(s.gifts.keepsakes, [], '節日蛋等第二次打開');
  assert.match(await p.locator('#room-empty').innerText(), /她去便利商店了。\s*下午 3:4\d 左右回來。/);
  for (const id of ['home-events', 'home-wheel', 'home-dice', 'home-sudoku']) assert.equal(await seen(p, `#${id}`), false, `${id} 第二次打開才出現`);
  for (const id of ['enter-incubator', 'home-wishes', 'home-errand', 'open-center', 'today-strip']) assert.equal(await seen(p, `#${id}`), true, `${id} 走完就能用`); assert.match((await p.locator('#today-strip').innerText()).replace(/\s+/g, ' '), /照顧 挑一顆新的蛋/, '剛剛做過的不算，三件事從這裡開始'); await shot(p, 'home');
  // 研究者手記：第一次打開說明「你是誰」
  await p.click('#open-center'); assert.match(await p.locator('.guide-tip[data-tip="you"]').innerText(), /叫你阿寶，有時候也叫飼養員；研究室的人叫你研究者[\s\S]*「湘」是寫這個故事的人/); assert.equal(await p.locator('#name-sub').innerText(), '現在叫你阿寶'); await shot(p, 'journal');
  const played = await keep(p); await done(p);

  // ── 去挑蛋：直接到培育頁挑下一顆；能量是 0，大按鈕寫去哪裡拿（12/23 模擬試玩五位都停在這裡）
  p = await open({ store: { ...atRest, [KEY]: JSON.stringify((({ firstRun: { done, ...rest }, ...x }) => ({ ...x, firstRun: rest }))(JSON.parse(atRest[KEY]))) } }); await p.locator('#first-day[open]').waitFor(); await p.click('#first-day-go'); await p.locator('#egg-offer[open]').waitFor(); assert.equal(await p.evaluate(() => document.body.dataset.view), 'incubate'); await p.locator('[data-offer]').first().click(); await p.waitForFunction(() => !document.querySelector('#egg-offer[open]')); await p.waitForTimeout(300); assert.match(await p.locator('#cultivate').innerText(), /去領成長願望 \+\d+/); await shot(p, 'dry'); await p.click('#cultivate'); assert.equal(await p.evaluate(() => document.body.dataset.view), 'wish'); await done(p);
  // 先把遊戲放到主畫面：打開步驟，回來還是可以自己去挑
  p = await open({ ua: IPHONE, store: { ...atRest, [KEY]: JSON.stringify((({ firstRun: { done, ...rest }, ...x }) => ({ ...x, firstRun: rest }))(JSON.parse(atRest[KEY]))) } }); await p.locator('#first-day[open]').waitFor(); await p.click('#first-day-later'); await p.locator('#install-dialog[open]').waitFor(); assert.deepEqual(await dialogs(p), ['install-dialog']); await done(p);

  // ── 第二次打開：她買完布丁回來，伴手禮先交到手上，節日蛋和首頁其他入口才出來
  p = await open({ at: LATER, store: played }); await p.locator('#errand-result[open]').waitFor(); assert.equal(await p.locator('#errand-result-eyebrow').innerText(), '給阿寶的伴手禮'); assert.match(await p.locator('#errand-result-line').innerText(), /布丁買回來了！……可是回來的路有點長。/); assert.deepEqual((await save(p)).gifts.keepsakes, [], '伴手禮收下之前不插隊'); await shot(p, 'back');
  await p.keyboard.press('Escape'); await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).gifts.keepsakes.length > 0, KEY); assert.equal(await p.evaluate(() => document.body.classList.contains('is-first-day')), false);
  for (const id of ['home-dice', 'today-strip']) assert.equal(await seen(p, `#${id}`), true, `${id} 出來了`); assert.equal(await seen(p, '#home-sudoku'), false, '數獨要認識 6 位（tests/unlock-table.mjs）');
  assert.match(await p.locator('#tutorial-coach').innerText(), /最後一步[\s\S]*點她打招呼/); assert.equal((await save(p)).errands.active.length, 0); await done(p);
  // 一小時還沒到就再打開：她還在外面，不會跳空的卡片
  p = await open({ at: '2026-12-23T15:10:00+08:00', store: played }); await p.waitForTimeout(2500); assert.deepEqual((await dialogs(p)).filter((x) => x === 'errand-result'), []); assert.equal(await p.evaluate(() => document.body.classList.contains('is-first-day')), false); await done(p);

  // ── 每一步關掉重開，都接回原本的畫面
  p = await open({ store: atWish }); await stepIs(p, 'wish'); assert.equal(await p.evaluate(() => document.body.dataset.view), 'incubate'); assert.equal(await seen(p, '#fr-go'), true); assert.deepEqual(await dialogs(p), []); await done(p);
  p = await open({ store: atFeed, hash: '#wish' }); await stepIs(p, 'feed'); await done(p);
  p = await open({ store: atMeet }); await stepIs(p, 'meet'); assert.equal(await p.locator('#fr-go').innerText(), '迎接新夥伴'); await done(p);
  p = await open({ store: atName }); await p.locator('#reveal[open]').waitFor(); assert.equal(await seen(p, '#reveal-name-form'), true);
  // 返回鍵：名字先跳過，她叫你飼養員；再按一次：先不出門，她在家陪你
  await p.keyboard.press('Escape'); await p.locator('#first-day[open]').waitFor(); assert.match(await p.locator('#first-day-line').innerText(), /那我先叫你飼養員。/); await shot(p, 'trip-noname');
  await p.keyboard.press('Escape'); await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).firstRun.done, KEY); await p.waitForTimeout(1500); s = await save(p); assert.equal(s.errands.active.length, 0); assert.deepEqual(await dialogs(p), []); assert.ok(s.guide.unlocked.includes('errand')); assert.equal(await p.locator('#resident-count').innerText(), '1 / 3'); await done(p);
  p = await open({ store: atTrip }); await p.locator('#first-day[open]').waitFor(); assert.match(await p.locator('#first-day-line').innerText(), /阿寶……好，我記住了！/); await done(p);
  // 派出門了、還沒看到「她出門了」那張就關掉：馬上回來接著看；隔一陣子才回來就直接收伴手禮
  const cut = { ...played, [KEY]: JSON.stringify((({ firstRun: { done, ...rest }, ...x }) => ({ ...x, firstRun: rest }))(JSON.parse(played[KEY]))) };
  p = await open({ store: cut }); await p.locator('#first-day[open]').waitFor(); assert.equal(await p.locator('#first-day-title').innerText(), '她出門了'); await done(p);
  p = await open({ at: LATER, store: cut }); await p.locator('#errand-result[open]').waitFor(); assert.ok((await save(p)).firstRun.done); await done(p);
  // 跨過半夜才做願望：換了一天，第一個還是單一顏色。隔天早上才回來：培養架已經保溫好，直接迎接她
  p = await open({ at: '2026-12-23T23:55:00+08:00' }); await p.click('#intro-ok'); await stepIs(p, 'wish'); await p.waitForTimeout(800); const eve = await keep(p); await done(p);
  p = await open({ at: '2026-12-24T00:10:00+08:00', store: eve }); await stepIs(p, 'wish'); await p.waitForTimeout(500); s = await save(p); assert.equal(s.wishes.date, '2026-12-24'); assert.match(s.wishes.ids[0], /^[a-z]+$/); await p.click('#fr-go'); await p.locator('.mission:not([hidden]) .mission-nophoto').click(); assert.equal(await p.locator('.nophoto__color').count(), 6); await done(p);
  p = await open({ at: '2026-12-24T09:00:00+08:00', store: eve }); await stepIs(p, 'meet'); assert.equal(await p.locator('#fr-copy').innerText(), '它準備好了。'); await done(p);

  // ── 我會玩，全部打開（信上、培育頁都有）
  p = await open(); await p.click('#intro-skip'); await p.waitForFunction(() => !document.querySelector('#intro[open]')); await p.waitForTimeout(400); s = await save(p); assert.equal(s.energy, 35); assert.ok(s.firstRun.skip && s.firstRun.done); assert.equal(await p.evaluate(() => document.body.dataset.view + document.body.classList.contains('is-first-day')), 'homefalse'); assert.equal(await seen(p, '#home-wheel'), true); assert.equal(await p.evaluate(() => document.body.dataset.firstRun || ''), ''); await done(p);
  p = await open({ store: atWish }); await stepIs(p, 'wish'); await p.click('#fr-skip'); await p.waitForFunction(() => document.body.dataset.view === 'home'); s = await save(p); assert.equal(s.energy, 0, '信裡的能量只給一次'); assert.equal(s.egg.warmth, 65); await done(p);

  // ── 我有存檔：選檔案直接接回來，名字也在；選錯檔案留在原地
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'first-run-')); const file = path.join(dir, 'save.json'), bad = path.join(dir, 'bad.json'); fs.writeFileSync(bad, '{"hello":1}');
  p = await open({ at: LATER, store: played, ua: IPHONE }); await p.locator('#errand-result[open]').waitFor(); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.getElementById('open-install').click(); }); await p.locator('#install-dialog[open]').waitFor(); assert.equal(await p.locator('#install-steps li').count(), 4); assert.match(await p.locator('#install-steps').innerText(), /先帶走進度[\s\S]*分享[\s\S]*加入主畫面[\s\S]*我有存檔/); await shot(p, 'install');
  const got = p.waitForEvent('download'); await p.click('#install-steps [data-save-file]'); await (await got).saveAs(file); await p.waitForFunction(() => /下載好了/.test(document.querySelector('[data-save-file]').textContent)); assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).local.name, '阿寶'); await done(p);
  p = await open({ at: LATER, ua: IPHONE, home: true }); assert.match(await p.locator('#intro-moved').innerText(), /剛從 Safari 搬過來的話，按「我有存檔」/); await shot(p, 'letter-moved'); await p.click('#intro-have'); assert.deepEqual(await buttons(p, '#intro'), ['選存檔檔案', '貼上湘給的邀請碼', '回到信']); await shot(p, 'restore');
  await p.setInputFiles('#local-import-file', []); let pick = p.waitForEvent('filechooser'); await p.click('#intro-file'); await (await pick).setFiles(bad); await p.waitForFunction(() => /不是頁間居民的存檔檔案/.test(document.getElementById('intro-restore-status').textContent));
  await p.click('#intro-cloud'); assert.deepEqual(await dialogs(p), ['cloud-dialog', 'intro']); await p.keyboard.press('Escape'); assert.deepEqual(await dialogs(p), ['intro']);
  pick = p.waitForEvent('filechooser'); await p.click('#intro-file'); await Promise.all([p.waitForEvent('load'), (await pick).setFiles(file)]); await p.waitForFunction(() => document.body.dataset.view === 'home' && !document.querySelector('#intro[open]')); s = await save(p); assert.equal(s.hatched, 1); assert.equal(await p.evaluate((k) => localStorage.getItem(k), NAME), '阿寶'); await done(p);

  // ── 從 LINE 點開：提醒換到 Safari，連結帶 LINE 官方的參數
  p = await open({ ua: `${IPHONE} Line/15.2.0` }); assert.match(await p.locator('#intro-browser-text').innerText(), /你是從 LINE 裡面點開的，這裡的進度跟 Safari 不共用。/); assert.match(await p.locator('#intro-browser-line').getAttribute('href'), /openExternalBrowser=1/); assert.equal(await p.locator('#intro-browser-line').innerText(), '用 Safari 打開'); await shot(p, 'letter-line'); await done(p);

  // ── 已經在玩的人：什麼都不會變；認識十位時提醒下載一次存檔，之後不再跳；連了雲端的不提醒
  const old = JSON.parse(played[KEY]); delete old.firstRun; old.errands.active = []; old.dex = Object.fromEntries(['001', '002', '003', '004', '005', '006', '008', '009', '010', '011'].map((no) => [no, { ...old.dex['001'] }])); old.hatched = 12;
  p = await open({ store: { [KEY]: JSON.stringify(old) } }); assert.equal(await p.evaluate(() => document.body.classList.contains('is-first-day') || Boolean(document.body.dataset.firstRun)), false);
  for (let i = 0; i < 40 && !(await dialogs(p)).includes('keep-dialog'); i++) { await p.evaluate(() => document.querySelectorAll('dialog[open]:not(#keep-dialog)').forEach((d) => d.close())); await p.waitForTimeout(500); }
  assert.match(await p.locator('#keep-dialog').innerText(), /你認識 10 位居民了[\s\S]*存檔只在這支手機裡。/); await shot(p, 'keep'); const dl = p.waitForEvent('download'); await p.click('#keep-go'); await dl; await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).notices?.includes('keep-save-10'), KEY); await p.clock.runFor(20000); assert.ok(!(await dialogs(p)).includes('keep-dialog'), '只提醒一次');
  // 你的稱呼：手記裡隨時可以改，留空就是飼養員
  await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.getElementById('open-center').click(); }); assert.equal(await p.locator('.guide-tip[data-tip="you"]').count(), 0, '老玩家不用解說'); await p.click('#nav-fold'); await p.click('#open-name'); await shot(p, 'name-dialog'); await p.fill('#name-input', 'Amy'); await p.click('#name-form .btn'); await p.waitForFunction(() => /好，以後就叫你 Amy。/.test(document.getElementById('toast').textContent)); assert.match(await p.locator('#home-subtitle').innerText(), /^Amy，/);
  await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.getElementById('open-center').click(); }); assert.equal(await p.locator('#name-sub').innerText(), '現在叫你 Amy'); await p.click('#open-name'); await p.fill('#name-input', '   '); await p.click('#name-form .btn'); await p.waitForFunction(() => /好，還是叫你飼養員。/.test(document.getElementById('toast').textContent)); assert.equal(await p.evaluate((k) => localStorage.getItem(k), NAME), null); await done(p);

  assert.deepEqual(errs, []); await b.close(); fs.rmSync(dir, { recursive: true, force: true }); console.log('first-run ok');
})().catch((e) => { console.error(e); process.exit(1); });
