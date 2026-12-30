// 頁邊工作台 os/：總覽、活動頁、行事曆、看板都畫得出來，手機寬沒有橫向捲動。
// 資料用假的（repo 公開，不放真的企劃）；OS_DATA=某個 json 檔 可以換成真的資料出截圖，SHOT=資料夾 存圖。
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const fixture = { events: [
  { n: 1, title: '測試活動《冬天》', stage: '2 企劃中', size: '節慶活動', product: '頁間居民', open: true, start: '2026-12-15T12:00+08:00', end: '2027-01-04', launch: '2026-12-15T12:00+08:00', decideBy: '2026-12-05', tentative: true, marks: '', marks: '2026-12-15T12:00+08:00 上卷開; 2026-12-25T12:00+08:00 下卷開', note: '每天開一章。', url: 'https://github.com/', items: [
    { n: 13, title: '開放時間', cat: '決定', who: '湘', done: false, url: '#' }, { n: 14, title: '第一章', cat: '文案', who: '皮寶', done: false, url: '#' }, { n: 15, title: '主視覺', cat: '美術', who: '湘', done: false, url: '#', note: '16:9', copy: '共通：冬夜繪本風格' }, { n: 17, title: '雪人', cat: '美術', who: '湘', done: false, url: '#', note: '全身', copy: '共通：冬夜繪本風格' }, { n: 18, title: '海報', cat: '美術', who: '湘', done: false, url: '#', note: `直式，沒寫共通規則\n\n${'畫'.repeat(2000)}結尾` }, { n: 16, title: '企劃整理', cat: '程式', who: '德寶', done: true, url: '#' }] },
  { n: 2, title: '測試副本', stage: '5 測試中', size: '大型副本', product: '頁間居民', open: true, start: '', end: '', launch: '未定', decideBy: '', tentative: true, marks: '', note: '', url: '#', items: [{ n: 20, title: '開放日', cat: '決定', who: '湘', done: false, url: '#' }, { n: 21, title: '終局', cat: '文案', who: '皮寶', done: true, url: '#' }] },
  { n: 3, title: '常駐支線', stage: '6 待上架', size: '小型更新', product: '頁間居民', open: true, start: '2026-12-05T12:00+08:00', end: '', launch: '2026-12-05T12:00+08:00', decideBy: '', tentative: false, marks: '', note: '', url: '#', items: [] },
  { n: 4, title: '上線中的活動', stage: '7 活動營運', size: '大型副本', product: '頁間居民', open: true, start: '2026-11-26T12:00+08:00', end: '2026-12-17T12:00+08:00', launch: '', decideBy: '', tentative: false, marks: '2026-12-10T12:00+08:00 討伐結束', note: '', url: '#', items: [] },
  { n: 5, title: '下一個副本', stage: '1 靈感池', size: '大型副本', product: '頁間居民', open: true, start: '', end: '', launch: '', decideBy: '', tentative: false, marks: '', note: '', url: '#', items: [] },
], rhythm: [{ key: 'side', name: '支線', rule: '一條開一週', ok: false, text: '下週沒有新支線' }, { key: 'main', name: '主線', rule: '一個月一章', ok: true, text: '本月：第五章' }], birthdays: [{ n: 30, name: '測試角色', date: '12-08', url: '#' }, { n: 31, name: '夏天角色', date: '07-14', url: '#' }] };
const data = process.env.OS_DATA ? JSON.parse(fs.readFileSync(process.env.OS_DATA, 'utf8')) : fixture;
const server = http.createServer((req, res) => { const f = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(b); }); });
(async () => {
  await new Promise((r) => server.listen(0, r)); const port = server.address().port;
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const width = Number(process.env.WIDTH || 390);
  const page = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: process.env.SHOT ? 2 : 1 });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript((d) => { window.__OS_DATA__ = d; window.__OS_NOW__ = '2026-12-03T17:30:00+08:00'; window.__OS_CHANGELOG__ = [{ version: 'x3', date: '2026-12-04', from: '2026-12-04T00:00:00+08:00', title: '週五的新居民' }, { version: 'x2', date: '2026-12-03', title: '新居民：測試', test: false }, { version: 'x1', date: '2026-12-02', title: '測試服功能', test: true }, { version: 'x0', date: '2026-11-20', title: '很久以前' }]; try { localStorage.removeItem('margin-os:view:v1'); } catch {} }, data);
  const writes = []; await page.exposeFunction('__osWriteLog', (b) => writes.push(b));
  if (!process.env.OS_DATA) await page.addInitScript(() => { window.__OS_WRITE__ = async (b) => { await window.__osWriteLog(b); return { ok: true, n: 99 }; }; });
  const shot = async (name) => { if (process.env.SHOT) { await page.evaluate(() => { document.querySelector('nav.tabs').style.position = 'static'; }); await page.screenshot({ path: path.join(process.env.SHOT, `${name}.png`), fullPage: true }); await page.evaluate(() => { document.querySelector('nav.tabs').style.position = ''; }); } };
  const noScroll = async (label) => { const w = await page.evaluate(() => document.documentElement.scrollWidth); if (w > width) throw new Error(`${label} 橫向捲動 ${w}>${width}`); };
  await page.goto(`http://localhost:${port}/os/`); await page.waitForSelector('.a-mast'); await page.waitForTimeout(800);
  if (!(await page.textContent('.a-alert')).includes('要決定')) throw new Error('提醒沒有「要決定」');
  if ((await page.locator('.a-list li').count()) !== data.events.filter((e) => !/結案/.test(e.stage)).length) throw new Error('活動數不對');
  if (data.birthdays?.length && !process.env.OS_DATA) { const bt = await page.textContent('.a-bday'); if (!bt.includes('測試角色') || !bt.includes('還有 5 天')) throw new Error('生日區不對：' + bt); if (!(await page.textContent('.a-alert')).includes('測試角色')) throw new Error('一週內生日沒進提醒'); }
  if (!process.env.OS_DATA) {
    if ((await page.locator('.a-rhythm li.ng').count()) !== 1) throw new Error('上架節奏沒顯示');
    // 手機新增：＋ → 生日
    await page.click('#fab'); await page.waitForSelector('dialog#add[open]'); await shot('os-add');
    await page.click('dialog#add [data-kind=birthday]'); await page.fill('dialog#add [name=title]', '新角色'); await page.selectOption('dialog#add [name=m]', '3'); await page.selectOption('dialog#add [name=d]', '5');
    await page.click('dialog#add [type=submit]'); await page.waitForTimeout(300);
    if (!writes.some((b) => b.op === 'birthday' && b.date === '3-5' && b.title === '新角色')) throw new Error('生日沒送出：' + JSON.stringify(writes));
    await page.click('#fab'); await page.click('dialog#add [data-kind=event]'); await page.waitForTimeout(100); await noScroll('新增活動'); await shot('os-add-event');
    if (await page.locator('dialog#add .f-rule').isVisible()) throw new Error('沒選骰命就出現規則'); await page.selectOption('dialog#add [name=line]', '骰命'); if (await page.locator('dialog#add .f-rule').isHidden()) throw new Error('選骰命沒出現規則');
    await page.click('dialog#add [data-close]');
  }
  if (!process.env.OS_DATA) { const t = await page.textContent('.a-ship'); if (!t.includes('新居民：測試') || t.includes('很久以前')) throw new Error('最近上架不對：' + t); if (!t.includes('週五的新居民時間到自己開') || t.includes('新居民：測試時間到')) throw new Error('排好日子的要標「時間到自己開」：' + t); }
  await noScroll('總覽'); await shot('os-home');
  await page.locator('.a-list li button').nth(0).click(); await page.waitForSelector('.d-title');
  await noScroll('活動頁');
  const first = data.events.find((e) => e.items.length && /營運|待上架|測試|製作|規格|企劃/.test(e.stage));
  await page.goto(`http://localhost:${port}/os/?n=${first.n}`); await page.waitForSelector('.d-grp'); await noScroll('活動頁'); await shot('os-detail');
  if (first.items.some((i) => i.copy && !i.done)) {
    if (!(await page.locator('[data-copy]').count())) throw new Error('沒有複製按鈕');
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.locator('.d-grp', { hasText: '美術' }).locator('[data-copygrp]').click(); await page.waitForTimeout(200);
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    if (!process.env.OS_DATA && !clip.includes('結尾')) throw new Error('長說明複製全部被截斷');
    if (!process.env.OS_DATA) { await page.click('[data-copy="18"]'); await page.waitForTimeout(200); const one = await page.evaluate(() => navigator.clipboard.readText()); if (one !== `海報\n直式，沒寫共通規則\n\n${'畫'.repeat(2000)}結尾`) throw new Error('長說明單張複製被截斷'); }
    if (!/共通/.test(clip) || !/■ 主視覺/.test(clip) || !/■ 雪人/.test(clip)) throw new Error('複製整段內容不對：' + clip.slice(0, 80));
  }
  if (!process.env.OS_DATA) { // 每一組都有「複製全部」，已完成的打 ✓ 放後面
    if ((await page.locator('[data-copygrp]').count()) !== (await page.locator('.d-grp').count())) throw new Error('不是每組都有複製全部');
    await page.locator('.d-grp', { hasText: '程式' }).locator('[data-copygrp]').click(); await page.waitForTimeout(200);
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    if (!/已完成\n✓ 企劃整理/.test(clip)) throw new Error('已完成沒列進去：' + clip);
  }
  if (!process.env.OS_DATA) {
    await page.locator('[data-tick]').first().click(); await page.waitForTimeout(300);
    if (!writes.some((b) => b.op === 'done' && b.done === true)) throw new Error('打勾沒送出');
    await page.fill('#d-add [name=title]', '新的一項'); await page.selectOption('#d-add [name=cat]', '美術'); await page.click('#d-add [type=submit]'); await page.waitForTimeout(300);
    if (!writes.some((b) => b.op === 'item' && b.cat === '美術' && b.n === first.n)) throw new Error('加清單項沒送出');
    await page.click('.d-edit summary'); await page.selectOption('#d-form [name=stage]', '4 製作中'); await page.fill('#d-form [name=end]', '2027-01-10T00:00'); await shot('os-edit');
    await page.click('#d-form [type=submit]'); await page.waitForTimeout(300);
    if (!writes.some((b) => b.op === 'stage' && b.stage === '4 製作中')) throw new Error('換階段沒送出');
    const d = writes.find((b) => b.op === 'dates'); if (!d || d.meta.end !== '2027-01-10' || Object.keys(d.meta).length !== 1) throw new Error('改日期送錯：' + JSON.stringify(d));
    if ((await page.locator('.d-marks li').count()) !== 2) throw new Error('分卷節點沒顯示');
    await noScroll('改階段');
  }
  await page.click('#tabs button[data-view=cal]'); await page.waitForSelector('.cal .wk');
  if ((await page.locator('.ebar').count()) < 1) throw new Error('月曆沒有色條');
  await noScroll('行事曆'); await shot('os-cal');
  await page.click('#tabs button[data-view=board]'); await page.waitForSelector('.bd-sec'); await noScroll('看板'); await shot('os-board');
  await page.click('#tabs button[data-view=assets]'); await page.waitForSelector('.seg2'); await noScroll('素材庫'); await shot('os-assets');
  if (!process.env.OS_DATA) {
    if (!(await page.textContent('#app')).includes('主視覺')) throw new Error('素材庫沒有美術項');
    if ((await page.locator('[data-copyev]').count()) !== (await page.locator('.d-grp').count())) throw new Error('素材庫不是每組都有複製全部');
    if (!(await page.locator('li', { hasText: '海報' }).locator('[data-copy]').count())) throw new Error('沒寫 copy 的美術項沒有複製鈕');
    await page.locator('[data-copyev]').first().click(); await page.waitForTimeout(200);
    { const clip = await page.evaluate(() => navigator.clipboard.readText()); if (!/■ 海報\n直式/.test(clip) || !/共通/.test(clip)) throw new Error('素材庫複製全部不對：' + clip); }
    await page.click('[data-acat=文案]'); if (!(await page.textContent('#app')).includes('第一章')) throw new Error('素材庫切文案不對');
    await page.locator('[data-tick]').first().click(); await page.waitForTimeout(300);
    if (writes.filter((b) => b.op === 'done').length < 2) throw new Error('素材庫打勾沒送出');
  }
  await page.click('#tabs button[data-view=tea]'); await page.waitForSelector('.tea-quick'); await noScroll('茶水間'); await shot('os-tea');
  if (!process.env.OS_DATA) {
    await page.fill('#tea-quick textarea', '聖誕節野生小湘'); await page.click('#tea-quick [type=submit]'); await page.waitForTimeout(300);
    if (!writes.some((b) => b.op === 'event' && b.title === '聖誕節野生小湘' && b.stage === '1 靈感池')) throw new Error('茶水間丟點子沒送出');
    await page.locator('[data-promote]').first().click(); await page.waitForTimeout(300);
    if (!writes.some((b) => b.op === 'stage' && b.n === 5 && b.stage === '2 企劃中')) throw new Error('升級成企劃沒送出');
  }
  if (errors.length) throw new Error(errors.join('\n'));
  await browser.close(); server.close(); console.log('os-page ok');
})().catch((e) => { console.error(e); process.exit(1); });
