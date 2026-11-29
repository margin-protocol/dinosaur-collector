// 首頁一頁看完（湘 11/29 選 A＋B）：手機一個螢幕放得下、活動卡輪播（可滑、圓點跟著）、右側欄廚房直達小湘廚房
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
for(const [W,H] of [[393,852],[430,932]]){
const ctx=await b.newContext({viewport:{width:W,height:H},isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'Asia/Taipei'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-11-29T20:00:00+08:00')});
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');
await p.evaluate(()=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=30;s.dex={'044':{at:'x'},'125':{at:'x'}};s.guide={...(s.guide||{}),unlocked:['errand','wheel','battle','archive']};if(s.tutorial)s.tutorial.status='complete';localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:residents:v1',JSON.stringify(['044','125']));});
await p.reload();await p.waitForTimeout(1200);await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.getElementById('bc-pop')?.remove();});
const m=await p.evaluate(()=>({h:document.documentElement.scrollHeight,ih:innerHeight,sw:document.documentElement.scrollWidth,cards:document.querySelectorAll('#home-events-track .home-event').length,dots:document.querySelectorAll('#home-events-dots i').length,box:!document.getElementById('home-events').hidden}));
assert.ok(m.h<=m.ih+1,`${W}: 首頁一個螢幕放得下 (${m.h} > ${m.ih})`);assert.ok(m.sw<=W,'沒有橫向捲動');
assert.ok(m.box&&m.cards>=1&&m.dots===m.cards,'活動卡在輪播裡、圓點數一樣');
if(m.cards>1){await p.evaluate(()=>{const t=document.getElementById('home-events-track');t.scrollLeft=t.clientWidth;});await p.waitForTimeout(200);
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('#home-events-dots i')].findIndex(d=>d.classList.contains('on'))),1,'滑到第二張圓點跟著');}
assert.ok(await p.evaluate(()=>{const r=document.querySelector('.home-actions').getBoundingClientRect(),f=document.querySelector('.game-footer').getBoundingClientRect();return f.top>=r.bottom;}),'頁尾不蓋住培育');
assert.ok(await p.locator('#home-kitchen').isVisible(),'右側欄有廚房');
await p.click('#home-kitchen');await p.waitForTimeout(300);
assert.equal(await p.textContent('#errand-title'),'小湘廚房');assert.ok(await p.locator('#kitchen-pane').isVisible());
assert.deepEqual(errs,[]);await ctx.close();}
// 還沒解鎖討伐：首頁沒有廚房
{const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');
 assert.ok(await p.locator('#home-kitchen').isHidden(),'新玩家看不到廚房');await ctx.close();}
console.log('home-one-screen: fits one screen, event carousel, side kitchen PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
