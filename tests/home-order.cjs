// 首頁順序（12/22 健檢 E14，湘 12/23 選 A）：房間 → 培育／今日願望 → 活動卡；手機第一屏就看得到「培育」
// 活動卡只放一張大的（壽星 → 正在進行的活動 → 本週支線 → 其他 → 還沒開始的），剩下收成一行「還有 N 個活動」，點開是原本的卡片
// 預覽：SHOT=檔名開頭 THEME=cream
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const key='siang-collector:v1';
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const open=async(width,time)=>{const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',timezoneId:'Asia/Taipei',serviceWorkers:'block',deviceScaleFactor:process.env.SHOT?2:1});
  const p=await c.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message));if(time)await p.clock.install({time:new Date(time)});
  await p.goto('http://127.0.0.1:8000');assert.equal(await p.locator('#home-events').isVisible(),false,'還沒開信不放活動卡');await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
  await p.evaluate(({key,theme})=>{const s=JSON.parse(localStorage.getItem(key));s.seenIntro=true;s.tutorial={status:'done'};s.hatched=5;s.dex=Object.fromEntries(['001','002','003','004','005'].map(no=>[no,{at:'2026-12-01T00:00:00Z'}]));
    s.guide={...(s.guide||{}),unlocked:['errand','wheel','battle','archive']};s.battle={...(s.battle||{}),stages:{'thunder-king':{clears:1,stars:1,best:100}}};localStorage.setItem(key,JSON.stringify(s));if(theme)localStorage.setItem('siang-collector:theme:v1',theme);location.hash='#home';},{key,theme:process.env.THEME||''});
  await p.reload();await p.waitForFunction(()=>document.body.dataset.view==='home');await p.waitForTimeout(900);await quiet(p);return{c,p,errs};};
const quiet=p=>p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.querySelectorAll('.dfx-stamp').forEach(n=>n.remove());});
const look=p=>p.evaluate(()=>{const R=id=>{const q=document.getElementById(id).getBoundingClientRect();return[Math.round(q.top+scrollY),Math.round(q.bottom+scrollY)];};const kind=c=>c.classList.contains('home-bday')?'bday':c.dataset.event?`event${c.classList.contains('is-soon')?'-soon':''}`:c.dataset.sidePv?`side${c.classList.contains('is-open')?'':'-soon'}`:'other';
  return{room:R('companion-room'),btn:R('enter-incubator'),events:R('home-events'),top:[...document.querySelectorAll('#home-events-top > *')].map(kind),list:[...document.querySelectorAll('#home-events-list > *')].map(kind),listOpen:!document.getElementById('home-events-list').hidden,more:document.getElementById('home-events-more').hidden?'':document.getElementById('home-events-more').innerText.replace(/\s+/g,' '),wide:document.documentElement.scrollWidth>innerWidth};});
// 冬日奇譚開跑中：三種寬度都看得到「培育」，大卡是進行中的活動
for(const width of [360,390,430]){const {c,p,errs}=await open(width,'2026-12-23T12:00:00+08:00');let r=await look(p);
  assert.ok(r.room[1]<=r.btn[0]&&r.btn[1]<=r.events[0],'順序：房間、培育、活動');assert.ok(r.btn[1]<=844,`第一屏看得到「培育」（${r.btn[1]}）`);assert.equal(r.wide,false);
  assert.deepEqual(r.top,['event'],'大卡放正在進行的活動');assert.ok(r.list.length>=1);assert.equal(r.listOpen,false,'其他先收著');assert.match(r.more,new RegExp(`^還有 ${r.list.length} 個活動 .+`));
  assert.ok(r.list.indexOf('side')<r.list.findIndex(k=>k.endsWith('-soon'))||!r.list.some(k=>k.endsWith('-soon')),'開放中的排在預告前面');
  if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-${width}.png`});
  await p.click('#home-events-more');r=await look(p);assert.equal(r.listOpen,true);assert.equal(await p.getAttribute('#home-events-more','aria-expanded'),'true');assert.equal(await p.locator('#home-events-list > *').first().isVisible(),true);assert.equal(r.wide,false);
  if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-${width}-open.png`,fullPage:true});
  // 畫面重畫（領見面禮）以後還是打開的
  await p.evaluate(()=>document.getElementById('daily-gift').click());await p.waitForTimeout(400);assert.equal((await look(p)).listOpen,true,'重畫不會自己收起來');
  await p.click('#home-events-more');assert.equal((await look(p)).listOpen,false);
  await p.evaluate(()=>{document.getElementById('home-events-names').textContent='很長的活動名字・'.repeat(12);});assert.equal((await look(p)).wide,false,'名字再多也不會把畫面撐寬');
  assert.deepEqual(errs,[]);await c.close();}
// 有人生日那天：生日卡放大卡
{const {c,p,errs}=await open(390,'2026-12-17T12:00:00+08:00');const r=await look(p);assert.deepEqual(r.top,['bday'],'壽星優先');assert.ok(r.btn[1]<=844);
  if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-bday.png`,fullPage:true});assert.deepEqual(errs,[]);await c.close();}
await b.close();console.log('home-order ok');})().catch(e=>{console.error(e);process.exit(1);});
