// 天氣支線《偷走天空的人》（湘 12/10）：測試服預覽＋天候缺席（封存居民不能出戰、灰階鎖鏈排最前面）＋正式服看不到
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const W=+(process.env.W||390),SHOT=process.env.SHOT;
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:W,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:SHOT?2:1,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack));
// 正式服：12/21 那週輪到天氣
await p.goto('http://127.0.0.1:8000');
const live=await p.evaluate(async()=>{const side=await import('/js/side.js');const t=await import('/js/titles.js');const w=side.weeklyNow(Date.parse('2026-12-22T12:00:00+08:00'));
return {line:w.line.id,planned:w.planned,repeat:w.repeat,preview:side.previewLines(Date.now()).length,shown:side.shownLines().map(l=>l.id),badges:t.BADGE_SERIES}});
assert.deepEqual(live,{line:'weather',planned:'weather',repeat:false,preview:0,shown:['island','animals','weather','friends','daily'],badges:['county','animals','weather','friends','daily']});
// 測試服
await p.addInitScript(()=>{try{localStorage.setItem('siang-test:siang-collector:battle-tab:v1','side')}catch{}});
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(1500);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
await p.evaluate(()=>document.getElementById('open-battle')?.click());await p.waitForTimeout(600);const sec=p.locator('.side-line[data-side-line="weather"]');await sec.waitFor();
assert.match(await sec.textContent(),/偷走天空的人/);assert.match(await sec.textContent(),/天候缺席/);
const head=sec.locator('.fold-head__btn');if((await head.getAttribute('aria-expanded'))==='false')await head.click();
await sec.scrollIntoViewIfNeeded();if(SHOT)await sec.screenshot({path:SHOT+'-line.png'});
await sec.locator('[data-side-stage="wea-1"]').click();await p.waitForTimeout(600);
await p.evaluate(()=>document.querySelectorAll('dialog.epilogue[open]').forEach(d=>d.close())); // 開打前劇場
const first=p.locator('#battle-siangs .errand-siang').first();
assert.equal(await first.getAttribute('data-siang'),'068');assert.equal(await first.isDisabled(),true);assert.match(await first.textContent(),/已封存/);
assert.match(await p.textContent('#battle-gift-hint'),/天候缺席：晴天小湘這一章不能出戰.*午後不落/s);
if(SHOT){await p.evaluate(()=>{document.getElementById('battle-gift-hint').scrollIntoView({block:'start'});});await p.waitForTimeout(300);await p.screenshot({path:SHOT+'-pick.png'});}
const err=await p.evaluate(async()=>{const battle=await import('/js/battle.js');const st=JSON.parse(JSON.stringify(window.__state||{}));return typeof battle.startBattle});
assert.equal(err,'function');
// 第一次打贏的劇場有「解除封存」卡
const beats=await p.evaluate(async()=>{const ep=await import('/js/chapter-epilogue.js');const side=await import('/js/side.js');return side.sealedOf('weather','wea-5')});
assert.equal(beats,'074');
const over=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);assert.equal(over,false);
assert.equal(errs.length,0,errs.join('\n'));console.log('side-weather PASS',W);await b.close();})().catch(e=>{console.error(e);process.exit(1)});
