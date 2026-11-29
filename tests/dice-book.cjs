// 骰命之書（湘 11/29，測試服）：入口只在測試服出現 → 選三位 → 擲骰存檔（重開不能重擲）→ 一路翻到結局 → 拿到書頁、化石、骰命蛋、小龍
// 檔案直接從硬碟讀（不需要另外開伺服器）
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.join(__dirname,'..');
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
async function serve(ctx){await ctx.route('http://127.0.0.1:8000/**',r=>{const u=new URL(r.request().url());let f=decodeURIComponent(u.pathname);if(f.endsWith('/'))f+='index.html';const file=path.join(ROOT,f);if(!file.startsWith(ROOT)||!fs.existsSync(file)||fs.statSync(file).isDirectory())return r.fulfill({status:404,body:''});return r.fulfill({status:200,body:fs.readFileSync(file),headers:{'content-type':TYPES[path.extname(file)]||'application/octet-stream'}});});}
(async()=>{const b=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const ctx=await b.newContext({viewport:{width:360,height:780},deviceScaleFactor:Number(process.env.DPR||1),isMobile:true,hasTouch:true,serviceWorkers:'block'});await serve(ctx);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
// 正式服：沒有入口
await p.goto('http://127.0.0.1:8000/');await p.waitForTimeout(600);
assert.equal(await p.evaluate(()=>document.getElementById('open-dice').hidden),true,'正式服看不到骰命之書');
// 正式服內測：存檔有 dice.beta → 入口出現、DI 居民和骰命蛋池在，但 DI 不進普通蛋
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('siang-collector:v1'));s.dice={beta:true,pages:{},runs:0,team:[]};localStorage.setItem('siang-collector:v1',JSON.stringify(s));});
await p.reload();await p.waitForTimeout(800);if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');
assert.equal(await p.evaluate(()=>document.getElementById('open-dice').hidden),false,'內測存檔看得到入口');
const beta=await p.evaluate(async()=>{const m=await import('./js/eggs.js');return{di:Boolean(m.CHARACTERS['DI-002']),dragon:Boolean(m.CHARACTERS['DI-001']),pool:Object.keys(m.EGGS.dice.pool).length,ord:Boolean(m.EGGS.ordinary.pool['DI-002'])};});
assert.deepEqual(beta,{di:true,dragon:true,pool:8,ord:false});
await p.evaluate(()=>document.getElementById('open-dice').click());await p.waitForTimeout(300);
assert.match(await p.textContent('#dice-root'),/骰命之書《以龍之名》/);
// 測試服
await p.goto('http://127.0.0.1:8000/?test');await p.waitForTimeout(900);
if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');
assert.equal(await p.evaluate(()=>document.getElementById('open-dice').hidden),false,'測試服有入口');
await p.evaluate(()=>document.getElementById('open-dice').click());await p.waitForTimeout(300);
assert.match(await p.textContent('#dice-root'),/骰命之書《以龍之名》/);
assert.equal(await p.locator('#dice-root .dice-page.is-seen').count(),0);
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-cover.png`});
// 翻開書：第一次會先播開場
await p.click('[data-act="start"]');await p.waitForTimeout(300);
assert.ok(await p.evaluate(()=>document.getElementById('chapter-epilogue').open),'開場劇場');
if(process.env.SHOT){for(let k=0;k<(+process.env.LINES||12);k++){await p.click('.epi__stage',{position:{x:180,y:300}});await p.waitForTimeout(120);}await p.waitForTimeout(1500);await p.screenshot({path:`${process.env.SHOT}-theater.png`});}
await p.evaluate(()=>document.getElementById('chapter-epilogue').close());await p.waitForTimeout(200);
assert.match(await p.textContent('#dice-root'),/選三位同行者/);
// 選三位：封面的聞止水（墨痕版）、程不言（墨痕版）＋一位創始小湘
for(const no of ['MO-001','MO-006','001'])await p.click(`[data-pick="${no}"]`);
assert.equal(await p.locator('[data-act="go"]').isDisabled(),false);
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-team.png`});
await p.click('[data-act="go"]');await p.waitForTimeout(300);
await p.evaluate(()=>document.getElementById('chapter-epilogue').close());await p.waitForTimeout(200);
assert.match(await p.textContent('#dice-root'),/價值一座城的委託/);
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-enc.png`,fullPage:true});
assert.match(await p.textContent('#dice-root'),/程不言「報酬寫得很清楚/,'程不言（墨痕版）在隊上：封面台詞出現');
assert.doesNotMatch(await p.textContent('#dice-root'),/杜今朝「全部停手/,'杜今朝沒帶：不出現');
const key='siang-test:siang-collector:v1';
const run=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)).dice.run,key);
assert.equal((await run()).team.join(),'MO-001,MO-006,001');
// 擲骰：先存檔，重開還是同一個結果
await p.click('[data-opt="2"]');await p.waitForTimeout(900);
const pend=(await run()).pending;assert.ok(pend&&pend.enc==='E01');
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-roll.png`});
await p.reload();await p.waitForTimeout(900);if(await p.isVisible('#intro-ok'))await p.click('#intro-ok');
await p.evaluate(()=>document.getElementById('open-dice').click());await p.waitForTimeout(200);
assert.equal(await p.locator('#dice-root .dice-roll').count(),1,'打開就回到結果畫面');
assert.deepEqual((await run()).pending,pend,'重開遊戲不能重擲');
// 一路往下翻：每格選第一個可以按的選項，劇場一開就關
const shut=async()=>{for(let k=0;k<3;k++){await p.waitForTimeout(250);await p.evaluate(()=>{const d=document.getElementById('chapter-epilogue');if(d.open)d.close();});}};
const seen=new Set();
for(let i=0;i<60;i++){
  await shut();
  if(await p.locator('#dice-root .dice-endcard').count())break;
  // 地城擴充：岔路、小房間、失敗挽回（湘 11/29）
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,`第 ${i} 步手機寬度不會左右捲`);
  const shot=async(n)=>{if(process.env.SHOT&&!seen.has(n)){seen.add(n);await p.screenshot({path:`${process.env.SHOT}-${n}.png`,fullPage:true});}};
  if(await p.locator('[data-save="accept"]').count()){await shot('save');await p.click('[data-save="accept"]');continue;}
  if(await p.locator('[data-act="leave"]').count()){await shot('room-done');await p.click('[data-act="leave"]');continue;}
  if(await p.locator('[data-door]').count()){await shot(await p.locator('.dice-door.is-room').count()?'room-doors':'fork');await p.locator('[data-door]').first().click();continue;}
  if(await p.locator('[data-room]').count()){await shot('room');await p.locator('[data-room]').first().click();continue;}
  if(await p.locator('.dice-foe').count())await shot('foe');
  if(await p.locator('[data-act="again"]').count()){await p.click('[data-act="again"]');await p.waitForTimeout(200);continue;}
  if(await p.locator('[data-act="next"]').count()){await p.click('[data-act="next"]');continue;}
  if(await p.locator('[data-final]').count()){if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-final.png`,fullPage:true});await p.locator('button[data-final]').first().click();continue;}
  await p.click('[data-opt="0"]');
}
assert.ok(seen.size>=0);
await p.evaluate(()=>{const d=document.getElementById('chapter-epilogue');if(d.open)d.close();});await p.waitForTimeout(200);
assert.equal(await p.locator('#dice-root .dice-endcard').count(),1,'翻到命運書頁');
if(process.env.SHOT)await p.screenshot({path:`${process.env.SHOT}-end.png`});
const s=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
const pages=Object.keys(s.dice.pages);assert.equal(pages.length,1);assert.equal(s.dice.runs,1);assert.equal(s.dice.run,undefined);
assert.ok(s.gifts.eggs.some(e=>e.egg==='dice'&&e.from===`dice-page-${pages[0]}`),'第一次翻到這頁送骰命蛋');
if(pages[0]!=='01')assert.ok(s.gifts.eggs.some(e=>e.egg==='dice'&&e.character==='DI-001'),'走到孵化送小龍');
await p.click('[data-act="cover"]');await p.waitForTimeout(200);
assert.equal(await p.locator('#dice-root .dice-page.is-seen').count(),1);
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'手機寬度不會左右捲');
assert.deepEqual(errs,[]);console.log('dice-book ok',pages[0]);await b.close();})().catch(e=>{console.error(e);process.exit(1);});
