// 世界愛滋日《與你同席》（湘 12/1）：活動期間登入直接收到紅絲帶・小湘；首頁紅絲帶 → 餐桌聽八句話 → 收下信物 → 三句衛教；
// 活動結束後首頁圖示消失、不自動送，但圖鑑 127 可以免費領，也能再坐一次餐桌。
// SHOT=資料夾 會出 A／B／C 三種樣式的截圖（W=360,430）
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const widths=String(process.env.W||'390').split(',').map(Number);const SHOT=process.env.SHOT;
for(const width of widths){
const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'Asia/Taipei',deviceScaleFactor:SHOT?2:1});const p=await c.newPage();await p.addInitScript(()=>{window.__testRibbon=true});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const key='siang-collector:v1';const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const seed=(theme)=>p.evaluate(([k,t])=>{localStorage.setItem('siang-collector:theme:v1',t);const s=JSON.parse(localStorage.getItem(k));s.seenIntro=true;s.dex={'001':{at:'2026-11-10T00:00:00Z'},'005':{at:'2026-11-11T00:00:00Z'}};s.hatched=40;s.tutorial=null;delete s.ribbon;
  s.guide={seen:['battle','errand'],unlocked:['errand','wheel','battle','archive']};localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:residents:v1',JSON.stringify(['001','005']));},[key,theme]);
const fresh=async()=>{await p.reload();await p.waitForTimeout(1500);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});};
if(process.env.DBG){p.on('console',m=>{if(m.text().startsWith('DBG'))console.log(m.text())});await p.addInitScript(()=>{const c=HTMLDialogElement.prototype.close;HTMLDialogElement.prototype.close=function(...a){if(this.id==='reveal')console.log('DBG close reveal '+new Error().stack.split('\n').slice(1,5).join(' | '));return c.apply(this,a)};const sm=HTMLDialogElement.prototype.showModal;HTMLDialogElement.prototype.showModal=function(){console.log('DBG showModal '+this.id+' '+new Error().stack.split('\n').slice(1,4).join(' | '));return sm.apply(this)}});}
await p.clock.setFixedTime(new Date('2026-12-01T10:00:00+08:00'));
await p.goto('http://127.0.0.1:8000');await p.waitForTimeout(500);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.waitForTimeout(2500); // 第一次載入按完 intro 也會送卡：等它存完再改存檔，免得被蓋掉
await seed(process.env.THEME||'sakura');await fresh();
// 1. 活動期間登入：紅絲帶・小湘直接加入收藏，跳相遇畫面
for(let i=0;i<20&&!(await p.locator('#reveal[open]').count());i++){await p.evaluate(()=>document.querySelectorAll('dialog[open]:not(#reveal)').forEach(d=>d.close()));await p.waitForTimeout(500);}
if(process.env.DBG)console.log(await p.evaluate(()=>({open:[...document.querySelectorAll('dialog[open]')].map(d=>d.id),s:JSON.parse(localStorage.getItem('siang-collector:v1')).ribbon,seen:JSON.parse(localStorage.getItem('siang-collector:v1')).seenIntro,d127:!!JSON.parse(localStorage.getItem('siang-collector:v1')).dex['127']})));
await p.locator('#reveal[open]').waitFor({timeout:6000});
assert.match(await p.locator('#reveal-name').textContent(),/紅絲帶・小湘/);
assert.match(await p.locator('#reveal-en').textContent(),/WORLD AIDS DAY/);
let s=await save();assert.ok(s.dex['127'],'card granted');assert.equal(s.dex['127'].from,'ribbon');assert.ok(s.ribbon.card);
await p.evaluate(()=>document.getElementById('reveal').close());await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
// 2. 首頁紅絲帶 → 餐桌
const icon=p.locator('#home-ribbon');assert.ok(await icon.isVisible(),'home ribbon visible during event');assert.ok(await p.locator('#ribbon-badge').isVisible(),'badge until keepsake');
if(SHOT)await p.screenshot({path:`${SHOT}/home-${width}.png`,clip:{x:0,y:0,width,height:520}});
await icon.click();await p.locator('#ribbon-table[open]').waitFor();
assert.equal(await p.locator('#ribbon-seats .ribbon-seat[data-no]').count(),8);
assert.ok(await p.locator('#ribbon-claim').isHidden());
const seats=p.locator('#ribbon-seats .ribbon-seat[data-no]');
for(let i=0;i<3;i++){await seats.nth(i).click();await p.waitForTimeout(120);}
assert.match(await p.locator('#ribbon-say-line').textContent(),/病毒有傳播途徑，擁抱不在其中/);
assert.equal(await p.locator('#ribbon-progress').textContent(),'3 / 8');
const noScroll=()=>p.evaluate(()=>{const d=document.getElementById('ribbon-table');return document.documentElement.scrollWidth<=innerWidth&&d.scrollWidth<=d.clientWidth+1;});
if(SHOT){for(const st of ['a','b','c']){await p.evaluate(st=>{window.__RIBBON_STYLE=st;},st);await seats.nth(2).click();await p.waitForTimeout(250);assert.ok(await noScroll(),`no sideways scroll ${st}`);
  await p.locator('#ribbon-table').screenshot({path:`${SHOT}/table-${st}-${width}.png`});}
  await p.evaluate(()=>{window.__RIBBON_STYLE='a';});}
for(let i=3;i<8;i++){await seats.nth(i).click();await p.waitForTimeout(120);}
assert.equal(await p.locator('#ribbon-progress').textContent(),'8 / 8');
assert.ok(await p.locator('#ribbon-claim').isVisible(),'claim after all 8');
await p.click('#ribbon-claim');await p.waitForTimeout(400);
assert.ok(await p.locator('#ribbon-keepsake').isVisible());assert.equal(await p.locator('#ribbon-facts li').count(),3);
assert.match(await p.locator('#ribbon-facts').textContent(),/U=U/);
s=await save();assert.equal(s.ribbon.read.length,8);assert.ok(s.ribbon.keepsake,'keepsake saved');
assert.ok(await noScroll(),'no sideways scroll after keepsake');
if(SHOT){await p.evaluate(()=>{const d=document.getElementById('ribbon-table');d.scrollTop=d.scrollHeight;});await p.waitForTimeout(200);await p.locator('#ribbon-table').screenshot({path:`${SHOT}/keepsake-${width}.png`});}
// 棲川市劇場《故事牆上的七張紙條》：信物下面的按鈕 → 劇場，翻到第一張紙條
await p.click('#ribbon-theater');await p.locator('#chapter-epilogue[open]').waitFor({timeout:4000});
for(let i=0;i<60&&(await p.locator('.epi__stage').getAttribute('data-kind'))!=='note';i++){await p.locator('.epi__stage').click({position:{x:40,y:200}});await p.waitForTimeout(80);}
assert.equal(await p.locator('.epi__stage').getAttribute('data-kind'),'note');assert.match(await p.locator('.epi__paper-title').textContent(),/徐汀云的紙條/);
if(SHOT){await p.waitForTimeout(500);await p.locator('.epi__stage').screenshot({path:`${SHOT}/theater-note-${width}.png`});}
await p.locator('.epi__stage [data-a="skip"]').click();await p.waitForTimeout(600);
s=await save();assert.ok(s.ribbon.cg,'story-wall CG collected after theater');
await p.evaluate(()=>document.getElementById('chapter-epilogue').close());await p.waitForTimeout(200);
assert.ok(await p.locator('#ribbon-badge').isHidden(),'badge gone');
// 重新整理不會再送一次
await fresh();assert.ok(await p.locator('#reveal[open]').count()===0||!(await p.locator('#reveal-en').textContent()).includes('AIDS'));
// 3. 活動結束後：首頁沒有圖示、不自動送；圖鑑 127 免費領
await p.clock.setFixedTime(new Date('2026-12-20T10:00:00+08:00'));
await seed(process.env.THEME||'sakura');await fresh();await p.waitForTimeout(1500);
assert.ok(await p.locator('#home-ribbon').isHidden(),'icon hidden after event');s=await save();assert.ok(!s.dex['127'],'no auto grant after event');
await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());location.hash='dex';});await p.waitForTimeout(300);
await p.locator('[data-dex-no="127"]').click();await p.locator('#dex-detail[open]').waitFor();
assert.match(await p.locator('#dex-ribbon').textContent(),/免費領取/);assert.match(await p.locator('#dex-detail-how').textContent(),/關懷沒有期限/);
if(SHOT)await p.locator('#dex-detail').screenshot({path:`${SHOT}/dex-locked-${width}.png`});
await p.click('#dex-ribbon');await p.locator('#reveal[open]').waitFor({timeout:4000});
s=await save();assert.ok(s.dex['127'],'claimed from dex');
await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
await p.locator('[data-dex-no="127"]').click();await p.locator('#dex-detail[open]').waitFor();
assert.match(await p.locator('#dex-ribbon').textContent(),/坐上餐桌/);await p.click('#dex-ribbon');await p.locator('#ribbon-table[open]').waitFor();
assert.equal(errs.length,0,errs.join('\n'));await c.close();}
console.log('ribbon-day: login grant during event, table 8 lines → keepsake → facts, dex free claim after event PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
