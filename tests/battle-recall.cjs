// 討伐中的隊伍叫回來（湘 12/31）：出征清單和關卡頁都能按，按了先問一次（SHOT=資料夾 會截圖）
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
for(const [theme,w] of [['',360],['sakura',430]]){
const c=await b.newContext({viewport:{width:w,height:820},deviceScaleFactor:process.env.SHOT?2:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://127.0.0.1:8000/');await p.click('#intro-ok').catch(()=>{});await p.locator('#intro').waitFor({state:'hidden'});
await p.evaluate(async(theme)=>{const B=await import('/js/battle.js');const k='siang-collector:v1',s=JSON.parse(localStorage.getItem(k));s.hatched=40;s.tutorial=null;
 s.dex=Object.fromEntries(['001','002','003','004','005','006','007','008','009','010','011'].map(n=>[n,{at:'x'}]));s.battle={stages:{mochi:{stars:1,best:900,last:900,clears:1,tries:1}},train:{},story:{'main:mochi:before':'x'}};
 B.ensureBattle(s);B.startBattle(s,'mochi',['001','002','003'],{night:true});localStorage.setItem(k,JSON.stringify(s));if(theme)localStorage.setItem('siang-collector:theme:v1',theme);},theme);
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('siang-collector:v1')).battle);
await p.reload();await p.waitForTimeout(600);await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.getElementById('open-battle')?.click();});await p.waitForSelector('.battle-stage-card');
await p.click('#battle-active-toggle');const row=p.locator('#battle-active .errand-trip');
await row.locator('.errand-trip__recall').click();assert.equal((await save()).active.length,1,'第一下只是問');
assert.match(await p.textContent('#battle-active .errand-recall p'),/夜戰券會還你/);
assert(await p.evaluate(()=>{const d=document.getElementById('errand-dialog');return d.scrollWidth<=d.clientWidth;}),'不會左右滑');
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/ask-${w}.png`});
await p.click('#battle-active .errand-recall__no');assert.equal(await p.locator('.errand-recall').count(),0);assert.equal((await save()).active.length,1);
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/list-${w}.png`});
// 關卡頁也能叫回來，叫完同一位馬上能再選
await p.evaluate(()=>{[...document.querySelectorAll('.battle-stage-card')].find(x=>x.textContent.startsWith('1-1')).click();});
await p.click('#battle-stage-trips .errand-trip__recall');await p.click('#battle-stage-trips .errand-recall__yes');
await p.waitForFunction(()=>!JSON.parse(localStorage.getItem('siang-collector:v1')).battle.active.length);
const s=await save();assert.equal(s.nightTix,1,'夜戰券還了');assert.deepEqual(s.rest,{});assert.equal(s.total,0);
await p.waitForFunction(()=>/夜戰券還你了/.test(document.getElementById('toast').textContent));
assert.equal(await p.isHidden('#battle-stage-trips'),true);await p.click('#battle-siangs [data-siang="001"]');
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}/done-${w}.png`});
assert.equal(await p.isDisabled('#battle-go'),false);assert.deepEqual(errs,[]);await c.close();}
console.log('battle recall PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
