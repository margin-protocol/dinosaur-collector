// 特別插畫（湘 12/1 選 B）：隱藏羈絆圖鑑最下面，主線打倒 Boss 收藏那章的尾聲插畫，世界愛滋日故事牆看完劇場收藏；點縮圖放大
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const width=Number(process.env.W||390);const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:process.env.SHOT?2:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');await p.waitForTimeout(2500);
await p.evaluate(()=>{const k='siang-collector:v1';const s=JSON.parse(localStorage.getItem(k));s.seenIntro=true;s.dex={'001':{at:'x'},'127':{at:'x',from:'ribbon'}};s.hatched=40;s.tutorial=null;s.guide={seen:['battle','errand'],unlocked:['errand','wheel','battle','archive']};
  s.battle={...(s.battle||{}),stages:{...(s.battle?.stages||{}),'caramel-king':{clears:1,tries:1,firstAt:'2026-11-20T00:00:00Z'}}};s.ribbon={read:[],card:'x',cg:'2026-12-01T10:00:00Z'};localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:theme:v1','sakura');});
await p.reload();await p.waitForTimeout(2500);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await p.evaluate(()=>document.getElementById('open-battle').click());await p.waitForTimeout(800);
// 湘 12/1：特別插畫另外一格，跟羈絆圖鑑分開收合
// 湘 12/1：羈絆合照＋特別插畫移出討伐頁，討伐頁只剩一個入口
assert.equal(await p.locator('#battle-pane .team-bond-card').count(),0,'battle pane stays short');
assert.match(await p.locator('#collection-entry-sum').textContent(),/特別插畫 5 \/ 30/);
if(process.env.SHOT){await p.locator('#open-collection').scrollIntoViewIfNeeded();await p.screenshot({path:`${process.env.SHOT}/collection-entry-${width}.png`});}
await p.click('#open-collection');await p.locator('#collection-dialog[open]').waitFor();
assert.ok(await p.locator('#collection-dialog [data-pane="bond"]').isVisible());assert.ok(await p.locator('#collection-dialog [data-pane="cg"]').isHidden());
if(process.env.SHOT){await p.waitForTimeout(300);await p.screenshot({path:`${process.env.SHOT}/collection-bond-${width}.png`});}
await p.locator('.collection-tab[data-tab="cg"]').click();await p.waitForTimeout(200);
assert.match(await p.locator('.collection-tab[data-tab="cg"]').textContent(),/特別插畫 5\/30/);
const cards=p.locator('#team-bond-atlas .cg-card');assert.equal(await cards.count(),5);
assert.equal(await cards.nth(0).locator('.cg-thumb').count(),4,'chapter 1 unlocked');assert.equal(await cards.nth(1).locator('.cg-thumb').count(),0,'chapter 2 locked');
assert.equal(await cards.nth(4).locator('.cg-thumb').count(),1,'story wall');
await cards.nth(4).scrollIntoViewIfNeeded();await p.waitForFunction(()=>[...document.querySelectorAll('.cg-card .cg-thumb img')].slice(-1)[0].naturalWidth>0,null,{timeout:8000});await p.evaluate(()=>Promise.all([...document.querySelectorAll('.cg-card .cg-thumb img[src]')].map(i=>i.decode().catch(()=>{}))));await p.waitForTimeout(300);if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/cg-atlas-${width}.png`});
await cards.nth(4).locator('.cg-thumb').click();await p.locator('#bond-photo-viewer[open]').waitFor();
assert.match(await p.locator('#bond-photo-viewer img').getAttribute('src'),/ribbon-wall/);
if(process.env.SHOT){await p.waitForTimeout(400);await p.screenshot({path:`${process.env.SHOT}/cg-view-${width}.png`});}
assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'no sideways scroll');
assert.equal(errs.length,0,errs.join('\n'));console.log('cg-gallery: chapter/ribbon illustrations in atlas, locked/unlocked, lightbox PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
