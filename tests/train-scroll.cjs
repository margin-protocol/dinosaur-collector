// 點了內容出現在下面要自動捲過去：特訓與兌換、進關卡、展開收起的章節（湘 11/29）
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
for(const width of [360,430]){
const c=await b.newContext({viewport:{width,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const key='siang-collector:v1';
await p.goto('http://127.0.0.1:8000');if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});await p.waitForTimeout(400);
await p.evaluate(async k=>{const {CHARACTERS}=await import('/js/eggs.js');const s=JSON.parse(localStorage.getItem(k));
const nos=Object.keys(CHARACTERS).slice(0,30);s.dex={};s.affection={};nos.forEach(n=>{s.dex[n]={at:'2026-11-10T00:00:00Z',dup:0};s.affection[n]={pts:0};});
s.hatched=nos.length;s.tutorial=null;s.battle=s.battle||{};s.battle.badges=4;s.battle.story=Object.fromEntries(['mochi','sock','bento','caramel-king','sneeze-cloud','lost-shadow','angry-mushroom','thunder-king','toy-bunny','glitch-gummy','melody-guard','director-giggle','welcome-lantern','wild-taiko','faceless-mirror','faceless-float','nameless-book'].map(k=>['main:'+k+':before','x']));
s.teamBonds={unlocked:{},presets:[{name:'一隊',nos:nos.slice(0,3)},{name:'二隊',nos:nos.slice(3,6)},{name:'三隊',nos:nos.slice(6,9)},null,null]};
localStorage.setItem(k,JSON.stringify(s));localStorage.removeItem('siang-collector:battle-fold:v1');},key);
await p.reload();await p.waitForTimeout(600);if(await p.locator('#intro-ok').isVisible())await p.click('#intro-ok');await p.locator('#intro').waitFor({state:'hidden'});
await p.click('#home-errand');await p.click('#tab-battle');await p.waitForTimeout(200);
const pos=sel=>p.evaluate(s=>{const d=document.getElementById('errand-dialog');const el=document.querySelector(s);const r=el.getBoundingClientRect(),dr=d.getBoundingClientRect();return{top:r.top-dr.top,h:dr.height,scroll:d.scrollTop};},sel);
const near=(r,what)=>assert(r.top>=-2&&r.top<r.h*0.3,`${what} near top (${width}): ${JSON.stringify(r)}`);
// 特訓與兌換
await p.click('#open-train');await p.waitForSelector('#train-list .train-tile');await p.waitForTimeout(300);
const tr=await pos('#battle-train');near(tr,'train');assert(tr.scroll>0,'dialog scrolled');
assert(!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),'no h-scroll');
// 進關卡：從列表最下面點，關卡最上面要在畫面裡
await p.click('#train-back');await p.waitForTimeout(200);
const cards=await p.$$('.battle-stage-card:not([disabled])');const last=cards[cards.length-1];await last.scrollIntoViewIfNeeded();await last.click();await p.waitForTimeout(300);
near(await pos('#battle-stage'),'stage');
await p.click('#battle-back');await p.waitForTimeout(200);
// 收起的章節在畫面下面展開：標題捲到上面
const fh=await p.$$eval('.fold-head[data-fold]',hs=>hs.map(h=>h.dataset.fold));assert(fh.length>0,'has folds');
const k=fh[0];const head=`.fold-head[data-fold="${k}"]`,sel=`${head} .fold-head__btn`;
if(await p.getAttribute(sel,'aria-expanded')==='true'){await p.click(sel);await p.waitForTimeout(200);}
await p.evaluate(s=>{const d=document.getElementById('errand-dialog');const b=document.querySelector(s);d.scrollTop+=b.getBoundingClientRect().top-d.getBoundingClientRect().top-d.clientHeight*0.85;},sel);
await p.click(sel);await p.waitForTimeout(300);
assert.equal(await p.getAttribute(sel,'aria-expanded'),'true');near(await pos(head),'fold head');
assert.equal(errs.length,0,errs.join('\n'));await c.close();}
console.log('train-scroll: train / stage / fold scroll into view PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
