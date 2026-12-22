// 蛋拿去換（湘 12/10）：願望／暗號／天氣 1 換 1、星光蛋 5 換 1；指定小湘的蛋、紀念蛋不收
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const key='siang-collector:v1';const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.hatched=5;s.dex={'001':{at:'x'}};s.wishEgg.stock=1;s.weather.stock=0;
 for(const e of ['dice','dice','dice','dice','dice','dice'])s.gifts.eggs.push({egg:e,from:'x',at:'2026-12-01T00:00:00Z'});
 s.gifts.eggs.push({egg:'cipher',character:'043',from:'fossil',at:'x'});s.gifts.eggs.push({egg:'keepsake',character:'015',from:'x',at:'x'});
 localStorage.setItem(k,JSON.stringify(s));},key);
await p.reload();await p.waitForTimeout(1200);await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});
// 純函式
const r=await p.evaluate(async(k)=>{const t=await import('/js/egg-trade.js');const s=JSON.parse(localStorage.getItem(k));
 return {dice:t.tradeable(s,'dice'),cipher:t.tradeable(s,'cipher'),keep:t.tradeable(s,'keepsake'),ord:t.tradeable(s,'ordinary'),
  wishTargets:t.tradeTargets(s,'wish').map(x=>x.to+':'+x.ok).join(','),same:t.tradeEgg(s,'wish','wish'),poor:t.tradeEgg(s,'cipher','wish')};},key);
assert.deepEqual([r.dice,r.cipher,r.keep,r.ord],[6,0,0,0]);assert.equal(r.wishTargets,'cipher:true,weather:true,star:false');assert.equal(r.same,null);assert.equal(r.poor,null);
// 縣市蛋（湘 12/11）：只換已經遇過的縣市
const cty=await p.evaluate(async()=>{const t=await import('/js/egg-trade.js');const s={dex:{'016':{at:'x'}},travel:{eggs:['新北市','臺北市','臺北市']},wishEgg:{stock:0},gifts:{eggs:[]}};
 const n=t.tradeable(s,'county');const ok=t.tradeEgg(s,'county','wish');const again=t.tradeEgg(s,'county','wish');const third=t.tradeEgg(s,'county','wish');return [n,Boolean(ok),Boolean(again),third,s.travel.eggs.join(),s.wishEgg.stock];});
assert.deepEqual(cty,[2,true,true,null,'新北市',2]);
// 介面：骰命蛋詳細頁
await p.evaluate(()=>document.getElementById('enter-incubator').click());await p.waitForTimeout(600);
await p.click('#open-eggs');await p.click('[data-cat="dice"]');await p.waitForTimeout(300);
assert.match(await p.locator('.egg-trade').textContent(),/拿去換.*可以拿去換 6 顆/);
const star=p.locator('[data-trade="star"]');assert.match(await star.textContent(),/5 顆換星光蛋/);
await star.click();assert.match(await star.textContent(),/再按一次/);let s=await save();assert.equal(s.gifts.eggs.filter(e=>e.egg==='dice').length,6,'第一下只是確認');
await star.click();await p.waitForTimeout(300);s=await save();
assert.equal(s.gifts.eggs.filter(e=>e.egg==='dice').length,1);assert.equal(s.gifts.eggs.filter(e=>e.egg==='star').length,1);
assert.match(await p.locator('#egg-picker-feedback').textContent(),/5 顆骰命蛋換成 1 顆星光蛋/);
assert(await p.locator('[data-trade="star"]').isDisabled(),'剩 1 顆不能再換星光');
const wish=p.locator('[data-trade="wish"]');await wish.click();await wish.click();await p.waitForTimeout(300);s=await save();
assert.equal(s.wishEgg.stock,2);assert.equal(s.gifts.eggs.filter(e=>e.egg==='dice').length,0);
assert.equal(await p.locator('.egg-trade').count(),0,'沒有可換的蛋就不顯示');
// 指定小湘的暗號蛋、紀念蛋都還在
assert.equal(s.gifts.eggs.filter(e=>e.egg==='cipher'&&e.character==='043').length,1);assert.equal(s.gifts.eggs.filter(e=>e.egg==='keepsake').length,1);
// 天氣蛋 1 換 1
await p.click('[data-back]');await p.click('[data-cat="wish"]');await p.waitForTimeout(200);
const w=p.locator('[data-trade="weather"]');await w.click();await w.click();await p.waitForTimeout(300);s=await save();assert.equal(s.wishEgg.stock,1);assert.equal(s.weather.stock,1);
if(process.env.SHOT){await p.click('[data-back]');await p.click('[data-cat="wish"]');await p.screenshot({path:process.env.SHOT});}
assert.equal(errs.length,0,errs.join('\n'));
console.log('egg-trade: 1:1 / star 5:1, two-tap confirm, skips fixed eggs PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
