// 權衡之書《千金之重》（湘 12/1，測試服試玩）：入口只在測試服 → 選三位顧問 → 開場 → E02 調查、簽署 → 來信 → 回音 → 信收進收藏
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
async function serve(ctx){await ctx.route('http://127.0.0.1:8000/**',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);if(f.endsWith('/'))f+='index.html';const file=path.join(ROOT,f);if(!file.startsWith(ROOT)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return r.fulfill({status:404,body:''});return r.fulfill({status:200,body:fs.readFileSync(file),headers:{'content-type':TYPES[path.extname(file)]||'application/octet-stream'}});});}
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:360,height:780},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});await serve(ctx);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const shot=async(n,full=true)=>{if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-${n}.png`,fullPage:full});};
// 正式服看不到
await p.goto('http://127.0.0.1:8000/');await p.waitForTimeout(800);
assert.equal(await p.evaluate(()=>document.getElementById('open-qh').hidden),true,'正式服沒有入口');
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(900);
if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');
assert.equal(await p.evaluate(()=>document.getElementById('open-qh').hidden),false,'測試服有入口');
await p.evaluate(()=>document.getElementById('open-qh').click());await p.waitForTimeout(300);
assert.match(await p.textContent('#qh-root'),/權衡之書《千金之重》/);await shot('cover');
await p.click('[data-act="pick"]');
for(const k of ['wen','du','jian'])await p.click(`[data-adv="${k}"]`);
await p.click('[data-adv="lin"]');assert.equal(await p.locator('.qh-adv.is-on').count(),3,'最多三位');
await shot('pick');
await p.click('[data-act="start"]');await p.waitForTimeout(200);
assert.match(await p.textContent('#qh-root'),/空著的董事長座位/);await shot('brief');
await p.click('[data-act="go-e02"]');await p.waitForTimeout(200);
assert.match(await p.textContent('#qh-root'),/三百封資遣通知/);
assert.equal(await p.locator('[data-look="law"]').count(),0,'沒帶程不言');
assert.equal(await p.locator('[data-opt="C"]').count(),0);
for(const k of ['list','forecast','story']){await p.click(`[data-look="${k}"]`);await p.waitForTimeout(120);}
assert.equal(await p.locator('[data-look="books"]').isDisabled(),true,'時間用完');
assert.equal(await p.locator('.qh-opt').count(),5);
assert.match(await p.textContent('[data-opt="A"]'),/已知後果：工廠所在的小鎮/);
await p.click('[data-opt="E"]');await shot('event');
// 重開遊戲：調查進度還在
await p.reload();await p.waitForTimeout(900);await p.evaluate(()=>document.getElementById('open-qh').click());await p.waitForTimeout(200);
assert.equal(await p.locator('.qh-look.is-done').count(),3,'調查先存檔');
await p.click('[data-opt="E"]');await p.click('[data-act="sign"]');await p.waitForTimeout(200);
assert.match(await p.textContent('#qh-root'),/真正的帳本/);await shot('result');
await p.click('[data-act="letter"]');await p.waitForTimeout(150);
assert.match(await p.textContent('#qh-root'),/員工代表小許/);await shot('letter');
await p.click('[data-act="echo"]');await p.waitForTimeout(150);
assert.match(await p.textContent('#qh-root'),/員工代表主動提出了一份降低成本的方案/);await shot('echo');
await p.click('[data-act="finish"]');await p.waitForTimeout(200);
const q=await p.evaluate(()=>JSON.parse(localStorage.getItem('siang-test:siang-collector:v1')).qh);
assert.ok(q.letters.E02E);assert.equal(q.runs,1);assert.ok(!q.run);
assert.equal(await p.locator('.qh-env.is-on').count(),1);
await p.click('.qh-env.is-on');assert.match(await p.textContent('#qh-root'),/第一次有人把帳本給我們看/);
const over=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert.equal(over,false,'沒有橫向捲動');
assert.deepEqual(errs,[]);
await b.close();console.log('qh-book ok');})().catch(e=>{console.error(e);process.exit(1);});
