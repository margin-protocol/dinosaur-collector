// 研究筆記一鍵帶入（湘 12/10）：點找到過的配方筆記，兩位自動帶進搭檔位置，「開始組合研究」直接放進研究室；不能調配時說原因
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
for(const width of [360,430]){
const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(async()=>{const {CHARACTERS}=await import('/js/eggs.js');const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));
 const nos=Object.keys(CHARACTERS).filter(n=>n!=='100'&&n!=='011'&&n!=='076'&&n!=='003');s.dex={};nos.forEach(n=>s.dex[n]={at:'2026-11-01'});s.hatched=nos.length;s.tutorial=null;
 s.research={trials:[{members:['002','005'],recipe:'strawberry-cake',kind:'match',at:'2026-11-28'},{members:['006','003'],recipe:'rain-garden',kind:'match',at:'2026-11-20'}]};
 s.errands={...(s.errands||{}),active:[]};s.lab=null;s.lab2=null;
 localStorage.setItem(k,JSON.stringify(s));});
await p.goto('http://127.0.0.1:8000/#research');await p.reload();await p.locator('#research-root').waitFor();await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
const go=()=>p.evaluate(()=>{const g=document.querySelector('[data-preview]'),h=document.querySelector('.research-go-hint');return {label:g.textContent,disabled:g.disabled,hint:h.hidden?'':h.textContent,slots:[...document.querySelectorAll('.research-slot-name')].map(e=>e.textContent)};});
// 沒有其中一位（003 雨傘小湘不在圖鑑）
await p.locator('[data-note="1"]').click();let r=await go();
assert.equal(r.disabled,true);assert.match(r.label,/還沒有/);assert.match(r.hint,/迎接/);
// 找到過：自動帶入兩位，一鍵調配
await p.locator('[data-note="0"]').click();r=await go();
assert.deepEqual(r.slots,['草莓小湘','甜點小湘']);assert.equal(r.disabled,false);assert.match(r.label,/開始調配 \d+ 天/);
assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'no horizontal scroll');
// 換掉一位＝想試新組合，回到一般研究
await p.evaluate(()=>{});
await p.locator('[data-preview]').click();await p.waitForTimeout(300);
const lab=await p.evaluate(()=>JSON.parse(localStorage.getItem('siang-collector:v1')).lab);
assert.equal(lab?.recipe,'strawberry-cake');assert.deepEqual(lab.members,['002','005']);
assert.equal(await p.locator('.research-result').evaluate(d=>d.open),false,'no dialog, brewed directly');
r=await go();assert.deepEqual(r.slots,['搭檔 1','搭檔 2']);
// 調配中
await p.locator('[data-note="0"]').click();r=await go();assert.equal(r.disabled,true);assert.match(r.label,/調配中/);
// 研究室滿（只有一格）：另一組也被擋，提示可以開第二格
await p.evaluate(()=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.research.trials.push({members:['007','010'],recipe:'starry-library',kind:'match',at:'2026-11-29'});localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.locator('#research-root').waitFor();await p.waitForTimeout(400);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
await p.locator('[data-note="2"]').click();r=await go();assert.equal(r.disabled,true);assert.match(r.label,/研究室正在調配別組/);assert.match(r.hint,/第二個研究欄位/);
// 出門中
await p.evaluate(()=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.lab=null;s.errands.active=[{id:'t1',nos:['007'],place:'conv',loot:{energy:1},start:new Date().toISOString(),until:new Date(Date.now()+864e5).toISOString()}];localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.locator('#research-root').waitFor();await p.waitForTimeout(400);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
await p.locator('[data-note="2"]').click();r=await go();assert.equal(r.disabled,true);assert.match(r.label,/出門了/);assert.match(r.hint,/等她回來/);
// 換成別人：照一般研究
await p.locator('[data-slot="1"]').click();await p.locator('.research-partner[data-partner="001"]').click();r=await go();
assert.match(r.label,/開始組合研究/);assert.equal(r.hint,'');
await p.screenshot({path:`/tmp/note-go-${width}.png`});
assert.equal(errs.length,0,errs.join('\n'));await c.close();}
console.log('research-note-go: found note auto-fills partners, one-tap brew, clear blockers PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
