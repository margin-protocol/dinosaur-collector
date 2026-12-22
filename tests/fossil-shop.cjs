// 化石小舖畫面（湘 11/29 選 B：交換所分頁）：正式服看不到；測試服可以試穿主題、關掉換回、買下會記住、送花束、買食材
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const close=()=>p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});
// 正式服（11/29 晚上開）：有分頁；島嶼不歸檔 12/5、以龍之名跟骰命之書 12/1 一起開
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok').catch(()=>{});await p.locator('#intro').waitFor({state:'hidden'});await p.waitForTimeout(400);await close();
await p.click('#chip-fossil');assert(await p.locator('#fossil-tabs').isVisible(),'正式服也有分頁');await p.click('[data-fossil-tab="shop"]');
const prodThemes=await p.locator('[data-shop-theme]').evaluateAll(l=>l.map(b=>b.dataset.shopTheme));for(const id of ['amber','seasalt','yozakura','island','dragon','tingyun'])assert(prodThemes.includes(id),id+' 正式服已開');for(const id of ['mistharbor','seawindow'])assert(!prodThemes.includes(id),id+' 潮汐之下主題等湘說上');
await p.evaluate(()=>document.getElementById('open-themes').click());await p.waitForTimeout(200);assert(await p.locator('#theme-choices [data-palette="seawindow"]').isHidden(),'主題配色也先藏起來');assert(await p.locator('#theme-choices [data-palette="amber"]').isVisible());await close();
// 測試服
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(1500);await p.click('#intro-ok').catch(()=>{});await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(()=>{const k='siang-test:siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.affection['001'].pts=20;s.fossils=1000;delete s.shop;localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-test:siang-collector:theme:v1','lilac');});
await p.reload();await p.waitForTimeout(1500);await close();
await p.click('#chip-fossil');assert(await p.locator('#fossil-tabs').isVisible());
assert(await p.locator('#candy-jar').isHidden(),'換蛋頁不顯示糖罐');
await p.click('[data-fossil-tab="candy"]');assert(await p.locator('#candy-jar').isVisible());assert(await p.locator('#fossil-offers').isHidden());
await p.click('[data-fossil-tab="shop"]');assert(await p.locator('#fossil-shop').isVisible());{const ids=await p.locator('[data-shop-theme]').evaluateAll(l=>l.map(b=>b.dataset.shopTheme));for(const id of ['mistharbor','seawindow','bureau'])assert(ids.includes(id),'測試服看得到 '+id);}
// 試穿：整個畫面換色，關掉交換所換回
await p.click('[data-shop-theme="seasalt"]');assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'seasalt');assert(await p.locator('#shop-tryon').isVisible());
await p.click('#shop-tryon-cancel');assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'lilac','不要了換回');
await p.click('[data-shop-theme="amber"]');await p.click('#close-fossil');await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'lilac','關掉換回');
// 買下
await p.click('#chip-fossil');await p.click('[data-shop-theme="amber"]');await p.click('#shop-tryon-buy');await p.waitForTimeout(200);
assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'amber');assert.match(await p.locator('#fossil-status').textContent(),/琥珀書房/);
await p.click('#close-fossil');await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>document.documentElement.dataset.theme),'amber','買下的不會被換回');
const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('siang-test:siang-collector:v1')));assert.deepEqual(saved.shop.themes,['amber']);assert.equal(saved.fossils,800);
// 主題配色視窗裡可以選
await p.evaluate(()=>document.getElementById('open-themes').click());await p.waitForTimeout(200);
assert.equal(await p.locator('#theme-choices [data-palette="amber"]').getAttribute('aria-disabled'),'false');assert.equal(await p.locator('#theme-choices [data-palette="yozakura"]').getAttribute('aria-disabled'),'true');await close();
// 小花束
await p.click('#chip-fossil');await p.click('#shop-bouquet');await p.locator('[data-bouquet="001"]').click();await p.waitForTimeout(200);
assert.match(await p.locator('#fossil-status').textContent(),/好感 \+5/);assert(await p.locator('[data-bouquet="001"]').isDisabled(),'今天送過了');
assert(await p.locator('[data-bouquet="002"]').isDisabled(),'滿級不能送');
// 今日食材
const ing=await p.locator('[data-shop-ing]').first().getAttribute('data-shop-ing');
for(let n=0;n<5;n++){await p.locator(`[data-shop-ing="${ing}"]`).click();await p.waitForTimeout(80);}
assert(await p.locator(`[data-shop-ing="${ing}"]`).isDisabled(),'5 份買完');
const s2=await p.evaluate(()=>JSON.parse(localStorage.getItem('siang-test:siang-collector:v1')));assert.equal(s2.fossils,800-10-20);
assert.equal(errs.length,0,errs.join('\n'));console.log('fossil shop UI: prod open w/o side themes, tabs, try-on reverts, buy persists, bouquet, ingredients PASS');await b.close();})();
