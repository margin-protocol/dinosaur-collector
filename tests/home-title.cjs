// 首頁稱號（湘 11/29 選 A）：「書頁之間」旁的小膠囊顯示戴著的稱號，點一下打開稱號櫃，換了首頁跟著變；沒稱號的新玩家不顯示
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const width=Number(process.env.W||390);
const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:process.env.SHOT?2:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const key='siang-collector:v1';const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const fresh=async()=>{await p.reload();await p.waitForTimeout(1500);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await p.waitForTimeout(300);};
await p.goto('http://127.0.0.1:8000');if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});await p.waitForTimeout(400);
// 新玩家：沒有任何稱號 → 不顯示
await fresh();assert.ok(await p.locator('#home-title').isHidden(),'hidden for brand-new player');
await p.evaluate(([k,t])=>{if(t)localStorage.setItem('siang-collector:theme:v1',t);const s=JSON.parse(localStorage.getItem(k));s.dex={'001':{at:'2026-11-10T00:00:00Z'},'005':{at:'2026-11-11T00:00:00Z'},'012':{at:'2026-11-12T00:00:00Z'}};s.hatched=40;s.tutorial=null;
  s.guide={seen:['battle','errand'],unlocked:['errand','wheel','battle','archive']};s.achievements={...(s.achievements||{}),claimed:['hatch-1','hatch-10','hatch-30']};s.title={worn:'ach:hatch-10',got:[]};localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:residents:v1',JSON.stringify(['001','005','012']));},[key,process.env.THEME||'']);
await fresh();
const chip=p.locator('#home-title');assert.ok(await chip.isVisible(),'visible');assert.match(await chip.textContent(),/熟練的飼養員/);
// 跟標題同一列、不超出畫面
const [h,r]=await Promise.all([p.locator('.home-heading h1').boundingBox(),chip.boundingBox()]);
assert.ok(r.x+r.width<=width-8,'inside viewport');
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-${process.env.THEME||'default'}-${width}.png`,clip:{x:0,y:0,width,height:420}});
await chip.click();await p.locator('#title-sheet[open]').waitFor({timeout:3000});
await p.locator('#title-sheet .title-row',{hasText:'孵化室常客'}).click();await p.waitForTimeout(500);
assert.equal((await save()).title.worn,'ach:hatch-30');
await p.evaluate(()=>document.getElementById('title-sheet')?.close());await p.waitForTimeout(200);
assert.match(await chip.textContent(),/孵化室常客/,'home chip updates after swapping');
// 拿下稱號 → 虛線「戴稱號」
await chip.click();await p.locator('#title-sheet .title-row',{hasText:'孵化室常客'}).click();await p.waitForTimeout(500);
await p.evaluate(()=>document.getElementById('title-sheet')?.close());
assert.match(await chip.textContent(),/戴稱號/);assert.ok(await chip.evaluate(e=>e.classList.contains('is-empty')));
// 最長的稱號在小螢幕也不撐破
await p.evaluate(()=>{const c=document.getElementById('home-title');c.lastChild.textContent='江湖怎麼都是你的傳聞？';});
assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'no horizontal scroll');
assert.equal(errs.length,0,errs.join('\n'));console.log('home-title: shows worn title by heading, tap opens cabinet, swap/remove updates, hidden for new players PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
