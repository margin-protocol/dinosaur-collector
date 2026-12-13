// 島嶼不歸檔 12/5 中午自動開放＋首頁預告片卡（湘 11/28）
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:Number(process.env.W||390),height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:process.env.SHOT?2:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');
await p.evaluate(async()=>{const {CHARACTERS}=await import('/js/eggs.js');const ids=Object.keys(CHARACTERS);const k='siang-collector:v1';const s=JSON.parse(localStorage.getItem(k));const at=new Date().toISOString();s.dex=Object.fromEntries(ids.slice(0,30).map(no=>[no,{at}]));localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(500);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');
const r=await p.evaluate(async()=>{const side=await import('/js/side.js');const {CHARACTERS}=await import('/js/eggs.js');const before=side.sideOn(),weekly=side.weeklyOn();const real=side.sideNowMs();
side.setSideClock(()=>side.SIDE_OPEN_MS-1);const edge=side.sideOn();side.setSideClock(()=>side.SIDE_OPEN_MS);const at=side.sideOn();side.setSideClock(()=>real);
return {before,weekly,edge,at,has118:'118' in CHARACTERS,has119:'119' in CHARACTERS};});
assert.deepEqual(r,{before:true&&Date.now()>=Date.parse('2026-12-05T04:00:00Z'),weekly:Date.now()>=Date.parse('2026-12-13T16:00:00Z'),edge:false,at:true,has118:Date.now()>=Date.parse('2026-12-05T04:00:00Z'),has119:Date.now()>=Date.parse('2026-12-13T16:00:00Z')});
const cards=p.locator('.home-event--pv');const card=p.locator('.home-event--pv[data-side-pv="animals"]');await card.waitFor();await p.waitForTimeout(1200);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())); // 公告彈窗（#bc-pop）先關掉
// 湘 12/9 萬物 12/9 起預告、12/14 開放後變入口再留一週；湘 12/14：島嶼首頁入口拿掉（天氣 12/14 起掛「即將開放」）
const ids=await cards.evaluateAll(n=>n.map(x=>x.dataset.sidePv));assert.ok(!ids.includes('island'));assert.equal(ids.filter(x=>x!=='weather')[0],'animals');
const aniOpen=Date.now()>=Date.parse('2026-12-13T16:00:00Z');
assert.match(await card.textContent(),/萬物不標價/);assert.match(await card.textContent(),aniOpen?/開放了.*出發/:/12\/14（一）00:00 開放.*看預告/);
const over=await card.evaluate(el=>el.scrollWidth>el.clientWidth+1||el.getBoundingClientRect().right>innerWidth);assert.equal(over,false);
if(process.env.SHOT){await p.waitForTimeout(4000);await p.evaluate(()=>document.querySelectorAll('[class*=done-fx],[class^=dfx]').forEach(n=>n.remove()));await card.scrollIntoViewIfNeeded();const a=await cards.first().boundingBox(),z=await cards.last().boundingBox();await p.screenshot({path:process.env.SHOT+'-card.png',clip:{x:0,y:a.y-8,width:a.x*2+a.width,height:z.y+z.height-a.y+16}});}
if(!aniOpen){await card.click();await p.locator('#side-pv[open]').waitFor();assert.match(await p.getAttribute('#side-pv video','src'),/animals-pv\.mp4$/);
assert.match(await p.textContent('#side-pv .side-pv__note'),/萬物不標價・12\/14/);
await p.waitForTimeout(800);if(process.env.SHOT) await p.screenshot({path:process.env.SHOT+'-video.png'});
await p.click('#side-pv .close-button');await p.waitForTimeout(150);assert.equal(await p.locator('#side-pv[open]').count(),0);
assert.equal(await p.evaluate(()=>document.querySelector('#side-pv video').paused),true);
}
if(aniOpen){await card.click();await p.locator('.side-line[data-side-line="animals"]').waitFor();}if(aniOpen)assert.equal(await p.getAttribute('[data-battle-tab="side"]','aria-selected'),'true');
assert.deepEqual(errs,[]);await b.close();console.log('side-pv ok');})().catch(e=>{console.error(e);process.exit(1);});
