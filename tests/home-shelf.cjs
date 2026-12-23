// 首頁書架與照顧列（湘 12/23 選 A「書架＋圖鑑改書頁」）：房間裡只剩居民和小恐龍；布丁、摸摸大家、入住安排在她們腳邊；其他入口都是書架上的書
// 有新東西的書抽出來、夾書籤，看完就放回去；每一本點了都到得了；五種寬度不超出畫面、按得到；報讀名稱有書名和數字
// 預覽：SHOT=檔名開頭 THEME=cream
const { chromium } = require('playwright'), assert = require('node:assert/strict');
const KEY = 'siang-collector:v1';
(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--no-sandbox'] }); const errs = [];
  async function open(width, edit = '', height = 844) {
    const c = await b.newContext({ viewport: { width, height }, isMobile: width < 700, hasTouch: width < 700, reducedMotion: 'reduce', timezoneId: 'Asia/Taipei', serviceWorkers: 'block', deviceScaleFactor: process.env.SHOT ? 2 : 1 });
    const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', (e) => errs.push(e.message));
    await p.goto('http://127.0.0.1:8000'); await p.waitForTimeout(300);
    await p.evaluate(({ key, theme }) => {
      const s = JSON.parse(localStorage.getItem(key)); const nos = ['001', '003', '004', '005', '008', '012']; const at = new Date().toISOString();
      s.seenIntro = true; s.tutorial = { status: 'done' }; s.hatched = 6; s.dex = Object.fromEntries(nos.map((no) => [no, { at }])); s.egg = { id: 'ordinary', warmth: 20, since: at }; s.eggOffer = null;
      localStorage.setItem(key, JSON.stringify(s)); localStorage.setItem('siang-collector:residents:v1', JSON.stringify(nos.slice(0, 3))); if (theme) localStorage.setItem('siang-collector:theme:v1', theme);
    }, { key: KEY, theme: process.env.THEME || '' });
    if (edit) await p.evaluate(`(() => { const s = JSON.parse(localStorage.getItem('${KEY}')); ${edit}; localStorage.setItem('${KEY}', JSON.stringify(s)); })()`);
    await p.reload(); await p.waitForFunction(() => document.body.dataset.view === 'home'); await p.waitForTimeout(700); await quiet(p); return p;
  }
  const quiet = (p) => p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach((d) => d.close()); document.querySelectorAll('.dfx-stamp, .dfx-mark').forEach((n) => n.remove()); });
  const home = async (p) => { await quiet(p); await p.evaluate(() => { location.hash = '#home'; }); await p.waitForFunction(() => document.body.dataset.view === 'home'); };
  const books = (p) => p.evaluate(() => [...document.querySelectorAll('#home-shelf .book')].filter((n) => n.checkVisibility()).map((n) => {
    const r = n.getBoundingClientRect(), t = [...n.querySelectorAll('.book__t, .book__tag')].find((x) => x.checkVisibility()), q = t.getBoundingClientRect(), mark = n.querySelector('.book__n:not([hidden])');
    return { id: n.id, name: t.textContent, label: n.getAttribute('aria-label'), w: Math.round(r.width), h: Math.round(r.height), bottom: Math.round(r.bottom), n: mark?.textContent ?? '', fits: q.top >= r.top + 8 && q.bottom <= r.bottom - 6 && q.left >= r.left && q.right <= r.right, clear: !mark || mark.getBoundingClientRect().bottom <= q.top + 1 };
  }));
  const book = async (p, id) => (await books(p)).find((x) => x.id === id);

  // ── 五種寬度：順序、大小、字都放得下、整頁不會左右滑
  for (const width of [320, 360, 390, 430, 834]) {
    const p = await open(width); const r = await p.evaluate(() => {
      const box = (s) => { const q = document.querySelector(s).getBoundingClientRect(); return [q.top + scrollY, q.bottom + scrollY, q.left, q.right].map(Math.round); };
      return { room: box('#companion-room'), care: box('#home-care'), feed: box('#enter-incubator'), shelf: box('#home-shelf'), events: document.getElementById('home-events').hidden ? null : box('#home-events'), wide: document.documentElement.scrollWidth - innerWidth,
        inRoom: [...document.querySelectorAll('#companion-room button')].filter((n) => n.checkVisibility()).map((n) => n.id || n.className.split(' ')[0]),
        care3: [...document.querySelectorAll('.care-btn')].map((n) => { const q = n.getBoundingClientRect(), kids = [...n.children].map((k) => k.getBoundingClientRect()); return [n.id, Math.round(q.width), Math.round(q.height), kids[0].left >= q.left && kids.at(-1).right <= q.right]; }) };
    });
    assert.equal(r.wide, 0, `${width} 整頁不會左右滑`); assert.ok(r.room[1] <= r.care[0] && r.care[1] <= r.feed[0] && r.feed[1] <= r.shelf[0], `${width} 順序：房間、照顧、培育、書架 ${JSON.stringify(r)}`); if (r.events) assert.ok(r.shelf[1] <= r.events[0], '活動卡在書架下面');
    if (width >= 360 && width < 700) assert.ok(r.feed[1] <= 844, `${width} 第一屏看得到「培育」`); if (width < 480) assert.deepEqual(r.shelf.slice(2), [0, width], '手機上書架拉到螢幕邊');
    assert.deepEqual([...new Set(r.inRoom.filter((x) => !['resident-static', 'guide', 'bubble'].includes(x)))], [], `房間裡沒有別的按鈕：${r.inRoom}`);
    assert.deepEqual(r.care3.map((x) => x[0]), ['snack', 'bond-all', 'open-residents']); for (const [id, w, h, fits] of r.care3) assert.ok(w >= 44 && h >= 44 && fits, `${width} ${id} ${w}×${h}`);
    const all = await books(p); assert.ok(all.length >= 7, all.map((x) => x.name).join()); for (const x of all) { assert.ok(x.w >= 44 && x.h >= 44 && x.fits && x.clear, `${width} ${JSON.stringify(x)}`); assert.ok(x.label.includes(x.name) || x.label.includes(x.name.slice(0, 2)), `報讀名稱要有書名：${x.name}／${x.label}`); } assert.equal(new Set(all.map((x) => x.bottom)).size, 1, '書都站在同一條線上');
    // 用鍵盤走到最後一本：書架自己捲過去
    await p.locator(`#${all.at(-1).id}`).focus(); const last = await p.locator(`#${all.at(-1).id}`).boundingBox(); assert.ok(last.x >= 0 && last.x + last.width <= width, `${width} 最後一本走得到`);
    if (process.env.SHOT) { await p.evaluate(() => { document.activeElement.blur(); document.querySelector('.home-shelf__row').scrollLeft = 0; scrollTo(0, 0); }); await p.screenshot({ path: `${process.env.SHOT}-${width}.png` }); }
    await p.context().close();
  }

  // ── 有新東西的抽出來、夾書籤；看完放回去
  let p = await open(390, "s.guide = { v: 2, full: true, seen: [], unlocked: ['errand', 'wheel', 'battle', 'archive', 'sudoku', 'ocean'] };");
  const gift = await book(p, 'daily-gift'); assert.equal(gift.name, '見面禮'); assert.equal(gift.n, '1'); assert.match(gift.label, /^見面禮：/);
  await p.click('#daily-gift'); await p.waitForFunction((k) => JSON.parse(localStorage.getItem(k)).energy >= 30, KEY); await quiet(p); assert.equal(await book(p, 'daily-gift'), undefined, '領過就收起來');
  const letter = await book(p, 'home-letter'); assert.ok(Number(letter.n) > 0); assert.equal(letter.label, `小湘的紙條：${letter.n} 張還沒讀`);
  await p.click('#home-letter'); await p.locator('#letter-box[open]').waitFor(); await home(p);
  const wheel = await book(p, 'home-wheel'); assert.equal(wheel.n, '3'); assert.match(wheel.label, /今天還能轉 3 次/);
  await p.evaluate(async () => { const { updateState } = await import('/js/state.js'); const { todayKey } = await import('/js/wishes.js'); await updateState((s) => { s.wheel = { ...(s.wheel || {}), date: todayKey(), used: 3 }; s.bonus.explored = todayKey(); }); });
  await p.reload(); await p.waitForTimeout(700); await quiet(p); const spent = await book(p, 'home-wheel'); assert.equal(spent.n, ''); assert.ok(spent.h < wheel.h, '轉完放回去'); assert.match(spent.label, /今天轉完了/); assert.equal(await p.locator('#explore').evaluate((n) => n.classList.contains('is-fresh')), false);
  // 每一本點了都到得了
  const at = () => p.evaluate(() => [document.body.dataset.view, ...[...document.querySelectorAll('dialog[open]')].map((d) => d.id)].join(' '));
  for (const [id, where] of [['home-letter', /letter-box/], ['home-ocean', /ocean/], ['home-wheel', /wheel-dialog/], ['explore', /explore-intro/], ['home-errand', /errand-dialog/], ['home-dice', /dice|tide/], ['home-sudoku', /sudoku-dialog/]]) { if (!(await book(p, id))) continue; await p.click(`#${id}`); await p.waitForTimeout(250); assert.match(await at(), where, `${id} 打得開`); await home(p); await p.waitForTimeout(150); }
  // 照顧列：入住安排打得開；一鍵摸摸點完收起來，剩兩格一樣排滿
  await p.click('#open-residents'); await p.locator('#residents[open]').waitFor(); await home(p); await p.click('#bond-all'); await p.waitForTimeout(500); await quiet(p); assert.equal(await p.locator('#bond-all').isVisible(), false);
  const two = await p.evaluate(() => { const R = (id) => document.getElementById(id).getBoundingClientRect(); return [R('home-care').width, R('snack').width + R('open-residents').width]; }); assert.ok(Math.abs(two[0] - two[1]) < 2, two.join()); await p.context().close();

  // ── 小恐龍的委託還是放在房間左上角；新玩家的書架只有幾本，照樣不會左右滑
  p = await open(360, "s.dino = { date: '2026-12-23', count: 0, task: { type: 'greet', target: '001', text: '去跟原味小湘打個招呼吧', goal: 1, accepted: false } };"); const task = await p.evaluate(() => { const r = document.getElementById('dino-task').getBoundingClientRect(), m = document.getElementById('companion-room').getBoundingClientRect(); return [r.top >= m.top, r.right <= innerWidth, r.left >= 0]; }); assert.deepEqual(task, [true, true, true]); await p.context().close();
  p = await open(360, "s.hatched = 0; s.dex = {};"); assert.equal(await p.locator('#snack').isVisible(), false); assert.equal(await p.locator('#open-residents').isVisible(), true); assert.ok((await books(p)).some((x) => x.id === 'home-letter')); assert.equal(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), false); if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}-new.png` }); await p.context().close();

  assert.deepEqual(errs, []); await b.close(); console.log('home-shelf: 房間淨空、照顧列、書架順序與書籤、每本打得開、五種寬度、鍵盤走得到 PASS');
})().catch((e) => { console.error(e); process.exit(1); });
