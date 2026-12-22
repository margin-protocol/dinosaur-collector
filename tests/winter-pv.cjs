// 冬日奇譚預告卡（湘 12/10）：開跑前首頁預告卡寫「▶ 看預告」，點了播「一封信」宣傳片（跟島嶼預告卡共用 #side-pv 彈窗）
// SHOT=dir W=360 存截圖
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{if(Date.now()>=Date.parse('2026-12-20T12:00:00+08:00')){console.log('winter pv: 已開跑，略過');return;}
const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=+process.env.W||390;
const ctx=await b.newContext({viewport:{width:W,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:process.env.SHOT?2:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(()=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=30;
  s.dex=Object.fromEntries(['001','002','003','004','005'].map(n=>[n,{at:'x'}]));s.guide={...(s.guide||{}),unlocked:['errand','wheel','battle','archive']};
  localStorage.setItem(k,JSON.stringify(s));localStorage.setItem('siang-collector:test-event-start:mo',new Date(Date.now()-15*24*3600e3).toISOString());});
await p.reload();await p.waitForTimeout(400);
const card=p.locator('.home-event--nl.is-soon');assert.equal(await card.count(),1,'有冬日預告卡');
assert.ok(await card.evaluate(n=>n.classList.contains('has-pv')),'預告卡有宣傳片');
assert.match(await card.textContent(),/看預告/);
{const o=await card.evaluate(n=>n.getBoundingClientRect().right-innerWidth);assert.ok(o<=0,'不超出畫面');}
if(process.env.SHOT){await p.evaluate(()=>{const t=document.getElementById('tutorial-pause');if(t&&t.offsetParent)t.click();document.querySelector('.home-event--nl').scrollIntoView({block:'center'});});await p.waitForTimeout(400);await p.screenshot({path:`${process.env.SHOT}/winter-card-${W}.png`});}
await card.click();await p.waitForTimeout(600);
assert.ok(await p.locator('#side-pv').evaluate(d=>d.open),'開了影片');
assert.match(await p.locator('#side-pv video').evaluate(v=>v.src),/winter-pv\.mp4$/);
assert.match(await p.locator('.side-pv__note').textContent(),/冬日奇譚.*開始/);
if(process.env.SHOT){await p.evaluate(()=>{const v=document.querySelector('#side-pv video');v.pause();v.currentTime=24;});await p.waitForTimeout(800);await p.screenshot({path:`${process.env.SHOT}/winter-pv-${W}.png`});}
const over=await p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);assert.ok(over<=0,`overflow ${over}`);
assert.equal(errs.length,0,errs.join('\n'));console.log('winter pv: teaser card plays promo video PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
