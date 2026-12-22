// 墨痕江湖討伐收掉後的提示（湘 12/8）：墨玉閣期／封存不再顯示「最多再贏 N 場」「打完上卷開始掉落」；
// 墨玉閣卡池圖保留下卷、圖說「墨痕蛋 · 含上、下卷居民」。W=360／430 檢查不爆版；SHOT=dir 存截圖
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
for(const W of (process.env.W?[+process.env.W]:[360,430])){
const ctx=await b.newContext({viewport:{width:W,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:process.env.SHOT?2:1});const p=await ctx.newPage();
await p.addInitScript(()=>{try{localStorage.setItem('siang-collector:battle-tab:v1','event')}catch{}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const shot=async(name)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/${name}-${W}.png`});};
const noOver=async(tag)=>{const over=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);assert.ok(over<=0,`${tag} horizontal overflow ${over}`);};
const scrollTo=async(sel)=>{await p.evaluate((sel)=>{const e=document.querySelector(sel);let s=e.parentElement;while(s&&s.scrollHeight<=s.clientHeight+2)s=s.parentElement;if(s)s.scrollTop+=e.getBoundingClientRect().top-s.getBoundingClientRect().top-12;},sel);await p.waitForTimeout(300);};
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
const setup=async(daysAgo,{clearedUp,keepsakes})=>{await p.evaluate(({daysAgo,clearedUp,keepsakes})=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=30;
  const team=['001','002','003'];s.dex=Object.fromEntries(team.map(n=>[n,{at:'x',dup:5}]));s.battle={stages:{},train:Object.fromEntries(team.map(n=>[n,30]))};
  const now=Date.now();s.clock={offset:0,seen:now};
  s.events={mo:{stages:clearedUp?Object.fromEntries(['mo-01','mo-02','mo-03','mo-04','mo-05'].map(id=>[id,{clears:1,stars:3,best:1500}])):{},tokens:120,keepsakes:Object.fromEntries(keepsakes.map(id=>[id,new Date(now-5*86400e3).toISOString()])),keepsakeSeen:Object.fromEntries(keepsakes.map(id=>[id,'x'])),keepsakeMiss:2,story:{'mo-01:before':'x'}}};
  localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:event-start-test',new Date(now-daysAgo*86400e3).toISOString());},{daysAgo,clearedUp,keepsakes});
  await p.reload();await p.waitForTimeout(300);if(await p.locator('#intro-ok').isVisible().catch(()=>false))await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
  await p.evaluate(async()=>{const E=await import('/js/events.js');E.EVENT_DEFS.mo.start=localStorage.getItem('siang-collector:event-start-test');E.EVENT_DEFS.mo.retired=false;});
  await p.evaluate(()=>document.getElementById('open-battle')?.click());await p.waitForTimeout(500);};
const box=p.locator('.event-hub[data-event="mo"] .event-keepsakes');
for(const [label,days] of [['shop',15],['archived',22]]){
  // 收集到一半（打完上卷）
  await setup(days,{clearedUp:true,keepsakes:['red-contract','ink-tassel']});
  let t=await box.textContent();
  assert.doesNotMatch(t,/最多再贏|開始掉落|收齊得|打贏有機會/,`${label} 不再提掉落`);
  assert.match(await box.locator('.event-keepsakes__left').textContent(),/討伐已結束/);
  assert.equal((await box.locator('.event-keepsakes__note').textContent()).trim(),'討伐已結束，已取得的信物故事仍可重看。');
  await box.locator('[data-keepsake="broken-bangle"]').click();await p.waitForTimeout(200);
  assert.match(await box.locator('.ks-scroll').textContent(),/討伐已結束，這件信物沒能拿到/);
  await box.locator('[data-keepsake="broken-bangle"]').click();await p.waitForTimeout(100);
  await box.locator('[data-keepsake="ink-tassel"]').click();await p.waitForTimeout(200);
  assert.match(await box.locator('.ks-scroll').textContent(),/墨色劍穗/,'拿到的仍能重看');
  await box.locator('[data-keepsake="ink-tassel"]').click();await p.waitForTimeout(100);
  await scrollTo('.event-hub[data-event="mo"] .event-keepsakes');await shot(`${label}-keepsakes`);await noOver(label);
  // 沒打完上卷
  await setup(days,{clearedUp:false,keepsakes:[]});
  t=await box.textContent();assert.doesNotMatch(t,/打完上卷開始掉落|最多再贏/,`${label} 沒打完上卷`);
  assert.equal((await box.locator('.event-keepsakes__note').textContent()).trim(),'討伐已結束，已取得的信物故事仍可重看。');
  if(label==='shop'){
    await p.evaluate(()=>document.querySelector('.event-banner__shop').click());await p.waitForTimeout(400);
    const fig=p.locator('.event-shop__banner');
    assert.match(await fig.locator('img').getAttribute('src'),/pool-down/,'保留下卷圖');
    assert.equal((await fig.locator('figcaption').textContent()).trim(),'墨痕蛋 · 含上、下卷居民');
    await p.waitForTimeout(500);await shot('shop-pool');await noOver('shop');
  }
}
// 討伐期間照舊
await setup(5,{clearedUp:true,keepsakes:['red-contract']});
assert.match(await box.locator('.event-keepsakes__left').textContent(),/最多再贏 4 場/);
await setup(1,{clearedUp:false,keepsakes:[]});
await p.evaluate(()=>document.querySelector('.event-banner__shop').click());await p.waitForTimeout(300);
assert.match(await p.locator('.event-shop__banner figcaption').textContent(),/上卷卡池/);
assert.deepEqual(errs,[]);await ctx.close();}
await b.close();console.log('event-ended-hints ok');})().catch(e=>{console.error(e);process.exit(1);});
