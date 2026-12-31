// 夏宅蛋（湘 12/30）：以前看過的章節，開遊戲就補；選擇蛋放得進培育室、孵出來一定是夏宅的 15 位；正式服 12/31 開了
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const key='siang-collector:v1';const errs=[];
const open=async(q,shot)=>{const c=await b.newContext({viewport:{width:360,height:780},isMobile:true,hasTouch:true,reducedMotion:'reduce',deviceScaleFactor:shot?2:1});const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));
 const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 await p.goto('http://127.0.0.1:8000/'+q);await p.waitForTimeout(800);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
 await p.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));s.hatched=5;s.energy=500;s.dex={'001':{at:'x'}};s.xia={chapter:3,fund:0,people:{}};localStorage.setItem(k,JSON.stringify(s));},key);
 await p.reload();await p.waitForTimeout(1200);await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});return {c,p,save};};
const mine=s=>s.gifts.eggs.filter(e=>e.egg==='xia').length;
const live=await p0();async function p0(){const {EGGS,XIA_EGG}=await import('../js/eggs.js');return {closed:XIA_EGG,pool:Object.keys(EGGS.xia.pool)};}
{const t=await open('');assert.equal(mine(await t.save()),live.closed?0:4,'正式服');await t.c.close();}
const {p,save}=await open('?test',process.env.SHOT);
assert.equal(mine(await save()),4,'前導＋三章＝4 顆');await p.reload();await p.waitForTimeout(1200);assert.equal(mine(await save()),4,'重開不會再補');
await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();document.getElementById('enter-incubator').click()});await p.waitForTimeout(600);
await p.click('#open-eggs');if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'-pick.png'});
await p.click('[data-cat="xia"]');await p.waitForTimeout(500);assert.match(await p.locator('#egg-picker').textContent(),/持有 4 顆/);
assert(await p.evaluate(()=>document.querySelector('#egg-picker').scrollWidth<=document.querySelector('#egg-picker').clientWidth+1),'不會左右捲');
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'-egg.png'});
await p.locator('#egg-picker [data-egg="xia"]').last().click();await p.waitForTimeout(700);const s=await save();
assert.ok(s.egg.id==='xia'||s.shelf.some(e=>e.id==='xia'),'放進培育室');assert.equal(mine(s),3);
if(process.env.SHOT){await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});await p.waitForTimeout(400);await p.screenshot({path:process.env.SHOT+'-room.png'});}
const got=await p.evaluate(async()=>{const {rollFor}=await import('/js/eggs.js');return [...new Set(Array.from({length:600},()=>rollFor({id:'xia'},[],{dex:{'001':{at:'x'}}})))].sort();});
assert.deepEqual(got,Array.from({length:15},(_,i)=>`XS-${String(i+9).padStart(3,'0')}`),'只孵得到這 15 位，每一位都有機會');
assert.deepEqual(errs,[]);console.log('xia-egg PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
