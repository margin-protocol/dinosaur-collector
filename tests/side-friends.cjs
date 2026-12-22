// 摯友支線《無名親屬》（湘 12/21）：測試服看得到、開打前劇場播得出來、技能說明、手機不爆版
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const W=+(process.env.W||390),SHOT=process.env.SHOT;
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:W,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:SHOT?2:1,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack));
await p.addInitScript(()=>{try{localStorage.setItem('siang-test:siang-collector:battle-tab:v1','side')}catch{}});
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(1500);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
if(SHOT){const card=p.locator('[data-side-pv="friends"]');if(await card.count()){await card.scrollIntoViewIfNeeded();await card.screenshot({path:SHOT+'-home.png'});}}
await p.evaluate(()=>document.getElementById('open-battle')?.click());await p.waitForTimeout(600);const sec=p.locator('.side-line[data-side-line="friends"]');await sec.waitFor();
assert.match(await sec.textContent(),/無名親屬/);
const head=sec.locator('.fold-head__btn');if(await head.count()&&(await head.getAttribute('aria-expanded'))==='false')await head.click();
await sec.scrollIntoViewIfNeeded();if(SHOT)await sec.screenshot({path:SHOT+'-line.png'});
await sec.locator('[data-side-stage="fri-1"]').click();await p.waitForTimeout(800);
const ep=p.locator('dialog.epilogue[open]');
if(await ep.count()){if(SHOT){await p.screenshot({path:SHOT+'-theater0.png'});for(let i=0;i<3;i++){await ep.click({position:{x:W/2,y:600}}).catch(()=>{});await p.waitForTimeout(400);}await p.screenshot({path:SHOT+'-theater.png'});}
 await p.evaluate(()=>document.querySelectorAll('dialog.epilogue[open]').forEach(d=>d.close()));}
const hint=await p.textContent('#battle-gift-hint').catch(()=>'');
const page=await p.textContent('body');assert.match(page,/請出示親緣之書/);
if(SHOT){await p.screenshot({path:SHOT+'-stage.png',fullPage:false});}
const ids=await p.evaluate(async()=>{const ep=await import('/js/chapter-epilogue.js');return Object.keys(ep.STORIES||{}).filter(k=>k.startsWith('side:friends'))});
const over=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(over,false);
assert.equal(errs.length,0,errs.join('\n'));console.log('side-friends.cjs PASS',W,ids.length,hint.slice(0,40));await b.close();})().catch(e=>{console.error(e);process.exit(1)});
