// 頁間居民 2.0（湘 11/25）：改名不動存檔；圖鑑分「創始｜異世」兩層；MO 編號；海棠新娘小湘（存檔 117）顯示 MO-002；聞止水居民檔案與待機台詞
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
for(const width of [360,430]){
const p=await b.newPage({viewport:{width,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
assert.equal(await p.title(),'頁間居民｜Between the Pages');
// 2.0 以前的舊存檔：同一個 key，進度原封不動
await p.evaluate(()=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=30;s.dex={'001':{at:'2026-11-01T00:00:00Z',dup:2},'002':{at:'2026-11-02T00:00:00Z'},'117':{at:'2026-11-25T00:00:00Z'},'MO-001':{at:'2026-11-25T01:00:00Z'}};s.affection={'MO-001':{pts:150,day:'',today:0,home:''}};s.tutorial=null;localStorage.setItem(k,JSON.stringify(s));localStorage.removeItem('siang-collector:dex-world:v1');});
await p.reload();await p.waitForTimeout(400);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
const kept=await p.evaluate(()=>JSON.parse(localStorage.getItem('siang-collector:v1')).dex);
assert.deepEqual(Object.keys(kept).sort(),['001','002','117','MO-001'],'舊存檔的圖鑑沒被清掉');assert.equal(kept['001'].dup,2);
assert.match(await p.textContent('.topbar__brand'),/頁間居民/);
const m=await p.evaluate(async()=>{const e=await import('/js/eggs.js'),r=await import('/js/resident-lines.js');const keys=Object.keys(e.CHARACTERS);
  return {label117:e.noLabel('117'),label001:e.noLabel('001'),labelMo:e.noLabel('MO-001'),w117:e.worldOf(e.CHARACTERS['117']),wMo:e.worldOf(e.CHARACTERS['MO-001']),w001:e.worldOf(e.CHARACTERS['001']),
  moLast:keys.findLastIndex(k=>/^\d/.test(k))<keys.findIndex(k=>!/^\d/.test(k)),same:e.sameOrigin('wen-zhishui').map(c=>c.no),pool:Object.values(e.EGGS).some(g=>g.id!=='mohen'&&g.pool?.['MO-001']),
  lineBride:r.residentLine('MO-001',{residents:['117']},()=>0.1),lineLong:r.residentLine('MO-001',{idleMs:r.LONG_IDLE_MS},()=>0.9),lineMax:r.residentLine('MO-001',{level:5},()=>0.999),none:r.residentLine('001')};});
assert.deepEqual([m.label117,m.label001,m.labelMo],['MO-002','No.001','MO-001']);assert.deepEqual([m.w117,m.wMo,m.w001],['mo','mo','origin']);
assert(m.moLast,'異世排在最後');for(const no of ['CH-001','DI-002','MO-001'])assert(m.same.includes(no),`${no} 和聞止水同源`); // 11/28 棲川往昔 CH-001 是聞止水小時候（同源）；12/1 骰命之書開放，DI-002 遊俠・聞止水也同源；2027/1/1 起 MW-020 霧海攝影師・聞止水（潮汐之下）也同源，日期型開放所以先濾掉
assert(!m.pool,'聞止水只在墨痕蛋（活動卡池）');
assert.match(m.lineBride,/嫁衣|海棠|夫人/);assert.match(m.lineLong,/睡著|守著/);assert.equal(m.lineMax,'「今日不做護衛。做你的妻子。」');assert.equal(m.none,null);
// 圖鑑：預設創始，只列創始居民
await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());location.hash='dex';});await p.waitForTimeout(300);
assert.equal(await p.locator('.dex-realm').count(),3); // 11/28 創始｜原典｜異世
const realmText=await p.locator('.dex-realm[aria-selected="true"]').textContent(),originTotal=Number(realmText.match(/^創始2\/(\d+)$/)?.[1]);assert(originTotal>=115,`創始分頁：${realmText}`); // 創始居民會一直增加，不寫死總數
assert.equal(await p.locator('#dex-worlds').isVisible(),false);assert.equal(await p.locator('[data-dex-no="117"]').count(),0);assert.match(await p.textContent('#dex-count'),new RegExp(`2 / ${originTotal}`));
// 異世 → 墨痕江湖：MO-001、MO-002 照顯示編號排
await p.locator('.dex-realm',{hasText:'異世'}).click();await p.waitForTimeout(200);
assert.equal(await p.locator('.dex-group[aria-selected="true"]').getAttribute('data-dex-group'),'event'); // 12/8 湘選 A：異世分大類，墨痕江湖在「特殊活動」
assert(await p.evaluate(()=>document.getElementById('dex-worlds').scrollWidth<=document.getElementById('dex-worlds').clientWidth),'大類一排放得下不用滑');
{const mo=(await p.locator('.dex__card .dex__no').evaluateAll(es=>es.map(e=>e.firstChild.textContent.trim()))).filter(x=>x.startsWith('MO-')); /* 「特殊活動」裡還有別的活動的居民；12/23 起編號後面還有稀有度，只讀編號 */assert.deepEqual(mo.slice(0,8),['MO-001','MO-002','MO-003','MO-004','MO-005','MO-006','MO-007','MO-008']);assert.deepEqual(mo,[...mo].sort((a,b)=>Number(a.slice(3))-Number(b.slice(3))),'墨痕江湖照顯示編號排（之後還有 MO-009 以後的新居民）');}
{const moCount=await p.locator('.dex__card').count();assert(moCount>=8);for(const mode of ['series','rarity','power']){await p.click(`[data-dex-mode="${mode}"]`);await p.waitForTimeout(100);assert.equal(await p.locator('.dex__card').count(),moCount,`換排序（${mode}）不會多出或少掉居民`);}}
await p.click('[data-dex-mode="all"]');
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'沒有橫向捲動');
// 記得上次選的世界
await p.reload();await p.waitForTimeout(400);await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());location.hash='dex';});await p.waitForTimeout(300);
assert.match(await p.locator('.dex-realm[aria-selected="true"]').textContent(),/^異世2\/\d+$/,'重開還是停在上次選的異世');
// 居民檔案
await p.locator('[data-dex-no="MO-001"]').click();await p.locator('#dex-detail[open]').waitFor();
assert.match(await p.textContent('#dex-detail-no'),/MO-001 · SSR · 異世・墨痕江湖/);
assert(await p.locator('#dex-detail-origin').isVisible());assert.equal(await p.textContent('#dex-origin-world'),'棲川市');assert.equal(await p.textContent('#dex-origin-role'),'紀實攝影師');assert.equal(await p.textContent('#dex-origin-now'),'墨衣護衛');
assert.match(await p.textContent('#dex-detail-intro'),/私事/);
await p.keyboard.press('Escape');await p.locator('[data-dex-no="117"]').click();await p.locator('#dex-detail[open]').waitFor();
assert.match(await p.textContent('#dex-detail-no'),/MO-002 · SSR · 異世・墨痕江湖/);assert(!(await p.locator('#dex-detail-origin').isVisible()),'沒有原典資料就不顯示檔案卡');
assert.deepEqual(errs,[]);await p.close();}
await b.close();console.log('between-pages 2.0: rename keeps save, 創始｜異世 dex, MO-002 label, resident file, idle lines PASS');})().catch(e=>{console.error(e);process.exit(1);});
