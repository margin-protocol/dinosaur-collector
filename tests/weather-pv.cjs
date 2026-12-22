// 天氣支線宣傳片（湘 12/15）：首頁天氣入口卡開放前「看預告」播 weather-pv.mp4；支線卡「▶ 宣傳影片」開放前不寫「已經開放」
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:Number(process.env.W||390),height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:process.env.SHOT?2:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{try{localStorage.setItem('siang-test:siang-collector:battle-tab:v1','side')}catch{}});
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(1500);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
const open=await p.evaluate(async()=>{const side=await import('/js/side.js');return side.sideNowMs()>=side.WEEKLY_ANCHOR+7*24*3600e3});
const card=p.locator('.home-event--pv[data-side-pv="weather"]');await card.waitFor({state:'attached'});await p.evaluate(()=>{const m=document.getElementById('home-events-more');if(!m.hidden&&m.getAttribute('aria-expanded')!=='true')m.click();});await card.waitFor();await p.waitForTimeout(1200);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
const over=await card.evaluate(el=>el.scrollWidth>el.clientWidth+1||el.getBoundingClientRect().right>innerWidth);assert.equal(over,false);
if(!open){assert.match(await card.textContent(),/偷走天空的人.*看預告/);
 if(process.env.SHOT){await card.scrollIntoViewIfNeeded();await card.screenshot({path:process.env.SHOT+'-card.png'});}
 await card.click();await p.locator('#side-pv[open]').waitFor();assert.match(await p.getAttribute('#side-pv video','src'),/weather-pv\.mp4$/);
 assert.match(await p.textContent('#side-pv .side-pv__note'),/偷走天空的人・12\/21/);
 if(process.env.SHOT){await p.waitForTimeout(800);await p.screenshot({path:process.env.SHOT+'-video.png'});}
 await p.click('#side-pv .close-button');await p.waitForTimeout(150);
 await p.evaluate(()=>document.getElementById('open-battle')?.click());await p.waitForTimeout(600);
 const pv=p.locator('.side-line[data-side-line="weather"] .side-line__pv');await pv.waitFor();await pv.click();await p.locator('#side-pv[open]').waitFor();
 assert.doesNotMatch(await p.textContent('#side-pv .side-pv__note'),/已經開放/);}
const r=await p.request.head('http://127.0.0.1:8000/assets/video/weather-pv.mp4');assert.equal(r.status(),200);
assert.deepEqual(errs,[]);await b.close();console.log('weather-pv ok');})().catch(e=>{console.error(e);process.exit(1);});
