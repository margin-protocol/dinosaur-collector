// 島嶼不歸檔 12/5 中午自動開放＋首頁預告片卡（湘 11/28）
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:Number(process.env.W||390),height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:process.env.SHOT?2:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(async()=>{const {CHARACTERS}=await import('/js/eggs.js');const ids=Object.keys(CHARACTERS);const k='siang-collector:v1';const s=JSON.parse(localStorage.getItem(k));const at=new Date().toISOString();s.dex=Object.fromEntries(ids.slice(0,30).map(no=>[no,{at}]));localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(500);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
const r=await p.evaluate(async()=>{const side=await import('/js/side.js');const {CHARACTERS}=await import('/js/eggs.js');const before=side.sideOn(),weekly=side.weeklyOn();const real=side.sideNowMs();
side.setSideClock(()=>side.SIDE_OPEN_MS-1);const edge=side.sideOn();side.setSideClock(()=>side.SIDE_OPEN_MS);const at=side.sideOn();side.setSideClock(()=>real);
return {before,weekly,edge,at,has118:'118' in CHARACTERS,has119:'119' in CHARACTERS};});
assert.deepEqual(r,{before:true&&Date.now()>=Date.parse('2026-12-05T04:00:00Z'),weekly:Date.now()>=Date.parse('2026-12-13T16:00:00Z'),edge:false,at:true,has118:Date.now()>=Date.parse('2026-12-05T04:00:00Z'),has119:Date.now()>=Date.parse('2026-12-13T16:00:00Z')});
// 湘 12/14：每週輪替，首頁只留本週那條入口（島嶼下了不放）；還沒打完第 2 章寫條件、按鈕是「看看」，打完才寫「開放了／出發」（12/22 健檢 E2，湘選做）
const cur=await p.evaluate(async()=>{const side=await import('/js/side.js');const w=side.weeklyNow(side.sideNowMs());return{id:w.line.id,name:w.line.name};});
const cards=p.locator('.home-event--pv');const card=p.locator(`.home-event--pv[data-side-pv="${cur.id}"]`);
const quiet=async()=>{await p.waitForTimeout(1200);await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelectorAll('.dfx-stamp').forEach(n=>n.remove());});}; // 公告彈窗（#bc-pop）、完成卡先關掉
const unfold=()=>p.evaluate(()=>{const m=document.getElementById('home-events-more');if(!m.hidden&&m.getAttribute('aria-expanded')!=='true')m.click();}); // 12/23 首頁只放一張大卡，其他收在「還有 N 個活動」
await card.waitFor({state:'attached'});await unfold();await card.waitFor();await quiet();
const ids=await cards.evaluateAll(n=>n.map(x=>x.dataset.sidePv));assert.ok(!ids.includes('island'));assert.equal(ids.filter(x=>x===cur.id).length,1);
assert.ok((await card.textContent()).includes(cur.name));assert.match(await card.textContent(),/打完第 2 章開放.*看看/);assert.doesNotMatch(await card.textContent(),/開放了|出發/);
const over=()=>card.evaluate(el=>el.scrollWidth>el.clientWidth+1||el.getBoundingClientRect().right>innerWidth);assert.equal(await over(),false);
await p.evaluate(()=>{const k='siang-collector:v1';const s=JSON.parse(localStorage.getItem(k));s.battle={...(s.battle||{}),stages:{'thunder-king':{clears:1,stars:1,best:100}}};localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await card.waitFor({state:'attached'});await unfold();await card.waitFor();await quiet();
assert.match(await card.textContent(),/開放了.*出發/);assert.equal(await over(),false);
if(process.env.SHOT){await card.scrollIntoViewIfNeeded();await p.waitForTimeout(400);await card.screenshot({path:process.env.SHOT+'-card.png'});}
await card.click();await p.locator(`.side-line[data-side-line="${cur.id}"]`).waitFor();assert.equal(await p.getAttribute('[data-battle-tab="side"]','aria-selected'),'true');
assert.deepEqual(errs,[]);await b.close();console.log('side-pv ok');})().catch(e=>{console.error(e);process.exit(1);});
