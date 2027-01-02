// 召喚蛋改版（湘 1/2）：選蛋頁四種大格、送 3 顆只送一次、孵創始之蛋、機率表、360px 不左右捲
// @day 2027-01-08
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const c=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true,reducedMotion:'reduce'});await c.addInitScript(()=>{window.__testHoliday=true});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('siang-collector:v1')));const founders=async()=>(await save()).gifts.eggs.filter(e=>e.egg==='founder').length;
const close=()=>p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();});
await p.goto('http://127.0.0.1:8000/#incubate');
// 新玩家先不送，孵出第一位才送
await p.click('#intro-ok');await p.waitForTimeout(800);assert.equal(await founders(),0);
await p.evaluate(()=>{const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=3;s.dex={'001':{at:'x'}};s.tutorial={status:'done'};localStorage.setItem(k,JSON.stringify(s));});await p.reload();
await p.waitForFunction(()=>JSON.parse(localStorage.getItem('siang-collector:v1')||'{}').gifts?.keepsakes?.includes('founder-start'));assert.equal(await founders(),3);
await p.reload();await p.waitForFunction(()=>window.__siangBooted);await p.waitForTimeout(1500);assert.equal(await founders(),3,'只送一次');
await close();await p.evaluate(()=>document.querySelector('#open-eggs').click());
assert.deepEqual(await p.locator('.egg-cats--summon .egg-cat b').allTextContents(),['普通蛋','創始之蛋','棲川之蛋','異世之蛋']);
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await p.click('[data-cat="founder"]');await p.click('[data-odds="founder"]');assert.match(await p.textContent('#egg-odds'),/創始之蛋裡共有 \d+ 位/);await p.click('#close-egg-odds');
await p.click('.egg-choice[data-egg="founder"]');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('siang-collector:v1')).egg.id==='founder');assert.equal(await founders(),2);
assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.egg[data-art="founder"] img')].length>=3));
const r=await c.newPage();await r.goto('http://127.0.0.1:8000/review.html');await r.waitForTimeout(800);assert.match(await r.locator('#code-reward').textContent(),/棲川之蛋/,'審核室也換成新名字');
assert.deepEqual(errs,[]);console.log('summon-eggs ui ok');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
