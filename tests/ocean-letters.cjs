// 深海綺譚｜瓶中信（湘 12/15）：正式服沒有入口；測試服撿瓶子 → 點字查意思 → 答錯不扣 → 答對拿珍珠＋寄信人的深海蛋 → 回信 → 失物簿
// → 一路讀到第 12 章 → 研究室出現 OC-012 配方 → 第 13 封沒有題目 → 複習＋珍珠換蛋
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
async function serve(ctx){await ctx.route('http://127.0.0.1:8000/**',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);if(f.endsWith('/'))f+='index.html';const file=path.join(ROOT,f);if(!file.startsWith(ROOT)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return r.fulfill({status:404,body:''});return r.fulfill({status:200,body:fs.readFileSync(file),headers:{'content-type':TYPES[path.extname(file)]||'application/octet-stream'}});});}
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=Number(process.env.W||360);
const ctx=await b.newContext({viewport:{width:W,height:800},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});await serve(ctx);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const shot=async(n,full)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-${n}.png`,fullPage:false});};
const scrollShot=async(n,sel)=>{if(!process.env.SHOT)return;await p.evaluate(s=>document.querySelector(s)?.scrollIntoView({block:'start',inline:'start'}),sel);await p.waitForTimeout(150);await shot(n);};
await p.goto('http://127.0.0.1:8000/');await p.waitForTimeout(800);
assert.equal(await p.evaluate(()=>document.getElementById('open-ocean').hidden),true,'正式服還沒有入口');
assert.equal(await p.evaluate(()=>document.getElementById('home-ocean').hidden),true,'正式服首頁也沒有');
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(900);
if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');
assert.equal(await p.evaluate(()=>document.getElementById('open-ocean').hidden),false,'測試服有入口');
assert.equal(await p.isVisible('#home-ocean.is-ready'),true,'首頁左側瓶子在發光');
await p.click('#home-ocean');await p.locator('#ocean-dialog[open]').waitFor();
await shot('1-shore');
const st=()=>p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>/siang-collector:.*v1$/.test(k)&&localStorage.getItem(k).includes('"ocean"'));return k?JSON.parse(localStorage.getItem(k)):null;});
// 撿瓶子 → 第 1 章
await p.click('.oc-bottle[data-act="pick"]');await p.locator('.oc-paper').first().waitFor();
assert.match(await p.textContent('.oc-head h3'),/CH\.01/);
// 全螢幕、左右滑翻頁（湘 12/15）
const fs1=await p.evaluate(()=>{const d=document.getElementById('ocean-dialog');const r=d.getBoundingClientRect();return {w:r.width,h:r.height,vw:innerWidth,vh:innerHeight,pages:document.querySelectorAll('.oc-page').length};});
assert.ok(fs1.w>=fs1.vw-1&&fs1.h>=fs1.vh-1,'讀信是全螢幕');assert.ok(fs1.pages>=4,'封面＋信＋單字＋題目');
await shot('2a-cover');
await p.click('.oc-nav [data-act="next"]');await p.waitForTimeout(500);
assert.equal(await p.evaluate(()=>{const b=document.querySelector('.oc-pages');return Math.round(b.scrollLeft/b.clientWidth);}),1,'下一頁');
await shot('2-letter');
// 點字查意思
await p.click('.oc-paper .oc-w[data-w="reef"]');
assert.equal(await p.isVisible('#ocean-word'),true);assert.match(await p.textContent('#ocean-word'),/珊瑚礁/);
await shot('3-word');
await p.click('.oc-pop__x');assert.equal(await p.isVisible('#ocean-word'),false);
// 中文翻譯
await p.click('.oc-zh-toggle');await p.waitForTimeout(100);assert.match(await p.evaluate(()=>[...document.querySelectorAll('.oc-zh')].map(x=>x.textContent).join('')),/星期二/);
assert.equal(await p.evaluate(()=>{const b=document.querySelector('.oc-pages');return Math.round(b.scrollLeft/b.clientWidth);}),1,'開中文留在同一頁');
await shot('2b-zh');
// 答錯不扣
await p.click('.oc-quiz .oc-opt[data-i="0"]');await p.waitForTimeout(150);
assert.equal(await p.isVisible('.oc-hint'),true);let s=await st();assert.equal(s.ocean.pearls,0);
await scrollShot('4-quiz','.oc-words');
// 答對
await p.click('.oc-quiz .oc-opt[data-i="1"]');await p.waitForTimeout(250);
s=await st();assert.equal(s.ocean.pearls,1);assert.equal(s.ocean.read[1].ok,true);
assert.ok(s.gifts.eggs.some(e=>e.egg==='ocean'&&e.character==='OC-001'),'寄信人送深海蛋');
await scrollShot('5-reply','.oc-quiz');
await p.click('.oc-reply .oc-opt[data-i="1"]');await p.waitForTimeout(200);
s=await st();assert.equal(s.ocean.read[1].reply,1);
assert.equal(await p.isVisible('.oc-found'),true);
await scrollShot('6-found','.oc-reply');
// 回海岸：測試服不用等明天
await p.click('.oc-back');await p.waitForTimeout(100);
assert.equal(await p.isVisible('.oc-bottle[data-act="pick"]'),true,'測試服馬上有下一個瓶子');
await shot('7-shore-after');
// 一路讀到第 12 章
const L=await p.evaluate(async()=>{const m=await import('/js/ocean-letters.js');return m.LETTERS.map(l=>({n:l.n,ans:l.quiz?.ans}));});
for(const l of L.slice(1,12)){await p.click('.oc-bottle[data-act="pick"]');await p.locator('.oc-quiz').waitFor();await p.click(`.oc-quiz .oc-opt[data-i="${l.ans}"]`);await p.waitForTimeout(120);await p.click('.oc-reply .oc-opt[data-i="0"]');await p.waitForTimeout(80);if(l.n===12)await scrollShot('8-ch12','.oc-found');await p.click('.oc-back');await p.waitForTimeout(60);}
s=await st();assert.equal(s.ocean.pearls,12);
assert.equal(s.gifts.eggs.filter(e=>e.egg==='ocean'&&e.character).length,11,'11 位寄信人各一顆');
assert.ok(!s.gifts.eggs.some(e=>e.character==='OC-012'),'OC-012 不送蛋，走配方');
const lab=await p.evaluate(async(k)=>{const L=await import('/js/lab.js');const R=await import('/js/recipes.js');const r=R.RECIPES.find(x=>x.id==='ocean-return');const st={...k,dex:{'OC-001':{},'OC-002':{}}};return {hidden:L.recipeHidden(st,r),before:L.recipeHidden({...st,ocean:{read:{}}},r)};},s);
assert.equal(lab.before,true,'沒讀完看不到配方');assert.equal(lab.hidden,false,'讀完出現配方');
// 第 13 封
await p.click('.oc-bottle[data-act="pick"]');await p.locator('.oc-paper').first().waitFor();
assert.equal(await p.locator('.oc-quiz').count(),0,'第 13 封沒有題目');
await shot('9-ch13');
await p.click('.oc-back');
// 失物簿、信櫃
await p.click('.oc-tabs [data-tab="items"]');assert.equal(await p.locator('.oc-item:not(.is-locked)').count(),12);await shot('10-items');
await p.click('.oc-tabs [data-tab="cabinet"]');assert.equal(await p.locator('.oc-list li').count(),13);await shot('11-cabinet');
// 複習＋換蛋
await p.click('.oc-tabs [data-tab="shore"]');
const rn=await p.evaluate(async()=>{const O=await import('/js/ocean.js');const {todayKey}=await import('/js/wishes.js');const k=Object.keys(localStorage).find(k=>/siang-collector:.*v1$/.test(k)&&localStorage.getItem(k).includes('"ocean"'));const L=await import('/js/ocean-letters.js');return L.letterOf(O.reviewOf(JSON.parse(localStorage.getItem(k)),todayKey())).quiz.ans;});
await p.click(`.oc-review .oc-opt[data-i="${rn}"]`);await p.waitForTimeout(150);
s=await st();assert.equal(s.ocean.pearls,13);
await p.click('[data-act="trade"]');await p.waitForTimeout(150);
s=await st();assert.equal(s.ocean.pearls,10);assert.equal(s.gifts.eggs.filter(e=>e.egg==='ocean').length,12);
await shot('12-shore-done');
// 不會左右捲
assert.equal(await p.evaluate(()=>{const d=document.getElementById('ocean-dialog');return d.scrollWidth<=d.clientWidth+1;}),true,'不會左右捲');
assert.deepEqual(errs,[]);
console.log('ocean-letters PASS');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
