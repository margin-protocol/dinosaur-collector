// 廚房一次煮多份（湘 12/6）：maxCook 看最少的食材、cook ×N 扣料與計數、食材不夠擋下；UI 份數選擇（只能煮 1 份時不出現）、開煮 ×N
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const key='siang-collector:v1';
const c=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');await p.locator('#intro-ok').click();await p.locator('#intro').waitFor({state:'hidden'});
const r=await p.evaluate(async()=>{
  const k=await import('/js/kitchen.js');
  const s={dex:{},affection:{}};k.ensureKitchen(s);s.kitchen.ingredients={strawberry:7,milk:3,caramel:1};
  const max=[k.maxCook(s,['strawberry','milk']),k.maxCook(s,['strawberry','milk','caramel']),k.maxCook(s,['strawberry','pudding']),k.maxCook(s,['milk'])];
  const tooMany=k.cook(s,['strawberry','milk'],new Date(),4);
  const ok=k.cook(s,['strawberry','milk'],new Date(),3);
  const one=k.cook(s,['strawberry','caramel']);
  return {max,tooMany,ok:[ok.times,ok.first,ok.dish.name],one:one.times,ing:s.kitchen.ingredients,meals:s.kitchen.meals,cooked:s.kitchen.cooked,made:s.kitchen.made};
});
assert.deepEqual(r.max,[3,1,0,0]);assert.match(r.tooMany,/不夠煮 4 份/);
assert.deepEqual(r.ok,[3,true,'草莓牛奶']);assert.equal(r.one,1);
assert.deepEqual(r.ing,{strawberry:3});assert.deepEqual(r.meals,{'milk+strawberry':3,'caramel+strawberry':1});
assert.equal(r.cooked,4);assert.equal(r.made['milk+strawberry'],3);
// UI
await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.hatched=5;s.dex['001']={at:'x'};s.guide={seen:['battle','errand','kitchen'],unlocked:['errand','wheel','battle','archive']};s.kitchen={ingredients:{strawberry:5,milk:2,caramel:1}};localStorage.setItem(k,JSON.stringify(s));},key);
await p.reload();await p.waitForTimeout(600);
await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
await p.evaluate(()=>document.getElementById('open-errands').click());await p.locator('#errand-dialog[open]').waitFor();
await p.locator('#tab-kitchen').click();
await p.locator('[data-ing="strawberry"]').click();await p.locator('[data-ing="caramel"]').click();
assert.equal(await p.locator('#kitchen-qty').isVisible(),false,'only 1 possible → hidden');
assert.equal((await p.locator('#kitchen-cook').textContent()).trim(),'開煮！');
await p.locator('[data-ing="caramel"]').click();await p.locator('[data-ing="milk"]').click();
assert.equal(await p.locator('#kitchen-qty').isVisible(),true);
await p.locator('.kitchen-qty__step').nth(1).click();
assert.equal(await p.locator('.kitchen-qty__step').nth(1).isDisabled(),true,'capped at 2');
assert.equal((await p.locator('#kitchen-cook').textContent()).trim(),'開煮 ×2');
for(const w of [360,430]){await p.setViewportSize({width:w,height:780});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no overflow '+w);}
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
await p.locator('#kitchen-cook').click();await p.waitForTimeout(300);
assert.match(await p.locator('#kitchen-status').textContent(),/草莓牛奶 × 2/);
const s=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
assert.deepEqual(s.kitchen.ingredients,{strawberry:3,caramel:1});assert.equal(s.kitchen.meals['milk+strawberry'],2);
assert.equal((await p.locator('#kitchen-cook').textContent()).trim(),'開煮！');
assert.equal(errs.length,0,errs.join('\n'));
console.log('kitchen-batch: maxCook, cook ×N, not-enough guard, UI qty stepper + 開煮 ×N PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
