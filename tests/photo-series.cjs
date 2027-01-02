// 外出合照選人依系列分組，系列可收合並記住（湘 1/2）
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
for(const width of [360,430]){
const c=await b.newContext({viewport:{width,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const key='siang-collector:v1';
await p.goto('http://127.0.0.1:8000');await p.click('#intro-ok');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)||'{}').seenIntro,key);
const nos=await p.evaluate(async k=>{const {CHARACTERS}=await import('/js/eggs.js');const s=JSON.parse(localStorage.getItem(k));const nos=Object.keys(CHARACTERS);s.dex={};nos.forEach(n=>s.dex[n]={at:'2026-11-10T00:00:00Z'});s.hatched=nos.length;s.tutorial=null;localStorage.setItem(k,JSON.stringify(s));return nos;},key);
const open=async()=>{await p.reload();await p.waitForTimeout(700);await p.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.getElementById('open-photo').click();});await p.locator('#photo-dialog[open] [data-photo-series]').first().waitFor();};
await open();
const info=await p.evaluate(async()=>{const {CHARACTERS,SERIES}=await import('/js/eggs.js');const ids=Object.keys(SERIES);
  const g=[...document.querySelectorAll('[data-photo-series]')].map(h=>({id:h.dataset.photoSeries,text:h.querySelector('span').textContent,nos:[...h.nextElementSibling.querySelectorAll('[data-pick]')].map(x=>x.dataset.pick)}));
  return {g,idx:g.map(x=>ids.indexOf(x.id)),bad:g.flatMap(x=>x.nos.filter(n=>CHARACTERS[n].series!==x.id)),label:g.every(x=>x.text===`${SERIES[x.id].name} · ${x.nos.length}`)};});
assert(info.g.length>3);assert.deepEqual(info.bad,[]);assert(info.label,'標題有名字和人數');
assert.deepEqual(info.idx,[...info.idx].sort((a,b)=>a-b),'照系列順序');
assert.deepEqual(info.g.flatMap(x=>x.nos).sort(),[...nos].sort(),'每位剛好出現一次');
const fit=await p.evaluate(()=>{const d=document.getElementById('photo-dialog');return d.scrollWidth<=d.clientWidth&&document.documentElement.scrollWidth<=innerWidth;});assert(fit,'沒有左右捲動');
if(process.env.SHOT){await p.waitForTimeout(800);await p.screenshot({path:`${process.env.SHOT}-${width}.png`});}
const head=p.locator('[data-photo-series]').first(),first=p.locator(`[data-pick="${info.g[0].nos[0]}"]`);
await head.click();assert.equal(await first.isVisible(),false,'收起');assert.equal(await head.getAttribute('aria-expanded'),'false');
if(process.env.SHOT){await p.waitForTimeout(500);await p.screenshot({path:`${process.env.SHOT}-fold-${width}.png`});}
await open();assert.equal(await first.isVisible(),false,'重開還記得');
await head.click();assert.equal(await first.isVisible(),true,'展開');
await first.click();await p.locator('.photo-cam:not([hidden])').waitFor();
assert.deepEqual(errs,[]);await c.close();}
console.log('photo-series PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1)});
