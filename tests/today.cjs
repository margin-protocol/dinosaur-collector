// 今天的三件事（健檢 E15）：首頁沒有件數、每一件點一下就到、三件做完接下一件、清單看得到全部；見面禮和簽到一次領；能量用完時大按鈕指路
// 預覽：SHOT=檔名開頭 W=390 THEME=cream
const { chromium } = require('playwright'), assert = require('node:assert/strict');
const KEY = 'siang-collector:v1', W = Number(process.env.W || 390), H = Number(process.env.H || 844);
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] }); const errs = [];
  // 每次都是新的一支手機：認識 n 位，解鎖表照規則；edit 在存檔裡再改
  async function open(n, edit = '') {
    const c = await b.newContext({ viewport: { width: W, height: H }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', locale: 'zh-TW', timezoneId: 'Asia/Taipei', deviceScaleFactor: process.env.SHOT ? 2 : 1 });
    await c.addInitScript((theme) => { globalThis.__testGuide = true; localStorage.setItem('siang-collector:hello:v1', 'done'); if (theme) localStorage.setItem('siang-collector:theme:v1', theme); }, process.env.THEME || '');
    const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && /存檔補齊/.test(m.text())) errs.push(m.text()); });
    await p.goto('http://127.0.0.1:8000'); await p.waitForTimeout(300);
    await p.evaluate(async ([key, n]) => {
      const g = await import('/js/guide.js'); const s = JSON.parse(localStorage.getItem(key)); const nos = ['001', '003', '005', '008', '012', '016', '021', '030'].slice(0, n);
      s.seenIntro = true; s.tutorial = null; s.hatched = n; s.dex = Object.fromEntries(nos.map((no) => [no, { at: new Date().toISOString() }])); s.energy = 0; s.eggOffer = null; s.egg = { id: 'ordinary', warmth: 20, since: new Date().toISOString() };
      s.guide = { v: 2, seen: Object.keys(g.FEATURES), unlocked: [] }; g.unlockNew(s); delete s.today;
      localStorage.setItem(key, JSON.stringify(s)); localStorage.setItem('siang-collector:residents:v1', JSON.stringify(nos.slice(0, 3)));
    }, [KEY, n]);
    if (edit) await p.evaluate(`(() => { const s = JSON.parse(localStorage.getItem('${KEY}')); ${edit}; localStorage.setItem('${KEY}', JSON.stringify(s)); })()`);
    await p.reload(); await p.waitForTimeout(500); return p;
  }
  const save = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY);
  const strip = async (p) => (await p.locator('#today-strip').innerText()).replace(/\s+/g, ' ').trim();
  const at = (p) => p.evaluate(() => [document.body.dataset.view, ...[...document.querySelectorAll('dialog[open]')].map((d) => d.id)].join(' '));
  const lit = (p) => p.evaluate(() => [...document.querySelectorAll('.today-bar i')].map((i) => (i.classList.contains('is-done') ? 1 : 0)).join(''));
  const calm = async (p) => { await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.close())); await p.evaluate(() => { location.hash = '#home'; }); await p.waitForTimeout(150); };
  const list = async (p) => { await p.locator('#today-strip .today-all').click(); await p.locator('#today-dialog[open]').waitFor(); };
  const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth);

  // ── 剛認識第一位：首頁沒有件數，一次提一件，照順序帶
  let p = await open(1); const box = await p.locator('#enter-incubator').boundingBox();
  assert.doesNotMatch(await p.locator('.view--home').innerText(), /件事|還有 \d+ 件/, '首頁不寫還有幾件'); assert.equal(await p.locator('#today-pill').count(), 0);
  assert.match(await strip(p), /照顧 完成一個今日願望/); assert.equal(await lit(p), '000'); assert.equal(await wide(p), false);
  if (W === 390 && H === 844) assert.ok(box.y + box.height <= H, '390×844 第一屏看得到完整的「培育」');
  await p.locator('#today-strip .today-go').click(); await p.waitForTimeout(150); assert.equal(await at(p), 'wish', '點一下就到'); await calm(p);
  // 清單：三件在上面，其他能做的都在下面
  await list(p); assert.deepEqual(await p.locator('#today-three .today-item__kind').allTextContents(), ['照顧', '冒險', '故事']); assert.deepEqual(await p.locator('#today-three b').allTextContents(), ['完成一個今日願望', '派一位居民出門', '讀一張新紙條']);
  const others = (await p.locator('#today-list b').allTextContents()).join(); for (const x of ['領今天的見面禮', '摸摸原味小湘', '探索附近', '看《以龍之名》的開場']) assert.ok(others.includes(x), `清單少了「${x}」：${others}`); assert.ok(!/轉盤|討伐/.test(others), '還沒打開的不會出現');
  assert.doesNotMatch(await p.locator('#today-dialog').innerText(), /\d+ 件/); assert.equal(await p.evaluate(() => { const d = document.getElementById('today-dialog'); return d.scrollWidth > d.clientWidth + 1; }), false);
  // 三件每一件點一下就到
  for (const [i, where] of [[0, /^wish$/], [1, /errand-dialog/], [2, /letter-read/]]) { if (!(await p.locator('#today-dialog[open]').count())) await list(p); await p.locator('#today-three .today-item').nth(i).click(); await p.waitForTimeout(200); assert.match(await at(p), where, `第 ${i + 1} 件`); assert.equal(await p.locator('#today-dialog[open]').count(), 0); await calm(p); }
  await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).letters.read.length > 0, KEY); await p.waitForTimeout(250); assert.equal(await lit(p), '001', '直接翻開還沒讀的那張，讀了就算「故事」'); assert.match(await strip(p), /照顧 完成一個今日願望/);

  // ── 見面禮和簽到一次領完
  await p.locator('#daily-gift').click(); await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).energy === 30, KEY); let s = await save(p); assert.equal(s.checkin.days.length, 1); assert.match(await p.locator('#toast').innerText(), /^見面禮 \+30 能量$/, '月簽到還沒打開：不提簽到，可是照樣算一天'); assert.equal(await p.locator('#daily-gift').isVisible(), false);
  // 有能量了：餵蛋算「照顧」，那一段亮起來，首頁換下一件
  await p.locator('#enter-incubator').click(); await p.locator('#feed-all').click(); await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).energy === 0, KEY); await calm(p); await p.waitForTimeout(250); assert.equal(await lit(p), '101'); assert.match(await strip(p), /冒險 派一位居民出門/);
  // 派她出門算「冒險」；三件都做完：寫如果還想玩，下面接下一件
  await p.evaluate(async () => { const { updateState } = await import('/js/state.js'); const { depart } = await import('/js/errands.js'); await updateState((c) => depart(c, { place: 'conv', nos: ['001'] })); }); await p.reload(); await p.waitForTimeout(500);
  assert.equal(await lit(p), '111'); assert.match(await strip(p), /^如果還想玩 .+/); await p.locator('#today-strip .today-rest').click(); await p.locator('#today-dialog[open]').waitFor(); assert.match(await p.locator('#today-intro').innerText(), /三件都做過了/); await p.keyboard.press('Escape'); await p.context().close();

  // ── 隔天打開：三段重新開始
  p = await open(1, "s.today = { date: '2026-12-01', base: { care: 0, adventure: 0, story: 0 }, mark: ['care', 'adventure', 'story'] };"); assert.equal(await lit(p), '000'); await p.context().close();

  // ── 急的先提：蛋可以破殼、有人回來了
  p = await open(3, "s.egg.warmth = 9999;"); assert.match(await strip(p), /照顧 蛋可以破殼了/); await p.locator('#today-strip .today-go').click(); await p.waitForTimeout(150); assert.equal(await at(p), 'incubate'); await p.context().close();
  p = await open(3, "const t = (h) => new Date(Date.now() - h * 36e5).toISOString(); s.errands = { ...(s.errands || {}), active: [{ id: 'x1', place: 'conv', nos: ['003'], at: t(3), until: t(2), loot: { energy: 5, fossils: 1 } }], departed: 1 };"); assert.match(await strip(p), /冒險 有人從外面回來了/); await p.context().close();

  // ── 玩了一陣子：點開看得到完整清單，每一件都有地方去
  p = await open(8, "s.energy = 60; s.battle = { ...(s.battle || {}) };"); await list(p); const all = await p.locator('#today-dialog .today-item b').allTextContents(); for (const x of ['轉一次小恐龍轉盤', '討伐野生小怪', '幫蛋保溫', '翻開《以龍之名》', '撿今天的瓶中信', '解一題數獨']) assert.ok(all.includes(x), `清單少了「${x}」：${all}`);
  for (const [i, name] of all.entries()) { if (name === '探索附近') continue; // 會問定位，另外一支測（tests/explore.cjs）
    if (!(await p.locator('#today-dialog[open]').count())) await list(p); const before = await save(p); const row = p.locator('#today-dialog .today-item', { has: p.locator('b', { hasText: name }) }).first(); if (!(await row.count())) continue; await row.click(); await p.waitForTimeout(250);
    const where = await at(p); const moved = where !== 'home' || (await save(p)).energy !== before.energy || /摸摸/.test(name); assert.ok(moved, `「${name}」點了沒有反應（${where}）`); await calm(p); void i; }
  assert.equal(await p.evaluate(() => document.getElementById('toast').textContent.includes('簽到第 1 天')), true, '月簽到打開之後，領見面禮會說簽到第幾天'); await p.context().close();

  // ── 1/1 起第二本骰命之書：今天還沒讀完第一章才提（頁面裡的時鐘往後撥，存檔的日期不動）
  p = await open(3); const jan = () => p.evaluate(() => { const off = Date.parse('2027-01-02T12:00:00+08:00') - Date.now(), now = Date.now.bind(Date); Date.now = () => now() + off; }); const tide = p.locator('#today-dialog .today-item', { hasText: '翻開《潮汐之下》' });
  await list(p); assert.equal(await tide.count(), 0, '12 月還沒開'); await calm(p); await jan(); await list(p); await tide.click(); await p.waitForTimeout(250); assert.equal(await at(p), 'tide');
  await p.evaluate(async () => { const { updateState } = await import('/js/state.js'); const { todayKey } = await import('/js/wishes.js'); await updateState((c) => { c.tide = { ...(c.tide || {}), eggDay: todayKey() }; }); location.hash = '#home'; }); await p.reload(); await p.waitForTimeout(500); assert.equal(await lit(p), '010', '讀完今天的第一章算「冒險」');
  await jan(); await list(p); assert.equal(await tide.count(), 0, '讀過就不再提'); await p.context().close();

  // ── 能量用完：大按鈕換成最近的一條路；剛用完那一下不會把人帶走
  p = await open(1, "s.energy = 10;"); await p.locator('#enter-incubator').click(); const main = p.locator('#cultivate'); assert.equal(await main.innerText(), '注入能量'); await main.click(); await p.waitForFunction(() => document.getElementById('cultivate').textContent.includes('領今天的見面禮')); assert.match(await main.innerText(), /領今天的見面禮 \+30/); assert.equal(await p.locator('#feed-all').isVisible(), false);
  await main.click(); assert.equal((await save(p)).energy, 0, '手指還在連點的那一秒不算'); await p.waitForTimeout(1900); await main.click(); await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).energy === 30, KEY); assert.equal(await main.innerText(), '注入能量'); assert.equal(await at(p), 'incubate', '領見面禮不用離開培育頁');
  await main.click(); await main.click(); await main.click(); await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).energy === 0, KEY); await p.waitForTimeout(1900); assert.match(await main.innerText(), /去領成長願望 \+\d+/); await main.click(); await p.waitForTimeout(200); assert.equal(await at(p), 'wish'); assert.equal(await p.locator('[data-wish-tab="growth"], #tab-growth').first().getAttribute('aria-selected'), 'true');
  await p.context().close();
  // 今天的都拿完了：不留一顆按不動的「去領」，寫明晚點再來
  p = await open(1, "const g = 'x'; s.wishes.done = [...s.wishes.ids]; s.bonus.gift = null;"); await p.evaluate(async (k) => { const e = await import('/js/energy.js'); const { todayKey } = await import('/js/wishes.js'); const { updateState } = await import('/js/state.js'); const { checkIn } = await import('/js/checkin.js'); await updateState((c) => { e.claimGift(c, todayKey()); checkIn(c); c.energy = 0; c.player.chapters = [1, 2, 3]; c.wishes.done = [...c.wishes.ids]; c.bonus.snaps = { date: todayKey(), count: 10 }; }); }, KEY); await p.reload(); await p.waitForTimeout(400); await p.locator('#enter-incubator').click(); assert.equal(await p.locator('#cultivate').isDisabled(), true); assert.match(await p.locator('#incubate-wishes').innerText(), /今天的能量都拿完了，培養架每小時 \+5/);
  assert.deepEqual(errs, []); await b.close(); console.log('today ok');
})().catch((e) => { console.error(e); process.exit(1); });
