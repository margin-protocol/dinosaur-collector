// node tests/night-ticket-shop.cjs — 化石交換所買夜戰券：500 化石 1 張、最多存 3 張（湘 11/29 選 C）。SHOT=資料夾 會截圖
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
for(const w of (process.env.SHOT?[360,430]:[360])){
const c=await b.newContext({viewport:{width:w,height:820},deviceScaleFactor:process.env.SHOT?2:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000/');await p.click('#intro-ok').catch(()=>{});await p.locator('#intro').waitFor({state:'hidden'});
if(process.env.THEME)await p.evaluate(t=>localStorage.setItem('siang-collector:theme:v1',t),process.env.THEME);
await p.evaluate(()=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=40;s.tutorial=null;s.fossils=1200;localStorage.setItem(k,JSON.stringify(s));});
await p.reload();await p.waitForTimeout(600);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
await p.click('#chip-fossil');await p.waitForSelector('#night-shop-buy');
assert.match(await p.textContent('#night-shop-have'),/1 \/ 3/);
await p.click('#night-shop-buy');await p.waitForTimeout(300);
assert.match(await p.textContent('#night-shop-have'),/2 \/ 3/);assert.match(await p.textContent('#fossil-status'),/夜戰券/);
if(process.env.SHOT){await p.locator('#night-shop').scrollIntoViewIfNeeded();await p.waitForTimeout(200);await p.screenshot({path:`${process.env.SHOT}/shop-${process.env.THEME||'dark'}-${w}.png`});}
let s=await p.evaluate(()=>JSON.parse(localStorage.getItem('siang-collector:v1')));assert.equal(s.fossils,700);assert.equal(s.battle.nightTix,2);
await p.click('#night-shop-buy');await p.waitForTimeout(300);
assert.match(await p.textContent('#night-shop-have'),/3 \/ 3/);assert.equal(await p.locator('#night-shop-buy').isDisabled(),true,'存滿不能買');
s=await p.evaluate(()=>JSON.parse(localStorage.getItem('siang-collector:v1')));assert.equal(s.fossils,200);
const box=await p.evaluate(()=>{const r=document.getElementById('night-shop').getBoundingClientRect();return {w:r.width,sw:document.documentElement.scrollWidth}});assert.ok(box.sw<=w,'不能橫向捲動');
assert.deepEqual(errs,[]);await c.close();}
console.log('night ticket shop: 500 fossils each, max 3 PASS');await b.close();})();
