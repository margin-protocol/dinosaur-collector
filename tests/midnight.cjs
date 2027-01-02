// 開著遊戲過了午夜、畫面還是昨天的：按下去不能變成今天同一格的東西（湘 12/24 在廚房點菜單抓到的那一類；點菜單本身在 kitchen-orders.cjs，數獨在 audit-p1p2.cjs）
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const URL='http://127.0.0.1:8000/',KEY='siang-collector:v1',TEAM=['001','002','003'];
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});const errs=[];
async function game(at){ // at＝用假時鐘，從這個時間開始（之後 p.clock.runFor 往後跑，計時器也會跟著跑）
  const ctx=await b.newContext({viewport:{width:390,height:800},isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Asia/Taipei',locale:'zh-TW',reducedMotion:'reduce'});
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));if(at)await p.clock.install({time:new Date(at)});await p.goto(URL);if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');await p.waitForFunction(()=>globalThis.__siangBooted);
  await p.evaluate(async([k,team])=>{const {BASE_INGREDIENTS}=await import('/js/kitchen.js');const s=JSON.parse(localStorage.getItem(k));const at='2026-11-01T00:00:00Z';s.seenIntro=true;s.energy=100;s.hatched=9;s.tutorial={version:1,status:'done'};s.dex=Object.fromEntries(['001','002','003','004','005','006'].map(n=>[n,{at,dup:0}]));
    s.kitchen={ingredients:Object.fromEntries(BASE_INGREDIENTS.map(i=>[i.id,9])),meals:{},known:{},tasted:{},buffs:{},cooked:3};delete s.wishes;localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:residents:v1',JSON.stringify(team));},[KEY,TEAM]);
  await p.reload();await p.waitForFunction(()=>globalThis.__siangBooted);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
  const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY);
  const nextDay=()=>p.evaluate(()=>{const R=Date,off=864e5;globalThis.Date=new Proxy(R,{construct:(T,a,N)=>Reflect.construct(T,a.length?a:[R.now()+off],N),get:(T,x)=>x==='now'?()=>R.now()+off:Reflect.get(T,x)});});
  const back=()=>p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange'))); // 切回遊戲
  const toast=re=>p.waitForFunction(x=>new RegExp(x).test(document.querySelector('#toast').textContent),re);
  return {p,read,nextDay,back,toast,done:()=>ctx.close()};
}
// 今日願望「換一個」：昨天那一頁按下去，今天的願望和今天那一次都還在
async function wish(){const {p,read,nextDay,toast,done}=await game();await p.evaluate(()=>{location.hash='wish';});const swap=p.locator('.mission:not([hidden]) .mission-swap');await swap.waitFor();
  const a=(await read()).wishes;await nextDay();await swap.click();await toast('新的一天開始了');const c=(await read()).wishes;assert.notEqual(c.date,a.date);assert(!c.swapped,'今天那一次沒有被用掉');
  const ids=await p.evaluate(async d=>(await import('/js/wishes.js')).wishesFor(d).map(w=>w.id),c.date);assert.deepEqual(c.ids,ids,'今天的願望沒有被換掉');
  await p.waitForFunction(ids=>[...document.querySelectorAll('.mission')].map(x=>x.dataset.wish).join()===ids.join(),ids);await swap.click();await toast('換好了');assert.equal((await read()).wishes.swapped,true,'今天的照樣可以換');await done();}
// 野外巡邏：選好小怪以後過了午夜，隊伍不出發、寫清楚為什麼，回列表就是今天的名單
async function wild(){const {p,read,nextDay,done}=await game();await p.evaluate(()=>document.getElementById('open-battle').click());await p.locator('#battle-pane:not([hidden])').waitFor();
  const cards=()=>p.evaluate(()=>[...document.querySelectorAll('.battle-wild .battle-stage-card')].map(x=>x.innerText).join('|'));const old=await cards();await p.evaluate(()=>document.querySelector('.battle-wild .battle-stage-card').click());
  await p.locator('#battle-siangs [data-siang="001"]').click();const a=await read();await nextDay();await p.locator('#battle-go').click();await p.locator('#battle-status',{hasText:'過了午夜，野生小怪換了一批。隊伍還沒出發'}).waitFor();
  const c=await read();assert.notEqual(c.battle.wild.date,a.battle.wild.date);assert.equal(c.battle.active.length,0,'隊伍沒有出發');assert.equal(c.energy,a.energy);
  await p.locator('#battle-back').click();assert(await p.locator('#battle-map').isVisible());assert.notEqual(await cards(),old);await done();}
// 願望書第一次打開才畫。跨日要先換好存檔，打開時三個願望也都要跟上。
async function checkNewWishes(p,read,before){
  const today=(await read()).wishes.ids;
  assert.notDeepEqual(today,before);
  await p.click('#close-errands');
  await p.click('#home-wishes');
  await p.waitForFunction(ids=>[...document.querySelectorAll('.mission')].map(x=>x.dataset.wish).join()===ids.join(),today);
}
// 切回遊戲（隔天早上拿起手機）：廚房開著，點菜單馬上換成今天的；首頁的願望書也換
async function morning(){const {p,read,nextDay,back,done}=await game();const wishes=(await read()).wishes.ids;
  await p.evaluate(()=>document.getElementById('open-kitchen').click());await p.locator('#kitchen-orders .order').first().waitFor();const one=(await read()).kitchen.orders,old=await p.locator('#kitchen-orders').innerText();
  await nextDay();await back();await p.waitForFunction(x=>document.querySelector('#kitchen-orders').innerText!==x,old);const two=(await read()).kitchen.orders;assert.notEqual(two.day,one.day);
  assert(!two.list.some(o=>one.list.some(x=>x.no===o.no)));await checkNewWishes(p,read,wishes);await done();}
// 一直停在廚房沒動：過了午夜，點菜單和首頁的願望書自己換成今天的（每 30 秒看一次）
async function stay(){const {p,read,done}=await game('2026-12-23T23:58:30+08:00');const wishes=(await read()).wishes.ids;
  await p.evaluate(()=>document.getElementById('open-kitchen').click());await p.locator('#kitchen-orders .order').first().waitFor();const one=(await read()).kitchen.orders,old=await p.locator('#kitchen-orders').innerText();assert.equal(one.day,'2026-12-23');
  await p.clock.runFor(30e3);await p.waitForTimeout(200);assert.equal(await p.locator('#kitchen-orders').innerText(),old,'還沒過午夜不會換');
  await p.clock.runFor(100e3);await p.waitForFunction(x=>document.querySelector('#kitchen-orders').innerText!==x,old);const two=(await read()).kitchen.orders;assert.equal(two.day,'2026-12-24');assert.equal(two.list.length,3);
  await checkNewWishes(p,read,wishes);await done();}
await Promise.all([wish(),wild(),morning(),stay()]);
assert.deepEqual(errs,[]);console.log('midnight：換願望、野生小怪、切回遊戲和停在廚房都換成今天的 PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
