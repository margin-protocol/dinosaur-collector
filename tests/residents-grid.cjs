// 入住安排：上面三個位置＋依系列的小格子；出門／討伐中的小湘不能入住；長按出門／討伐選人的小湘會顯示她是誰
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(()=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=8;s.dex={};for(const n of ['001','002','003','004','005','006','007','008','009','010'])s.dex[n]={at:'x'};
 const until=new Date(Date.now()+3600e3).toISOString();s.errands={active:[{id:'e1',place:'park',nos:['004'],at:new Date().toISOString(),until,loot:{energy:1}}],departed:1};
 s.battle={stages:{},active:[{id:'b1',enemy:'mochi',nos:['005'],at:new Date().toISOString(),until,report:{win:true}}]};
 localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:residents:v1',JSON.stringify(['001']));localStorage.setItem('siang-collector:theme:v1','sakura');});
await p.reload();await p.waitForTimeout(500);
await p.locator('#open-residents').click();await p.locator('#residents[open]').waitFor();
// 湘 1/3 選 A：三個位置、兩個設定各收成一小排，三種手機寬度名單都看得到三排以上，字不互相壓到
await p.evaluate(()=>{document.getElementById('residents-wall').hidden=false;});
for(const [w,h] of [[360,740],[390,760],[430,820]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(450);
 assert(await p.locator('#residents-list').evaluate(e=>e.clientHeight)>=400,`${w} 寬的名單太矮`);
 assert(await p.evaluate(()=>[...document.querySelectorAll('.residents-opts .notify-row')].every(r=>{const t=document.createRange();t.selectNodeContents(r.querySelector('b'));return r.offsetHeight<=48&&t.getBoundingClientRect().right<=r.querySelector('button').getBoundingClientRect().left&&r.scrollWidth<=r.clientWidth;})),`${w} 寬的設定擠在一起`);}
await p.setViewportSize({width:390,height:844});
assert.equal(await p.locator('.residents-slot').count(),3);assert.equal(await p.locator('.residents-slot.is-empty').count(),2);
assert(await p.locator('[data-no="004"]').isDisabled(),'出門中不能入住');assert.match(await p.locator('[data-no="004"]').textContent(),/出門中/);
assert(await p.locator('[data-no="005"]').isDisabled(),'討伐中不能入住');assert.match(await p.locator('[data-no="005"]').textContent(),/討伐中/);
await p.locator('[data-no="003"]').click();assert.equal(await p.locator('.residents-slot.is-empty').count(),1);
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
await p.locator('.residents-slot[data-current="003"]').click();assert.equal(await p.locator('.residents-slot.is-empty').count(),2,'點上面的位置讓她休息');
await p.locator('#residents-done').click();
// 長按選人（討伐那邊長按是特訓小卡，看 battle-press-train.cjs；這裡看出門）
await p.click('#home-errand');await p.waitForTimeout(400);
await p.click('.errand-place:has-text("便利商店")');await p.locator('#errand-siangs .errand-siang').first().waitFor();await p.waitForTimeout(700); // 選地點後畫面會平滑捲到選人區，捲動中長按會被取消（刻意的），等捲完再按
const btn=p.locator('#errand-siangs .errand-siang:not([disabled])').first();const no=await btn.getAttribute('data-siang');const bb=await btn.boundingBox();
await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.waitForTimeout(650);
assert.equal(await p.locator('.press-tip').count(),1,'長按出現名字');
const name=await p.evaluate(async n=>(await import('/js/eggs.js')).CHARACTERS[n].name,no);assert.match(await p.locator('.press-tip').textContent(),new RegExp(name));
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT.replace('.png','-press.png')});
await p.mouse.up();await p.waitForTimeout(200);assert.equal(await btn.getAttribute('aria-pressed'),'false','長按不會順便選到她');
await btn.click();assert.equal(await btn.getAttribute('aria-pressed'),'true','一般點一下照常選');
assert.equal(errs.length,0,errs.join('\n'));console.log('residents grid: slots, series tiles, away disabled, slot removal; long-press shows Siang info without selecting PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
