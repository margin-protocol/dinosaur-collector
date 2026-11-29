// 孵化成功後留在培育室（湘 11/29）：第一次相遇才回首頁，之後按完相遇畫面還在培育室
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const key='siang-collector:v1';
(async()=>{const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
for(const width of [360,430]){const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:8000');await p.locator('#intro-ok').click();await p.locator('#intro').waitFor({state:'hidden'});
// 第一次孵化：回首頁
await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.egg.warmth=100;localStorage.setItem(k,JSON.stringify(s));},key);
await p.reload();await p.locator('#enter-incubator').click();await p.locator('#cultivate').click();await p.locator('#hatch-skip').click();await p.locator('#reveal[open]').waitFor();
assert.equal(await p.locator('#reveal-ok').textContent(),'一起回家');await p.locator('#reveal-ok').click();
assert.equal(await p.locator('body').getAttribute('data-view'),'home','第一次相遇回首頁');
// 之後的孵化：留在培育室
for(const dup of [false,true]){
 await p.evaluate(([k,dup])=>{const s=JSON.parse(localStorage.getItem(k));s.seenIntro=true;s.tutorial={done:true};s.egg={id:dup?'origin':'origin',warmth:100,since:new Date().toISOString()};if(!dup)delete s.dex['001'];localStorage.setItem(k,JSON.stringify(s));location.hash='incubate';},[key,dup]);
 await p.reload();await p.waitForTimeout(500);
 if(await p.locator('dialog[open]').count())await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
 await p.locator('#cultivate').click();await p.locator('#hatch-skip').click();await p.locator('#reveal[open]').waitFor();
 assert.equal(await p.locator('#reveal-ok').textContent(),dup?'收下化石':'太好了');
 await p.locator('#reveal-ok').click();
 assert.equal(await p.locator('body').getAttribute('data-view'),'incubate',`孵完${dup?'（重複）':''}要留在培育室`);
 assert(await p.locator('#cultivate').isVisible());
}
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
assert.equal(errors.length,0,errors.join('\n'));console.log(`${width}px: first hatch goes home, later hatches stay in incubator PASS`);await c.close();}
await b.close();})().catch(e=>{console.error(e);process.exit(1);});
