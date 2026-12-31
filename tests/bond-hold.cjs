// 按住首頁 ♡ 連續摸摸（湘 12/31）：加滿 → 換下一批 → 再加滿，放手就停；每日上限照舊、升級太多收成一張；
// 單點照舊只摸這三位；「滿了自動換人」關著按住也不換；沒人可摸自己停。
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:Number(process.env.W||390),height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:process.env.SHOT?2:1});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const key='siang-collector:v1',RK='siang-collector:residents:v1',AK='siang-collector:auto-swap:v1';
const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),room=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),RK);
const shot=async n=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-${n}.png`});};
const closeAll=async()=>{await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await p.waitForTimeout(400);};
const intro=async()=>{if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});};
const setup=async(count,swap)=>{await p.evaluate(async([k,rk,ak,count,swap])=>{const{CHARACTERS}=await import('/js/eggs.js');const s=JSON.parse(localStorage.getItem(k));s.dex={};
  for(const no of ['001','005','012',...Object.keys(CHARACTERS).filter(n=>/^0[2-5]\d$/.test(n))].slice(0,count))s.dex[no]={at:'2026-11-10T00:00:00Z'};
  s.hatched=count;s.tutorial=null;s.affection={};s.guide={seen:['battle','errand'],unlocked:['errand','wheel','battle','archive']};
  localStorage.setItem(k,JSON.stringify(s));localStorage.setItem(rk,JSON.stringify(['001','005','012']));localStorage.setItem(ak,swap?'1':'0');},[key,RK,AK,count,swap]);
  await p.reload();await p.waitForTimeout(1500);await intro();await closeAll();await p.locator('#bond-all').waitFor();};
const press=async()=>{const r=await p.locator('#bond-all').boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();};
const filled=s=>Object.values(s.affection).filter(a=>a.today===15).length;
await p.goto('http://127.0.0.1:8000');await intro();await p.waitForTimeout(400);
// 按住：連續換好幾批，按鈕一直在，視窗不會跳出來擋
await setup(33,true);
await press();await p.waitForFunction(k=>Object.values(JSON.parse(localStorage.getItem(k)).affection).filter(a=>a.today===15).length>=12,key,{timeout:15000});
assert.ok(await p.locator('#bond-all.is-holding').isVisible(),'button stays while holding');
assert.equal(await p.locator('dialog[open]').count(),0,'no popup while holding');
await shot('holding');
await p.mouse.up();
await p.locator('#bond-up[open]').waitFor({timeout:5000});
const s1=await save();const n=filled(s1);
assert.ok(n>=12&&n<33,`stopped on release (${n})`);
assert.ok(Object.values(s1.affection).every(a=>(a.today||0)<=15),'daily cap kept');
assert.match(await p.textContent('#bond-up-title'),/位居民好感升級了/);await p.waitForTimeout(400);await shot('levelup');
await p.click('#bond-up-ok');await p.waitForTimeout(2600);
assert.equal(filled(await save()),n,'nothing more after release');
assert.equal(await p.locator('dialog[open]').count(),0,'one summary only');
assert.ok(await p.locator('#bond-all').isVisible(),'next batch is ready after release');
// 按到底：大家都滿了自己停，按鈕收起來
await press();await p.waitForFunction(k=>Object.values(JSON.parse(localStorage.getItem(k)).affection).filter(a=>a.today===15).length===33,key,{timeout:30000});
await p.waitForFunction(()=>!document.querySelector('#bond-all.is-holding'),null,{timeout:5000});
assert.match(await p.textContent('#toast'),/都摸過了/);assert.ok(await p.locator('#bond-all').isHidden(),'hides when nobody left');await shot('done');
await p.mouse.up();
// 單點：只摸這三位
await setup(12,true);await p.evaluate(()=>localStorage.removeItem('siang-collector:bond-hold-hint:v1'));
await p.click('#bond-all');await p.waitForFunction(()=>/按住 ♡/.test(document.getElementById('toast').textContent));await p.waitForTimeout(500);
assert.equal(filled(await save()),3,'tap fills current residents only');await shot('tap');
// 開關關著：按住也不換人
await setup(12,false);await press();await p.waitForTimeout(2500);await p.mouse.up();
assert.equal(filled(await save()),3,'switch off → current residents only');assert.deepEqual(await room(),['001','005','012']);
assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'no horizontal scroll');
assert.equal(errs.length,0,errs.join('\n'));console.log('bond-hold: hold keeps filling and swapping, stops on release, one summary, tap unchanged, switch respected PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
