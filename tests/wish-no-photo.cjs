// 不方便拍照（12/22 健檢 E6，湘 12/23 選 A）：拍照願望按「現在不方便拍」，下面展開一塊
// 顏色類挑一個最近的顏色，主題願望寫一句話、收進每日相簿當小紙卡；能量、XP、一天三個跟拍照一樣，成長願望照算
// 預覽：SHOT=檔名開頭 W=360 THEME=cream
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const key='siang-collector:v1',album='siang-collector:daily-album:v1';
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=Number(process.env.W||360);
const c=await b.newContext({viewport:{width:W,height:800},isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'Asia/Taipei',serviceWorkers:'block',deviceScaleFactor:process.env.SHOT?2:1});const p=await c.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-12-23T21:00:00+08:00')});
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const quiet=()=>p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelectorAll('.dfx-stamp').forEach(n=>n.remove());});
const setup=async ids=>{await p.evaluate(({key,ids,theme})=>{const s=JSON.parse(localStorage.getItem(key));s.seenIntro=true;s.tutorial={status:'done'};s.wishes={...s.wishes,date:'2026-12-23',ids,done:[],swapped:false,base:{}};localStorage.setItem(key,JSON.stringify(s));if(theme)localStorage.setItem('siang-collector:theme:v1',theme);location.hash='#wish';},{key,ids,theme:process.env.THEME||''});
  await p.reload();await p.locator('#wish-portrait[data-presenter]').waitFor({state:'attached'});await p.waitForTimeout(900);await quiet();};
const card=()=>p.locator('.mission:not([hidden])');const toast=()=>p.locator('#toast').innerText();
const go=async i=>{await p.locator('#book-gems button').nth(i).click();};
const settle=async n=>{await p.waitForFunction(({key,n})=>JSON.parse(localStorage.getItem(key)).wishes.done.length===n,{key,n});};
const shot=async n=>{if(process.env.SHOT){await p.evaluate(()=>document.activeElement?.blur());await p.waitForTimeout(300);await p.screenshot({path:`${process.env.SHOT}-${n}.png`,fullPage:true});}};
const wide=()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);

await setup(['red','quiz:3','theme:2']);let before=await save();
// 顏色願望：先是拍照鈕，按了才展開六個顏色
const btn=card().locator('.mission-nophoto');assert.equal(await btn.innerText(),'現在不方便拍');assert.equal(await p.locator('.nophoto').count(),0);assert.equal(await card().locator('.mission-shoot').count(),1);
await btn.click();assert.equal(await btn.innerText(),'收起來');assert.equal(await btn.getAttribute('aria-expanded'),'true');assert.equal(await card().locator('.mission-shoot').count(),1,'拍照鈕還在');
assert.match(await p.locator('.nophoto__ask').innerText(),/看看四周，挑一個離你最近的顏色/);assert.deepEqual(await p.locator('.nophoto__color').allInnerTexts(),['紅','黃橘','綠','藍','粉紫','白']);assert.equal(await wide(),false);
const hit=await p.locator('.nophoto__color').evaluateAll(n=>n.map(x=>{const r=x.getBoundingClientRect();return[Math.round(r.width),Math.round(r.height)];}));assert.ok(hit.every(([w,h])=>w>=40&&h>=44),`好按：${JSON.stringify(hit)}`);
await shot('color');
await btn.click();assert.equal(await p.locator('.nophoto').count(),0,'可以收起來');await btn.click();
// 挑到願望要的顏色：說找到了；能量 35、XP 10、成長願望的顏色照算，連點只算一次
await p.evaluate(()=>{const n=document.querySelector('.nophoto__color[data-color="red"]');n.click();n.click();});await settle(1);let s=await save();
assert.equal(s.energy,before.energy+35);assert.equal(s.player.xp,before.player.xp+10);assert.equal(s.player.stats.wishes,(before.player.stats.wishes||0)+1);assert.ok(s.player.stats.colors.includes('red'));
await p.waitForFunction(()=>/找到了！就是這個顏色！/.test(document.getElementById('toast').textContent));assert.match(await toast(),/小恐龍：「找到了！就是這個顏色！」.*\+35 能量/);await p.waitForTimeout(900);
assert.match(await card().innerText(),/願望已實現/);assert.equal(await card().locator('.mission-nophoto').count(),0);
// 小恐龍的問題本來就不用拍照：沒有這顆按鈕
await go(1);assert.equal(await card().locator('.mission-nophoto').count(),0);assert.equal(await card().locator('.mission-swap').count(),1);
// 主題願望：寫一句話；沒寫不能送，寫到一半畫面重畫也不會不見
await go(2);await card().locator('.mission-nophoto').click();assert.match(await p.locator('.nophoto__ask').innerText(),/不用拍，寫一句話也可以/);
const input=p.locator('.nophoto__write input');const send=p.locator('.nophoto__write button');assert.equal(await input.getAttribute('placeholder'),'寫下一個讓你笑出來的東西');assert.equal(await send.isDisabled(),true);
assert.ok(await input.evaluate(n=>parseFloat(getComputedStyle(n).fontSize))>=16,'iPhone 點了不會自己放大');await input.fill('   ');assert.equal(await send.isDisabled(),true,'只有空白不算');
await input.fill('同事把');await p.evaluate(async()=>{document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('focus'));});await p.waitForTimeout(300);
assert.equal(await input.inputValue(),'同事把');await input.fill('同事把便當盒當成電話接起來');await shot('theme');assert.equal(await wide(),false);
before=await save();await send.click();await settle(2);s=await save();assert.equal(s.energy,before.energy+35);
await p.waitForFunction(()=>/收好了！我幫你夾進相簿。/.test(document.getElementById('toast').textContent));
const list=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),album);assert.deepEqual(list[0],{id:'theme:2',date:'2026-12-23',title:'拍一個讓你笑出來的東西',text:'同事把便當盒當成電話接起來'});assert.ok(!JSON.stringify(s).includes('便當盒'),'那句話不進存檔');
await p.waitForTimeout(1200);await p.evaluate(()=>document.getElementById('open-album').click());assert.equal(await p.locator('.album-note').innerText(),'同事把便當盒當成電話接起來');
const fit=()=>p.locator('.album-note').evaluateAll(n=>n.every(x=>x.scrollHeight<=x.clientHeight+1&&x.scrollWidth<=x.clientWidth+1));assert.ok(await fit());
// 寫滿 30 個字也放得下
await p.evaluate(k=>{const l=JSON.parse(localStorage.getItem(k));l.unshift({id:'theme:1',date:'2026-12-22',title:'拍今天吃的一樣東西',text:'一'.repeat(30)},{id:'theme:0',date:'2026-12-21',title:'拍一個圓形的東西',text:'月亮'});localStorage.setItem(k,JSON.stringify(l));document.getElementById('album-dialog').close();document.getElementById('open-album').click();},album);
assert.equal(await p.locator('.album-note').count(),3);assert.ok(await fit(),'30 個字放得下');await shot('album');await quiet();
// 早晨、夜裡的願望：什麼時候打開都答得了；挑別的顏色有自己的回話
await setup(['morning','act:pet','theme:c2']);await card().locator('.mission-nophoto').click();assert.equal(await p.locator('.nophoto__ask').innerText(),'今天早上的天空是什麼顏色？');
await p.click('.nophoto__color[data-color="blue"]');await settle(1);await p.waitForFunction(()=>/藍色！它會不會濕濕的？/.test(document.getElementById('toast').textContent));
await p.waitForTimeout(1200);await go(2);await card().locator('.mission-nophoto').click();assert.equal(await input.getAttribute('placeholder'),'寫在這裡就好');assert.equal(await wide(),false);await shot('commission');
await setup(['night','act:pet','theme:2']);await card().locator('.mission-nophoto').click();assert.equal(await p.locator('.nophoto__ask').innerText(),'昨晚身邊那盞燈是什麼顏色？');
// 跨過半夜：昨天的願望不會算進今天
before=await save();await p.clock.setSystemTime(new Date('2026-12-24T00:01:00+08:00'));await p.click('.nophoto__color[data-color="white"]');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).wishes.date==='2026-12-24',key);await p.waitForTimeout(300);
s=await save();assert.deepEqual(s.wishes.done,[]);assert.equal(s.player.stats.wishes,before.player.stats.wishes);assert.equal(await p.locator('.nophoto').count(),0,'換日收起來');
assert.deepEqual(errs,[]);await b.close();console.log('wish-no-photo ok');})().catch(e=>{console.error(e);process.exit(1);});
