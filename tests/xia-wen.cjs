// 夏宅第二季：婚禮看完送聞止水 XS-008、餐桌第八個位子、點房子名字切到「聞家」、七樣東西照進度出現（湘 12/30）
const {chromium}=require('playwright');const assert=require('node:assert/strict');(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});const p=await b.newPage({viewport:{width:360,height:780}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const HOME='http://127.0.0.1:8000/';const shot=async(n)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-${n}.png`});};
const state=()=>p.evaluate(async()=>{const s=(await import('/js/state.js')).loadState();return {card:!!s.dex['XS-008'],home:s.xia.love?.home,show:s.xia.show};});
const boot=async(url,at)=>{await p.goto(HOME+url);await p.waitForTimeout(700);await p.evaluate(async(at)=>{const {updateState}=await import('/js/state.js');const x=await import('/js/xia.js');await updateState(s=>{s.seenIntro=true;s.tutorial=null;if(!s.xia?.chapter){delete s.xia;x.begin(s);}x.ensureXia(s);s.xia.chapter=7;for(const k of ['du','cheng','xu','you','lin','jian','xiang'])s.xia.people[k]={evil:20,bond:10,meals:2,joined:'2026-12-01T00:00:00Z'};s.xia.love={...(s.xia.love||{}),at,photos:{}};});},at);
  await p.goto(HOME+url+'#xia');await p.reload();await p.waitForSelector('.xia-tabs');await p.waitForTimeout(600);await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));};
const homes=()=>p.evaluate(()=>document.querySelector('[data-act="homes"]').click());const tab=(t)=>p.evaluate(t=>document.querySelector(`[data-tab="${t}"]`).click(),t);const tap=(s)=>p.evaluate(s=>document.querySelector(s).click(),s);
const things=()=>p.locator('.is-wen [data-wen]').count();
// 第六章還沒看完：什麼都沒有
await boot('?test','6b/a6');assert.equal((await state()).card,false);await homes();assert.equal(await p.locator('[data-show="wen"]').count(),0);await tab('table');assert.equal(await p.locator('.xia-seat.is-wen').count(),0);
// 測試服的捷徑
await tab('origin');await tap('[data-love="wen"]');await p.waitForSelector('.xia-room.is-wen');assert.equal(await things(),7);assert.equal((await state()).card,true);await p.evaluate(async()=>{const {updateState}=await import('/js/state.js');await updateState(s=>{delete s.dex['XS-008'];delete s.xia.love.home;});});
// 看完：卡片、聞家（空的）
await boot('?test','7a/');assert.equal((await state()).card,true,'送 XS-008');await homes();await shot('homes');await tap('[data-show="wen"]');await p.waitForSelector('.xia-room.is-wen');assert.equal((await state()).home,true);assert.equal(await things(),0,'一開始空空的');await p.waitForTimeout(500);await shot('empty');
// 一集一集多出來，重開還在聞家
for(const [at,n] of [['7b/',2],['8a/',5],['8b/',6],['end',7]]){await boot('?test',at);assert.equal(await things(),n,at);}
for(const k of ['slippers','scarf','dino','gloves','jar','pudding','album']){await tap(`[data-wen="${k}"]`);assert.equal(await p.locator('.xia-wen-note .xia-say').count(),2,k);}
await p.waitForTimeout(400);await shot('full');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'不會左右捲');
// 第八個位子
await tab('table');assert.equal(await p.locator('.xia-seat.is-wen').count(),1);await p.locator('.xia-seat.is-wen').scrollIntoViewIfNeeded();await shot('table');await tap('[data-call="du"]');await tap('[data-act="dinner"]');await p.waitForTimeout(500);
await p.evaluate(()=>document.getElementById('chapter-epilogue').close());await p.waitForTimeout(300);assert.match(await p.textContent('.xia-ate'),/聞止水/);
// 換回夏家
await homes();await tap('[data-show="4"]');await p.waitForSelector('.xia-room:not(.is-wen)');assert.equal((await state()).home,undefined);await homes();await tap('[data-show="wen"]');await p.waitForSelector('.xia-room.is-wen');
// 正式服（1/1 開）：看完婚禮一樣送卡、切得到聞家、餐桌有第八個位子，沒有測試服的按鈕
await p.evaluate(async()=>{const {updateState}=await import('/js/state.js');await updateState(s=>{delete s.dex['XS-008'];delete s.xia.love.home;});});
await boot('','end');assert.equal((await state()).card,true,'正式服送 XS-008');await homes();await tap('[data-show="wen"]');await p.waitForSelector('.xia-room.is-wen');assert.equal(await things(),7);await tab('table');assert.equal(await p.locator('.xia-seat.is-wen').count(),1);await tab('origin');assert.equal(await p.locator('[data-love="wen"]').count(),0);
assert.deepEqual(errs,[]);await b.close();console.log('xia-wen ok');})().catch(e=>{console.error(e);process.exit(1);});
