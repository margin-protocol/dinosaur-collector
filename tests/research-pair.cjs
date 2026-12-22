// 研究出來的配方直接顯示是誰跟誰（湘 11/30）：找到過／調配中／完成的筆記換成兩位搭檔，研究結果視窗也放兩位頭像
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
for(const width of [360,430]){
const c=await b.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000');if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(async()=>{const {CHARACTERS}=await import('/js/eggs.js');const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));
 const nos=Object.keys(CHARACTERS).filter(n=>n!=='100'&&n!=='011'&&n!=='076');s.dex={};nos.forEach(n=>s.dex[n]={at:'2026-11-01'});s.hatched=nos.length;s.tutorial=null;
 s.research={trials:[{members:['002','005'],recipe:'strawberry-cake',kind:'match',at:'2026-11-28'},{members:['006','003'],recipe:'rain-garden',kind:'match',at:'2026-11-20'},{members:['001','004'],kind:'none',at:'2026-11-29'}]};
 s.recipes={'rain-garden':{days:[],done:true}};s.lab={recipe:'starry-library',members:['007','010'],start:new Date(Date.now()-864e5).toISOString(),until:new Date(Date.now()+2*864e5).toISOString()};
 localStorage.setItem(k,JSON.stringify(s));});
await p.goto('http://127.0.0.1:8000/#research');await p.reload();await p.locator('#research-root').waitFor();await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));
const note=async i=>{await p.locator(`[data-note="${i}"]`).click();return p.evaluate(()=>{const n=document.querySelector('.research-notebook');return {pair:n.dataset.pair,state:n.querySelector('.research-note-state').textContent,text:n.querySelector('.research-pair').hidden?'':n.querySelector('.research-pair').textContent,imgs:n.querySelectorAll('.research-pair img').length,over:[...n.querySelectorAll('.research-pair *')].some(e=>{const r=e.getBoundingClientRect(),q=n.getBoundingClientRect();return r.width&&(r.left<q.left-1||r.right>q.right+1);})};});};
let r=await note(0);assert.equal(r.pair,'found');assert.match(r.state,/已找到配方/);assert.match(r.text,/草莓小湘[\s\S]*甜點小湘/);assert.match(r.text,/3 天/);assert.equal(r.over,false,'fits');
// 紀念蛋在圓框正中間（玩家回報 Android 歪掉）：蛋的中心（圖上約 51%,43%）對準圓心
const egg=await p.evaluate(()=>{const f=document.querySelector('.research-pair .is-egg'),i=f.querySelector('img'),a=f.getBoundingClientRect(),b=i.getBoundingClientRect();return {dx:b.left+b.width*.514-(a.left+a.width/2),dy:b.top+b.height*.433-(a.top+a.height/2),t:getComputedStyle(i).transform};});
assert(Math.abs(egg.dx)<1.5&&Math.abs(egg.dy)<1.5,'egg centered '+JSON.stringify(egg));assert.equal(egg.t,'none');
r=await note(1);assert.equal(r.pair,'done');assert.match(r.text,/園丁小湘[\s\S]*雨傘小湘/);assert.match(r.text,/雨中花園小湘/);
r=await note(2);assert.equal(r.pair,'brewing');assert.match(r.text,/書頁小湘[\s\S]*星塵小湘/);assert.match(r.text,/調配中/);
r=await note(3);assert.equal(r.pair,'');assert.equal(r.text,'');assert.match(await p.locator('[data-clue]').first().textContent(),/○/,'unfound stays riddle');
assert.deepEqual(await p.$$eval('[data-note]',bs=>bs.slice(0,4).map(b=>b.classList.contains('is-paired'))),[true,true,true,false]);
assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'no horizontal scroll');
// 研究紀錄詳情：兩位頭像＋名字
await p.locator('[data-trial="1"]').click();
assert.equal(await p.locator('.research-result-pair').isVisible(),true);
assert.match(await p.locator('.research-result-pair').textContent(),/園丁小湘×雨傘小湘/);
assert.equal(await p.locator('.research-result-pair img').count(),2);
await p.click('[data-close-result]');
await p.locator('[data-trial="2"]').click();assert.equal(await p.locator('.research-result-pair').isHidden(),true,'no recipe no pair');
assert.equal(errs.length,0,errs.join('\n'));await c.close();}
console.log('research-pair: found/brewing/done notes show partners, result dialog pair PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
