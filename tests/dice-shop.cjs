// 化石小舖・骰命補給畫面（湘 12/5 選 C）：正式服看不到；測試服買冒險卷／護符／羽毛，背包滿就灰掉，出發時放進背包
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const close=()=>p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok').catch(()=>{});await p.locator('#intro').waitFor({state:'hidden'});await p.waitForTimeout(400);await close();
await p.click('#chip-fossil');await p.click('[data-fossil-tab="shop"]');assert(await p.locator('#shop-dice').isVisible(),'正式服開賣（12/5）');await close();
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(1500);await p.click('#intro-ok').catch(()=>{});await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(()=>{const k='siang-test:siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.fossils=1000;if(s.dice){delete s.dice.supply;delete s.dice.shopBuy;delete s.dice.extra;delete s.dice.run;}localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(1500);await close();
await p.click('#chip-fossil');await p.click('[data-fossil-tab="shop"]');assert(await p.locator('#shop-dice').isVisible());
assert.equal(await p.locator('[data-shop-dice]').count(),3);
if(process.env.SHOT){await p.locator('#shop-dice').scrollIntoViewIfNeeded();await p.locator('#shop-dice').screenshot({path:process.env.SHOT+'-before.png'});}
await p.click('[data-shop-dice="tix"]');await p.waitForTimeout(150);assert.match(await p.locator('#fossil-status').textContent(),/冒險卷/);
for(const id of ['charm','feather','charm']){await p.click(`[data-shop-dice="${id}"]`);await p.waitForTimeout(150);}
assert(await p.locator('[data-shop-dice="feather"]').isDisabled(),'背包滿了');assert.match(await p.locator('[data-shop-dice="feather"]').textContent(),/背包滿了/);
const s=await p.evaluate(()=>JSON.parse(localStorage.getItem('siang-test:siang-collector:v1')));
assert.equal(s.fossils,1000-60-40-60-40);assert.equal(s.dice.extra,1);assert.deepEqual(s.dice.supply,['charm','feather','charm']);
if(process.env.SHOT){await p.locator('#shop-dice').screenshot({path:process.env.SHOT+'-after.png'});}
assert.equal(errs.length,0,errs.join('\n'));console.log('dice shop UI ok');await b.close();})();
