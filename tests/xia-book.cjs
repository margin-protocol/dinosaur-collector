// 夏宅（棲川夏氏 XS，湘 12/19，測試服骨架）：入口只在測試服 → 前導 → 第一章 → 派大哥打工 → 回來收資金 → 晚上首頁跳活動卡 → 叫回家吃飯
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
async function serve(ctx){await ctx.route('http://127.0.0.1:8000/**',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);if(f.endsWith('/'))f+='index.html';const file=path.join(ROOT,f);if(!file.startsWith(ROOT)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return r.fulfill({status:404,body:''});return r.fulfill({status:200,body:fs.readFileSync(file),headers:{'content-type':TYPES[path.extname(file)]||'application/octet-stream'}});});}
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const W=Number(process.env.W||360);
const ctx=await b.newContext({viewport:{width:W,height:780},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Asia/Taipei'});await serve(ctx);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.clock.install({time:new Date('2026-12-20T10:00:00+08:00')}); // 白天
const shot=async(n,full=true)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-${n}.png`,fullPage:full});};
const isOpen=()=>p.evaluate(()=>document.getElementById('chapter-epilogue').open);
const closeTheater=async()=>{for(let i=0;i<20&&!(await isOpen());i++)await p.waitForTimeout(100);assert.ok(await isOpen(),'有播劇場');await p.evaluate(()=>document.getElementById('chapter-epilogue').close());await p.waitForTimeout(250);};
// 正式服看不到
await p.goto('http://127.0.0.1:8000/');await p.waitForTimeout(800);
assert.equal(await p.evaluate(()=>document.getElementById('open-xia').hidden),true,'正式服沒有手記入口');
assert.equal(await p.evaluate(()=>document.getElementById('home-xia').hidden),true,'正式服沒有首頁按鈕');
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(1200);
if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');
assert.equal(await p.evaluate(()=>document.getElementById('open-xia').hidden),false,'測試服有手記入口');
assert.equal(await p.locator('.home-event--xia').count(),0,'還沒開始不跳活動卡');
await p.evaluate(()=>document.getElementById('home-xia').click());await p.waitForTimeout(300);
assert.match(await p.textContent('#xia-root'),/連飯都吃不起的小孩子/);await shot('cover');
await p.click('[data-act="prologue"]');await p.waitForTimeout(300);
assert.ok(await isOpen(),'先播前導');
if(process.env.SHOT){for(let k=0;k<4;k++){await p.click('.epi__stage',{position:{x:W/2,y:300}});await p.waitForTimeout(200);}await p.waitForTimeout(1200);await shot('prologue',false);}
await closeTheater(); // 前導 → 第一章
await closeTheater();
let txt=await p.textContent('#xia-root');
assert.match(txt,/杜今朝/,'大哥入住');assert.equal(await p.locator('.xia-person').count(),2,'小湘＋大哥，二哥還沒回來');
await shot('home');
// 派大哥去賭場跑腿（測試服 60 倍速：180 分鐘＝3 分鐘）
await p.click('[data-tab="city"]');await p.click('[data-who="du"]');await shot('city');
await p.click('[data-job="casino"]');await p.waitForTimeout(250);
assert.equal(await p.locator('[data-who="du"]').count(),0,'大哥出門了');
await p.click('[data-tab="home"]');assert.match(await p.textContent('.xia-people'),/賭場/,'家宅寫大哥在哪');
await p.clock.fastForward('04:00');await p.waitForTimeout(1300);
assert.equal(await p.locator('[data-act="collect"]').count(),1,'回來了');
const fund0=await p.evaluate(()=>Number(document.querySelector('.xia-stats dd').textContent));
await p.click('[data-act="collect"]');await closeTheater();
const fund1=await p.evaluate(()=>Number(document.querySelector('.xia-stats dd').textContent));
assert.ok(fund1>=fund0+50,`賭場跑腿有資金 ${fund0}→${fund1}`);
// 晚上：首頁跳「哥哥們又沒回家吃飯了」
await p.clock.setSystemTime(new Date('2026-12-20T18:30:00+08:00'));
await p.evaluate(()=>{location.hash='#home';});await p.waitForTimeout(400);
await p.evaluate(()=>document.querySelector('[data-view="home"]')&&window.dispatchEvent(new Event('focus')));
await p.reload();await p.waitForTimeout(1500);
assert.equal(await p.locator('.home-event--xia').count(),1,'傍晚有哥哥沒回家 → 活動卡');
assert.match(await p.textContent('.home-event--xia'),/今晚 1／2 人回家/);
await p.locator('.home-event--xia').scrollIntoViewIfNeeded();await shot('evening-card',false);
await p.click('.home-event--xia');await p.waitForTimeout(300);
assert.ok(await p.evaluate(()=>document.querySelector('.xia-hero').classList.contains('is-night')),'晚上的家宅');
await p.click('[data-tab="table"]');await p.click('[data-call="du"]');await shot('table');
await p.click('[data-act="dinner"]');await closeTheater();
assert.match(await p.textContent('#xia-root'),/明天再一起吃飯/);
await p.click('[data-tab="origin"]');await shot('origin');
await p.click('[data-tab="home"]');await shot('home-night');
await p.goto('http://127.0.0.1:8000/?test#home');await p.waitForTimeout(1200);
assert.equal(await p.locator('.home-event--xia').count(),0,'吃過飯就不跳活動卡');
assert.deepEqual(errs,[],'沒有錯誤');
console.log('xia-book ok');await b.close();})().catch(e=>{console.error(e);process.exit(1);});
