// 頁邊工作台 os/：總覽、活動頁、行事曆、看板都畫得出來，手機寬沒有橫向捲動。
// 資料用假的（repo 公開，不放真的企劃）；OS_DATA=某個 json 檔 可以換成真的資料出截圖，SHOT=資料夾 存圖。
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const fixture = { events: [
  { n: 1, title: '測試活動《冬天》', stage: '2 企劃中', size: '節慶活動', product: '頁間居民', open: true, start: '2026-12-15T12:00+08:00', end: '2027-01-04', launch: '2026-12-15T12:00+08:00', decideBy: '2026-12-05', tentative: true, marks: '', note: '每天開一章。', url: 'https://github.com/', items: [
    { n: 13, title: '開放時間', cat: '決定', who: '湘', done: false, url: '#' }, { n: 14, title: '第一章', cat: '文案', who: '皮寶', done: false, url: '#' }, { n: 15, title: '主視覺', cat: '美術', who: '湘', done: false, url: '#', note: '16:9', copy: '共通：冬夜繪本風格' }, { n: 17, title: '雪人', cat: '美術', who: '湘', done: false, url: '#', note: '全身', copy: '共通：冬夜繪本風格' }, { n: 16, title: '企劃整理', cat: '程式', who: '德寶', done: true, url: '#' }] },
  { n: 2, title: '測試副本', stage: '5 測試中', size: '大型副本', product: '頁間居民', open: true, start: '', end: '', launch: '未定', decideBy: '', tentative: true, marks: '', note: '', url: '#', items: [{ n: 20, title: '開放日', cat: '決定', who: '湘', done: false, url: '#' }, { n: 21, title: '終局', cat: '文案', who: '皮寶', done: true, url: '#' }] },
  { n: 3, title: '常駐支線', stage: '6 待上架', size: '小型更新', product: '頁間居民', open: true, start: '2026-12-05T12:00+08:00', end: '', launch: '2026-12-05T12:00+08:00', decideBy: '', tentative: false, marks: '', note: '', url: '#', items: [] },
  { n: 4, title: '上線中的活動', stage: '7 活動營運', size: '大型副本', product: '頁間居民', open: true, start: '2026-11-26T12:00+08:00', end: '2026-12-17T12:00+08:00', launch: '', decideBy: '', tentative: false, marks: '2026-12-10T12:00+08:00 討伐結束', note: '', url: '#', items: [] },
  { n: 5, title: '下一個副本', stage: '1 靈感池', size: '大型副本', product: '頁間居民', open: true, start: '', end: '', launch: '', decideBy: '', tentative: false, marks: '', note: '', url: '#', items: [] },
], birthdays: [{ n: 30, name: '測試角色', date: '12-08', url: '#' }, { n: 31, name: '夏天角色', date: '07-14', url: '#' }] };
const data = process.env.OS_DATA ? JSON.parse(fs.readFileSync(process.env.OS_DATA, 'utf8')) : fixture;
const server = http.createServer((req, res) => { const f = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); res.end(b); }); });
(async () => {
  await new Promise((r) => server.listen(0, r)); const port = server.address().port;
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const width = Number(process.env.WIDTH || 390);
  const page = await browser.newPage({ viewport: { width, height: 844 }, deviceScaleFactor: process.env.SHOT ? 2 : 1 });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript((d) => { window.__OS_DATA__ = d; window.__OS_NOW__ = '2026-12-03T17:30:00+08:00'; try { localStorage.removeItem('margin-os:view:v1'); } catch {} }, data);
  const shot = async (name) => { if (process.env.SHOT) { await page.evaluate(() => { document.querySelector('nav.tabs').style.position = 'static'; }); await page.screenshot({ path: path.join(process.env.SHOT, `${name}.png`), fullPage: true }); await page.evaluate(() => { document.querySelector('nav.tabs').style.position = ''; }); } };
  const noScroll = async (label) => { const w = await page.evaluate(() => document.documentElement.scrollWidth); if (w > width) throw new Error(`${label} 橫向捲動 ${w}>${width}`); };
  await page.goto(`http://localhost:${port}/os/`); await page.waitForSelector('.a-mast'); await page.waitForTimeout(800);
  if (!(await page.textContent('.a-alert')).includes('要決定')) throw new Error('提醒沒有「要決定」');
  if ((await page.locator('.a-list li').count()) !== data.events.filter((e) => !/結案/.test(e.stage)).length) throw new Error('活動數不對');
  if (data.birthdays?.length && !process.env.OS_DATA) { const bt = await page.textContent('.a-bday'); if (!bt.includes('測試角色') || !bt.includes('還有 5 天')) throw new Error('生日區不對：' + bt); if (!(await page.textContent('.a-alert')).includes('測試角色')) throw new Error('一週內生日沒進提醒'); }
  await noScroll('總覽'); await shot('os-home');
  await page.locator('.a-list li button').nth(0).click(); await page.waitForSelector('.d-title');
  await noScroll('活動頁');
  const first = data.events.find((e) => e.items.length && /營運|待上架|測試|製作|規格|企劃/.test(e.stage));
  await page.goto(`http://localhost:${port}/os/?n=${first.n}`); await page.waitForSelector('.d-grp'); await noScroll('活動頁'); await shot('os-detail');
  if (first.items.some((i) => i.copy && !i.done)) {
    if (!(await page.locator('[data-copy]').count())) throw new Error('沒有複製按鈕');
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.locator('[data-copyall]').first().click(); await page.waitForTimeout(200);
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    if (!/共通/.test(clip) || !/■/.test(clip)) throw new Error('複製整段內容不對：' + clip.slice(0, 80));
  }
  await page.click('#tabs button[data-view=cal]'); await page.waitForSelector('.cal .wk');
  if ((await page.locator('.ebar').count()) < 1) throw new Error('月曆沒有色條');
  await noScroll('行事曆'); await shot('os-cal');
  await page.click('#tabs button[data-view=board]'); await page.waitForSelector('.bd-sec'); await noScroll('看板'); await shot('os-board');
  if (errors.length) throw new Error(errors.join('\n'));
  await browser.close(); server.close(); console.log('os-page ok');
})().catch((e) => { console.error(e); process.exit(1); });
