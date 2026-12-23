// 不能玩的先講條件（12/22 健檢 E2，湘選做）：
// 骰命封面：居民不到三位先寫條件，可以先看開場或去培育；先看過開場的人湊齊三位後翻開書不再播一次
// 首頁支線卡：還沒打完第 2 章寫條件、按鈕是「看看」，打完才寫「開放了／出發」；今天可以做的事也不列骰命
// 預覽：SHOT=檔名開頭 W=360 THEME=cream
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=Number(process.env.W||360);
const c=await b.newContext({viewport:{width:W,height:800},isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:process.env.SHOT?2:1,serviceWorkers:'block'});const p=await c.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
const key='siang-collector:v1';
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
const setup=async(n,ch2=false)=>{await p.evaluate(({key,n,ch2,theme})=>{const s=JSON.parse(localStorage.getItem(key));s.seenIntro=true;s.tutorial={status:'done'};s.hatched=n;
  s.dex=Object.fromEntries(['001','002','003'].slice(0,n).map(no=>[no,{at:'2026-12-20T00:00:00Z'}]));s.battle={...(s.battle||{}),stages:ch2?{'thunder-king':{clears:1,stars:1,best:100}}:{}};delete s.dice;
  localStorage.setItem(key,JSON.stringify(s));if(theme)localStorage.setItem('siang-collector:theme:v1',theme);location.hash='#home';},{key,n,ch2,theme:process.env.THEME||''});
  await p.reload();await p.waitForFunction(()=>document.body.dataset.view==='home');await quiet();};
const quiet=async()=>{await p.waitForTimeout(900);await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelectorAll('.dfx-stamp').forEach(n=>n.remove());});};
const text=async sel=>(await p.locator(sel).innerText()).replace(/\s+/g,' ');
const wide=()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
const cur=()=>p.evaluate(async()=>{const side=await import('/js/side.js');return side.weeklyNow(side.sideNowMs())?.line?.id;});
// ── 一位居民、沒打過第 2 章 ──
await setup(1);
const unfold=()=>p.evaluate(()=>{const m=document.getElementById('home-events-more');if(!m.hidden&&m.getAttribute('aria-expanded')!=='true')m.click();}); // 12/23 首頁只放一張大卡，其他收在「還有 N 個活動」
const line=await cur();const card=p.locator(`.home-event--pv[data-side-pv="${line}"]`);await card.waitFor({state:'attached'});await unfold();await card.waitFor();
assert.match(await card.innerText(),/打完第 2 章開放/);assert.match(await card.locator('.home-event__go').innerText(),/^看看$/);assert.doesNotMatch(await card.innerText(),/開放了|出發/,'條件沒到不寫出發');
if(process.env.SHOT){await card.scrollIntoViewIfNeeded();await p.waitForTimeout(400);await card.screenshot({path:`${process.env.SHOT}-card.png`});}
await p.locator('#today-strip .today-all').click();await p.waitForTimeout(200);{const t=await p.locator('#today-dialog').innerText();assert.doesNotMatch(t,/翻開《以龍之名》/,'還不能玩就不叫他去玩');if(await p.evaluate(async()=>(await import('/js/dice.js')).storyOpen()))assert.match(t,/看《以龍之名》的開場\s*認識 3 位就能出發/);}await quiet();
await p.evaluate(()=>document.getElementById('open-dice').click());
const storyOpen=await p.evaluate(async()=>(await import('/js/dice.js')).storyOpen());
if(storyOpen){ // 《以龍之名》開放到 12/31 23:59
  assert.match(await text('.dice-panel--start'),/翻開這本書需要 3 位居民 ?你現在有 1 位，再孵出 2 位就能出發/);
  assert.equal(await p.locator('[data-act="start"]').count(),0,'不能玩就沒有「翻開書」');assert.equal(await p.locator('[data-act="opening"]').innerText(),'先看開場');assert.equal(await wide(),false);
  if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-dice.png`});
  await p.click('[data-act="opening"]');await p.waitForSelector('#chapter-epilogue[open]');await p.evaluate(()=>document.getElementById('chapter-epilogue').close());await p.waitForTimeout(150);
  assert.equal(await p.locator('.dice-cover').count(),1,'看完開場回到封面');
  await p.click('[data-act="incubate"]');await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>document.body.dataset.view),'incubate','去培育');
  // 一位都沒有
  await setup(0);await p.evaluate(()=>document.getElementById('open-dice').click());assert.match(await text('.dice-panel--start'),/你身邊還沒有居民，再孵出 3 位/);
  // 湊齊三位：看過開場就直接選同行者
  await setup(3,true);await p.evaluate(()=>document.getElementById('open-dice').click());assert.doesNotMatch(await text('.dice-panel--start'),/需要 3 位居民/);
  await p.click('[data-act="start"]');await p.waitForTimeout(300);assert.equal(await p.locator('#chapter-epilogue[open]').count(),0,'先看過的不再播');assert.match(await p.locator('.dice-head h1').innerText(),/選三位同行者/);
  // 沒看過的第一次翻開還是會播
  await p.evaluate(()=>localStorage.removeItem('siang-collector:dice-opening:v1'));await setup(3,true);await p.evaluate(()=>document.getElementById('open-dice').click());await p.click('[data-act="start"]');await p.waitForSelector('#chapter-epilogue[open]');await p.evaluate(()=>document.getElementById('chapter-epilogue').close());
}
// ── 打完第 2 章 ──
await setup(3,true);const done=p.locator(`.home-event--pv[data-side-pv="${await cur()}"]`);await done.waitFor({state:'attached'});await unfold();await done.waitFor();
assert.match(await done.innerText(),/開放了/);assert.match(await done.locator('.home-event__go').innerText(),/^出發$/);assert.equal(await wide(),false);
assert.deepEqual(errs,[]);await b.close();console.log('entry-needs ok');})().catch(e=>{console.error(e);process.exit(1);});
